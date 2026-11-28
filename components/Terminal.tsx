"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";

type Line = { kind: "in" | "out" | "err"; body: ReactNode };
type Props = {
  name: string;
  roles: string[];
  lead: string;
  email: string;
  github: string;
  linkedin: string;
  cv: string;
  projects: { title: string; repo: string; url: string; language: string }[];
  skills: { group: string; items: string[] }[];
  certs: string[];
};

const PROMPT = "tamu@prama.dev:~$";
const SUGGEST = ["help", "whoami", "ls proyek", "cat skills.txt", "sudo hire prama"];
const COMMANDS = ["help", "whoami", "ls", "ls proyek", "cat skills.txt", "sertifikat", "kontak", "cv", "github", "theme", "date", "echo", "history", "sudo hire prama", "clear"];

const A = ({ href, children }: { href: string; children: ReactNode }) => (
  <a href={href} target={href.startsWith("mailto:") ? undefined : "_blank"} rel="noopener noreferrer">{children}</a>
);

/** Terminal kecil yang bisa diketik pengunjung. */
export default function Terminal(p: Props) {
  const [lines, setLines] = useState<Line[]>([
    { kind: "out", body: <>Selamat datang di <b>prama.dev</b> shell. Ketik <code>help</code> untuk daftar perintah.</> },
  ]);
  const [value, setValue] = useState("");
  const hist = useRef<string[]>([]);
  const hIdx = useRef(-1);
  const body = useRef<HTMLDivElement>(null);
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    const el = body.current;
    if (el) el.scrollTop = el.scrollHeight;
  }, [lines]);

  const exec = (raw: string): Line[] | "clear" => {
    const cmd = raw.trim().replace(/\s+/g, " ");
    const low = cmd.toLowerCase();
    const out = (b: ReactNode): Line[] => [{ kind: "out", body: b }];
    if (!cmd) return [];
    if (low === "clear" || low === "cls") return "clear";
    if (low === "help") return out(
      <ul className="t-list">
        {[
          ["whoami", "siapa saya"], ["ls proyek", "daftar proyek dari GitHub"], ["cat skills.txt", "keahlian"],
          ["sertifikat", "sertifikasi"], ["kontak", "cara menghubungi"], ["cv", "buka CV (PDF)"],
          ["github", "buka profil GitHub"], ["theme", "ganti mode terang/gelap"], ["history", "riwayat perintah"],
          ["clear", "bersihkan layar"],
        ].map(([c, d]) => <li key={c}><code>{c}</code><span>{d}</span></li>)}
      </ul>,
    );
    if (low === "whoami") return out(<><b>{p.name}</b><br />{p.roles.join(" · ")}<br /><span className="t-dim">{p.lead}</span></>);
    if (low === "ls") return out(<span className="t-cols"><span>proyek/</span><span>skills.txt</span><span>sertifikat/</span><span>cv.pdf</span><span>kontak.txt</span></span>);
    if (low === "ls proyek" || low === "ls proyek/" || low === "proyek") return out(
      <ul className="t-list">
        {p.projects.map((x) => <li key={x.repo}><A href={x.url}>{x.repo}</A><span>{x.language}</span></li>)}
      </ul>,
    );
    if (low === "cat skills.txt" || low === "skills") return out(
      <ul className="t-list">
        {p.skills.map((g) => <li key={g.group}><b>{g.group}</b><span>{g.items.join(", ")}</span></li>)}
      </ul>,
    );
    if (low === "sertifikat" || low === "ls sertifikat") return out(<ul className="t-list">{p.certs.map((c) => <li key={c}><span>✓ {c}</span></li>)}</ul>);
    if (low === "kontak" || low === "cat kontak.txt") return out(
      <>email&nbsp;&nbsp;&nbsp;&nbsp;<A href={`mailto:${p.email}`}>{p.email}</A><br />linkedin&nbsp;<A href={p.linkedin}>{p.linkedin.replace("https://www.", "")}</A><br />github&nbsp;&nbsp;&nbsp;<A href={p.github}>{p.github.replace("https://", "")}</A></>,
    );
    if (low === "cv" || low === "open cv.pdf" || low === "cat cv.pdf") { window.open(p.cv, "_blank", "noopener"); return out("Membuka CV di tab baru…"); }
    if (low === "github") { window.open(p.github, "_blank", "noopener"); return out("Membuka GitHub di tab baru…"); }
    if (low === "theme") { document.querySelector<HTMLButtonElement>(".mode-btn")?.click(); return out("Mode diganti. ✨"); }
    if (low === "date") return out(new Date().toLocaleString("id-ID", { dateStyle: "full", timeStyle: "short" }));
    if (low.startsWith("echo")) return out(cmd.slice(5) || " ");
    if (low === "history") return out(hist.current.length ? hist.current.map((h, i) => `${i + 1}  ${h}`).join("\n") : "(kosong)");
    if (low === "sudo hire prama" || low === "hire prama") return [
      { kind: "out", body: "[sudo] password untuk tamu: ********" },
      { kind: "out", body: <>Akses diberikan. Mengirim tawaran ke Prama… <span className="t-ok">✓ siap mulai</span><br />Lanjutkan lewat <A href={`mailto:${p.email}?subject=Tawaran%20kerja`}>{p.email}</A> 🚀</> },
    ];
    if (low.startsWith("sudo")) return [{ kind: "err", body: "tamu tidak terdaftar di sudoers. Kejadian ini akan dilaporkan. 👀" }];
    if (low.startsWith("rm ")) return [{ kind: "err", body: "rm: izin ditolak. Portofolio ini dilindungi bcrypt. 🔒" }];
    if (low === "exit") return out("Tidak bisa keluar, kamu terlalu betah di sini. 😄");
    return [{ kind: "err", body: <>perintah tidak ditemukan: {cmd.split(" ")[0]}. Ketik <code>help</code>.</> }];
  };

  const run = (raw: string) => {
    const res = exec(raw);
    if (raw.trim()) { hist.current.push(raw.trim()); }
    hIdx.current = -1;
    setValue("");
    if (res === "clear") { setLines([]); return; }
    setLines((l) => [...l, { kind: "in", body: raw }, ...res]);
  };

  const onKey = (e: React.KeyboardEvent<HTMLInputElement>) => {
    const h = hist.current;
    if (e.key === "Enter") { e.preventDefault(); run(value); }
    else if (e.key === "ArrowUp" && h.length) {
      e.preventDefault();
      hIdx.current = hIdx.current < 0 ? h.length - 1 : Math.max(0, hIdx.current - 1);
      setValue(h[hIdx.current]);
    } else if (e.key === "ArrowDown" && hIdx.current >= 0) {
      e.preventDefault();
      hIdx.current = hIdx.current + 1 >= h.length ? -1 : hIdx.current + 1;
      setValue(hIdx.current < 0 ? "" : h[hIdx.current]);
    } else if (e.key === "Tab") {
      const v = value.toLowerCase();
      const hit = v && COMMANDS.find((c) => c.startsWith(v));
      if (hit) { e.preventDefault(); setValue(hit); }
    } else if (e.key === "l" && e.ctrlKey) { e.preventDefault(); setLines([]); }
  };

  return (
    <div className="term reveal">
      <div className="term-bar" aria-hidden="true">
        <i /><i /><i />
        <span>tamu@prama.dev — zsh</span>
      </div>
      <div className="term-body" ref={body} data-lenis-prevent onClick={() => input.current?.focus()} aria-live="polite">
        {lines.map((l, i) => (
          <div key={i} className={`t-line t-${l.kind}`}>
            {l.kind === "in" ? <><span className="t-prompt">{PROMPT}</span> {l.body}</> : l.body}
          </div>
        ))}
        <label className="t-line t-input">
          <span className="t-prompt">{PROMPT}</span>
          <span className="sr-only">Ketik perintah terminal</span>
          <input
            ref={input} value={value} onChange={(e) => setValue(e.target.value)} onKeyDown={onKey}
            spellCheck={false} autoCapitalize="off" autoComplete="off" enterKeyHint="send"
          />
        </label>
      </div>
      <div className="term-suggest">
        {SUGGEST.map((s) => <button type="button" key={s} onClick={() => run(s)}>{s}</button>)}
      </div>
    </div>
  );
}
