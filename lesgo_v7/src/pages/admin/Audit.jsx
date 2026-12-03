import { logAudit } from '../../api';
import { useApi } from '../../lib/useApi';
import { tgl } from '../../components/ui';

export default function Audit() {
  const { data } = useApi(() => logAudit(), []);
  if (!data) return <p className="text-muted">Memuat…</p>;
  if (!data.length) return <p className="text-muted">Belum ada aktivitas admin yang tercatat.</p>;
  return (
    <div className="overflow-x-auto"><table className="w-full text-sm border border-line rounded-xl overflow-hidden">
      <caption className="sr-only">Log aktivitas admin (500 terbaru)</caption>
      <thead className="bg-sky text-left"><tr>{['Waktu', 'Admin', 'Aksi', 'Target', 'Rincian'].map((h) => <th key={h} className="p-3">{h}</th>)}</tr></thead>
      <tbody>{data.map((x) => (
        <tr key={x.id} className="border-t border-line align-top"><td className="p-3 whitespace-nowrap">{tgl(x.waktu)}</td><td className="p-3">{x.admin}</td>
          <td className="p-3 font-semibold">{x.aksi}</td><td className="p-3">{x.target}</td><td className="p-3 text-muted">{x.rincian}</td></tr>))}</tbody>
    </table></div>
  );
}
