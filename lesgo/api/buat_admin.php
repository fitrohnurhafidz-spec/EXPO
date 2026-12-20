<?php
declare(strict_types=1);

if (PHP_SAPI !== 'cli') {
    http_response_code(404);
    exit;
}

require_once __DIR__ . '/koneksi.php';

$name = trim((string)getenv('LESGO_BOOTSTRAP_ADMIN_NAME'));
$email = strtolower(trim((string)getenv('LESGO_BOOTSTRAP_ADMIN_EMAIL')));
$password = (string)getenv('LESGO_BOOTSTRAP_ADMIN_PASSWORD');

if ($name === '' || !filter_var($email, FILTER_VALIDATE_EMAIL) || strlen($password) < 12) {
    fwrite(STDERR, "Set LESGO_BOOTSTRAP_ADMIN_NAME, LESGO_BOOTSTRAP_ADMIN_EMAIL, dan LESGO_BOOTSTRAP_ADMIN_PASSWORD (minimal 12 karakter).\n");
    exit(2);
}

try {
    $db = pdo();
    $admins = (int)$db->query("SELECT COUNT(*) FROM pengguna WHERE peran = 'admin'")->fetchColumn();
    if ($admins > 0) {
        fwrite(STDERR, "Admin sudah ada; bootstrap pertama hanya boleh dijalankan pada database tanpa admin.\n");
        exit(1);
    }

    $stmt = $db->prepare(
        "INSERT INTO pengguna (nama, email, kata_sandi, peran, wajib_ganti_sandi)
         VALUES (?, ?, ?, 'admin', 0)"
    );
    $stmt->execute([$name, $email, password_hash($password, PASSWORD_DEFAULT)]);
    fwrite(STDOUT, "Akun admin awal berhasil dibuat.\n");
} catch (PDOException $error) {
    if ($error->getCode() === '23000') {
        fwrite(STDERR, "Email tersebut sudah digunakan.\n");
        exit(1);
    }
    fwrite(STDERR, "Gagal membuat admin: " . $error->getMessage() . "\n");
    exit(1);
}
