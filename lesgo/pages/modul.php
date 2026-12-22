<?php
declare(strict_types=1);

$moduleId = (string)$routeParams['id'];
$modules = api_dispatch('modules.list', []);
$module = null;
foreach ($modules as $item) {
    if ($item['id'] === $moduleId) {
        $module = $item;
        break;
    }
}
$judulHalaman = $module['judul'] ?? 'Modul tidak ditemukan';
if (!$module) {
    http_response_code(404);
}
require __DIR__ . '/../includes/header.php';
?>
<?php if (!$module): ?>
  <section class="wrap py-16"><h1 class="text-3xl font-bold">Modul tidak ditemukan</h1><p class="text-muted mb-4">Periksa alamatnya, atau pilih modul dari daftar. <?= current_user() === null ? 'Tamu hanya bisa membuka modul trial; masuk untuk membuka modul lainnya.' : 'Modul ini mungkin bukan untuk jenjang akunmu.' ?></p><a class="btn btn-primary" href="<?= e(url('/#modul')) ?>">Ke daftar modul</a></section>
<?php else: ?>
  <div id="editor-root" data-editor-page="modul" data-id="<?= e($moduleId) ?>" data-base="<?= e(url('/')) ?>" role="status" class="wrap py-10">Memuat…</div>
  <script type="module" src="<?= e(aset('assets/js/editor-shell.js')) ?>"></script>
<?php endif; ?>
<?php require __DIR__ . '/../includes/footer.php'; ?>
