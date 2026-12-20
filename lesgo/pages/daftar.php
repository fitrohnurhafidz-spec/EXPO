<?php
declare(strict_types=1);

$peran = ($_POST['peran'] ?? $_GET['peran'] ?? 'siswa') === 'guru' ? 'guru' : 'siswa';
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    if ($peran === 'siswa') {
        $data = ['nama' => $_POST['nama'] ?? '', 'email' => $_POST['email'] ?? '', 'pw' => $_POST['pw'] ?? '', 'jenjang' => $_POST['jenjang'] ?? ''];
        $action = 'auth.registerStudent';
        $redirect = '/siswa';
    } else {
        $data = [
            'nama' => $_POST['nama'] ?? '',
            'email' => $_POST['email'] ?? '',
            'pw' => $_POST['pw'] ?? '',
            'sekolah' => $_POST['sekolah'] ?? '',
            'hp' => $_POST['hp'] ?? '',
            'keterangan' => $_POST['keterangan'] ?? '',
            'kelasAwal' => [
                'nama' => $_POST['kelasAwal']['nama'] ?? '',
                'jenjang' => $_POST['kelasAwal']['jenjang'] ?? '',
                'indikator' => $_POST['kelasAwal']['indikator'] ?? [],
                'kode' => $_POST['kelasAwal']['kode'] ?? '',
                'pw' => $_POST['kelasAwal']['pw'] ?? '',
            ],
        ];
        $action = 'auth.registerTeacher';
        $redirect = '/guru';
    }
    try {
        with_api_method('POST', static fn(): mixed => api_dispatch($action, $data));
        flash_set('success', $peran === 'siswa' ? 'Pendaftaran berhasil.' : 'Pendaftaran berhasil. Akunmu sedang menunggu verifikasi admin.');
        redirect_to($redirect, 303);
    } catch (LesGoApiError $error) {
        flash_set('error', $error->getMessage());
        redirect_to('/daftar?peran=' . $peran, 303);
    } catch (PDOException $error) {
        error_log('LesGo database error: ' . $error->getMessage());
        flash_set('error', 'Terjadi kesalahan saat mengakses database.');
        redirect_to('/daftar?peran=' . $peran, 303);
    }
}

$judulHalaman = 'Daftar akun';
require __DIR__ . '/../includes/header.php';
$jenjang = ['sd' => 'SD', 'smp' => 'SMP', 'sma' => 'SMA'];
$elemen = ['BK' => 'Berpikir Komputasional', 'LE' => 'Literasi dan Etika KA', 'PP' => 'Pemanfaatan dan Pengembangan KA'];
?>
<section class="wrap py-12 grid place-items-center">
  <form method="post" class="panel w-full max-w-xl grid gap-4" novalidate>
    <h1 class="text-3xl font-extrabold">Daftar akun</h1>
    <?= csrf_field() ?>
    <input type="hidden" name="peran" value="<?= e($peran) ?>">
    <div class="flex rounded-lg border border-line overflow-hidden w-fit" role="group" aria-label="Peran">
      <a class="px-5 py-2 font-semibold <?= $peran === 'siswa' ? 'bg-brand text-white' : 'bg-white text-brand' ?>" href="<?= e(url('daftar?peran=siswa')) ?>" aria-pressed="<?= $peran === 'siswa' ? 'true' : 'false' ?>">Siswa</a>
      <a class="px-5 py-2 font-semibold <?= $peran === 'guru' ? 'bg-brand text-white' : 'bg-white text-brand' ?>" href="<?= e(url('daftar?peran=guru')) ?>" aria-pressed="<?= $peran === 'guru' ? 'true' : 'false' ?>">Guru</a>
    </div>
    <?php if ($peran === 'siswa'): ?>
      <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Nama lengkap</span><input class="<?= e(input_class()) ?>" name="nama" required></label>
      <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Email</span><input class="<?= e(input_class()) ?>" name="email" type="email" required></label>
      <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Password</span><input class="<?= e(input_class()) ?>" name="pw" type="password" autocomplete="new-password" required><span class="text-xs text-muted">Minimal 6 karakter.</span></label>
      <fieldset class="grid gap-2">
        <legend class="text-sm font-semibold text-navy">Jenjang (pilih satu)</legend>
        <select class="<?= e(input_class()) ?>" name="jenjang" required>
          <option value="">Pilih jenjang…</option>
          <?php foreach ($jenjang as $kode => $nama): ?><option value="<?= e($kode) ?>"><?= e($nama) ?></option><?php endforeach; ?>
        </select>
        <span class="text-xs text-muted">Kamu bisa menggantinya nanti di dashboard siswa.</span>
      </fieldset>
    <?php else: ?>
      <div class="border rounded-lg px-3.5 py-2.5 text-sm bg-sky text-navy border-line" role="status">Akun guru perlu disetujui admin setelah verifikasi data. Isi data dengan benar agar proses cepat.</div>
      <div class="grid sm:grid-cols-2 gap-4">
        <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Nama lengkap</span><input class="<?= e(input_class()) ?>" name="nama" required></label>
        <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Nama sekolah</span><input class="<?= e(input_class()) ?>" name="sekolah" required></label>
        <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Nomor HP / WhatsApp</span><input class="<?= e(input_class()) ?>" name="hp" type="tel" required></label>
        <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Email (sebaiknya email sekolah)</span><input class="<?= e(input_class()) ?>" name="email" type="email" required></label>
        <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Password</span><input class="<?= e(input_class()) ?>" name="pw" type="password" autocomplete="new-password" required><span class="text-xs text-muted">Minimal 6 karakter.</span></label>
      </div>
      <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Keterangan tambahan (opsional)</span><textarea class="<?= e(input_class()) ?>" name="keterangan" rows="3"></textarea><span class="text-xs text-muted">Mis. mata pelajaran yang diampu atau tautan profil sekolah.</span></label>
      <fieldset class="border border-line rounded-xl p-4 grid gap-3">
        <legend class="text-sm font-semibold text-navy px-1">Siapkan kelas pertama (opsional)</legend>
        <p class="text-xs text-muted -mt-1">Kelas dibuat otomatis begitu akunmu disetujui. Kamu juga bisa membuatnya nanti dari dashboard.</p>
        <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Jenjang kelas</span>
          <select class="<?= e(input_class()) ?>" name="kelasAwal[jenjang]">
            <option value="">Pilih jenjang…</option><option value="sd">SD (soal berupa blok)</option><option value="smp">SMP (soal berupa program)</option><option value="sma">SMA (soal berupa program)</option>
          </select>
        </label>
        <fieldset class="grid gap-2"><legend class="text-sm font-semibold text-navy">Indikator kurikulum kelas (boleh lebih dari satu)</legend>
          <?php foreach ($elemen as $kode => $nama): ?><label class="flex items-center gap-2 text-sm"><input type="checkbox" name="kelasAwal[indikator][]" value="<?= e($kode) ?>"> <?= e($nama) ?></label><?php endforeach; ?>
        </fieldset>
        <div class="grid sm:grid-cols-3 gap-3">
          <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Nama kelas</span><input class="<?= e(input_class()) ?>" name="kelasAwal[nama]"></label>
          <label class="block"><span class="block text-sm font-semibold text-navy mb-1">ID kelas</span><input class="<?= e(input_class()) ?>" name="kelasAwal[kode]" placeholder="mis. INF7A"></label>
          <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Password kelas</span><input class="<?= e(input_class()) ?>" type="password" name="kelasAwal[pw]" autocomplete="new-password"></label>
        </div>
      </fieldset>
    <?php endif; ?>
    <button class="btn btn-primary" type="submit">Daftar</button>
    <p class="text-sm text-muted">Sudah punya akun? <a class="text-brand font-semibold" href="<?= e(url('masuk')) ?>">Masuk</a></p>
  </form>
</section>
<?php require __DIR__ . '/../includes/footer.php'; ?>
