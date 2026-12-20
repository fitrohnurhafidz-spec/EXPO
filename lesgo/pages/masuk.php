<?php
declare(strict_types=1);

if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    try {
        $user = with_api_method('POST', static fn(): mixed => api_dispatch('auth.login', [
            'email' => $_POST['email'] ?? '',
            'pw' => $_POST['pw'] ?? '',
        ]));
        flash_set('success', 'Berhasil masuk.');
        redirect_to($user['wajibGantiPw'] ? '/akun' : '/' . $user['role'], 303);
    } catch (LesGoApiError $error) {
        flash_set('error', $error->getMessage());
        redirect_to('/masuk', 303);
    } catch (PDOException $error) {
        error_log('LesGo database error: ' . $error->getMessage());
        flash_set('error', 'Terjadi kesalahan saat mengakses database.');
        redirect_to('/masuk', 303);
    }
}

$judulHalaman = 'Masuk';
require __DIR__ . '/../includes/header.php';
?>
<section class="wrap py-14 grid place-items-center">
  <form method="post" class="panel w-full max-w-md grid gap-4" novalidate>
    <h1 class="text-3xl font-extrabold">Masuk</h1>
    <?= csrf_field() ?>
    <label class="block">
      <span class="block text-sm font-semibold text-navy mb-1">Email</span>
      <input class="<?= e(input_class()) ?>" type="email" name="email" autocomplete="username" required>
    </label>
    <label class="block">
      <span class="block text-sm font-semibold text-navy mb-1">Password</span>
      <input class="<?= e(input_class()) ?>" type="password" name="pw" autocomplete="current-password" required>
    </label>
    <button class="btn btn-primary" type="submit">Masuk</button>
    <p class="text-sm text-muted">Belum punya akun? <a class="text-brand font-semibold" href="<?= e(url('daftar?peran=siswa')) ?>">Daftar sebagai siswa</a> atau <a class="text-brand font-semibold" href="<?= e(url('daftar?peran=guru')) ?>">guru</a>.</p>
  </form>
</section>
<?php require __DIR__ . '/../includes/footer.php'; ?>
