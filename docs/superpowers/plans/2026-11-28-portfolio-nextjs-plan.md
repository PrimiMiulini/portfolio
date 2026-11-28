# Rencana kerja: Portofolio Next.js

Spesifikasi: `docs/superpowers/specs/2026-11-28-portfolio-nextjs-design.md`
Prototipe acuan: `prama-motion.html` (spike, https://claude.ai/artifact/WKe9hPUA1cXETqSAsfZuZ4)

## Tugas

1. **Persiapan repo**
   - Pindahkan `index.html`, `style.css`, dan `script.js` ke `archive/static-v1/`.
   - Pindahkan aset Prama ke `assets-source/`, yang di-ignore git.
   - Jalankan `git init`, lalu buat `.gitignore`.
   - Buat `package.json` dengan Next 16, React 19, TypeScript, gsap, @gsap/react, lenis, dan vitest.
   - Buat `tsconfig.json`, `next.config.ts`, dan konfigurasi ESLint, lalu jalankan `npm install`.
2. **Data (TDD)**
   - Tulis tes vitest lebih dulu untuk `lib/github.ts`, mencakup: saringan topic `portfolio`, fork, dan arsip; urutan `pushed_at`; perapian judul dan override; deskripsi cadangan; dan fallback saat fetch gagal.
   - Setelah itu implementasikan `lib/github.ts`.
   - Siapkan isi di `content/profile.ts`, `content/projects.fallback.ts`, dan `content/projects.overrides.ts`.
3. **Fondasi tampilan**
   - `app/globals.css`: token terang dan gelap dari prototipe.
   - `app/layout.tsx`: `next/font` (Sora, Inter, JetBrains Mono), metadata, dan skrip anti-kedip tema.
4. **Komponen.** Port dari prototipe, label "#n" dibuang:
   - Header (pill nav, tombol mode), Hero (decrypt, ketik, magnet, blob parallax, chip), PhotoFlip.
   - Marquee, Experience (timeline scrub, counter), Projects (filter bahasa, kartu tilt), Thesis (hash hidup).
   - Skills (tag membal, sertifikasi), Contact (salin email), Cursor, SmoothScroll (Lenis + ScrollTrigger), TileTransition (canvas).
5. **Foto flip.** Gunakan `next/image` untuk kedua sisi, lalu buat flip 3D, tilt, kilau, dukungan keyboard, dan versi fade untuk reduced-motion.
6. **CV baru.** Tulis `cv/cv.html`, cetak dengan headless Chrome ke `public/cv/CV-Muhammad-Prama-Maulana.pdf`, lalu tunjukkan ke Prama.
7. **SEO.** Siapkan `opengraph-image.tsx`, `icon.svg`, `robots` dan `sitemap` sederhana.
8. **Verifikasi**
   - Jalankan `npm test`, `npm run lint`, dan `npm run build`.
   - Jalankan `next start`, lalu ambil screenshot Playwright di desktop dan HP, mode terang dan gelap.
   - Cek isi kartu proyek dari GitHub dan pastikan tidak ada error di console.
9. **Commit dan deploy**
   - Buat commit di repo baru.
   - Prama membuat repo `PrimiMiulini/portfolio` di GitHub, lalu repo ini di-push.
   - Import repo ke Vercel. Bagian ini butuh login Prama.
