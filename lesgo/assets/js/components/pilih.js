import { h } from '../lib/vdom.js';
import { ELEMEN, ELEMEN_DESKRIPSI, JENJANG } from '../data/modules.js';

/* Pilihan satu jenjang (SD/SMP/SMA) berbentuk kartu radio. */
export function PilihJenjang({ name, value, onChange, legend, hint }) {
  return h('fieldset', null,
    h('legend', { class: 'text-sm font-semibold text-navy mb-1' }, legend),
    h('div', { class: 'grid grid-cols-3 gap-3' },
      Object.entries(JENJANG).map(([k, j]) => h('label', {
        key: k,
        class: `cursor-pointer border-2 rounded-xl p-3 text-center focus-within:outline focus-within:outline-[3px] focus-within:outline-brand ${value === k ? 'border-brand bg-sky' : 'border-line hover:border-brand'}`,
      },
      h('input', { type: 'radio', name, value: k, checked: value === k, onChange: (e) => onChange(e.target.value), class: 'sr-only' }),
      h('span', { class: 'block text-xl font-extrabold text-navy' }, j.nama),
      h('span', { class: 'block text-xs text-muted' }, j.kelas)))),
    hint && h('span', { class: 'block text-xs text-muted mt-1' }, hint));
}

/* Pilihan indikator kurikulum (elemen KKA): boleh lebih dari satu. */
export function PilihIndikator({ value, onChange, legend, hint }) {
  const toggle = (k) => onChange(value.includes(k) ? value.filter((x) => x !== k) : [...value, k]);
  return h('fieldset', null,
    h('legend', { class: 'text-sm font-semibold text-navy mb-1' }, legend),
    h('div', { class: 'grid md:grid-cols-3 gap-3' },
      Object.keys(ELEMEN).map((k) => h('label', {
        key: k,
        class: `cursor-pointer border-2 rounded-xl p-3 flex gap-2.5 items-start focus-within:outline focus-within:outline-[3px] focus-within:outline-brand ${value.includes(k) ? 'border-brand bg-sky' : 'border-line hover:border-brand'}`,
      },
      h('input', { type: 'checkbox', class: 'mt-1 w-4 h-4 accent-[#1f5fe0] shrink-0', checked: value.includes(k), onChange: () => toggle(k) }),
      h('span', null, h('span', { class: 'block font-bold text-navy text-sm' }, ELEMEN[k]), h('span', { class: 'block text-xs text-muted' }, ELEMEN_DESKRIPSI[k]))))),
    hint && h('span', { class: 'block text-xs text-muted mt-1' }, hint));
}

/* Label ringkas indikator yang dipilih sebuah kelas. */
export function IndikatorTags(daftar = []) {
  return h('ul', { class: 'flex flex-wrap gap-1.5 list-none p-0 m-0', 'aria-label': 'Indikator kurikulum kelas' },
    daftar.map((k) => h('li', { key: k, class: 'text-xs font-semibold text-navy bg-sky rounded-md px-2 py-0.5' }, ELEMEN[k])));
}
