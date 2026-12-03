// Data modul sampel LesGo (WBS 4.4.1) dan pemetaan indikator KKA (WBS 4.3.1).
// Pemetaan indikator adalah draf: validasi dengan dokumen resmi CP Koding dan KA Kemendikdasmen.

export const ELEMEN = {
  BK: 'Berpikir Komputasional',
  LE: 'Literasi dan Etika KA',
  PP: 'Pemanfaatan dan Pengembangan KA',
};

export const JENJANG = {
  sd:  { nama: 'SD',  kelas: 'Kelas 5–6',   fase: 'Fase C', metode: 'Coding berbasis blok dan langkah sederhana', ikon: 'S' },
  smp: { nama: 'SMP', kelas: 'Kelas 7–9',   fase: 'Fase D', metode: 'Dasar pemrograman teks: variabel, kondisi, fungsi', ikon: 'M' },
  sma: { nama: 'SMA', kelas: 'Kelas 10–12', fase: 'Fase E', metode: 'Algoritma, pengolahan data, dan model AI sederhana', ikon: 'A' },
};

export const MODUL = [
  {
    "id": "sd-1",
    "jenjang": "sd",
    "judul": "Robot Sapa: Urutan Langkah",
    "ringkasan": "Menyusun instruksi berurutan agar robot menyapa dengan benar.",
    "durasi": "15 menit",
    "level": "Pemula",
    "materi": [
      "Komputer hanya bisa mengikuti perintah yang <strong>berurutan</strong> dan <strong>jelas</strong>. Urutan perintah ini disebut <em>algoritma</em>.",
      "Di editor, perintah <code>console.log(\"teks\")</code> membuat komputer menampilkan teks di layar hasil.",
      "<strong>Tugasmu:</strong> buat robot menampilkan tiga baris, berurutan: <code>Halo!</code>, <code>Namaku Robot</code>, <code>Aku suka belajar</code>."
    ],
    "indikator": [
      {
        "elemen": "Berpikir Komputasional",
        "fase": "Fase C",
        "deskripsi": "Menyusun langkah sistematis dan logis menggunakan kosakata atau simbol terbatas."
      }
    ],
    "expected": [
      "Halo!",
      "Namaku Robot",
      "Aku suka belajar"
    ],
    "js": {
      "starter": "// Tulis tiga perintah di bawah ini\nconsole.log(\"Halo!\");\n",
      "solusi": "console.log(\"Halo!\");\nconsole.log(\"Namaku Robot\");\nconsole.log(\"Aku suka belajar\");\n",
      "petunjuk": "Tulis console.log sekali untuk tiap baris. Urutannya harus sama dengan soal."
    },
    "blok": true
  },
  {
    "id": "sd-2",
    "jenjang": "sd",
    "judul": "Hitung Hore: Perulangan",
    "ringkasan": "Mengganti perintah yang berulang dengan satu perulangan.",
    "durasi": "20 menit",
    "level": "Pemula",
    "materi": [
      "Kalau ada langkah yang sama berkali-kali, kita tidak perlu menulisnya satu per satu. Kita pakai <strong>perulangan</strong>.",
      "Contoh: <code>for (let i = 1; i &lt;= 3; i++) { console.log(i); }</code> menampilkan 1, 2, 3.",
      "<strong>Tugasmu:</strong> tampilkan angka 1 sampai 5, satu angka per baris."
    ],
    "indikator": [
      {
        "elemen": "Berpikir Komputasional",
        "fase": "Fase C",
        "deskripsi": "Mengenali pola berulang dan menuliskannya sebagai langkah yang efisien."
      }
    ],
    "expected": [
      "1",
      "2",
      "3",
      "4",
      "5"
    ],
    "js": {
      "starter": "for (let i = 1; i <= 3; i++) {\n  console.log(i);\n}\n",
      "solusi": "for (let i = 1; i <= 5; i++) {\n  console.log(i);\n}\n",
      "petunjuk": "Ubah batas perulangan dari 3 menjadi 5."
    },
    "blok": true
  },
  {
    "id": "sd-3",
    "jenjang": "sd",
    "judul": "Tebak Benda: Mengenal KA",
    "ringkasan": "Melihat bagaimana komputer mengelompokkan benda lewat aturan.",
    "durasi": "25 menit",
    "level": "Pemula",
    "materi": [
      "Kecerdasan Artifisial (KA) belajar mengelompokkan sesuatu dari contoh dan aturan. Contohnya, mengenali apakah sebuah benda itu buah atau bukan.",
      "Di sini komputer sudah punya daftar aturan. Kamu memintanya menyebutkan hasilnya satu per satu.",
      "<strong>Tugasmu:</strong> tampilkan setiap benda dengan format <code>apel adalah buah</code>. Ingat: KA hanya sepintar contoh yang diberikan kepadanya."
    ],
    "indikator": [
      {
        "elemen": "Literasi dan Etika KA",
        "fase": "Fase C",
        "deskripsi": "Memahami konsep KA sederhana dan manfaatnya dalam kehidupan sehari-hari."
      },
      {
        "elemen": "Pemanfaatan dan Pengembangan KA",
        "fase": "Fase C",
        "deskripsi": "Mengenali klasifikasi benda konkret dan pengaruh input terhadap hasil sistem."
      }
    ],
    "expected": [
      "apel adalah buah",
      "pisang adalah buah",
      "kursi adalah benda"
    ],
    "js": {
      "starter": "const aturan = { apel: \"buah\", pisang: \"buah\", kursi: \"benda\" };\n\nfor (const nama in aturan) {\n  // tampilkan: nama adalah jenis\n}\n",
      "solusi": "const aturan = { apel: \"buah\", pisang: \"buah\", kursi: \"benda\" };\n\nfor (const nama in aturan) {\n  console.log(nama + \" adalah \" + aturan[nama]);\n}\n",
      "petunjuk": "Gunakan aturan[nama] untuk mengambil jenis dari setiap benda."
    }
  },
  {
    "id": "smp-1",
    "jenjang": "smp",
    "judul": "Penentu Kelulusan: Kondisi",
    "ringkasan": "Mengambil keputusan di program dengan if dan else.",
    "durasi": "25 menit",
    "level": "Dasar",
    "materi": [
      "Program dapat memilih jalur berdasarkan kondisi. Di JavaScript kita memakai <code>if</code> dan <code>else</code>.",
      "Variabel <code>nilai</code> sudah berisi 82. Batas lulus adalah 75.",
      "<strong>Tugasmu:</strong> tampilkan <code>Lulus</code> jika nilai di atas atau sama dengan 75, selain itu tampilkan <code>Belum lulus</code>."
    ],
    "indikator": [
      {
        "elemen": "Berpikir Komputasional",
        "fase": "Fase D",
        "deskripsi": "Menerapkan percabangan dalam algoritma untuk menyelesaikan masalah sehari-hari."
      }
    ],
    "expected": [
      "Lulus"
    ],
    "js": {
      "starter": "let nilai = 82;\n\n// Tulis if / else di sini\n",
      "solusi": "let nilai = 82;\n\nif (nilai >= 75) {\n  console.log(\"Lulus\");\n} else {\n  console.log(\"Belum lulus\");\n}\n",
      "petunjuk": "Gunakan operator >= untuk \"lebih besar atau sama dengan\"."
    },
    "python": {
      "starter": "nilai = 82\n\n# Tulis if / else di sini\n",
      "solusi": "nilai = 82\n\nif nilai >= 75:\n    print(\"Lulus\")\nelse:\n    print(\"Belum lulus\")\n",
      "petunjuk": "Gunakan if nilai >= 75: lalu else: dengan lekukan (indentasi) 4 spasi."
    }
  },
  {
    "id": "smp-2",
    "jenjang": "smp",
    "judul": "Rata-rata Nilai: Fungsi dan Array",
    "ringkasan": "Membuat fungsi yang menghitung rata-rata dari daftar nilai.",
    "durasi": "30 menit",
    "level": "Dasar",
    "materi": [
      "<strong>Array</strong> menyimpan banyak nilai dalam satu variabel. <strong>Fungsi</strong> membungkus langkah yang bisa dipakai ulang.",
      "Rata-rata = jumlah semua nilai dibagi banyak nilai.",
      "<strong>Tugasmu:</strong> lengkapi fungsi <code>rataRata</code> lalu tampilkan hasil untuk <code>[80, 90, 70]</code>."
    ],
    "indikator": [
      {
        "elemen": "Berpikir Komputasional",
        "fase": "Fase D",
        "deskripsi": "Menggunakan dekomposisi dan abstraksi dengan membuat fungsi yang dapat dipakai ulang."
      }
    ],
    "expected": [
      "80"
    ],
    "js": {
      "starter": "function rataRata(daftar) {\n  let jumlah = 0;\n  for (const n of daftar) {\n    // tambahkan n ke jumlah\n  }\n  return jumlah / daftar.length;\n}\n\nconsole.log(rataRata([80, 90, 70]));\n",
      "solusi": "function rataRata(daftar) {\n  let jumlah = 0;\n  for (const n of daftar) {\n    jumlah += n;\n  }\n  return jumlah / daftar.length;\n}\n\nconsole.log(rataRata([80, 90, 70]));\n",
      "petunjuk": "Di dalam perulangan, tulis jumlah += n;"
    },
    "python": {
      "starter": "def rata_rata(daftar):\n    jumlah = 0\n    for n in daftar:\n        # tambahkan n ke jumlah\n        pass\n    return jumlah / len(daftar)\n\nprint(round(rata_rata([80, 90, 70])))\n",
      "solusi": "def rata_rata(daftar):\n    jumlah = 0\n    for n in daftar:\n        jumlah += n\n    return jumlah / len(daftar)\n\nprint(round(rata_rata([80, 90, 70])))\n",
      "petunjuk": "Ganti pass dengan jumlah += n"
    }
  },
  {
    "id": "smp-3",
    "jenjang": "smp",
    "judul": "Penyaring Spam: Pola dalam Data",
    "ringkasan": "Membuat pendeteksi pesan spam berbasis kata kunci, dan membahas batasannya.",
    "durasi": "30 menit",
    "level": "Dasar",
    "materi": [
      "Banyak sistem KA mengenali pola. Pendeteksi spam paling sederhana mencari kata yang sering muncul pada pesan spam.",
      "Pendekatan ini mudah, tetapi bisa salah. Pesan biasa yang memuat kata \"gratis\" ikut tersaring. Inilah alasan manusia perlu mengecek hasil KA.",
      "<strong>Tugasmu:</strong> fungsi <code>cekPesan</code> mengembalikan <code>SPAM</code> jika pesan memuat kata \"gratis\" atau \"hadiah\", selain itu <code>AMAN</code>."
    ],
    "indikator": [
      {
        "elemen": "Literasi dan Etika KA",
        "fase": "Fase D",
        "deskripsi": "Memahami cara kerja KA mengenali pola serta keterbatasan dan dampaknya."
      },
      {
        "elemen": "Pemanfaatan dan Pengembangan KA",
        "fase": "Fase D",
        "deskripsi": "Membuat sistem sederhana berbasis aturan untuk menyelesaikan masalah nyata."
      }
    ],
    "expected": [
      "SPAM",
      "AMAN",
      "SPAM"
    ],
    "js": {
      "starter": "function cekPesan(teks) {\n  const kataSpam = [\"gratis\", \"hadiah\"];\n  // kembalikan \"SPAM\" atau \"AMAN\"\n}\n\nconsole.log(cekPesan(\"Dapatkan pulsa gratis sekarang\"));\nconsole.log(cekPesan(\"Besok kumpul jam 8 ya\"));\nconsole.log(cekPesan(\"Selamat, kamu menang hadiah\"));\n",
      "solusi": "function cekPesan(teks) {\n  const kataSpam = [\"gratis\", \"hadiah\"];\n  for (const kata of kataSpam) {\n    if (teks.toLowerCase().includes(kata)) {\n      return \"SPAM\";\n    }\n  }\n  return \"AMAN\";\n}\n\nconsole.log(cekPesan(\"Dapatkan pulsa gratis sekarang\"));\nconsole.log(cekPesan(\"Besok kumpul jam 8 ya\"));\nconsole.log(cekPesan(\"Selamat, kamu menang hadiah\"));\n",
      "petunjuk": "Pakai teks.toLowerCase().includes(kata) di dalam perulangan."
    },
    "python": {
      "starter": "def cek_pesan(teks):\n    kata_spam = [\"gratis\", \"hadiah\"]\n    # kembalikan \"SPAM\" atau \"AMAN\"\n\nprint(cek_pesan(\"Dapatkan pulsa gratis sekarang\"))\nprint(cek_pesan(\"Besok kumpul jam 8 ya\"))\nprint(cek_pesan(\"Selamat, kamu menang hadiah\"))\n",
      "solusi": "def cek_pesan(teks):\n    kata_spam = [\"gratis\", \"hadiah\"]\n    for kata in kata_spam:\n        if kata in teks.lower():\n            return \"SPAM\"\n    return \"AMAN\"\n\nprint(cek_pesan(\"Dapatkan pulsa gratis sekarang\"))\nprint(cek_pesan(\"Besok kumpul jam 8 ya\"))\nprint(cek_pesan(\"Selamat, kamu menang hadiah\"))\n",
      "petunjuk": "Pakai kata in teks.lower() di dalam perulangan for."
    }
  },
  {
    "id": "sma-1",
    "jenjang": "sma",
    "judul": "Pencarian Linear: Algoritma",
    "ringkasan": "Menulis algoritma pencarian dan membahas efisiensinya.",
    "durasi": "30 menit",
    "level": "Menengah",
    "materi": [
      "Pencarian linear memeriksa elemen satu per satu dari awal sampai ketemu. Pada data sebanyak n, langkah terburuknya n kali, atau O(n).",
      "<strong>Tugasmu:</strong> lengkapi fungsi <code>cari</code> yang mengembalikan indeks elemen, atau <code>-1</code> jika tidak ada. Cari 42 dan 99 pada data yang tersedia."
    ],
    "indikator": [
      {
        "elemen": "Berpikir Komputasional",
        "fase": "Fase E",
        "deskripsi": "Merancang dan membandingkan algoritma pencarian berdasarkan efisiensinya."
      }
    ],
    "expected": [
      "2",
      "-1"
    ],
    "js": {
      "starter": "const data = [7, 15, 42, 8, 23];\n\nfunction cari(daftar, target) {\n  // kembalikan indeks, atau -1 jika tidak ada\n}\n\nconsole.log(cari(data, 42));\nconsole.log(cari(data, 99));\n",
      "solusi": "const data = [7, 15, 42, 8, 23];\n\nfunction cari(daftar, target) {\n  for (let i = 0; i < daftar.length; i++) {\n    if (daftar[i] === target) return i;\n  }\n  return -1;\n}\n\nconsole.log(cari(data, 42));\nconsole.log(cari(data, 99));\n",
      "petunjuk": "Bandingkan daftar[i] dengan target di dalam for, dan return i saat sama."
    },
    "python": {
      "starter": "data = [7, 15, 42, 8, 23]\n\ndef cari(daftar, target):\n    # kembalikan indeks, atau -1 jika tidak ada\n    pass\n\nprint(cari(data, 42))\nprint(cari(data, 99))\n",
      "solusi": "data = [7, 15, 42, 8, 23]\n\ndef cari(daftar, target):\n    for i, nilai in enumerate(daftar):\n        if nilai == target:\n            return i\n    return -1\n\nprint(cari(data, 42))\nprint(cari(data, 99))\n",
      "petunjuk": "enumerate(daftar) memberi pasangan indeks dan nilai."
    }
  },
  {
    "id": "sma-2",
    "jenjang": "sma",
    "judul": "Analisis Data Kelas: Filter dan Reduce",
    "ringkasan": "Mengolah daftar objek siswa untuk menarik kesimpulan dari data.",
    "durasi": "35 menit",
    "level": "Menengah",
    "materi": [
      "Data nyata biasanya berbentuk daftar objek. Kita dapat menyaring dengan <code>filter</code> dan merangkum dengan <code>reduce</code>.",
      "<strong>Tugasmu:</strong> hitung berapa siswa yang nilainya di atas 70, lalu tampilkan rata-rata nilai mereka (bulatkan dengan <code>Math.round</code>)."
    ],
    "indikator": [
      {
        "elemen": "Berpikir Komputasional",
        "fase": "Fase E",
        "deskripsi": "Memproses data: menganalisis, mengambil kesimpulan, dan menyajikannya secara bermakna."
      }
    ],
    "expected": [
      "3",
      "83"
    ],
    "js": {
      "starter": "const siswa = [\n  { nama: \"Ayu\", nilai: 85 },\n  { nama: \"Budi\", nilai: 60 },\n  { nama: \"Citra\", nilai: 90 },\n  { nama: \"Dedi\", nilai: 70 },\n  { nama: \"Eka\", nilai: 75 }\n];\n\nconst lulus = siswa.filter(s => /* kondisi nilai di atas 70 */ false);\nconsole.log(lulus.length);\n// tampilkan rata-rata nilai mereka\n",
      "solusi": "const siswa = [\n  { nama: \"Ayu\", nilai: 85 },\n  { nama: \"Budi\", nilai: 60 },\n  { nama: \"Citra\", nilai: 90 },\n  { nama: \"Dedi\", nilai: 70 },\n  { nama: \"Eka\", nilai: 75 }\n];\n\nconst lulus = siswa.filter(s => s.nilai > 70);\nconsole.log(lulus.length);\nconst total = lulus.reduce((a, s) => a + s.nilai, 0);\nconsole.log(Math.round(total / lulus.length));\n",
      "petunjuk": "Kondisinya s.nilai > 70. Rata-rata = total / lulus.length."
    },
    "python": {
      "starter": "siswa = [\n    {\"nama\": \"Ayu\", \"nilai\": 85},\n    {\"nama\": \"Budi\", \"nilai\": 60},\n    {\"nama\": \"Citra\", \"nilai\": 90},\n    {\"nama\": \"Dedi\", \"nilai\": 70},\n    {\"nama\": \"Eka\", \"nilai\": 75},\n]\n\nlulus = [s for s in siswa if False]  # ganti False dengan kondisi nilai di atas 70\nprint(len(lulus))\n# tampilkan rata-rata nilai mereka (dibulatkan)\n",
      "solusi": "siswa = [\n    {\"nama\": \"Ayu\", \"nilai\": 85},\n    {\"nama\": \"Budi\", \"nilai\": 60},\n    {\"nama\": \"Citra\", \"nilai\": 90},\n    {\"nama\": \"Dedi\", \"nilai\": 70},\n    {\"nama\": \"Eka\", \"nilai\": 75},\n]\n\nlulus = [s for s in siswa if s[\"nilai\"] > 70]\nprint(len(lulus))\ntotal = sum(s[\"nilai\"] for s in lulus)\nprint(round(total / len(lulus)))\n",
      "petunjuk": "Kondisinya s[\"nilai\"] > 70. Rata-rata = total / len(lulus)."
    }
  },
  {
    "id": "sma-3",
    "jenjang": "sma",
    "judul": "Neuron Tiruan: Perceptron Sederhana",
    "ringkasan": "Membuat satu neuron yang meniru gerbang logika AND.",
    "durasi": "40 menit",
    "level": "Menengah",
    "materi": [
      "Satu neuron tiruan menjumlahkan input yang dikalikan bobot, lalu memutuskan keluaran 1 atau 0 dengan fungsi ambang. Ini fondasi jaringan saraf tiruan.",
      "Bobot dan bias untuk gerbang AND sudah diberikan. Pada KA sungguhan, bobot itu <em>dipelajari</em> dari data.",
      "<strong>Tugasmu:</strong> lengkapi fungsi <code>neuron</code> agar keluarannya 1 bila jumlah berbobot ditambah bias lebih dari 0."
    ],
    "indikator": [
      {
        "elemen": "Literasi dan Etika KA",
        "fase": "Fase E",
        "deskripsi": "Memahami cara kerja model KA sederhana serta peran data dan bobot."
      },
      {
        "elemen": "Pemanfaatan dan Pengembangan KA",
        "fase": "Fase E",
        "deskripsi": "Membangun dan menguji model KA sederhana untuk tugas tertentu."
      }
    ],
    "expected": [
      "0",
      "0",
      "0",
      "1"
    ],
    "js": {
      "starter": "const bobot = [1, 1];\nconst bias = -1.5;\n\nfunction neuron(x1, x2) {\n  const jumlah = x1 * bobot[0] + x2 * bobot[1] + bias;\n  // kembalikan 1 jika jumlah > 0, selain itu 0\n}\n\nconsole.log(neuron(0, 0));\nconsole.log(neuron(0, 1));\nconsole.log(neuron(1, 0));\nconsole.log(neuron(1, 1));\n",
      "solusi": "const bobot = [1, 1];\nconst bias = -1.5;\n\nfunction neuron(x1, x2) {\n  const jumlah = x1 * bobot[0] + x2 * bobot[1] + bias;\n  return jumlah > 0 ? 1 : 0;\n}\n\nconsole.log(neuron(0, 0));\nconsole.log(neuron(0, 1));\nconsole.log(neuron(1, 0));\nconsole.log(neuron(1, 1));\n",
      "petunjuk": "return jumlah > 0 ? 1 : 0;"
    },
    "python": {
      "starter": "bobot = [1, 1]\nbias = -1.5\n\ndef neuron(x1, x2):\n    jumlah = x1 * bobot[0] + x2 * bobot[1] + bias\n    # kembalikan 1 jika jumlah > 0, selain itu 0\n\nprint(neuron(0, 0))\nprint(neuron(0, 1))\nprint(neuron(1, 0))\nprint(neuron(1, 1))\n",
      "solusi": "bobot = [1, 1]\nbias = -1.5\n\ndef neuron(x1, x2):\n    jumlah = x1 * bobot[0] + x2 * bobot[1] + bias\n    return 1 if jumlah > 0 else 0\n\nprint(neuron(0, 0))\nprint(neuron(0, 1))\nprint(neuron(1, 0))\nprint(neuron(1, 1))\n",
      "petunjuk": "return 1 if jumlah > 0 else 0"
    }
  }
];

export const cariModul = (id) => MODUL.find((m) => m.id === id);

// Penjelasan singkat tiap elemen KKA (dipakai di beranda dan pilihan indikator saat membuat kelas).
export const ELEMEN_DESKRIPSI = {
  BK: 'Dekomposisi, abstraksi, pola, algoritma, dan pengolahan data.',
  LE: 'Konsep, cara kerja, dampak, dan etika pemakaian KA.',
  PP: 'Memakai KA untuk menyelesaikan masalah dan membangun sistem KA sederhana.',
};
