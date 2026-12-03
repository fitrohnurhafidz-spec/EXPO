import { useState } from 'react';
import { Link, Navigate, useNavigate } from 'react-router-dom';
import { masuk } from '../api';
import { rumahPeran, useUser } from '../lib/auth';
import { useAksi } from '../lib/useApi';
import { Alert, Field } from '../components/ui';

const DEMO = import.meta.env.VITE_MODE_DEMO !== 'false'; // set false saat memakai backend sungguhan

export default function Masuk() {
  const user = useUser();
  const nav = useNavigate();
  const { galat, sibuk, jalan } = useAksi();
  const [f, setF] = useState({ email: '', pw: '' });
  if (user) return <Navigate to={rumahPeran(user)} replace />;

  const kirim = async (e) => {
    e.preventDefault();
    let u;
    if (await jalan(async () => { u = await masuk(f); })) nav(rumahPeran(u));
  };
  return (
    <section className="wrap py-14 grid place-items-center">
      <form onSubmit={kirim} className="panel w-full max-w-md grid gap-4" noValidate>
        <h1 className="text-3xl font-extrabold">Masuk</h1>
        <Field label="Email" type="email" autoComplete="username" value={f.email} onChange={(e) => setF({ ...f, email: e.target.value })} required />
        <Field label="Password" type="password" autoComplete="current-password" value={f.pw} onChange={(e) => setF({ ...f, pw: e.target.value })} required />
        <Alert>{galat}</Alert>
        <button className="btn btn-primary" disabled={sibuk}>Masuk</button>
        <p className="text-sm text-muted">Belum punya akun? <Link to="/daftar?peran=siswa" className="text-brand font-semibold">Daftar sebagai siswa</Link> atau <Link to="/daftar?peran=guru" className="text-brand font-semibold">guru</Link>.</p>
        {DEMO && <p className="text-xs text-muted bg-sky rounded-lg p-3">Mode demo: data tersimpan di browser ini. Akun admin demo: <code>admin@lesgo.id</code> / <code>admin123</code>. Buka tab berbeda untuk mencoba guru, siswa, dan admin bersamaan.</p>}
      </form>
    </section>
  );
}
