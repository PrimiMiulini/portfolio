import { describe, expect, it } from "vitest";
import { forClick, forCommand, forDialogClosed, forSection, greeting, newMemory } from "./cat-voice";

/** Elemen tiruan secukupnya untuk forClick (tanpa DOM sungguhan). */
function fake(opts: { cls?: string[]; text?: string; attrs?: Record<string, string>; parents?: string[]; h3?: string }): HTMLElement {
  const cls = new Set(opts.cls ?? []);
  const parents = opts.parents ?? [];
  const self = {
    textContent: opts.text ?? "",
    classList: { contains: (c: string) => cls.has(c) },
    getAttribute: (n: string) => opts.attrs?.[n] ?? null,
    closest: (sel: string) => (parents.includes(sel) || [...cls].some((c) => sel === `.${c}`) ? { querySelector: () => (opts.h3 ? { textContent: opts.h3 } : null) } : null),
  };
  return self as unknown as HTMLElement;
}
const text = (r: ReturnType<typeof forClick>) => (r && "text" in r ? r.text : "");

describe("forClick", () => {
  it("foto: ke ilustrasi bicara soal anime, kembali ke asli memuji", () => {
    const m = newMemory();
    expect(text(forClick(fake({ cls: ["photo-card"], attrs: { "aria-pressed": "false" } }), m))).toMatch(/anime/i);
    expect(text(forClick(fake({ cls: ["photo-card"], attrs: { "aria-pressed": "true" } }), m))).toMatch(/ganteng|kece/i);
  });

  it("foto: ingat sudah berapa kali dibolak-balik", () => {
    const m = newMemory();
    let last = "";
    for (let i = 0; i < 6; i++) last = text(forClick(fake({ cls: ["photo-card"], attrs: { "aria-pressed": i % 2 ? "true" : "false" } }), m));
    expect(last).toContain("6 kali");
  });

  it("keahlian & sertifikat ditunda sampai jendelanya ditutup", () => {
    const m = newMemory();
    expect(forClick(fake({ cls: ["tag"], text: "Laravel" }), m)).toEqual({ defer: "skill", name: "Laravel" });
    expect(forClick(fake({ cls: ["cert"], text: "Analis Program · BNSP 2025" }), m)).toEqual({ defer: "cert", name: "Analis Program · BNSP 2025" });
    expect(forDialogClosed("skill", "Laravel")).toMatch(/RBAC/);
    expect(forDialogClosed("cert", "Analis Program · BNSP 2025")).toMatch(/BNSP/);
  });

  it("tombol di dalam jendela tidak dikomentari", () => {
    expect(forClick(fake({ cls: ["sd-close"], parents: ["dialog"] }), newMemory())).toBeNull();
  });

  it("filter, CV, dan kartu proyek punya komentar sendiri", () => {
    const m = newMemory();
    expect(text(forClick(fake({ cls: ["filter"], text: "JavaScript", parents: [".filters"] }), m))).toMatch(/Snake/);
    const cv = fake({ attrs: { href: "/cv/CV-Muhammad-Prama-Maulana.pdf" }, text: "Unduh CV" });
    expect(text(forClick(cv, m))).toMatch(/IPK 4\.00/);
    expect(text(forClick(cv, m))).toMatch(/lagi/);
    expect(text(forClick(fake({ text: "Demo ↗", parents: [".card"], h3: "Snake Game" }), m))).toMatch(/Snake/);
  });
});

describe("lainnya", () => {
  it("perintah terminal", () => {
    expect(forCommand("sudo hire prama")).toMatch(/HIRE/);
    expect(forCommand("cat skills.txt")).toMatch(/manggil aku/);
    expect(forCommand("perintah-aneh")).toBeNull();
  });

  it("komentar section hanya sekali", () => {
    const m = newMemory();
    expect(forSection("kontak", m)).toBeTruthy();
    expect(forSection("kontak", m)).toBeNull();
    expect(forSection("tidak-ada", m)).toBeNull();
  });

  it("sapaan menyesuaikan jam", () => {
    expect(greeting(8)).toMatch(/Pagi/);
    expect(greeting(21)).toMatch(/Malem/);
  });
});
