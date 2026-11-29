export const GITHUB_USER = "PrimiMiulini";
export const PORTFOLIO_TOPIC = "portfolio";
const NEUTRAL_DESCRIPTION = "Detail proyek ada di repositori GitHub.";

export type GitHubRepo = {
  name: string;
  description: string | null;
  language: string | null;
  homepage: string | null;
  html_url: string;
  topics?: string[];
  fork: boolean;
  archived: boolean;
  pushed_at: string;
};

export type Project = {
  repo: string;
  title: string;
  description: string;
  language: string;
  url: string;
  demo: string | null;
};

export type ProjectOverrides = Record<string, { title?: string; description?: string }>;

export function prettifyRepoName(name: string): string {
  return name
    .split(/[-_]+/)
    .filter(Boolean)
    .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
    .join(" ");
}

function cleanDemo(homepage: string | null): string | null {
  const url = homepage?.trim();
  if (!url) return null;
  if (/^https?:\/\/(www\.)?github\.com\//i.test(url)) return null;
  return url;
}

export function toProjects(repos: GitHubRepo[], overrides: ProjectOverrides = {}): Project[] {
  return repos
    .filter((r) => !r.fork && !r.archived && (r.topics ?? []).includes(PORTFOLIO_TOPIC))
    .sort((a, b) => Date.parse(b.pushed_at) - Date.parse(a.pushed_at))
    .map((r) => {
      const o = overrides[r.name] ?? {};
      const ghDesc = r.description?.trim();
      return {
        repo: r.name,
        title: o.title ?? prettifyRepoName(r.name),
        description: ghDesc || o.description || NEUTRAL_DESCRIPTION,
        language: r.language ?? "Lainnya",
        url: r.html_url,
        demo: cleanDemo(r.homepage),
      };
    });
}

type FetchLike = (
  input: string,
  init: { headers: Record<string, string>; next?: { revalidate: number } },
) => Promise<{ ok: boolean; status?: number; json: () => Promise<unknown> }>;

export async function getProjects(opts: {
  fetcher?: FetchLike;
  fallback: Project[];
  overrides: ProjectOverrides;
  token?: string;
  /**
   * true: lempar error alih-alih memakai cadangan. Dipakai saat revalidasi ISR,
   * supaya Next.js tetap menyajikan halaman terakhir yang berhasil dan mencoba
   * lagi di request berikutnya, bukan menyimpan data cadangan selama 1 jam.
   */
  throwOnError?: boolean;
}): Promise<{ projects: Project[]; source: "github" | "fallback" }> {
  const fetcher = opts.fetcher ?? (fetch as unknown as FetchLike);
  const headers: Record<string, string> = {
    Accept: "application/vnd.github+json",
    "X-GitHub-Api-Version": "2022-11-28",
    "User-Agent": "prama-portfolio",
  };
  if (opts.token) headers.Authorization = `Bearer ${opts.token}`;

  try {
    const res = await fetcher(`https://api.github.com/users/${GITHUB_USER}/repos?per_page=100&type=owner`, {
      headers,
      next: { revalidate: 3600 },
    });
    if (!res.ok) throw new Error(`GitHub API ${res.status}`);
    const data = await res.json();
    if (!Array.isArray(data)) throw new Error("Respons GitHub tidak terduga");
    const projects = toProjects(data as GitHubRepo[], opts.overrides);
    if (projects.length === 0) return { projects: opts.fallback, source: "fallback" };
    return { projects, source: "github" };
  } catch (err) {
    console.error("[github] gagal mengambil proyek:", err);
    if (opts.throwOnError) throw err;
    return { projects: opts.fallback, source: "fallback" };
  }
}
