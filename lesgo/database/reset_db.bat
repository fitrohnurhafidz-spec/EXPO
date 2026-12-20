@echo off
REM Reset database lesgo ke kondisi bersih (HANYA untuk komputer pengembangan).
REM Taruh file ini di folder lesgo\database, lalu klik dua kali (atau jalankan dari terminal Laragon).
cd /d "%~dp0"
echo Mereset database lesgo...
mysql -u root < lesgo.sql || goto galat
mysql -u root < lesgo_data_modul.sql || goto galat
mysql -u root < lesgo_admin.sql || goto galat
echo.
echo Isi tabel pengguna sekarang (harus hanya admin@lesgo.id):
mysql -u root lesgo -e "SELECT email, peran, wajib_ganti_sandi FROM pengguna"
echo.
echo Selesai.
pause
exit /b 0
:galat
echo.
echo GAGAL. Pastikan MySQL Laragon menyala, dan file lesgo.sql, lesgo_data_modul.sql, lesgo_admin.sql ada di folder ini.
pause
exit /b 1
