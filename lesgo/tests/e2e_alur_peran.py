from playwright.sync_api import sync_playwright
U="http://127.0.0.1:8000"
def ok(m): print("OK  ", m)
with sync_playwright() as p:
    b=p.chromium.launch()
    ctx_admin=b.new_context(); ctx_guru=b.new_context(); ctx_siswa=b.new_context(); ctx_siswa2=b.new_context(); ctx_guru2=b.new_context(); ctx_tamu=b.new_context()
    errs=[]
    def route_local(route):
        if route.request.url.startswith(U): route.continue_()
        else: route.abort()
    for context in (ctx_admin,ctx_guru,ctx_siswa,ctx_siswa2,ctx_guru2,ctx_tamu): context.route("**/*",route_local)
    adm=ctx_admin.new_page(); gur=ctx_guru.new_page(); sis=ctx_siswa.new_page(); sis2=ctx_siswa2.new_page(); tamu=ctx_tamu.new_page()
    for pg in (adm,gur,sis,sis2,tamu): pg.on("pageerror", lambda e: errs.append(str(e)))

    # Guru daftar (dengan kelas awal) -> menunggu
    gur.goto(U+"/daftar?peran=guru")
    gur.fill("label:has-text('Nama lengkap') input","Bu Sari"); 
    gur.fill("label:has-text('Nama sekolah') input","SMPN 1 Yogya"); gur.fill("label:has-text('Nomor HP') input","0812345")
    gur.fill("label:has-text('Email (sebaiknya') input","sari@sekolah.id"); gur.locator("label:has-text('Password') input").first.fill("rahasia1")
    gur.select_option("label:has-text('Jenjang kelas') select","smp"); gur.click("label:has-text('Berpikir Komputasional')"); gur.click("label:has-text('Literasi dan Etika KA')"); gur.fill("label:has-text('Nama kelas') input","Informatika 7A"); gur.fill("label:has-text('ID kelas') input","INF7A"); gur.fill("label:has-text('Password kelas') input","kelas123")
    gur.click("button:has-text('Daftar')"); gur.wait_for_selector("text=Akunmu sedang diverifikasi"); ok("guru pending setelah daftar")

    # Admin: approve harus butuh 3 centang
    adm.goto(U+"/masuk"); adm.fill("label:has-text('Email') input","admin@lesgo.id"); adm.fill("label:has-text('Password') input","admin123"); adm.click("button:has-text('Masuk')")
    adm.wait_for_selector("text=Password-mu bersifat sementara"); ok("admin bawaan wajib ganti password")
    adm.fill("input[autocomplete=current-password]","admin123"); adm.locator("input[autocomplete=new-password]").nth(0).fill("admin456"); adm.locator("input[autocomplete=new-password]").nth(1).fill("admin456")
    adm.click("button:has-text('Simpan password')"); adm.wait_for_selector("text=Password berhasil diganti"); adm.goto(U+"/admin")
    adm.click(".tabbar a:has-text('Verifikasi guru')"); adm.wait_for_selector("text=Bu Sari")
    adm.click("button:text-is('Setujui')"); adm.wait_for_selector("text=Centang ketiga verifikasi"); ok("admin tak bisa setujui tanpa 3 verifikasi")
    for c in adm.locator("input[type=checkbox]").all(): c.check()
    adm.click("button:text-is('Setujui')")
    gur.reload(); gur.wait_for_url("**/guru"); gur.wait_for_selector("h1:has-text('Halo, Bu Sari')", timeout=8000); ok("guru otomatis aktif setelah disetujui")
    gur.wait_for_selector("text=Akun gurumu disetujui"); ok("guru menerima notifikasi persetujuan")
    gur.wait_for_selector("text=Informatika 7A"); ok("kelas awal terbentuk otomatis")

    # Siswa daftar: wajib pilih jenjang
    sis.goto(U+"/daftar?peran=siswa"); sis.fill("label:has-text('Nama lengkap') input","Budi"); sis.fill("label:has-text('Email') input","budi@mail.id"); sis.fill("label:has-text('Password') input","budi123")
    sis.click("button:has-text('Daftar')"); sis.wait_for_selector("text=Pilih satu jenjang"); ok("siswa wajib pilih jenjang")
    sis.fill("label:has-text('Nama lengkap') input","Budi"); sis.fill("label:has-text('Email') input","budi@mail.id"); sis.fill("label:has-text('Password') input","budi123")
    sis.select_option("select[name='jenjang']","smp"); sis.click("button:has-text('Daftar')"); sis.wait_for_url("**/siswa"); sis.wait_for_selector("h1:has-text('Halo, Budi')")
    sis.goto(U+"/akun"); sis.wait_for_url("**/akun"); sis.wait_for_selector("h2:text-is('Profil dan identitas')"); kode=sis.locator("code").first.inner_text(); sis.goto(U+"/siswa"); sis.wait_for_url("**/siswa"); sis.wait_for_selector("h1:has-text('Halo, Budi')"); assert kode.startswith("LG-") and len(kode)==9; ok("kode identitas unik: "+kode)

    # Join: salah pw lalu benar -> tunggu
    sis.click("a.kartu-tambah"); sis.fill("label:has-text('ID kelas') input","inf7a"); sis.fill("label:has-text('Password kelas') input","salah"); sis.click("button:has-text('Kirim permintaan')"); sis.wait_for_selector("text=ID kelas atau password salah"); ok("pw kelas salah ditolak")
    sis.fill("label:has-text('ID kelas') input","inf7a"); sis.fill("label:has-text('Password kelas') input","kelas123"); sis.click("button:has-text('Kirim permintaan')"); sis.wait_for_url("**/siswa"); sis.wait_for_selector("article:has(h3:has-text('Informatika 7A')) a:has-text('Halaman tunggu')"); ok("masuk kelas -> status menunggu")
    sis.click("a:has-text('Halaman tunggu')"); sis.wait_for_url("**/siswa/kelas/*"); sis.wait_for_selector("h2:has-text('Menunggu persetujuan guru')"); ok("siswa di halaman tunggu")

    # Guru lihat halaman tunggu, cek kode & jenjang, setujui
    gur.reload(); gur.click("text=Informatika 7A"); kelas_7a_url=gur.url.split("?")[0]; gur.click(".tabbar a:has-text('Halaman tunggu')")
    gur.wait_for_selector(f"text={kode}"); gur.wait_for_selector("text=Jenjang SMP"); ok("guru melihat kode identitas + jenjang di halaman tunggu")
    gur.click("button:text-is('Setujui')"); sis.goto(U+"/siswa"); sis.click("a:has-text('Buka kelas')"); sis.wait_for_selector("text=Belum ada tugas dari guru", timeout=8000); ok("siswa otomatis masuk kelas setelah disetujui")

    # Guru buat soal sandbox
    gur.click(".tabbar a:has-text('Soal sandbox')"); gur.click("a:has-text('Buat soal baru')")
    assert gur.locator(".blockly-box").count()==0 and gur.locator("label:has-text('Bahasa')").count()==1; ok("kelas SMP: soal berupa ketikan program (ada pilihan bahasa, tanpa blok)")
    gur.fill("label:has-text('Judul soal') input","Cetak Halo"); gur.fill("label:has-text('Deskripsi') textarea","Cetak Halo Dunia")
    gur.fill("textarea[aria-label='Kode solusi']",'console.log("Halo Dunia");')
    gur.click("button:has-text('Jalankan solusi dan isi kunci')"); gur.wait_for_selector("text=Kunci keluaran terisi"); 
    assert "Halo Dunia" in gur.locator("label:has-text('Kunci keluaran') textarea").input_value(); ok("kunci keluaran dari solusi")
    gur.click("button:has-text('Simpan soal')"); gur.wait_for_selector("text=Pemeriksaan otomatis aktif"); ok("soal tersimpan")

    # Siswa kerjakan & kumpulkan
    sis.goto(U+"/siswa"); sis.click("a:has-text('Buka kelas')"); sis.click("a:has-text('Cetak Halo')"); sis.wait_for_selector("[aria-label='Editor jawaban']")
    sis.locator("[aria-label='Editor jawaban']").fill('console.log("Belum sesuai");'); sis.click("button:has-text('Kumpulkan')"); sis.wait_for_selector("text=Tugas dikumpulkan"); sis.wait_for_selector("text=Keluaran belum sesuai"); ok("jawaban belum sesuai tercatat tanpa galat")
    sis.locator("[aria-label='Editor jawaban']").fill('console.log("Halo Dunia");'); sis.click("button:has-text('Kumpulkan ulang')"); sis.wait_for_selector("text=Tugas dikumpulkan"); sis.wait_for_selector("text=Keluaran sesuai"); ok("pengumpulan ulang cocok dengan pemeriksaan otomatis")

    # Guru menilai
    gur.goto(gur.url.split("?")[0] + "?tab=nilai"); gur.wait_for_selector(".tabbar a:has-text('Penilaian')"); gur.fill("label:has-text('Nilai (0') input","90"); gur.fill("label:has-text('Komentar') textarea","Bagus")
    gur.click("button:text-is('Simpan nilai')"); gur.wait_for_selector("text=Nilai tersimpan")
    sis.reload(); sis.wait_for_selector("text=Komentar guru: Bagus", timeout=8000); assert "90" in sis.inner_text("body"); ok("siswa melihat nilai & evaluasi")

    # Siswa 2 ikut kelas ke-2 guru? -> multi kelas guru
    gur.goto(U+"/guru"); gur.wait_for_selector("h1:has-text('Halo, Bu Sari')"); gur.click("a.kartu-tambah"); gur.fill("label:has-text('Nama kelas') input","Informatika 7B"); gur.fill("label:has-text('ID kelas') input","INF7B"); gur.fill("label:has-text('Password kelas') input","pw7b")
    gur.click("button:has-text('Buat kelas')"); gur.wait_for_selector("text=Pilih jenjang kelas"); ok("jenjang kelas wajib dipilih")
    gur.fill("label:has-text('Nama kelas') input","Informatika 7B"); gur.fill("label:has-text('ID kelas') input","INF7B"); gur.fill("label:has-text('Password kelas') input","pw7b")
    gur.click("label:has-text('SMP')"); gur.click("button:has-text('Buat kelas')"); gur.wait_for_selector("text=Pilih minimal satu indikator kurikulum"); ok("indikator kurikulum wajib dipilih")
    gur.fill("label:has-text('Nama kelas') input","Informatika 7B"); gur.fill("label:has-text('ID kelas') input","INF7B"); gur.fill("label:has-text('Password kelas') input","pw7b")
    gur.click("label:has-text('SMP')"); gur.click("label:has-text('Berpikir Komputasional')"); gur.click("label:has-text('Pemanfaatan dan Pengembangan KA')"); gur.click("button:has-text('Buat kelas')"); gur.wait_for_selector("text=Informatika 7B")
    gur.goto(U+"/guru"); kartu=gur.locator("a:has-text('Informatika 7B')").inner_text(); assert "Berpikir Komputasional" in kartu and "Pemanfaatan dan Pengembangan KA" in kartu and "Literasi" not in kartu; ok("bisa pilih lebih dari 1 indikator, tampil di kartu kelas"); ok("guru punya lebih dari 1 kelas")
    sis.goto(U+"/siswa"); sis.wait_for_selector("a.kartu-tambah"); sis.click("a.kartu-tambah"); sis.wait_for_url("**/siswa/gabung"); sis.fill("label:has-text('ID kelas') input","INF7B"); sis.fill("label:has-text('Password kelas') input","pw7b"); sis.click("button:has-text('Kirim permintaan')")
    sis.wait_for_url("**/siswa"); sis.wait_for_selector("article:has(h3:has-text('Informatika 7B')) a:has-text('Halaman tunggu')"); ok("siswa bisa lebih dari 1 kelas")

    # Reset pw kelas 7A -> siswa harus masuk ulang, nilai tetap
    gur.goto(kelas_7a_url + "?tab=atur")
    gur.click("label:has-text('Pemanfaatan dan Pengembangan KA')"); gur.click("button:has-text('Simpan indikator')"); gur.wait_for_selector("text=Indikator kurikulum kelas diperbarui")
    for n in ("Berpikir Komputasional","Literasi dan Etika KA","Pemanfaatan dan Pengembangan KA"): gur.click(f"label:has-text('{n}')")
    gur.click("button:has-text('Simpan indikator')"); gur.wait_for_selector("text=Pilih minimal satu indikator kurikulum"); ok("indikator tidak boleh dikosongkan")
    for n in ("Berpikir Komputasional","Literasi dan Etika KA","Pemanfaatan dan Pengembangan KA"): gur.click(f"label:has-text('{n}')")
    gur.click("label:has-text('Berpikir Komputasional')"); gur.click("button:has-text('Simpan indikator')"); gur.wait_for_selector("text=Indikator kurikulum kelas diperbarui"); ok("guru mengubah indikator kelas")
    gur.fill("label:has-text('Password kelas baru') input","baru999"); gur.click("button:has-text('Ganti password')")
    gur.wait_for_selector("text=Password kelas diganti")
    sis.goto(U+"/siswa"); sis.wait_for_url("**/siswa"); sis.wait_for_selector("article:has(h3:has-text('Informatika 7A')) a:has-text('Masuk ulang')", timeout=8000); ok("siswa diminta masuk ulang setelah reset pw")
    sis.click("a:has-text('Masuk ulang')"); sis.fill("label:has-text('Password kelas baru') input","lama"); sis.click("button:has-text('Masuk ulang')"); sis.wait_for_selector("text=Password kelas salah"); ok("pw lama ditolak")
    sis.fill("label:has-text('Password kelas baru') input","baru999"); sis.click("button:has-text('Masuk ulang')"); sis.wait_for_selector("text=Nilai 90", timeout=8000); sis.wait_for_selector("ul[aria-label='Indikator kurikulum kelas'] >> text=Berpikir Komputasional"); ok("siswa melihat indikator kelas"); ok("masuk ulang berhasil, nilai tidak berubah, tanpa persetujuan ulang")

    # Guru keluarkan siswa, dan siswa keluar sendiri
    gur.click(".tabbar a:has-text('Siswa')"); gur.once("dialog", lambda d: d.accept()); gur.click("button:has-text('Keluarkan')")
    sis.reload(); sis.wait_for_selector("text=Kelas tidak tersedia", timeout=8000); ok("guru bisa mengeluarkan siswa")
    sis.click("text=Ke dashboard"); sis.once("dialog", lambda d: d.accept()); sis.click("button:has-text('Keluar kelas')"); sis.wait_for_selector("text=belum tergabung", timeout=8000); ok("siswa keluar kelas tanpa persetujuan")

    # Jenjang tidak bisa diubah siswa sendiri
    sis.goto(U+"/akun"); sis.wait_for_url("**/akun"); sis.wait_for_selector("h2:text-is('Profil dan identitas')"); assert sis.locator("#jenjang").count()==0; ok("siswa tidak bisa mengganti jenjang sendiri"); sis.goto(U+"/siswa"); sis.wait_for_url("**/siswa"); sis.wait_for_selector("h1:has-text('Halo, Budi')")

    # Hapus kelas -> siswa keluar otomatis
    sis.click("a.kartu-tambah"); sis.fill("label:has-text('ID kelas') input","INF7B"); sis.fill("label:has-text('Password kelas') input","pw7b"); sis.click("button:has-text('Kirim permintaan')"); sis.wait_for_url("**/siswa"); sis.wait_for_selector("article:has(h3:has-text('Informatika 7B')) a:has-text('Halaman tunggu')")
    gur.goto(U+"/guru"); gur.click("text=Informatika 7B"); gur.click(".tabbar a:has-text('Halaman tunggu')"); gur.click("button:text-is('Setujui')")
    gur.click(".tabbar a:has-text('Pengaturan')"); gur.once("dialog", lambda d: d.accept()); gur.click("button:has-text('Hapus kelas')")
    gur.wait_for_url("**/guru"); sis.reload(); sis.wait_for_selector("text=dihapus oleh guru", timeout=8000); ok("hapus kelas -> siswa otomatis keluar + notifikasi")

    # ================= FITUR ADMIN =================
    def tab_admin(nama): adm.locator(".tabbar").first.locator(f"a:has-text('{nama}')").click()
    tab_admin("Ringkasan"); adm.wait_for_selector("text=Guru disetujui"); ok("ringkasan admin tampil")

    # -- perbaikan data guru, tolak, buka kembali
    gur2=ctx_guru2.new_page(); gur2.on("pageerror", lambda e: errs.append(str(e)))
    gur2.goto(U+"/daftar?peran=guru"); gur2.fill("label:has-text('Nama lengkap') input","Pak Doni"); gur2.fill("label:has-text('Nama sekolah') input","SMAN 2"); gur2.fill("label:has-text('Nomor HP') input","082"); gur2.fill("label:has-text('Email (sebaiknya') input","doni@s.id"); gur2.locator("label:has-text('Password') input").first.fill("rahasia2"); gur2.click("button:has-text('Daftar')"); gur2.wait_for_url("**/guru"); gur2.wait_for_selector("h1:text-is('Akunmu sedang diverifikasi')")
    tab_admin("Verifikasi guru"); adm.wait_for_selector("text=Pak Doni")
    adm.click("button:text-is('Minta perbaikan')"); adm.wait_for_selector("text=Tulis data apa yang perlu diperbaiki"); ok("minta perbaikan wajib disertai catatan")
    adm.fill("label:has-text('Catatan') textarea","Nomor HP tidak valid"); adm.click("button:text-is('Minta perbaikan')")
    gur2.reload(); gur2.wait_for_selector("text=Perbaiki data pendaftaranmu", timeout=8000); gur2.wait_for_selector("text=Nomor HP tidak valid"); ok("guru melihat catatan perbaikan + notifikasi")
    gur2.fill("label:has-text('Nomor HP') input","081234567890"); gur2.click("button:has-text('Ajukan ulang')"); gur2.wait_for_selector("h1:text-is('Akunmu sedang diverifikasi')"); ok("guru mengajukan ulang setelah perbaikan")
    adm.reload(); adm.wait_for_selector("article:has(h2:text-is('Pak Doni'))"); adm.click("button:text-is('Tolak')"); adm.wait_for_selector("text=Tulis alasan penolakan"); adm.fill("label:has-text('Catatan') textarea","Sekolah tidak valid"); adm.click("button:text-is('Tolak')")
    gur2.reload(); gur2.wait_for_selector("h1:text-is('Akun guru belum disetujui')", timeout=8000); ok("guru ditolak melihat alasan")
    adm.locator(".tabbar").nth(1).locator("a:has-text('Ditolak')").click(); adm.click("button:has-text('Buka kembali pengajuan')"); gur2.reload(); gur2.wait_for_selector("h1:text-is('Akunmu sedang diverifikasi')", timeout=8000); ok("admin membuka kembali pengajuan yang ditolak")

    # -- kelola pengguna
    tab_admin("Pengguna"); adm.fill("label:has-text('Cari nama, email, atau kode siswa') input","budi"); adm.click("button:has-text('Cari')"); adm.click("a[aria-label='Kelola Budi']")
    adm.fill("label:has-text('Nonaktifkan akun: alasan') input","uji"); adm.click("button:text-is('Nonaktifkan')")
    sis.reload(); sis.wait_for_url("**/masuk"); sis.wait_for_selector("h1:text-is('Masuk')", timeout=8000); ok("akun dinonaktifkan: sesi siswa ditolak setelah muat ulang")
    sis.fill("label:has-text('Email') input","budi@mail.id"); sis.fill("label:has-text('Password') input","budi123"); sis.click("button:has-text('Masuk')"); sis.wait_for_selector("text=Akun ini dinonaktifkan"); ok("akun nonaktif tidak bisa masuk")
    adm.click("button:has-text('Aktifkan kembali')"); sis.fill("label:has-text('Email') input","budi@mail.id"); sis.fill("label:has-text('Password') input","budi123"); sis.click("button:has-text('Masuk')"); sis.wait_for_url("**/siswa", timeout=8000); sis.wait_for_selector("h1:has-text('Halo, Budi')"); ok("akun diaktifkan kembali bisa masuk")
    adm.fill("label:has-text('Reset password: password sementara') input","sementara1"); adm.click("button:text-is('Reset password')"); adm.wait_for_selector("text=Password sementara ditetapkan")
    sis.click("#akun-tombol"); sis.click(".akun-dropdown button:has-text('Keluar')"); sis.fill("label:has-text('Email') input","budi@mail.id"); sis.fill("label:has-text('Password') input","sementara1"); sis.click("button:has-text('Masuk')")
    sis.wait_for_url("**/akun"); sis.wait_for_selector("text=Password-mu bersifat sementara"); sis.goto(U+"/siswa"); sis.wait_for_url("**/akun"); sis.wait_for_selector("text=Password-mu bersifat sementara"); ok("reset password oleh admin: pengguna dipaksa ganti password")
    sis.fill("input[autocomplete=current-password]","sementara1"); sis.locator("input[autocomplete=new-password]").nth(0).fill("budiBaru1"); sis.locator("input[autocomplete=new-password]").nth(1).fill("budiBaru1"); sis.click("button:has-text('Simpan password')"); sis.wait_for_selector("text=Password berhasil diganti")
    sis.goto(U+"/siswa"); sis.wait_for_url("**/siswa"); sis.wait_for_selector("h1:has-text('Halo, Budi')"); ok("setelah ganti password, dashboard terbuka")

    # -- admin lain, akun sendiri, hapus akun
    adm.fill("label:has-text('Cari nama, email, atau kode siswa') input",""); adm.click("button:has-text('Cari')"); adm.click("a:has-text('Tambah admin')")
    adm.fill("label:has-text('Nama') input >> nth=0","Admin Dua"); adm.fill("label:has-text('Email') input","admin2@lesgo.id"); adm.fill("label:has-text('Password sementara') input","sementara2"); adm.click("button:has-text('Simpan admin')"); adm.wait_for_selector("text=Admin ditambahkan"); ok("admin dapat menambah admin lain")
    adm.fill("label:has-text('Cari nama, email, atau kode siswa') input","Admin LesGo"); adm.click("button:has-text('Cari')"); adm.click("a[aria-label='Kelola Admin LesGo']"); adm.wait_for_selector("text=Kamu tidak bisa menonaktifkan atau menghapus akun sendiri"); ok("admin tidak bisa menghapus/menonaktifkan akun sendiri")
    adm.fill("label:has-text('Cari nama, email, atau kode siswa') input","doni"); adm.click("button:has-text('Cari')"); adm.click("a[aria-label='Kelola Pak Doni']"); adm.once("dialog", lambda d: d.accept()); adm.click("button:text-is('Hapus akun')")
    adm.wait_for_selector("text=Tidak ada pengguna yang cocok"); ok("admin menghapus akun siswa")

    # -- kelas
    tab_admin("Kelas"); adm.wait_for_selector("text=Informatika 7A"); adm.once("dialog", lambda d: d.accept()); adm.click("button[aria-label='Hapus kelas Informatika 7A']")
    adm.wait_for_selector("td:has-text('Informatika 7A')", state="detached"); ok("admin melihat semua kelas dan menghapus kelas")

    # -- konten
    tab_admin("Konten modul"); adm.fill("label:has-text('Judul modul') input","Robot Sapa Edisi Expo"); adm.click("button:has-text('Simpan konten')"); adm.wait_for_selector("text=Konten modul disimpan")
    tamu.goto(U+"/"); tamu.wait_for_selector("text=Robot Sapa Edisi Expo"); ok("perubahan konten modul langsung tampil di beranda")
    adm.once("dialog", lambda d: d.accept()); adm.click("button:has-text('Kembalikan ke bawaan')"); tamu.reload(); tamu.wait_for_selector("text=Robot Sapa: Urutan Langkah", timeout=8000); ok("konten dikembalikan ke bawaan")

    # -- tamu: hanya 1 modul trial per jenjang
    tamu.goto(U+"/"); tamu.wait_for_selector("text=Kamu belum masuk")
    tamu.goto(U+"/modul/sd-2"); tamu.wait_for_selector("text=Modul tidak ditemukan"); ok("tamu tidak bisa membuka modul non-trial")
    tamu.goto(U+"/modul/sd-1"); tamu.wait_for_selector("#editor-root"); ok("tamu bisa membuka modul trial")

    # -- naik jenjang (rekomendasi guru -> admin setuju) dan arsip kelas
    gur.goto(U+"/guru"); gur.click("a.kartu-tambah"); gur.fill("label:has-text('Nama kelas') input","Arsip 7C"); gur.fill("label:has-text('ID kelas') input","INF7C"); gur.fill("label:has-text('Password kelas') input","pw7c")
    gur.click("label:has-text('SMP')"); gur.click("label:has-text('Berpikir Komputasional')"); gur.click("button:has-text('Buat kelas')"); gur.wait_for_selector("text=Arsip 7C")
    sis.goto(U+"/siswa/gabung"); sis.fill("label:has-text('ID kelas') input","INF7C"); sis.fill("label:has-text('Password kelas') input","pw7c"); sis.click("button:has-text('Kirim permintaan')"); sis.wait_for_url("**/siswa")
    gur.goto(U+"/guru"); gur.click("text=Arsip 7C"); gur.click(".tabbar a:has-text('Halaman tunggu')"); gur.click("button:text-is('Setujui')")
    gur.click(".tabbar a:has-text('Siswa')"); gur.once("dialog", lambda d: d.accept()); gur.click("button:has-text('Rekomendasi naik jenjang')"); gur.wait_for_selector("text=Rekomendasi naik jenjang dikirim"); ok("guru merekomendasikan siswa naik jenjang")
    tab_admin("Naik jenjang"); adm.wait_for_selector("article:has-text('Budi')"); adm.once("dialog", lambda d: d.accept()); adm.click("article:has-text('Budi') button:text-is('Setujui')"); adm.wait_for_selector("text=Siswa naik jenjang"); ok("admin menyetujui kenaikan jenjang")
    sis.goto(U+"/siswa?tampil=arsip"); sis.wait_for_selector("text=Arsip 7C"); assert sis.locator("button:has-text('Keluar kelas')").count()==0; ok("kelas lama jadi arsip siswa dan tidak bisa ditinggalkan")
    sis.goto(U+"/siswa"); assert sis.locator("article:has-text('Arsip 7C')").count()==0; ok("kelas arsip tidak tampil di filter Kelas Aktif")
    gur.goto(U+"/guru"); gur.click("text=Arsip 7C"); gur.click(".tabbar a:has-text('Pengaturan')"); gur.once("dialog", lambda d: d.accept()); gur.click("button:has-text('Arsipkan kelas')"); gur.wait_for_selector("text=Kelas diarsipkan")
    gur.goto(U+"/guru?tampil=arsip"); gur.wait_for_selector("text=Arsip 7C"); ok("guru mengarsipkan kelas dan melihatnya di filter Kelas Arsip")
    tab_admin("Kelas"); adm.click("a:has-text('Kelas arsip')"); adm.wait_for_selector("td:has-text('Arsip 7C')"); adm.once("dialog", lambda d: d.accept()); adm.click("button[aria-label='Hapus kelas Arsip 7C']"); adm.wait_for_selector("td:has-text('Arsip 7C')", state="detached"); ok("admin menghapus kelas arsip")

    # -- log audit
    tab_admin("Log audit")
    for a in ("Setujui guru","Minta perbaikan data guru","Tolak guru","Buka kembali pengajuan guru","Nonaktifkan akun","Aktifkan akun","Reset password akun","Tambah admin","Hapus akun","Hapus kelas","Ubah konten modul","Naikkan jenjang siswa"):
        adm.wait_for_selector(f"td:text-is('{a}')")
    ok("log audit mencatat semua tindakan admin")
    print("errors:", errs)
    b.close()
