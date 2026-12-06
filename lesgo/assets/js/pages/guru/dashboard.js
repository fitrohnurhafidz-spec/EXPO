import { h, buatApp } from '../../lib/vdom.js';
import { Tautan } from '../../lib/nav.js';
import { sampai } from '../../lib/siklus.js';
import { ajukanUlangGuru, kelasGuru } from '../../api/index.js';
import { ambilUser, ikutUser } from '../../lib/auth.js';
import { ikutData } from '../../lib/data.js';
import { buatAksi } from '../../lib/aksi.js';
import { Alert, Area, Badge, Field, Galat } from '../../lib/ui.js';
import { NotifList } from '../../components/notif.js';
import { IndikatorTags } from '../../components/pilih.js';
import { JENJANG } from '../../data/modules.js';

export default function GuruDashboard(main) {
  const st = { daftar: null, perbaikan: null };
  const app = buatApp(main, vista);
  const aPerbaikan = buatAksi(app.perbarui);
  sampai(() => app.berhenti());
  ikutUser(app);
  ikutData(() => kelasGuru(), (s) => { st.daftar = s.data; app.perbarui(); });

  function vista() {
    const user = ambilUser();
    if (!user) return null;
    if (user.status === 'menunggu') return h('section', { class: 'wrap py-14 max-w-2xl grid gap-3' },
      Badge('kuning', 'Menunggu verifikasi admin'),
      h('h1', { class: 'text-3xl font-extrabold' }, 'Akunmu sedang diverifikasi'),
      h('p', { class: 'text-muted' }, 'Admin memeriksa identitas, sekolah, dan kontakmu. Halaman ini otomatis terbuka begitu akunmu disetujui.'),
      NotifList(user.notif),
      h('div', { class: 'panel text-sm grid gap-1' },
        h('div', null, h('strong', null, 'Sekolah:'), ' ', user.verifikasi.sekolah),
        h('div', null, h('strong', null, 'HP:'), ' ', user.verifikasi.hp),
        user.kelasAwal && h('div', null, h('strong', null, 'Kelas yang disiapkan:'), ' ', user.kelasAwal.nama, ' (', (JENJANG[user.kelasAwal.jenjang] || {}).nama || '-', ', ID kelas ', user.kelasAwal.kode, ')')));
    if (user.status === 'ditolak') return h('section', { class: 'wrap py-14 max-w-2xl grid gap-3' },
      Badge('merah', 'Pendaftaran ditolak'),
      h('h1', { class: 'text-3xl font-extrabold' }, 'Akun guru belum disetujui'),
      h('p', null, h('strong', null, 'Alasan admin:'), ' ', user.alasan),
      h('p', { class: 'text-muted' }, 'Hubungi admin bila ingin pengajuanmu dibuka kembali. Admin dapat membukanya tanpa kamu perlu mendaftar ulang.'),
      NotifList(user.notif));
    if (user.status === 'perbaikan') return perbaikan(user);
    return disetujui(user);
  }

  function perbaikan(user) {
    if (!st.perbaikan) st.perbaikan = { ...user.verifikasi };
    const f = st.perbaikan;
    const isi = (k) => ({ value: f[k], onInput: (e) => { f[k] = e.target.value; } });
    return h('section', { class: 'wrap py-14 max-w-2xl grid gap-4' },
      Badge('kuning', 'Perlu perbaikan data'),
      h('h1', { class: 'text-3xl font-extrabold' }, 'Perbaiki data pendaftaranmu'),
      Alert('info', [h('strong', null, 'Catatan admin:'), ' ', user.alasan]),
      NotifList(user.notif),
      h('form', { class: 'panel grid gap-4', noValidate: true, onSubmit: (e) => { e.preventDefault(); aPerbaikan.jalan(() => ajukanUlangGuru(f)); } },
        h('div', { class: 'grid sm:grid-cols-2 gap-4' },
          Field({ label: 'Nama sekolah', ...isi('sekolah'), required: true }),
          Field({ label: 'Nomor HP / WhatsApp', type: 'tel', ...isi('hp'), required: true })),
        Area({ label: 'Keterangan tambahan', ...isi('keterangan') }),
        Galat(aPerbaikan.galat),
        h('button', { class: 'btn btn-primary w-fit', disabled: aPerbaikan.sibuk }, 'Ajukan ulang')));
  }

  function disetujui(user) {
    st.perbaikan = null;
    const daftar = st.daftar;
    return h('section', { class: 'wrap py-10 grid gap-8' },
      h('div', null, h('h1', { class: 'text-3xl font-extrabold' }, 'Halo, ', user.nama), h('p', { class: 'text-muted' }, 'Dashboard guru · ', user.verifikasi.sekolah)),
      NotifList(user.notif),
      h('div', null,
        h('h2', { class: 'text-xl font-bold mb-3' }, 'Kelasku'),
        !daftar || daftar.length === 0 ? h('div', { class: 'grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(280px,1fr))]' },
            Tautan('/guru/buat', { class: 'kartu-tambah' }, h('span', { class: 'plus', 'aria-hidden': 'true' }, '+'), 'Buat kelas baru'),
            h('p', { class: 'text-muted self-center' }, 'Belum ada kelas. Klik + untuk membuat kelas pertamamu.'))
          : h('div', { class: 'grid gap-4 [grid-template-columns:repeat(auto-fill,minmax(280px,1fr))]' },
            daftar.map((k) => Tautan(`/guru/kelas/${k.id}`, { key: k.id, class: 'panel no-underline text-ink hover:border-brand grid gap-1' },
              h('div', { class: 'flex justify-between items-center gap-2' }, h('h3', { class: 'font-bold text-lg' }, k.nama),
                h('span', { class: 'flex gap-1.5' }, Badge('biru', JENJANG[k.jenjang].nama), k.menunggu > 0 && Badge('kuning', `${k.menunggu} menunggu`))),
              IndikatorTags(k.indikator),
              h('p', { class: 'text-sm mt-1' }, `${k.aktif} siswa · ${k.tugas} tugas`))),
            Tautan('/guru/buat', { class: 'kartu-tambah' }, h('span', { class: 'plus', 'aria-hidden': 'true' }, '+'), 'Buat kelas baru'))));
  }
  app.sekarang();
}
