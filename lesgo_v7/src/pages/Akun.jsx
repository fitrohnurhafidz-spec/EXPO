import { useState } from 'react';
import { Navigate } from 'react-router-dom';
import { ubahPassword } from '../api';
import { rumahPeran, useUser } from '../lib/auth';
import { useAksi } from '../lib/useApi';
import { Alert, Field } from '../components/ui';

export default function Akun() {
  const user = useUser();
  const { galat, ok, sibuk, jalan } = useAksi();
  const [f, setF] = useState({ lama: '', baru: '', ulang: '' });
  if (!user) return <Navigate to="/masuk" replace />;

  return (
    <section className="wrap py-10 grid gap-6 max-w-xl">
      <div><h1 className="text-3xl font-extrabold">Akun saya</h1>
        <p className="text-muted">{user.nama} · {user.email} · {user.role}</p></div>
      {user.wajibGantiPw && <Alert jenis="info">Password-mu bersifat sementara. Ganti dengan password baru sebelum melanjutkan.</Alert>}
      <form className="panel grid gap-4" noValidate onSubmit={async (e) => {
        e.preventDefault();
        if (await jalan(() => ubahPassword(f), 'Password berhasil diganti.')) setF({ lama: '', baru: '', ulang: '' });
      }}>
        <h2 className="text-xl font-bold">Ganti password</h2>
        <Field label="Password saat ini" type="password" autoComplete="current-password" value={f.lama} onChange={(e) => setF({ ...f, lama: e.target.value })} required />
        <Field label="Password baru" type="password" autoComplete="new-password" hint="Minimal 6 karakter, berbeda dari yang lama." value={f.baru} onChange={(e) => setF({ ...f, baru: e.target.value })} required />
        <Field label="Ulangi password baru" type="password" autoComplete="new-password" value={f.ulang} onChange={(e) => setF({ ...f, ulang: e.target.value })} required />
        <Alert>{galat}</Alert><Alert jenis="ok">{ok}</Alert>
        <button className="btn btn-primary w-fit" disabled={sibuk}>Simpan password</button>
      </form>
      {!user.wajibGantiPw && <a className="text-brand font-semibold" href={'#' + rumahPeran(user)}>← Ke dashboard</a>}
    </section>
  );
}
