import { useState } from 'react';
import { aktifkanUser, daftarPengguna, hapusUser, nonaktifkanUser, resetPasswordUser, tambahAdmin } from '../../api';
import { useUser } from '../../lib/auth';
import { useApi, useAksi } from '../../lib/useApi';
import { Alert, Badge, Field, inputCls, tgl } from '../../components/ui';

const PERAN = { siswa: 'Siswa', guru: 'Guru', admin: 'Admin' };

export default function Pengguna() {
  const me = useUser();
  const { data } = useApi(() => daftarPengguna(), []);
  const [q, setQ] = useState('');
  const [peran, setPeran] = useState('');
  const [pilih, setPilih] = useState(null);
  const daftar = (data || []).filter((u) => (!peran || u.role === peran) && (`${u.nama} ${u.email} ${u.kodeSiswa || ''}`).toLowerCase().includes(q.toLowerCase()));
  const terpilih = (data || []).find((u) => u.id === pilih);

  return (
    <div className="grid gap-5">
      <TambahAdmin />
      <div className="flex flex-wrap gap-3 items-end">
        <label className="block flex-1 min-w-[220px]"><span className="block text-sm font-semibold text-navy mb-1">Cari nama, email, atau kode siswa</span>
          <input className={inputCls} value={q} onChange={(e) => setQ(e.target.value)} /></label>
        <label className="block"><span className="block text-sm font-semibold text-navy mb-1">Peran</span>
          <select className={inputCls} value={peran} onChange={(e) => setPeran(e.target.value)}><option value="">Semua</option>{Object.entries(PERAN).map(([k, n]) => <option key={k} value={k}>{n}</option>)}</select></label>
      </div>
      <div className="grid lg:grid-cols-[1.4fr_1fr] gap-5 items-start">
        <div className="overflow-x-auto"><table className="w-full text-sm border border-line rounded-xl overflow-hidden">
          <caption className="sr-only">Daftar pengguna</caption>
          <thead className="bg-sky text-left"><tr><th className="p-3">Pengguna</th><th className="p-3">Peran</th><th className="p-3">Status</th><th className="p-3"><span className="sr-only">Aksi</span></th></tr></thead>
          <tbody>{daftar.length === 0 && <tr><td className="p-3 text-muted" colSpan={4}>Tidak ada pengguna yang cocok.</td></tr>}
            {daftar.map((u) => (
              <tr key={u.id} className="border-t border-line">
                <td className="p-3 font-semibold">{u.nama}{u.id === me.id && ' (kamu)'}<div className="text-xs text-muted font-normal">{u.email}</div></td>
                <td className="p-3">{PERAN[u.role]}</td>
                <td className="p-3">{u.nonaktif ? <Badge warna="merah">Nonaktif</Badge> : u.role === 'guru' && u.status !== 'disetujui' ? <Badge warna="kuning">{u.status}</Badge> : <Badge warna="hijau">Aktif</Badge>}</td>
                <td className="p-3 text-right"><button className="btn btn-ghost btn-sm" aria-label={`Kelola ${u.nama}`} onClick={() => setPilih(u.id)}>Kelola</button></td>
              </tr>))}</tbody>
        </table></div>
        {terpilih && <Kelola key={terpilih.id} u={terpilih} diri={terpilih.id === me.id} tutup={() => setPilih(null)} />}
      </div>
    </div>
  );
}

function Kelola({ u, diri, tutup }) {
  const [alasan, setAlasan] = useState('');
  const [pw, setPw] = useState('');
  const a = useAksi(), r = useAksi(), h = useAksi();
  return (
    <aside className="panel grid gap-4" aria-label={`Kelola akun ${u.nama}`}>
      <div className="flex justify-between gap-2"><div><h3 className="text-lg font-bold">{u.nama}</h3>
        <p className="text-sm text-muted">{PERAN[u.role]} · daftar {tgl(u.dibuat)}{u.kodeSiswa ? ` · ${u.kodeSiswa}` : ''}{u.role !== 'admin' ? ` · ${u.jmlKelas} kelas` : ''}</p></div>
        <button className="btn btn-text btn-sm" onClick={tutup}>Tutup</button></div>
      {u.nonaktif && <Alert jenis="info">Dinonaktifkan{u.alasanNonaktif ? `: ${u.alasanNonaktif}` : ''}.</Alert>}
      {diri ? <p className="text-sm text-muted">Ini akunmu. Ganti password lewat menu Akun. Kamu tidak bisa menonaktifkan atau menghapus akun sendiri.</p> : (
        <>
          {u.nonaktif ? (
            <div className="grid gap-2"><Alert>{a.galat}</Alert><button className="btn btn-primary w-fit" disabled={a.sibuk} onClick={() => a.jalan(() => aktifkanUser(u.id))}>Aktifkan kembali</button></div>
          ) : (
            <form className="grid gap-2" onSubmit={(e) => { e.preventDefault(); a.jalan(() => nonaktifkanUser({ id: u.id, alasan })); }} noValidate>
              <Field label={u.role === 'guru' ? 'Cabut akses / nonaktifkan: alasan' : 'Nonaktifkan akun: alasan'} value={alasan} onChange={(e) => setAlasan(e.target.value)} />
              <Alert>{a.galat}</Alert><button className="btn btn-ghost w-fit" disabled={a.sibuk}>Nonaktifkan</button>
            </form>
          )}
          <form className="grid gap-2" onSubmit={async (e) => { e.preventDefault(); if (await r.jalan(() => resetPasswordUser({ id: u.id, pwBaru: pw }), 'Password sementara ditetapkan. Sampaikan ke pengguna; ia wajib menggantinya saat masuk.')) setPw(''); }} noValidate>
            <Field label="Reset password: password sementara" type="text" autoComplete="off" hint="Pengguna wajib menggantinya saat masuk pertama kali." value={pw} onChange={(e) => setPw(e.target.value)} />
            <Alert>{r.galat}</Alert><Alert jenis="ok">{r.ok}</Alert><button className="btn btn-ghost w-fit" disabled={r.sibuk}>Reset password</button>
          </form>
          <div className="grid gap-2 border-t border-line pt-3"><Alert>{h.galat}</Alert>
            <button className="btn bg-red-600 text-white hover:bg-red-700 w-fit" onClick={async () => { if (confirm(`Hapus akun ${u.nama}? ${u.role === 'guru' ? 'Semua kelas milik guru ini ikut dihapus. ' : ''}Tindakan ini tidak bisa dibatalkan.`)) { if (await h.jalan(() => hapusUser(u.id))) tutup(); } }}>Hapus akun</button></div>
        </>
      )}
    </aside>
  );
}

function TambahAdmin() {
  const [buka, setBuka] = useState(false);
  const [f, setF] = useState({ nama: '', email: '', pw: '' });
  const { galat, ok, sibuk, jalan } = useAksi();
  if (!buka) return <button className="btn btn-primary w-fit" onClick={() => setBuka(true)}>Tambah admin</button>;
  return (
    <form className="panel grid gap-3" noValidate onSubmit={async (e) => { e.preventDefault(); if (await jalan(() => tambahAdmin(f), 'Admin ditambahkan. Ia wajib mengganti password sementara saat masuk.')) setF({ nama: '', email: '', pw: '' }); }}>
      <h2 className="text-xl font-bold">Tambah admin</h2>
      <div className="grid sm:grid-cols-3 gap-3">
        <Field label="Nama" value={f.nama} onChange={(e) => setF({ ...f, nama: e.target.value })} required />
        <Field label="Email" type="email" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
        <Field label="Password sementara" autoComplete="off" value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} required />
      </div>
      <Alert>{galat}</Alert><Alert jenis="ok">{ok}</Alert>
      <div className="flex gap-2"><button className="btn btn-primary" disabled={sibuk}>Simpan admin</button><button type="button" className="btn btn-text" onClick={() => setBuka(false)}>Tutup</button></div>
    </form>
  );
}
