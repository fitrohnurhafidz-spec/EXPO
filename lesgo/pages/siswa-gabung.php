<?php
declare(strict_types=1);

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    try {
        $result = with_api_method('POST', static fn(): mixed => api_dispatch('student.joinClass', [
            'kode' => $_POST['kode'] ?? '',
            'pw' => $_POST['pw'] ?? '',
        ]));
        flash_set('success', $result['pesan'] ?? 'Permintaan masuk ke kelas dikirim.');
        redirect_to('/siswa', 303);
    } catch (LesGoApiError $error) {
        flash_set('error', $error->getMessage());
        redirect_to('/siswa/gabung', 303);
    } catch (PDOException $error) {
        error_log('LesGo database error: ' . $error->getMessage());
        flash_set('error', 'Terjadi kesalahan saat mengakses database.');
        redirect_to('/siswa/gabung', 303);
    }
}

$judulHalaman = 'Masuk ke kelas';
require __DIR__ . '/../includes/header.php';
?>
<section class="wrap py-10 grid gap-5 max-w-xl">
  <a class="text-sm text-brand no-underline" href="<?= e(url('/siswa')) ?>">← Dashboard</a>
  <form method="post" class="panel grid gap-4" novalidate>
    <h1 class="text-2xl font-extrabold">Masuk ke kelas</h1>
    <p class="text-sm text-muted -mt-2">Minta ID kelas dan password kelas dari gurumu. Setelah mengirim, kamu menunggu persetujuan guru.</p>
    <?= csrf_field() ?>
    <label class="block"><span class="block text-sm font-semibold text-navy mb-1">ID kelas</span><input class="<?= e(input_class()) ?>" name="kode" required></label>
    <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Password kelas</span><input class="<?= e(input_class()) ?>" type="password" name="pw" autocomplete="off" required></label>
    <div class="flex gap-2"><button class="btn btn-primary" type="submit">Kirim permintaan</button><a class="btn btn-text" href="<?= e(url('/siswa')) ?>">Batal</a></div>
  </form>
</section>
<?php require __DIR__ . '/../includes/footer.php'; ?>
