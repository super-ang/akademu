# Akademu

Akademu adalah aplikasi latihan untuk Tes CPNS, TOEFL, dan Psikotest. Beranda menampilkan banner dan tiga kategori belajar. Setiap kategori berisi materi yang terbuka berurutan; setiap materi dimulai dengan penjelasan cara mengerjakan, lalu latihan 10 soal tanpa timer yang dilengkapi tombol Simpan dan Kirim. Ujian akhir baru terbuka setelah semua materi selesai, dan waktu ujian baru berjalan setelah kamu mengonfirmasi modal "Kerjakan ujian sekarang?".

## Alur belajar

1. Pilih kategori di beranda (CPNS, TOEFL, atau Psikotest).
2. Baca materi dan cara mengerjakan soal terlebih dahulu.
3. Kerjakan 10 soal latihan di panel samping. Simpan jawaban kapan saja, lalu kirim saat siap.
4. Materi berikutnya terbuka setelah latihan dikirim. Materi yang sudah selesai tetap bisa dibuka untuk mengulas materi dan pembahasan.
5. Setelah semua materi selesai, ujian akhir terbuka. Soal dan waktu ujian baru aktif setelah konfirmasi.

Progres materi, jawaban ujian, dan waktu mulai disimpan di `localStorage` browser ini.

## Menjalankan lokal

Gunakan Node.js 24.15 atau versi 24.x yang lebih baru.

```bash
npm ci
npm start
```

Buka `http://localhost:4200/`.

## Login demo halaman lama

Route lama `/materi/:subjectId` dan `/materi/:subjectId/soal` masih tersedia dan memakai login demo:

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

1. Tambahkan kategori ringan beserta `materialIds` di `src/app/data/course-catalog.ts`.
2. Tambahkan definisi materi (ringkasan dan soal yang dipakai) di `src/app/data/courses.ts`.
3. Tambahkan bank soal di `src/app/data/cpns.ts`, `toefl.ts`, atau `psikotest.ts`.
4. Daftarkan subject di `src/app/data/subjects.ts` bila membuat kategori baru.

## Validasi

```bash
npm test -- --watch=false
npm run build
npm run build:pages
```

