// Keadaan awal dan contoh solusi untuk editor blok modul SD.
const teks = (t) => ({ block: { type: 'text', fields: { TEXT: t } } });
const cetak = (t, next) => ({ type: 'text_print', inputs: { TEXT: teks(t) }, ...(next ? { next: { block: next } } : {}) });
const angka = (n) => ({ block: { type: 'math_number', fields: { NUM: n } } });

const untuk = (sampai) => ({
  blocks: { languageVersion: 0, blocks: [{
    type: 'controls_for', x: 20, y: 20, fields: { VAR: { id: 'v1' } },
    inputs: {
      FROM: angka(1), TO: angka(sampai), BY: angka(1),
      DO: { block: { type: 'text_print', inputs: { TEXT: { block: { type: 'variables_get', fields: { VAR: { id: 'v1' } } } } } } },
    },
  }] },
  variables: [{ name: 'i', id: 'v1' }],
});

const rantai = (...t) => t.reduceRight((next, x) => cetak(x, next), null);
const satu = (b) => ({ blocks: { languageVersion: 0, blocks: [{ ...b, x: 20, y: 20 }] } });

export const BLOK = {
  'sd-1': {
    starter: satu(cetak('Halo!')),
    solusi: satu(rantai('Halo!', 'Namaku Robot', 'Aku suka belajar')),
    petunjuk: 'Ambil blok "cetak" dari kategori Teks, sambungkan ke bawah blok sebelumnya, lalu ubah tulisannya.',
  },
  'sd-2': {
    starter: untuk(3),
    solusi: untuk(5),
    petunjuk: 'Ubah angka batas "sampai" dari 3 menjadi 5.',
  },
};
