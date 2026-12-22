# Pengujian
Butuh: php, python3 + playwright (pip install playwright && playwright install chromium).
Jalankan server (di folder proyek): `php -S 127.0.0.1:8000 router.php`

- `e2e_alur_peran.py`  — alur guru / siswa / admin (termasuk modul trial tamu, naik jenjang, dan arsip kelas). Mengetik ke editor lewat kotak teks cadangan
  (`textarea[aria-label=...]`), jadi jalankan saat CDN CodeMirror tidak termuat. Bila CodeMirror termuat, ganti
  baris `fill("textarea[aria-label=...]")` dengan klik pada `.CodeMirror` lalu `keyboard.type(...)`.
- `e2e_kelas_sd_blockly_tiruan.py` — alur kelas SD dengan Blockly tiruan (menguji penyambungan, bukan Blockly asli).
