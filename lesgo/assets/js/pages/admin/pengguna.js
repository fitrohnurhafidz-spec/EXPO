import { h } from '../../lib/vdom.js';
import { aktifkanUser, daftarPengguna, hapusUser, nonaktifkanUser, resetPasswordUser, tambahAdmin } from '../../api/index.js';
import { ambilUser } from '../../lib/auth.js';
import { ikutData } from '../../lib/data.js';
import { buatAksi } from '../../lib/aksi.js';
import { Alert, Badge, Field, Galat, Ok, inputCls, tgl } from '../../lib/ui.js';

const PERAN = { siswa: 'Siswa', guru: 'Guru', admin: 'Admin' };

export function buatPengguna(app) {
  const st = { data: null, q: '', peran: '', pilih: null, bukaAdmin: false, admin: { nama: '', email: '', pw: '' } };
  const d = ikutData(() => daftarPengguna(), (s) => { st.data = s.data; app.perbarui(); });
  const aAdmin = buatAksi(app.perbarui);

  function tambah() {
    if (!st.bukaAdmin) return h('button', { class: 'btn btn-primary w-fit', onClick: () => { st.bukaAdmin = true; app.perbarui(); } }, 'Tambah admin');
    const f = st.admin;
    return h('form', { class: 'panel grid gap-3', noValidate: true, onSubmit: async (e) => {
      e.preventDefault();
      if (await aAdmin.jalan(() => tambahAdmin(f), 'Admin ditambahkan. Ia wajib mengganti password sementara saat masuk.')) { st.admin = { nama: '', email: '', pw: '' }; app.perbarui(); }
    } },
      h('h2', { class: 'text-xl font-bold' }, 'Tambah admin'),
      h('div', { class: 'grid sm:grid-cols-3 gap-3' },
        Field({ label: 'Nama', value: f.nama, onInput: (e) => { f.nama = e.target.value; }, required: true }),
        Field({ label: 'Email', type: 'email', value: f.email, onInput: (e) => { f.email = e.target.value; }, required: true }),
        Field({ label: 'Password sementara', autoComplete: 'off', value: f.pw, onInput: (e) => { f.pw = e.target.value; }, required: true })),
      Galat(aAdmin.galat), Ok(aAdmin.ok),
      h('div', { class: 'flex gap-2' }, h('button', { class: 'btn btn-primary', disabled: aAdmin.sibuk }, 'Simpan admin'),
        h('button', { type: 'button', class: 'btn btn-text', onClick: () => { st.bukaAdmin = false; app.perbarui(); } }, 'Tutup')));
  }

  function kelola(u, diri) {
    const k = app.ambil('kelola:' + u.id, () => ({ alasan: '', pw: '', a: buatAksi(app.perbarui), r: buatAksi(app.perbarui), hp: buatAksi(app.perbarui) }));
    const { a, r, hp } = k;
    const tutup = () => { st.pilih = null; app.perbarui(); };
    return h('aside', { class: 'panel grid gap-4', 'aria-label': `Kelola akun ${u.nama}` },
      h('div', { class: 'flex justify-between gap-2' },
        h('div', null, h('h3', { class: 'text-lg font-bold' }, u.nama),
          h('p', { class: 'text-sm text-muted' }, PERAN[u.role], ' · daftar ', tgl(u.dibuat), u.kodeSiswa ? ` · ${u.kodeSiswa}` : '', u.role !== 'admin' ? ` · ${u.jmlKelas} kelas` : '')),
        h('button', { class: 'btn btn-text btn-sm', onClick: tutup }, 'Tutup')),
      u.nonaktif && Alert('info', `Dinonaktifkan${u.alasanNonaktif ? `: ${u.alasanNonaktif}` : ''}.`),
      diri ? h('p', { class: 'text-sm text-muted' }, 'Ini akunmu. Ganti password lewat menu Akun. Kamu tidak bisa menonaktifkan atau menghapus akun sendiri.') : [
        u.nonaktif
          ? h('div', { class: 'grid gap-2' }, Galat(a.galat), h('button', { class: 'btn btn-primary w-fit', disabled: a.sibuk, onClick: () => a.jalan(() => aktifkanUser(u.id)) }, 'Aktifkan kembali'))
          : h('form', { class: 'grid gap-2', noValidate: true, onSubmit: (e) => { e.preventDefault(); a.jalan(() => nonaktifkanUser({ id: u.id, alasan: k.alasan })); } },
            Field({ label: u.role === 'guru' ? 'Cabut akses / nonaktifkan: alasan' : 'Nonaktifkan akun: alasan', value: k.alasan, onInput: (e) => { k.alasan = e.target.value; } }),
            Galat(a.galat), h('button', { class: 'btn btn-ghost w-fit', disabled: a.sibuk }, 'Nonaktifkan')),
        h('form', { class: 'grid gap-2', noValidate: true, onSubmit: async (e) => {
          e.preventDefault();
          if (await r.jalan(() => resetPasswordUser({ id: u.id, pwBaru: k.pw }), 'Password sementara ditetapkan. Sampaikan ke pengguna; ia wajib menggantinya saat masuk.')) { k.pw = ''; app.perbarui(); }
        } },
          Field({ label: 'Reset password: password sementara', type: 'text', autoComplete: 'off', hint: 'Pengguna wajib menggantinya saat masuk pertama kali.', value: k.pw, onInput: (e) => { k.pw = e.target.value; } }),
          Galat(r.galat), Ok(r.ok), h('button', { class: 'btn btn-ghost w-fit', disabled: r.sibuk }, 'Reset password')),
        h('div', { class: 'grid gap-2 border-t border-line pt-3' }, Galat(hp.galat),
          h('button', { class: 'btn bg-red-600 text-white hover:bg-red-700 w-fit', onClick: async () => {
            if (confirm(`Hapus akun ${u.nama}? ${u.role === 'guru' ? 'Semua kelas milik guru ini ikut dihapus. ' : ''}Tindakan ini tidak bisa dibatalkan.`)) { if (await hp.jalan(() => hapusUser(u.id))) tutup(); }
          } }, 'Hapus akun')),
      ]);
  }

  return {
    bongkar: d.berhenti,
    vista() {
      const me = ambilUser();
      const daftar = (st.data || []).filter((u) => (!st.peran || u.role === st.peran) && (`${u.nama} ${u.email} ${u.kodeSiswa || ''}`).toLowerCase().includes(st.q.toLowerCase()));
      const terpilih = (st.data || []).find((u) => u.id === st.pilih);
      return h('div', { class: 'grid gap-5' },
        tambah(),
        h('div', { class: 'flex flex-wrap gap-3 items-end' },
          h('label', { class: 'block flex-1 min-w-[220px]' }, h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, 'Cari nama, email, atau kode siswa'),
            h('input', { class: inputCls, value: st.q, onInput: (e) => { st.q = e.target.value; app.perbarui(); } })),
          h('label', { class: 'block' }, h('span', { class: 'block text-sm font-semibold text-navy mb-1' }, 'Peran'),
            h('select', { class: inputCls, value: st.peran, onChange: (e) => { st.peran = e.target.value; app.perbarui(); } },
              h('option', { value: '' }, 'Semua'), Object.entries(PERAN).map(([k, n]) => h('option', { key: k, value: k }, n))))),
        h('div', { class: 'grid lg:grid-cols-[1.4fr_1fr] gap-5 items-start' },
          h('div', { class: 'overflow-x-auto' }, h('table', { class: 'w-full text-sm border border-line rounded-xl overflow-hidden' },
            h('caption', { class: 'sr-only' }, 'Daftar pengguna'),
            h('thead', { class: 'bg-sky text-left' }, h('tr', null, h('th', { class: 'p-3' }, 'Pengguna'), h('th', { class: 'p-3' }, 'Peran'), h('th', { class: 'p-3' }, 'Status'), h('th', { class: 'p-3' }, h('span', { class: 'sr-only' }, 'Aksi')))),
            h('tbody', null,
              daftar.length === 0 && h('tr', null, h('td', { class: 'p-3 text-muted', colSpan: 4 }, 'Tidak ada pengguna yang cocok.')),
              daftar.map((u) => h('tr', { key: u.id, class: 'border-t border-line' },
                h('td', { class: 'p-3 font-semibold' }, u.nama, me && u.id === me.id && ' (kamu)', h('div', { class: 'text-xs text-muted font-normal' }, u.email)),
                h('td', { class: 'p-3' }, PERAN[u.role]),
                h('td', { class: 'p-3' }, u.nonaktif ? Badge('merah', 'Nonaktif') : u.role === 'guru' && u.status !== 'disetujui' ? Badge('kuning', u.status) : Badge('hijau', 'Aktif')),
                h('td', { class: 'p-3 text-right' }, h('button', { class: 'btn btn-ghost btn-sm', 'aria-label': `Kelola ${u.nama}`, onClick: () => { st.pilih = u.id; app.perbarui(); } }, 'Kelola'))))))),
          terpilih && kelola(terpilih, !!me && terpilih.id === me.id)));
    },
  };
}
