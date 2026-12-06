import { h, buatApp } from '../../lib/vdom.js';
import { sampai } from '../../lib/siklus.js';
import { ringkasanAdmin } from '../../api/index.js';
import { ikutData } from '../../lib/data.js';
import { Tabs } from '../../lib/ui.js';
import { buatRingkasan } from './ringkasan.js';
import { buatVerifikasi } from './verifikasi.js';
import { buatPengguna } from './pengguna.js';
import { buatKelasAdmin } from './kelas.js';
import { buatKonten } from './konten.js';
import { buatAudit } from './audit.js';

export default function Admin(main) {
  const st = { tab: 'ringkasan', r: null };
  const app = buatApp(main, vista);
  sampai(() => app.berhenti());
  ikutData(() => ringkasanAdmin(), (s) => { st.r = s.data; app.perbarui(); });
  const buka = (k) => { st.tab = k; app.perbarui(); };
  // Tiap tab dibuat saat dibuka dan dibuang saat ditinggalkan (statusnya hilang, seperti di versi React).
  const FABRIK = { verifikasi: buatVerifikasi, pengguna: buatPengguna, kelas: buatKelasAdmin, konten: buatKonten, audit: buatAudit };

  function vista() {
    const r = st.r;
    const isi = st.tab === 'ringkasan' ? buatRingkasan(r, buka) : app.ambil('tab:' + st.tab, () => FABRIK[st.tab](app)).vista();
    return h('section', { class: 'wrap py-10' },
      h('h1', { class: 'text-3xl font-extrabold' }, 'Panel admin'),
      h('p', { class: 'text-muted mb-5' }, 'Kelola verifikasi guru, akun, kelas, dan konten LesGo.'),
      Tabs({ tab: st.tab, setTab: buka, daftar: [['ringkasan', 'Ringkasan', 0], ['verifikasi', 'Verifikasi guru', r ? r.guruMenunggu : 0], ['pengguna', 'Pengguna', 0], ['kelas', 'Kelas', 0], ['konten', 'Konten modul', 0], ['audit', 'Log audit', 0]] }),
      isi);
  }
  app.sekarang();
}
