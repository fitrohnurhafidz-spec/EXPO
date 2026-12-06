<?php
/**
 * Koneksi MySQL (PDO) — KERANGKA untuk tahap berikutnya. Belum dipakai oleh aplikasi saat ini:
 * data masih disimpan di localStorage (mode demo) lewat assets/js/api/db.js.
 *
 * Saat pindah ke MySQL, endpoint PHP (mis. api/masuk.php, api/kelas.php) memanggil pdo() dari sini,
 * lalu isi assets/js/api/index.js diganti pemanggilan fetch() ke endpoint tersebut. Nama fungsi dan pesan
 * galatnya dipertahankan, sehingga halaman tidak perlu diubah. Daftar endpoint ada di README.md.
 */
function pdo(): PDO {
    static $pdo = null;
    if ($pdo === null) {
        $dsn = 'mysql:host=' . (getenv('DB_HOST') ?: '127.0.0.1') . ';dbname=' . (getenv('DB_NAME') ?: 'lesgo') . ';charset=utf8mb4';
        $pdo = new PDO($dsn, getenv('DB_USER') ?: 'root', getenv('DB_PASS') ?: '', [
            PDO::ATTR_ERRMODE => PDO::ERRMODE_EXCEPTION,
            PDO::ATTR_DEFAULT_FETCH_MODE => PDO::FETCH_ASSOC,
            PDO::ATTR_EMULATE_PREPARES => false,
        ]);
    }
    return $pdo;
}
