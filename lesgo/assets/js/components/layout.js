/* Kerangka halaman: tautan lewati-konten, header, <main>, footer. Setara Layout di versi React. */
import { h, luar, buatApp } from '../lib/vdom.js';
import { Tautan } from '../lib/nav.js';
import { ambilUser, langganUser, rumahPeran } from '../lib/auth.js';
import { keluar } from '../api/index.js';

export function buatLayout(root, main) {
  let online = navigator.onLine;
  let menuBuka = false; // menu hamburger (layar HP dan tablet)

  const vista = () => {
    const user = ambilUser();
    const tautanNav = (kelas) => [['jenjang', 'Jenjang'], ['modul', 'Modul'], ['indikator', 'Indikator kurikulum']].map(([id, nama]) =>
      Tautan('/', { key: id, state: { gulir: id }, class: kelas }, nama));
    const aksi = (kelas) => (user ? [
      Tautan(rumahPeran(user), { key: 'dash', class: `btn btn-ghost btn-sm ${kelas}`, 'aria-label': `Dashboard ${user.nama}` }, 'Dashboard'),
      Tautan('/akun', { key: 'akun', class: `btn btn-text btn-sm ${kelas}` }, 'Akun'),
      h('button', { key: 'keluar', class: `btn btn-text btn-sm ${kelas}`, onClick: () => keluar() }, 'Keluar'),
    ] : [
      Tautan('/masuk', { key: 'masuk', class: `btn btn-ghost btn-sm ${kelas}` }, 'Masuk'),
      Tautan('/daftar', { key: 'daftar', class: `btn btn-primary btn-sm ${kelas}` }, 'Daftar'),
    ]);
    return [
      h('a', {
        href: '#utama', class: 'absolute -left-[999px] focus:left-0 top-0 bg-navy text-white px-4 py-2 z-50',
        onClick: (e) => { e.preventDefault(); const m = document.getElementById('utama'); if (m) m.focus(); },
      }, 'Lewati ke konten'),
      h('header', { class: 'sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-line' },
        h('div', { class: 'wrap header-bar flex items-center gap-6 h-16' },
          Tautan('/', { class: 'flex items-center gap-2 no-underline text-navy font-extrabold text-xl', 'aria-label': 'LesGo, ke beranda' },
            h('span', { class: 'bg-brand text-white font-mono text-sm px-2 py-1 rounded-lg', 'aria-hidden': 'true' }, '</>'),
            'LesGo'),
          h('nav', { class: 'nav-desktop gap-6 ml-auto', 'aria-label': 'Navigasi utama' },
            tautanNav('no-underline text-ink font-semibold text-[0.95rem] border-b-2 border-transparent hover:text-brand hover:border-brand py-1')),
          h('div', { class: 'aksi-desktop items-center gap-2' }, aksi('')),
          h('span', { role: 'status', class: `status-chip text-xs font-semibold px-3 py-1 rounded-full ${online ? 'text-emerald-700 bg-emerald-50' : 'text-navy bg-amber-200'}` },
            online ? 'Online' : 'Mode offline'),
          h('button', {
            type: 'button', class: 'menu-toggle', 'aria-expanded': menuBuka, 'aria-controls': 'menu-mobile',
            'aria-label': menuBuka ? 'Tutup menu' : 'Buka menu',
            onClick: () => { menuBuka = !menuBuka; app.perbarui(); },
          }, h('span', { class: 'garis', 'aria-hidden': 'true' }))),
        menuBuka && h('div', {
          id: 'menu-mobile', class: 'menu-mobile',
          onClick: (e) => { if (e.target.closest('a, button')) { menuBuka = false; app.perbarui(); } },
        },
          h('nav', { 'aria-label': 'Navigasi utama (ponsel)', class: 'menu-mobile-nav' },
            tautanNav('menu-mobile-link')),
          h('div', { class: 'menu-mobile-aksi' }, aksi('menu-mobile-btn')))),
      luar(main),
      h('footer', { class: 'bg-navy text-blue-100 py-8 text-sm' },
        h('div', { class: 'wrap' },
          h('p', { class: 'mb-1' }, h('strong', { class: 'text-white' }, 'LesGo'), ' — platform belajar coding dan AI untuk SD, SMP, dan SMA.'),
          h('p', { class: 'text-blue-300' }, 'Draf pemetaan indikator mengacu pada Capaian Pembelajaran Koding dan KA (Kemendikdasmen). Validasi ulang sebelum dipakai resmi.'))),
    ];
  };

  const app = buatApp(root, vista);
  const tutupMenu = () => { if (menuBuka) { menuBuka = false; app.perbarui(); } };
  window.addEventListener('hashchange', tutupMenu);
  window.addEventListener('keydown', (e) => { if (e.key === 'Escape') tutupMenu(); });
  window.addEventListener('resize', () => { if (menuBuka && window.innerWidth >= 1024) tutupMenu(); });
  window.addEventListener('online', () => { online = true; app.perbarui(); });
  window.addEventListener('offline', () => { online = false; app.perbarui(); });
  langganUser(() => app.perbarui());
  app.sekarang();
  return app;
}
