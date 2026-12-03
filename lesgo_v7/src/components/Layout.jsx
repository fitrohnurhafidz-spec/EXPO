import { Link, Outlet, useLocation } from 'react-router-dom';
import { useEffect, useRef } from 'react';
import { useKonten } from '../lib/konten';
import { useOnline } from '../lib/store';
import { useUser, rumahPeran } from '../lib/auth';
import { keluar } from '../api';

const JUDUL = [[/^\/masuk/, 'Masuk'], [/^\/daftar/, 'Daftar'], [/^\/siswa\/tugas/, 'Tugas'], [/^\/siswa\/kelas/, 'Kelas'],
  [/^\/siswa/, 'Dashboard siswa'], [/^\/guru\/kelas/, 'Kelola kelas'], [/^\/guru/, 'Dashboard guru'], [/^\/admin/, 'Verifikasi guru'], [/^\/$/, 'Belajar Coding dan AI']];

export default function Layout() {
  const online = useOnline();
  const user = useUser();
  const { cariModul } = useKonten();
  const { pathname } = useLocation();
  const awal = useRef(true);
  useEffect(() => {
    window.scrollTo(0, 0);
    const modul = /^\/modul\/(.+)$/.exec(pathname);
    const judul = modul ? cariModul(modul[1])?.judul : JUDUL.find(([re]) => re.test(pathname))?.[1];
    document.title = (judul ? judul + ' — ' : '') + 'LesGo';
    if (awal.current) { awal.current = false; return; }
    document.getElementById('utama')?.focus({ preventScroll: true }); // pembaca layar tahu halaman berganti
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pathname]);

  return (
    <>
      <a href="#utama" onClick={(e) => { e.preventDefault(); document.getElementById('utama')?.focus(); }}
         className="absolute -left-[999px] focus:left-0 top-0 bg-navy text-white px-4 py-2 z-50">Lewati ke konten</a>
      <header className="sticky top-0 z-20 bg-white/95 backdrop-blur border-b border-line">
        <div className="wrap flex items-center gap-6 h-16">
          <Link to="/" className="flex items-center gap-2 no-underline text-navy font-extrabold text-xl" aria-label="LesGo, ke beranda">
            <span className="bg-brand text-white font-mono text-sm px-2 py-1 rounded-lg" aria-hidden="true">&lt;/&gt;</span>
            LesGo
          </Link>
          <nav className="hidden md:flex gap-6 ml-auto" aria-label="Navigasi utama">
            {[['jenjang', 'Jenjang'], ['modul', 'Modul'], ['indikator', 'Indikator kurikulum']].map(([id, nama]) => (
              <Link key={id} to="/" state={{ gulir: id }} className="no-underline text-ink font-semibold text-[0.95rem] border-b-2 border-transparent hover:text-brand hover:border-brand py-1">{nama}</Link>
            ))}
          </nav>
          <div className="flex items-center gap-2 ml-auto md:ml-0">
            {user ? (
              <>
                <Link to={rumahPeran(user)} className="btn btn-ghost btn-sm" aria-label={`Dashboard ${user.nama}`}>Dashboard</Link>
                <Link to="/akun" className="btn btn-text btn-sm">Akun</Link>
                <button className="btn btn-text btn-sm" onClick={() => keluar()}>Keluar</button>
              </>
            ) : (
              <>
                <Link to="/masuk" className="btn btn-ghost btn-sm">Masuk</Link>
                <Link to="/daftar" className="btn btn-primary btn-sm">Daftar</Link>
              </>
            )}
          </div>
          <span role="status" className={`text-xs font-semibold px-3 py-1 rounded-full ${online ? 'text-emerald-700 bg-emerald-50' : 'text-navy bg-amber-200'}`}>
            {online ? 'Online' : 'Mode offline'}
          </span>
        </div>
      </header>
      <main id="utama" tabIndex={-1} className="outline-none"><Outlet /></main>
      <footer className="bg-navy text-blue-100 py-8 text-sm">
        <div className="wrap">
          <p className="mb-1"><strong className="text-white">LesGo</strong> — platform belajar coding dan AI untuk SD, SMP, dan SMA.</p>
          <p className="text-blue-300">Draf pemetaan indikator mengacu pada Capaian Pembelajaran Koding dan KA (Kemendikdasmen). Validasi ulang sebelum dipakai resmi.</p>
        </div>
      </footer>
    </>
  );
}
