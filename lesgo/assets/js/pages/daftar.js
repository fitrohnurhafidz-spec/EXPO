import { h, buatApp } from '../lib/vdom.js';
import { Tautan, ke } from '../lib/nav.js';
import { sampai } from '../lib/siklus.js';
import { daftarGuru, daftarSiswa } from '../api/index.js';
import { buatAksi } from '../lib/aksi.js';
import { Alert, Area, Field, Galat, inputCls } from '../lib/ui.js';
import { PilihJenjang, PilihIndikator } from '../components/pilih.js';

const peranDari = (q) => (q.get('peran') === 'guru' ? 'guru' : 'siswa');

export default function Daftar(main, ctx) {
  const st = { peran: peranDari(ctx.query) };
  const s = { nama: '', email: '', pw: '', jenjang: '' };
  const g = { nama: '', email: '', pw: '', sekolah: '', hp: '', keterangan: '', kNama: '', kJenjang: '', kIndikator: [], kKode: '', kPw: '' };
  const app = buatApp(main, vista);
  const a = buatAksi(app.perbarui);
  sampai(() => app.berhenti());

  const kirim = async (e) => {
    e.preventDefault();
    const peran = st.peran;
    const ok = await a.jalan(() => (peran === 'siswa' ? daftarSiswa(s)
      : daftarGuru({ ...g, kelasAwal: { nama: g.kNama, jenjang: g.kJenjang, indikator: g.kIndikator, kode: g.kKode, pw: g.kPw } })));
    if (ok) ke(peran === 'siswa' ? '/siswa' : '/guru');
  };
  // Pengikat input: nilai disimpan di objek status; tampilan hanya perlu digambar ulang bila pilihan berubah.
  const isi = (o, k) => ({ value: o[k], onInput: (e) => { o[k] = e.target.value; } });

  function vista() {
    const peran = st.peran;
    return h('section', { class: 'wrap py-12 grid place-items-center' },
      h('form', { onSubmit: kirim, class: 'panel w-full max-w-xl grid gap-4', noValidate: true },
        h('h1', { class: 'text-3xl font-extrabold' }, 'Daftar akun'),
        h('div', { class: 'flex rounded-lg border border-line overflow-hidden w-fit', role: 'group', 'aria-label': 'Peran' },
          [['siswa', 'Siswa'], ['guru', 'Guru']].map(([k, n]) => h('button', {
            key: k, type: 'button', 'aria-pressed': peran === k,
            onClick: () => { a.galat = ''; ke('/daftar?peran=' + k); app.perbarui(); },
            class: `px-5 py-2 font-semibold ${peran === k ? 'bg-brand text-white' : 'bg-white text-brand'}`,
          }, n))),

        peran === 'siswa' ? [
          Field({ label: 'Nama lengkap', ...isi(s, 'nama'), required: true }),
          Field({ label: 'Email', type: 'email', ...isi(s, 'email'), required: true }),
          Field({ label: 'Password', type: 'password', autoComplete: 'new-password', hint: 'Minimal 6 karakter.', ...isi(s, 'pw'), required: true }),
          PilihJenjang({ name: 'jenjang', legend: 'Jenjang (pilih satu)', value: s.jenjang, onChange: (v) => { s.jenjang = v; app.perbarui(); }, hint: 'Kamu bisa menggantinya nanti di dashboard siswa.' }),
        ] : [
          Alert('info', 'Akun guru perlu disetujui admin setelah verifikasi data. Isi data dengan benar agar proses cepat.'),
          h('div', { class: 'grid sm:grid-cols-2 gap-4' },
            Field({ label: 'Nama lengkap', ...isi(g, 'nama'), required: true }),
            Field({ label: 'Nama sekolah', ...isi(g, 'sekolah'), required: true }),
            Field({ label: 'Nomor HP / WhatsApp', type: 'tel', ...isi(g, 'hp'), required: true }),
            Field({ label: 'Email (sebaiknya email sekolah)', type: 'email', ...isi(g, 'email'), required: true }),
            Field({ label: 'Password', type: 'password', autoComplete: 'new-password', hint: 'Minimal 6 karakter.', ...isi(g, 'pw'), required: true })),
          Area({ label: 'Keterangan tambahan (opsional)', hint: 'Mis. mata pelajaran yang diampu atau tautan profil sekolah.', ...isi(g, 'keterangan') }),
          h('fieldset', { class: 'border border-line rounded-xl p-4 grid gap-3' },
            h('legend', { class: 'text-sm font-semibold text-navy px-1' }, 'Siapkan kelas pertama (opsional)'),
            h('p', { class: 'text-xs text-muted -mt-1' }, 'Kelas dibuat otomatis begitu akunmu disetujui. Kamu juga bisa membuatnya nanti dari dashboard.'),
            h('label', { class: 'block' }, h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, 'Jenjang kelas'),
              h('select', { class: inputCls, value: g.kJenjang, onChange: (e) => { g.kJenjang = e.target.value; } },
                h('option', { value: '' }, 'Pilih jenjang…'), h('option', { value: 'sd' }, 'SD (soal berupa blok)'),
                h('option', { value: 'smp' }, 'SMP (soal berupa program)'), h('option', { value: 'sma' }, 'SMA (soal berupa program)'))),
            PilihIndikator({ legend: 'Indikator kurikulum kelas (boleh lebih dari satu)', value: g.kIndikator, onChange: (v) => { g.kIndikator = v; app.perbarui(); } }),
            h('div', { class: 'grid sm:grid-cols-3 gap-3' },
              Field({ label: 'Nama kelas', ...isi(g, 'kNama') }),
              Field({ label: 'ID kelas', placeholder: 'mis. INF7A', ...isi(g, 'kKode') }),
              Field({ label: 'Password kelas', type: 'password', autoComplete: 'new-password', ...isi(g, 'kPw') }))),
        ],

        Galat(a.galat),
        h('button', { class: 'btn btn-primary', disabled: a.sibuk }, 'Daftar'),
        h('p', { class: 'text-sm text-muted' }, 'Sudah punya akun? ', Tautan('/masuk', { class: 'text-brand font-semibold' }, 'Masuk'))));
  }

  app.sekarang();
  return { onLokasi: ({ query }) => { st.peran = peranDari(query); app.perbarui(); } };
}
