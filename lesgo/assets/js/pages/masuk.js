import { h, buatApp } from '../lib/vdom.js';
import { Tautan, ke } from '../lib/nav.js';
import { sampai } from '../lib/siklus.js';
import { masuk } from '../api/index.js';
import { rumahPeran } from '../lib/auth.js';
import { buatAksi } from '../lib/aksi.js';
import { Field, Galat } from '../lib/ui.js';
import { KONFIG } from '../config.js';

export default function Masuk(main) {
  const st = { email: '', pw: '' };
  const app = buatApp(main, vista);
  const a = buatAksi(app.perbarui);
  sampai(() => app.berhenti());

  const kirim = async (e) => {
    e.preventDefault();
    let u;
    if (await a.jalan(async () => { u = await masuk(st); })) ke(rumahPeran(u));
  };

  function vista() {
    return h('section', { class: 'wrap py-14 grid place-items-center' },
      h('form', { onSubmit: kirim, class: 'panel w-full max-w-md grid gap-4', noValidate: true },
        h('h1', { class: 'text-3xl font-extrabold' }, 'Masuk'),
        Field({ label: 'Email', type: 'email', autoComplete: 'username', value: st.email, onInput: (e) => { st.email = e.target.value; }, required: true }),
        Field({ label: 'Password', type: 'password', autoComplete: 'current-password', value: st.pw, onInput: (e) => { st.pw = e.target.value; }, required: true }),
        Galat(a.galat),
        h('button', { class: 'btn btn-primary', disabled: a.sibuk }, 'Masuk'),
        h('p', { class: 'text-sm text-muted' }, 'Belum punya akun? ',
          Tautan('/daftar?peran=siswa', { class: 'text-brand font-semibold' }, 'Daftar sebagai siswa'), ' atau ',
          Tautan('/daftar?peran=guru', { class: 'text-brand font-semibold' }, 'guru'), '.'),
));
  }
  app.sekarang();
}
