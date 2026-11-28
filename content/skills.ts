/**
 * Keahlian yang tampil di halaman, dengan penjelasan singkat dan pemakaian di proyek Prama.
 * `usage` hanya diisi dari data Prama (pesan, CV, repo GitHub). Yang belum ada datanya dibiarkan kosong.
 */
export type SkillUsage = { where: string; what: string; href?: string };
export type Skill = { name: string; desc: string; usage: SkillUsage[] };
export type SkillGroup = { group: string; items: Skill[] };

const CRM = "CRM PT Asia Pro Berjangka (2025)";

export const skillGroups: SkillGroup[] = [
  {
    group: "Backend & Web",
    items: [
      {
        name: "PHP",
        desc: "Bahasa pemrograman sisi server yang banyak dipakai untuk membangun aplikasi web.",
        usage: [
          { where: CRM, what: "Bahasa utama saat membangun ulang CRM berbasis web untuk 3.788 pengguna." },
          { where: "Toko Online Pakaian", what: "Katalog produk, keranjang, checkout, login, dan panel admin.", href: "https://github.com/PrimiMiulini/cloth-web-master" },
          { where: "B2C Sales Website (2024)", what: "Fitur backend untuk pengelolaan data produk, pelanggan, dan transaksi." },
        ],
      },
      {
        name: "Laravel",
        desc: "Framework PHP dengan routing, ORM Eloquent, migrasi database, dan autentikasi bawaan.",
        usage: [
          { where: CRM, what: "Framework utama CRM: RBAC 6 tingkatan peran, migrasi password MD5 ke bcrypt, dan relasi data pelanggan serta akun trading." },
        ],
      },
      {
        name: "Python",
        desc: "Bahasa pemrograman serbaguna untuk aplikasi web, otomasi, dan analisis data.",
        usage: [
          { where: "File Integrity Analyzer (skripsi, 2026)", what: "Menguji SHA-256 dan SHA-3 dengan hashlib, mengukur memori dengan tracemalloc dan psutil, visualisasi dengan matplotlib." },
          { where: "Todolist", what: "Aplikasi manajemen tugas dengan Flask dan 3 peran pengguna.", href: "https://github.com/PrimiMiulini/todolist" },
        ],
      },
      {
        name: "MySQL",
        desc: "Sistem basis data relasional berbasis SQL.",
        usage: [
          { where: "BCM Tools, CIMB Niaga (2026)", what: "Integrasi data master ke modul Business Impact Analysis." },
          { where: CRM, what: "Basis data CRM untuk 3.788 pengguna, data pelanggan, dan akun trading." },
          { where: "Todolist", what: "Penyimpanan tugas, pengguna, dan riwayat.", href: "https://github.com/PrimiMiulini/todolist" },
          { where: "Toko Online Pakaian", what: "Data produk, keranjang, dan pengguna.", href: "https://github.com/PrimiMiulini/cloth-web-master" },
        ],
      },
      {
        name: "CoreUI",
        desc: "Kumpulan template dan komponen UI admin dashboard berbasis Bootstrap.",
        usage: [{ where: CRM, what: "Tampilan dashboard admin CRM." }],
      },
    ],
  },
  {
    group: "Security",
    items: [
      { name: "Kali Linux", desc: "Distribusi Linux untuk uji penetrasi dan audit keamanan, berisi ratusan tools security.", usage: [] },
      { name: "Nmap", desc: "Pemindai jaringan untuk menemukan host, port terbuka, dan layanan yang berjalan.", usage: [] },
      { name: "Wireshark", desc: "Penganalisis paket untuk menangkap dan memeriksa lalu lintas jaringan.", usage: [] },
      { name: "Burp Suite", desc: "Proxy dan perangkat uji keamanan aplikasi web untuk mencegat dan memodifikasi request.", usage: [] },
      { name: "OWASP ZAP", desc: "Pemindai keamanan aplikasi web open source dari OWASP untuk menemukan celah umum.", usage: [] },
    ],
  },
  {
    group: "Tools",
    items: [
      { name: "Postman", desc: "Aplikasi untuk menyusun, mengirim, dan menguji request API.", usage: [] },
      {
        name: "Git",
        desc: "Sistem kontrol versi untuk melacak perubahan kode dan berkolaborasi.",
        usage: [{ where: "Semua proyek di GitHub", what: "Repositori proyek, termasuk web portofolio ini.", href: "https://github.com/PrimiMiulini" }],
      },
      { name: "Docker", desc: "Platform container untuk mengemas aplikasi beserta dependensinya agar berjalan sama di mana pun.", usage: [] },
    ],
  },
];
