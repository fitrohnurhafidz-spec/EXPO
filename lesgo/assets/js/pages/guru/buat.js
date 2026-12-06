import { h, buatApp } from '../../lib/vdom.js';
import { Tautan, ke } from '../../lib/nav.js';
import { sampai } from '../../lib/siklus.js';
import { buatKelas } from '../../api/index.js';
import { ambilUser, ikutUser } from '../../lib/auth.js';
import { buatAksi } from '../../lib/aksi.js';
import { Alert, Field, Galat, Ok } from '../../lib/ui.js';
import { PilihJenjang, PilihIndikator } from '../../components/pilih.js';

export default function GuruBuat(main) {
  const f = { nama: '', jenjang: '', indikator: [], kode: '', pw: '' };
  const app = buatApp(main, vista);
  const a = buatAksi(app.perbarui);
  sampai(() => app.berhenti());
  ikutUser(app);

  const kirim = async (e) => {
    e.preventDefault();
    let id = null;
    if (await a.jalan(async () => { id = await buatKelas(f); })) ke(id ? `/guru/kelas/${id}` : '/guru');
  };

  function vista() {
    const user = ambilUser();
    if (!user) return null;
    if (user.status !== 'disetujui') return h('section', { class: 'wrap py-10 grid gap-4 max-w-xl' },
      Alert('info', 'Akun gurumu belum disetujui admin, jadi belum bisa membuat kelas.'),
      Tautan('/guru', { class: 'btn btn-primary w-fit' }, 'Ke dashboard'));
    return h('section', { class: 'wrap py-10 grid gap-5 max-w-3xl' },
      Tautan('/guru', { class: 'text-sm text-brand no-underline' }, '← Dashboard'),
      h('form', { onSubmit: kirim, class: 'panel grid gap-4', noValidate: true },
        h('h1', { class: 'text-2xl font-extrabold' }, 'Buat kelas baru'),
        h('p', { class: 'text-sm text-muted -mt-2' }, 'Kamu bisa membuat lebih dari satu kelas. Password kelas tidak bisa dilihat lagi setelah dibuat, tetapi bisa direset kapan saja. ID kelas bisa dilihat di tab Pengaturan kelas.'),
        PilihJenjang({ name: 'jenjang-kelas', legend: 'Jenjang kelas (wajib, pilih satu)', value: f.jenjang, onChange: (v) => { f.jenjang = v; app.perbarui(); },
          hint: 'SD: soal sandbox berupa susunan blok. SMP dan SMA: soal sandbox berupa program yang diketik. Jenjang tidak bisa diubah setelah kelas dibuat.' }),
        PilihIndikator({ legend: 'Indikator kurikulum kelas (wajib, boleh pilih lebih dari satu)', value: f.indikator, onChange: (v) => { f.indikator = v; app.perbarui(); },
          hint: 'Indikator ini menjadi fokus capaian kelas dan tampil di halaman kelas untuk guru dan siswa.' }),
        h('div', { class: 'grid sm:grid-cols-3 gap-4' },
          Field({ label: 'Nama kelas', value: f.nama, onInput: (e) => { f.nama = e.target.value; }, required: true }),
          Field({ label: 'ID kelas', hint: '4–12 huruf/angka', value: f.kode, onInput: (e) => { f.kode = e.target.value; }, required: true }),
          Field({ label: 'Password kelas', type: 'password', autoComplete: 'new-password', value: f.pw, onInput: (e) => { f.pw = e.target.value; }, required: true })),
        Galat(a.galat), Ok(a.ok),
        h('div', { class: 'flex gap-2' },
          h('button', { class: 'btn btn-primary', disabled: a.sibuk }, 'Buat kelas'),
          Tautan('/guru', { class: 'btn btn-text' }, 'Batal'))));
  }
  app.sekarang();
}
