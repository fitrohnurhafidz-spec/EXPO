import { h, buatApp } from '../../lib/vdom.js';
import { Tautan, ke } from '../../lib/nav.js';
import { sampai } from '../../lib/siklus.js';
import { gabungKelas } from '../../api/index.js';
import { buatAksi } from '../../lib/aksi.js';
import { Field, Galat, Ok } from '../../lib/ui.js';

export default function SiswaGabung(main) {
  const f = { kode: '', pw: '' };
  const app = buatApp(main, vista);
  const a = buatAksi(app.perbarui);
  sampai(() => app.berhenti());

  const kirim = async (e) => {
    e.preventDefault();
    if (await a.jalan(() => gabungKelas(f).then((r) => r.pesan))) { ke('/siswa'); }
  };

  function vista() {
    return h('section', { class: 'wrap py-10 grid gap-5 max-w-xl' },
      Tautan('/siswa', { class: 'text-sm text-brand no-underline' }, '← Dashboard'),
      h('form', { class: 'panel grid gap-4', onSubmit: kirim, noValidate: true },
        h('h1', { class: 'text-2xl font-extrabold' }, 'Masuk ke kelas'),
        h('p', { class: 'text-sm text-muted -mt-2' }, 'Minta ID kelas dan password kelas dari gurumu. Setelah mengirim, kamu menunggu persetujuan guru.'),
        Field({ label: 'ID kelas', value: f.kode, onInput: (e) => { f.kode = e.target.value; }, required: true }),
        Field({ label: 'Password kelas', type: 'password', autoComplete: 'off', value: f.pw, onInput: (e) => { f.pw = e.target.value; }, required: true }),
        Galat(a.galat), Ok(a.ok),
        h('div', { class: 'flex gap-2' },
          h('button', { class: 'btn btn-primary', disabled: a.sibuk }, 'Kirim permintaan'),
          Tautan('/siswa', { class: 'btn btn-text' }, 'Batal'))));
  }
  app.sekarang();
}
