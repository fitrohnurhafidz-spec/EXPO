<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/api/lib.php';
lesgo_start_session();

/* Mengamankan teks sebelum ditampilkan sebagai HTML. */
function e(mixed $value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/* Membuat alamat aplikasi dengan mempertahankan jalur pemasangan. */
function url(string $path = ''): string
{
    return rtrim(lesgo_base_path(), '/') . '/' . ltrim($path, '/');
}

/* Membuat alamat aset dan menambahkan versi saat berkas tersedia. */
function aset(string $path): string
{
    $relativePath = ltrim($path, '/');
    $filePath = dirname(__DIR__) . DIRECTORY_SEPARATOR . str_replace('/', DIRECTORY_SEPARATOR, $relativePath);
    $assetUrl = url($relativePath);
    if (is_file($filePath)) {
        $assetUrl .= '?v=' . filemtime($filePath);
    }
    return $assetUrl;
}

/* Menghasilkan tautan ke rute yang masih ditangani aplikasi JavaScript lama. */
function legacy_url(string $route = '/'): string
{
    return url('app/') . '#' . ($route === '/' ? '/' : '/' . ltrim($route, '/'));
}

/* Menyimpan pesan untuk ditampilkan setelah pengalihan halaman. */
function flash_set(string $type, string $message): void
{
    $_SESSION['flash'] = ['type' => $type, 'message' => $message];
}

/* Mengambil lalu menghapus pesan sementara dari sesi. */
function flash_take(): ?array
{
    $message = $_SESSION['flash'] ?? null;
    unset($_SESSION['flash']);
    return is_array($message) ? $message : null;
}

/* Membuat kolom tersembunyi untuk mengirim token CSRF bersama formulir. */
function csrf_field(): string
{
    return '<input type="hidden" name="csrf" value="' . e(lesgo_csrf_token()) . '">';
}
