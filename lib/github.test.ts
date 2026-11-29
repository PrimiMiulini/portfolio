import { describe, expect, it, vi } from "vitest";
import { getProjects, prettifyRepoName, toProjects, type GitHubRepo } from "./github";

const repo = (over: Partial<GitHubRepo>): GitHubRepo => ({
  name: "repo",
  description: null,
  language: null,
  homepage: null,
  html_url: "https://github.com/PrimiMiulini/repo",
  topics: ["portfolio"],
  fork: false,
  archived: false,
  pushed_at: "2025-01-01T00:00:00Z",
  ...over,
});

describe("prettifyRepoName", () => {
  it("mengubah tanda hubung/garis bawah jadi spasi dan kapital tiap kata", () => {
    expect(prettifyRepoName("weather-app")).toBe("Weather App");
    expect(prettifyRepoName("email_gen-with-python")).toBe("Email Gen With Python");
    expect(prettifyRepoName("todolist")).toBe("Todolist");
  });
});

describe("toProjects", () => {
  it("hanya menyimpan repo bertopik portfolio, bukan fork, bukan arsip", () => {
    const out = toProjects([
      repo({ name: "a" }),
      repo({ name: "b", topics: [] }),
      repo({ name: "c", fork: true }),
      repo({ name: "d", archived: true }),
    ]);
    expect(out.map((p) => p.repo)).toEqual(["a"]);
  });

  it("mengurutkan dari pushed_at terbaru", () => {
    const out = toProjects([
      repo({ name: "lama", pushed_at: "2024-01-01T00:00:00Z" }),
      repo({ name: "baru", pushed_at: "2026-01-01T00:00:00Z" }),
    ]);
    expect(out.map((p) => p.repo)).toEqual(["baru", "lama"]);
  });

  it("memakai judul override bila ada, selain itu nama dirapikan", () => {
    const out = toProjects(
      [repo({ name: "Snake-and-apple" }), repo({ name: "weather-app", pushed_at: "2020-01-01T00:00:00Z" })],
      { "Snake-and-apple": { title: "Snake & Apple" } },
    );
    expect(out.map((p) => p.title)).toEqual(["Snake & Apple", "Weather App"]);
  });

  it("deskripsi: GitHub > cadangan > teks netral", () => {
    const out = toProjects(
      [
        repo({ name: "x", description: "Dari GitHub", pushed_at: "2026-03-01T00:00:00Z" }),
        repo({ name: "y", pushed_at: "2026-02-01T00:00:00Z" }),
        repo({ name: "z", description: "   ", pushed_at: "2026-01-01T00:00:00Z" }),
      ],
      { y: { description: "Dari cadangan" } },
    );
    expect(out.map((p) => p.description)).toEqual([
      "Dari GitHub",
      "Dari cadangan",
      "Detail proyek ada di repositori GitHub.",
    ]);
  });

  it("homepage kosong berarti tidak ada demo; homepage yang menunjuk ke GitHub juga bukan demo", () => {
    const out = toProjects([
      repo({ name: "a", homepage: "https://a.vercel.app", pushed_at: "2026-03-01T00:00:00Z" }),
      repo({ name: "b", homepage: "", pushed_at: "2026-02-01T00:00:00Z" }),
      repo({ name: "c", homepage: "https://github.com/PrimiMiulini/c", pushed_at: "2026-01-01T00:00:00Z" }),
    ]);
    expect(out.map((p) => p.demo)).toEqual(["https://a.vercel.app", null, null]);
  });

  it("bahasa kosong menjadi 'Lainnya'", () => {
    expect(toProjects([repo({ language: null })])[0].language).toBe("Lainnya");
  });
});

describe("getProjects", () => {
  const fallback = [
    { repo: "f", title: "F", description: "d", language: "PHP", url: "u", demo: null },
  ];

  it("mengembalikan data GitHub saat berhasil", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => [repo({ name: "live" })] });
    const res = await getProjects({ fetcher, fallback, overrides: {} });
    expect(res.source).toBe("github");
    expect(res.projects.map((p) => p.repo)).toEqual(["live"]);
  });

  it("memakai cadangan bila respons tidak ok", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: false, status: 403, json: async () => ({}) });
    const res = await getProjects({ fetcher, fallback, overrides: {} });
    expect(res.source).toBe("fallback");
    expect(res.projects).toEqual(fallback);
  });

  it("memakai cadangan bila fetch melempar error", async () => {
    const fetcher = vi.fn().mockRejectedValue(new Error("network"));
    const res = await getProjects({ fetcher, fallback, overrides: {} });
    expect(res.source).toBe("fallback");
  });

  it("melempar error bila throwOnError aktif", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: false, status: 403, json: async () => ({}) });
    await expect(getProjects({ fetcher, fallback, overrides: {}, throwOnError: true })).rejects.toThrow("403");
  });

  it("memakai cadangan bila belum ada repo bertopik portfolio", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => [repo({ topics: [] })] });
    const res = await getProjects({ fetcher, fallback, overrides: {} });
    expect(res.source).toBe("fallback");
  });

  it("mengirim token bila tersedia", async () => {
    const fetcher = vi.fn().mockResolvedValue({ ok: true, json: async () => [repo({})] });
    await getProjects({ fetcher, fallback, overrides: {}, token: "abc" });
    const init = fetcher.mock.calls[0][1];
    expect(init.headers.Authorization).toBe("Bearer abc");
  });
});
