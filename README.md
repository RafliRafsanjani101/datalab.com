# DataLab – Kelas Digital Informatika (Pengolahan dan Pemrosesan Data)

Aplikasi web ala Google Classroom: login **guru/admin** dan **siswa**, database SQLite, materi/tugas/kuis per kelas, kode referral, grafik keaktifan.

## Menjalankan
Butuh **Node.js 22.13+** (database memakai `node:sqlite` bawaan, tanpa kompilasi).
```bash
npm install
npm start          # http://localhost:3000
npm test           # uji alur utama
```
Variabel opsional (lihat `.env.example`): `PORT`, `JWT_SECRET` (wajib saat `NODE_ENV=production`), `ADMIN_USER`, `ADMIN_PASS`, `DB_PATH`, `UPLOAD_DIR` (folder lampiran; arahkan ke disk persisten saat hosting).
PowerShell: `$env:ADMIN_PASS="passwordAnda"; npm start`. Tanpa `ADMIN_PASS`, akun guru awal: `guru` / `guru12345` — **ganti segera** di menu Akun (akun dibuat sekali saat database pertama kali terbentuk).

### Mode demo & Render
`DEMO_MODE=1` mengisi kelas contoh (kode **DEMO01**), 5 siswa (`siswa1`–`siswa5`, password `DEMO_PASS`, default `demo1234`), materi, tugas, kuis, nilai, dan aktivitas — otomatis setiap start jika database kosong. `render.yaml` adalah Blueprint untuk Render (New → Blueprint); isi `ADMIN_PASS` saat diminta.

## Alur
1. Guru membuat **Kelas** → mendapat kode referral unik (bisa disalin sebagai tautan `/?kode=XXXXXX`, dibuat ulang, atau pendaftaran ditutup).
2. Siswa mendaftar, lalu bergabung dengan kode.
3. Guru memposting di kelas: **Materi** (hingga 10 lampiran + tautan https), **Tugas** (tenggat, dinilai guru + umpan balik), atau **Kuis** (pilihan ganda, dinilai otomatis, boleh diulang).
4. Guru memantau **Progres Siswa** (grafik aktivitas kelas, tugas, kuis, terakhir aktif), **Anggota**, **Lab Data** (tabel & grafik dari data siswa), rekap CSV. Siswa melihat **Aktivitas Saya** (grafik 14 hari, streak, ketepatan waktu, nilai) dan **Nilaiku**.

Lampiran: maks 10 MB/file (pdf, doc/docx, ppt/pptx, xls/xlsx, odt/ods/odp, rtf, csv, txt, md, gambar, mp3, mp4, zip), disimpan di `uploads/` dan hanya bisa diunduh anggota kelas yang berhak.

## Struktur
```
server.js · db.js · middleware/auth.js
routes/auth.js     # register, login, logout, ganti password
routes/kelas.js    # kelas, referral, materi/tugas/kuis, file, nilai, progres, keaktifan
routes/guru.js     # rekap siswa, reset/hapus siswa, CSV, pengumuman
routes/siswa.js    # pengumuman, proyek
index.html · css/style.css · js/api.js · js/app.js · js/kelas.js   # tampilan (hanya 3 item ini yang dilayani ke publik)
test.js
```
Data: `datalab.db` (+ `-wal`/`-shm`) dan folder `uploads/` — cadangkan keduanya. Tabel lama `modul`, `soal`, `hasil` dari versi awal tidak dipakai lagi (aman diabaikan).

## Catatan produksi
Pasang di belakang HTTPS (cookie `secure` aktif di production). Pembatas login/gabung bersifat in‑memory. Waktu ditampilkan dalam UTC.
