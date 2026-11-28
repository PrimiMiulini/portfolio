# Portofolio Muhammad Prama Maulana

Web portofolio satu halaman (Next.js) yang mengambil daftar proyek langsung dari GitHub [`PrimiMiulini`](https://github.com/PrimiMiulini).

## Menjalankan

```bash
npm install
npm run dev      # http://localhost:3000
npm test         # tes pengambilan data GitHub
npm run lint
npm run build
```

## Menambah atau menghapus proyek

Tidak perlu mengubah kode. Di halaman repo GitHub, klik ⚙️ di samping **About**:

- **Tampilkan:** tambahkan topic `portfolio`. Isi juga **Description** dan, kalau ada demo, **Website**. Website itu akan muncul sebagai tombol Demo.
- **Sembunyikan:** hapus topic `portfolio`.

Web akan diperbarui sendiri paling lambat dalam 1 jam.

Judul kartu bisa dirapikan di `content/projects.ts` (`projectOverrides`). Kalau GitHub tidak bisa diakses, web menampilkan `fallbackProjects` dari file yang sama.

## Mengubah isi

- Teks halaman ada di `content/profile.ts`.
- Foto ada di `public/images/`.
- CV dibuat dari `cv/cv.html`. Setelah mengubahnya, jalankan `npm run cv` untuk menulis ulang `public/cv/CV-Muhammad-Prama-Maulana.pdf`. Perintah ini butuh Google Chrome.

## Env var (opsional)

- `GITHUB_TOKEN`: token GitHub tanpa izin khusus, untuk menaikkan batas request API.
- `NEXT_PUBLIC_SITE_URL`: alamat web final, untuk link pratinjau saat dibagikan. Di Vercel, alamat ini terisi otomatis.
