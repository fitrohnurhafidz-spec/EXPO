import { useState } from 'react';
import { ringkasanAdmin } from '../../api';
import { useApi } from '../../lib/useApi';
import { Tabs } from '../../components/ui';
import Ringkasan from './Ringkasan';
import Verifikasi from './Verifikasi';
import Pengguna from './Pengguna';
import KelasAdmin from './KelasAdmin';
import Konten from './Konten';
import Audit from './Audit';

export default function Admin() {
  const [tab, setTab] = useState('ringkasan');
  const { data: r } = useApi(() => ringkasanAdmin(), []);
  return (
    <section className="wrap py-10">
      <h1 className="text-3xl font-extrabold">Panel admin</h1>
      <p className="text-muted mb-5">Kelola verifikasi guru, akun, kelas, dan konten LesGo.</p>
      <Tabs tab={tab} setTab={setTab} daftar={[['ringkasan', 'Ringkasan', 0], ['verifikasi', 'Verifikasi guru', r ? r.guruMenunggu : 0], ['pengguna', 'Pengguna', 0], ['kelas', 'Kelas', 0], ['konten', 'Konten modul', 0], ['audit', 'Log audit', 0]]} />
      {tab === 'ringkasan' && <Ringkasan r={r} buka={setTab} />}
      {tab === 'verifikasi' && <Verifikasi />}
      {tab === 'pengguna' && <Pengguna />}
      {tab === 'kelas' && <KelasAdmin />}
      {tab === 'konten' && <Konten />}
      {tab === 'audit' && <Audit />}
    </section>
  );
}
