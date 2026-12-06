<?php
/**
 * Shell HTML LesGo (PHP). Memuat CSS dan JavaScript murni dari folder assets/.
 * Jalankan:  php -S localhost:8000   lalu buka http://localhost:8000   (atau taruh di htdocs XAMPP).
 * Tidak ada proses build. Parameter ?v= memakai waktu ubah berkas agar browser memuat versi terbaru.
 */
function aset(string $p): string {
    $f = __DIR__ . '/' . $p;
    return htmlspecialchars($p . (is_file($f) ? '?v=' . filemtime($f) : ''), ENT_QUOTES, 'UTF-8');
}
// Pengaturan untuk JavaScript. Ganti modeDemo menjadi false setelah backend MySQL dipakai.
$konfig = [
    'modeDemo' => getenv('LESGO_DEMO') !== 'false',
    // 'pyodideUrl' => 'assets/pyodide/',   // salinan lokal Pyodide untuk mode offline
];
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <title>LesGo — Belajar Coding dan AI</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="<?= aset('assets/css/style.css') ?>">
</head>
<body>
  <div id="root"></div>
  <noscript>LesGo membutuhkan JavaScript untuk menjalankan editor kode.</noscript>
  <script>window.LESGO_KONFIG = <?= json_encode($konfig, JSON_UNESCAPED_SLASHES) ?>;</script>
  <script type="module" src="<?= aset('assets/js/app.js') ?>"></script>
</body>
</html>
