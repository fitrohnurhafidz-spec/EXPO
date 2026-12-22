<?php
declare(strict_types=1);

$id = (int)$routeParams['id'];
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    $formAction = $_POST['aksi'] ?? '';
    if (!in_array($formAction, ['masuk-ulang', 'batalkan'], true)) {
        http_response_code(400);
        exit;
    }
    $action = $formAction === 'masuk-ulang' ? 'student.rejoinClass' : 'student.leaveClass';
    $apiMethod = $action === 'student.rejoinClass' ? 'POST' : 'DELETE';
    $data = $action === 'student.rejoinClass'
        ? ['kelasId' => $id, 'pw' => $_POST['pw'] ?? '']
        : ['kelasId' => $id];
    try {
        with_api_method($apiMethod, static fn(): mixed => api_dispatch($action, $data));
        flash_set('success', $action === 'student.rejoinClass' ? 'Berhasil masuk ulang ke kelas.' : 'Permintaan dibatalkan dan kamu keluar dari kelas.');
        redirect_to('/siswa/kelas/' . $id, 303);
    } catch (LesGoApiError $error) {
        flash_set('error', $error->getMessage());
        redirect_to('/siswa/kelas/' . $id, 303);
    } catch (PDOException $error) {
        error_log('LesGo database error: ' . $error->getMessage());
        flash_set('error', 'Terjadi kesalahan saat mengakses database.');
        redirect_to('/siswa/kelas/' . $id, 303);
    }
}

$data = api_dispatch('student.class', ['id' => $id]);
$judulHalaman = $data['kelas']['nama'] ?? 'Kelas';
$namaJenjang = ['sd' => 'SD', 'smp' => 'SMP', 'sma' => 'SMA'];
$namaElemen = ['BK' => 'Berpikir Komputasional', 'LE' => 'Literasi dan Etika KA', 'PP' => 'Pemanfaatan dan Pengembangan KA'];
$bahasa = ['python' => 'Python', 'js' => 'JavaScript', 'blok' => 'Susun blok'];
require __DIR__ . '/../includes/header.php';
?>
<section class="wrap py-10 grid gap-6">
  <?php if (!$data): ?>
    <div class="grid gap-3"><h1 class="text-2xl font-bold">Kelas tidak tersedia</h1><p class="text-muted">Kamu tidak lagi berada di kelas ini, atau kelas sudah dihapus guru.</p><a class="btn btn-primary w-fit" href="<?= e(url('/siswa')) ?>">Ke dashboard</a></div>
  <?php else: ?>
    <div>
      <a class="text-sm text-brand no-underline" href="<?= e(url('/siswa')) ?>">← Dashboard</a>
      <h1 class="text-3xl font-extrabold mt-1"><?= e($data['kelas']['nama']) ?></h1>
      <p class="text-muted">Guru: <?= e($data['kelas']['guru']) ?> · Jenjang <?= e($namaJenjang[$data['kelas']['jenjang']] ?? $data['kelas']['jenjang']) ?></p>
      <?php if (!empty($data['kelas']['indikator'])): ?><ul class="flex flex-wrap gap-1.5 list-none p-0 mt-2" aria-label="Indikator kurikulum kelas"><?php foreach ($data['kelas']['indikator'] as $indikator): ?><li class="text-xs font-semibold text-navy bg-sky rounded-md px-2 py-0.5"><?= e($namaElemen[$indikator] ?? $indikator) ?></li><?php endforeach; ?></ul><?php endif; ?>
    </div>
    <?php if (!empty($data['kelas']['arsip'])): ?><div class="border rounded-lg px-3.5 py-2.5 text-sm bg-amber-50 text-amber-900 border-amber-200" role="status"><?= badge_html('yellow', 'Kelas arsip') ?> Kelas ini hanya bisa dibaca. Kamu tidak bisa mengumpulkan tugas, keluar, atau menghapusnya.</div><?php endif; ?>
    <?php if ($data['status'] === 'menunggu'): ?>
      <div class="panel grid gap-2 max-w-xl"><?= badge_html('yellow', 'Halaman tunggu kelas') ?><h2 class="text-xl font-bold">Menunggu persetujuan guru</h2><p class="text-muted">Permintaanmu sudah terkirim. Beri tahu gurumu kode identitasmu agar bisa dicek. Halaman ini otomatis berubah saat guru menyetujui.</p><form method="post" onsubmit="return confirm('Batalkan permintaan dan keluar?')"><?= csrf_field() ?><input type="hidden" name="aksi" value="batalkan"><button class="btn btn-text w-fit text-red-700 px-0" type="submit">Batalkan permintaan</button></form></div>
    <?php elseif ($data['status'] === 'masukUlang'): ?>
      <form method="post" class="panel grid gap-3 max-w-xl" novalidate>
        <?= badge_html('red', 'Password kelas diganti') ?><h2 class="text-xl font-bold">Masuk ulang ke kelas</h2><p class="text-muted">Guru mengganti password kelas. Masukkan password baru dari gurumu. Nilai dan tugasmu tidak berubah.</p>
        <?= csrf_field() ?><input type="hidden" name="aksi" value="masuk-ulang">
        <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Password kelas baru</span><input class="<?= e(input_class()) ?>" type="password" name="pw" autocomplete="off" required></label>
        <button class="btn btn-primary w-fit" type="submit">Masuk ulang</button>
      </form>
    <?php else: ?>
      <div>
        <h2 class="text-xl font-bold mb-3">Tugas</h2>
        <?php if (!$data['tugas']): ?><p class="text-muted">Belum ada tugas dari guru.</p><?php else: ?>
          <div class="grid gap-3"><?php foreach ($data['tugas'] as $tugas): ?>
            <?php $submission = $tugas['kumpul'] ?? null; $statusTugas = !$submission ? 'Belum dikumpulkan' : ($submission['nilai'] !== null ? 'Nilai ' . $submission['nilai'] : 'Menunggu dinilai'); ?>
            <a class="panel no-underline text-ink hover:border-brand flex flex-wrap items-center justify-between gap-3" href="<?= e(url('/siswa/tugas/' . (int)$tugas['id'])) ?>"><div><h3 class="font-bold text-lg"><?= e($tugas['judul']) ?></h3><p class="text-sm text-muted"><?= e($bahasa[$tugas['bahasa']] ?? $tugas['bahasa']) ?></p></div><?= badge_html(!$submission ? 'gray' : ($submission['nilai'] !== null ? 'green' : 'yellow'), $statusTugas) ?></a>
          <?php endforeach; ?></div>
        <?php endif; ?>
      </div>
    <?php endif; ?>
  <?php endif; ?>
</section>
<?php require __DIR__ . '/../includes/footer.php'; ?>
