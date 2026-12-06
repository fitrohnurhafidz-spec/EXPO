import { h, buatApp } from '../../lib/vdom.js';
import { Tautan } from '../../lib/nav.js';
import { sampai } from '../../lib/siklus.js';
import { keluarKelas, kelasSiswa } from '../../api/index.js';
import { ambilUser, ikutUser } from '../../lib/auth.js';
import { ikutData } from '../../lib/data.js';
import { JENJANG } from '../../data/modules.js';
import { Badge } from '../../lib/ui.js';
import { NotifList } from '../../components/notif.js';

export default function SiswaDashboard(main) {
  const st = { kelas: null };
  const app = buatApp(main, vista);
  sampai(() => app.berhenti());
  ikutUser(app);
  ikutData(() => kelasSiswa(), (s) => { st.kelas = s.data; app.perbarui(); });

  function vista() {
    const user = ambilUser();
    if (!user) return null;
    const { kelas } = st;
    return h('section', { class: 'wrap py-10 grid gap-8' },
      h('div', null, h('h1', { class: 'text-3xl font-extrabold' }, 'Halo, ', user.nama), h('p', { class: 'text-muted' }, 'Dashboard siswa')),
      NotifList(user.notif),
      h('div', null,
        h('h2', { class: 'text-xl font-bold mb-3' }, 'Kelasku'),
        !kelas || kelas.length === 0 ? h('div', { class: 'grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]' },
            Tautan('/siswa/gabung', { class: 'kartu-tambah' }, h('span', { class: 'plus', 'aria-hidden': 'true' }, '+'), 'Masuk ke kelas'),
            h('p', { class: 'text-muted self-center' }, 'Kamu belum tergabung di kelas mana pun. Kamu boleh masuk ke lebih dari satu kelas.'))
          : h('div', { class: 'grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]' },
            kelas.map((k) => h('article', { key: k.kelasId, class: 'panel grid gap-2' },
              h('div', { class: 'flex justify-between items-center gap-2' },
                h('h3', { class: 'font-bold text-lg' }, k.nama, ' ', Badge('biru', JENJANG[k.jenjang].nama)),
                k.status === 'menunggu' ? Badge('kuning', 'Menunggu persetujuan') : k.masukUlang ? Badge('merah', 'Masuk ulang') : Badge('hijau', 'Aktif')),
              h('p', { class: 'text-sm text-muted' }, 'Guru: ', k.guru),
              h('div', { class: 'flex justify-between items-center mt-2' },
                Tautan(`/siswa/kelas/${k.kelasId}`, { class: 'btn btn-primary btn-sm' }, k.status === 'menunggu' ? 'Halaman tunggu' : k.masukUlang ? 'Masuk ulang' : 'Buka kelas'),
                h('button', { class: 'btn btn-text btn-sm text-red-700', 'aria-label': `Keluar kelas ${k.nama}`, onClick: () => { if (confirm(`Keluar dari kelas ${k.nama}?`)) keluarKelas(k.kelasId); } }, 'Keluar kelas')))),
            Tautan('/siswa/gabung', { class: 'kartu-tambah' }, h('span', { class: 'plus', 'aria-hidden': 'true' }, '+'), 'Masuk ke kelas'))),

      h('p', { class: 'text-sm text-muted' }, 'Ingin latihan sendiri? ', Tautan('/', { state: { gulir: 'modul' }, class: 'text-brand font-semibold' }, 'Buka modul belajar'), '.'));
  }
  app.sekarang();
}
