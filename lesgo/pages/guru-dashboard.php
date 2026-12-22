<?php
declare(strict_types=1);

$user = current_user();
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    try {
        if (($_POST['aksi'] ?? '') === 'ajukan-ulang') {
            with_api_method('PATCH', static fn(): mixed => api_dispatch('teacher.resubmit', [
                'sekolah' => $_POST['sekolah'] ?? '',
                'hp' => $_POST['hp'] ?? '',
                'keterangan' => $_POST['keterangan'] ?? '',
            ]));
            flash_set('success', 'Data pendaftaran berhasil diajukan ulang.');
        } elseif (($_POST['aksi'] ?? '') === 'hapus-notifikasi') {
            with_api_method('DELETE', static fn(): mixed => api_dispatch('notifications.delete', ['id' => (int)($_POST['id'] ?? 0)]));
            flash_set('success', 'Notifikasi ditutup.');
        } else {
            http_response_code(400);
            exit;
        }
    } catch (LesGoApiError $error) {
        flash_set('error', $error->getMessage());
    } catch (PDOException $error) {
        error_log('LesGo database error: ' . $error->getMessage());
        flash_set('error', 'Terjadi kesalahan saat mengakses database.');
    }
    redirect_to('/guru', 303);
}

$semuaKelas = api_dispatch('teacher.classes', []);
$lihatArsip = ($_GET['tampil'] ?? '') === 'arsip';
$kelas = array_values(array_filter($semuaKelas, static fn(array $item): bool => !empty($item['arsip']) === $lihatArsip));
$namaJenjang = ['sd' => 'SD', 'smp' => 'SMP', 'sma' => 'SMA'];
$namaElemen = ['BK' => 'Berpikir Komputasional', 'LE' => 'Literasi dan Etika KA', 'PP' => 'Pemanfaatan dan Pengembangan KA'];
$judulHalaman = 'Dashboard guru';
require __DIR__ . '/../includes/header.php';
?>
<section class="wrap py-10 grid gap-8">
  <?php if ($user['status'] === 'menunggu'): ?>
    <div class="max-w-2xl grid gap-3"><?= badge_html('yellow', 'Menunggu verifikasi admin') ?><h1 class="text-3xl font-extrabold">Akunmu sedang diverifikasi</h1><p class="text-muted">Admin memeriksa identitas, sekolah, dan kontakmu. Halaman ini otomatis terbuka begitu akunmu disetujui.</p><?= notifications_html($user['notif'] ?? [], '/guru') ?>
      <div class="panel text-sm grid gap-1"><div><strong>Sekolah:</strong> <?= e($user['verifikasi']['sekolah'] ?? '') ?></div><div><strong>HP:</strong> <?= e($user['verifikasi']['hp'] ?? '') ?></div><?php if (!empty($user['kelasAwal'])): ?><div><strong>Kelas yang disiapkan:</strong> <?= e($user['kelasAwal']['nama'] ?? '') ?> (<?= e($namaJenjang[$user['kelasAwal']['jenjang'] ?? ''] ?? '-') ?>, ID kelas <?= e($user['kelasAwal']['kode'] ?? '') ?>)</div><?php endif; ?></div>
    </div>
  <?php elseif ($user['status'] === 'ditolak'): ?>
    <div class="max-w-2xl grid gap-3"><?= badge_html('red', 'Pendaftaran ditolak') ?><h1 class="text-3xl font-extrabold">Akun guru belum disetujui</h1><p><strong>Alasan admin:</strong> <?= e($user['alasan'] ?? '') ?></p><p class="text-muted">Hubungi admin bila ingin pengajuanmu dibuka kembali. Admin dapat membukanya tanpa kamu perlu mendaftar ulang.</p><?= notifications_html($user['notif'] ?? [], '/guru') ?></div>
  <?php elseif ($user['status'] === 'perbaikan'): ?>
    <div class="max-w-2xl grid gap-4"><?= badge_html('yellow', 'Perlu perbaikan data') ?><h1 class="text-3xl font-extrabold">Perbaiki data pendaftaranmu</h1><div class="border rounded-lg px-3.5 py-2.5 text-sm bg-sky text-navy border-line"><strong>Catatan admin:</strong> <?= e($user['alasan'] ?? '') ?></div><?= notifications_html($user['notif'] ?? [], '/guru') ?>
      <form method="post" class="panel grid gap-4" novalidate><?= csrf_field() ?><input type="hidden" name="aksi" value="ajukan-ulang"><div class="grid sm:grid-cols-2 gap-4"><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Nama sekolah</span><input class="<?= e(input_class()) ?>" name="sekolah" value="<?= e($user['verifikasi']['sekolah'] ?? '') ?>" required></label><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Nomor HP / WhatsApp</span><input class="<?= e(input_class()) ?>" type="tel" name="hp" value="<?= e($user['verifikasi']['hp'] ?? '') ?>" required></label></div><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Keterangan tambahan</span><textarea class="<?= e(input_class()) ?>" name="keterangan" rows="3"><?= e($user['verifikasi']['keterangan'] ?? '') ?></textarea></label><button class="btn btn-primary w-fit" type="submit">Ajukan ulang</button></form>
    </div>
  <?php else: ?>
    <div><h1 class="text-3xl font-extrabold">Halo, <?= e($user['nama']) ?></h1><p class="text-muted">Dashboard guru · <?= e($user['verifikasi']['sekolah'] ?? '') ?></p></div>
    <?= notifications_html($user['notif'] ?? [], '/guru') ?>
    <div><h2 class="text-xl font-bold mb-3">Kelasku</h2>
      <nav class="flex gap-2 mb-4" aria-label="Filter kelas"><a class="btn btn-sm no-underline <?= !$lihatArsip ? 'btn-primary' : 'btn-ghost' ?>" href="<?= e(url('/guru')) ?>">Kelas Aktif</a><a class="btn btn-sm no-underline <?= $lihatArsip ? 'btn-primary' : 'btn-ghost' ?>" href="<?= e(url('/guru?tampil=arsip')) ?>">Kelas Arsip</a></nav>
      <?php if (!$kelas && $lihatArsip): ?><p class="text-muted">Belum ada kelas arsip.</p>
      <?php elseif (!$kelas): ?><div class="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(280px,1fr))]"><a class="kartu-tambah" href="<?= e(url('/guru/buat')) ?>"><span class="plus" aria-hidden="true">+</span>Buat kelas baru</a><p class="text-muted self-center">Belum ada kelas. Klik + untuk membuat kelas pertamamu.</p></div>
      <?php else: ?><div class="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(280px,1fr))]"><?php foreach ($kelas as $item): ?><a class="panel no-underline text-ink hover:border-brand grid gap-1" href="<?= e(url('/guru/kelas/' . (int)$item['id'])) ?>"><div class="flex justify-between items-center gap-2"><h3 class="font-bold text-lg"><?= e($item['nama']) ?></h3><span class="flex gap-1.5"><span class="chip chip-blue"><?= e($namaJenjang[$item['jenjang']] ?? $item['jenjang']) ?></span><?php if (!empty($item['arsip'])): ?><?= badge_html('yellow', 'Arsip') ?><?php endif; ?><?php if (!empty($item['menunggu'])): ?><?= badge_html('yellow', $item['menunggu'] . ' menunggu') ?><?php endif; ?></span></div><?php if (!empty($item['indikator'])): ?><ul class="flex flex-wrap gap-1.5 list-none p-0"><?php foreach ($item['indikator'] as $ind): ?><li class="text-xs font-semibold text-navy bg-sky rounded-md px-2 py-0.5"><?= e($namaElemen[$ind] ?? $ind) ?></li><?php endforeach; ?></ul><?php endif; ?><p class="text-sm mt-1"><?= e($item['aktif']) ?> siswa · <?= e($item['tugas']) ?> tugas</p></a><?php endforeach; ?><?php if (!$lihatArsip): ?><a class="kartu-tambah" href="<?= e(url('/guru/buat')) ?>"><span class="plus" aria-hidden="true">+</span>Buat kelas baru</a><?php endif; ?></div><?php endif; ?>
    </div>
  <?php endif; ?>
</section>
<?php require __DIR__ . '/../includes/footer.php'; ?>
