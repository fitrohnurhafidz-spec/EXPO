<?php

declare(strict_types=1);

require_once __DIR__ . '/helpers.php';
?>
</main>
<footer class="bg-navy text-blue-100 py-8 text-sm">
  <div class="wrap">
    <img src="<?= e(aset('assets/img/logo-gelap.svg')) ?>" alt="LesGo" class="logo-footer">
    <p class="mb-1">Platform belajar coding dan AI untuk SD, SMP, dan SMA.</p>
    <p class="text-blue-300">Draf pemetaan indikator mengacu pada Capaian Pembelajaran Koding dan KA (Kemendikdasmen).</p>
  </div>
</footer>
<script>
  const tombolMenu = document.querySelector('.menu-toggle');
  const menuPonsel = document.getElementById('menu-mobile');
  const aturMenu = (buka) => {
    if (!tombolMenu || !menuPonsel) return;
    tombolMenu.setAttribute('aria-expanded', String(buka));
    tombolMenu.setAttribute('aria-label', buka ? 'Tutup menu' : 'Buka menu');
    menuPonsel.hidden = !buka;
  };
  tombolMenu?.addEventListener('click', () => aturMenu(tombolMenu.getAttribute('aria-expanded') !== 'true'));
  menuPonsel?.addEventListener('click', (event) => {
    if (event.target.closest('a, button')) aturMenu(false);
  });
  const tombolAkun = document.getElementById('akun-tombol');
  const menuAkun = document.getElementById('akun-dropdown');
  const aturAkun = (buka) => {
    if (!tombolAkun || !menuAkun) return;
    tombolAkun.setAttribute('aria-expanded', String(buka));
    menuAkun.hidden = !buka;
  };
  tombolAkun?.addEventListener('click', () => aturAkun(menuAkun.hidden));
  // klik di luar dropdown menutupnya
  document.addEventListener('click', (event) => {
    if (menuAkun && !event.target.closest('.akun-menu')) aturAkun(false);
  });
  window.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') { aturMenu(false); aturAkun(false); }
  });
</script>
</body>

</html>