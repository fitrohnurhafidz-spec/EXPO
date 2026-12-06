import { h } from '../../lib/vdom.js';
import { daftarGuruAdmin, putuskanGuru } from '../../api/index.js';
import { ikutData } from '../../lib/data.js';
import { buatAksi } from '../../lib/aksi.js';
import { Area, Badge, Galat, Tabs, tgl } from '../../lib/ui.js';
import { JENJANG, ELEMEN } from '../../data/modules.js';

const CEK = [['identitas', 'Identitas guru (nama dan email) sesuai'], ['sekolah', 'Sekolah benar-benar ada dan guru terdaftar di sana'], ['kontak', 'Kontak (email dan HP) bisa dihubungi']];
const WARNA = { menunggu: 'kuning', perbaikan: 'kuning', disetujui: 'hijau', ditolak: 'merah' };
const NAMA = { menunggu: 'Menunggu', perbaikan: 'Perlu perbaikan', disetujui: 'Disetujui', ditolak: 'Ditolak' };

export function buatVerifikasi(app) {
  const st = { data: null, tab: 'menunggu' };
  const d = ikutData(() => daftarGuruAdmin(), (s) => { st.data = s.data; app.perbarui(); });

  function kartu(g) {
    // Status centang/catatan tiap kartu bertahan selama kartunya masih tampil.
    const k = app.ambil('kartu:' + g.id, () => ({ cek: { identitas: false, sekolah: false, kontak: false }, alasan: '', a: buatAksi(app.perbarui) }));
    const v = g.verifikasi;
    const aksi = (x) => k.a.jalan(() => putuskanGuru({ id: g.id, aksi: x, cek: k.cek, alasan: k.alasan }));
    return h('article', { key: g.id, class: 'panel grid gap-3' },
      h('div', { class: 'flex flex-wrap justify-between gap-2' },
        h('div', null, h('h2', { class: 'text-xl font-bold' }, g.nama), h('p', { class: 'text-sm text-muted' }, g.email, ' · daftar ', tgl(g.dibuat))),
        Badge(WARNA[g.status], NAMA[g.status])),
      h('dl', { class: 'grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm' },
        v.nip && h('div', null, h('dt', { class: 'inline font-semibold' }, 'NIP/NUPTK (data lama): '), h('dd', { class: 'inline' }, v.nip)),
        h('div', null, h('dt', { class: 'inline font-semibold' }, 'Sekolah: '), h('dd', { class: 'inline' }, v.sekolah)),
        h('div', null, h('dt', { class: 'inline font-semibold' }, 'HP: '), h('dd', { class: 'inline' }, v.hp)),
        v.keterangan && h('div', { class: 'sm:col-span-2' }, h('dt', { class: 'inline font-semibold' }, 'Keterangan: '), h('dd', { class: 'inline' }, v.keterangan)),
        g.kelasAwal && h('div', { class: 'sm:col-span-2' }, h('dt', { class: 'inline font-semibold' }, 'Kelas disiapkan: '),
          h('dd', { class: 'inline' }, g.kelasAwal.nama, ' (', (JENJANG[g.kelasAwal.jenjang] || {}).nama || '-', ', ID kelas ', g.kelasAwal.kode, ') · ', (g.kelasAwal.indikator || []).map((x) => ELEMEN[x]).join(', ')))),
      g.status === 'menunggu' && [
        h('fieldset', { class: 'grid gap-2 border border-line rounded-xl p-3' },
          h('legend', { class: 'text-sm font-semibold text-navy px-1' }, 'Checklist verifikasi (semua wajib untuk menyetujui)'),
          CEK.map(([c, n]) => h('label', { key: c, class: 'flex items-center gap-2 text-sm' },
            h('input', { type: 'checkbox', checked: k.cek[c], onChange: (e) => { k.cek = { ...k.cek, [c]: e.target.checked }; app.perbarui(); }, class: 'w-4 h-4 accent-[#1f5fe0]' }), n))),
        Area({ label: 'Catatan (wajib untuk meminta perbaikan atau menolak)', value: k.alasan, onInput: (e) => { k.alasan = e.target.value; }, rows: 2 }),
        Galat(k.a.galat),
        h('div', { class: 'flex flex-wrap gap-2' },
          h('button', { class: 'btn btn-primary', disabled: k.a.sibuk, onClick: () => aksi('setuju') }, 'Setujui'),
          h('button', { class: 'btn btn-ghost', disabled: k.a.sibuk, onClick: () => aksi('perbaikan') }, 'Minta perbaikan'),
          h('button', { class: 'btn btn-ghost text-red-700 border-red-300', disabled: k.a.sibuk, onClick: () => aksi('tolak') }, 'Tolak')),
      ],
      g.status === 'perbaikan' && h('p', { class: 'text-sm' }, h('strong', null, 'Catatan perbaikan:'), ' ', g.alasan, ' — menunggu guru mengajukan ulang.'),
      g.status === 'ditolak' && [
        h('p', { class: 'text-sm' }, h('strong', null, 'Alasan:'), ' ', g.alasan),
        Galat(k.a.galat),
        h('button', { class: 'btn btn-ghost w-fit', disabled: k.a.sibuk, onClick: () => aksi('buka') }, 'Buka kembali pengajuan'),
      ]);
  }

  return {
    bongkar: d.berhenti,
    vista() {
      const data = st.data || [];
      const jml = (s) => data.filter((g) => g.status === s).length;
      const daftar = data.filter((g) => g.status === st.tab);
      return h('div', null,
        Tabs({ tab: st.tab, setTab: (k) => { st.tab = k; app.perbarui(); }, daftar: [['menunggu', 'Menunggu', jml('menunggu')], ['perbaikan', 'Perlu perbaikan', 0], ['disetujui', 'Disetujui', 0], ['ditolak', 'Ditolak', 0]] }),
        daftar.length === 0 ? h('p', { class: 'text-muted' }, 'Tidak ada akun pada kategori ini.') : h('div', { class: 'grid gap-4' }, daftar.map(kartu)));
    },
  };
}
