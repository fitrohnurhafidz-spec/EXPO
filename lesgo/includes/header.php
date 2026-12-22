<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';

$pengguna = api_dispatch('auth.session', []);
$pesanFlash = flash_take();
$ruteDashboard = match ($pengguna['role'] ?? '') {
    'siswa' => '/siswa',
    'guru' => '/guru',
    'admin' => '/admin',
    default => '/',
};
$judulHalaman = $judulHalaman ?? 'LesGo';
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="csrf-token" content="<?= e(lesgo_csrf_token()) ?>">
  <script>
    window.LESGO_KONFIG = window.LESGO_KONFIG || {};
    window.LESGO_KONFIG.apiUrl = <?= json_encode(url('/api/index.php'), JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;
    window.LESGO_KONFIG.modeDemo = false;
  </script>
  <title><?= e($judulHalaman) ?> — LesGo</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="icon" type="image/svg+xml" href="<?= e(aset('assets/img/favicon.svg')) ?>">
  <link rel="stylesheet" href="<?= e(aset('assets/css/style.css')) ?>">
</head>
<body>
  <a href="#utama" class="absolute -left-[999px] focus:left-0 top-0 bg-navy text-white px-4 py-2 z-50">Lewati ke konten</a>
  <header class="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-line">
    <div class="wrap header-bar flex items-center gap-6 h-16">
      <a href="<?= e(url('/')) ?>" class="flex items-center no-underline" aria-label="LesGo, ke beranda">
        <img src="<?= e(aset('assets/img/logo-terang.svg')) ?>" alt="LesGo" class="logo-header">
      </a>
      <nav class="nav-desktop gap-6 ml-auto" aria-label="Navigasi utama">
        <a class="no-underline text-ink font-semibold text-[0.95rem] border-b-2 border-transparent hover:text-brand hover:border-brand py-1" href="<?= e(url('/#jenjang')) ?>">Jenjang</a>
        <a class="no-underline text-ink font-semibold text-[0.95rem] border-b-2 border-transparent hover:text-brand hover:border-brand py-1" href="<?= e(url('/#modul')) ?>">Modul</a>
        <a class="no-underline text-ink font-semibold text-[0.95rem] border-b-2 border-transparent hover:text-brand hover:border-brand py-1" href="<?= e(url('/#indikator')) ?>">Indikator kurikulum</a>
      </nav>
      <?php if ($pengguna): ?>
        <?php
        $kataNama = preg_split('/\s+/', trim((string)$pengguna['nama'])) ?: [];
        $inisial = mb_strtoupper(mb_substr($kataNama[0] ?? '?', 0, 1) . (count($kataNama) > 1 ? mb_substr($kataNama[count($kataNama) - 1], 0, 1) : ''));
        $namaPeranMenu = ['siswa' => 'Siswa', 'guru' => 'Guru', 'admin' => 'Admin'][$pengguna['role']] ?? $pengguna['role'];
        $namaJenjangMenu = ['sd' => 'SD', 'smp' => 'SMP', 'sma' => 'SMA'][$pengguna['jenjang'] ?? ''] ?? '';
        ?>
        <div class="akun-menu">
          <button type="button" class="avatar-btn" id="akun-tombol" aria-haspopup="true" aria-expanded="false" aria-controls="akun-dropdown" aria-label="<?= e('Menu akun ' . $pengguna['nama']) ?>"><?= e($inisial) ?></button>
          <div class="akun-dropdown" id="akun-dropdown" hidden>
            <div class="akun-info">
              <strong><?= e($pengguna['nama']) ?></strong>
              <span><?= e($namaPeranMenu) ?><?= $pengguna['role'] === 'siswa' && $namaJenjangMenu !== '' ? ' · Jenjang ' . e($namaJenjangMenu) : '' ?></span>
            </div>
            <a href="<?= e(url($ruteDashboard)) ?>">Dashboard</a>
            <a href="<?= e(url('/akun')) ?>">Akun saya</a>
            <form method="post" action="<?= e(url('keluar')) ?>"><?= csrf_field() ?><button class="akun-item" type="submit">Keluar</button></form>
          </div>
        </div>
      <?php else: ?>
        <div class="aksi-desktop items-center gap-2">
          <a class="btn btn-ghost btn-sm" href="<?= e(url('/masuk')) ?>">Masuk</a>
          <a class="btn btn-primary btn-sm" href="<?= e(url('/daftar')) ?>">Daftar</a>
        </div>
      <?php endif; ?>
      <button type="button" class="menu-toggle" aria-expanded="false" aria-controls="menu-mobile" aria-label="Buka menu">
        <span class="garis" aria-hidden="true"></span>
      </button>
    </div>
    <div id="menu-mobile" class="menu-mobile" hidden>
      <nav aria-label="Navigasi utama (ponsel)" class="menu-mobile-nav">
        <a class="menu-mobile-link" href="<?= e(url('/#jenjang')) ?>">Jenjang</a>
        <a class="menu-mobile-link" href="<?= e(url('/#modul')) ?>">Modul</a>
        <a class="menu-mobile-link" href="<?= e(url('/#indikator')) ?>">Indikator kurikulum</a>
      </nav>
      <div class="menu-mobile-aksi">
        <?php if ($pengguna): ?>
          <a class="menu-mobile-btn btn btn-ghost btn-sm" href="<?= e(url($ruteDashboard)) ?>">Dashboard</a>
        <?php else: ?>
          <a class="menu-mobile-btn btn btn-ghost btn-sm" href="<?= e(url('/masuk')) ?>">Masuk</a>
          <a class="menu-mobile-btn btn btn-primary btn-sm" href="<?= e(url('/daftar')) ?>">Daftar</a>
        <?php endif; ?>
      </div>
    </div>
  </header>
  <main id="utama" tabindex="-1" class="outline-none">
    <?php if ($pesanFlash): ?>
      <div class="wrap py-4" role="<?= e($pesanFlash['type'] === 'error' ? 'alert' : 'status') ?>">
        <?= e($pesanFlash['message'] ?? '') ?>
      </div>
    <?php endif; ?>
