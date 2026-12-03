import { daftarKelasAdmin, hapusKelasAdmin } from '../../api';
import { useApi, useAksi } from '../../lib/useApi';
import { Alert, Badge, tgl } from '../../components/ui';
import { ELEMEN, JENJANG } from '../../data/modules';

export default function KelasAdmin() {
  const { data } = useApi(() => daftarKelasAdmin(), []);
  const { galat, jalan } = useAksi();
  if (!data) return <p className="text-muted">Memuat…</p>;
  if (!data.length) return <p className="text-muted">Belum ada kelas.</p>;
  return (
    <div className="grid gap-3">
      <Alert>{galat}</Alert>
      <div className="overflow-x-auto"><table className="w-full text-sm border border-line rounded-xl overflow-hidden">
        <caption className="sr-only">Daftar semua kelas</caption>
        <thead className="bg-sky text-left"><tr>{['Kelas', 'Guru', 'Jenjang', 'Indikator', 'Siswa', ''].map((h) => <th key={h} className="p-3">{h || <span className="sr-only">Aksi</span>}</th>)}</tr></thead>
        <tbody>{data.map((k) => (
          <tr key={k.id} className="border-t border-line align-top">
            <td className="p-3 font-semibold">{k.nama}<div className="text-xs text-muted font-normal">Kode {k.kode} · {tgl(k.dibuat)}</div></td>
            <td className="p-3">{k.guru}</td><td className="p-3"><Badge>{JENJANG[k.jenjang].nama}</Badge></td>
            <td className="p-3 text-xs">{(k.indikator || []).map((i) => ELEMEN[i]).join(', ')}</td>
            <td className="p-3">{k.aktif} aktif{k.menunggu ? `, ${k.menunggu} menunggu` : ''}<div className="text-xs text-muted">{k.tugas} soal</div></td>
            <td className="p-3 text-right"><button className="btn btn-text btn-sm text-red-700" aria-label={`Hapus kelas ${k.nama}`} onClick={() => { if (confirm(`Hapus kelas "${k.nama}"? Semua siswa keluar otomatis dan soal serta nilai ikut terhapus.`)) jalan(() => hapusKelasAdmin(k.id)); }}>Hapus</button></td>
          </tr>))}</tbody>
      </table></div>
    </div>
  );
}
