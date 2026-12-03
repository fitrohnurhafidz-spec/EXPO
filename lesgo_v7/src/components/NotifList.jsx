import { hapusNotif } from '../api';

export default function NotifList({ daftar = [] }) {
  if (!daftar.length) return null;
  return (
    <div className="grid gap-2" aria-label="Notifikasi">
      {daftar.map((n) => (
        <div key={n.id} className="flex items-start justify-between gap-3 bg-sky border border-line rounded-lg px-4 py-2.5 text-sm">
          <span>{n.teks}</span>
          <button className="text-brand font-semibold shrink-0 underline" aria-label="Tutup notifikasi" onClick={() => hapusNotif(n.id)}>Tutup</button>
        </div>
      ))}
    </div>
  );
}
