import { h, buatApp } from '../lib/vdom.js';
import { Tautan } from '../lib/nav.js';
import { sampai, dengarkan } from '../lib/siklus.js';
import { ELEMEN, ELEMEN_DESKRIPSI, JENJANG } from '../data/modules.js';
import { modulGabung } from '../lib/konten.js';
import { ambilSelesai, EVENT_PROGRES } from '../lib/store.js';

const gulirKe = (id) => { const el = document.getElementById(id); if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' }); };

export default function Home(main, ctx) {
  const st = { pilih: '' };

  function vista() {
    const MODUL = modulGabung();
    const selesai = ambilSelesai();
    const { pilih } = st;
    const tampil = pilih ? MODUL.filter((m) => m.jenjang === pilih) : MODUL;
    const jml = (k) => MODUL.filter((m) => m.jenjang === k).length;
    const hitung = MODUL.filter((m) => selesai.includes(m.id)).length;

    return [
      h('section', { class: 'bg-gradient-to-br from-navy to-brand text-white py-16 sm:py-20' },
        h('div', { class: 'wrap grid md:grid-cols-[1.1fr_.9fr] gap-12 items-center' },
          h('div', null,
            h('h1', { class: 'text-white text-4xl sm:text-5xl font-extrabold tracking-tight' }, 'Tulis kode pertamamu, lihat hasilnya langsung.'),
            h('p', { class: 'text-lg text-blue-100 max-w-xl mt-4' }, 'LesGo memandu siswa SD, SMP, dan SMA belajar coding dan kecerdasan artifisial lewat modul singkat dengan editor kode di halaman yang sama.'),
            h('div', { class: 'flex flex-wrap gap-3 mt-6' },
              h('button', { class: 'btn bg-white text-navy hover:bg-sky', onClick: () => gulirKe('jenjang') }, 'Pilih jenjang'),
              Tautan('/modul/sd-1', { class: 'btn border-white/70 text-white hover:bg-white/10' }, 'Coba modul sampel'))),
          h('div', { class: 'bg-white text-ink rounded-2xl shadow-2xl overflow-hidden', 'aria-label': 'Contoh editor LesGo' },
            h('div', { class: 'flex items-center gap-1.5 px-4 py-2.5 bg-sky border-b border-line' },
              [0, 1, 2].map((i) => h('span', { key: i, class: 'w-2.5 h-2.5 rounded-full bg-blue-300' })),
              h('em', { class: 'ml-2 not-italic text-xs text-muted font-mono' }, 'robot.js')),
            h('pre', { class: 'm-0 p-4 font-mono text-sm leading-7 overflow-x-auto' },
              h('code', { class: '!bg-transparent !p-0' },
                h('span', { class: 'text-slate-500' }, '// Robot sapa'), '\n',
                h('span', { class: 'text-brand' }, 'console'), '.log(', h('span', { class: 'text-teal-700' }, '"Halo!"'), ');\n',
                h('span', { class: 'text-brand' }, 'console'), '.log(', h('span', { class: 'text-teal-700' }, '"Namaku Robot"'), ');')),
            h('div', { class: 'bg-mist border-t border-line px-4 py-3 font-mono text-sm' },
              h('small', { class: 'block font-sans font-bold text-muted mb-1' }, 'Hasil'),
              h('div', null, 'Halo!'), h('div', null, 'Namaku Robot'))))),

      h('section', { class: 'py-16', id: 'jenjang' },
        h('div', { class: 'wrap' },
          h('h2', { class: 'text-3xl font-bold' }, 'Pilih jenjangmu'),
          h('p', { class: 'text-muted' }, 'Materi disusun bertingkat sesuai kemampuan kognitif tiap jenjang.'),
          h('div', { class: 'grid md:grid-cols-3 gap-4 mt-6', role: 'group', 'aria-label': 'Jenjang' },
            Object.entries(JENJANG).map(([k, j]) => {
              const aktif = pilih === k;
              return h('button', {
                key: k, type: 'button', 'aria-pressed': aktif,
                onClick: () => { st.pilih = aktif ? '' : k; if (!aktif) gulirKe('modul'); app.perbarui(); },
                class: `text-left grid gap-1 p-5 rounded-2xl border-2 transition-colors cursor-pointer ${aktif ? 'border-brand bg-sky' : 'border-line bg-white hover:border-brand'}`,
              },
              h('span', { class: 'w-11 h-11 rounded-xl bg-brand text-white font-extrabold text-xl grid place-items-center mb-1', 'aria-hidden': 'true' }, j.ikon),
              h('span', { class: 'text-2xl font-extrabold text-navy' }, j.nama),
              h('span', { class: 'font-semibold text-brand text-sm' }, j.kelas, ' · ', j.fase),
              h('span', { class: 'text-muted text-[0.95rem]' }, j.metode),
              h('span', { class: 'mt-2 font-bold text-sm text-navy' }, jml(k), ' modul'));
            })))),

      h('section', { class: 'py-16 bg-mist border-y border-line', id: 'modul' },
        h('div', { class: 'wrap' },
          h('div', { class: 'flex flex-wrap justify-between items-end gap-4 mb-6' },
            h('div', null,
              h('h2', { class: 'text-3xl font-bold' }, pilih ? `Modul ${JENJANG[pilih].nama}` : 'Daftar modul'),
              h('p', { class: 'text-muted' }, pilih ? `${tampil.length} modul tersedia. Klik jenjang yang sama untuk menampilkan semua.` : 'Pilih jenjang di atas untuk menyaring modul.')),
            h('div', { class: 'min-w-[220px] text-sm font-semibold text-navy', 'aria-live': 'polite' },
              hitung, ' dari ', MODUL.length, ' modul selesai',
              h('div', { class: 'h-2 bg-line rounded-full overflow-hidden mt-1.5' },
                h('i', { class: 'block h-full bg-brand rounded-full transition-all', style: `width:${(hitung / MODUL.length) * 100}%` })))),
          h('div', { class: 'grid gap-5 [grid-template-columns:repeat(auto-fill,minmax(300px,1fr))]' },
            tampil.map((m) => {
              const j = JENJANG[m.jenjang];
              return h('article', { key: m.id, class: 'bg-white border border-line rounded-2xl p-5 flex flex-col gap-2 hover:border-brand' },
                h('div', { class: 'flex justify-between items-center' },
                  h('span', { class: 'chip chip-blue' }, j.nama, ' · ', j.fase),
                  selesai.includes(m.id) && h('span', { class: 'text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-full' }, 'Selesai')),
                h('h3', { class: 'text-lg font-bold' }, m.judul),
                h('p', { class: 'text-muted text-[0.95rem]' }, m.ringkasan),
                h('ul', { class: 'flex flex-wrap gap-1.5 list-none p-0 m-0 mt-1' },
                  [...new Set(m.indikator.map((i) => i.elemen))].map((el) => h('li', { key: el, class: 'text-xs font-semibold text-navy bg-sky rounded-md px-2 py-0.5' }, el))),
                h('div', { class: 'mt-auto pt-3 flex justify-between items-center gap-2 text-sm' },
                  h('span', { class: 'text-muted' }, m.durasi, ' · ', m.level, m.blok ? ' · Blok' : '', m.python ? ' · Python' : ''),
                  Tautan(`/modul/${m.id}`, { class: 'btn btn-primary btn-sm whitespace-nowrap shrink-0', 'aria-label': `Buka modul ${m.judul}` }, 'Buka modul')));
            })))),

      h('section', { class: 'py-16', id: 'indikator' },
        h('div', { class: 'wrap' },
          h('h2', { class: 'text-3xl font-bold' }, 'Indikator kurikulum di setiap modul'),
          h('p', { class: 'text-muted' }, 'Setiap modul dipetakan ke fase dan elemen Capaian Pembelajaran Koding dan KA. Saat tugas lulus, indikatornya ditandai tercapai.'),
          h('div', { class: 'grid md:grid-cols-3 gap-5 mt-6' },
            Object.keys(ELEMEN).map((k) => h('div', { key: k, class: 'border-l-4 border-brand pl-4' },
              h('h3', { class: 'font-bold' }, ELEMEN[k]), h('p', { class: 'text-muted' }, ELEMEN_DESKRIPSI[k])))))),
    ];
  }

  const app = buatApp(main, vista);
  dengarkan(window, ['lesgo:db', 'storage', EVENT_PROGRES], () => app.perbarui());
  sampai(() => app.berhenti());
  app.sekarang();

  const gulirDariState = (s) => { if (s && s.gulir) setTimeout(() => gulirKe(s.gulir), 50); };
  gulirDariState(ctx.state);
  return { onLokasi: ({ state }) => gulirDariState(state) };
}
