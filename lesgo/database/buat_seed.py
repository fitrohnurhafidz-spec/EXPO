#!/usr/bin/env python3
"""Buat lesgo_data_modul.sql dari modules.js agar isi database tidak beda dengan frontend.
Pemakaian: python buat_seed.py modules.js > lesgo_data_modul.sql"""
import json, re, sys
src = open(sys.argv[1], encoding='utf-8').read()
q = lambda v: "NULL" if v is None else "'" + str(v).replace("\\", "\\\\").replace("'", "''") + "'"
j = lambda v: q(json.dumps(v, ensure_ascii=False))
elemen = dict(re.findall(r"^\s*(\w\w):\s*'([^']*)'", src[src.index('ELEMEN'):src.index('JENJANG')], re.M))
jenjang = re.findall(r"^\s*(sd|smp|sma):\s*\{\s*nama:\s*'([^']*)',\s*kelas:\s*'([^']*)',\s*fase:\s*'([^']*)',\s*metode:\s*'([^']*)',\s*ikon:\s*'([^']*)'", src, re.M)
i = src.index('export const MODUL'); arr = src[src.index('[', i):]; modul = json.loads(arr[:arr.rindex('];') + 1])
kode_by_nama = {v: k for k, v in elemen.items()}
jid = lambda k: f"(SELECT id_jenjang FROM jenjang WHERE kode_jenjang={q(k)})"
mid = lambda k: f"(SELECT id_modul FROM modul WHERE kode_modul={q(k)})"
o = ["-- Dibuat otomatis oleh buat_seed.py dari modules.js. JANGAN ubah manual; ubah modules.js lalu jalankan ulang.",
     "SET NAMES utf8mb4;", "USE lesgo;", ""]
o.append("INSERT INTO jenjang (kode_jenjang, nama_jenjang, rentang_kelas, fase, metode, ikon) VALUES")
o.append(",\n".join(f"({q(k)}, {q(n)}, {q(r)}, {q(f)}, {q(m)}, {q(ik)})" for k, n, r, f, m, ik in jenjang) + ";\n")
o.append("INSERT INTO elemen (kode_elemen, nama_elemen) VALUES")
o.append(",\n".join(f"({q(k)}, {q(v)})" for k, v in elemen.items()) + ";\n")
urut = {}
for m in modul:
    urut[m['jenjang']] = urut.get(m['jenjang'], 0) + 1
    o.append("INSERT INTO modul (kode_modul, id_jenjang, judul, ringkasan, durasi, level, ada_blok, materi, kunci_keluaran, urutan) VALUES")
    o.append(f"({q(m['id'])}, {jid(m['jenjang'])}, {q(m['judul'])}, {q(m['ringkasan'])}, {q(m['durasi'])}, {q(m['level'])}, {1 if m.get('blok') else 0}, {j(m['materi'])}, {j(m['expected'])}, {urut[m['jenjang']]});")
    for b in ('js', 'python'):
        if b in m:
            x = m[b]
            o.append(f"INSERT INTO latihan_modul (id_modul, bahasa, kode_awal, kode_solusi, petunjuk) VALUES ({mid(m['id'])}, {q(b)}, {q(x['starter'])}, {q(x['solusi'])}, {q(x.get('petunjuk'))});")
    fase_j = {k: f for k, _, _, f, _, _ in jenjang}
    for ind in m['indikator']:
        o.append(f"INSERT INTO indikator_kurikulum (id_modul, kode_elemen, fase, deskripsi) VALUES ({mid(m['id'])}, {q(kode_by_nama[ind['elemen']])}, {q(ind['fase'])}, {q(ind['deskripsi'])});")
    o.append("")
o.append("-- Modul pertama tiap jenjang jadi trial untuk tamu (admin bisa menggantinya di panel).")
o.append("UPDATE modul SET trial = 1 WHERE urutan = 1;")
print("\n".join(o))
