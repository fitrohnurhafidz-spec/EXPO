# LesGo (HTML + CSS + JavaScript murni + PHP)

Konversi dari versi React/Vite/Tailwind. Tampilan dan alur sistem sama; hanya bahasanya yang diganti.
Tidak ada build: tanpa Node, npm, Vite, atau React.

## Menjalankan
- Jalankan `php -S 127.0.0.1:8000 router.php` di folder ini, lalu buka http://127.0.0.1:8000.
- Di Apache, aktifkan `mod_rewrite` dan izinkan `.htaccess`; URL yang belum dimigrasi tetap tersedia di `/app/`.
- Butuh internet untuk: font Plus Jakarta Sans, editor kode (CodeMirror 5), editor blok SD (Blockly), dan Python (Pyodide).
  Alamat pustaka ada di `assets/js/config.js`; ganti ke salinan lokal untuk mode offline.

## Uji alur end-to-end
Jalankan MySQL Laragon dan server PHP terlebih dahulu. Kedua tes mengubah data,
jadi reset database pengembangan sebelum setiap skrip:

1. Jalankan `database/reset_db.bat`.
2. Jalankan `python tests/e2e_alur_peran.py`.
3. Jalankan `database/reset_db.bat` lagi.
4. Jalankan `python tests/e2e_kelas_sd_blockly_tiruan.py`.

Reset menghapus data lokal di database `lesgo` lalu membuat ulang data seed.

## Struktur
- `index.php` — front controller untuk rute halaman PHP.
- `app/index.php` — shell aplikasi JavaScript lama, tersedia di `/app/`.
- `router.php` dan `.htaccess` — routing untuk server PHP bawaan dan Apache.
- `includes/` — helper, header, dan footer halaman PHP.
- `pages/` — halaman PHP untuk beranda, login/daftar, akun, siswa, guru, dan admin.
- `api/index.php` — penangan endpoint JSON; `api/lib.php` berisi helper dan `api_dispatch()`.
- Sesi login memakai cookie PHP `lesgo_session`; permintaan yang mengubah data perlu token CSRF.
- `assets/css/style.css` — CSS biasa (hasil kompilasi Tailwind versi lama, nama kelas sama) + gaya editor.
- `assets/js/app.js` — router hash untuk aplikasi lama di `/app/`; rute utama kini dirender PHP.
- `/modul/:id` dan `/siswa/tugas/:id` memakai shell PHP dengan editor JavaScript lama.
- `assets/js/lib/vdom.js` — mesin tampilan mini pengganti React (fokus dan isi input tidak hilang saat data berubah).
- `assets/js/pages/`, `components/`, `lib/` — halaman, komponen, utilitas (nama berkas mengikuti versi React).
- `assets/js/api/` dan `data/` — klien API dan data modul belajar.
- `api/koneksi.php` — koneksi database MySQL memakai PDO.

## Catatan teknis
- Editor kode memakai CodeMirror 5 (CodeMirror 6 tidak punya build skrip biasa); gayanya disesuaikan di `style.css`.
  Bila pustaka gagal dimuat, editor berubah menjadi kotak teks biasa dan editor blok menampilkan pesan.
- Cache-busting `?v=` dipakai untuk aset CSS dan JavaScript; setelah mengubah modul JS lain, muat ulang paksa (Ctrl+F5).

## Catatan perubahan terbaru
- "Kode kelas" kini bernama **ID kelas**. Di penyimpanan data tetap bernama `kode` agar data demo lama tetap terbaca.
- ID kelas tidak tampil di akun siswa maupun di daftar kelas guru; guru melihatnya hanya di tab **Pengaturan** kelas. API siswa tidak lagi mengirim ID kelas.
- Pendaftaran guru tidak lagi meminta NIP/NUPTK (data lama yang sudah berisi NIP tetap tampil di verifikasi admin).
- Guru dapat mengubah nama kelas (tab Pengaturan). Nama dan isi soal/materi tidak bisa diubah setelah dibuat (hanya dihapus).
- Dashboard siswa dan guru kini punya kartu **+**: siswa menuju `/siswa/gabung` (masuk kelas), guru menuju `/guru/buat` (buat kelas). Kode identitas dan jenjang siswa ada di halaman **Akun**.
- Editor blok (SD): scrollbar utama dimatikan (area kerja digeser dengan drag), gambar Blockly diambil dari paket yang sama (`media/`), dan CSS menghormati atribut `display="none"` Blockly agar scrollbar flyout tidak tertinggal.
- Tampilan responsif untuk HP dan tablet: menu hamburger di bawah 1024px (`components/layout.js`), tab yang bisa digeser, tabel yang menggulir ke samping, dan grid yang menyesuaikan lebar layar. Aturannya ada di bagian **RESPONSIF** paling bawah `assets/css/style.css`.
- Responsif tahap 2 (laptop, tablet, HP; semua halaman siswa, guru, admin, dan publik): tabel (log audit, pengguna, kelas admin, siswa dan penilaian guru) tampil sebagai **kartu** di bawah 768px sehingga tidak perlu digeser ke samping. Label tiap sel diisi otomatis dari judul kolom oleh `assets/js/lib/tabel.js` (dipasang di `app.js`), jadi tabel baru ikut tanpa perubahan di halaman. Aturan CSS ada di bagian **RESPONSIF TAHAP 2** paling bawah `style.css`. Tautan kembali dan logo juga diperbesar untuk layar sentuh.
