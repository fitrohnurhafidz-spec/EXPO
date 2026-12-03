<?php
/**
 * Shell HTML LesGo (PHP). Memuat hasil build React/Vite dari dist/.
 * Build:  npm install && npm run build   |  Jalankan: php -S localhost:8000
 * Mode pengembangan: npm run dev (memakai index.html bawaan Vite).
 */
$manifestFile = __DIR__ . '/dist/.vite/manifest.json';
$manifest = is_file($manifestFile) ? json_decode(file_get_contents($manifestFile), true) : null;
$entry = $manifest['index.html'] ?? null;
function aset(string $p): string { return 'dist/' . htmlspecialchars($p, ENT_QUOTES, 'UTF-8'); }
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
  <?php if ($entry): foreach (($entry['css'] ?? []) as $css): ?>
  <link rel="stylesheet" href="<?= aset($css) ?>">
  <?php endforeach; endif; ?>
</head>
<body>
  <div id="root">
    <?php if (!$entry): ?>
    <p style="font-family:sans-serif;padding:2rem">Build belum ada. Jalankan <code>npm install &amp;&amp; npm run build</code> di folder proyek.</p>
    <?php endif; ?>
  </div>
  <noscript>LesGo membutuhkan JavaScript untuk menjalankan editor kode.</noscript>
  <?php if ($entry): ?>
  <script type="module" src="<?= aset($entry['file']) ?>"></script>
  <?php endif; ?>
</body>
</html>
