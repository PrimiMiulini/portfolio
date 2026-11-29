import { describe, expect, it } from "vitest";
import { skillGroups } from "@/content/skills";
import { certifications } from "@/content/profile";
import {
  forAngry, forClick, forCommand, forDialogClosed, forPet, forSection, greeting, idleThought, isNight, newMemory,
  type Memory, type Speech,
} from "./cat-voice";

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
const flat = (s: Speech | null | undefined) => (Array.isArray(s) ? s.join(" ") : s ?? "");
const text = (r: ReturnType<typeof forClick>) => (r && "text" in r ? flat(r.text) : "");
/** Siang, tanpa kalimat langka/acak: hasilnya bisa ditebak. */
const day = (o: Partial<Pick<Memory, "now" | "hour" | "rand">> = {}) => newMemory({ hour: () => 13, rand: () => 0.99, ...o });

describe("forClick", () => {
  it("foto: ke ilustrasi bicara soal anime, kembali ke asli memuji", () => {
    const m = day();
    expect(text(forClick(fake({ cls: ["photo-card"], attrs: { "aria-pressed": "false" } }), m))).toMatch(/anime|isekai/i);
    expect(text(forClick(fake({ cls: ["photo-card"], attrs: { "aria-pressed": "true" } }), m))).toMatch(/ganteng|kece|asli|nyata/i);
  });

  it("foto: ingat sudah berapa kali dibolak-balik", () => {
    const m = day();
    let last = "";
    for (let i = 0; i < 6; i++) last = text(forClick(fake({ cls: ["photo-card"], attrs: { "aria-pressed": i % 2 ? "true" : "false" } }), m));
    expect(last).toMatch(/6 kali|bolak-balik|bingung/);
  });

  it("keahlian & sertifikat ditunda sampai jendelanya ditutup", () => {
    const m = day();
    expect(forClick(fake({ cls: ["tag"], text: "Laravel" }), m)).toEqual({ defer: "skill", name: "Laravel" });
    expect(forClick(fake({ cls: ["cert"], text: "Analis Program · BNSP 2025" }), m)).toEqual({ defer: "cert", name: "Analis Program · BNSP 2025" });
    expect(flat(forDialogClosed("skill", "Laravel", m))).toMatch(/Laravel|RBAC/);
    expect(flat(forDialogClosed("cert", "Analis Program · BNSP 2025", m))).toMatch(/BNSP|Analis/);
  });

  it("tombol di dalam jendela tidak dikomentari", () => {
    expect(forClick(fake({ cls: ["sd-close"], parents: ["dialog"] }), day())).toBeNull();
  });

  it("filter, CV, dan kartu proyek punya komentar sendiri", () => {
    const m = day();
    expect(text(forClick(fake({ cls: ["filter"], text: "JavaScript", parents: [".filters"] }), m))).toMatch(/JavaScript|Snake/);
    const cv = fake({ attrs: { href: "/cv/CV-Muhammad-Prama-Maulana.pdf" }, text: "Unduh CV" });
    expect(text(forClick(cv, m))).toMatch(/CV/);
    expect(text(forClick(fake({ text: "Demo ↗", parents: [".card"], h3: "Snake & Apple" }), m))).toMatch(/Snake/);
  });
});

describe("pemilihan kalimat", () => {
  it("tidak mengulang kalimat sebelum semua varian keluar", () => {
    const m = newMemory({ hour: () => 13, rand: Math.random });
    m.total = -1000; // matikan kalimat langka
    const gh = fake({ attrs: { href: "https://github.com/PrimiMiulini" } });
    const first3 = [0, 1, 2].map(() => text(forClick(gh, m)));
    expect(new Set(first3).size).toBe(3);
  });

  it("dua kalimat berturut-turut tidak pernah sama", () => {
    for (let run = 0; run < 30; run++) {
      const m = newMemory({ hour: () => 13 });
      m.total = -1000;
      let prev = "";
      for (let i = 0; i < 12; i++) {
        const t = text(forClick(fake({ cls: ["logo"] }), m));
        expect(t).not.toBe(prev);
        prev = t;
      }
    }
  });

  it("makin sering diklik, makin ngeledek", () => {
    const m = newMemory({ hour: () => 13, rand: () => 0.1 });
    m.total = -1000;
    const li = fake({ attrs: { href: "https://www.linkedin.com/in/x/" } });
    for (let i = 0; i < 5; i++) forClick(li, m);
    expect(text(forClick(li, m))).toMatch(/LinkedIn/);
    expect(text(forClick(li, m))).toMatch(/\d+ kali|LinkedIn|cerita|ikan|nyerah/);
  });

  it("kalimat langka bisa muncul setelah beberapa interaksi", () => {
    const m = newMemory({ hour: () => 13, rand: () => 0.01 });
    m.total = 10;
    const t = text(forClick(fake({ cls: ["logo"] }), m));
    expect(t).not.toMatch(/atas|lift/);
  });

  it("habis ngambek jadi jutek, dielus jadi baikan", () => {
    let t = 0;
    const m = day({ now: () => t });
    forAngry(m);
    expect(text(forClick(fake({ cls: ["logo"] }), m))).not.toMatch(/atas|lift/);
    expect(flat(forPet(m))).toMatch(/maaf|baikan|marah/i);
    t = 1;
    expect(text(forClick(fake({ cls: ["logo"] }), m))).toMatch(/atas|lift/i);
  });

  it("gelembung berurutan diisi variabelnya", () => {
    const m = day();
    for (let i = 0; i < 5; i++) {
      const s = forDialogClosed("skill", "Burp Suite", m);
      for (const part of Array.isArray(s) ? s : [s]) expect(part).not.toMatch(/\{\w+\}/);
    }
  });
});

describe("kombo", () => {
  it("CV + salin email", () => {
    const m = day();
    forClick(fake({ attrs: { href: "/cv/a.pdf" } }), m);
    expect(text(forClick(fake({ text: "Salin email", parents: [".mail"] }), m))).toMatch(/Tinggal kirim/);
    expect(text(forClick(fake({ text: "Salin email", parents: [".mail"] }), m))).not.toMatch(/Tinggal kirim/);
  });

  it("semua keahlian dibuka", () => {
    const m = day();
    const names = skillGroups.flatMap((g) => g.items.map((s) => s.name));
    let last = "";
    for (const n of names) last = flat(forDialogClosed("skill", n, m));
    expect(last).toMatch(/semua keahlian/);
  });

  it("semua sertifikat dilihat", () => {
    const m = day();
    let last = "";
    for (const c of certifications) last = flat(forDialogClosed("cert", c.label, m));
    expect(last).toMatch(/Semua \d+ sertifikat/);
  });

  it("Nmap lalu Wireshark", () => {
    const m = day();
    forDialogClosed("skill", "Nmap", m);
    expect(flat(forDialogClosed("skill", "Wireshark", m))).toMatch(/hacker/);
  });

  it("CV lalu sudo hire", () => {
    const m = day();
    forClick(fake({ attrs: { href: "/cv/a.pdf" } }), m);
    expect(flat(forCommand("sudo hire prama", m))).toMatch(/SERIUS/);
  });
});

describe("malam sungguhan", () => {
  it("20.00–05.59 dihitung malam", () => {
    expect([19, 20, 23, 0, 5, 6, 12].map(isNight)).toEqual([false, true, true, true, true, false, false]);
  });

  it("siang tidak pernah ngantuk, walau sering dielus", () => {
    const m = newMemory({ hour: () => 13 });
    for (let i = 0; i < 40; i++) expect(flat(forPet(m))).not.toMatch(/ngantuk|bobo|hoaa?m|piyama|zzz/i);
    for (let i = 0; i < 40; i++) expect(flat(idleThought(m))).not.toMatch(/ngantuk|bobo|hoaa?m|piyama|zzz/i);
  });

  it("malam dielus pakai versi ngantuk", () => {
    const m = newMemory({ hour: () => 23, rand: () => 0.99 });
    const all = Array.from({ length: 6 }, () => flat(forPet(m))).join(" ");
    expect(all).toMatch(/ngantuk|bobo|malem|piyama/i);
  });
});

describe("lainnya", () => {
  it("perintah terminal", () => {
    const m = day();
    expect(flat(forCommand("sudo hire prama", m))).toMatch(/HIRE|HRD|terbaik/);
    expect(flat(forCommand("cat skills.txt", m))).toMatch(/manggil|aku|Meong/);
    expect(forCommand("perintah-aneh", m)).toBeNull();
  });

  it("komentar section hanya sekali", () => {
    const m = day();
    expect(forSection("kontak", m)).toBeTruthy();
    expect(forSection("kontak", m)).toBeNull();
    expect(forSection("tidak-ada", m)).toBeNull();
  });

  it("sapaan menyesuaikan jam", () => {
    expect(greeting(8)).toMatch(/Pagi/);
    expect(greeting(19)).not.toMatch(/piyama/);
    expect(greeting(21)).toMatch(/piyama/);
  });
});
