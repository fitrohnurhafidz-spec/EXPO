<?php
declare(strict_types=1);

require_once __DIR__ . '/helpers.php';
?>
  </main>
  <footer class="bg-navy text-blue-100 py-8 text-sm">
    <div class="wrap">
      <p class="mb-1"><strong class="text-white">LesGo</strong> — platform belajar coding dan AI untuk SD, SMP, dan SMA.</p>
      <p class="text-blue-300">Draf pemetaan indikator mengacu pada Capaian Pembelajaran Koding dan KA (Kemendikdasmen). Validasi ulang sebelum dipakai resmi.</p>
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
    window.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') aturMenu(false);
    });
  </script>
</body>
</html>
