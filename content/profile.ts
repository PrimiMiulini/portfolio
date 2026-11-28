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

export type Certification = {
  label: string;
  title: string;
  issuer: string;
  date: string;
  note?: string;
  pages: { src: string; width: number; height: number }[];
  pdf: string;
  verify?: string;
};

/** Isi dari sertifikat asli Prama (assets-source/), pratinjau di public/certs. */
export const certifications: Certification[] = [
  {
    label: "Analis Program · BNSP 2025",
    title: "Sertifikat Kompetensi: Analis Program",
    issuer: "Badan Nasional Sertifikasi Profesi (BNSP) melalui LSP Universitas Bina Sarana Informatika",
    date: "15 September 2025",
    note: "Bidang Pengembang Perangkat Lunak. Berlaku 3 tahun.",
    pages: [
      { src: "/certs/bnsp.jpg", width: 1130, height: 1600 },
      { src: "/certs/bnsp-2.jpg", width: 1132, height: 1600 },
    ],
    pdf: "/certs/bnsp.pdf",
  },
  {
    label: "MTCNA MikroTik 2024",
    title: "MikroTik Certified Network Associate (MTCNA)",
    issuer: "MikroTik",
    date: "26 Januari 2024",
    note: "Berlaku 3 tahun sejak diterbitkan.",
    pages: [{ src: "/certs/mtcna.jpg", width: 1132, height: 1600 }],
    pdf: "/certs/mtcna.pdf",
    verify: "https://mikrotik.com/certificates",
  },
  {
    label: "PHPid 2024",
    title: "Sertifikat Lulus Ujian “Mini Project HRIS”",
    issuer: "Komunitas PHP Indonesia bekerja sama dengan Universitas BSI",
    date: "14 Februari 2024",
    pages: [{ src: "/certs/phpid.jpg", width: 1600, height: 972 }],
    pdf: "/certs/phpid.pdf",
  },
  {
    label: "Python PCAP 2023",
    title: "PCAP: Programming Essentials in Python",
    issuer: "Cisco Networking Academy & OpenEDG Python Institute",
    date: "23 Juli 2023",
    pages: [{ src: "/certs/python-pcap.jpg", width: 1600, height: 1132 }],
    pdf: "/certs/python-pcap.pdf",
  },
  {
    label: "TOEFL 2026",
    title: "TOEFL Prediction Test",
    issuer: "Lembaga Bahasa Universitas Bina Sarana Informatika",
    date: "28 Agustus 2026",
    note: "Skor total 657.",
    pages: [{ src: "/certs/toefl.jpg", width: 1600, height: 1132 }],
    pdf: "/certs/toefl.pdf",
  },
  {
    label: "Cisco Cybersecurity 2025",
    title: "Introduction to Cybersecurity",
    issuer: "Cisco Networking Academy",
    date: "17 Januari 2025",
    pages: [{ src: "/certs/cisco-cybersecurity.jpg", width: 1600, height: 1084 }],
    pdf: "/certs/cisco-cybersecurity.pdf",
  },
];

export const marquee = ["PHP", "Laravel", "Python", "MySQL", "CoreUI", "Burp Suite", "Nmap", "Wireshark", "OWASP ZAP", "Postman", "Git", "Docker"];
