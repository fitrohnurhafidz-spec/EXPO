import { ELEMEN, ELEMEN_DESKRIPSI } from '../data/modules';

/* Pilihan indikator kurikulum (elemen KKA): boleh lebih dari satu. */
export default function PilihIndikator({ value, onChange, legend, hint }) {
  const toggle = (k) => onChange(value.includes(k) ? value.filter((x) => x !== k) : [...value, k]);
  return (
    <fieldset>
      <legend className="text-sm font-semibold text-navy mb-1">{legend}</legend>
      <div className="grid md:grid-cols-3 gap-3">
        {Object.keys(ELEMEN).map((k) => (
          <label key={k} className={`cursor-pointer border-2 rounded-xl p-3 flex gap-2.5 items-start focus-within:outline focus-within:outline-[3px] focus-within:outline-brand ${value.includes(k) ? 'border-brand bg-sky' : 'border-line hover:border-brand'}`}>
            <input type="checkbox" className="mt-1 w-4 h-4 accent-[#1f5fe0] shrink-0" checked={value.includes(k)} onChange={() => toggle(k)} />
            <span><span className="block font-bold text-navy text-sm">{ELEMEN[k]}</span><span className="block text-xs text-muted">{ELEMEN_DESKRIPSI[k]}</span></span>
          </label>
        ))}
      </div>
      {hint && <span className="block text-xs text-muted mt-1">{hint}</span>}
    </fieldset>
  );
}

/* Label ringkas indikator yang dipilih sebuah kelas. */
export function IndikatorTags({ daftar = [] }) {
  return (
    <ul className="flex flex-wrap gap-1.5 list-none p-0 m-0" aria-label="Indikator kurikulum kelas">
      {daftar.map((k) => <li key={k} className="text-xs font-semibold text-navy bg-sky rounded-md px-2 py-0.5">{ELEMEN[k]}</li>)}
    </ul>
  );
}
