<?php
declare(strict_types=1);

$id = (int)$routeParams['id'];
$tab = $_GET['tab'] ?? 'siswa';
$tabs = ['siswa' => 'Siswa', 'tunggu' => 'Halaman tunggu', 'tugas' => 'Soal sandbox', 'nilai' => 'Penilaian', 'atur' => 'Pengaturan'];
if (!isset($tabs[$tab])) {
    $tab = 'siswa';
}
if (($_SERVER['REQUEST_METHOD'] ?? 'GET') === 'POST') {
    $formAction = $_POST['aksi'] ?? '';
    $formTab = $_POST['tab'] ?? $tab;
    if (!isset($tabs[$formTab])) {
        $formTab = 'siswa';
    }
    $target = '/guru/kelas/' . $id . '?tab=' . rawurlencode($formTab);
    $apiAction = '';
    $apiMethod = '';
    $data = [];
    switch ($formAction) {
        case 'setujui-siswa':
            $apiAction = 'teacher.approveMember'; $apiMethod = 'POST'; $data = ['id' => (int)($_POST['anggotaId'] ?? 0)]; break;
        case 'tolak-siswa':
            $apiAction = 'teacher.removeMember'; $apiMethod = 'DELETE'; $data = ['id' => (int)($_POST['anggotaId'] ?? 0)]; break;
        case 'keluarkan-siswa':
            $apiAction = 'teacher.kickMember'; $apiMethod = 'DELETE'; $data = ['id' => (int)($_POST['anggotaId'] ?? 0)]; break;
        case 'buat-tugas':
            $apiAction = 'teacher.createTask'; $apiMethod = 'POST';
            $starterBlocks = null;
            if (trim((string)($_POST['starterBlok'] ?? '')) !== '') {
                try {
                    $starterBlocks = json_decode((string)$_POST['starterBlok'], true, 512, JSON_THROW_ON_ERROR);
                } catch (JsonException) {
                    flash_set('error', 'Susunan blok awal tidak valid.');
                    redirect_to($target, 303);
                }
                if (!is_array($starterBlocks)) {
                    flash_set('error', 'Susunan blok awal tidak valid.');
                    redirect_to($target, 303);
                }
            }
            $data = [
                'kelasId' => $id,
                'judul' => $_POST['judul'] ?? '',
                'deskripsi' => $_POST['deskripsi'] ?? '',
                'bahasa' => $_POST['bahasa'] ?? '',
                'starter' => $_POST['starter'] ?? '',
                'starterBlok' => $starterBlocks,
                'expected' => $_POST['expected'] ?? '',
            ];
            break;
        case 'hapus-tugas':
            $apiAction = 'teacher.deleteTask'; $apiMethod = 'DELETE'; $data = ['id' => (int)($_POST['id'] ?? 0)]; break;
        case 'beri-nilai':
            $apiAction = 'teacher.gradeSubmission'; $apiMethod = 'PATCH';
            $data = ['kumpulId' => (int)($_POST['kumpulId'] ?? 0), 'nilai' => $_POST['nilai'] ?? '', 'komentar' => $_POST['komentar'] ?? ''];
            break;
        case 'ubah-nama':
            $apiAction = 'teacher.renameClass'; $apiMethod = 'PATCH'; $data = ['kelasId' => $id, 'nama' => $_POST['nama'] ?? '']; break;
        case 'ubah-indikator':
            $apiAction = 'teacher.classIndicators'; $apiMethod = 'PUT'; $data = ['kelasId' => $id, 'indikator' => $_POST['indikator'] ?? []]; break;
        case 'reset-password':
            $apiAction = 'teacher.classPassword'; $apiMethod = 'PATCH'; $data = ['kelasId' => $id, 'pw' => $_POST['pw'] ?? '']; break;
        case 'arsip-kelas':
            $apiAction = 'teacher.archiveClass'; $apiMethod = 'PATCH'; $data = ['id' => $id]; $target = '/guru/kelas/' . $id; break;
        case 'rekomendasi-naik':
            $apiAction = 'teacher.recommendPromotion'; $apiMethod = 'POST'; $data = ['siswaId' => (int)($_POST['siswaId'] ?? 0), 'catatan' => $_POST['catatan'] ?? '']; break;
        case 'hapus-kelas':
            $apiAction = 'teacher.deleteClass'; $apiMethod = 'DELETE'; $data = ['id' => $id]; $target = '/guru'; break;
        default:
            http_response_code(400);
            exit;
    }
    try {
        with_api_method($apiMethod, static fn(): mixed => api_dispatch($apiAction, $data));
        $success = [
            'setujui-siswa' => 'Siswa disetujui.',
            'tolak-siswa' => 'Permintaan siswa ditolak.',
            'keluarkan-siswa' => 'Siswa dikeluarkan dari kelas.',
            'buat-tugas' => 'Soal dibuat dan langsung tampil di kelas.',
            'hapus-tugas' => 'Soal dihapus beserta semua jawaban siswa.',
            'beri-nilai' => 'Nilai tersimpan dan terlihat oleh siswa.',
            'ubah-nama' => 'Nama kelas diperbarui.',
            'ubah-indikator' => 'Indikator kurikulum kelas diperbarui.',
            'reset-password' => 'Password kelas diganti. Siswa diminta masuk ulang dengan password baru; data mereka tidak berubah.',
            'hapus-kelas' => 'Kelas berhasil dihapus.',
            'arsip-kelas' => 'Kelas diarsipkan. Sekarang kelas hanya bisa dibaca.',
            'rekomendasi-naik' => 'Rekomendasi naik jenjang dikirim ke admin.',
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

$data = api_dispatch('teacher.class', ['id' => $id]);
$judulHalaman = $data['kelas']['nama'] ?? 'Kelas tidak ditemukan';
$jenjangNama = ['sd' => 'SD', 'smp' => 'SMP', 'sma' => 'SMA'];
$namaElemen = ['BK' => 'Berpikir Komputasional', 'LE' => 'Literasi dan Etika KA', 'PP' => 'Pemanfaatan dan Pengembangan KA'];
$namaBahasa = ['js' => 'JavaScript', 'python' => 'Python', 'blok' => 'Blok'];
require __DIR__ . '/../includes/header.php';
?>
<section class="wrap py-10">
  <?php if (!$data): ?>
    <div class="grid gap-3"><h1 class="text-2xl font-bold">Kelas tidak ditemukan</h1><a class="btn btn-primary w-fit" href="<?= e(url('/guru')) ?>">Ke dashboard</a></div>
  <?php else: ?>
    <?php $kelas = $data['kelas']; $isSd = $kelas['jenjang'] === 'sd'; $arsip = !empty($kelas['arsip']); ?>
    <a class="text-sm text-brand no-underline" href="<?= e(url('/guru')) ?>">← Dashboard</a>
    <h1 class="text-3xl font-extrabold mt-1"><?= e($kelas['nama']) ?></h1>
    <p class="text-muted mb-5 flex flex-wrap items-center gap-2"><?= badge_html('blue', $jenjangNama[$kelas['jenjang']] ?? $kelas['jenjang']) ?><span class="text-sm"><?= $isSd ? 'Soal sandbox berupa susunan blok' : 'Soal sandbox berupa program yang diketik' ?></span></p>
    <?php if (!empty($kelas['indikator'])): ?><ul class="flex flex-wrap gap-1.5 list-none p-0 mb-5"><?php foreach ($kelas['indikator'] as $indikator): ?><li class="text-xs font-semibold text-navy bg-sky rounded-md px-2 py-0.5"><?= e($namaElemen[$indikator] ?? $indikator) ?></li><?php endforeach; ?></ul><?php endif; ?>
    <?php if ($arsip): ?><div class="border rounded-lg px-3.5 py-2.5 text-sm bg-amber-50 text-amber-900 border-amber-200 mb-5" role="status"><?= badge_html('yellow', 'Kelas arsip') ?> Kelas ini hanya bisa dibaca. Soal, nilai, dan daftar siswa tetap tersimpan, tapi tidak bisa diubah atau dihapus.</div><?php endif; ?>
    <nav class="tabbar flex flex-wrap gap-1 border-b border-line mb-5" aria-label="Bagian halaman">
      <?php foreach ($tabs as $key => $label): ?><a class="px-4 py-2 font-semibold text-sm border-b-2 -mb-px no-underline <?= $tab === $key ? 'border-brand text-brand' : 'border-transparent text-muted hover:text-navy' ?>" href="<?= e(url('/guru/kelas/' . $id . '?tab=' . $key)) ?>"><?= e($label) ?><?= $key === 'tunggu' && $data['menunggu'] ? ' ' . count($data['menunggu']) : '' ?></a><?php endforeach; ?>
    </nav>

    <fieldset class="m-0 p-0 border-0 min-w-0" <?= $arsip ? 'disabled' : '' ?>>
    <?php if ($tab === 'siswa'): ?>
      <?php if (!$data['aktif']): ?><p class="text-muted">Belum ada siswa di kelas ini. Setujui permintaan di halaman tunggu.</p><?php else: ?>
        <div class="overflow-x-auto"><table class="w-full text-sm border border-line rounded-xl overflow-hidden"><thead class="bg-sky text-left"><tr><?php foreach (['Nama', 'Jenjang', 'Kode identitas', 'Status', ''] as $heading): ?><th class="p-3"><?= e($heading) ?></th><?php endforeach; ?></tr></thead><tbody>
          <?php foreach ($data['aktif'] as $siswa): ?><tr class="border-t border-line"><td class="p-3 font-semibold"><?= e($siswa['nama']) ?><div class="text-xs text-muted font-normal"><?= e($siswa['email']) ?></div></td><td class="p-3"><?= e($jenjangNama[$siswa['jenjang']] ?? '-') ?></td><td class="p-3"><code><?= e($siswa['kodeSiswa']) ?></code></td><td class="p-3"><?= badge_html($siswa['masukUlang'] ? 'yellow' : 'green', $siswa['masukUlang'] ? 'Belum masuk ulang' : 'Aktif') ?></td><td class="p-3 text-right"><form method="post" onsubmit="return confirm('Keluarkan siswa ini dari kelas?')"><?= csrf_field() ?><input type="hidden" name="tab" value="siswa"><input type="hidden" name="aksi" value="keluarkan-siswa"><input type="hidden" name="anggotaId" value="<?= e($siswa['anggotaId']) ?>"><button class="btn btn-text btn-sm text-red-700" aria-label="<?= e('Keluarkan ' . $siswa['nama'] . ' dari kelas') ?>" type="submit">Keluarkan</button></form><?php if (!$arsip && $siswa['jenjang'] !== 'sma'): ?><form method="post" class="mt-1" onsubmit="return confirm('Rekomendasikan siswa ini naik jenjang? Admin yang memutuskan.')"><?= csrf_field() ?><input type="hidden" name="tab" value="siswa"><input type="hidden" name="aksi" value="rekomendasi-naik"><input type="hidden" name="siswaId" value="<?= e($siswa['siswaId']) ?>"><button class="btn btn-text btn-sm" type="submit">Rekomendasi naik jenjang</button></form><?php endif; ?></td></tr><?php endforeach; ?>
        </tbody></table></div>
      <?php endif; ?>
    <?php elseif ($tab === 'tunggu'): ?>
      <?php if (!$data['menunggu']): ?><p class="text-muted">Tidak ada siswa yang menunggu persetujuan.</p><?php else: ?>
        <div class="border rounded-lg px-3.5 py-2.5 text-sm bg-sky text-navy border-line mb-4">Cocokkan kode identitas dengan yang disebutkan siswa sebelum menyetujui.</div>
        <div class="grid gap-3"><?php foreach ($data['menunggu'] as $siswa): ?><article class="panel flex flex-wrap items-center justify-between gap-3"><div><h2 class="font-bold"><?= e($siswa['nama']) ?></h2><p class="text-sm text-muted">Jenjang <?= e($jenjangNama[$siswa['jenjang']] ?? '-') ?> · Kode identitas <code><?= e($siswa['kodeSiswa']) ?></code> · <?= e($siswa['waktu']) ?></p></div><div class="flex gap-2"><?php foreach (['setujui-siswa' => 'Setujui', 'tolak-siswa' => 'Tolak'] as $action => $label): ?><form method="post"><?= csrf_field() ?><input type="hidden" name="tab" value="tunggu"><input type="hidden" name="aksi" value="<?= e($action) ?>"><input type="hidden" name="anggotaId" value="<?= e($siswa['anggotaId']) ?>"><button class="btn <?= $action === 'setujui-siswa' ? 'btn-primary' : 'btn-ghost' ?> btn-sm" type="submit"><?= e($label) ?></button></form><?php endforeach; ?></div></article><?php endforeach; ?></div>
      <?php endif; ?>
    <?php elseif ($tab === 'tugas'): ?>
      <?php if (empty($_GET['buat'])): ?>
        <?php if (!$arsip): ?><a class="btn btn-primary w-fit" href="<?= e(url('/guru/kelas/' . $id . '?tab=tugas&buat=1')) ?>">Buat soal baru</a><?php endif; ?>
        <?php if (!$data['tugas']): ?><p class="text-muted mt-4">Belum ada soal. Klik "Buat soal baru" untuk membuat latihan sandbox bagi siswa.</p><?php else: ?>
          <div class="grid gap-3 mt-4"><?php foreach ($data['tugas'] as $tugas): ?><article class="panel flex flex-wrap items-center justify-between gap-3"><div><h2 class="font-bold"><?= e($tugas['judul']) ?></h2><p class="text-sm text-muted"><?= e($namaBahasa[$tugas['bahasa']] ?? $tugas['bahasa']) ?> · <?= !empty($tugas['expected']) ? 'Pemeriksaan otomatis aktif' : 'Dinilai manual' ?> · <?= count(array_filter($data['kumpul'], static fn(array $submission): bool => $submission['tugasId'] === $tugas['id'])) ?>/<?= count($data['aktif']) ?> terkumpul</p></div><form method="post" onsubmit="return confirm('Hapus soal ini beserta semua jawaban siswa?')"><?= csrf_field() ?><input type="hidden" name="tab" value="tugas"><input type="hidden" name="aksi" value="hapus-tugas"><input type="hidden" name="id" value="<?= e($tugas['id']) ?>"><button class="btn btn-text btn-sm text-red-700" type="submit">Hapus</button></form></article><?php endforeach; ?></div>
        <?php endif; ?>
      <?php else: ?>
        <form method="post" class="panel grid gap-4 max-w-3xl" novalidate <?= $isSd ? 'data-teacher-task-form data-block-task="true"' : 'data-teacher-task-form' ?>>
          <h2 class="text-xl font-bold"><?= $isSd ? 'Soal sandbox blok (SD)' : 'Soal sandbox program' ?></h2>
          <?= csrf_field() ?><input type="hidden" name="tab" value="tugas"><input type="hidden" name="aksi" value="buat-tugas"><input type="hidden" name="starterBlok" value="">
          <div class="<?= $isSd ? '' : 'grid sm:grid-cols-[1fr_200px] gap-4' ?>">
            <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Judul soal</span><input class="<?= e(input_class()) ?>" name="judul" required></label>
            <?php if (!$isSd): ?><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Bahasa</span><select class="<?= e(input_class()) ?>" name="bahasa"><option value="js">JavaScript</option><option value="python">Python</option></select></label><?php else: ?><input type="hidden" name="bahasa" value="blok"><?php endif; ?>
          </div>
          <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Deskripsi / perintah soal</span><textarea class="<?= e(input_class()) ?>" name="deskripsi" rows="4"></textarea></label>
          <?php if ($isSd): ?>
            <div><span class="block text-sm font-semibold text-navy mb-1">Susunan blok awal untuk siswa (opsional)</span><div id="task-starter-editor"></div></div>
            <div><span class="block text-sm font-semibold text-navy mb-1">Blok solusi (hanya untukmu, tidak dikirim ke siswa)</span><div id="task-solution-editor"></div></div>
          <?php else: ?>
            <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Kode awal untuk siswa (opsional)</span><textarea class="<?= e(input_class()) ?>" name="starter" aria-label="Kode awal untuk siswa" rows="5"></textarea></label>
            <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Kode solusi (hanya untukmu, tidak dikirim ke siswa)</span><textarea class="<?= e(input_class()) ?>" name="solusi" aria-label="Kode solusi" rows="6"></textarea></label>
            <button type="button" class="btn btn-ghost w-fit" data-run-solution>Jalankan solusi dan isi kunci</button>
          <?php endif; ?>
          <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Kunci keluaran (satu baris per keluaran)</span><textarea class="<?= e(input_class()) ?>" name="expected" aria-label="Kunci keluaran" rows="3"></textarea><span class="text-xs text-muted">Dipakai untuk pemeriksaan otomatis. Kosongkan bila soal dinilai manual sepenuhnya.</span></label>
          <p data-solution-status class="text-sm" role="status"></p>
          <div class="flex gap-2"><button class="btn btn-primary" type="submit">Simpan soal</button><a class="btn btn-text" href="<?= e(url('/guru/kelas/' . $id . '?tab=tugas')) ?>">Batal</a></div>
        </form>
        <script type="module" src="<?= e(aset('assets/js/teacher-task-form.js')) ?>"></script>
      <?php endif; ?>
    <?php elseif ($tab === 'nilai'): ?>
      <?php if (!$data['tugas']): ?><p class="text-muted">Buat soal terlebih dahulu di tab Soal sandbox.</p><?php else: ?>
        <div class="grid gap-5"><?php foreach ($data['tugas'] as $tugas): ?><section class="grid gap-3"><h2 class="text-xl font-bold"><?= e($tugas['judul']) ?></h2><?php $baris = array_values(array_filter($data['kumpul'], static fn(array $submission): bool => $submission['tugasId'] === $tugas['id'])); if (!$baris): ?><p class="text-muted">Belum ada jawaban untuk soal ini.</p><?php endif; ?>
          <?php foreach ($baris as $submission): $siswa = null; foreach ($data['aktif'] as $member) { if ($member['siswaId'] === $submission['siswaId']) { $siswa = $member; break; } } if (!$siswa) continue; ?>
            <form method="post" class="panel grid gap-3" novalidate><h3 class="text-lg font-bold"><?= e($siswa['nama']) ?> — <?= e($tugas['judul']) ?></h3><p class="text-xs text-muted">Dikumpulkan <?= e($submission['waktu']) ?></p><?php if (!empty($submission['blok'])): ?><div><span class="block text-sm font-semibold text-navy mb-1">Susunan blok jawaban</span><pre class="m-0 p-3 bg-mist border border-line rounded-lg font-mono text-sm overflow-auto max-h-56"><?= e(json_encode($submission['blok'], JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES)) ?></pre></div><?php endif; ?><div><span class="block text-sm font-semibold text-navy mb-1"><?= !empty($submission['blok']) ? 'Kode hasil blok' : 'Kode jawaban' ?></span><pre class="m-0 p-3 bg-mist border border-line rounded-lg font-mono text-sm overflow-auto max-h-56"><?= e($submission['kode']) ?></pre></div><div><span class="block text-sm font-semibold text-navy mb-1">Keluaran saat dikumpulkan</span><pre class="m-0 p-3 bg-white border border-line rounded-lg font-mono text-sm overflow-auto max-h-32"><?= e(implode("\n", $submission['output'] ?? []) ?: '(kosong)') ?></pre></div>
              <?php if ($submission['otomatis'] !== null): ?><p class="text-sm">Pemeriksaan otomatis: <?= badge_html($submission['otomatis'] ? 'green' : 'yellow', $submission['otomatis'] ? 'Sesuai kunci' : 'Tidak sesuai kunci') ?></p><?php endif; ?>
              <?= csrf_field() ?><input type="hidden" name="tab" value="nilai"><input type="hidden" name="aksi" value="beri-nilai"><input type="hidden" name="kumpulId" value="<?= e($submission['id']) ?>">
              <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Nilai (0–100)</span><input class="<?= e(input_class()) ?>" type="number" min="0" max="100" name="nilai" value="<?= e($submission['nilai'] ?? ($submission['otomatis'] ? '100' : '')) ?>" required></label>
              <label class="block"><span class="block text-sm font-semibold text-navy mb-1">Komentar / evaluasi</span><textarea class="<?= e(input_class()) ?>" name="komentar" rows="3"><?= e($submission['komentar'] ?? '') ?></textarea></label><button class="btn btn-primary w-fit" type="submit">Simpan nilai</button>
            </form>
          <?php endforeach; ?>
        </section><?php endforeach; ?></div>
      <?php endif; ?>
    <?php else: ?>
      <div class="grid gap-6 max-w-3xl">
        <form method="post" class="panel grid gap-3" novalidate><h2 class="text-xl font-bold">Identitas kelas</h2><div><span class="block text-sm font-semibold text-navy mb-1">ID kelas</span><p class="m-0"><code><?= e($kelas['kode']) ?></code></p><p class="text-xs text-muted mt-1">Bagikan ID kelas bersama password kelas hanya kepada siswa yang boleh masuk. ID kelas tidak ditampilkan di daftar kelas maupun di akun siswa.</p></div><?= csrf_field() ?><input type="hidden" name="tab" value="atur"><input type="hidden" name="aksi" value="ubah-nama"><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Nama kelas</span><input class="<?= e(input_class()) ?>" name="nama" value="<?= e($kelas['nama']) ?>" required></label><button class="btn btn-primary w-fit" type="submit">Simpan nama kelas</button></form>
        <form method="post" class="panel grid gap-3" novalidate><h2 class="text-xl font-bold">Indikator kurikulum</h2><fieldset><legend class="text-sm font-semibold text-navy mb-1">Indikator yang menjadi fokus kelas (minimal satu)</legend><div class="grid md:grid-cols-3 gap-3"><?php foreach ($namaElemen as $code => $name): ?><label class="cursor-pointer border-2 border-line rounded-xl p-3 flex gap-2.5 items-start"><input type="checkbox" class="mt-1 w-4 h-4" name="indikator[]" value="<?= e($code) ?>" <?= in_array($code, $kelas['indikator'], true) ? 'checked' : '' ?>><span class="font-bold text-navy text-sm"><?= e($name) ?></span></label><?php endforeach; ?></div></fieldset><?= csrf_field() ?><input type="hidden" name="tab" value="atur"><input type="hidden" name="aksi" value="ubah-indikator"><button class="btn btn-primary w-fit" type="submit">Simpan indikator</button></form>
        <form method="post" class="panel grid gap-3" novalidate><h2 class="text-xl font-bold">Reset password kelas</h2><p class="text-sm text-muted">Lupa password kelas? Tetapkan yang baru. Siswa yang sudah ada harus masuk ulang dengan password baru, tanpa perlu persetujuan lagi, dan nilai mereka tetap.</p><?= csrf_field() ?><input type="hidden" name="tab" value="atur"><input type="hidden" name="aksi" value="reset-password"><label class="block"><span class="block text-sm font-semibold text-navy mb-1">Password kelas baru</span><input class="<?= e(input_class()) ?>" type="password" name="pw" autocomplete="new-password" required></label><button class="btn btn-primary w-fit" type="submit">Ganti password</button></form>
        <?php if (!$arsip): ?><form method="post" class="panel grid gap-3" onsubmit="return confirm('Arsipkan kelas ini? Setelah diarsipkan, kelas tidak bisa diedit atau dihapus oleh guru.')"><h2 class="text-xl font-bold">Arsipkan kelas</h2><p class="text-sm text-muted">Untuk kelas yang masanya sudah berakhir. Soal, nilai, dan daftar siswa tetap tersimpan, tetapi kelas jadi hanya bisa dibaca dan tidak bisa dibuka kembali oleh guru. Hanya admin yang bisa menghapusnya.</p><?= csrf_field() ?><input type="hidden" name="tab" value="atur"><input type="hidden" name="aksi" value="arsip-kelas"><button class="btn btn-ghost w-fit" type="submit">Arsipkan kelas</button></form><?php endif; ?>
        <div class="panel grid gap-3 border-red-200"><h2 class="text-xl font-bold text-red-700">Hapus kelas</h2><p class="text-sm text-muted">Menghapus kelas akan mengeluarkan semua siswa secara otomatis dan menghapus soal serta nilai di kelas ini. Tindakan ini tidak bisa dibatalkan.</p><form method="post" onsubmit="return confirm('Hapus kelas ini? Semua siswa akan keluar otomatis.')"><?= csrf_field() ?><input type="hidden" name="tab" value="atur"><input type="hidden" name="aksi" value="hapus-kelas"><button class="btn bg-red-600 text-white hover:bg-red-700 w-fit" type="submit">Hapus kelas</button></form></div>
      </div>
    <?php endif; ?>
    </fieldset>
  <?php endif; ?>
</section>
<?php require __DIR__ . '/../includes/footer.php'; ?>
