<?php
declare(strict_types=1);

$modul = api_dispatch('modules.list', []);
$selesai = api_dispatch('progress.publicList', []);
$jenjang = [
    'sd' => ['nama' => 'SD', 'kelas' => 'Kelas 5–6', 'fase' => 'Fase C', 'metode' => 'Coding berbasis blok dan langkah sederhana', 'ikon' => 'S'],
    'smp' => ['nama' => 'SMP', 'kelas' => 'Kelas 7–9', 'fase' => 'Fase D', 'metode' => 'Dasar pemrograman teks: variabel, kondisi, fungsi', 'ikon' => 'M'],
    'sma' => ['nama' => 'SMA', 'kelas' => 'Kelas 10–12', 'fase' => 'Fase E', 'metode' => 'Algoritma, pengolahan data, dan model AI sederhana', 'ikon' => 'A'],
];
$pilih = in_array($_GET['jenjang'] ?? '', ['sd', 'smp', 'sma'], true) ? $_GET['jenjang'] : '';
$terlihat = array_values(array_filter($modul, static fn(array $item): bool => $pilih === '' || $item['jenjang'] === $pilih));
$jumlahSelesai = count(array_intersect($selesai, array_column($modul, 'id')));
$jumlahModul = count($modul);
$tamu = current_user() === null;
$judulHalaman = 'Belajar Coding dan AI';
require __DIR__ . '/../includes/header.php';
?>
<section class="bg-gradient-to-br from-navy to-brand text-white py-16 sm:py-20">
  <div class="wrap grid md:grid-cols-[1.1fr_.9fr] gap-12 items-center">
    <div>
      <h1 class="text-white text-4xl sm:text-5xl font-extrabold tracking-tight">Tulis kode pertamamu, lihat hasilnya langsung.</h1>
      <p class="text-lg text-blue-100 max-w-xl mt-4">LesGo memandu siswa SD, SMP, dan SMA belajar coding dan kecerdasan artifisial lewat modul singkat dengan editor kode di halaman yang sama.</p>
      <div class="flex flex-wrap gap-3 mt-6">
        <a class="btn bg-white text-navy hover:bg-sky" href="#jenjang">Pilih jenjang</a>
        <a class="btn border-white/70 text-white hover:bg-white/10" href="<?= e(url('modul/sd-1')) ?>">Coba modul sampel</a>
      </div>
    </div>
    <div class="bg-white text-ink rounded-2xl shadow-2xl overflow-hidden" aria-label="Contoh editor LesGo">
      <div class="flex items-center gap-1.5 px-4 py-2.5 bg-sky border-b border-line">
        <span class="w-2.5 h-2.5 rounded-full bg-blue-300"></span><span class="w-2.5 h-2.5 rounded-full bg-blue-300"></span><span class="w-2.5 h-2.5 rounded-full bg-blue-300"></span>
        <em class="ml-2 not-italic text-xs text-muted font-mono">robot.js</em>
      </div>
      <pre class="m-0 p-4 font-mono text-sm leading-7 overflow-x-auto"><code>// Robot sapa
console.log("Halo!");
console.log("Namaku Robot");</code></pre>
      <div class="bg-mist border-t border-line px-4 py-3 font-mono text-sm">
        <small class="block font-sans font-bold text-muted mb-1">Hasil</small>
        <div>Halo!</div><div>Namaku Robot</div>
      </div>
    </div>
  </div>
</section>

<section class="py-16" id="jenjang">
  <div class="wrap">
    <h2 class="text-3xl font-bold">Pilih jenjangmu</h2>
    <p class="text-muted">Materi disusun bertingkat sesuai kemampuan kognitif tiap jenjang.</p>
    <div class="grid md:grid-cols-3 gap-4 mt-6" role="group" aria-label="Jenjang">
      <?php foreach ($jenjang as $kode => $detail): ?>
        <a class="text-left grid gap-1 p-5 rounded-2xl border-2 transition-colors no-underline text-ink <?= $pilih === $kode ? 'border-brand bg-sky' : 'border-line bg-white hover:border-brand' ?>" href="<?= e(url('?jenjang=' . $kode . '#modul')) ?>" aria-pressed="<?= $pilih === $kode ? 'true' : 'false' ?>">
          <span class="w-11 h-11 rounded-xl bg-brand text-white font-extrabold text-xl grid place-items-center mb-1" aria-hidden="true"><?= e($detail['ikon']) ?></span>
          <span class="text-2xl font-extrabold text-navy"><?= e($detail['nama']) ?></span>
          <span class="font-semibold text-brand text-sm"><?= e($detail['kelas']) ?> · <?= e($detail['fase']) ?></span>
          <span class="text-muted text-[0.95rem]"><?= e($detail['metode']) ?></span>
          <?php $jumlahJenjang = count(array_filter($modul, static fn(array $item): bool => $item['jenjang'] === $kode)); ?><span class="mt-2 font-bold text-sm text-navy"><?= $jumlahJenjang === 0 ? 'Bukan jenjang akunmu' : ($tamu ? '1 modul trial' : $jumlahJenjang . ' modul') ?></span>
        </a>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<section class="py-16 bg-mist border-y border-line" id="modul">
  <div class="wrap">
    <?php if ($tamu): ?><div class="border rounded-lg px-3.5 py-2.5 text-sm bg-sky text-navy border-line mb-5" role="status">Kamu belum masuk, jadi hanya 1 modul trial per jenjang yang terbuka. <a class="font-semibold text-brand" href="<?= e(url('/masuk')) ?>">Masuk</a> atau <a class="font-semibold text-brand" href="<?= e(url('/daftar')) ?>">daftar</a> untuk membuka semua modul jenjangmu.</div><?php endif; ?>
    <div class="flex flex-wrap justify-between items-end gap-4 mb-6">
      <div>
        <h2 class="text-3xl font-bold"><?= $pilih !== '' ? 'Modul ' . e($jenjang[$pilih]['nama']) : 'Daftar modul' ?></h2>
        <p class="text-muted"><?= $pilih !== '' ? count($terlihat) . ' modul tersedia. Klik jenjang yang sama untuk menampilkan semua.' : 'Pilih jenjang di atas untuk menyaring modul.' ?></p>
      </div>
      <div class="min-w-[220px] text-sm font-semibold text-navy" aria-live="polite">
        <?= e($jumlahSelesai) ?> dari <?= e($jumlahModul) ?> modul selesai
        <div class="h-2 bg-line rounded-full overflow-hidden mt-1.5">
          <i class="block h-full bg-brand rounded-full transition-all" style="width:<?= $jumlahModul ? ($jumlahSelesai / $jumlahModul) * 100 : 0 ?>%"></i>
        </div>
      </div>
    </div>
    <div class="grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]">
      <?php foreach ($terlihat as $item): ?>
        <?php $tingkat = $jenjang[$item['jenjang']] ?? ['nama' => $item['jenjang'], 'fase' => '']; ?>
        <article class="bg-white border border-line rounded-2xl p-5 flex flex-col gap-2 hover:border-brand">
          <div class="flex justify-between items-center">
            <span class="chip chip-blue"><?= e($tingkat['nama']) ?> · <?= e($tingkat['fase']) ?></span>
            <?php if (in_array($item['id'], $selesai, true)): ?><span class="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full">Selesai</span><?php endif; ?>
          </div>
          <h3 class="text-lg font-bold"><?= e($item['judul']) ?></h3>
          <p class="text-muted text-[0.95rem]"><?= e($item['ringkasan']) ?></p>
          <ul class="flex flex-wrap gap-1.5 list-none p-0 m-0 mt-1">
            <?php foreach (array_unique(array_column($item['indikator'] ?? [], 'elemen')) as $elemen): ?><li class="text-xs font-semibold text-navy bg-sky rounded-md px-2 py-0.5"><?= e($elemen) ?></li><?php endforeach; ?>
          </ul>
          <div class="mt-auto pt-3 flex justify-between items-center gap-2 text-sm">
            <span class="text-muted"><?= e($item['durasi']) ?> · <?= e($item['level']) ?><?= !empty($item['blok']) ? ' · Blok' : '' ?><?= !empty($item['python']) ? ' · Python' : '' ?></span>
            <a class="btn btn-primary btn-sm whitespace-nowrap shrink-0" aria-label="<?= e('Buka modul ' . $item['judul']) ?>" href="<?= e(url('modul/' . rawurlencode((string)$item['id']))) ?>">Buka modul</a>
          </div>
        </article>
      <?php endforeach; ?>
    </div>
  </div>
</section>

<section class="py-16" id="indikator">
  <div class="wrap">
    <h2 class="text-3xl font-bold">Indikator kurikulum di setiap modul</h2>
    <p class="text-muted">Setiap modul dipetakan ke fase dan elemen Capaian Pembelajaran Koding dan KA. Saat tugas lulus, indikatornya ditandai tercapai.</p>
    <div class="grid md:grid-cols-3 gap-5 mt-6">
      <div class="border-l-4 border-brand pl-4"><h3 class="font-bold">Berpikir Komputasional</h3><p class="text-muted">Menyusun langkah sistematis dan mengenali pola.</p></div>
      <div class="border-l-4 border-brand pl-4"><h3 class="font-bold">Literasi dan Etika KA</h3><p class="text-muted">Memahami penggunaan kecerdasan artifisial secara bijak.</p></div>
      <div class="border-l-4 border-brand pl-4"><h3 class="font-bold">Pemanfaatan dan Pengembangan KA</h3><p class="text-muted">Memanfaatkan teknologi untuk membuat solusi.</p></div>
    </div>
  </div>
</section>
<?php require __DIR__ . '/../includes/footer.php'; ?>
