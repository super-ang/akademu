# Akademu

Akademu adalah aplikasi latihan untuk Tes CPNS, TOEFL, dan Psikotest. Aplikasi menyediakan materi, contoh soal, latihan bertimer, penyimpanan jawaban selama tab terbuka, serta hasil dan pembahasan.

## Menjalankan lokal

Gunakan Node.js 24.15 atau versi 24.x yang lebih baru.

```bash
npm ci
npm start
```

Buka `http://localhost:4200/`.

## Login demo

Paket materi dan latihan memiliki layar login demo:

- Username: `academu`
- Password: `P@ssw0rd312`

Login ini hanya simulasi frontend. GitHub Pages menyajikan file statis, sehingga materi dan kredensial yang ada dalam bundle publik bukan proteksi akses sungguhan. Jangan gunakan akun ini untuk informasi sensitif.

## Deploy ke GitHub Pages

Workflow `.github/workflows/deploy-pages.yml` menjalankan test, membangun aplikasi statis dengan base path `/akademu/`, lalu menerbitkan hasil dari branch `main`.

1. Buka **Settings → Pages** pada repo GitHub.
2. Di **Build and deployment → Source**, pilih **GitHub Actions**.
3. Push ke `main`; status deployment dapat dilihat di tab **Actions**.

Build manual untuk Pages:

```bash
npm run build:pages
```

Hasil situs berada di `dist/akademu/browser`. Base path tersebut sesuai untuk project site `https://super-ang.github.io/akademu/`.

## Menambah materi

1. Tambahkan ringkasan materi ke `SUBJECT_CATALOG` di `src/app/data/catalog.ts`.
2. Tambahkan konten lengkap di file terkait dalam `src/app/data/`.
3. Daftarkan subject di `src/app/data/subjects.ts`.

## Validasi

```bash
npm test -- --watch=false
npm run build
npm run build:pages
```
