<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/api/lib.php';
lesgo_start_session();

/* Mengamankan teks sebelum ditampilkan sebagai HTML. */
function e(mixed $value): string
{
    return htmlspecialchars((string)$value, ENT_QUOTES | ENT_SUBSTITUTE, 'UTF-8');
}

/* Membuat lencana berwarna; masukan berupa jenis warna dan teks, keluaran HTML aman. */
function badge_html(string $tone, mixed $label): string
{
    $colors = [
        'blue' => 'bg-sky text-brand-600',
        'green' => 'bg-emerald-50 text-emerald-700',
        'yellow' => 'bg-amber-100 text-amber-800',
        'red' => 'bg-red-50 text-red-700',
        'gray' => 'bg-slate-100 text-slate-600',
    ];
    $color = $colors[$tone] ?? $colors['blue'];
    return '<span class="inline-block text-xs font-bold px-2.5 py-1 rounded-full ' . $color . '">' . e($label) . '</span>';
}

/* Mengembalikan kelas CSS baku untuk kolom input dan textarea. */
function input_class(): string
{
    return 'w-full border-2 border-line rounded-lg px-3 py-2 bg-white focus:border-brand outline-none';
}

/* Membuat daftar notifikasi aman beserta tombol tutup untuk halaman tertentu. */
function notifications_html(array $items, string $target): string
{
    if (!$items) {
        return '';
    }
    $html = '<div class="grid gap-2" aria-label="Notifikasi">';
    foreach ($items as $item) {
        $html .= '<div class="flex items-start justify-between gap-3 bg-sky border border-line rounded-lg px-4 py-2.5 text-sm"><span>' . e($item['teks'] ?? '') . '</span>';
        $html .= '<form method="post" action="' . e(url($target)) . '">' . csrf_field();
        $html .= '<input type="hidden" name="aksi" value="hapus-notifikasi"><input type="hidden" name="id" value="' . e($item['id'] ?? '') . '">';
        $html .= '<button class="text-brand font-semibold shrink-0 underline" type="submit" aria-label="Tutup notifikasi">Tutup</button></form></div>';
    }
    return $html . '</div>';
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

/* Menjalankan action API dengan metode yang diwajibkan action tersebut. */
function with_api_method(string $method, callable $callback): mixed
{
    $previous = $_SERVER['LESGO_API_METHOD'] ?? null;
    $_SERVER['LESGO_API_METHOD'] = $method;
    try {
        return $callback();
    } finally {
        if ($previous === null) {
            unset($_SERVER['LESGO_API_METHOD']);
        } else {
            $_SERVER['LESGO_API_METHOD'] = $previous;
        }
    }
}

/* Mengambil pengguna dari sesi PHP saat ini. */
function current_user(): ?array
{
    return with_api_method('GET', static fn(): mixed => api_dispatch('auth.session', []));
}

/* Mengarahkan browser ke rute lokal setelah form diproses. */
function redirect_to(string $path, int $status = 303): never
{
    header('Location: ' . url($path), true, $status);
    exit;
}

/* Membuat kolom tersembunyi untuk mengirim token CSRF bersama formulir. */
function csrf_field(): string
{
    return '<input type="hidden" name="csrf" value="' . e(lesgo_csrf_token()) . '">';
}
