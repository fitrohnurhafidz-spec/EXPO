<?php
declare(strict_types=1);

$user = current_user();
if (!$user) {
    redirect_to('/masuk', 302);
}
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    $aksi = $_POST['aksi'] ?? 'password';
    if ($aksi === 'jenjang' && $user['role'] === 'siswa') {
        $action = 'student.grade';
        $method = 'PATCH';
        $data = ['jenjang' => $_POST['jenjang'] ?? ''];
        $success = 'Jenjang diperbarui.';
    } else {
        $action = 'account.password';
        $method = 'PATCH';
        $data = ['lama' => $_POST['lama'] ?? '', 'baru' => $_POST['baru'] ?? '', 'ulang' => $_POST['ulang'] ?? ''];
        $success = 'Password berhasil diganti.';
    }
    try {
        with_api_method($method, static fn(): mixed => api_dispatch($action, $data));
        flash_set('success', $success);
    } catch (LesGoApiError $error) {
        flash_set('error', $error->getMessage());
    } catch (PDOException $error) {
        error_log('LesGo database error: ' . $error->getMessage());
        flash_set('error', 'Terjadi kesalahan saat mengakses database.');
    }
    redirect_to('/akun', 303);
}

$judulHalaman = 'Akun saya';
require __DIR__ . '/../includes/header.php';
$jenjang = ['sd' => 'SD (Kelas 5–6)', 'smp' => 'SMP (Kelas 7–9)', 'sma' => 'SMA (Kelas 10–12)'];
?>
<section class="wrap py-10 grid gap-6 max-w-xl">
  <div>
    <h1 class="text-3xl font-extrabold">Akun saya</h1>
    <p class="text-muted"><?= e($user['nama']) ?> · <?= e($user['email']) ?> · <?= e($user['role']) ?></p>
  </div>
  <?php if ($user['role'] === 'siswa'): ?>
    <div class="panel grid gap-4 content-start">
      <h2 class="text-xl font-bold">Profil dan identitas</h2>
      <div>
        <span class="block text-sm font-semibold text-navy mb-1">Kode identitas siswa</span>
        <div class="flex items-center gap-2"><code class="text-lg font-bold px-3 py-1.5"><?= e($user['kodeSiswa']) ?></code></div>
        <p class="text-xs text-muted mt-1">Guru melihat kode ini di halaman tunggu kelas untuk memastikan kamu benar siswanya.</p>
      </div>
      <form method="post" class="grid gap-2">
        <?= csrf_field() ?><input type="hidden" name="aksi" value="jenjang">
        <label class="text-sm font-semibold text-navy" for="jenjang">Jenjang</label>
        <div class="flex gap-2">
          <select id="jenjang" class="<?= e(input_class()) ?>" name="jenjang" required>
            <?php foreach ($jenjang as $kode => $nama): ?><option value="<?= e($kode) ?>" <?= $user['jenjang'] === $kode ? 'selected' : '' ?>><?= e($nama) ?></option><?php endforeach; ?>
          </select>
          <button class="btn btn-primary" type="submit">Simpan</button>
        </div>
        <p class="text-xs text-muted">Jenjang tampil pada data siswa yang dilihat guru. Hanya boleh satu jenjang.</p>
      </form>
    </div>
  <?php endif; ?>
  <?php if (!empty($user['wajibGantiPw'])): ?><div class="border rounded-lg px-3.5 py-2.5 text-sm bg-sky text-navy border-line" role="status">Password-mu bersifat sementara. Ganti dengan password baru sebelum melanjutkan.</div><?php endif; ?>
  <form method="post" class="panel grid gap-4" novalidate>
    <?= csrf_field() ?><input type="hidden" name="aksi" value="password">
    <h2 class="text-xl font-bold">Ganti password</h2>
    <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Password saat ini</span><input class="<?= e(input_class()) ?>" name="lama" type="password" autocomplete="current-password" required></label>
    <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Password baru</span><input class="<?= e(input_class()) ?>" name="baru" type="password" autocomplete="new-password" required><span class="text-xs text-muted">Minimal 6 karakter, berbeda dari yang lama.</span></label>
    <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Ulangi password baru</span><input class="<?= e(input_class()) ?>" name="ulang" type="password" autocomplete="new-password" required></label>
    <button class="btn btn-primary w-fit" type="submit">Simpan password</button>
  </form>
  <?php if (empty($user['wajibGantiPw'])): ?><a class="text-brand font-semibold" href="<?= e(url($user['role'])) ?>">← Ke dashboard</a><?php endif; ?>
</section>
<?php require __DIR__ . '/../includes/footer.php'; ?>
