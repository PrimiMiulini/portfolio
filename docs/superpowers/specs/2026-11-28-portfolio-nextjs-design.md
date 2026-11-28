# Rancangan: Portofolio Muhammad Prama Maulana (Next.js + GitHub)

Tanggal: 2026-11-28 · Status: menunggu persetujuan

## 1. Maksud dan alasan

Web portofolio satu halaman yang dibaca **calon pemberi kerja** (rekruter dan calon atasan) dalam satu sampai dua menit. Web ini menampilkan Prama sebagai **backend web developer yang paham security**. Daftar proyek diambil **otomatis dari GitHub `PrimiMiulini`**, jadi repo baru cukup diberi tag tanpa perlu mengubah kode.

Tampilan dan animasinya mengikuti prototipe yang sudah disetujui:
https://claude.ai/artifact/WKe9hPUA1cXETqSAsfZuZ4 (berkas sumber: `prama-motion.html` di scratchpad sesi). Gaya visualnya terinspirasi dari referensi yang dipilih Prama (yajneshponnappa.vercel.app): latar terang, gradasi ungu–indigo–pink, blob blur, scroll halus, dan elemen yang muncul saat di-scroll.

## 2. Tujuan, bukan tujuan, anti-tujuan

**Tujuan**
- Rekruter langsung tahu siapa Prama, posisi yang diincar, dan buktinya: pengalaman magang dengan angka nyata, lalu proyek.
- Proyek tampil otomatis dari GitHub. Hanya repo yang diberi topic `portfolio` yang muncul.
- Animasi dan efek hover terasa "keren" dan mulus (tanpa frame drop), sama seperti prototipe.
- Mode gelap dengan transisi kotak 3D yang flip dari atas ke bawah.
- Di-hosting di Vercel dan ter-deploy otomatis setiap kali ada push ke GitHub.

**Bukan tujuan (tidak dikerjakan sekarang)**
- Blog, CMS, atau halaman lebih dari satu.
- Form kontak dengan backend. Kontak cukup lewat email (tombol salin), LinkedIn, dan GitHub.
- Versi bahasa Inggris.
- Domain kustom. Pakai `*.vercel.app` dulu.

**Anti-tujuan (dianggap gagal walaupun web jalan)**
- Ada isi yang ditebak atau berupa placeholder. Semua isi harus berasal dari data Prama (lihat bagian 6).
- Animasi tersendat, atau isi tidak bisa dibaca kalau JavaScript gagal atau animasi dimatikan.
- `email-gen-with-python` dan repo profil `PrimiMiulini` ikut tampil.
- Tampilan terlihat seperti template generik.

## 3. Batasan

- Username GitHub: `PrimiMiulini`. Repo publik dibaca lewat REST API GitHub.
- Batas API tanpa token: 60 request per jam per IP. Karena data diambil di server dan di-cache (ISR), batas ini hampir tidak pernah tercapai.
- Bahasa: Indonesia (`lang="id"`).
- Harus nyaman di HP (sekitar 400px) sampai desktop.
- Pengunjung yang memakai `prefers-reduced-motion` mendapat versi tanpa animasi besar.

## 4. Pendekatan yang dipertimbangkan

| Pendekatan | Kelebihan | Kekurangan |
|---|---|---|
| A. HTML/CSS/JS statis, data GitHub diambil di browser, hosting di GitHub Pages | Paling sederhana dan gratis | Batas 60 request per jam per pengunjung, tidak ada cache di server |
| B. Seperti A, ditambah GitHub Action harian yang menulis `projects.json` | Tidak ada batas request | Ada workflow yang harus dirawat, repo baru telat muncul sampai sehari |
| **C. Next.js di Vercel dengan ISR (dipilih Prama)** | Data diambil di server dan diperbarui otomatis tiap jam, deploy otomatis, sudah biasa pakai Vercel | Lebih kompleks daripada statis |

Prama memilih **C**. Aku memilih Next.js, bukan Astro, karena ISR bawaan Next.js cocok dengan kebutuhan proyek yang diperbarui otomatis.

## 5. Arsitektur

**Stack**
- Next.js versi stabil terbaru (App Router), TypeScript, dan React Server Components.
- Styling memakai satu `app/globals.css` berisi token warna dan semua gaya komponen, porting langsung dari CSS prototipe. Tailwind tidak dipakai supaya hasilnya setia ke prototipe. Saat implementasi, CSS Modules diganti satu file global karena efek-efeknya menempel ke class lintas komponen.
- Animasi: `gsap` + `ScrollTrigger` (lewat `@gsap/react` / `useGSAP`) dan `lenis` untuk scroll halus. Sisanya JavaScript dan CSS biasa, seperti di prototipe.
- Font memakai `next/font/google`: Sora (judul), Inter (teks), dan JetBrains Mono (kode/label).

**Alur data proyek**
1. Fungsi server `getProjects()` memanggil `GET https://api.github.com/users/PrimiMiulini/repos?per_page=100` dengan `next: { revalidate: 3600 }`.
2. Hasilnya disaring: hanya repo yang `topics`-nya mengandung `portfolio`, bukan fork, dan tidak diarsipkan.
3. Data yang dipakai per repo: `name`, `description`, `language`, `homepage` (untuk tombol Demo), `html_url` (untuk tombol Kode), dan `pushed_at` (untuk urutan, yang terbaru di atas).
4. Kalau env var `GITHUB_TOKEN` diisi, token itu dipakai untuk menaikkan batas request. Sifatnya opsional, tidak wajib.
5. **Cadangan:** kalau request gagal atau hasilnya kosong, data diambil dari `content/projects.fallback.ts`, berisi 4 repo dengan draft deskripsi yang sudah disetujui.
6. Judul kartu dibuat dari nama repo yang dirapikan (`weather-app` menjadi "Weather App"). File `content/projects.overrides.ts` bisa mengganti judul per repo, misalnya `Snake-and-apple` menjadi "Snake & Apple" dan `cloth-web-master` menjadi "Toko Online Pakaian".
7. Repo tanpa deskripsi di GitHub menampilkan deskripsi dari fallback kalau ada. Kalau tidak ada juga, kartu menampilkan "Detail proyek ada di repositori GitHub."
8. Chip filter bahasa (Semua, Python, PHP, ...) dibuat otomatis dari data yang tampil.

**Struktur folder (perkiraan)**
```
app/          layout.tsx (font, metadata, skrip anti-kedip tema), page.tsx, globals.css, opengraph-image.tsx
components/   Header, Hero, Marquee, Experience, Projects, ProjectCard, Thesis, Skills, Contact, Cursor, ModeToggle, TileTransition, SmoothScroll
content/      profile.ts (semua isi teks), projects.fallback.ts, projects.overrides.ts
lib/          github.ts (getProjects + saringan + cadangan)
```

## 6. Isi halaman (semua dari Prama)

Urutan section: **Header → Hero → Marquee teknologi → Pengalaman (+ angka) → Proyek (+ Skripsi) → Keahlian & Sertifikasi → Kontak → Footer.**

- **Hero (dua kolom):** teks di kiri, foto di kanan. Di HP, foto pindah ke atas teks.
  - Teks: badge "Terbuka untuk posisi full-time", "Halo, saya", nama *Muhammad Prama Maulana*, lalu teks peran yang berganti sendiri: Backend Web Developer / Laravel & PHP Engineer / Security Enthusiast / Python Developer. Di bawahnya: "Lulusan terbaik Teknologi Informasi UBSI 2026 dengan IPK 4.00. Saat ini BCM Developer Intern di CIMB Niaga, membangun sistem web dengan PHP, Laravel, dan Python." Tombol: Lihat proyek, **Unduh CV**, dan Hubungi saya.
  - **Foto:** kartu bingkai membulat dengan rasio 3:4. Latar merah asli dipertahankan sesuai pilihan Prama, dengan blob ungu di belakang kartu. Tampilan awal adalah `foto asli.png`. **Kalau diklik (atau ditekan Enter/Spasi), kartu flip 3D utuh 180°** menjadi `foto ilustrasi.png`, dengan sedikit kemiringan mengikuti mouse dan kilau cahaya saat berputar. Klik lagi untuk kembali. Ada petunjuk kecil "Klik fotonya" dan `aria-pressed`. Alt text: "Foto Muhammad Prama Maulana" dan "Ilustrasi Muhammad Prama Maulana". Kalau `prefers-reduced-motion` aktif, foto berganti dengan fade, bukan flip.
- **Pengalaman (timeline):**
  - 2026 sampai sekarang: BCM Developer Intern, CIMB Niaga. Mengembangkan modul Business Impact Analysis (BIA) di aplikasi BCM Tools: input via web dan upload Excel, validasi data, serta integrasi data master dari MySQL.
  - 2025: Software Development Intern, PT Asia Pro Berjangka. Mengembangkan ulang CRM berbasis web untuk 3.788 pengguna dengan Laravel, PHP, MySQL, dan CoreUI. Menerapkan RBAC 6 tingkatan peran dan memigrasikan password dari MD5 ke bcrypt.
  - Lulus 2026: S1 Teknologi Informasi, Universitas Bina Sarana Informatika (Jakarta). Lulusan terbaik dengan IPK 4.00.
  - Kotak angka: 4.00 IPK · 3.788 pengguna CRM · 6 tingkatan RBAC · 6 sertifikasi.
- **Proyek:** kartu dari GitHub (bagian 5) dan tautan "Lihat semua repo di GitHub ↗".
- **Skripsi (File Integrity Analyzer):** Perbandingan Performa SHA-256 dan SHA-3 untuk Verifikasi Integritas File. Memakai metode chunk-based hashing: 36 skenario (6 file × 3 ukuran chunk 64–1024 KB × 2 algoritma), mengukur waktu eksekusi dan memori puncak (hashlib, tracemalloc, psutil), dengan akurasi deteksi perubahan 100%. Detail ini diambil dari CV Prama.
- **Keahlian:**
  - Backend & Web: PHP, Laravel, Python, MySQL, CoreUI
  - Security: Kali Linux, Nmap, Wireshark, Burp Suite, OWASP ZAP
  - Tools: Postman, Git
- **Sertifikasi:** Analis Program BNSP 2025 · MTCNA MikroTik 2024 · PHPid 2024 · Python PCAP 2023 · TOEFL 2026 · Cisco Cybersecurity.
- **Kontak:** "Butuh backend developer? Ayo ngobrol." Email `muhprama25@gmail.com` (teks bisa diseleksi, ada tombol Salin, dan link mailto), LinkedIn `https://www.linkedin.com/in/muhammad-prama-maulana/`, GitHub `https://github.com/PrimiMiulini`, dan tombol Unduh CV.

### Aset dari Prama
- `foto asli.png` dan `foto ilustrasi.png` (1086×1448, latar merah) dipindah ke `public/images/prama-asli.png` dan `public/images/prama-ilustrasi.png`, lalu ditampilkan lewat `next/image` (otomatis jadi AVIF/WebP dengan ukuran sesuai layar). Foto asli dimuat dengan `priority`. Foto ilustrasi di-preload supaya flip pertama tidak berkedip.
- CV lama (`MagangHub_BCM Developer Intern_Muhammad Prama Maulana.pdf`) **tidak dipublikasikan**. Aku membuat CV baru (lihat bawah) yang disimpan di `public/cv/CV-Muhammad-Prama-Maulana.pdf`.

### CV baru (dibuat ulang atas permintaan Prama)
- Dibuat sebagai HTML lalu dicetak ke PDF A4 satu halaman. Sumbernya ada di `cv/cv.html` supaya mudah diedit lagi.
- **Nomor HP dihapus.** Bagian kontak berisi Jakarta Barat, Indonesia · email · LinkedIn · GitHub · alamat web portofolio.
- **Profil dibuat umum:** lulusan terbaik S1 Teknologi Informasi (IPK 4,00) yang mencari posisi backend web developer, berpengalaman di Laravel/PHP/MySQL dan Python, dengan perhatian pada keamanan aplikasi. Kalimat "Melamar sebagai BCM Developer Intern" dihapus.
- **Pengalaman CIMB Niaga ditambahkan** (2026 sampai sekarang) di atas PT Asia Pro Berjangka, dengan isi dari Prama.
- Bagian lain diambil dari CV lama tanpa ditambah: keahlian, poin-poin Asia Pro, proyek (File Integrity Analyzer, Store Sales Form, B2C Sales Website), pendidikan 2022–2026, dan sertifikasi. Keahlian ditambah Wireshark, Nmap, dan Kali Linux dari data Prama.
- Hasilnya ditunjukkan ke Prama untuk dicek sebelum dipasang.

## 7. Animasi dan interaksi (sesuai prototipe yang disetujui)

| # | Efek | Catatan implementasi |
|---|---|---|
| 1 | Nama "decrypt" saat halaman dimuat dan saat di-hover | `requestAnimationFrame`, teks asli tetap ada di `aria-label` |
| 2 | Kapsul nav yang meluncur mengikuti link yang di-hover | transform + width |
| 3 | Blob blur berubah bentuk dan bergerak ikut mouse, chip kode melayang | CSS keyframes + parallax mouse |
| 4 | Teks peran yang mengetik dan berganti | `aria-live="polite"` |
| 5 | Tombol magnet | hanya di perangkat dengan pointer halus (mouse) |
| 6 | Marquee teknologi, berhenti saat di-hover | CSS |
| 7 | Judul muncul kata per kata | GSAP ScrollTrigger |
| 8 | Garis timeline tergambar mengikuti scroll | GSAP `scrub` |
| 9 | Angka berhitung naik | GSAP, format `id-ID` |
| 10 | Kartu proyek miring 3D dengan sorotan ikut mouse | CSS vars `--mx/--my` |
| 11 | Hash hidup di kartu skripsi (SHA-256/SHA-3 sampai "✓ terverifikasi") dan tombol "Jalankan ulang" | interval, berhenti di nilai akhir |
| 12 | Tag keahlian membal saat hover | CSS |
| 13 | Tombol salin email, fallback seleksi teks | Clipboard API |
| 14 | Kursor kustom (titik + cincin yang membesar di atas link) | hanya pointer halus, disembunyikan di layar sentuh |
| 16 | **Foto flip 3D**: foto asli berbalik menjadi ilustrasi saat diklik | CSS `transform-style: preserve-3d` + `rotateY(180deg)`, elemen `<button>`, kilau `::after` |
| 15 | Mode gelap dengan **kotak 3D flip dari atas ke bawah** | **satu `<canvas>`**, dua gelombang (menutup, ganti tema, membuka). Blob, kaca header, marquee, dan kilau dijeda selama transisi |

Aturan yang berlaku untuk semua efek:
- Label nomor "#n" di prototipe **dihapus** di versi final.
- `prefers-reduced-motion`: semua animasi besar mati, mode langsung berganti, dan kursor kustom disembunyikan.
- Isi tetap terbaca tanpa JavaScript. Animasi masuk hanya dipasang setelah JavaScript berjalan.
- Target 60 fps di laptop biasa. Hanya `transform` dan `opacity` yang dianimasikan, kecuali di canvas.

## 8. Tema

- Token warna terang dan gelap sama seperti prototipe (latar `#fbfaff` / `#0e0c1a`, aksen ungu `#7c4dff` / `#9b7bff`).
- Tema awal mengikuti `prefers-color-scheme`. Pilihan pengunjung disimpan di `localStorage`, dibungkus try/catch.
- Skrip kecil di `<head>` memasang class tema **sebelum halaman tampil**, supaya tidak ada kedipan tema yang salah.

## 9. SEO dan berbagi

- `metadata`: judul "Muhammad Prama Maulana · Backend Web Developer" dan deskripsi dalam bahasa Indonesia.
- Gambar Open Graph dibuat dengan `next/og` (nama, peran, dan warna tema) supaya link terlihat bagus saat dibagikan di LinkedIn atau WhatsApp.
- Favicon sederhana dari inisial "P".

## 10. Hosting dan deploy

- Proyek ini dijadikan repo git sendiri (`git init`) di `Desktop/portfolio/Portofolio`, lalu di-push ke repo GitHub baru **`PrimiMiulini/portfolio`** (nama dipilih Prama). Repo ini tidak diberi topic `portfolio`, supaya tidak ikut tampil di daftar proyek.
- Repo itu di-import ke Vercel, sehingga setiap push ke `main` otomatis ter-deploy.
- Env var `GITHUB_TOKEN` bersifat opsional dan diisi di Vercel.
- File statis lama (`index.html`, `style.css`, `script.js`) dipindah ke `archive/static-v1/` dan tidak ikut di-deploy.

## 11. Yang harus Prama lakukan di GitHub

Untuk 4 repo (`todolist`, `cloth-web-master`, `weather-app`, `Snake-and-apple`):
- Tambahkan topic `portfolio` lewat ⚙️ di sebelah "About" di halaman repo.
- Isi deskripsinya dengan draft yang sudah disetujui. Selama belum diisi, web memakai deskripsi dari fallback.

## 12. Keputusanku (bisa dikoreksi)

- Tidak memakai Tailwind. CSS diporting langsung dari prototipe.
- Urutan proyek berdasarkan `pushed_at` terbaru.
- Cache ISR diperbarui setiap 1 jam.
- File lama diarsipkan, tidak dihapus. CV lama dan foto asli versi PNG besar tidak ikut di-commit ke repo publik. Hanya salinan di `public/` yang ikut.
- Foto tetap berlatar merah di dalam bingkai (pilihan Prama). Flip foto berupa kartu 3D utuh (pilihan Prama).
- Judul kartu proyek bisa diganti lewat `projects.overrides.ts`.

## 13. Diserahkan ke builder

- Pemecahan komponen yang detail dan nama class.
- Kurva easing dan durasi yang persis, selama rasanya sama dengan prototipe.
- Pengujian: build lolos, lint lolos, tes unit untuk `lib/github.ts` (saringan, cadangan, perapian judul), dan pengecekan manual di desktop dan HP.
