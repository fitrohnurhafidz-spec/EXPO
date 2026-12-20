<?php
declare(strict_types=1);

$taskId = (int)$routeParams['id'];
$data = api_dispatch('student.task', ['id' => $taskId]);
$judulHalaman = $data['tugas']['judul'] ?? 'Tugas tidak tersedia';
if (!$data) {
    http_response_code(404);
}
require __DIR__ . '/../includes/header.php';
?>
<?php if (!$data): ?>
  <section class="wrap py-10 grid gap-3"><h1 class="text-2xl font-bold">Tugas tidak tersedia</h1><a class="btn btn-primary w-fit" href="<?= e(url('/siswa')) ?>">Ke dashboard</a></section>
<?php else: ?>
  <div id="editor-root" data-editor-page="tugas" data-id="<?= e($taskId) ?>" data-base="<?= e(url('/')) ?>" role="status" class="wrap py-10">Memuat…</div>
  <script type="module" src="<?= e(aset('assets/js/editor-shell.js')) ?>"></script>
<?php endif; ?>
<?php require __DIR__ . '/../includes/footer.php'; ?>
