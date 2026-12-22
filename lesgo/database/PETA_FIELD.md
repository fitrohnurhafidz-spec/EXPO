# Peta field frontend -> database (acuan untuk Copilot saat membuat API PHP)

Aturan umum: JSON ke frontend memakai camelCase persis seperti sekarang; id di frontend (string acak) diganti id angka
dari database (kirim sebagai angka; frontend hanya membandingkan dan meneruskan id).
Kode jenjang (`sd|smp|sma`) <-> jenjang.id_jenjang lewat jenjang.kode_jenjang. Kode elemen `BK|LE|PP` = elemen.kode_elemen
(modules.js memakai NAMA elemen penuh; terjemahkan lewat elemen.nama_elemen).

| Frontend | Tabel.kolom | Catatan |
|---|---|---|
| user.id / role / nama / email | pengguna.id_pengguna / peran / nama / email | email disimpan huruf kecil |
| user.pw | pengguna.kata_sandi | password_hash(); JANGAN kirim ke frontend |
| user.jenjang | pengguna.id_jenjang | khusus siswa |
| user.kodeSiswa | pengguna.kode_siswa | 'LG-' + 6 karakter |
| user.nonaktif / alasanNonaktif | pengguna.status_akun ('nonaktif') / alasan_nonaktif | boolean <-> enum |
| user.wajibGantiPw | pengguna.wajib_ganti_sandi | |
| user.status (guru) / alasan | pengguna.status_verifikasi / alasan_verifikasi | menunggu, disetujui, perbaikan, ditolak |
| user.verifikasi.{sekolah,hp,keterangan} | data_guru.{sekolah,no_hp,keterangan} | |
| user.cek.{identitas,sekolah,kontak} | data_guru.cek_identitas / cek_sekolah / cek_kontak | |
| user.kelasAwal | data_guru.kelas_awal (JSON) | berisi nama, jenjang, indikator, kode, pwHash; NULL setelah dibuat |
| user.dibuat | pengguna.tanggal_daftar | |
| user.notif[] {id,teks,waktu} | notifikasi {id_notifikasi,teks,waktu} | satu baris per notifikasi |
| kelas.nama / kode | kelas.nama_kelas / kode_kelas | kode huruf besar 4-12 |
| kelas.jenjang | kelas.id_jenjang | |
| kelas.indikator ['BK','LE'] | kelas_elemen (id_kelas, kode_elemen) | urutan tetap BK, LE, PP |
| kelas.pw / pwVersi | kelas.kata_sandi_kelas / versi_sandi | hash |
| kelas.guruId / dibuat | kelas.id_guru / tanggal_dibuat | |
| anggota.{kelasId,siswaId,status,pwVersi,waktu} | anggota_kelas.{id_kelas,id_siswa,status,versi_sandi,tanggal_gabung} | status: menunggu, aktif |
| tugas.{judul,deskripsi,bahasa} | tugas.{judul,deskripsi,bahasa} | bahasa: blok, js, python |
| tugas.starter / starterBlok | tugas.kode_awal / blok_awal (JSON) | |
| tugas.expected [] | tugas.kunci_keluaran (JSON array) | JANGAN kirim ke siswa; kirim `adaKunci` |
| kumpul.{kode,blok,output,otomatis} | pengumpulan_tugas.{kode,blok,keluaran,lulus_otomatis} | otomatis: true/false/null |
| kumpul.{nilai,komentar,waktu,dinilaiPada} | pengumpulan_tugas.{nilai,komentar,tanggal_kirim,tanggal_dinilai} | satu baris per (tugas, siswa) |
| audit.{waktu,admin,aksi,target,rincian} | log_audit.{waktu,nama_admin,aksi,target,rincian} | simpan nama admin juga |
| konten[modulId].{judul,ringkasan,durasi,level} | konten_modul | baris ada = diubah admin; hapus baris = kembalikan ke bawaan |
| konten[modulId].indikator[] | konten_modul_indikator | elemen -> kode_elemen |
| modul (modules.js) id/judul/ringkasan/durasi/level/materi/expected/blok | modul.kode_modul/judul/ringkasan/durasi/level/materi/kunci_keluaran/ada_blok | diisi otomatis oleh buat_seed.py |
| modul.js / modul.python {starter,solusi,petunjuk} | latihan_modul.{kode_awal,kode_solusi,petunjuk} per bahasa | |
| modul.indikator[] {elemen,fase,deskripsi} | indikator_kurikulum | |
| progres ('lesgo.selesai' = daftar id modul) | progres_belajar (id_pengguna, id_modul) | PERUBAHAN: sekarang per akun siswa, bukan per browser |

## Tambahan: trial, arsip, naik jenjang
| Konsep | Kolom / tabel | Catatan |
|---|---|---|
| Modul trial tamu | modul.trial (+ trial_unik, uk_modul_trial) | tepat 1 per jenjang; admin menggantinya lewat `admin.setTrialModule` |
| Arsip kelas oleh guru | kelas.diarsipkan, kelas.tanggal_arsip | kelas hanya bisa dibaca semua orang; hanya admin yang boleh menghapus |
| Arsip kelas milik siswa yang naik jenjang | anggota_kelas.arsip_siswa | hanya untuk siswa itu; kelas guru dan siswa lain tidak berubah |
| Rekomendasi naik jenjang | rekomendasi_jenjang (id_siswa, id_guru, status) | guru mengusulkan, admin `admin.promoteStudent` / `admin.rejectPromotion` |
| Jenjang siswa | pengguna.id_jenjang | tidak bisa diubah siswa sendiri; naik lewat `api_promote_student()` |
