import { h, buatApp } from '../lib/vdom.js';
import { sampai } from '../lib/siklus.js';
import { ubahPassword, ubahJenjang } from '../api/index.js';
import { ambilUser, rumahPeran, ikutUser } from '../lib/auth.js';
import { buatAksi } from '../lib/aksi.js';
import { Alert, Field, Galat, Ok, inputCls, salin } from '../lib/ui.js';
import { JENJANG } from '../data/modules.js';

export default function Akun(main) {
  const f = { lama: '', baru: '', ulang: '' };
  const app = buatApp(main, vista);
  const a = buatAksi(app.perbarui), jj = buatAksi(app.perbarui);
  const st = { jenjang: null, tersalin: false };
  sampai(() => app.berhenti());
  ikutUser(app);

  const kirim = async (e) => {
    e.preventDefault();
    if (await a.jalan(() => ubahPassword(f), 'Password berhasil diganti.')) { f.lama = ''; f.baru = ''; f.ulang = ''; app.perbarui(); }
  };
  const isi = (k) => ({ value: f[k], onInput: (e) => { f[k] = e.target.value; } });

  function profilSiswa(user) {
    if (st.jenjang === null) st.jenjang = user.jenjang;
    return h('div', { class: 'panel grid gap-4 content-start' },
      h('h2', { class: 'text-xl font-bold' }, 'Profil dan identitas'),
      h('div', null,
        h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, 'Kode identitas siswa'),
        h('div', { class: 'flex items-center gap-2' },
          h('code', { class: 'text-lg font-bold px-3 py-1.5' }, user.kodeSiswa),
          h('button', { type: 'button', class: 'btn btn-ghost btn-sm', onClick: () => { salin(user.kodeSiswa); st.tersalin = true; app.perbarui(); setTimeout(() => { st.tersalin = false; app.perbarui(); }, 1500); } }, st.tersalin ? 'Tersalin' : 'Salin')),
        h('p', { class: 'text-xs text-muted mt-1' }, 'Guru melihat kode ini di halaman tunggu kelas untuk memastikan kamu benar siswanya.')),
      h('form', { class: 'grid gap-2', onSubmit: (e) => { e.preventDefault(); jj.jalan(() => ubahJenjang(st.jenjang), 'Jenjang diperbarui.'); } },
        h('label', { for: 'jenjang', class: 'text-sm font-semibold text-navy' }, 'Jenjang'),
        h('div', { class: 'flex gap-2' },
          h('select', { id: 'jenjang', class: inputCls, value: st.jenjang, onChange: (e) => { st.jenjang = e.target.value; app.perbarui(); } },
            Object.entries(JENJANG).map(([k, j]) => h('option', { key: k, value: k }, j.nama, ' (', j.kelas, ')'))),
          h('button', { class: 'btn btn-primary', disabled: jj.sibuk || st.jenjang === user.jenjang }, 'Simpan')),
        Galat(jj.galat), Ok(jj.ok),
        h('p', { class: 'text-xs text-muted' }, 'Jenjang tampil pada data siswa yang dilihat guru. Hanya boleh satu jenjang.')));
  }

  function vista() {
    const user = ambilUser();
    if (!user) return null;
    return h('section', { class: 'wrap py-10 grid gap-6 max-w-xl' },
      h('div', null, h('h1', { class: 'text-3xl font-extrabold' }, 'Akun saya'),
        h('p', { class: 'text-muted' }, user.nama, ' · ', user.email, ' · ', user.role)),
      user.role === 'siswa' && profilSiswa(user),
      user.wajibGantiPw && Alert('info', 'Password-mu bersifat sementara. Ganti dengan password baru sebelum melanjutkan.'),
      h('form', { class: 'panel grid gap-4', noValidate: true, onSubmit: kirim },
        h('h2', { class: 'text-xl font-bold' }, 'Ganti password'),
        Field({ label: 'Password saat ini', type: 'password', autoComplete: 'current-password', ...isi('lama'), required: true }),
        Field({ label: 'Password baru', type: 'password', autoComplete: 'new-password', hint: 'Minimal 6 karakter, berbeda dari yang lama.', ...isi('baru'), required: true }),
        Field({ label: 'Ulangi password baru', type: 'password', autoComplete: 'new-password', ...isi('ulang'), required: true }),
        Galat(a.galat), Ok(a.ok),
        h('button', { class: 'btn btn-primary w-fit', disabled: a.sibuk }, 'Simpan password')),
      !user.wajibGantiPw && h('a', { class: 'text-brand font-semibold', href: '#' + rumahPeran(user) }, '← Ke dashboard'));
  }
  app.sekarang();
}
