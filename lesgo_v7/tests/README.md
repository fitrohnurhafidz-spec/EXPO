# Pengujian

Butuh: php, python3 + playwright (pip install playwright && playwright install chromium).
Jalankan server:  php -S 127.0.0.1:8000   (di folder proyek, setelah npm run build)
Alur peran:       python3 tests/e2e_alur_peran.py
Aksesibilitas:    npm i -D axe-core && python3 tests/audit_aksesibilitas.py   (axe-core WCAG 2.1 A/AA)
