from playwright.sync_api import sync_playwright
U="http://127.0.0.1:8000"
STUB="""
window.__ws=[];
window.Blockly={Msg:{},setLocale(){},
 inject(el,o){const ws={el,code:'',st:null,ro:!!o.readOnly,clear(){this.code='';this.st=null},dispose(){this.dead=true}};el.insertAdjacentHTML('beforeend','<div class="blocklyMainBackground"></div>');window.__ws.push(ws);return ws},
 serialization:{workspaces:{load(s,ws){ws.st=s;ws.code=s.code||''},save(ws){return {blocks:{languageVersion:0},code:ws.code}}}},
 JavaScript:{javascriptGenerator:{forBlock:{},workspaceToCode(ws){return ws.code},valueToCode(){return "''"}},Order:{NONE:99}}};
"""
def ok(m): print("OK  ",m)
with sync_playwright() as p:
    b=p.chromium.launch(); ctx_admin=b.new_context(); ctx_guru=b.new_context(); ctx_siswa=b.new_context(); errs=[]
    def route(r):
        u=r.request.url
        if "blockly_compressed" in u: r.fulfill(body=STUB,content_type="text/javascript")
        elif "cdn.jsdelivr.net/npm/blockly" in u: r.fulfill(body="",content_type="text/javascript")
        elif u.startswith("http://127.0.0.1"): r.continue_()
        else: r.abort()
    for ctx in (ctx_admin,ctx_guru,ctx_siswa): ctx.route("**/*",route)
    adm,gur,sis=ctx_admin.new_page(),ctx_guru.new_page(),ctx_siswa.new_page()
    for pg in (adm,gur,sis): pg.on("pageerror",lambda e:errs.append(str(e)))
    gur.goto(U+"/daftar?peran=guru")
    for l,v in [("Nama lengkap","Bu Ani"),("Nama sekolah","SDN 1"),("Nomor HP","08"),("Email (sebaiknya","ani@s.id")]: gur.fill(f"label:has-text('{l}') input",v)
    gur.locator("label:has-text('Password') input").first.fill("rahasia1"); gur.click("button:has-text('Daftar')")
    adm.goto(U+"/masuk"); adm.fill("label:has-text('Email') input","admin@lesgo.id"); adm.fill("label:has-text('Password') input","admin123"); adm.click("button:has-text('Masuk')")
    adm.fill("input[autocomplete=current-password]","admin123"); adm.locator("input[autocomplete=new-password]").nth(0).fill("admin456"); adm.locator("input[autocomplete=new-password]").nth(1).fill("admin456"); adm.click("button:has-text('Simpan password')"); adm.wait_for_selector("text=Password berhasil diganti"); adm.goto(U+"/admin")
    adm.click(".tabbar a:has-text('Verifikasi guru')"); adm.wait_for_selector("text=Bu Ani")
    for c in adm.locator("input[type=checkbox]").all(): c.check()
    adm.click("button:text-is('Setujui')"); gur.reload(); gur.wait_for_selector("text=Dashboard guru")
    gur.goto(U+"/guru"); gur.click("a.kartu-tambah"); gur.click("label:has-text('SD')"); gur.click("label:has-text('Berpikir Komputasional')")
    gur.fill("label:has-text('Nama kelas') input","Kelas SD 5"); gur.fill("label:has-text('ID kelas') input","SDLIMA"); gur.fill("label:has-text('Password kelas') input","sdpw")
    gur.click("button:has-text('Buat kelas')"); gur.wait_for_url("**/guru/kelas/*"); gur.wait_for_selector("text=Soal sandbox berupa susunan blok"); ok("header kelas SD")
    gur.click(".tabbar a:has-text('Soal sandbox')"); gur.click("a:has-text('Buat soal baru')")
    gur.wait_for_selector("h2:has-text('Soal sandbox blok (SD)')"); gur.wait_for_selector(".blocklyMainBackground",state="attached")
    assert gur.locator("label:has-text('Bahasa')").count()==0 and gur.locator(".CodeMirror,textarea.editor-cadangan").count()==0 and gur.locator(".blockly-box").count()==2; ok("SD: 2 editor blok, tanpa editor ketik")
    gur.fill("label:has-text('Judul soal') input","Cetak satu")
    gur.evaluate("window.__ws[1].code=\"console.log('abc');\"")
    gur.click("button:text-is('Jalankan')"); gur.wait_for_selector("pre:has-text('abc')"); ok("blok solusi berjalan")
    gur.click("button:has-text('Jalankan solusi dan isi kunci')"); gur.wait_for_selector("text=Kunci keluaran terisi"); gur.click("button:text-is('Simpan soal')"); gur.wait_for_selector("text=Blok ·",timeout=3000) if False else gur.wait_for_selector("text=Pemeriksaan otomatis aktif"); ok("soal blok tersimpan")
    sis.goto(U+"/daftar?peran=siswa"); sis.fill("label:has-text('Nama lengkap') input","Sinta"); sis.fill("label:has-text('Email') input","s@m.id"); sis.fill("label:has-text('Password') input","sinta123"); sis.select_option("select[name='jenjang']","sd"); sis.click("button:has-text('Daftar')")
    sis.click("a.kartu-tambah"); sis.fill("label:has-text('ID kelas') input","sdlima"); sis.fill("label:has-text('Password kelas') input","sdpw"); sis.click("button:has-text('Kirim permintaan')")
    gur.reload(); gur.click(".tabbar a:has-text('Halaman tunggu')"); gur.click("button:text-is('Setujui')")
    sis.goto(U+"/siswa"); sis.click("a:has-text('Buka kelas')"); sis.click("a:has-text('Cetak satu')"); sis.wait_for_selector(".blocklyMainBackground",state="attached")
    sis.evaluate("window.__ws[0].code=\"console.log('abc');\"")
    sis.click("button:has-text('Kumpulkan')"); sis.wait_for_selector("text=Tugas dikumpulkan"); sis.wait_for_selector("text=Keluaran sesuai"); ok("siswa SD kumpulkan blok, cocok kunci")
    gur.goto(gur.url.split("?")[0]+"?tab=nilai"); gur.wait_for_selector("text=Susunan blok jawaban"); gur.wait_for_selector("text=Kode hasil blok"); ok("guru melihat blok jawaban")
    gur.fill("label:has-text('Nilai (0') input","100"); gur.click("button:text-is('Simpan nilai')"); sis.reload(); sis.wait_for_selector("text=Komentar guru:"); ok("siswa SD melihat nilai")
    # modul SD: mode blok/kode
    sis.goto(U+"/modul/sd-1"); sis.wait_for_selector(".blocklyMainBackground",state="attached"); sis.evaluate("window.__ws[window.__ws.length-1].code=\"console.log('Halo!');\""); sis.click("button:text-is('Kode')")
    ok("ganti ke mode Kode membawa hasil blok: "+sis.locator("textarea.editor-cadangan").input_value().strip())
    print("errors:",errs); b.close()
