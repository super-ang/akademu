# Akademu

Platform latihan belajar berbasis template Skyline (Angular SSR). Setiap ilmu punya dua tahap:

1. **Belajar** (`/materi/:id`): penjelasan materi, contoh soal, dan pembahasan.
2. **Kerjakan soal** (`/materi/:id/soal`): soal di kiri; timer, progres, dan nomor soal di kanan,
   dengan tombol **Simpan** dan **Kirim**. Setelah dikirim, skor dan pembahasan per soal ditampilkan.

Paket latihan hanya bisa dibuka setelah masuk lewat `/login`. Akun demo: username `academu`,
password `P@ssw0rd312`.

Jawaban hanya disimpan di memori tab (hilang saat halaman dimuat ulang); belum ada backend.

## Menambah ilmu baru

1. Tambahkan info ringkas (nama, ikon, durasi, jumlah soal, bagian) ke `SUBJECT_CATALOG` di
   [src/app/data/catalog.ts](src/app/data/catalog.ts). Menu, kartu Home, judul halaman, dan prerender SSR
   memakai daftar ini.
2. Buat file data sendiri, misalnya `src/app/data/cpns.ts`, berisi materi, contoh, bagian soal, dan soal.
   Pakai helper `single()` untuk soal satu kunci dan `weighted()` untuk soal berbobot 1 sampai 5 (seperti TKP).
   Bagian bergaris bawah ditulis `{A:teks}`.
3. Daftarkan di `SUBJECTS` pada [src/app/data/subjects.ts](src/app/data/subjects.ts).

`src/app/data/subjects.spec.ts` memeriksa jumlah soal per bagian, kunci jawaban, bobot, dan kecocokan katalog.
Teks bisa berupa string biasa (bahasa ujiannya) atau `{ id, en }`.

# Skyline Starter

This clean starter retains the layout, themes, localization, shared components, and Angular SSR
configuration. It starts with one blank Home page and no demo routes, data, or Git history.

## Run locally

Use Node.js 24.15 or a newer 24.x release:

```bash
npm ci
npm start
```

Open `http://localhost:4200/`. If you want version control, start a new repository with `git init`.

## Add your first page with AI

Open this folder in your editor. Ask your AI assistant to read
[the Skyline guidelines](.github/copilot-instructions.md) and use
[Home](src/app/pages/home/home.ts) as a structural reference. Then paste this prompt:

```text
Baca .github/copilot-instructions.md. Buat halaman Project Settings di /project-settings.
Gunakan komponen standalone OnPush dengan file project-settings.ts, .html, dan .css.
Gunakan app-feature-page, token --skyline-*, dan LayoutPreferences.text() untuk ID/EN.
Daftarkan lazy route di feature-page.routes.ts dan menu Project Settings di MAIN_NAVIGATION.
Buat form nama proyek: tolak nilai kosong atau spasi saja, lalu tampilkan nama yang
sudah di-trim saat disimpan. Simpan hanya di memori; jangan buat API atau localStorage.
Pastikan fokus keyboard terlihat dan cek mobile, light/dark, RTL, test, dan build.
```

The [route list](src/app/pages/feature-page.routes.ts) controls which pages exist inside the layout.
The [navigation list](src/app/layout/navigation.ts) controls the sidebar and header search. Add entries
to both for a menu destination; leave the navigation list unchanged for a page that is not in the menu.

Run `npm test -- --watch=false` and `npm run build` before sharing your changes.
