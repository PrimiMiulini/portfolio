/**
 * "Jiwa" si kucing: apa yang dia katakan tergantung tombol yang dipencet, section yang
 * sedang dibaca, jam berapa di dunia nyata, dan apa yang sudah terjadi sebelumnya.
 *
 * Dia kucing peliharaan Prama: manggil majikannya "Bos Prama", bangga banget sama dia,
 * agak tengil, gampang ngambek, dan selalu kepikiran ikan. Ngantuk & piyama hanya saat
 * malam sungguhan (20.00–06.00), bukan karena tema gelap.
 * Fakta tentang Prama di sini hanya diambil dari isi halaman (content/).
 *
 * Cara memilih kalimat (lihat `speak`):
 * - tiap daftar kalimat dikocok seperti kartu, jadi tidak ada ulangan sebelum semuanya keluar;
 * - makin sering satu tombol diklik, makin besar peluang kalimat "lagi?" lalu kalimat ngeledek;
 * - malam hari ada versi ngantuk; habis ngambek, semua komentarnya jutek sebentar;
 * - kombinasi tombol tertentu memicu komentar khusus (sekali saja);
 * - sesekali keluar kalimat langka;
 * - kalimat berbentuk array ditampilkan sebagai beberapa gelembung berurutan.
 */
import { skillGroups } from "@/content/skills";
import { certifications } from "@/content/profile";

/** Satu kalimat, atau beberapa gelembung yang muncul berurutan. */
export type Speech = string | string[];

export type Memory = {
  counts: Map<string, number>;
  seen: Set<string>;
  bags: Map<readonly Speech[], number[]>;
  last: Map<readonly Speech[], number>;
  total: number;
  sulkyUntil: number;
  lastSkill: string;
  now: () => number;
  hour: () => number;
  rand: () => number;
};
export const newMemory = (o: Partial<Pick<Memory, "now" | "hour" | "rand">> = {}): Memory => ({
  counts: new Map(), seen: new Set(), bags: new Map(), last: new Map(),
  total: 0, sulkyUntil: 0, lastSkill: "",
  now: o.now ?? (() => Date.now()),
  hour: o.hour ?? (() => new Date().getHours()),
  rand: o.rand ?? Math.random,
});

/** Malam di dunia nyata: 20.00–05.59. Saat itu dia pakai piyama dan boleh ngantuk. */
export const isNight = (hour: number) => hour >= 20 || hour < 6;

const RARE_CHANCE = 0.05;
const SULK_MS = 20000;

/** Hitung berapa kali sesuatu terjadi; mengembalikan hitungan setelah ditambah. */
const bump = (m: Memory, key: string) => {
  const n = (m.counts.get(key) ?? 0) + 1;
  m.counts.set(key, n);
  return n;
};
const txt = (el: Element) => (el.textContent ?? "").replace(/\s+/g, " ").replace(/[↗→]/g, "").trim();
const fill = (s: Speech, v: Record<string, string>): Speech =>
  Array.isArray(s) ? s.map((x) => fill(x, v) as string) : s.replace(/\{(\w+)\}/g, (_, k) => v[k] ?? "");

/** Ambil satu kalimat dari daftar tanpa mengulang sampai semuanya sudah keluar. */
function draw(m: Memory, arr: readonly Speech[]): Speech {
  if (arr.length === 1) return arr[0];
  let bag = m.bags.get(arr);
  if (!bag?.length) {
    bag = arr.map((_, i) => i);
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(m.rand() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
    // Jangan sampai kalimat terakhir tumpukan lama jadi yang pertama di tumpukan baru.
    if (bag[bag.length - 1] === m.last.get(arr)) [bag[0], bag[bag.length - 1]] = [bag[bag.length - 1], bag[0]];
    m.bags.set(arr, bag);
  }
  const i = bag.pop()!;
  m.last.set(arr, i);
  return arr[i];
}

type Pool = {
  base: readonly Speech[];
  /** Setelah diklik lebih dari 3 kali. */
  again?: readonly Speech[];
  /** Setelah diklik 6 kali atau lebih. */
  spam?: readonly Speech[];
  /** Malam sungguhan saja. */
  night?: readonly Speech[];
};

const SULKY: Speech[] = [
  "Hmph.", "Gak denger. Lagi ngambek.", "*buang muka*", "Iya iya, udah tau. Hmph.",
  "Klik aja sendiri, aku lagi marahan", "...", "Tanya yang lain aja sana",
  "Bulu aku masih berantakan gara-gara kamu", "Aku gak mau ngomong. ...tapi itu bagus sih. HMPH.",
];
const RARE: Speech[] = [
  "Psst... sebenernya aku yang nulis setengah kode website ini. Jangan bilang Bos Prama ya",
  ["Eh, kamu denger itu?", "...", "Oh, cuma suara perutku. Lapar."],
  "Fakta: kucing tidur 12-16 jam sehari. Sisanya buat jagain portofolio ini",
  "Kalau kamu baca ini, kamu orang beruntung! Kalimat ini jarang keluar lho",
  ["Aku punya rahasia...", "Aku pernah mencet Ctrl+S di keyboard Bos Prama.", "Untung kodenya kesimpen, bukan kehapus"],
  "Meong meong meong. (Artinya: hire Bos Prama. Udah aku terjemahin)",
  "Kamu tau gak kenapa kucing suka keyboard? Karena anget. Itu aja sih",
];
const NIGHT_ANY: Speech[] = [
  "{x}... *hoaam*... maaf, udah malem",
  "{x}! ...eh, aku hampir ketiduran",
  "Mrr... {x}. Besok aja liatnya? Enggak ya? Oke deh",
  "Jam segini masih buka {x}? Rajin banget kamu",
];
const AGAIN_ANY: Speech[] = [
  "{x} lagi? Kamu fans berat ya",
  "Udah {n} kali lho {x}-nya diklik~",
  "Hmm, {x} lagi. Kamu nyari sesuatu?",
  "Aku mulai curiga kamu suka {x}",
];
const SPAM_ANY: Speech[] = [
  "{n} kali! Tombol {x} sampai capek tau",
  "Aku udah cerita semua soal {x}. Sekarang giliran kamu yang cerita",
  ["{x}...", "{x} lagi...", "Oke, aku nyerah. Kamu menang."],
  "Kalau klik {x} sekali lagi, aku minta ikan",
];

/** Pemilih utama. `key` = nama tombol untuk hitungan klik, `x` = sebutan singkatnya. */
function speak(m: Memory, key: string, pool: Pool, vars: Record<string, string> = {}): Speech {
  const n = bump(m, key);
  m.total++;
  const v: Record<string, string> = { n: String(n), ...vars };
  if (m.now() < m.sulkyUntil) return draw(m, SULKY);
  if (m.total > 6 && m.rand() < RARE_CHANCE) return draw(m, RARE);
  const night = isNight(m.hour());
  if (night && pool.night && m.rand() < 0.45) return fill(draw(m, pool.night), v);
  if (night && !pool.night && v.x && m.rand() < 0.2) return fill(draw(m, NIGHT_ANY), v);
  if (n > 3) {
    const spam = pool.spam ?? (v.x ? SPAM_ANY : undefined);
    const again = pool.again ?? (v.x ? AGAIN_ANY : undefined);
    if (n >= 6 && spam && m.rand() < 0.4) return fill(draw(m, spam), v);
    if (again && m.rand() < 0.55) return fill(draw(m, again), v);
  }
  return fill(draw(m, pool.base), v);
}

/** Komentar kombinasi, masing-masing sekali saja. */
function once(m: Memory, key: string, ok: boolean, line: Speech): Speech | null {
  if (!ok || m.seen.has(`combo:${key}`)) return null;
  m.seen.add(`combo:${key}`);
  return line;
}
const did = (m: Memory, k: string) => m.seen.has(`did:${k}`);
const mark = (m: Memory, k: string) => m.seen.add(`did:${k}`);
const contactCombo = (m: Memory) => once(m, "cv+mail", did(m, "cv") && (did(m, "copy") || did(m, "mail")),
  ["CV udah, email udah...", "Tinggal kirim! Aku tungguin di sini lho"]);
const hireCombo = (m: Memory) => once(m, "cv+hire", did(m, "cv") && did(m, "hire"),
  ["Udah download CV, udah sudo hire...", "INI SERIUS KAN?! AKU SENENG BANGET"]);

// ---------- sapaan, section, gumaman ----------

export function greeting(hour: number): string {
  if (hour < 6) return "Mrr... jam segini masih melek? Aku udah pakai piyama nih. Selamat datang di rumah Bos Prama~";
  if (hour < 11) return "Pagi! Aku kucingnya Bos Prama. Silakan liat-liat, aku jagain di bawah sini~";
  if (hour < 15) return "Siang! Aku kucingnya Bos Prama. Udah makan? Aku belum... (kode keras)";
  if (hour < 18) return "Sore~ Aku kucingnya Bos Prama. Santai aja liat-liatnya, aku temenin";
  if (hour < 20) return "Malem! Aku kucingnya Bos Prama. Udah makan malam? Aku sih selalu siap makan";
  return "Malem! Aku udah pakai piyama... tapi buat kamu aku melek dulu. Selamat datang di rumah Bos Prama~";
}

const SECTIONS: Record<string, string[]> = {
  pengalaman: [
    "Ini perjalanan Bos Prama! Sekarang dia magang di CIMB Niaga lho, keren kan?",
    "Dulu dia bangun ulang CRM buat 3.788 pengguna. Aku nemenin dari pangkuannya~",
    "Lulusan terbaik UBSI, IPK 4.00. Aku gak ngerti IPK, tapi kedengarannya mantap",
    "Di CIMB Niaga, Bos Prama bikin modul Business Impact Analysis. Namanya panjang, orangnya pinter",
  ],
  proyek: [
    "Proyek-proyek Bos Prama! Datanya langsung dari GitHub, jadi selalu yang terbaru",
    "Psst, ada game Snake di sini. Ularnya boleh aku kejar gak?",
    "Ada toko online pakaian juga. Kira-kira jual baju kucing gak ya?",
    "Pakai filter bahasa di atas biar gampang nyarinya~",
  ],
  keahlian: [
    "Backend di depan, security di belakang. Klik logonya, nanti dijelasin satu-satu~",
    "Logo-logo ini bisa diklik lho. Aku juga punya komentar buat masing-masing, hehe",
    "Ada Python di sini. Tenang, ularnya gak gigit",
  ],
  terminal: [
    "Psst... coba ketik 'sudo hire prama' di terminal itu ;3",
    "Terminal beneran lho, bisa diketik. Coba 'help' dulu~",
    "Kalau kamu ketik 'cat', aku nengok. Itu namaku soalnya",
  ],
  kontak: [
    "Udah sampai bawah! Jadi... mau ngajak Bos Prama kerja bareng? Aku setuju banget!",
    "Ini dia kontaknya! Email, LinkedIn, GitHub, lengkap. Kurang nomor aku aja",
    "Sampai juga di bawah. Makasih udah baca sampai habis~",
  ],
};
export function forSection(id: string, m: Memory): Speech | null {
  if (m.seen.has(`sec:${id}`) || !SECTIONS[id]) return null;
  m.seen.add(`sec:${id}`);
  return draw(m, SECTIONS[id]);
}

const IDLE: Speech[] = [
  "Bos Prama lagi ngoding, aku yang jagain websitenya~",
  "Hmm... kapan ya ada yang ngasih ikan...",
  "Kalau bosen, elus aku aja. Gratis kok~",
  "*jilat-jilat kaki* ...apa liat-liat? :3",
  "Tau gak, IPK Bos Prama 4.00. Aku ikut bangga, walau aku gak kuliah",
  "Lagi baca ya? Aku tungguin. Pelan-pelan aja",
  "*ngejar ekor sendiri* ...eh, kamu liat ya tadi?",
  "Masih di sini? Berarti kamu suka portofolionya. Aku juga~",
  ["Hmm...", "Kalau aku jadi programmer, aku bikin aplikasi pesan antar ikan"],
  "Coba klik logo keahlian, aku punya cerita buat masing-masing",
];
const IDLE_NIGHT: Speech[] = [
  "*hoaam*... udah malem lho. Kamu gak ngantuk?",
  "Mrr... aku udah pakai piyama dari tadi...",
  "Malem-malem liat portofolio. Kamu HRD lembur ya?",
  "Zzz... eh, enggak, aku gak tidur kok!",
];
export const idleThought = (m: Memory): Speech =>
  draw(m, isNight(m.hour()) && m.rand() < 0.5 ? IDLE_NIGHT : IDLE);

// ---------- dielus ----------

const PETTED: Speech[] = [
  "Purrr... enak~", "Meong! Elus lagi dong", "Mrrrp~ hehe", "Nyaa~ geli tau!",
  "Purr purr... di situ, di situ~", "Meoong <3", "Kamu wangi ikan ya?", "Hehe, aku suka kamu~",
  "Bos Prama juga suka ngelus aku kayak gini~", "Purr... kamu boleh main ke sini tiap hari",
  "Belakang telinga! Belakang telinga!", "Elusanmu bintang lima~", "Mrrr... jangan berhenti dulu",
];
const PETTED_NIGHT: Speech[] = [
  "Mrr... ngantuk~", "Purr... elus pelan-pelan ya", "Hoaam... temenin bobo yuk",
  "Meong... udah malem lho~", "Zzz... eh, aku masih bangun kok!", "Purr... piyamaku anget kan?",
];
const PETTED_MAKEUP: Speech[] = [
  "Hmph... ya udah, dimaafin. Tapi pelan-pelan!",
  "...oke, kita baikan. Tapi kamu utang ikan",
  "Purr... eh, aku masih marah! ...dikit doang sih",
];
const ANGRY: Speech[] = [
  "HSSSS! Udah ah!", "Ih! Jangan diuyel terus! >:(", "Grrr... aku ngambek!", "Meong! Bulu aku berantakan tau!",
  "STOP! Aku kucing, bukan squishy!", "Cukup! Aku laporin ke Bos Prama!",
];
const WOKEN: Speech[] = [
  "Hoaaam... siapa sih?", "Mrrr... lima menit lagi...", "Eh? Ada ikan?", "Nyaa... aku lagi mimpi tuna...",
  "Hah?! Aku gak tidur! Cuma merem!", "Mrr... udah malem, kamu kok belum bobo?",
];
export const forWoken = (m: Memory): Speech => draw(m, WOKEN);
/** Dipanggil saat dia marah; setelah ini komentarnya jutek selama beberapa detik. */
export function forAngry(m: Memory): Speech {
  m.sulkyUntil = m.now() + SULK_MS;
  return draw(m, ANGRY);
}
export function forPet(m: Memory): Speech {
  if (m.now() < m.sulkyUntil) { m.sulkyUntil = 0; return draw(m, PETTED_MAKEUP); }
  return draw(m, isNight(m.hour()) ? PETTED_NIGHT : PETTED);
}

// ---------- keahlian & sertifikat ----------

const SKILLS: Record<string, Speech[]> = {
  PHP: [
    "PHP! Bahasa andalan Bos Prama. CRM 3.788 pengguna itu dibangun pakai ini~",
    "PHP juga dipakai di toko online pakaian Bos Prama. Serbaguna kayak aku",
    "PHP, PHP, PHP. Kalau Bos Prama ngigau, kayaknya nyebut PHP",
  ],
  Laravel: [
    "Laravel! Ada RBAC 6 tingkat sama migrasi MD5 ke bcrypt. Aman deh, kayak aku jagain ikan",
    "Laravel itu framework utama CRM-nya. Rapi, kayak tempat tidurku (kadang)",
    ["RBAC 6 tingkat itu artinya ada 6 jenis peran.", "Di rumah cuma 2: Bos Prama sama aku. Aku yang paling atas"],
  ],
  Python: [
    "Python... ular?! Oh, bahasa pemrograman. Skripsi Bos Prama pakai ini lho",
    "Pakai Python, Bos Prama ngebandingin SHA-256 sama SHA-3. Hasilnya akurat 100%!",
    "Todolist Bos Prama juga pakai Python, Flask katanya. Bukan flask buat minum ya",
  ],
  MySQL: [
    "MySQL, tempat Bos Prama nyimpen data. Kalau aku, nyimpennya di bawah sofa",
    "MySQL dipakai di CIMB Niaga, CRM, Todolist, sampai toko online. Laris!",
    "Tabel, baris, kolom... Aku cuma tau tabel makan",
  ],
  CoreUI: [
    "CoreUI bikin dashboard CRM-nya rapi. Serapi buluku habis grooming~",
    "CoreUI = dashboard cakep tanpa ribet. Kayak aku, cakep tanpa usaha",
  ],
  "Kali Linux": [
    "Kali Linux! Mode hacker Bos Prama. Tenang, hacker yang baik kok",
    "Kali Linux punya ratusan tools security. Aku punya satu: cakar",
    ["Kali Linux...", "Kali-kali aku dikasih ikan. Hehe, pelesetan"],
  ],
  Nmap: [
    "Nmap buat nyari port yang kebuka. Aku juga suka nyari pintu yang kebuka~",
    "Nmap: scan jaringan. Aku: scan dapur, siapa tau ada ikan",
  ],
  Wireshark: [
    "Wireshark ngintip paket data. Kayak aku ngintip paket kiriman, siapa tau isinya ikan",
    "Wire... shark? Hiu kabel? Aku gak takut! ...dikit sih",
  ],
  "Burp Suite": [
    ["Burp Suite!", "...burp.", "Maaf, abis makan"],
    "Burp Suite bisa nyegat request. Aku bisa nyegat kamu pas mau pergi~",
  ],
  "OWASP ZAP": [
    "OWASP ZAP, pemindai celah keamanan. ZAP! Kedengarannya kayak jurus",
    ["ZAP!", "ZAP ZAP!", "...maaf, aku latihan jurus"],
  ],
  Postman: [
    "Postman buat ngetes API. Tukang posnya gak bawa ikan ya?",
    "Request, response... Aku request ikan, response-nya 'nanti'. Selalu nanti",
  ],
  Git: [
    "Git! Semua perubahan kode tercatat. Coba aku juga punya, biar ketauan siapa yang makan ikanku",
    "Website ini juga ada di Git. Tiap kali aku injek keyboard, ketauan deh",
    "git commit -m \"kucing lewat\". Itu commit favoritku",
  ],
  Docker: [
    "Docker = kotak-kotak buat aplikasi. Kotak? Aku mau masuk!",
    "Container! Kucing dan kotak itu jodoh, kamu tau kan?",
  ],
};
const SKILL_ANY: Speech[] = [
  "{x}! Bos Prama pakai ini di {where}. Aku saksinya~",
  "{x}! Bos Prama lagi terus ngulik ini. Aku temenin belajar~",
];
const SKILL_NIGHT: Speech[] = [
  "{x}... Bos Prama suka ngulik ini sampai malem. Kayak sekarang",
  "*hoaam* {x}. Besok aku ceritain lagi ya, ngantuk",
];
const allSkills = skillGroups.flatMap((g) => g.items);
function skillLine(name: string, m: Memory): Speech {
  const where = allSkills.find((s) => s.name === name)?.usage[0]?.where;
  const base = SKILLS[name] ?? (where ? [SKILL_ANY[0]] : [SKILL_ANY[1]]);
  // Pool per keahlian disimpan supaya tumpukan kartunya tidak dibuat ulang tiap klik.
  return speak(m, `skill:${name}`, skillPool(name, base), { x: name, where: where ?? "" });
}
const skillPools = new Map<string, Pool>();
const skillPool = (name: string, base: readonly Speech[]) => {
  let p = skillPools.get(name);
  if (!p) skillPools.set(name, (p = { base, night: SKILL_NIGHT }));
  return p;
};

const CERTS: [RegExp, string, Speech[]][] = [
  [/BNSP/i, "BNSP", [
    "Sertifikat BNSP! Resmi dari negara, Bos Prama itu Analis Program beneran~",
    "BNSP berlaku 3 tahun. Aku juga mau sertifikat 'Kucing Teladan', berlaku seumur hidup",
    "Analis Program, bidang pengembang perangkat lunak. Kedengarannya penting, dan emang penting!",
  ]],
  [/MikroTik|MTCNA/i, "MTCNA", [
    "MTCNA MikroTik! Bos Prama juga ngerti jaringan. Kabel-kabelnya jangan aku gigit ya",
    "Jaringan, router, kabel... Aku cuma ngerti benang wol",
  ]],
  [/PHPid/i, "PHPid", [
    "Sertifikat PHPid! PHP lagi, PHP terus. Setia banget dia sama PHP",
    "Lulus ujian Mini Project HRIS dari PHPid. HRIS itu sistem HR... pas buat kamu yang HRD, hehe",
  ]],
  [/Python|PCAP/i, "PCAP", [
    "PCAP Python! Ularnya udah jinak di tangan Bos Prama",
    "Dari Cisco sama Python Institute. Ular yang berpendidikan~",
  ]],
  [/TOEFL/i, "TOEFL", [
    "TOEFL! Bos Prama bisa bahasa Inggris. Aku bisanya bahasa meong",
    "Skor TOEFL-nya 657! Aku cuma bisa bilang 'meow' pakai aksen British",
    ["Hello, I am cat.", "...udah, itu doang bahasa Inggrisku"],
  ]],
  [/Cisco|Cyber/i, "Cisco", [
    "Cisco Cybersecurity! Pantes websitenya aman, gak ada tikus yang bisa masuk",
    "Security lagi! Bos Prama serius soal keamanan. Aku juga, soal keamanan makananku",
  ]],
];
const CERT_ANY: Speech[] = ["Sertifikat {x}! Aku bangga banget sama Bos Prama"];
const certPools = new Map<string, Pool>();
function certLine(label: string, m: Memory): Speech {
  const hit = CERTS.find(([re]) => re.test(label));
  const short = hit?.[1] ?? label;
  let p = certPools.get(short);
  if (!p) certPools.set(short, (p = { base: hit?.[2] ?? CERT_ANY }));
  return speak(m, `cert:${short}`, p, { x: short });
}

/** Komentar saat sebuah dialog (keahlian/sertifikat) ditutup. */
export function forDialogClosed(kind: "skill" | "cert", name: string, m: Memory): Speech {
  if (kind === "cert") {
    const line = certLine(name, m);
    m.seen.add(`cert:${name}`);
    const seen = certifications.filter((c) => m.seen.has(`cert:${c.label}`)).length;
    return once(m, "all-certs", seen >= certifications.length,
      `Semua ${certifications.length} sertifikat udah kamu liat! Bos Prama pasti seneng banget~`) ?? line;
  }
  const line = skillLine(name, m);
  const prev = m.lastSkill;
  m.lastSkill = name;
  m.seen.add(`skill:${name}`);
  const opened = allSkills.filter((s) => m.seen.has(`skill:${s.name}`)).length;
  return once(m, "all-skills", opened >= allSkills.length,
      ["Kamu udah buka semua keahlian Bos Prama!", `${allSkills.length} dari ${allSkills.length}. Lulus kelas Bos Prama, nilai A+~`])
    ?? once(m, "nmap-wireshark", prev === "Nmap" && name === "Wireshark",
      "Nyari port dulu, terus ngintip paket... kamu hacker juga ya? Yang baik kan?")
    ?? once(m, "burp-zap", /^(Burp Suite|OWASP ZAP)$/.test(prev) && /^(Burp Suite|OWASP ZAP)$/.test(name) && prev !== name,
      "Burp Suite sama ZAP sekaligus? Jangan tes website ini ya, nanti ketauan aku nyembunyiin ikan")
    ?? line;
}

// ---------- tombol lain ----------

const PHOTO_TO_ANIME: Pool = {
  base: [
    "Kira-kira gini penampilan Bos Prama kalau masuk dunia anime ^-^",
    "Versi anime Bos Prama! Siap jadi tokoh utama~",
    "Bos Prama mode anime! Tinggal tambahin aku jadi sidekick-nya",
    "Transformasi! Bos Prama masuk isekai jadi programmer terkuat",
    "Versi anime-nya cakep ya. Aku juga mau digambar, pose paling imut",
  ],
};
const PHOTO_TO_REAL: Pool = {
  base: [
    "AAAAA GANTENG BANGETTTT <3<3<3",
    "Balik ke aslinya... tetep ganteng sih. Aku kan kucingnya, wajar bias",
    "Yang asli lebih kece! <3",
    "Ini dia aslinya! Senyumnya bikin aku lupa lapar. ...sebentar doang",
    "Dunia nyata! Tetep tokoh utama di hatiku",
  ],
};
const PHOTO_SPAM: Speech[] = [
  "Udah {n} kali bolak-balik foto... naksir ya? Hihi",
  "{n} kali! Fotonya sampai pusing muter-muter",
  "Anime, asli, anime, asli... kamu bingung pilih yang mana ya?",
];

const MODE_TO_DARK: Pool = {
  base: [
    "Lampu dimatiin! Tenang, aku masih melek kok",
    "Mode gelap! Bulu oranyeku makin nyala ya?",
    "Gelap-gelapan... kayak di kolong sofa, tempat favoritku",
    "Mode gelap! Mataku jadi gede kayak kucing beneran. Eh, aku emang kucing",
  ],
  night: ["Pas, udah malem beneran. Piyamaku cocok sama mode gelap~", "Gelap + malem = waktunya bobo... tapi aku temenin dulu"],
  again: ["Gelap lagi? Kamu suka main lampu ya", "Nyala, mati, nyala, mati... ini disko?"],
};
const MODE_TO_LIGHT: Pool = {
  base: [
    "Terang lagi! Buluku jadi keliatan kinclong",
    "Silau dikit, tapi oke~",
    "Lampu nyala! Siapa yang matiin tadi?",
    "Mode terang! Pas buat berjemur",
  ],
  night: ["Terang?! Udah malem lho... mataku silau, aku kan udah pakai piyama", "Mrr... lampunya kok dinyalain, aku hampir bobo"],
  again: ["Terang lagi? Kamu suka main lampu ya", "Nyala, mati, nyala... aku jadi pusing"],
};

const FILTERS: Record<string, Speech[]> = {
  Semua: [
    "Semua proyek! Aku suka yang banyak-banyak, kayak porsi makanku",
    "Tampilin semua! Gak pilih kasih, kayak Bos Prama ke aku",
  ],
  PHP: [
    "PHP! Ini kesukaan Bos Prama, ada toko online pakaian juga lho",
    "PHP lagi, PHP terus. Udah kayak aku sama ikan",
  ],
  Python: [
    "Python! Sssst... ularnya lagi diem. Ada aplikasi todolist di sini",
    "Todolist pakai Flask, 3 peran pengguna. Aku perannya: pengawas",
  ],
  JavaScript: [
    "JavaScript! Ada game Snake. Akhirnya ular yang boleh aku kejar~",
    "JavaScript murni, tanpa framework. Polos kayak aku",
  ],
  Dart: [
    "Dart, buat aplikasi mobile. Panahnya mana? Aku mau main lempar-lemparan",
    "Weather App pakai Flutter! Semoga cuacanya cerah, aku mau berjemur",
  ],
};
const FILTER_ANY: Speech[] = ["{x}? Ternyata Bos Prama juga ngulik ini~"];
const filterPools = new Map<string, Pool>();

const HASH: Pool = {
  base: [
    "Hashing ulang! 36 skenario, akurasinya 100%. Skripsi Bos Prama nih",
    "SHA-256 lawan SHA-3! Ronde berikutnya... mulai!",
    "Chunk 64 sampai 1024 KB. Aku makan juga per chunk, biar gak keselek",
  ],
  again: [
    "Hash terus... tenang, hasilnya tetep 36/36. Bos Prama gak bohong~",
    "Masih gak percaya? 36 dari 36, 100%. Udah, percaya aja",
  ],
  spam: ["Kamu mau ngetes CPU-nya ya? {n} kali lho", ["Hash...", "hash...", "hashtag kucinglucu"]],
};

const CODE: Pool = {
  base: [
    "Ngintip kode {x}? Rapi kok, aku yang ngawasin",
    "Kode {x}! Jangan lupa kasih bintang di GitHub ya~",
    "{x}! Kalau nemu bulu kucing di kodenya, itu punyaku",
    "Buka repo {x}! Baca README-nya dulu ya, biar gak nyasar",
  ],
  night: ["Malem-malem baca kode {x}? Kamu developer sejati", "Kode {x}... *hoaam*... kodenya gak bikin ngantuk kok, aku aja yang ngantuk"],
};
const DEMO: Pool = {
  base: [
    "Demo {x}! Coba dimainin, aku nonton dari sini",
    "Live demo {x}! Langsung jalan, gak pakai lama",
    "Cobain {x}! Kalau ada bug, salahin aku aja. Aku tadi lewat keyboard",
  ],
};
const DEMO_SNAKE: Pool = {
  base: [
    "Game Snake! Main yang bener ya, ularnya jangan sampai nabrak",
    "Snake & Apple! Apelnya buat ular, ikannya buat aku ya",
    "Main Snake! Skor tertinggimu berapa? Aku tebak... 3. Hehe, bercanda",
  ],
  again: ["Main Snake lagi? Ketagihan ya~", "Snake lagi! Aku jadi suporter, ayo ayo!"],
};
const DEMO_SHOP: Pool = {
  base: [
    "Toko online pakaian! Ada baju kucing gak ya di situ?",
    "Belanja dulu! Ada katalog pria, wanita, aksesoris. Kalung lonceng ada gak?",
    "Toko baju buatan Bos Prama, lengkap sama keranjang dan checkout~",
  ],
};

const CV: Pool = {
  base: [
    "CV Bos Prama! Baca sampai habis ya, ada IPK 4.00 di situ~",
    "Unduh CV! Isinya padat, kayak perutku habis makan",
    "CV-nya udah aku cek, aman. Gak ada bulu nyelip",
  ],
  again: [
    "Download CV lagi? Serius nih mau rekrut Bos Prama? >w<",
    "CV lagi! Satu buat kamu, satu buat bos kamu ya?",
  ],
  spam: ["{n} kali download CV! Satu kantor kebagian semua nih"],
  night: ["Lembur baca CV? Kamu HRD teladan", "CV malem-malem... semoga besok ada kabar baik buat Bos Prama~"],
};
const MAIL: Pool = {
  base: [
    "Kirim email ke Bos Prama? Bilang aja kucingnya yang nyuruh~",
    "Email! Bos Prama biasanya cepet bales kok",
    "Tulis yang baik ya. Kalau bisa, sebut nama aku. Eh, aku belum dikasih nama",
  ],
};
const COPY: Pool = {
  base: [
    "Email udah disalin! Jangan lupa dikirim ya, aku tungguin di sini",
    "Tersalin! Tinggal paste. Ctrl+V, bukan Ctrl+Meong",
    "Udah di clipboard! Jangan sampai ketimpa copy-an lain ya",
  ],
};
const LINKEDIN: Pool = {
  base: [
    "LinkedIn Bos Prama! Kalau connect, sapa dia ya. Dia ramah kok, gak kayak aku pas lapar",
    "LinkedIn! Tempat orang-orang profesional. Aku profesional juga, profesional tidur",
    "Connect dulu! Aku gak punya LinkedIn, kucing belum boleh daftar",
  ],
  night: ["LinkedIn jam segini? Networking malam, keren juga"],
};
const GITHUB: Pool = {
  base: [
    "GitHub Bos Prama! Isinya kode semua... gak ada foto aku :(",
    "GitHub! Kasih bintang ya, bintang itu kayak ikan buat programmer",
    "Repo-repo Bos Prama di sini. Yang tampil di portofolio itu yang bertopik 'portfolio'",
  ],
  night: ["GitHub malem-malem? Pasti kamu developer juga", "Mrr... kontribusi hijau-hijau itu Bos Prama yang ngisi, bukan aku"],
};
const NAV: Record<string, Pool> = {
  "#top": { base: ["Balik ke atas! Wusss~", "Naik lift! Lantai paling atas~", "Ke atas! Aku lari duluan ya"] },
  "#pengalaman": { base: ["Ayo liat pengalaman Bos Prama! Aku pandu ya~", "Pengalaman! Dari CRM sampai CIMB Niaga", "Ke perjalanan karier Bos Prama, ikutin aku~"] },
  "#proyek": { base: ["Ke proyek! Aku sering tidur di keyboard pas dia ngerjain ini", "Proyeknya keren-keren, aku jamin~", "Ada game Snake di sana lho. Ayo!"] },
  "#keahlian": { base: ["Keahlian Bos Prama! Backend sama security, dua-duanya jago", "Ke keahlian! Logonya bisa diklik satu-satu", "Jurus-jurus Bos Prama, ayo diliat~"] },
  "#kontak": { base: ["Mau ngobrol sama Bos Prama? Aku anterin ke kontaknya~", "Ke kontak! Aku udah gak sabar", "Langsung ke kontak? Aku suka orang yang to the point"] },
};
const OTHER: Pool = { base: ["\"{x}\"? Aku ikut liat dong~", "\"{x}\"! Ayo, aku temenin", "Oh, \"{x}\". Pilihan bagus~"] };

// ---------- terminal ----------

const TERMINAL: [RegExp, string, Pool][] = [
  [/^(sudo )?hire prama/i, "hire", {
    base: [
      "IYA! HIRE BOS PRAMA! Aku ikut kerja juga ya, bayarnya ikan aja",
      ["Permintaan diterima!", "Mengirim berkas Bos Prama ke HRD...", "Sukses! (semoga beneran)"],
      "Keputusan terbaik hari ini! Aku setuju 1000%",
    ],
    again: ["Hire lagi? Mau hire dua kali? Boleh banget!", "Kamu udah yakin banget ya. Aku juga!"],
  }],
  [/^whoami/i, "whoami", { base: ["Itu Bos Prama! Dan aku kucingnya. Paket lengkap~", "Backend developer, security enthusiast, majikan kucing terbaik", "Kamu tamu. Bos Prama pemilik rumah. Aku penguasa rumah"] }],
  [/^cat\b/i, "cat", { base: ["Cat?! Ada yang manggil aku? Oh, perintah terminal... aku kira kangen", "Iya? Aku di sini! ...oh, bukan aku ya", "Meong! Kamu panggil aku? Hehe"] }],
  [/^ls/i, "ls", { base: ["Isinya rapi ya? Beda sama laci tempat aku sembunyiin mainan", "ls! Liat-liat isi folder. Ada folder ikan gak?", "Semua proyek Bos Prama, langsung dari GitHub"] }],
  [/^rm\b/i, "rm", { base: ["JANGAN DIHAPUS! Itu hasil kerja keras Bos Prama! >:(", "rm?! Aku gigit kabelnya ya kalau berani!", "HSSS! Gak ada hapus-hapusan di rumah ini"] }],
  [/^sudo/i, "sudo", { base: ["Sudo-sudoan... kamu bukan admin di sini, aku yang admin~", "Akses ditolak. Kata siapa? Kata aku.", "Password-nya? 'ikan123'. Eh, jangan bilang siapa-siapa"] }],
  [/^help/i, "help", { base: ["Bingung? Aku juga suka bingung. Coba 'sudo hire prama' deh ;3", "Bantuan datang! Aku rekomendasiin 'whoami' dulu", "Daftar perintahnya ada. Yang paling bagus gak ada di daftar, hehe"] }],
  [/^sertifikat/i, "certs", { base: ["Enam sertifikat! Aku cuma punya satu: kalung lonceng", "Sertifikat semua! Pajang di dinding, sebelah fotoku"] }],
  [/^kontak/i, "kontak", { base: ["Kontak Bos Prama! Hubungi ya, dia nunggu", "Email, LinkedIn, GitHub. Pilih yang paling kamu suka~"] }],
  [/^cv\b|cv\.pdf/i, "cv", { base: ["Buka CV lewat terminal! Gaya hacker banget", "CV-nya kebuka di tab baru. Jangan lupa balik ke sini ya"] }],
  [/^github/i, "github", { base: ["GitHub lewat terminal! Kamu developer ya?", "Ke GitHub! Kasih bintang ya, satu aja cukup"] }],
  [/^date/i, "date", { base: ["Waktunya... makan! Selalu waktunya makan", "Cek jam? Aku gak butuh jam, perutku udah ngasih tau"], night: ["Udah jam segini lho... piyamaku udah dipakai dari tadi"] }],
  [/^echo/i, "echo", { base: ["Echo... echo... echo... aku suka gema!", "Kamu ngomong apa, terminalnya ngulang. Kayak burung beo"] }],
  [/^history/i, "history", { base: ["Riwayatmu ketauan semua, hihi", "Wah, kamu udah ngetik banyak juga ya"] }],
  [/^(clear|cls)/i, "clear", { base: ["Bersih! Kayak mangkok makanku kalau udah abis", "Layar bersih! Mulai lembaran baru~", "Bersih-bersih! Aku juga mau dimandiin... eh, enggak deng"] }],
  [/^exit/i, "exit", { base: ["Mau ke mana? Jangan pergi dulu dong...", "Exit?! Masih ada yang belum kamu liat lho", "Jangan... aku belum dikasih ikan..."] }],
];
export function forCommand(cmd: string, m: Memory): Speech | null {
  const c = cmd.trim();
  if (!c) return null;
  const hit = TERMINAL.find(([re]) => re.test(c));
  if (!hit) return null;
  const [, key, pool] = hit;
  const line = speak(m, `cmd:${key}`, pool);
  if (key === "hire") { mark(m, "hire"); return hireCombo(m) ?? line; }
  if (key === "cv") { mark(m, "cv"); return hireCombo(m) ?? contactCombo(m) ?? line; }
  return line;
}

// ---------- klik ----------

export type Remark = { text: Speech } | { defer: "skill" | "cert"; name: string } | null;
const say = (s: Speech): Remark => ({ text: s });

/** Apa kata si kucing saat elemen ini dipencet. Dipanggil sebelum handler elemennya jalan. */
export function forClick(el: HTMLElement, m: Memory): Remark {
  const href = el.getAttribute("href") ?? "";

  // Foto: asli <-> ilustrasi. aria-pressed masih status sebelum diklik.
  if (el.classList.contains("photo-card")) {
    const toAnime = el.getAttribute("aria-pressed") !== "true";
    const n = (m.counts.get("photo") ?? 0) + 1;
    if (n >= 6 && n % 2 === 0) { bump(m, "photo"); return say(fill(draw(m, PHOTO_SPAM), { n: String(n) })); }
    const line = speak(m, "photo", toAnime ? PHOTO_TO_ANIME : PHOTO_TO_REAL);
    return say(line);
  }

  if (el.classList.contains("mode-btn")) {
    const toDark = !document.documentElement.classList.contains("mode-dark");
    return say(speak(m, "mode", toDark ? MODE_TO_DARK : MODE_TO_LIGHT));
  }

  if (el.classList.contains("tag")) return { defer: "skill", name: txt(el) };
  if (el.classList.contains("cert")) return { defer: "cert", name: txt(el) };
  if (el.closest("dialog")) return null; // tombol di dalam jendela: komentarnya nanti saat ditutup

  if (el.classList.contains("filter") && el.closest(".filters")) {
    const lang = txt(el);
    let p = filterPools.get(lang);
    if (!p) filterPools.set(lang, (p = { base: FILTERS[lang] ?? FILTER_ANY }));
    const line = speak(m, `filter:${lang}`, p, { x: lang });
    m.seen.add(`filter:${lang}`);
    const all = [...(el.closest(".filters")?.querySelectorAll?.(".filter") ?? [])].map(txt);
    return say(once(m, "all-filters", all.length > 1 && all.every((l) => m.seen.has(`filter:${l}`)),
      "Semua filter udah dicoba! Teliti banget, cocok jadi HRD-nya Bos Prama") ?? line);
  }

  if (el.closest(".term-suggest")) {
    const line = forCommand(txt(el), m);
    return line ? say(line) : null;
  }

  if (el.classList.contains("run")) return say(speak(m, "hash", HASH));

  const card = el.closest(".card");
  if (card) {
    const title = card.querySelector("h3")?.textContent ?? "proyek ini";
    if (/demo/i.test(txt(el))) {
      if (/snake/i.test(title + href)) return say(speak(m, "demo:snake", DEMO_SNAKE, { x: title }));
      if (/toko|cloth/i.test(title + href)) return say(speak(m, "demo:shop", DEMO_SHOP, { x: title }));
      return say(speak(m, `demo:${title}`, DEMO, { x: title }));
    }
    return say(speak(m, `code:${title}`, CODE, { x: title }));
  }

  if (/\/cv\/.+\.pdf$/i.test(href)) {
    const line = speak(m, "cv", CV, { x: "CV" });
    mark(m, "cv");
    return say(hireCombo(m) ?? contactCombo(m) ?? line);
  }
  if (href.startsWith("mailto:") || el.classList.contains("addr")) {
    const line = speak(m, "mail", MAIL, { x: "email" });
    mark(m, "mail");
    return say(contactCombo(m) ?? line);
  }
  if (el.closest(".mail") && /salin|tersalin/i.test(txt(el))) {
    const line = speak(m, "copy", COPY, { x: "salin email" });
    mark(m, "copy");
    return say(contactCombo(m) ?? line);
  }
  if (/linkedin\.com/i.test(href)) return say(speak(m, "linkedin", LINKEDIN, { x: "LinkedIn" }));
  if (/github\.com/i.test(href)) return say(speak(m, "github", GITHUB, { x: "GitHub" }));

  const nav = el.classList.contains("logo") ? "#top" : href;
  if (NAV[nav]) return say(speak(m, `nav:${nav}`, NAV[nav]));

  const label = txt(el);
  return label ? say(speak(m, `other:${label}`, OTHER, { x: label.length > 22 ? `${label.slice(0, 20)}…` : label })) : null;
}
