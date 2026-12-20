<?php
declare(strict_types=1);

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    try {
        $id = with_api_method('POST', static fn(): mixed => api_dispatch('teacher.createClass', [
            'nama' => $_POST['nama'] ?? '',
            'jenjang' => $_POST['jenjang'] ?? '',
            'indikator' => $_POST['indikator'] ?? [],
            'kode' => $_POST['kode'] ?? '',
            'pw' => $_POST['pw'] ?? '',
        ]));
        flash_set('success', 'Kelas berhasil dibuat.');
        redirect_to('/guru/kelas/' . (int)$id, 303);
    } catch (LesGoApiError $error) {
        flash_set('error', $error->getMessage());
        redirect_to('/guru/buat', 303);
    } catch (PDOException $error) {
        error_log('LesGo database error: ' . $error->getMessage());
        flash_set('error', 'Terjadi kesalahan saat mengakses database.');
        redirect_to('/guru/buat', 303);
    }
}

$judulHalaman = 'Buat kelas';
require __DIR__ . '/../includes/header.php';
$jenjang = ['sd' => ['SD', 'Kelas 5–6'], 'smp' => ['SMP', 'Kelas 7–9'], 'sma' => ['SMA', 'Kelas 10–12']];
$elemen = ['BK' => 'Berpikir Komputasional', 'LE' => 'Literasi dan Etika KA', 'PP' => 'Pemanfaatan dan Pengembangan KA'];
?>
<section class="wrap py-10 grid gap-5 max-w-3xl">
  <a class="text-sm text-brand no-underline" href="<?= e(url('/guru')) ?>">← Dashboard</a>
  <form method="post" class="panel grid gap-4" novalidate>
    <h1 class="text-2xl font-extrabold">Buat kelas baru</h1>
    <p class="text-sm text-muted -mt-2">Kamu bisa membuat lebih dari satu kelas. Password kelas tidak bisa dilihat lagi setelah dibuat, tetapi bisa direset kapan saja. ID kelas bisa dilihat di tab Pengaturan kelas.</p>
    <?= csrf_field() ?>
    <fieldset><legend class="text-sm font-semibold text-navy mb-1">Jenjang kelas (wajib, pilih satu)</legend><div class="grid grid-cols-3 gap-3"><?php foreach ($jenjang as $kode => $detail): ?><label class="cursor-pointer border-2 border-line rounded-xl p-3 text-center hover:border-brand"><input class="sr-only" type="radio" name="jenjang" value="<?= e($kode) ?>" required><span class="block text-xl font-extrabold text-navy"><?= e($detail[0]) ?></span><span class="block text-xs text-muted"><?= e($detail[1]) ?></span></label><?php endforeach; ?></div><span class="block text-xs text-muted mt-1">SD: soal sandbox berupa susunan blok. SMP dan SMA: soal sandbox berupa program yang diketik. Jenjang tidak bisa diubah setelah kelas dibuat.</span></fieldset>
    <fieldset><legend class="text-sm font-semibold text-navy mb-1">Indikator kurikulum kelas (wajib, boleh pilih lebih dari satu)</legend><div class="grid md:grid-cols-3 gap-3"><?php foreach ($elemen as $kode => $nama): ?><label class="cursor-pointer border-2 border-line rounded-xl p-3 flex gap-2.5 items-start"><input type="checkbox" class="mt-1 w-4 h-4" name="indikator[]" value="<?= e($kode) ?>"><span class="block font-bold text-navy text-sm"><?= e($nama) ?></span></label><?php endforeach; ?></div><span class="block text-xs text-muted mt-1">Indikator ini menjadi fokus capaian kelas dan tampil di halaman kelas untuk guru dan siswa.</span></fieldset>
    <div class="grid sm:grid-cols-3 gap-4">
      <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Nama kelas</span><input class="<?= e(input_class()) ?>" name="nama" required></label>
      <label class="block"><span class="block text-sm font-semibold text-navy mb-1">ID kelas</span><input class="<?= e(input_class()) ?>" name="kode" pattern="[A-Za-z0-9]{4,12}" required><span class="text-xs text-muted">4–12 huruf/angka</span></label>
      <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Password kelas</span><input class="<?= e(input_class()) ?>" type="password" name="pw" autocomplete="new-password" required></label>
    </div>
    <div class="flex gap-2"><button class="btn btn-primary" type="submit">Buat kelas</button><a class="btn btn-text" href="<?= e(url('/guru')) ?>">Batal</a></div>
  </form>
</section>
<?php require __DIR__ . '/../includes/footer.php'; ?>
