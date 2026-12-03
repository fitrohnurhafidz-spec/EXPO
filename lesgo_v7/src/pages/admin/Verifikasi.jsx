import { useState } from 'react';
import { daftarGuruAdmin, putuskanGuru } from '../../api';
import { useApi, useAksi } from '../../lib/useApi';
import { Alert, Area, Badge, Tabs, tgl } from '../../components/ui';
import { JENJANG, ELEMEN } from '../../data/modules';

const CEK = [['identitas', 'Identitas guru sesuai (NIP/NUPTK valid)'], ['sekolah', 'Sekolah benar-benar ada dan guru terdaftar di sana'], ['kontak', 'Kontak (email dan HP) bisa dihubungi']];
const WARNA = { menunggu: 'kuning', perbaikan: 'kuning', disetujui: 'hijau', ditolak: 'merah' };
const NAMA = { menunggu: 'Menunggu', perbaikan: 'Perlu perbaikan', disetujui: 'Disetujui', ditolak: 'Ditolak' };

export default function Verifikasi() {
  const { data } = useApi(() => daftarGuruAdmin(), []);
  const [tab, setTab] = useState('menunggu');
  const jml = (s) => (data || []).filter((g) => g.status === s).length;
  const daftar = (data || []).filter((g) => g.status === tab);
  return (
    <div>
      <Tabs tab={tab} setTab={setTab} daftar={[['menunggu', 'Menunggu', jml('menunggu')], ['perbaikan', 'Perlu perbaikan', 0], ['disetujui', 'Disetujui', 0], ['ditolak', 'Ditolak', 0]]} />
      {daftar.length === 0 ? <p className="text-muted">Tidak ada akun pada kategori ini.</p> : <div className="grid gap-4">{daftar.map((g) => <Kartu key={g.id} g={g} />)}</div>}
    </div>
  );
}

function Kartu({ g }) {
  const [cek, setCek] = useState({ identitas: false, sekolah: false, kontak: false });
  const [alasan, setAlasan] = useState('');
  const { galat, sibuk, jalan } = useAksi();
  const v = g.verifikasi;
  const aksi = (a) => jalan(() => putuskanGuru({ id: g.id, aksi: a, cek, alasan }));
  return (
    <article className="panel grid gap-3">
      <div className="flex flex-wrap justify-between gap-2">
        <div><h2 className="text-xl font-bold">{g.nama}</h2><p className="text-sm text-muted">{g.email} · daftar {tgl(g.dibuat)}</p></div>
        <Badge warna={WARNA[g.status]}>{NAMA[g.status]}</Badge>
      </div>
      <dl className="grid sm:grid-cols-2 gap-x-6 gap-y-1 text-sm">
        <div><dt className="inline font-semibold">NIP/NUPTK: </dt><dd className="inline">{v.nip}</dd></div>
        <div><dt className="inline font-semibold">Sekolah: </dt><dd className="inline">{v.sekolah}</dd></div>
        <div><dt className="inline font-semibold">HP: </dt><dd className="inline">{v.hp}</dd></div>
        {v.keterangan && <div className="sm:col-span-2"><dt className="inline font-semibold">Keterangan: </dt><dd className="inline">{v.keterangan}</dd></div>}
        {g.kelasAwal && <div className="sm:col-span-2"><dt className="inline font-semibold">Kelas disiapkan: </dt><dd className="inline">{g.kelasAwal.nama} ({JENJANG[g.kelasAwal.jenjang]?.nama || '-'}, {g.kelasAwal.kode}) · {(g.kelasAwal.indikator || []).map((k) => ELEMEN[k]).join(', ')}</dd></div>}
      </dl>
      {g.status === 'menunggu' && (
        <>
          <fieldset className="grid gap-2 border border-line rounded-xl p-3">
            <legend className="text-sm font-semibold text-navy px-1">Checklist verifikasi (semua wajib untuk menyetujui)</legend>
            {CEK.map(([k, n]) => (
              <label key={k} className="flex items-center gap-2 text-sm"><input type="checkbox" checked={cek[k]} onChange={(e) => setCek({ ...cek, [k]: e.target.checked })} className="w-4 h-4 accent-[#1f5fe0]" />{n}</label>
            ))}
          </fieldset>
          <Area label="Catatan (wajib untuk meminta perbaikan atau menolak)" value={alasan} onChange={(e) => setAlasan(e.target.value)} rows={2} />
          <Alert>{galat}</Alert>
          <div className="flex flex-wrap gap-2">
            <button className="btn btn-primary" disabled={sibuk} onClick={() => aksi('setuju')}>Setujui</button>
            <button className="btn btn-ghost" disabled={sibuk} onClick={() => aksi('perbaikan')}>Minta perbaikan</button>
            <button className="btn btn-ghost text-red-700 border-red-300" disabled={sibuk} onClick={() => aksi('tolak')}>Tolak</button>
          </div>
        </>
      )}
      {g.status === 'perbaikan' && <p className="text-sm"><strong>Catatan perbaikan:</strong> {g.alasan} — menunggu guru mengajukan ulang.</p>}
      {g.status === 'ditolak' && (
        <>
          <p className="text-sm"><strong>Alasan:</strong> {g.alasan}</p>
          <Alert>{galat}</Alert>
          <button className="btn btn-ghost w-fit" disabled={sibuk} onClick={() => aksi('buka')}>Buka kembali pengajuan</button>
        </>
      )}
    </article>
  );
}
