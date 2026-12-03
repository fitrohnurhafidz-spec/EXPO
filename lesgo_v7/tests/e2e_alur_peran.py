from playwright.sync_api import sync_playwright
U="http://127.0.0.1:8000/index.php#"
def ok(m): print("OK  ", m)
with sync_playwright() as p:
    b=p.chromium.launch(); ctx=b.new_context()
    errs=[]
    adm=ctx.new_page(); gur=ctx.new_page(); sis=ctx.new_page(); sis2=ctx.new_page()
    for pg in (adm,gur,sis,sis2): pg.on("pageerror", lambda e: errs.append(str(e)))

    # Guru daftar (dengan kelas awal) -> menunggu
    gur.goto(U+"/daftar?peran=guru")
    gur.fill("label:has-text('Nama lengkap') input","Bu Sari"); gur.fill("label:has-text('NIP / NUPTK') input","198001012005")
    gur.fill("label:has-text('Nama sekolah') input","SMPN 1 Yogya"); gur.fill("label:has-text('Nomor HP') input","0812345")
    gur.fill("label:has-text('Email (sebaiknya') input","sari@sekolah.id"); gur.locator("label:has-text('Password') input").first.fill("rahasia1")
    gur.select_option("label:has-text('Jenjang kelas') select","smp"); gur.click("label:has-text('Berpikir Komputasional')"); gur.click("label:has-text('Literasi dan Etika KA')"); gur.fill("label:has-text('Nama kelas') input","Informatika 7A"); gur.fill("label:has-text('Kode kelas') input","INF7A"); gur.fill("label:has-text('Password kelas') input","kelas123")
    gur.click("button:has-text('Daftar')"); gur.wait_for_selector("text=Akunmu sedang diverifikasi"); ok("guru pending setelah daftar")

    # Admin: approve harus butuh 3 centang
    adm.goto(U+"/masuk"); adm.fill("label:has-text('Email') input","admin@lesgo.id"); adm.fill("label:has-text('Password') input","admin123"); adm.click("button:has-text('Masuk')")
    adm.wait_for_selector("text=Password-mu bersifat sementara"); ok("admin bawaan wajib ganti password")
    adm.fill("input[autocomplete=current-password]","admin123"); adm.locator("input[autocomplete=new-password]").nth(0).fill("admin456"); adm.locator("input[autocomplete=new-password]").nth(1).fill("admin456")
    adm.click("button:has-text('Simpan password')"); adm.wait_for_selector("text=Password berhasil diganti"); adm.goto(U+"/admin")
    adm.click(".tabbar button:has-text('Verifikasi guru')"); adm.wait_for_selector("text=Bu Sari")
    adm.click("button:text-is('Setujui')"); adm.wait_for_selector("text=Centang ketiga verifikasi"); ok("admin tak bisa setujui tanpa 3 verifikasi")
    for c in adm.locator("input[type=checkbox]").all(): c.check()
    adm.click("button:text-is('Setujui')")
    gur.wait_for_selector("text=Dashboard guru", timeout=8000); ok("guru otomatis aktif setelah disetujui (live)")
    gur.wait_for_selector("text=Akun gurumu disetujui"); ok("guru menerima notifikasi persetujuan")
    gur.wait_for_selector("text=Informatika 7A"); ok("kelas awal terbentuk otomatis")

    # Siswa daftar: wajib pilih jenjang
    sis.goto(U+"/daftar?peran=siswa"); sis.fill("label:has-text('Nama lengkap') input","Budi"); sis.fill("label:has-text('Email') input","budi@mail.id"); sis.fill("label:has-text('Password') input","budi123")
    sis.click("button:has-text('Daftar')"); sis.wait_for_selector("text=Pilih satu jenjang"); ok("siswa wajib pilih jenjang")
    sis.click("label:has-text('SMP')"); sis.click("button:has-text('Daftar')"); sis.wait_for_selector("text=Dashboard siswa")
    kode=sis.locator("code").first.inner_text(); assert kode.startswith("LG-") and len(kode)==9; ok("kode identitas unik: "+kode)

    # Join: salah pw lalu benar -> tunggu
    sis.fill("label:has-text('Kode kelas') input","inf7a"); sis.fill("label:has-text('Password kelas') input","salah"); sis.click("button:has-text('Kirim permintaan')"); sis.wait_for_selector("text=Kode kelas atau password salah"); ok("pw kelas salah ditolak")
    sis.fill("label:has-text('Password kelas') input","kelas123"); sis.click("button:has-text('Kirim permintaan')"); sis.wait_for_selector("text=Menunggu persetujuan"); ok("masuk kelas -> status menunggu")
    sis.click("a:has-text('Halaman tunggu')"); sis.wait_for_url("**/siswa/kelas/*"); sis.wait_for_selector("h2:has-text('Menunggu persetujuan guru')"); ok("siswa di halaman tunggu")

    # Guru lihat halaman tunggu, cek kode & jenjang, setujui
    gur.click("text=Informatika 7A"); gur.click(".tabbar button:has-text('Halaman tunggu')")
    gur.wait_for_selector(f"text={kode}"); gur.wait_for_selector("text=Jenjang SMP"); ok("guru melihat kode identitas + jenjang di halaman tunggu")
    gur.click("button:text-is('Setujui')"); sis.wait_for_selector("text=Belum ada tugas dari guru", timeout=8000); ok("siswa otomatis masuk kelas setelah disetujui")

    # Guru buat soal sandbox
    gur.click(".tabbar button:has-text('Soal sandbox')"); gur.click("button:has-text('Buat soal baru')")
    assert gur.locator(".blockly-box").count()==0 and gur.locator("label:has-text('Bahasa')").count()==1; ok("kelas SMP: soal berupa ketikan program (ada pilihan bahasa, tanpa blok)")
    gur.fill("label:has-text('Judul soal') input","Cetak Halo"); gur.fill("label:has-text('Deskripsi') textarea","Cetak Halo Dunia")
    gur.locator(".cm-content").nth(1).click(); gur.keyboard.type('console.log("Halo Dunia");')
    gur.click("button:has-text('Jalankan solusi dan isi kunci')"); gur.wait_for_selector("text=Kunci keluaran terisi"); 
    assert "Halo Dunia" in gur.locator("label:has-text('Kunci keluaran') textarea").input_value(); ok("kunci keluaran dari solusi")
    gur.click("button:has-text('Simpan soal')"); gur.wait_for_selector("text=Pemeriksaan otomatis aktif"); ok("soal tersimpan")

    # Siswa kerjakan & kumpulkan
    sis.click("a:has-text('Cetak Halo')"); sis.wait_for_selector(".cm-content")
    sis.locator(".cm-content").click(); sis.keyboard.type('console.log("Halo Dunia");'); sis.click("button:has-text('Kumpulkan')"); sis.wait_for_selector("text=Tugas dikumpulkan"); ok("siswa kumpulkan tugas")
    sis.wait_for_selector("text=Keluaran sesuai"); ok("pemeriksaan otomatis sesuai")

    # Guru menilai
    gur.click(".tabbar button:has-text('Penilaian')"); gur.click("button:text-is('Nilai')"); gur.fill("label:has-text('Nilai (0') input","90"); gur.fill("label:has-text('Komentar') textarea","Bagus")
    gur.click("button:text-is('Simpan nilai')"); gur.wait_for_selector("text=Nilai tersimpan")
    sis.wait_for_selector("text=Komentar guru:", timeout=8000); assert "90" in sis.inner_text("body"); ok("siswa melihat nilai & evaluasi")

    # Siswa 2 ikut kelas ke-2 guru? -> multi kelas guru
    gur.click("text=← Dashboard"); gur.fill("label:has-text('Nama kelas') input","Informatika 7B"); gur.fill("label:has-text('Kode kelas') input","INF7B"); gur.fill("label:has-text('Password kelas') input","pw7b")
    gur.click("button:has-text('Buat kelas')"); gur.wait_for_selector("text=Pilih jenjang kelas"); ok("jenjang kelas wajib dipilih")
    gur.click("label:has-text('SMP')"); gur.click("button:has-text('Buat kelas')"); gur.wait_for_selector("text=Pilih minimal satu indikator kurikulum"); ok("indikator kurikulum wajib dipilih")
    gur.click("label:has-text('Berpikir Komputasional')"); gur.click("label:has-text('Pemanfaatan dan Pengembangan KA')"); gur.click("button:has-text('Buat kelas')"); gur.wait_for_selector("text=Informatika 7B")
    kartu=gur.locator("a:has-text('Informatika 7B')").inner_text(); assert "Berpikir Komputasional" in kartu and "Pemanfaatan dan Pengembangan KA" in kartu and "Literasi" not in kartu; ok("bisa pilih lebih dari 1 indikator, tampil di kartu kelas"); ok("guru punya lebih dari 1 kelas")
    sis.click("text=← Dashboard"); sis.fill("label:has-text('Kode kelas') input","INF7B"); sis.fill("label:has-text('Password kelas') input","pw7b"); sis.click("button:has-text('Kirim permintaan')")
    sis.wait_for_selector("text=Informatika 7B"); ok("siswa bisa lebih dari 1 kelas")

    # Reset pw kelas 7A -> siswa harus masuk ulang, nilai tetap
    gur.click("text=Informatika 7A"); gur.click(".tabbar button:has-text('Pengaturan')")
    gur.click("label:has-text('Pemanfaatan dan Pengembangan KA')"); gur.click("button:has-text('Simpan indikator')"); gur.wait_for_selector("text=Indikator kurikulum kelas diperbarui")
    for n in ("Berpikir Komputasional","Literasi dan Etika KA","Pemanfaatan dan Pengembangan KA"): gur.click(f"label:has-text('{n}')")
    gur.click("button:has-text('Simpan indikator')"); gur.wait_for_selector("text=Pilih minimal satu indikator kurikulum"); ok("indikator tidak boleh dikosongkan")
    gur.click("label:has-text('Berpikir Komputasional')"); gur.click("button:has-text('Simpan indikator')"); gur.wait_for_selector("text=Indikator kurikulum kelas diperbarui"); ok("guru mengubah indikator kelas")
    gur.fill("label:has-text('Password kelas baru') input","baru999"); gur.click("button:has-text('Ganti password')")
    gur.wait_for_selector("text=Password kelas diganti")
    sis.wait_for_selector("text=Masuk ulang", timeout=8000); ok("siswa diminta masuk ulang setelah reset pw")
    sis.click("a:has-text('Masuk ulang')"); sis.fill("label:has-text('Password kelas baru') input","lama"); sis.click("button:has-text('Masuk ulang')"); sis.wait_for_selector("text=Password kelas salah"); ok("pw lama ditolak")
    sis.fill("label:has-text('Password kelas baru') input","baru999"); sis.click("button:has-text('Masuk ulang')"); sis.wait_for_selector("text=Nilai 90", timeout=8000); sis.wait_for_selector("ul[aria-label='Indikator kurikulum kelas'] >> text=Berpikir Komputasional"); ok("siswa melihat indikator kelas"); ok("masuk ulang berhasil, nilai tidak berubah, tanpa persetujuan ulang")

    # Guru keluarkan siswa, dan siswa keluar sendiri
    gur.click(".tabbar button:has-text('Siswa')"); gur.once("dialog", lambda d: d.accept()); gur.click("button:has-text('Keluarkan')")
    sis.wait_for_selector("text=Kelas tidak tersedia", timeout=8000); ok("guru bisa mengeluarkan siswa")
    sis.click("text=Ke dashboard"); sis.once("dialog", lambda d: d.accept()); sis.click("button:has-text('Keluar kelas')"); sis.wait_for_selector("text=belum tergabung", timeout=8000); ok("siswa keluar kelas tanpa persetujuan")

    # Ganti jenjang
    sis.select_option("#jenjang","sma"); sis.click("button:has-text('Simpan')"); sis.wait_for_selector("text=Jenjang diperbarui"); ok("siswa ganti jenjang")

    # Hapus kelas -> siswa keluar otomatis
    sis.fill("label:has-text('Kode kelas') input","INF7B"); sis.fill("label:has-text('Password kelas') input","pw7b"); sis.click("button:has-text('Kirim permintaan')"); sis.wait_for_selector("text=Menunggu persetujuan")
    gur.click("text=← Dashboard"); gur.click("text=Informatika 7B"); gur.click(".tabbar button:has-text('Halaman tunggu')"); gur.click("button:text-is('Setujui')")
    gur.click(".tabbar button:has-text('Pengaturan')"); gur.once("dialog", lambda d: d.accept()); gur.click("button:has-text('Hapus kelas')")
    gur.wait_for_selector("text=Dashboard guru"); sis.wait_for_selector("text=dihapus oleh guru", timeout=8000); ok("hapus kelas -> siswa otomatis keluar + notifikasi")

    # ---- Kelas SD: soal berupa blok ----
    def seret_print(pg, kotak):
        kotak.locator(".blocklyToolboxCategory:has-text('Teks')").click()
        pg.wait_for_timeout(500)
        blk = kotak.locator(".blocklyFlyout .blocklyDraggable").first.bounding_box()
        area = kotak.bounding_box()
        pg.mouse.move(blk["x"]+15, blk["y"]+blk["height"]/2); pg.mouse.down()
        pg.mouse.move(area["x"]+area["width"]*0.6, area["y"]+area["height"]*0.5, steps=15); pg.mouse.up()
        pg.wait_for_timeout(300)
    gur.click("label:has-text('SD')"); gur.click("label:has-text('Berpikir Komputasional')")
    gur.fill("label:has-text('Nama kelas') input","Kelas SD 5"); gur.fill("label:has-text('Kode kelas') input","SDLIMA"); gur.fill("label:has-text('Password kelas') input","sdpw")
    gur.click("button:has-text('Buat kelas')"); gur.wait_for_selector("text=Kelas SD 5"); ok("kelas SD dibuat dengan jenjang SD")
    gur.click("a:has-text('Kelas SD 5')"); gur.wait_for_selector("text=Soal sandbox berupa susunan blok"); ok("header kelas SD menyebut soal berupa blok")
    gur.click(".tabbar button:has-text('Soal sandbox')"); gur.click("button:has-text('Buat soal baru')")
    gur.wait_for_selector("h2:has-text('Soal sandbox blok (SD)')"); assert gur.locator("label:has-text('Bahasa')").count()==0 and gur.locator(".cm-editor").count()==0; ok("kelas SD: tanpa pilihan bahasa dan tanpa editor ketik")
    gur.wait_for_selector(".blocklyMainBackground"); assert gur.locator(".blockly-box").count()==2
    gur.fill("label:has-text('Judul soal') input","Cetak satu kali")
    seret_print(gur, gur.locator(".blockly-box").nth(1))
    gur.click("button:text-is('Jalankan')"); gur.wait_for_selector("pre:has-text('abc')"); ok("blok solusi berjalan di sandbox")
    gur.click("button:has-text('Jalankan solusi dan isi kunci')"); gur.wait_for_selector("text=Kunci keluaran terisi")
    gur.click("button:text-is('Simpan soal')"); gur.wait_for_selector("text=Pemeriksaan otomatis aktif"); gur.wait_for_selector("text=Blok ·"); ok("soal blok tersimpan")
    sis3=ctx.new_page(); sis3.on("pageerror", lambda e: errs.append(str(e)))
    sis3.goto(U+"/daftar?peran=siswa"); sis3.fill("label:has-text('Nama lengkap') input","Sinta"); sis3.fill("label:has-text('Email') input","sinta@m.id"); sis3.fill("label:has-text('Password') input","sinta123"); sis3.click("label:has-text('SD')"); sis3.click("button:has-text('Daftar')"); sis3.wait_for_selector("text=Dashboard siswa")
    sis3.fill("label:has-text('Kode kelas') input","sdlima"); sis3.fill("label:has-text('Password kelas') input","sdpw"); sis3.click("button:has-text('Kirim permintaan')"); sis3.wait_for_selector("text=Menunggu persetujuan")
    gur.click(".tabbar button:has-text('Halaman tunggu')"); gur.click("button:text-is('Setujui')")
    sis3.click("a:has-text('Buka kelas')"); sis3.wait_for_selector("a:has-text('Cetak satu kali')", timeout=8000); sis3.click("a:has-text('Cetak satu kali')")
    sis3.wait_for_selector(".blocklyMainBackground"); assert sis3.locator(".cm-editor").count()==0; ok("siswa SD mengerjakan dengan editor blok")
    seret_print(sis3, sis3.locator(".blockly-box").first)
    sis3.click("button:has-text('Kumpulkan')"); sis3.wait_for_selector("text=Tugas dikumpulkan"); sis3.wait_for_selector("text=Keluaran sesuai"); ok("siswa SD kumpulkan blok, cocok dengan kunci")
    gur.click(".tabbar button:has-text('Penilaian')"); gur.click("button:text-is('Nilai')"); gur.wait_for_selector("text=Susunan blok jawaban"); gur.wait_for_selector("text=Kode hasil blok"); ok("guru melihat susunan blok jawaban siswa")
    gur.fill("label:has-text('Nilai (0') input","100"); gur.click("button:text-is('Simpan nilai')"); sis3.wait_for_selector("text=Komentar guru:", timeout=8000); ok("siswa SD melihat nilai")

    # ================= FITUR ADMIN =================
    def tab_admin(nama): adm.locator(".tabbar").first.locator(f"button:has-text('{nama}')").click()
    tab_admin("Ringkasan"); adm.wait_for_selector("text=Guru disetujui"); ok("ringkasan admin tampil")

    # -- perbaikan data guru, tolak, buka kembali
    gur2=ctx.new_page(); gur2.on("pageerror", lambda e: errs.append(str(e)))
    gur2.goto(U+"/daftar?peran=guru"); gur2.fill("label:has-text('Nama lengkap') input","Pak Doni"); gur2.fill("label:has-text('NIP / NUPTK') input","x"); gur2.fill("label:has-text('Nama sekolah') input","SMAN 2"); gur2.fill("label:has-text('Nomor HP') input","082"); gur2.fill("label:has-text('Email (sebaiknya') input","doni@s.id"); gur2.locator("label:has-text('Password') input").first.fill("rahasia2"); gur2.click("button:has-text('Daftar')"); gur2.wait_for_selector("text=sedang diverifikasi")
    tab_admin("Verifikasi guru"); adm.wait_for_selector("text=Pak Doni")
    adm.click("button:text-is('Minta perbaikan')"); adm.wait_for_selector("text=Tulis data apa yang perlu diperbaiki"); ok("minta perbaikan wajib disertai catatan")
    adm.fill("label:has-text('Catatan') textarea","NIP tidak terbaca"); adm.click("button:text-is('Minta perbaikan')")
    gur2.wait_for_selector("text=Perbaiki data pendaftaranmu", timeout=8000); gur2.wait_for_selector("text=NIP tidak terbaca"); ok("guru melihat catatan perbaikan + notifikasi")
    gur2.fill("label:has-text('NIP / NUPTK') input","198505052010"); gur2.click("button:has-text('Ajukan ulang')"); gur2.wait_for_selector("text=sedang diverifikasi"); ok("guru mengajukan ulang setelah perbaikan")
    adm.wait_for_selector("text=198505052010"); adm.click("button:text-is('Tolak')"); adm.wait_for_selector("text=Tulis alasan penolakan"); adm.fill("label:has-text('Catatan') textarea","Sekolah tidak valid"); adm.click("button:text-is('Tolak')")
    gur2.wait_for_selector("text=Akun guru belum disetujui", timeout=8000); ok("guru ditolak melihat alasan")
    adm.locator(".tabbar").nth(1).locator("button:has-text('Ditolak')").click(); adm.click("button:has-text('Buka kembali pengajuan')"); gur2.wait_for_selector("text=sedang diverifikasi", timeout=8000); ok("admin membuka kembali pengajuan yang ditolak")

    # -- kelola pengguna
    tab_admin("Pengguna"); adm.fill("label:has-text('Cari nama') input","budi"); adm.click("button[aria-label='Kelola Budi']")
    adm.fill("label:has-text('Nonaktifkan akun: alasan') input","uji"); adm.click("button:text-is('Nonaktifkan')")
    sis.wait_for_selector("h1:has-text('Masuk')", timeout=8000); ok("akun dinonaktifkan: sesi siswa langsung berakhir")
    sis.fill("label:has-text('Email') input","budi@mail.id"); sis.fill("label:has-text('Password') input","budi123"); sis.click("button:has-text('Masuk')"); sis.wait_for_selector("text=Akun ini dinonaktifkan"); ok("akun nonaktif tidak bisa masuk")
    adm.click("button:has-text('Aktifkan kembali')"); sis.click("button:has-text('Masuk')"); sis.wait_for_selector("text=Dashboard siswa", timeout=8000); ok("akun diaktifkan kembali bisa masuk")
    adm.fill("label:has-text('Reset password: password sementara') input","sementara1"); adm.click("button:text-is('Reset password')"); adm.wait_for_selector("text=Password sementara ditetapkan")
    sis.click("text=Keluar"); sis.fill("label:has-text('Email') input","budi@mail.id"); sis.fill("label:has-text('Password') input","sementara1"); sis.click("button:has-text('Masuk')")
    sis.wait_for_selector("text=Password-mu bersifat sementara"); sis.goto(U+"/siswa"); sis.wait_for_selector("text=Password-mu bersifat sementara"); ok("reset password oleh admin: pengguna dipaksa ganti password")
    sis.fill("input[autocomplete=current-password]","sementara1"); sis.locator("input[autocomplete=new-password]").nth(0).fill("budiBaru1"); sis.locator("input[autocomplete=new-password]").nth(1).fill("budiBaru1"); sis.click("button:has-text('Simpan password')"); sis.wait_for_selector("text=Password berhasil diganti")
    sis.goto(U+"/siswa"); sis.wait_for_selector("text=Dashboard siswa"); ok("setelah ganti password, dashboard terbuka")

    # -- admin lain, akun sendiri, hapus akun
    adm.fill("label:has-text('Cari nama') input",""); adm.click("button:has-text('Tambah admin')")
    adm.fill("label:has-text('Nama') input >> nth=0","Admin Dua"); adm.fill("label:has-text('Email') input","admin2@lesgo.id"); adm.fill("label:has-text('Password sementara') input","sementara2"); adm.click("button:has-text('Simpan admin')"); adm.wait_for_selector("text=Admin ditambahkan"); ok("admin dapat menambah admin lain")
    adm.fill("label:has-text('Cari nama') input","Admin LesGo"); adm.click("button[aria-label='Kelola Admin LesGo']"); adm.wait_for_selector("text=Kamu tidak bisa menonaktifkan atau menghapus akun sendiri"); ok("admin tidak bisa menghapus/menonaktifkan akun sendiri")
    adm.fill("label:has-text('Cari nama') input","sinta"); adm.click("button[aria-label='Kelola Sinta']"); adm.once("dialog", lambda d: d.accept()); adm.click("button:text-is('Hapus akun')")
    adm.wait_for_selector("text=Tidak ada pengguna yang cocok"); ok("admin menghapus akun siswa")

    # -- kelas
    tab_admin("Kelas"); adm.wait_for_selector("text=Informatika 7A"); adm.wait_for_selector("text=Kelas SD 5"); adm.once("dialog", lambda d: d.accept()); adm.click("button[aria-label='Hapus kelas Kelas SD 5']")
    adm.wait_for_selector("text=Kelas SD 5", state="detached"); ok("admin melihat semua kelas dan menghapus kelas")

    # -- konten
    tab_admin("Konten modul"); adm.fill("label:has-text('Judul modul') input","Robot Sapa Edisi Expo"); adm.click("button:has-text('Simpan konten')"); adm.wait_for_selector("text=Konten modul disimpan")
    sis.goto(U+"/"); sis.wait_for_selector("text=Robot Sapa Edisi Expo"); ok("perubahan konten modul langsung tampil di beranda")
    adm.once("dialog", lambda d: d.accept()); adm.click("button:has-text('Kembalikan ke bawaan')"); sis.wait_for_selector("text=Robot Sapa: Urutan Langkah", timeout=8000); ok("konten dikembalikan ke bawaan")

    # -- log audit
    tab_admin("Log audit")
    for a in ("Setujui guru","Minta perbaikan data guru","Tolak guru","Buka kembali pengajuan guru","Nonaktifkan akun","Aktifkan akun","Reset password akun","Tambah admin","Hapus akun","Hapus kelas","Ubah konten modul"):
        adm.wait_for_selector(f"td:text-is('{a}')")
    ok("log audit mencatat semua tindakan admin")
    print("errors:", errs)
    b.close()
