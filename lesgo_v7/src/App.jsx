import { lazy, Suspense } from 'react';
import { HashRouter, Route, Routes } from 'react-router-dom';
import Layout from './components/Layout';
import Wajib from './components/Wajib';
import { AuthProvider } from './lib/auth';
import Home from './pages/Home';
import Masuk from './pages/Masuk';
import Daftar from './pages/Daftar';
import Akun from './pages/Akun';

// Halaman dengan editor kode dimuat saat dibuka agar beranda ringan di jaringan sekolah.
const ModulePage = lazy(() => import('./pages/ModulePage'));
const SiswaDashboard = lazy(() => import('./pages/siswa/Dashboard'));
const SiswaKelas = lazy(() => import('./pages/siswa/Kelas'));
const SiswaTugas = lazy(() => import('./pages/siswa/Tugas'));
const GuruDashboard = lazy(() => import('./pages/guru/Dashboard'));
const GuruKelas = lazy(() => import('./pages/guru/Kelas'));
const Admin = lazy(() => import('./pages/admin/Admin'));

export default function App() {
  return (
    <AuthProvider>
      <HashRouter>
        <Suspense fallback={<p className="wrap py-10 text-muted" role="status">Memuat…</p>}>
        <Routes>
          <Route element={<Layout />}>
            <Route index element={<Home />} />
            <Route path="modul/:id" element={<ModulePage />} />
            <Route path="masuk" element={<Masuk />} />
            <Route path="daftar" element={<Daftar />} />
            <Route path="akun" element={<Akun />} />
            <Route path="siswa" element={<Wajib peran="siswa"><SiswaDashboard /></Wajib>} />
            <Route path="siswa/kelas/:id" element={<Wajib peran="siswa"><SiswaKelas /></Wajib>} />
            <Route path="siswa/tugas/:id" element={<Wajib peran="siswa"><SiswaTugas /></Wajib>} />
            <Route path="guru" element={<Wajib peran="guru"><GuruDashboard /></Wajib>} />
            <Route path="guru/kelas/:id" element={<Wajib peran="guru"><GuruKelas /></Wajib>} />
            <Route path="admin" element={<Wajib peran="admin"><Admin /></Wajib>} />
            <Route path="*" element={<Home />} />
          </Route>
        </Routes>
        </Suspense>
      </HashRouter>
    </AuthProvider>
  );
}
