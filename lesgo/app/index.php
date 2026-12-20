<?php
declare(strict_types=1);

require_once dirname(__DIR__) . '/includes/helpers.php';

$apiUrl = lesgo_env('LESGO_API_URL', 'api/index.php');
if (parse_url($apiUrl, PHP_URL_SCHEME) === null) {
    $apiUrl = url($apiUrl);
}
$konfig = [
    'modeDemo' => lesgo_env('LESGO_DEMO', 'false') !== 'false',
    'apiUrl' => $apiUrl,
];
?>
<!DOCTYPE html>
<html lang="id">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <meta name="csrf-token" content="<?= e(lesgo_csrf_token()) ?>">
  <title>LesGo — Belajar Coding dan AI</title>
  <link rel="preconnect" href="https://fonts.googleapis.com">
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin>
  <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
  <link rel="stylesheet" href="<?= e(aset('assets/css/style.css')) ?>">
</head>
<body>
  <div id="root"></div>
  <noscript>LesGo membutuhkan JavaScript untuk menjalankan editor kode.</noscript>
  <script>window.LESGO_KONFIG = <?= json_encode($konfig, JSON_UNESCAPED_SLASHES | JSON_HEX_TAG | JSON_HEX_AMP | JSON_HEX_APOS | JSON_HEX_QUOT) ?>;</script>
  <script type="module" src="<?= e(aset('assets/js/app.js')) ?>"></script>
</body>
</html>
