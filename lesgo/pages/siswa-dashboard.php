<?php
declare(strict_types=1);

$user = current_user();
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    $formAction = $_POST['aksi'] ?? '';
    if (!in_array($formAction, ['hapus-notifikasi', 'keluar-kelas'], true)) {
        http_response_code(400);
        exit;
    }
    $action = $formAction === 'hapus-notifikasi' ? 'notifications.delete' : 'student.leaveClass';
    $data = $action === 'notifications.delete'
        ? ['id' => (int)($_POST['id'] ?? 0)]
        : ['kelasId' => (int)($_POST['kelasId'] ?? 0)];
    try {
        with_api_method('DELETE', static fn(): mixed => api_dispatch($action, $data));
        flash_set('success', $action === 'notifications.delete' ? 'Notifikasi ditutup.' : 'Kamu berhasil keluar dari kelas.');
    } catch (LesGoApiError $error) {
        flash_set('error', $error->getMessage());
    } catch (PDOException $error) {
        error_log('LesGo database error: ' . $error->getMessage());
        flash_set('error', 'Terjadi kesalahan saat mengakses database.');
    }
    redirect_to('/siswa', 303);
}

$kelas = api_dispatch('student.classes', []);
$namaJenjang = ['sd' => 'SD', 'smp' => 'SMP', 'sma' => 'SMA'];
$judulHalaman = 'Dashboard siswa';
require __DIR__ . '/../includes/header.php';
?>
<section class="wrap py-10 grid gap-8">
  <div><h1 class="text-3xl font-extrabold">Halo, <?= e($user['nama']) ?></h1><p class="text-muted">Dashboard siswa</p></div>
  <?= notifications_html($user['notif'] ?? [], '/siswa') ?>
  <div>
    <h2 class="text-xl font-bold mb-3">Kelasku</h2>
    <?php if (!$kelas): ?>
      <div class="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
        <a class="kartu-tambah" href="<?= e(url('/siswa/gabung')) ?>"><span class="plus" aria-hidden="true">+</span>Masuk ke kelas</a>
        <p class="text-muted self-center">Kamu belum tergabung di kelas mana pun. Kamu boleh masuk ke lebih dari satu kelas.</p>
      </div>
    <?php else: ?>
      <div class="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
        <?php foreach ($kelas as $item): ?>
          <?php $status = $item['status'] === 'menunggu' ? 'Menunggu persetujuan' : (!empty($item['masukUlang']) ? 'Masuk ulang' : 'Aktif'); ?>
          <article class="panel grid gap-2">
            <div class="flex justify-between items-center gap-2"><h3 class="font-bold text-lg"><?= e($item['nama']) ?> <span class="chip chip-blue"><?= e($namaJenjang[$item['jenjang']] ?? $item['jenjang']) ?></span></h3><?= badge_html($status === 'Aktif' ? 'green' : ($status === 'Masuk ulang' ? 'red' : 'yellow'), $status) ?></div>
            <p class="text-sm text-muted">Guru: <?= e($item['guru']) ?></p>
            <div class="flex justify-between items-center mt-2">
              <a class="btn btn-primary btn-sm" href="<?= e(url('/siswa/kelas/' . (int)$item['kelasId'])) ?>"><?= e($status === 'Aktif' ? 'Buka kelas' : ($status === 'Masuk ulang' ? 'Masuk ulang' : 'Halaman tunggu')) ?></a>
              <form method="post" action="<?= e(url('/siswa')) ?>" onsubmit="return confirm('Keluar dari kelas ini?')"><?= csrf_field() ?><input type="hidden" name="aksi" value="keluar-kelas"><input type="hidden" name="kelasId" value="<?= e($item['kelasId']) ?>"><button class="btn btn-text btn-sm text-red-700" type="submit">Keluar kelas</button></form>
            </div>
          </article>
        <?php endforeach; ?>
        <a class="kartu-tambah" href="<?= e(url('/siswa/gabung')) ?>"><span class="plus" aria-hidden="true">+</span>Masuk ke kelas</a>
      </div>
    <?php endif; ?>
  </div>
  <p class="text-sm text-muted">Ingin latihan sendiri? <a class="text-brand font-semibold" href="<?= e(url('/#modul')) ?>">Buka modul belajar</a>.</p>
</section>
<?php require __DIR__ . '/../includes/footer.php'; ?>
