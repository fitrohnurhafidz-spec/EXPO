<?php
declare(strict_types=1);

$tab = $_GET['tab'] ?? 'ringkasan';
$tabs = ['ringkasan' => 'Ringkasan', 'verifikasi' => 'Verifikasi guru', 'pengguna' => 'Pengguna', 'kelas' => 'Kelas', 'naik' => 'Naik jenjang', 'konten' => 'Konten modul', 'audit' => 'Log audit'];
if (!isset($tabs[$tab])) {
    $tab = 'ringkasan';
}
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    $formAction = $_POST['aksi'] ?? '';
    $formTab = $_POST['tab'] ?? $tab;
    if (!isset($tabs[$formTab])) {
        $formTab = 'ringkasan';
    }
    $target = '/admin?tab=' . rawurlencode($formTab);
    if (in_array($formAction, ['status-pengguna', 'reset-password-pengguna', 'hapus-pengguna', 'naikkan-siswa'], true)) {
        $target .= '&q=' . rawurlencode((string)($_POST['q'] ?? '')) . '&kelola=' . (int)($_POST['id'] ?? 0);
    }
    $action = '';
    $apiMethod = '';
    $data = [];
    switch ($formAction) {
        case 'review-guru':
            $action = 'admin.reviewTeacher'; $apiMethod = 'POST';
            $data = ['id' => (int)($_POST['id'] ?? 0), 'aksi' => $_POST['aksi_review'] ?? '', 'cek' => $_POST['cek'] ?? [], 'alasan' => $_POST['alasan'] ?? ''];
            break;
        case 'tambah-admin':
            $action = 'admin.createAdmin'; $apiMethod = 'POST';
            $data = ['nama' => $_POST['nama'] ?? '', 'email' => $_POST['email'] ?? '', 'pw' => $_POST['pw'] ?? ''];
            break;
        case 'status-pengguna':
            $action = 'admin.userStatus'; $apiMethod = 'PATCH';
            $data = ['id' => (int)($_POST['id'] ?? 0), 'aktif' => ($_POST['aktif'] ?? '') === '1', 'alasan' => $_POST['alasan'] ?? ''];
            break;
        case 'reset-password-pengguna':
            $action = 'admin.resetPassword'; $apiMethod = 'POST';
            $data = ['id' => (int)($_POST['id'] ?? 0), 'pwBaru' => $_POST['pwBaru'] ?? ''];
            break;
        case 'hapus-pengguna':
            $action = 'admin.deleteUser'; $apiMethod = 'DELETE'; $data = ['id' => (int)($_POST['id'] ?? 0)]; break;
        case 'naikkan-siswa':
            $action = 'admin.promoteStudent'; $apiMethod = 'POST'; $data = ['id' => (int)($_POST['id'] ?? 0)]; break;
        case 'tolak-rekomendasi':
            $action = 'admin.rejectPromotion'; $apiMethod = 'POST'; $data = ['id' => (int)($_POST['id'] ?? 0)]; break;
        case 'setel-trial':
            $action = 'admin.setTrialModule'; $apiMethod = 'POST'; $data = ['id' => $_POST['modulId'] ?? ''];
            $target .= '&modul=' . rawurlencode((string)($_POST['modulId'] ?? '')); break;
        case 'hapus-kelas-admin':
            $action = 'admin.deleteClass'; $apiMethod = 'DELETE'; $data = ['id' => (int)($_POST['id'] ?? 0)]; break;
        case 'simpan-konten':
            $action = 'admin.updateModuleContent'; $apiMethod = 'PATCH';
            $data = [
                'modulId' => $_POST['modulId'] ?? '',
                'judul' => $_POST['judul'] ?? '',
                'ringkasan' => $_POST['ringkasan'] ?? '',
                'durasi' => $_POST['durasi'] ?? '',
                'level' => $_POST['level'] ?? '',
                'indikator' => $_POST['indikator'] ?? [],
            ];
            break;
        case 'reset-konten':
            $action = 'admin.resetModuleContent'; $apiMethod = 'DELETE';
            $data = ['id' => $_POST['modulId'] ?? ''];
            $target .= '&modul=' . rawurlencode((string)($_POST['modulId'] ?? ''));
            break;
        default:
            http_response_code(400);
            exit;
    }
    try {
        with_api_method($apiMethod, static fn(): mixed => api_dispatch($action, $data));
        $success = [
            'review-guru' => 'Keputusan verifikasi guru disimpan.',
            'tambah-admin' => 'Admin ditambahkan. Ia wajib mengganti password sementara saat masuk.',
            'status-pengguna' => $data['aktif'] ? 'Akun diaktifkan kembali.' : 'Akun dinonaktifkan.',
            'reset-password-pengguna' => 'Password sementara ditetapkan. Sampaikan ke pengguna; ia wajib menggantinya saat masuk.',
            'hapus-pengguna' => 'Akun berhasil dihapus.',
            'hapus-kelas-admin' => 'Kelas berhasil dihapus dari akun guru dan siswa.',
            'naikkan-siswa' => 'Siswa naik jenjang. Kelas lamanya jadi arsip miliknya.',
            'tolak-rekomendasi' => 'Rekomendasi ditolak.',
            'setel-trial' => 'Modul trial untuk tamu diganti.',
            'simpan-konten' => 'Konten modul disimpan dan langsung tampil di beranda dan halaman modul.',
            'reset-konten' => 'Konten modul dikembalikan ke bawaan.',
        ][$formAction];
        flash_set('success', $success);
    } catch (LesGoApiError $error) {
        flash_set('error', $error->getMessage());
    } catch (PDOException $error) {
        error_log('LesGo database error: ' . $error->getMessage());
        flash_set('error', 'Terjadi kesalahan saat mengakses database.');
    }
    redirect_to($target, 303);
}

$judulHalaman = 'Panel admin';
$namaJenjang = ['sd' => 'SD', 'smp' => 'SMP', 'sma' => 'SMA'];
$namaElemen = ['BK' => 'Berpikir Komputasional', 'LE' => 'Literasi dan Etika KA', 'PP' => 'Pemanfaatan dan Pengembangan KA'];
$namaPeran = ['siswa' => 'Siswa', 'guru' => 'Guru', 'admin' => 'Admin'];
$statusNama = ['menunggu' => 'Menunggu', 'perbaikan' => 'Perlu perbaikan', 'disetujui' => 'Disetujui', 'ditolak' => 'Ditolak'];
$statusTone = ['menunggu' => 'yellow', 'perbaikan' => 'yellow', 'disetujui' => 'green', 'ditolak' => 'red'];
require __DIR__ . '/../includes/header.php';
?>
<section class="wrap py-10">
  <h1 class="text-3xl font-extrabold">Panel admin</h1>
  <p class="text-muted mb-5">Kelola verifikasi guru, akun, kelas, dan konten LesGo.</p>
  <nav class="tabbar flex flex-wrap gap-1 border-b border-line mb-5" aria-label="Bagian halaman">
    <?php foreach ($tabs as $key => $label): ?><a class="px-4 py-2 font-semibold text-sm border-b-2 -mb-px no-underline <?= $tab === $key ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-navy' ?>" href="<?= e(url('/admin?tab=' . $key)) ?>"><?= e($label) ?></a><?php endforeach; ?>
  </nav>

  <?php if ($tab === 'ringkasan'): ?>
    <?php $summary = api_dispatch('admin.summary', []); ?>
    <div class="grid gap-5">
      <?php if ($summary['guruMenunggu'] > 0): ?><div class="panel bg-amber-50 border-amber-200 flex flex-wrap items-center justify-between gap-3"><p class="font-semibold"><?= e($summary['guruMenunggu']) ?> akun guru menunggu verifikasi.</p><a class="btn btn-primary btn-sm" href="<?= e(url('/admin?tab=verifikasi')) ?>">Buka antrean verifikasi</a></div><?php endif; ?>
      <dl class="grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(200px,1fr))]"><?php foreach (['Guru menunggu verifikasi' => 'guruMenunggu', 'Guru disetujui' => 'guruDisetujui', 'Menunggu perbaikan data' => 'guruPerbaikan', 'Guru ditolak' => 'guruDitolak', 'Siswa' => 'siswa', 'Admin' => 'admin', 'Akun nonaktif' => 'nonaktif', 'Kelas' => 'kelas', 'Soal sandbox' => 'tugas', 'Jawaban terkumpul' => 'kumpul'] as $label => $key): ?><div class="panel"><dd class="text-3xl font-extrabold text-navy m-0"><?= e($summary[$key]) ?></dd><dt class="text-sm text-muted"><?= e($label) ?></dt></div><?php endforeach; ?></dl>
    </div>
  <?php elseif ($tab === 'verifikasi'): ?>
    <?php $teachers = api_dispatch('admin.teachers', []); $status = $_GET['status'] ?? 'menunggu'; if (!in_array($status, ['menunggu', 'perbaikan', 'disetujui', 'ditolak'], true)) $status = 'menunggu'; ?>
    <nav class="tabbar flex flex-wrap gap-1 border-b border-line mb-5" aria-label="Status verifikasi"><?php foreach ($statusNama as $key => $label): ?><a class="px-4 py-2 font-semibold text-sm border-b-2 -mb-px no-underline <?= $status === $key ? 'border-brand text-brand' : 'border-transparent text-muted' ?>" href="<?= e(url('/admin?tab=verifikasi&status=' . $key)) ?>"><?= e($label) ?><?= $key === 'menunggu' ? ' ' . count(array_filter($teachers, static fn(array $teacher): bool => $teacher['status'] === 'menunggu')) : '' ?></a><?php endforeach; ?></nav>
    <?php $filtered = array_values(array_filter($teachers, static fn(array $teacher): bool => $teacher['status'] === $status)); ?>
    <?php if (!$filtered): ?><p class="text-muted">Tidak ada akun pada kategori ini.</p><?php else: ?>
      <div class="grid gap-4"><?php foreach ($filtered as $teacher): $info = $teacher['verifikasi'] ?? []; ?>
        <article class="panel grid gap-3">
          <div class="flex flex-wrap justify-between gap-2"><div><h2 class="text-xl font-bold"><?= e($teacher['nama']) ?></h2><p class="text-sm text-muted"><?= e($teacher['email']) ?> · daftar <?= e($teacher['dibuat']) ?></p></div><?= badge_html($statusTone[$teacher['status']] ?? 'blue', $statusNama[$teacher['status']] ?? $teacher['status']) ?></div>
          <dl class="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm"><div><dt class="inline font-semibold">Sekolah: </dt><dd class="inline"><?= e($info['sekolah'] ?? '') ?></dd></div><div><dt class="inline font-semibold">HP: </dt><dd class="inline"><?= e($info['hp'] ?? '') ?></dd></div><?php if (!empty($info['keterangan'])): ?><div class="sm:col-span-2"><dt class="inline font-semibold">Keterangan: </dt><dd class="inline"><?= e($info['keterangan']) ?></dd></div><?php endif; ?><?php if (!empty($teacher['kelasAwal'])): ?><div class="sm:col-span-2"><dt class="inline font-semibold">Kelas disiapkan: </dt><dd class="inline"><?= e($teacher['kelasAwal']['nama'] ?? '') ?> (<?= e($namaJenjang[$teacher['kelasAwal']['jenjang'] ?? ''] ?? '-') ?>, ID kelas <?= e($teacher['kelasAwal']['kode'] ?? '') ?>) · <?= e(implode(', ', array_map(static fn(string $code): string => $namaElemen[$code] ?? $code, $teacher['kelasAwal']['indikator'] ?? []))) ?></dd></div><?php endif; ?></dl>
          <?php if ($teacher['status'] === 'menunggu'): ?>
            <form method="post" class="grid gap-3"><fieldset class="grid gap-2 border border-line rounded-xl p-3"><legend class="text-sm font-semibold text-navy px-1">Checklist verifikasi (semua wajib untuk menyetujui)</legend><?php foreach (['identitas' => 'Identitas guru (nama dan email) sesuai', 'sekolah' => 'Sekolah benar-benar ada dan guru terdaftar di sana', 'kontak' => 'Kontak (email dan HP) bisa dihubungi'] as $key => $label): ?><label class="flex items-center gap-2 text-sm"><input type="checkbox" class="w-4 h-4 accent-[#1f5fe0]" name="cek[<?= e($key) ?>]" value="1"> <?= e($label) ?></label><?php endforeach; ?></fieldset><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Catatan (wajib untuk meminta perbaikan atau menolak)</span><textarea class="<?= e(input_class()) ?>" name="alasan" rows="2"></textarea></label><?= csrf_field() ?><input type="hidden" name="tab" value="verifikasi"><input type="hidden" name="id" value="<?= e($teacher['id']) ?>"><input type="hidden" name="aksi" value="review-guru"><div class="flex flex-wrap gap-2"><?php foreach (['setuju' => 'Setujui', 'perbaikan' => 'Minta perbaikan', 'tolak' => 'Tolak'] as $action => $label): ?><button class="btn <?= $action === 'setuju' ? 'btn-primary' : 'btn-ghost' ?>" type="submit" name="aksi_review" value="<?= e($action) ?>"><?= e($label) ?></button><?php endforeach; ?></div></form>
          <?php elseif ($teacher['status'] === 'perbaikan'): ?><p class="text-sm"><strong>Catatan perbaikan:</strong> <?= e($teacher['alasan'] ?? '') ?> — menunggu guru mengajukan ulang.</p>
          <?php elseif ($teacher['status'] === 'ditolak'): ?><p class="text-sm"><strong>Alasan:</strong> <?= e($teacher['alasan'] ?? '') ?></p><form method="post"><?= csrf_field() ?><input type="hidden" name="aksi" value="review-guru"><input type="hidden" name="aksi_review" value="buka"><input type="hidden" name="tab" value="verifikasi"><input type="hidden" name="id" value="<?= e($teacher['id']) ?>"><button class="btn btn-ghost w-fit" type="submit">Buka kembali pengajuan</button></form><?php endif; ?>
        </article>
      <?php endforeach; ?></div>
    <?php endif; ?>
  <?php elseif ($tab === 'pengguna'): ?>
    <?php
    $users = api_dispatch('admin.users', []);
    $query = trim((string)($_GET['q'] ?? ''));
    $roleFilter = $_GET['peran'] ?? '';
    $users = array_values(array_filter($users, static fn(array $user): bool =>
        ($roleFilter === '' || $user['role'] === $roleFilter)
        && str_contains(mb_strtolower($user['nama'] . ' ' . $user['email'] . ' ' . ($user['kodeSiswa'] ?? '')), mb_strtolower($query))
    ));
    $selectedId = (int)($_GET['kelola'] ?? 0);
    $selected = null;
    foreach ($users as $user) if ($user['id'] === $selectedId) { $selected = $user; break; }
    $me = current_user();
    ?>
    <div class="grid gap-5">
      <?php if (empty($_GET['tambah'])): ?><a class="btn btn-primary w-fit" href="<?= e(url('/admin?tab=pengguna&tambah=1')) ?>">Tambah admin</a>
      <?php else: ?><form method="post" class="panel grid gap-3" novalidate><h2 class="text-xl font-bold">Tambah admin</h2><?= csrf_field() ?><input type="hidden" name="tab" value="pengguna"><input type="hidden" name="aksi" value="tambah-admin"><div class="grid sm:grid-cols-3 gap-3"><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Nama</span><input class="<?= e(input_class()) ?>" name="nama" required></label><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Email</span><input class="<?= e(input_class()) ?>" name="email" type="email" required></label><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Password sementara</span><input class="<?= e(input_class()) ?>" name="pw" autocomplete="off" required></label></div><div class="flex gap-2"><button class="btn btn-primary" type="submit">Simpan admin</button><a class="btn btn-text" href="<?= e(url('/admin?tab=pengguna')) ?>">Tutup</a></div></form><?php endif; ?>
      <form method="get" class="flex flex-wrap gap-3 items-end"><input type="hidden" name="tab" value="pengguna"><label class="block flex-1 min-w-[220px]"><span class="block text-sm font-semibold text-navy mb-1">Cari nama, email, atau kode siswa</span><input class="<?= e(input_class()) ?>" name="q" value="<?= e($query) ?>"></label><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Peran</span><select class="<?= e(input_class()) ?>" name="peran"><option value="">Semua</option><?php foreach ($namaPeran as $key => $name): ?><option value="<?= e($key) ?>" <?= $roleFilter === $key ? 'selected' : '' ?>><?= e($name) ?></option><?php endforeach; ?></select></label><button class="btn btn-ghost" type="submit">Cari</button></form>
      <div class="grid lg:grid-cols-[1.4fr_1fr] gap-5 items-start"><div class="overflow-x-auto"><table class="w-full text-sm border border-line rounded-xl overflow-hidden"><caption class="sr-only">Daftar pengguna</caption><thead class="bg-sky text-left"><tr><th class="p-3">Pengguna</th><th class="p-3">Peran</th><th class="p-3">Status</th><th class="p-3"><span class="sr-only">Aksi</span></th></tr></thead><tbody>
        <?php if (!$users): ?><tr><td class="p-3 text-muted" colspan="4">Tidak ada pengguna yang cocok.</td></tr><?php endif; ?>
        <?php foreach ($users as $user): ?><tr class="border-t border-line"><td class="p-3 font-semibold"><?= e($user['nama']) ?><?= $user['id'] === ($me['id'] ?? 0) ? ' (kamu)' : '' ?><div class="text-xs text-muted font-normal"><?= e($user['email']) ?></div></td><td class="p-3"><?= e($namaPeran[$user['role']] ?? $user['role']) ?></td><td class="p-3"><?= badge_html($user['nonaktif'] ? 'red' : ($user['role'] === 'guru' && $user['status'] !== 'disetujui' ? 'yellow' : 'green'), $user['nonaktif'] ? 'Nonaktif' : ($user['role'] === 'guru' && $user['status'] !== 'disetujui' ? $user['status'] : 'Aktif')) ?></td><td class="p-3 text-right"><a class="btn btn-ghost btn-sm" aria-label="<?= e('Kelola ' . $user['nama']) ?>" href="<?= e(url('/admin?tab=pengguna&q=' . rawurlencode($query) . '&kelola=' . (int)$user['id'])) ?>">Kelola</a></td></tr><?php endforeach; ?>
      </tbody></table></div>
      <?php if ($selected): $self = $selected['id'] === ($me['id'] ?? 0); ?>
        <aside class="panel grid gap-4" aria-label="<?= e('Kelola akun ' . $selected['nama']) ?>"><div><h2 class="text-lg font-bold"><?= e($selected['nama']) ?></h2><p class="text-sm text-muted"><?= e($namaPeran[$selected['role']] ?? $selected['role']) ?> · <?= e($selected['dibuat']) ?><?= !empty($selected['kodeSiswa']) ? ' · ' . e($selected['kodeSiswa']) : '' ?><?= $selected['role'] !== 'admin' ? ' · ' . e($selected['jmlKelas']) . ' kelas' : '' ?></p></div>
          <?php if ($selected['nonaktif']): ?><p class="border rounded-lg px-3.5 py-2.5 text-sm bg-sky text-navy border-line">Dinonaktifkan<?= !empty($selected['alasanNonaktif']) ? ': ' . e($selected['alasanNonaktif']) : '' ?>.</p><?php endif; ?>
          <?php if ($self): ?><p class="text-sm text-muted">Ini akunmu. Ganti password lewat menu Akun. Kamu tidak bisa menonaktifkan atau menghapus akun sendiri.</p>
          <?php else: ?>
            <?php if ($selected['nonaktif']): ?><form method="post"><?= csrf_field() ?><input type="hidden" name="aksi" value="status-pengguna"><input type="hidden" name="tab" value="pengguna"><input type="hidden" name="q" value="<?= e($query) ?>"><input type="hidden" name="id" value="<?= e($selected['id']) ?>"><input type="hidden" name="aktif" value="1"><button class="btn btn-primary w-fit" type="submit">Aktifkan kembali</button></form>
            <?php else: ?><form method="post" class="grid gap-2" novalidate><?= csrf_field() ?><input type="hidden" name="aksi" value="status-pengguna"><input type="hidden" name="tab" value="pengguna"><input type="hidden" name="q" value="<?= e($query) ?>"><input type="hidden" name="id" value="<?= e($selected['id']) ?>"><input type="hidden" name="aktif" value="0"><label class="block"><span class="block text-sm font-semibold text-navy mb-1"><?= $selected['role'] === 'guru' ? 'Cabut akses / nonaktifkan: alasan' : 'Nonaktifkan akun: alasan' ?></span><input class="<?= e(input_class()) ?>" name="alasan"></label><button class="btn btn-ghost w-fit" type="submit">Nonaktifkan</button></form><?php endif; ?>
            <?php if ($selected['role'] === 'siswa' && ($selected['jenjang'] ?? '') !== 'sma'): ?><form method="post" onsubmit="return confirm('Naikkan siswa ini satu jenjang? Semua kelas lamanya jadi arsip.')"><?= csrf_field() ?><input type="hidden" name="aksi" value="naikkan-siswa"><input type="hidden" name="tab" value="pengguna"><input type="hidden" name="q" value="<?= e($query) ?>"><input type="hidden" name="id" value="<?= e($selected['id']) ?>"><button class="btn btn-ghost w-fit" type="submit">Naikkan jenjang (sekarang <?= e(strtoupper((string)($selected['jenjang'] ?? '-'))) ?>)</button></form><?php endif; ?>
            <form method="post" class="grid gap-2" novalidate><?= csrf_field() ?><input type="hidden" name="aksi" value="reset-password-pengguna"><input type="hidden" name="tab" value="pengguna"><input type="hidden" name="q" value="<?= e($query) ?>"><input type="hidden" name="id" value="<?= e($selected['id']) ?>"><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Reset password: password sementara</span><input class="<?= e(input_class()) ?>" name="pwBaru" autocomplete="off"><span class="text-xs text-muted">Pengguna wajib menggantinya saat masuk pertama kali.</span></label><button class="btn btn-ghost w-fit" type="submit">Reset password</button></form>
            <form method="post" onsubmit="return confirm('Hapus akun ini? Tindakan ini tidak bisa dibatalkan.')"><?= csrf_field() ?><input type="hidden" name="aksi" value="hapus-pengguna"><input type="hidden" name="tab" value="pengguna"><input type="hidden" name="q" value="<?= e($query) ?>"><input type="hidden" name="id" value="<?= e($selected['id']) ?>"><button class="btn bg-red-600 text-white hover:bg-red-700 w-fit" type="submit">Hapus akun</button></form>
          <?php endif; ?>
        </aside>
      <?php endif; ?></div>
    </div>
  <?php elseif ($tab === 'kelas'): ?>
    <?php
    $lihatArsip = ($_GET['arsip'] ?? '') === '1';
    $classes = array_values(array_filter(api_dispatch('admin.classes', []), static fn(array $class): bool => !$lihatArsip || !empty($class['arsip'])));
    ?>
    <nav class="flex gap-2 mb-4" aria-label="Filter kelas"><a class="btn btn-sm no-underline <?= !$lihatArsip ? 'btn-primary' : 'btn-ghost' ?>" href="<?= e(url('/admin?tab=kelas')) ?>">Semua kelas</a><a class="btn btn-sm no-underline <?= $lihatArsip ? 'btn-primary' : 'btn-ghost' ?>" href="<?= e(url('/admin?tab=kelas&arsip=1')) ?>">Kelas arsip</a></nav>
    <?php if (!$classes): ?><p class="text-muted"><?= $lihatArsip ? 'Belum ada kelas arsip.' : 'Belum ada kelas.' ?></p><?php else: ?>
      <div class="overflow-x-auto"><table class="w-full text-sm border border-line rounded-xl overflow-hidden"><caption class="sr-only">Daftar semua kelas</caption><thead class="bg-sky text-left"><tr><?php foreach (['Kelas', 'Guru', 'Jenjang', 'Indikator', 'Siswa', ''] as $heading): ?><th class="p-3"><?= e($heading) ?></th><?php endforeach; ?></tr></thead><tbody>
        <?php foreach ($classes as $class): ?><tr class="border-t border-line align-top"><td class="p-3 font-semibold"><?= e($class['nama']) ?><?= !empty($class['arsip']) ? ' ' . badge_html('yellow', 'Arsip') : '' ?><div class="text-xs text-muted font-normal">ID kelas <?= e($class['kode']) ?> · <?= e($class['dibuat']) ?></div></td><td class="p-3"><?= e($class['guru']) ?></td><td class="p-3"><?= badge_html('blue', $namaJenjang[$class['jenjang']] ?? $class['jenjang']) ?></td><td class="p-3 text-xs"><?= e(implode(', ', array_map(static fn(string $code): string => $namaElemen[$code] ?? $code, $class['indikator'] ?? []))) ?></td><td class="p-3"><?= e($class['aktif']) ?> aktif<?= !empty($class['menunggu']) ? ', ' . e($class['menunggu']) . ' menunggu' : '' ?><div class="text-xs text-muted"><?= e($class['tugas']) ?> soal</div></td><td class="p-3 text-right"><form method="post" onsubmit="return confirm('Hapus kelas ini? Semua siswa keluar otomatis dan soal serta nilai ikut terhapus.')"><?= csrf_field() ?><input type="hidden" name="aksi" value="hapus-kelas-admin"><input type="hidden" name="tab" value="kelas"><input type="hidden" name="id" value="<?= e($class['id']) ?>"><button class="btn btn-text btn-sm text-red-700" aria-label="<?= e('Hapus kelas ' . $class['nama']) ?>" type="submit">Hapus</button></form></td></tr><?php endforeach; ?>
      </tbody></table></div>
    <?php endif; ?>
  <?php elseif ($tab === 'naik'): ?>
    <?php $rekom = api_dispatch('admin.promotions', []); ?>
    <p class="text-muted mb-4">Guru bisa merekomendasikan siswa naik jenjang. Admin yang menyetujui atau menolak. Admin juga bisa menaikkan langsung dari tab Pengguna.</p>
    <?php if (!$rekom): ?><p class="text-muted">Tidak ada rekomendasi yang menunggu.</p><?php else: ?>
      <div class="grid gap-3"><?php foreach ($rekom as $r): ?><article class="panel flex flex-wrap items-center justify-between gap-3"><div><h2 class="font-bold"><?= e($r['siswa']) ?> <?= badge_html('blue', strtoupper((string)$r['jenjang']) . ' → ' . strtoupper((string)$r['tujuan'])) ?></h2><p class="text-sm text-muted">Direkomendasikan <?= e($r['guru']) ?> · <?= e($r['waktu']) ?></p><?php if ($r['catatan'] !== ''): ?><p class="text-sm"><?= e($r['catatan']) ?></p><?php endif; ?></div>
        <div class="flex gap-2"><form method="post" onsubmit="return confirm('Naikkan siswa ini? Semua kelas lamanya jadi arsip.')"><?= csrf_field() ?><input type="hidden" name="tab" value="naik"><input type="hidden" name="aksi" value="naikkan-siswa"><input type="hidden" name="id" value="<?= e($r['siswaId']) ?>"><button class="btn btn-primary btn-sm" type="submit">Setujui</button></form><form method="post"><?= csrf_field() ?><input type="hidden" name="tab" value="naik"><input type="hidden" name="aksi" value="tolak-rekomendasi"><input type="hidden" name="id" value="<?= e($r['id']) ?>"><button class="btn btn-ghost btn-sm" type="submit">Tolak</button></form></div></article><?php endforeach; ?></div>
    <?php endif; ?>
  <?php elseif ($tab === 'konten'): ?>
    <?php
    $modules = api_dispatch('modules.list', []);
    $moduleId = (string)($_GET['modul'] ?? ($modules[0]['id'] ?? ''));
    $module = null;
    foreach ($modules as $item) if ($item['id'] === $moduleId) { $module = $item; break; }
    $phases = ['Fase C', 'Fase D', 'Fase E', 'Fase F'];
    ?>
    <div class="grid gap-4">
      <div class="border rounded-lg px-3.5 py-2.5 text-sm bg-sky text-navy border-line">Admin dapat mengubah judul, ringkasan, durasi, level, dan pemetaan indikator tiap modul. Isi materi dan kode contoh tetap di kode program.</div>
      <form method="get" class="max-w-md"><input type="hidden" name="tab" value="konten"><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Modul</span><select class="<?= e(input_class()) ?>" name="modul" onchange="this.form.submit()"><?php foreach ($modules as $item): ?><option value="<?= e($item['id']) ?>" <?= $item['id'] === $moduleId ? 'selected' : '' ?>><?= e($namaJenjang[$item['jenjang']] ?? $item['jenjang']) ?> — <?= e($item['judul']) ?></option><?php endforeach; ?></select></label></form>
      <?php if ($module): ?>
        <div class="panel flex flex-wrap items-center justify-between gap-3"><p class="m-0 text-sm"><?= !empty($module['trial']) ? badge_html('green', 'Modul trial') . ' Tamu (belum login) hanya bisa membuka modul ini di jenjang ' . e(strtoupper($module['jenjang'])) . '.' : 'Tamu hanya bisa membuka 1 modul trial per jenjang. Modul ini belum jadi trial.' ?></p><?php if (empty($module['trial'])): ?><form method="post"><?= csrf_field() ?><input type="hidden" name="tab" value="konten"><input type="hidden" name="aksi" value="setel-trial"><input type="hidden" name="modulId" value="<?= e($module['id']) ?>"><button class="btn btn-ghost btn-sm" type="submit">Jadikan trial <?= e(strtoupper($module['jenjang'])) ?></button></form><?php endif; ?></div>
        <form method="post" class="panel grid gap-4" novalidate>
          <?= csrf_field() ?><input type="hidden" name="tab" value="konten"><input type="hidden" name="aksi" value="simpan-konten"><input type="hidden" name="modulId" value="<?= e($module['id']) ?>">
          <div class="grid sm:grid-cols-[1fr_160px_160px] gap-4"><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Judul modul</span><input class="<?= e(input_class()) ?>" name="judul" value="<?= e($module['judul']) ?>" required></label><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Durasi</span><input class="<?= e(input_class()) ?>" name="durasi" value="<?= e($module['durasi']) ?>"></label><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Level</span><select class="<?= e(input_class()) ?>" name="level"><?php foreach (['Pemula', 'Dasar', 'Menengah'] as $level): ?><option <?= $module['level'] === $level ? 'selected' : '' ?>><?= e($level) ?></option><?php endforeach; ?></select></label></div>
          <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Ringkasan</span><textarea class="<?= e(input_class()) ?>" name="ringkasan" rows="2" required><?= e($module['ringkasan']) ?></textarea></label>
          <fieldset class="grid gap-3"><legend class="text-sm font-semibold text-navy mb-1">Pemetaan indikator kurikulum</legend>
            <?php foreach ($module['indikator'] as $index => $indicator): ?><div class="border border-line rounded-xl p-3 grid gap-3 bg-mist"><div class="grid sm:grid-cols-[1fr_140px] gap-3 items-end"><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Elemen <?= e($index + 1) ?></span><select class="<?= e(input_class()) ?>" name="indikator[<?= e($index) ?>][elemen]"><?php foreach (array_values($namaElemen) as $element): ?><option <?= $indicator['elemen'] === $element ? 'selected' : '' ?>><?= e($element) ?></option><?php endforeach; ?></select></label><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Fase</span><select class="<?= e(input_class()) ?>" name="indikator[<?= e($index) ?>][fase]"><?php foreach ($phases as $phase): ?><option <?= $indicator['fase'] === $phase ? 'selected' : '' ?>><?= e($phase) ?></option><?php endforeach; ?></select></label></div><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Deskripsi indikator</span><textarea class="<?= e(input_class()) ?>" name="indikator[<?= e($index) ?>][deskripsi]" rows="2"><?= e($indicator['deskripsi']) ?></textarea></label></div><?php endforeach; ?>
          </fieldset>
          <div class="flex gap-2"><button class="btn btn-primary" type="submit">Simpan konten</button></div>
        </form>
        <form method="post" onsubmit="return confirm('Kembalikan modul ini ke konten bawaan?')"><?= csrf_field() ?><input type="hidden" name="tab" value="konten"><input type="hidden" name="aksi" value="reset-konten"><input type="hidden" name="modulId" value="<?= e($module['id']) ?>"><button class="btn btn-text" type="submit">Kembalikan ke bawaan</button></form>
      <?php endif; ?>
    </div>
  <?php else: ?>
    <?php $audit = api_dispatch('admin.audit', []); ?>
    <?php if (!$audit): ?><p class="text-muted">Belum ada aktivitas admin yang tercatat.</p><?php else: ?>
      <div class="overflow-x-auto"><table class="w-full text-sm border border-line rounded-xl overflow-hidden"><caption class="sr-only">Log aktivitas admin (500 terbaru)</caption><thead class="bg-sky text-left"><tr><?php foreach (['Waktu', 'Admin', 'Aksi', 'Target', 'Rincian'] as $heading): ?><th class="p-3"><?= e($heading) ?></th><?php endforeach; ?></tr></thead><tbody><?php foreach ($audit as $item): ?><tr class="border-t border-line align-top"><td class="p-3 whitespace-nowrap"><?= e($item['waktu']) ?></td><td class="p-3"><?= e($item['admin']) ?></td><td class="p-3 font-semibold"><?= e($item['aksi']) ?></td><td class="p-3"><?= e($item['target']) ?></td><td class="p-3 text-muted"><?= e($item['rincian']) ?></td></tr><?php endforeach; ?></tbody></table></div>
    <?php endif; ?>
  <?php endif; ?>
</section>
<?php require __DIR__ . '/../includes/footer.php'; ?>
