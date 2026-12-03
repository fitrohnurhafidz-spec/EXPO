# LesGo Front End (React + Vite + Tailwind)

Teknologi (bagian 5 dokumen arsitektur): React, Vite, Tailwind CSS, CodeMirror 6, Blockly (SD),
Pyodide (Python), Web Worker (JavaScript).

## Menjalankan
- Langsung (dist sudah ada):  `php -S localhost:8000`  lalu buka http://localhost:8000
- Pengembangan:               `npm install && npm run dev`
- Build ulang:                `npm run build`

## Mode demo (tanpa backend)
Data akun/kelas/tugas disimpan di localStorage browser (src/api/db.js). Sesi per tab (sessionStorage),
jadi buka 3 tab untuk mencoba Admin, Guru, dan Siswa bersamaan; perubahan tampil langsung di tab lain.
Akun admin demo: admin@lesgo.id / admin123 (wajib diganti saat pertama masuk)
Hash password di mode demo BUKAN pengaman. Produksi: bcrypt + JWT di backend.

## Peran dan alur
- Guru: daftar -> menunggu verifikasi admin (3 checklist wajib) -> dashboard. Banyak kelas (jenjang SD/SMP/SMA WAJIB dipilih
  saat membuat kelas dan tidak bisa diubah), reset password kelas,
  halaman tunggu (setujui/tolak), keluarkan siswa, buat soal sandbox, nilai tugas, hapus kelas.
- Siswa: daftar dengan 1 jenjang (bisa diganti), kode identitas unik LG-XXXXXX, gabung kelas via kode+password
  -> halaman tunggu -> disetujui guru. Banyak kelas, keluar kelas bebas, lihat nilai/evaluasi.
- Admin (panel dengan 6 tab):
  - Ringkasan: hitungan guru/siswa/kelas/soal dan antrean verifikasi.
  - Verifikasi guru: setujui (3 checklist wajib), minta perbaikan data, tolak (alasan wajib), buka kembali pengajuan.
    Guru yang diminta memperbaiki bisa mengajukan ulang; keputusan admin dikirim sebagai notifikasi ke guru.
  - Pengguna: cari/filter, nonaktifkan atau aktifkan (sesi berakhir langsung), reset password sementara
    (pengguna wajib menggantinya), hapus akun (kelas guru ikut terhapus), tambah admin. Admin tidak bisa
    menonaktifkan/menghapus akunnya sendiri.
  - Kelas: semua kelas + hapus.
  - Konten modul: ubah judul, ringkasan, durasi, level, dan pemetaan indikator tiap modul (materi dan kode
    contoh sengaja tetap di kode agar tidak ada HTML bebas).
  - Log audit: setiap tindakan admin tercatat (500 terbaru).
- Semua peran: menu Akun untuk ganti password.

## Indikator kurikulum kelas
Saat membuat kelas, guru wajib memilih minimal satu (boleh lebih) elemen KKA: Berpikir Komputasional,
Literasi dan Etika KA, Pemanfaatan dan Pengembangan KA. Tampil di kartu kelas, halaman kelas guru dan siswa,
dan bisa diubah di tab Pengaturan (tetap minimal satu). Jenjang, sebaliknya, tidak bisa diubah.

## Bentuk soal mengikuti jenjang kelas
- Kelas SD: soal sandbox berupa susunan blok (Blockly). Guru menyusun blok solusi, menjalankannya, dan hasilnya jadi kunci.
  Siswa SD menjawab dengan blok; guru melihat susunan blok jawaban + kode hasilnya.
- Kelas SMP/SMA: soal sandbox berupa program yang diketik (JavaScript atau Python), sama untuk kedua jenjang.
Jenis soal ditentukan server dari jenjang kelas, bukan dari kiriman klien.

## Pemetaan ke backend Express (ganti isi src/api/index.js dengan fetch)
POST /auth/register-siswa, /auth/register-guru, /auth/login        (JWT)
PATCH /me/jenjang; GET /me/notifikasi; DELETE /me/notifikasi/:id
POST /classes {nama,jenjang,indikator[],kode,pw} (guru); PATCH /classes/:id/indicators; GET /classes (guru|siswa); DELETE /classes/:id; POST /classes/:id/reset-password
POST /classes/join {kode,pw}; POST /classes/:id/rejoin {pw}; DELETE /classes/:id/membership (siswa keluar)
GET /classes/:id/members; PATCH /memberships/:id {approve|reject}; DELETE /memberships/:id (guru keluarkan)
POST /classes/:id/assignments; DELETE /assignments/:id; POST /assignments/:id/submissions
PATCH /submissions/:id/grade {nilai,komentar}
GET /admin/teachers; PATCH /admin/teachers/:id {approve|request-fix|reject|reopen}
GET /admin/summary, /admin/users, /admin/classes, /admin/audit; PATCH /admin/users/:id {deactivate|activate}
POST /admin/users/:id/reset-password (produksi: tautan reset lewat email); DELETE /admin/users/:id, /admin/classes/:id
POST /admin/admins; PUT/DELETE /admin/content/:moduleId; POST /me/password
Penting di server: RBAC tiap endpoint, rate limit login dan join kelas, password kelas di-hash,
kunci jawaban tidak dikirim ke siswa, penilaian otomatis dihitung di server.
