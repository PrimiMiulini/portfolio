/** Semua isi teks halaman. Sumber: data dari Prama dan CV-nya. */
export const profile = {
  name: "Muhammad Prama Maulana",
  shortName: "Prama",
  roles: ["Backend Web Developer", "Laravel & PHP Engineer", "Security Enthusiast", "Python Developer"],
  status: "Terbuka untuk posisi full-time",
  lead: "Lulusan terbaik Teknologi Informasi UBSI 2026 dengan IPK 4.00. Saat ini BCM Developer Intern di CIMB Niaga, membangun sistem web dengan PHP, Laravel, dan Python.",
  email: "muhprama25@gmail.com",
  linkedin: "https://www.linkedin.com/in/muhammad-prama-maulana/",
  github: "https://github.com/PrimiMiulini",
  cv: "/cv/CV-Muhammad-Prama-Maulana.pdf",
  photo: { real: "/images/prama-asli.jpg", illustration: "/images/prama-ilustrasi.jpg", width: 1086, height: 1448 },
};

export const experience = [
  {
    when: "2026 — sekarang",
    role: "BCM Developer Intern",
    org: "CIMB Niaga",
    text: "Mengembangkan modul Business Impact Analysis (BIA) di aplikasi BCM Tools: input via web dan upload Excel, validasi data, serta integrasi data master dari MySQL.",
  },
  {
    when: "2025",
    role: "Software Development Intern",
    org: "PT Asia Pro Berjangka",
    text: "Mengembangkan ulang CRM berbasis web untuk 3.788 pengguna dengan Laravel, PHP, MySQL, dan CoreUI. Menerapkan RBAC 6 tingkatan peran dan memigrasikan password dari MD5 ke bcrypt.",
  },
  {
    when: "2022 — 2026",
    role: "S1 Teknologi Informasi",
    org: "Universitas Bina Sarana Informatika",
    text: "Lulusan terbaik dengan IPK 4.00.",
  },
];

export const stats = [
  { value: 4, decimals: 2, label: "IPK, lulusan terbaik" },
  { value: 3788, decimals: 0, label: "Pengguna CRM yang dibangun ulang" },
  { value: 6, decimals: 0, label: "Tingkatan peran RBAC" },
  { value: 6, decimals: 0, label: "Sertifikasi" },
];

export const thesis = {
  label: "Skripsi · File Integrity Analyzer · 2026",
  title: "Perbandingan Performa SHA-256 dan SHA-3 untuk Verifikasi Integritas File",
  text: "Aplikasi Python dengan metode chunk-based hashing. 36 skenario uji (6 file × 3 ukuran chunk 64–1024 KB × 2 algoritma), mengukur waktu eksekusi dan memori puncak dengan hashlib, tracemalloc, dan psutil.",
  result: "Akurasi deteksi perubahan 100% di 36/36 skenario",
};

export const skills = [
  { group: "Backend & Web", items: ["PHP", "Laravel", "Python", "MySQL", "CoreUI"] },
  { group: "Security", items: ["Kali Linux", "Nmap", "Wireshark", "Burp Suite", "OWASP ZAP"] },
  { group: "Tools", items: ["Postman", "Git"] },
];

export const certifications = [
  "Analis Program · BNSP 2025",
  "MTCNA MikroTik 2024",
  "PHPid 2024",
  "Python PCAP 2023",
  "TOEFL 2026",
  "Cisco Cybersecurity",
];

export const marquee = ["PHP", "Laravel", "Python", "MySQL", "CoreUI", "Burp Suite", "Nmap", "Wireshark", "OWASP ZAP", "Postman", "Git"];
