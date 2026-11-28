/**
 * "Jiwa" si kucing: apa yang dia katakan tergantung tombol yang dipencet, section yang
 * sedang dibaca, jam berapa sekarang, dan apa yang sudah terjadi sebelumnya.
 *
 * Dia kucing peliharaan Prama: manggil majikannya "Bos Prama", bangga banget sama dia,
 * agak tengil, gampang ngantuk, dan selalu kepikiran ikan.
 * Fakta tentang Prama di sini hanya diambil dari isi halaman (content/).
 */
import { skillGroups } from "@/content/skills";

export type Memory = { counts: Map<string, number>; seen: Set<string> };
export const newMemory = (): Memory => ({ counts: new Map(), seen: new Set() });

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
/** Hitung berapa kali sesuatu terjadi; mengembalikan hitungan setelah ditambah. */
const bump = (m: Memory, key: string) => {
  const n = (m.counts.get(key) ?? 0) + 1;
  m.counts.set(key, n);
  return n;
};
const txt = (el: Element) => (el.textContent ?? "").replace(/\s+/g, " ").replace(/[↗→]/g, "").trim();

export function greeting(hour: number): string {
  if (hour < 4) return "Mrr... jam segini masih melek? Sama dong. Selamat datang di rumah Bos Prama~";
  if (hour < 11) return "Pagi! Aku kucingnya Bos Prama. Silakan liat-liat, aku jagain di bawah sini~";
  if (hour < 15) return "Siang! Aku kucingnya Bos Prama. Udah makan? Aku belum... (kode keras)";
  if (hour < 19) return "Sore~ Aku kucingnya Bos Prama. Santai aja liat-liatnya, aku temenin";
  return "Malem! Aku kucingnya Bos Prama. Jangan begadang ya... kecuali buat liat portofolio ini, hehe";
}

const SECTIONS: Record<string, string[]> = {
  pengalaman: [
    "Ini perjalanan Bos Prama! Sekarang dia magang di CIMB Niaga lho, keren kan?",
    "Dulu dia bangun ulang CRM buat 3.788 pengguna. Aku nemenin dari pangkuannya~",
  ],
  proyek: [
    "Proyek-proyek Bos Prama! Datanya langsung dari GitHub, jadi selalu yang terbaru",
    "Psst, ada game Snake di sini. Ularnya boleh aku kejar gak?",
  ],
  keahlian: [
    "Backend di depan, security di belakang. Klik logonya, nanti dijelasin satu-satu~",
  ],
  terminal: [
    "Psst... coba ketik 'sudo hire prama' di terminal itu ;3",
  ],
  kontak: [
    "Udah sampai bawah! Jadi... mau ngajak Bos Prama kerja bareng? Aku setuju banget!",
  ],
};
export function forSection(id: string, m: Memory): string | null {
  if (m.seen.has(`sec:${id}`) || !SECTIONS[id]) return null;
  m.seen.add(`sec:${id}`);
  return pick(SECTIONS[id]);
}

const IDLE = [
  "Bos Prama lagi ngoding, aku yang jagain websitenya~",
  "Hmm... kapan ya ada yang ngasih ikan...",
  "Kalau bosen, elus aku aja. Gratis kok~",
  "*jilat-jilat kaki* ...apa liat-liat? :3",
  "Tau gak, IPK Bos Prama 4.00. Aku ikut bangga, walau aku gak kuliah",
];
export const idleThought = () => pick(IDLE);

const SKILL_LINES: Record<string, string> = {
  PHP: "PHP! Bahasa andalan Bos Prama. CRM 3.788 pengguna itu dibangun pakai ini~",
  Laravel: "Laravel! Ada RBAC 6 tingkat sama migrasi MD5 ke bcrypt. Aman deh, kayak aku jagain ikan",
  Python: "Python... ular?! Oh, bahasa pemrograman. Skripsi Bos Prama pakai ini lho",
  MySQL: "MySQL, tempat Bos Prama nyimpen data. Kalau aku, nyimpennya di bawah sofa",
  CoreUI: "CoreUI bikin dashboard CRM-nya rapi. Serapi buluku habis grooming~",
  "Kali Linux": "Kali Linux! Mode hacker Bos Prama. Tenang, hacker yang baik kok",
  Nmap: "Nmap buat nyari port yang kebuka. Aku juga suka nyari pintu yang kebuka~",
  Wireshark: "Wireshark ngintip paket data. Kayak aku ngintip paket kiriman, siapa tau isinya ikan",
  "Burp Suite": "Burp Suite! ...burp. Maaf, abis makan",
  "OWASP ZAP": "OWASP ZAP, pemindai celah keamanan. ZAP! Kedengarannya kayak jurus",
  Postman: "Postman buat ngetes API. Tukang posnya gak bawa ikan ya?",
  Git: "Git! Semua perubahan kode tercatat. Coba aku juga punya, biar ketauan siapa yang makan ikanku",
  Docker: "Docker = kotak-kotak buat aplikasi. Kotak? Aku mau masuk!",
};
function skillLine(name: string): string {
  if (SKILL_LINES[name]) return SKILL_LINES[name];
  const skill = skillGroups.flatMap((g) => g.items).find((s) => s.name === name);
  const where = skill?.usage[0]?.where;
  return where
    ? `${name}! Bos Prama pakai ini di ${where}. Aku saksinya~`
    : `${name}! Bos Prama lagi terus ngulik ini. Aku temenin belajar~`;
}

const CERT_LINES: [RegExp, string][] = [
  [/BNSP/i, "Sertifikat BNSP! Resmi dari negara, Bos Prama itu Analis Program beneran~"],
  [/MikroTik|MTCNA/i, "MTCNA MikroTik! Bos Prama juga ngerti jaringan. Kabel-kabelnya jangan aku gigit ya"],
  [/PHPid/i, "Sertifikat PHPid! PHP lagi, PHP terus. Setia banget dia sama PHP"],
  [/Python|PCAP/i, "PCAP Python! Ularnya udah jinak di tangan Bos Prama"],
  [/TOEFL/i, "TOEFL! Bos Prama bisa bahasa Inggris. Aku bisanya bahasa meong"],
  [/Cisco|Cyber/i, "Cisco Cybersecurity! Pantes websitenya aman, gak ada tikus yang bisa masuk"],
];
const certLine = (label: string) =>
  CERT_LINES.find(([re]) => re.test(label))?.[1] ?? `Sertifikat ${label}! Aku bangga banget sama Bos Prama`;

const FILTER_LINES: Record<string, string> = {
  Semua: "Semua proyek! Aku suka yang banyak-banyak, kayak porsi makanku",
  PHP: "PHP! Ini kesukaan Bos Prama, ada toko online pakaian juga lho",
  Python: "Python! Sssst... ularnya lagi tidur. Ada aplikasi todolist di sini",
  JavaScript: "JavaScript! Ada game Snake. Akhirnya ular yang boleh aku kejar~",
  Dart: "Dart, buat aplikasi mobile. Panahnya mana? Aku mau main lempar-lemparan",
};

const MODE_NIGHT = ["Asik, waktunya pakai piyama! Ayo bobo~", "Lampunya dimatiin... aku ganti baju dulu ya", "Mode malam! Piyamaku lucu kan?"];
const MODE_DAY = ["Pagi! Piyamanya dilepas dulu~", "Silau! Mrrp... mataku...", "Udah terang lagi. Yah, gak jadi bobo deh"];

const TERMINAL: [RegExp, string][] = [
  [/^sudo hire prama|^hire prama/i, "IYA! HIRE BOS PRAMA! Aku ikut kerja juga ya, bayarnya ikan aja"],
  [/^whoami/i, "Itu Bos Prama! Dan aku kucingnya. Paket lengkap~"],
  [/^cat\b/i, "Cat?! Ada yang manggil aku? Oh, perintah terminal... aku kira kangen"],
  [/^ls/i, "Isinya rapi ya? Beda sama laci tempat aku sembunyiin mainan"],
  [/^rm\b/i, "JANGAN DIHAPUS! Itu hasil kerja keras Bos Prama! >:("],
  [/^sudo/i, "Sudo-sudoan... kamu bukan admin di sini, aku yang admin~"],
  [/^help/i, "Bingung? Aku juga suka bingung. Coba 'sudo hire prama' deh ;3"],
  [/^theme/i, "Ganti mode lewat terminal! Kamu hacker ya?"],
  [/^(clear|cls)/i, "Bersih! Kayak mangkok makanku kalau udah abis"],
  [/^exit/i, "Mau ke mana? Jangan pergi dulu dong..."],
];
export function forCommand(cmd: string): string | null {
  const c = cmd.trim();
  if (!c) return null;
  return TERMINAL.find(([re]) => re.test(c))?.[1] ?? null;
}

/** Komentar saat sebuah dialog (keahlian/sertifikat) ditutup. */
export function forDialogClosed(kind: "skill" | "cert", name: string): string {
  return kind === "skill" ? skillLine(name) : certLine(name);
}

export type Remark = { text: string } | { defer: "skill" | "cert"; name: string } | null;

/** Apa kata si kucing saat elemen ini dipencet. Dipanggil sebelum handler elemennya jalan. */
export function forClick(el: HTMLElement, m: Memory): Remark {
  const href = el.getAttribute("href") ?? "";

  // Foto: asli <-> ilustrasi. aria-pressed masih status sebelum diklik.
  if (el.classList.contains("photo-card")) {
    const n = bump(m, "photo");
    if (n >= 6 && n % 2 === 0) return { text: `Udah ${n} kali bolak-balik foto... naksir ya? Hihi` };
    if (el.getAttribute("aria-pressed") !== "true") {
      return { text: pick(["Kira-kira gini penampilan Bos Prama kalau masuk dunia anime ^-^", "Versi anime Bos Prama! Siap jadi tokoh utama~", "Bos Prama mode anime! Tinggal tambahin aku jadi sidekick-nya"]) };
    }
    return { text: pick(["AAAAA GANTENG BANGETTTT <3<3<3", "Balik ke aslinya... tetep ganteng sih. Aku kan kucingnya, wajar bias", "Yang asli lebih kece! <3"]) };
  }

  if (el.classList.contains("mode-btn")) {
    const toNight = !document.documentElement.classList.contains("mode-dark");
    const hour = new Date().getHours();
    if (!toNight && (hour >= 21 || hour < 5)) return { text: "Terang?! Padahal udah malem lho... mataku silau" };
    if (toNight && hour >= 7 && hour < 16) return { text: "Mode malam siang-siang? Oke, aku tidur siang aja deh" };
    return { text: pick(toNight ? MODE_NIGHT : MODE_DAY) };
  }

  if (el.classList.contains("tag")) return { defer: "skill", name: txt(el) };
  if (el.classList.contains("cert")) return { defer: "cert", name: txt(el) };
  if (el.closest("dialog")) return null; // tombol di dalam jendela: komentarnya nanti saat ditutup

  if (el.classList.contains("filter") && el.closest(".filters")) {
    const lang = txt(el);
    return { text: FILTER_LINES[lang] ?? `${lang}? Ternyata Bos Prama juga ngulik ini~` };
  }

  if (el.closest(".term-suggest")) return forCommand(txt(el)) ? { text: forCommand(txt(el))! } : null;

  if (el.classList.contains("run")) {
    const n = bump(m, "hash");
    return { text: n > 2 ? "Hash terus... tenang, hasilnya tetep 36/36. Bos Prama gak bohong~" : "Hashing ulang! 36 skenario, akurasinya 100%. Skripsi Bos Prama nih" };
  }

  const card = el.closest(".card");
  if (card) {
    const title = card.querySelector("h3")?.textContent ?? "proyek ini";
    if (/demo/i.test(txt(el))) {
      if (/snake/i.test(title + href)) return { text: "Game Snake! Main yang bener ya, ularnya jangan sampai nabrak. Itu tugasku" };
      return { text: `Demo ${title}! Coba dimainin, aku nonton dari sini` };
    }
    return { text: pick([`Ngintip kode ${title}? Rapi kok, aku yang ngawasin`, `Kode ${title}! Jangan lupa kasih bintang di GitHub ya~`]) };
  }

  if (/\/cv\/.+\.pdf$/i.test(href)) {
    const n = bump(m, "cv");
    return { text: n > 1 ? "Download CV lagi? Serius nih mau rekrut Bos Prama? >w<" : "CV Bos Prama! Baca sampai habis ya, ada IPK 4.00 di situ~" };
  }
  if (href.startsWith("mailto:") || el.classList.contains("addr")) return { text: "Kirim email ke Bos Prama? Bilang aja kucingnya yang nyuruh~" };
  if (el.closest(".mail") && /salin/i.test(txt(el))) return { text: "Email udah disalin! Jangan lupa dikirim ya, aku tungguin di sini" };
  if (/linkedin\.com/i.test(href)) return { text: "LinkedIn Bos Prama! Kalau connect, sapa dia ya. Dia ramah kok, gak kayak aku pas lapar" };
  if (/github\.com/i.test(href)) return { text: "GitHub Bos Prama! Isinya kode semua... gak ada foto aku :(" };

  if (el.classList.contains("logo") || href === "#top") return { text: "Balik ke atas! Wusss~" };
  if (href === "#pengalaman") return { text: "Ayo liat pengalaman Bos Prama! Aku pandu ya~" };
  if (href === "#proyek") return { text: pick(["Ke proyek! Aku sering tidur di keyboard pas dia ngerjain ini", "Proyeknya keren-keren, aku jamin~"]) };
  if (href === "#keahlian") return { text: "Keahlian Bos Prama! Backend sama security, dua-duanya jago" };
  if (href === "#kontak") return { text: "Mau ngobrol sama Bos Prama? Aku anterin ke kontaknya~" };

  const label = txt(el);
  return label ? { text: `"${label.length > 22 ? `${label.slice(0, 20)}…` : label}"? Aku ikut liat dong~` } : null;
}
