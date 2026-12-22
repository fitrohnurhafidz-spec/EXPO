-- Dibuat otomatis oleh buat_seed.py dari modules.js. JANGAN ubah manual; ubah modules.js lalu jalankan ulang.
SET NAMES utf8mb4;
USE lesgo;

INSERT INTO jenjang (kode_jenjang, nama_jenjang, rentang_kelas, fase, metode, ikon) VALUES
('sd', 'SD', 'Kelas 5–6', 'Fase C', 'Coding berbasis blok dan langkah sederhana', 'S'),
('smp', 'SMP', 'Kelas 7–9', 'Fase D', 'Dasar pemrograman teks: variabel, kondisi, fungsi', 'M'),
('sma', 'SMA', 'Kelas 10–12', 'Fase E', 'Algoritma, pengolahan data, dan model AI sederhana', 'A');

INSERT INTO elemen (kode_elemen, nama_elemen) VALUES
('BK', 'Berpikir Komputasional'),
('LE', 'Literasi dan Etika KA'),
('PP', 'Pemanfaatan dan Pengembangan KA');

INSERT INTO modul (kode_modul, id_jenjang, judul, ringkasan, durasi, level, ada_blok, materi, kunci_keluaran, urutan) VALUES
('sd-1', (SELECT id_jenjang FROM jenjang WHERE kode_jenjang='sd'), 'Robot Sapa: Urutan Langkah', 'Menyusun instruksi berurutan agar robot menyapa dengan benar.', '15 menit', 'Pemula', 1, '["Komputer hanya bisa mengikuti perintah yang <strong>berurutan</strong> dan <strong>jelas</strong>. Urutan perintah ini disebut <em>algoritma</em>.", "Di editor, perintah <code>console.log(\\"teks\\")</code> membuat komputer menampilkan teks di layar hasil.", "<strong>Tugasmu:</strong> buat robot menampilkan tiga baris, berurutan: <code>Halo!</code>, <code>Namaku Robot</code>, <code>Aku suka belajar</code>."]', '["Halo!", "Namaku Robot", "Aku suka belajar"]', 1);
INSERT INTO latihan_modul (id_modul, bahasa, kode_awal, kode_solusi, petunjuk) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='sd-1'), 'js', '// Tulis tiga perintah di bawah ini
console.log("Halo!");
', 'console.log("Halo!");
console.log("Namaku Robot");
console.log("Aku suka belajar");
', 'Tulis console.log sekali untuk tiap baris. Urutannya harus sama dengan soal.');
INSERT INTO indikator_kurikulum (id_modul, kode_elemen, fase, deskripsi) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='sd-1'), 'BK', 'Fase C', 'Menyusun langkah sistematis dan logis menggunakan kosakata atau simbol terbatas.');

INSERT INTO modul (kode_modul, id_jenjang, judul, ringkasan, durasi, level, ada_blok, materi, kunci_keluaran, urutan) VALUES
('sd-2', (SELECT id_jenjang FROM jenjang WHERE kode_jenjang='sd'), 'Hitung Hore: Perulangan', 'Mengganti perintah yang berulang dengan satu perulangan.', '20 menit', 'Pemula', 1, '["Kalau ada langkah yang sama berkali-kali, kita tidak perlu menulisnya satu per satu. Kita pakai <strong>perulangan</strong>.", "Contoh: <code>for (let i = 1; i &lt;= 3; i++) { console.log(i); }</code> menampilkan 1, 2, 3.", "<strong>Tugasmu:</strong> tampilkan angka 1 sampai 5, satu angka per baris."]', '["1", "2", "3", "4", "5"]', 2);
INSERT INTO latihan_modul (id_modul, bahasa, kode_awal, kode_solusi, petunjuk) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='sd-2'), 'js', 'for (let i = 1; i <= 3; i++) {
  console.log(i);
}
', 'for (let i = 1; i <= 5; i++) {
  console.log(i);
}
', 'Ubah batas perulangan dari 3 menjadi 5.');
INSERT INTO indikator_kurikulum (id_modul, kode_elemen, fase, deskripsi) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='sd-2'), 'BK', 'Fase C', 'Mengenali pola berulang dan menuliskannya sebagai langkah yang efisien.');

INSERT INTO modul (kode_modul, id_jenjang, judul, ringkasan, durasi, level, ada_blok, materi, kunci_keluaran, urutan) VALUES
('sd-3', (SELECT id_jenjang FROM jenjang WHERE kode_jenjang='sd'), 'Tebak Benda: Mengenal KA', 'Melihat bagaimana komputer mengelompokkan benda lewat aturan.', '25 menit', 'Pemula', 0, '["Kecerdasan Artifisial (KA) belajar mengelompokkan sesuatu dari contoh dan aturan. Contohnya, mengenali apakah sebuah benda itu buah atau bukan.", "Di sini komputer sudah punya daftar aturan. Kamu memintanya menyebutkan hasilnya satu per satu.", "<strong>Tugasmu:</strong> tampilkan setiap benda dengan format <code>apel adalah buah</code>. Ingat: KA hanya sepintar contoh yang diberikan kepadanya."]', '["apel adalah buah", "pisang adalah buah", "kursi adalah benda"]', 3);
INSERT INTO latihan_modul (id_modul, bahasa, kode_awal, kode_solusi, petunjuk) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='sd-3'), 'js', 'const aturan = { apel: "buah", pisang: "buah", kursi: "benda" };

for (const nama in aturan) {
  // tampilkan: nama adalah jenis
}
', 'const aturan = { apel: "buah", pisang: "buah", kursi: "benda" };

for (const nama in aturan) {
  console.log(nama + " adalah " + aturan[nama]);
}
', 'Gunakan aturan[nama] untuk mengambil jenis dari setiap benda.');
INSERT INTO indikator_kurikulum (id_modul, kode_elemen, fase, deskripsi) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='sd-3'), 'LE', 'Fase C', 'Memahami konsep KA sederhana dan manfaatnya dalam kehidupan sehari-hari.');
INSERT INTO indikator_kurikulum (id_modul, kode_elemen, fase, deskripsi) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='sd-3'), 'PP', 'Fase C', 'Mengenali klasifikasi benda konkret dan pengaruh input terhadap hasil sistem.');

INSERT INTO modul (kode_modul, id_jenjang, judul, ringkasan, durasi, level, ada_blok, materi, kunci_keluaran, urutan) VALUES
('smp-1', (SELECT id_jenjang FROM jenjang WHERE kode_jenjang='smp'), 'Penentu Kelulusan: Kondisi', 'Mengambil keputusan di program dengan if dan else.', '25 menit', 'Dasar', 0, '["Program dapat memilih jalur berdasarkan kondisi. Di JavaScript kita memakai <code>if</code> dan <code>else</code>.", "Variabel <code>nilai</code> sudah berisi 82. Batas lulus adalah 75.", "<strong>Tugasmu:</strong> tampilkan <code>Lulus</code> jika nilai di atas atau sama dengan 75, selain itu tampilkan <code>Belum lulus</code>."]', '["Lulus"]', 1);
INSERT INTO latihan_modul (id_modul, bahasa, kode_awal, kode_solusi, petunjuk) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='smp-1'), 'js', 'let nilai = 82;

// Tulis if / else di sini
', 'let nilai = 82;

if (nilai >= 75) {
  console.log("Lulus");
} else {
  console.log("Belum lulus");
}
', 'Gunakan operator >= untuk "lebih besar atau sama dengan".');
INSERT INTO latihan_modul (id_modul, bahasa, kode_awal, kode_solusi, petunjuk) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='smp-1'), 'python', 'nilai = 82

# Tulis if / else di sini
', 'nilai = 82

if nilai >= 75:
    print("Lulus")
else:
    print("Belum lulus")
', 'Gunakan if nilai >= 75: lalu else: dengan lekukan (indentasi) 4 spasi.');
INSERT INTO indikator_kurikulum (id_modul, kode_elemen, fase, deskripsi) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='smp-1'), 'BK', 'Fase D', 'Menerapkan percabangan dalam algoritma untuk menyelesaikan masalah sehari-hari.');

INSERT INTO modul (kode_modul, id_jenjang, judul, ringkasan, durasi, level, ada_blok, materi, kunci_keluaran, urutan) VALUES
('smp-2', (SELECT id_jenjang FROM jenjang WHERE kode_jenjang='smp'), 'Rata-rata Nilai: Fungsi dan Array', 'Membuat fungsi yang menghitung rata-rata dari daftar nilai.', '30 menit', 'Dasar', 0, '["<strong>Array</strong> menyimpan banyak nilai dalam satu variabel. <strong>Fungsi</strong> membungkus langkah yang bisa dipakai ulang.", "Rata-rata = jumlah semua nilai dibagi banyak nilai.", "<strong>Tugasmu:</strong> lengkapi fungsi <code>rataRata</code> lalu tampilkan hasil untuk <code>[80, 90, 70]</code>."]', '["80"]', 2);
INSERT INTO latihan_modul (id_modul, bahasa, kode_awal, kode_solusi, petunjuk) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='smp-2'), 'js', 'function rataRata(daftar) {
  let jumlah = 0;
  for (const n of daftar) {
    // tambahkan n ke jumlah
  }
  return jumlah / daftar.length;
}

console.log(rataRata([80, 90, 70]));
', 'function rataRata(daftar) {
  let jumlah = 0;
  for (const n of daftar) {
    jumlah += n;
  }
  return jumlah / daftar.length;
}

console.log(rataRata([80, 90, 70]));
', 'Di dalam perulangan, tulis jumlah += n;');
INSERT INTO latihan_modul (id_modul, bahasa, kode_awal, kode_solusi, petunjuk) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='smp-2'), 'python', 'def rata_rata(daftar):
    jumlah = 0
    for n in daftar:
        # tambahkan n ke jumlah
        pass
    return jumlah / len(daftar)

print(round(rata_rata([80, 90, 70])))
', 'def rata_rata(daftar):
    jumlah = 0
    for n in daftar:
        jumlah += n
    return jumlah / len(daftar)

print(round(rata_rata([80, 90, 70])))
', 'Ganti pass dengan jumlah += n');
INSERT INTO indikator_kurikulum (id_modul, kode_elemen, fase, deskripsi) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='smp-2'), 'BK', 'Fase D', 'Menggunakan dekomposisi dan abstraksi dengan membuat fungsi yang dapat dipakai ulang.');

INSERT INTO modul (kode_modul, id_jenjang, judul, ringkasan, durasi, level, ada_blok, materi, kunci_keluaran, urutan) VALUES
('smp-3', (SELECT id_jenjang FROM jenjang WHERE kode_jenjang='smp'), 'Penyaring Spam: Pola dalam Data', 'Membuat pendeteksi pesan spam berbasis kata kunci, dan membahas batasannya.', '30 menit', 'Dasar', 0, '["Banyak sistem KA mengenali pola. Pendeteksi spam paling sederhana mencari kata yang sering muncul pada pesan spam.", "Pendekatan ini mudah, tetapi bisa salah. Pesan biasa yang memuat kata \\"gratis\\" ikut tersaring. Inilah alasan manusia perlu mengecek hasil KA.", "<strong>Tugasmu:</strong> fungsi <code>cekPesan</code> mengembalikan <code>SPAM</code> jika pesan memuat kata \\"gratis\\" atau \\"hadiah\\", selain itu <code>AMAN</code>."]', '["SPAM", "AMAN", "SPAM"]', 3);
INSERT INTO latihan_modul (id_modul, bahasa, kode_awal, kode_solusi, petunjuk) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='smp-3'), 'js', 'function cekPesan(teks) {
  const kataSpam = ["gratis", "hadiah"];
  // kembalikan "SPAM" atau "AMAN"
}

console.log(cekPesan("Dapatkan pulsa gratis sekarang"));
console.log(cekPesan("Besok kumpul jam 8 ya"));
console.log(cekPesan("Selamat, kamu menang hadiah"));
', 'function cekPesan(teks) {
  const kataSpam = ["gratis", "hadiah"];
  for (const kata of kataSpam) {
    if (teks.toLowerCase().includes(kata)) {
      return "SPAM";
    }
  }
  return "AMAN";
}

console.log(cekPesan("Dapatkan pulsa gratis sekarang"));
console.log(cekPesan("Besok kumpul jam 8 ya"));
console.log(cekPesan("Selamat, kamu menang hadiah"));
', 'Pakai teks.toLowerCase().includes(kata) di dalam perulangan.');
INSERT INTO latihan_modul (id_modul, bahasa, kode_awal, kode_solusi, petunjuk) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='smp-3'), 'python', 'def cek_pesan(teks):
    kata_spam = ["gratis", "hadiah"]
    # kembalikan "SPAM" atau "AMAN"

print(cek_pesan("Dapatkan pulsa gratis sekarang"))
print(cek_pesan("Besok kumpul jam 8 ya"))
print(cek_pesan("Selamat, kamu menang hadiah"))
', 'def cek_pesan(teks):
    kata_spam = ["gratis", "hadiah"]
    for kata in kata_spam:
        if kata in teks.lower():
            return "SPAM"
    return "AMAN"

print(cek_pesan("Dapatkan pulsa gratis sekarang"))
print(cek_pesan("Besok kumpul jam 8 ya"))
print(cek_pesan("Selamat, kamu menang hadiah"))
', 'Pakai kata in teks.lower() di dalam perulangan for.');
INSERT INTO indikator_kurikulum (id_modul, kode_elemen, fase, deskripsi) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='smp-3'), 'LE', 'Fase D', 'Memahami cara kerja KA mengenali pola serta keterbatasan dan dampaknya.');
INSERT INTO indikator_kurikulum (id_modul, kode_elemen, fase, deskripsi) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='smp-3'), 'PP', 'Fase D', 'Membuat sistem sederhana berbasis aturan untuk menyelesaikan masalah nyata.');

INSERT INTO modul (kode_modul, id_jenjang, judul, ringkasan, durasi, level, ada_blok, materi, kunci_keluaran, urutan) VALUES
('sma-1', (SELECT id_jenjang FROM jenjang WHERE kode_jenjang='sma'), 'Pencarian Linear: Algoritma', 'Menulis algoritma pencarian dan membahas efisiensinya.', '30 menit', 'Menengah', 0, '["Pencarian linear memeriksa elemen satu per satu dari awal sampai ketemu. Pada data sebanyak n, langkah terburuknya n kali, atau O(n).", "<strong>Tugasmu:</strong> lengkapi fungsi <code>cari</code> yang mengembalikan indeks elemen, atau <code>-1</code> jika tidak ada. Cari 42 dan 99 pada data yang tersedia."]', '["2", "-1"]', 1);
INSERT INTO latihan_modul (id_modul, bahasa, kode_awal, kode_solusi, petunjuk) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='sma-1'), 'js', 'const data = [7, 15, 42, 8, 23];

function cari(daftar, target) {
  // kembalikan indeks, atau -1 jika tidak ada
}

console.log(cari(data, 42));
console.log(cari(data, 99));
', 'const data = [7, 15, 42, 8, 23];

function cari(daftar, target) {
  for (let i = 0; i < daftar.length; i++) {
    if (daftar[i] === target) return i;
  }
  return -1;
}

console.log(cari(data, 42));
console.log(cari(data, 99));
', 'Bandingkan daftar[i] dengan target di dalam for, dan return i saat sama.');
INSERT INTO latihan_modul (id_modul, bahasa, kode_awal, kode_solusi, petunjuk) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='sma-1'), 'python', 'data = [7, 15, 42, 8, 23]

def cari(daftar, target):
    # kembalikan indeks, atau -1 jika tidak ada
    pass

print(cari(data, 42))
print(cari(data, 99))
', 'data = [7, 15, 42, 8, 23]

def cari(daftar, target):
    for i, nilai in enumerate(daftar):
        if nilai == target:
            return i
    return -1

print(cari(data, 42))
print(cari(data, 99))
', 'enumerate(daftar) memberi pasangan indeks dan nilai.');
INSERT INTO indikator_kurikulum (id_modul, kode_elemen, fase, deskripsi) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='sma-1'), 'BK', 'Fase E', 'Merancang dan membandingkan algoritma pencarian berdasarkan efisiensinya.');

INSERT INTO modul (kode_modul, id_jenjang, judul, ringkasan, durasi, level, ada_blok, materi, kunci_keluaran, urutan) VALUES
('sma-2', (SELECT id_jenjang FROM jenjang WHERE kode_jenjang='sma'), 'Analisis Data Kelas: Filter dan Reduce', 'Mengolah daftar objek siswa untuk menarik kesimpulan dari data.', '35 menit', 'Menengah', 0, '["Data nyata biasanya berbentuk daftar objek. Kita dapat menyaring dengan <code>filter</code> dan merangkum dengan <code>reduce</code>.", "<strong>Tugasmu:</strong> hitung berapa siswa yang nilainya di atas 70, lalu tampilkan rata-rata nilai mereka (bulatkan dengan <code>Math.round</code>)."]', '["3", "83"]', 2);
INSERT INTO latihan_modul (id_modul, bahasa, kode_awal, kode_solusi, petunjuk) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='sma-2'), 'js', 'const siswa = [
  { nama: "Ayu", nilai: 85 },
  { nama: "Budi", nilai: 60 },
  { nama: "Citra", nilai: 90 },
  { nama: "Dedi", nilai: 70 },
  { nama: "Eka", nilai: 75 }
];

const lulus = siswa.filter(s => /* kondisi nilai di atas 70 */ false);
console.log(lulus.length);
// tampilkan rata-rata nilai mereka
', 'const siswa = [
  { nama: "Ayu", nilai: 85 },
  { nama: "Budi", nilai: 60 },
  { nama: "Citra", nilai: 90 },
  { nama: "Dedi", nilai: 70 },
  { nama: "Eka", nilai: 75 }
];

const lulus = siswa.filter(s => s.nilai > 70);
console.log(lulus.length);
const total = lulus.reduce((a, s) => a + s.nilai, 0);
console.log(Math.round(total / lulus.length));
', 'Kondisinya s.nilai > 70. Rata-rata = total / lulus.length.');
INSERT INTO latihan_modul (id_modul, bahasa, kode_awal, kode_solusi, petunjuk) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='sma-2'), 'python', 'siswa = [
    {"nama": "Ayu", "nilai": 85},
    {"nama": "Budi", "nilai": 60},
    {"nama": "Citra", "nilai": 90},
    {"nama": "Dedi", "nilai": 70},
    {"nama": "Eka", "nilai": 75},
]

lulus = [s for s in siswa if False]  # ganti False dengan kondisi nilai di atas 70
print(len(lulus))
# tampilkan rata-rata nilai mereka (dibulatkan)
', 'siswa = [
    {"nama": "Ayu", "nilai": 85},
    {"nama": "Budi", "nilai": 60},
    {"nama": "Citra", "nilai": 90},
    {"nama": "Dedi", "nilai": 70},
    {"nama": "Eka", "nilai": 75},
]

lulus = [s for s in siswa if s["nilai"] > 70]
print(len(lulus))
total = sum(s["nilai"] for s in lulus)
print(round(total / len(lulus)))
', 'Kondisinya s["nilai"] > 70. Rata-rata = total / len(lulus).');
INSERT INTO indikator_kurikulum (id_modul, kode_elemen, fase, deskripsi) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='sma-2'), 'BK', 'Fase E', 'Memproses data: menganalisis, mengambil kesimpulan, dan menyajikannya secara bermakna.');

INSERT INTO modul (kode_modul, id_jenjang, judul, ringkasan, durasi, level, ada_blok, materi, kunci_keluaran, urutan) VALUES
('sma-3', (SELECT id_jenjang FROM jenjang WHERE kode_jenjang='sma'), 'Neuron Tiruan: Perceptron Sederhana', 'Membuat satu neuron yang meniru gerbang logika AND.', '40 menit', 'Menengah', 0, '["Satu neuron tiruan menjumlahkan input yang dikalikan bobot, lalu memutuskan keluaran 1 atau 0 dengan fungsi ambang. Ini fondasi jaringan saraf tiruan.", "Bobot dan bias untuk gerbang AND sudah diberikan. Pada KA sungguhan, bobot itu <em>dipelajari</em> dari data.", "<strong>Tugasmu:</strong> lengkapi fungsi <code>neuron</code> agar keluarannya 1 bila jumlah berbobot ditambah bias lebih dari 0."]', '["0", "0", "0", "1"]', 3);
INSERT INTO latihan_modul (id_modul, bahasa, kode_awal, kode_solusi, petunjuk) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='sma-3'), 'js', 'const bobot = [1, 1];
const bias = -1.5;

function neuron(x1, x2) {
  const jumlah = x1 * bobot[0] + x2 * bobot[1] + bias;
  // kembalikan 1 jika jumlah > 0, selain itu 0
}

console.log(neuron(0, 0));
console.log(neuron(0, 1));
console.log(neuron(1, 0));
console.log(neuron(1, 1));
', 'const bobot = [1, 1];
const bias = -1.5;

function neuron(x1, x2) {
  const jumlah = x1 * bobot[0] + x2 * bobot[1] + bias;
  return jumlah > 0 ? 1 : 0;
}

console.log(neuron(0, 0));
console.log(neuron(0, 1));
console.log(neuron(1, 0));
console.log(neuron(1, 1));
', 'return jumlah > 0 ? 1 : 0;');
INSERT INTO latihan_modul (id_modul, bahasa, kode_awal, kode_solusi, petunjuk) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='sma-3'), 'python', 'bobot = [1, 1]
bias = -1.5

def neuron(x1, x2):
    jumlah = x1 * bobot[0] + x2 * bobot[1] + bias
    # kembalikan 1 jika jumlah > 0, selain itu 0

print(neuron(0, 0))
print(neuron(0, 1))
print(neuron(1, 0))
print(neuron(1, 1))
', 'bobot = [1, 1]
bias = -1.5

def neuron(x1, x2):
    jumlah = x1 * bobot[0] + x2 * bobot[1] + bias
    return 1 if jumlah > 0 else 0

print(neuron(0, 0))
print(neuron(0, 1))
print(neuron(1, 0))
print(neuron(1, 1))
', 'return 1 if jumlah > 0 else 0');
INSERT INTO indikator_kurikulum (id_modul, kode_elemen, fase, deskripsi) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='sma-3'), 'LE', 'Fase E', 'Memahami cara kerja model KA sederhana serta peran data dan bobot.');
INSERT INTO indikator_kurikulum (id_modul, kode_elemen, fase, deskripsi) VALUES ((SELECT id_modul FROM modul WHERE kode_modul='sma-3'), 'PP', 'Fase E', 'Membangun dan menguji model KA sederhana untuk tugas tertentu.');


-- Modul pertama tiap jenjang jadi trial untuk tamu (admin bisa menggantinya di panel).
UPDATE modul SET trial = 1 WHERE urutan = 1;
