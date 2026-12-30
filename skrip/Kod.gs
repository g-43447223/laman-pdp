/* =====================================================================
   Laman PdP: skrip "Mod Guru".
   Ditampal dalam Google Sheet: Extensions > Apps Script.
   Tiada kata laluan dalam fail ini. Kata laluan ditetapkan melalui menu
   "Laman PdP" dalam Sheet dan disimpan dalam bentuk hash sahaja.
   ===================================================================== */
var TAB_DATA = ["DSKP", "RPT", "RPH", "Jadual", "Kelas", "Murid", "HasilKerja", "Pentaksiran"];
var TAB_SEMUA = ["Tetapan", "Elemen"].concat(TAB_DATA);
// Nama murid dan rekod TP disimpan dalam fail Google Sheet BERASINGAN yang tidak dikongsi kepada sesiapa.
var FAIL_PBD = "Laman PdP - PBD Murid (SULIT)";
var LAJUR_PBD = {
  Murid: ["Kelas", "Nama Murid", "ID"],
  Rekod: ["ID", "Sesi", "Tarikh", "MuridID", "Murid", "Kelas", "Bidang", "Standard", "TP", "Markah", "Kaedah", "Tugasan", "TugasanID", "Gambar", "Catatan"],
  Keseluruhan: ["ID", "Sesi", "Tempoh", "MuridID", "Murid", "Kelas", "TP", "Ulasan"],
  RPHGuru: ["Tarikh", "Kelas", "Masa", "Hadir", "Capai", "Refleksi", "Ubahan"],
  RPHBahan: ["Tahun", "Minggu", "Bil", "Jenis", "Bidang", "Tajuk", "Isi"]
};
var BIDANG = ["Al-Quran: Bacaan", "Al-Quran: Hafazan", "Al-Quran: Kefahaman", "Hadis", "Akidah", "Ibadah", "Sirah", "Adab", "Jawi"];
// Fail Word RPH 2027 Kumpulan B dalam Drive (perkongsian Cikgu2Cikgu)
var FAIL_RPH = { "4": "1fjEnPQPNcpDgwzwvYv_4MsjsFTyT4VXY", "5": "17XN0GyhpyJkbjod878yZl4dgVL4oPxZd", "6": "1Igm87UJqZQNkaqV01G6dqOIsLdGjnPPB" };
var FOLDER_GAMBAR = "Laman PdP - Gambar", FOLDER_SANDARAN = "Laman PdP - Sandaran (SULIT)", SANDARAN_HARI = 7, SANDARAN_MAKS = 8;
var FOLDER_RPH = "Laman PdP - RPH Mingguan";
var HARI_SESI = 30, CUBA_MAKS = 8, KUNCI_SAAT = 900;

function onOpen() {
  SpreadsheetApp.getUi().createMenu("Laman PdP")
    .addItem("Tetapkan kata laluan Mod Guru", "tetapkanKata")
    .addItem("Log keluar semua peranti", "keluarSemua").addToUi();
}

function tetapkanKata() {
  var ui = SpreadsheetApp.getUi();
  var j = ui.prompt("Kata laluan Mod Guru", "Taip kata laluan baharu (sekurang-kurangnya 8 aksara). Jangan guna kata laluan DELIMa anda.", ui.ButtonSet.OK_CANCEL);
  if (j.getSelectedButton() !== ui.Button.OK) return;
  var k = j.getResponseText().trim();
  if (k.length < 8) { ui.alert("Terlalu pendek. Guna sekurang-kurangnya 8 aksara."); return; }
  siapkan_();
  var garam = Utilities.getUuid(), p = PropertiesService.getScriptProperties();
  p.setProperty("garam", garam); p.setProperty("kata", hash_(garam + k)); p.deleteProperty("sesi");
  CacheService.getScriptCache().remove("cuba");
  ui.alert("Siap. Buka laman anda, tekan menu, kemudian Mod Guru.");
}

function keluarSemua() {
  PropertiesService.getScriptProperties().deleteProperty("sesi");
  SpreadsheetApp.getUi().alert("Semua peranti sudah dilog keluar.");
}

// Tambah lajur Unit (jika belum ada) dan folder gambar
function siapkan_() {
  var h = helaian_("HasilKerja");
  lajur_(h, "Unit", "Kelas");
  lajur_(h, "Bidang", "Unit");
  isiID_(h);
  folder_(); pindahMurid_(); isiID_(helaian_("Murid"));
}
function muridUmum_() { return SpreadsheetApp.getActiveSpreadsheet().getSheetByName("Murid"); }
// Nama murid tidak boleh berada dalam Sheet yang boleh dibaca umum: pindahkan ke fail sulit, semak, kemudian buang tab umum
function pindahMurid_() {
  var f = failPBD_(), s = f.getSheetByName("Murid") || tabBaru_(f, "Murid"), u = muridUmum_();
  if (!u) return;
  isiID_(u); // ID ditulis dahulu supaya cubaan semula tidak menggandakan murid
  SpreadsheetApp.flush();
  tajuk_(u).forEach(function (h) { if (h) lajur_(s, h); }); // kekalkan lajur tambahan guru
  var ada = {}, t = tajuk_(s), lama = bacaH_(s), semua = bacaH_(u);
  lama.forEach(function (r) { ada[nilaiIkut_(r, "ID")] = 1; });
  var baru = semua.filter(function (r) { return !ada[nilaiIkut_(r, "ID")]; });
  tulisBawah_(s, lama, baru.map(function (r) { return t.map(function (h) { return bersih_(nilaiIkut_(r, h)); }); }));
  SpreadsheetApp.flush();
  var siap = {}; bacaH_(s).forEach(function (r) { siap[nilaiIkut_(r, "ID")] = String(nilaiIkut_(r, "Nama Murid")); });
  if (semua.some(function (r) { return siap[nilaiIkut_(r, "ID")] !== bersih_(nilaiIkut_(r, "Nama Murid")); })) throw new Error("Senarai murid gagal dipindahkan. Tiada data dibuang.");
  SpreadsheetApp.getActiveSpreadsheet().deleteSheet(u);
  // Teks asal templat tidak lagi tepat; teks yang sudah diubah guru dibiarkan
  var e = helaian_("Elemen"), te = tajuk_(e);
  baca_("Elemen").forEach(function (r) {
    if (nilaiIkut_(r, "Tajuk") === "Senarai Kelas & Murid") tulis_(e, r._r, cari_(te, "Tajuk") + 1, "Senarai Kelas");
    if (nilaiIkut_(r, "Penerangan") === "Kelas yang diajar beserta senarai murid.") tulis_(e, r._r, cari_(te, "Penerangan") + 1, "Kelas yang diajar.");
  });
}
function lajur_(s, lajur, selepas) { // tambah lajur jika belum ada
  var t = tajuk_(s);
  if (cari_(t, lajur) >= 0) return;
  var i = (selepas && cari_(t, selepas) + 1) || t.length;
  s.insertColumnAfter(i);
  s.getRange(1, i + 1).setValue(lajur);
}
// Setiap murid & tugasan ada ID tetap, supaya rekod TP kekal betul walaupun nama atau susunan baris berubah
function isiID_(s) {
  lajur_(s, "ID");
  var j = cari_(tajuk_(s), "ID") + 1;
  bacaH_(s).forEach(function (r) { if (!String(nilaiIkut_(r, "ID")).trim()) tulis_(s, r._r, j, idBaru_()); });
}
function perluID_(nama) {
  var s = helaian_(nama), t = tajuk_(s);
  return cari_(t, "ID") < 0 || baca_(nama).some(function (r) { return !String(nilaiIkut_(r, "ID")).trim(); });
}
function idBaru_() { return Utilities.getUuid().slice(0, 13); }

function doGet() { return json_({ ok: true, nama: "Laman PdP", versi: 6 }); }

function doPost(e) {
  try {
    var q = JSON.parse(e.postData.contents);
    if (q.aksi === "masuk") return json_(masuk_(String(q.kata || "")));
    if (!sesiSah_(String(q.token || ""))) return json_({ ok: false, kod: "sesi", ralat: "Sila masuk semula." });
    if (q.aksi === "semua") return json_(muat_());
    if (q.aksi === "bahan") return json_({ ok: true, bahan: bahan_(q) });
    if (q.aksi === "sandar") return json_({ ok: true, sandaran: sandar_(q.paksa === true) });
    if (q.aksi === "gambar") return json_({ ok: true, pautan: simpanGambar_(q) });
    if (q.aksi === "failrph") return json_({ ok: true, fail: simpanRPH_(q) });
    if (q.aksi === "keluar") { buangSesi_(String(q.token)); return json_({ ok: true }); }
    var kerja = { tambah: tambah_, ubah: ubah_, padam: padam_, unit: unit_, tetapan: tetapan_, nilai: nilai_, keseluruhan: keseluruhan_, rph: rph_, "import": import_, jadual: jadual_ }[q.aksi];
    if (!kerja) throw new Error("Arahan tidak dikenali.");

    var kunci = LockService.getScriptLock();
    kunci.waitLock(20000);
    try {
      // Hantaran semula selepas talian terputus tidak ditulis dua kali
      var c = CacheService.getScriptCache(), op = "op_" + String(q.op || "").slice(0, 60);
      if (!q.op || !c.get(op)) { kerja(q); SpreadsheetApp.flush(); if (q.op) c.put(op, "1", 3600); }
      // pulangkan bahagian yang berubah sahaja supaya cepat
      var h = { ok: true };
      if (["nilai", "keseluruhan", "rph", "import"].indexOf(q.aksi) < 0) h.data = q.aksi === "tetapan" ? ambil_(["Tetapan"]) : q.aksi === "unit" ? ambil_(["HasilKerja"]) : q.aksi === "jadual" ? ambil_(["Jadual", "Kelas"]) : ambil_(q.tab === "Kelas" ? TAB_DATA : [q.tab]);
      if (q.aksi === "rph" || q.tab === "Kelas") h.rph = rphGuru_();
      if (q.aksi === "import") h.indeks = indeks_();
      if (["nilai", "keseluruhan"].indexOf(q.aksi) >= 0 || q.nilai || q.tab === "HasilKerja") h.pbd = pbd_();
      return json_(h);
    } finally { kunci.releaseLock(); }
  } catch (x) {
    return json_({ ok: false, ralat: String(x && x.message || x) });
  }
}

// ---------- Log masuk ----------
function masuk_(kata) {
  var kunci = LockService.getScriptLock(); kunci.waitLock(20000);
  try {
    var c = CacheService.getScriptCache(), p = PropertiesService.getScriptProperties();
    var n = Number(c.get("cuba") || 0);
    if (n >= CUBA_MAKS) return { ok: false, ralat: "Terlalu banyak cubaan. Tunggu 15 minit." };
    if (!p.getProperty("kata")) return { ok: false, ralat: "Kata laluan belum ditetapkan. Buka Sheet, menu Laman PdP." };
    if (hash_(p.getProperty("garam") + kata.trim()) !== p.getProperty("kata")) {
      c.put("cuba", String(n + 1), KUNCI_SAAT);
      return { ok: false, ralat: "Kata laluan salah." };
    }
    c.remove("cuba");
    var token = Utilities.getUuid() + Utilities.getUuid(), s = sesi_();
    s[hash_(token)] = Date.now() + HARI_SESI * 864e5;
    var ks = Object.keys(s).sort(function (a, b) { return s[b] - s[a]; }).slice(0, 10), baru = {};
    ks.forEach(function (k) { baru[k] = s[k]; });
    p.setProperty("sesi", JSON.stringify(baru));
    return { ok: true, token: token };
  } finally { kunci.releaseLock(); }
}
function sesi_() {
  var s = JSON.parse(PropertiesService.getScriptProperties().getProperty("sesi") || "{}");
  Object.keys(s).forEach(function (k) { if (s[k] < Date.now()) delete s[k]; });
  return s;
}
function sesiSah_(t) { return t.length > 30 && !!sesi_()[hash_(t)]; }
function buangSesi_(t) {
  var s = sesi_(); delete s[hash_(t)];
  PropertiesService.getScriptProperties().setProperty("sesi", JSON.stringify(s));
}
function hash_(t) {
  return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, t, Utilities.Charset.UTF_8));
}

// ---------- Baca ----------
function helaian_(nama) {
  if (nama === "Murid") return helaianPBD_("Murid");
  var s = SpreadsheetApp.getActiveSpreadsheet().getSheetByName(nama);
  if (!s) throw new Error("Tab " + nama + " tiada dalam Sheet.");
  return s;
}
function tajuk_(s) {
  return s.getRange(1, 1, 1, Math.max(1, s.getLastColumn())).getDisplayValues()[0].map(function (h) { return h.trim(); });
}
function cari_(tajuk, nama) {
  return tajuk.map(function (h) { return h.toLowerCase(); }).indexOf(nama.toLowerCase());
}
function baca_(nama) { return bacaH_(helaian_(nama)); }
function bacaH_(s) {
  var semua = s.getDataRange().getDisplayValues(), t = semua[0].map(function (h) { return h.trim(); }), hasil = [];
  for (var i = 1; i < semua.length; i++) {
    if (!semua[i].some(function (x) { return x.trim(); })) continue;
    var o = { _r: i + 1 };
    t.forEach(function (h, j) { if (h) o[h] = semua[i][j]; });
    hasil.push(o);
  }
  return hasil;
}
function ambil_(tab) {
  var d = {}; tab.forEach(function (n) { d[n] = baca_(n); }); return d;
}
function muat_() {
  if (cari_(tajuk_(helaian_("HasilKerja")), "Bidang") < 0 || muridUmum_() || !failPBD_().getSheetByName("Murid") || perluID_("Murid") || perluID_("HasilKerja")) {
    var kunci = LockService.getScriptLock(); kunci.waitLock(20000);
    try { siapkan_(); SpreadsheetApp.flush(); } finally { kunci.releaseLock(); }
  }
  return { ok: true, data: ambil_(TAB_SEMUA), pbd: pbd_(), rph: rphGuru_(), indeks: indeks_(), sandaran: infoSandaran_() };
}

// ---------- Tulis ----------
function tabSah_(n) { if (TAB_DATA.indexOf(n) < 0) throw new Error("Tab tidak dibenarkan."); return n; }
function bersih_(x) { // teks biasa sahaja, bukan formula
  return String(x == null ? "" : x).slice(0, 5000).replace(/^[\s=]+/, "").replace(/\s+$/, "");
}
function tulis_(s, baris, lajur, nilai) {
  s.getRange(baris, lajur).setNumberFormat("@").setValue(bersih_(nilai));
}
function nilaiIkut_(data, tajuk) {
  var k = Object.keys(data || {}).filter(function (x) { return x.toLowerCase() === tajuk.toLowerCase(); })[0];
  return k === undefined ? undefined : data[k];
}
// Pastikan baris itu masih baris yang dilihat pengguna (nombor baris boleh berubah)
function pastikan_(nama, r, asal) {
  var b = baca_(nama).filter(function (x) { return x._r === Number(r); })[0];
  var sama = b && asal && Object.keys(b).every(function (k) { return k === "_r" || b[k] === String(asal[k] == null ? "" : asal[k]); });
  if (!sama) throw new Error("Data dalam Sheet sudah berubah. Tekan Muat semula data dan cuba lagi.");
  return b;
}
function tambah_(q) {
  var nama = tabSah_(q.tab), s = helaian_(nama), t = tajuk_(s), senarai = q.senarai || [];
  if (!senarai.length || senarai.length > 100) throw new Error("Bilangan rekod tidak sah.");
  var ada = baca_(nama);
  if (nama === "Murid") senarai.forEach(function (d) { d.ID = idBaru_(); });
  if (nama === "HasilKerja") { // unit & tajuk sama = tugasan yang sama
    var kawan = ada.filter(function (r) { return ["Unit", "Tajuk"].every(function (k) { return String(nilaiIkut_(r, k)).trim().toLowerCase() === bersih_(senarai[0][k]).toLowerCase(); }); })[0];
    var tid = (kawan && nilaiIkut_(kawan, "ID")) || idBaru_();
    senarai.forEach(function (d) { d.ID = tid; });
    if (q.nilai) semakNilai_(ringkas_(q, senarai)); // tolak dahulu sebelum apa-apa ditulis
  }
  var nilai = senarai.map(function (d) { return t.map(function (h) { return bersih_(nilaiIkut_(d, h)); }); });
  if (nilai.some(function (b) { return !b.join(""); })) throw new Error("Rekod kosong.");
  tulisBawah_(s, ada, nilai);
  if (nama === "HasilKerja" && q.nilai) nilai_({ senarai: [ringkas_(q, senarai)] });
}
function tulisBawah_(s, ada, nilai) { // tulis di bawah baris terakhir yang berisi
  if (!nilai.length) return;
  var mula = ada.length ? ada[ada.length - 1]._r + 1 : 2, perlu = mula + nilai.length - 1 - s.getMaxRows();
  if (perlu > 0) s.insertRowsAfter(s.getMaxRows(), perlu);
  s.getRange(mula, 1, nilai.length, nilai[0].length).setNumberFormat("@").setValues(nilai);
}
function ringkas_(q, senarai) { // hasil kerja seorang murid: terus jadi rekod TP
  var d = senarai[0], n = q.nilai;
  return { MuridID: n.MuridID, TP: n.TP, Markah: n.Markah, Kaedah: n.Kaedah, Bidang: d.Bidang, Tarikh: d.Tarikh, Tugasan: d.Tajuk, TugasanID: d.ID,
    Gambar: senarai.map(function (x) { return x.Gambar || ""; }).filter(String).join(" "), gabung: true };
}
function ubah_(q) {
  var nama = tabSah_(q.tab), lama = pastikan_(nama, q.r, q.asal), s = helaian_(nama);
  tajuk_(s).forEach(function (h, j) {
    var n = h ? nilaiIkut_(q.data, h) : undefined;
    if (n !== undefined && bersih_(n) !== lama[h]) tulis_(s, lama._r, j + 1, n);
  });
  if (nama === "Kelas") {
    var a = String(nilaiIkut_(lama, "Kelas") || "").trim(), b = bersih_(nilaiIkut_(q.data, "Kelas"));
    if (a && b && a !== b) namaKelas_(a, b);
  }
  if (nama === "HasilKerja") {
    var g = nilaiIkut_(q.data, "Gambar");
    if (g !== undefined && g !== nilaiIkut_(lama, "Gambar")) buangGambar_(nilaiIkut_(lama, "Gambar"));
  }
}
// Jadual waktu yang dibaca daripada gambar: tulis semua sekali gus, tambah kelas baharu, buang jadual lama jika diminta
function jadual_(q) {
  var hari = ["Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu", "Ahad"], s = helaian_("Jadual"), t = tajuk_(s), ada = baca_("Jadual"), n = q.senarai || [];
  if (!n.length || n.length > 100) throw new Error("Jadual kosong atau terlalu panjang.");
  if (n.some(function (d) { return hari.indexOf(d.Hari) < 0 || !/^\d{1,2}:\d{2} - \d{1,2}:\d{2}$/.test(d.Masa) || !bersih_(d.Kelas); })) throw new Error("Jadual tidak lengkap.");
  var k = helaian_("Kelas"), tk = tajuk_(k), kelas = baca_("Kelas"), nama = kelas.map(function (r) { return String(nilaiIkut_(r, "Kelas")).trim().toLowerCase(); });
  var baru = (q.kelas || []).filter(function (d) { var x = bersih_(d.Kelas).toLowerCase(); if (!x || nama.indexOf(x) >= 0) return false; nama.push(x); return true; });
  tulisBawah_(k, kelas, baru.map(function (d) { return tk.map(function (h) { return bersih_(nilaiIkut_(d, h)); }); }));
  tulisBawah_(s, ada, n.map(function (d) { return t.map(function (h) { return bersih_(nilaiIkut_(d, h)); }); }));
  if (q.ganti) ada.reverse().forEach(function (r) { buangBaris_(s, r._r); });
}
// Nama kelas ditukar: kemas kini juga di tab lain
function namaKelas_(a, b) {
  ["Murid", "Jadual", "RPH", "HasilKerja", "Pentaksiran"].forEach(function (nama) {
    var s = helaian_(nama), j = cari_(tajuk_(s), "Kelas"); if (j < 0) return;
    baca_(nama).forEach(function (r) {
      var l = String(nilaiIkut_(r, "Kelas") || ""), n = l.split(",").map(function (x) { x = x.trim(); return x === a ? b : x; }).join(", ");
      if (l.split(",").some(function (x) { return x.trim() === a; })) tulis_(s, r._r, j + 1, n);
    });
  });
  var g = failPBD_().getSheetByName("RPHGuru"), k = LAJUR_PBD.RPHGuru.indexOf("Kelas") + 1;
  rphGuru_().forEach(function (r) { if (r.Kelas === a) tulis_(g, r._r, k, b); });
}
function padam_(q) {
  var nama = tabSah_(q.tab), b = pastikan_(nama, q.r, q.asal);
  if (nama === "Kelas") { // murid dalam kelas itu turut dipadam (laman memberi amaran dahulu)
    var k = String(nilaiIkut_(b, "Kelas") || "").trim(), m = helaian_("Murid");
    if (k) baca_("Murid").filter(function (x) { return String(nilaiIkut_(x, "Kelas") || "").trim() === k; })
      .reverse().forEach(function (x) { buangBaris_(m, x._r); });
  }
  buangBaris_(helaian_(nama), b._r);
  if (nama === "HasilKerja") buangGambar_(nilaiIkut_(b, "Gambar"));
}
function buangBaris_(s, r) {
  if (s.getMaxRows() <= 2) s.insertRowsAfter(s.getMaxRows(), 1); // Sheet mesti ada sekurang-kurangnya satu baris data
  s.deleteRow(r);
}
function unit_(q) { // tukar nama folder unit
  var s = helaian_("HasilKerja"), j = cari_(tajuk_(s), "Unit"), n = bersih_(q.unit);
  if (j < 0) throw new Error("Lajur Unit tiada.");
  if (!n) throw new Error("Nama unit kosong.");
  (q.baris || []).map(function (x) { return pastikan_("HasilKerja", x._r, x); })
    .forEach(function (b) { tulis_(s, b._r, j + 1, n); });
}
function tetapan_(q) {
  var s = helaian_("Tetapan"), t = tajuk_(s), jn = cari_(t, "Nilai"), ada = {};
  baca_("Tetapan").forEach(function (r) { ada[String(nilaiIkut_(r, "Perkara")).trim().toLowerCase()] = r; });
  Object.keys(q.data || {}).forEach(function (k) {
    var r = ada[k.toLowerCase()];
    if (r && nilaiIkut_(r, "Nilai") !== bersih_(q.data[k])) tulis_(s, r._r, jn + 1, q.data[k]);
  });
}

// ---------- Bahan RPH: disalin sekali daripada fail Word dalam Drive ----------
var LABEL_RPH = {
  "تيما / بيدڠ": "bidang", "تاجوق": "tajuk", "ستندرد كاندوڠن": "sk", "ستندرد ڤمبلاجرن": "sp",
  "أوبجيكتيف ڤمبلاجرن": "objektif", "كريتيريا كجايأن": "kriteria", "اكتيۏيتي ڤدڤچ": "aktiviti",
  "ڤمبلاجرن تربيذا": "terbeza", "ستراتيݢي": "strategi", "قاعده ڤمبلاجرن": "kaedah",
  "باهن بنتو مڠاجر": "bbm", "الت ڤميكيرن": "alat", "تاهڤ ڤڠواسأن": "tp",
  "ايليمن مرنتس كوريكولوم": "emk", "نيلاي-نيلاي مورني": "nilai", "كماهيرن برفيكير": "kb",
  "كچرداسن ڤلباݢاي": "cerdas", "ڤنيلاين / ڤنتكسيرن": "penilaian", "ڤنتكسيرن بيليق درجه (PBD)": "pbd",
  "سوالن KBAT": "kbat", "چاتتن": "catatan", "روجوقن": "rujukan",
  "ميڠݢو ڤنديديقن سيۏيق": "sivik", "نيلاي ترس": "siviknilai", "تاجوق سيۏيق": "siviktajuk"
};
function teksWord_(x) {
  return (x.match(/<w:p[ >][\s\S]*?<\/w:p>/g) || []).map(function (p) {
    return (p.match(/<w:t(?: [^>]*)?>[^<]*<\/w:t>|<w:br\/>/g) || []).map(function (t) { return t === "<w:br/>" ? "\n" : t.replace(/<[^>]+>/g, ""); }).join("");
  }).join("\n").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"').replace(/&apos;/g, "'").replace(/&amp;/g, "&").trim();
}
function uraiRPH_(xml) { // setiap baris jadual: label | isi
  var hasil = [], kini = null;
  (xml.match(/<w:tr[ >][\s\S]*?<\/w:tr>/g) || []).forEach(function (b) {
    var s = (b.match(/<w:tc>[\s\S]*?<\/w:tc>/g) || []).map(teksWord_);
    if (s[0] === "نام ݢورو") { kini = {}; hasil.push(kini); }
    if (!kini) return;
    for (var i = 0; i + 1 < s.length; i += 2) { if (s[i] === "ميڠݢو") kini.minggu = Number(s[i + 1].replace(/\D/g, "")); else if (LABEL_RPH[s[i]] && s[i + 1]) kini[LABEL_RPH[s[i]]] = s[i + 1]; }
  });
  return hasil;
}
function jenisRPH_(b) { return /ختم|تسميع/.test(b) ? "K" : /جاوي/.test(b) ? "J" : /القر|حفظن|كفهمن|تجويد|تلاو/.test(b) ? "Q" : "U"; }
function import_(q) {
  var t = String(q.tahun), id = FAIL_RPH[t]; if (!id) throw new Error("Tahun tidak sah.");
  var fail = Utilities.unzip(DriveApp.getFileById(id).getBlob().setContentType("application/zip")).filter(function (b) { return b.getName() === "word/document.xml"; })[0];
  var r = fail ? uraiRPH_(fail.getDataAsString("UTF-8")) : [], bil = {};
  if (r.length < 100 || r.some(function (x) { return !x.minggu || !x.bidang || !x.tajuk || !x.objektif || !x.aktiviti; })) throw new Error("Susunan fail RPH Tahun " + t + " sudah berubah. Tiada data ditukar.");
  var baru = r.map(function (x) {
    var m = x.minggu, isi = {}; bil[m] = (bil[m] || 0) + 1;
    Object.keys(x).forEach(function (k) { if (["minggu", "bidang", "tajuk"].indexOf(k) < 0) isi[k] = x[k]; });
    return [t, String(m), String(bil[m]), jenisRPH_(x.bidang), x.bidang, x.tajuk, JSON.stringify(isi)];
  });
  var f = failPBD_(), s = f.getSheetByName("RPHBahan") || tabBaru_(f, "RPHBahan"), n = LAJUR_PBD.RPHBahan.length;
  var semua = barisBahan_(s, n).filter(function (b) { return b[0] !== t; }).concat(baru).sort(function (a, b) { return a[0] - b[0] || a[1] - b[1] || a[2] - b[2]; });
  var kurang = semua.length + 1 - s.getMaxRows(); if (kurang > 0) s.insertRowsAfter(s.getMaxRows(), kurang);
  s.getRange(2, 1, semua.length, n).setNumberFormat("@").setValues(semua);
  if (s.getLastRow() > semua.length + 1) s.getRange(semua.length + 2, 1, s.getLastRow() - semua.length - 1, n).clearContent();
}
function barisBahan_(s, n) { return s && s.getLastRow() > 1 ? s.getRange(2, 1, s.getLastRow() - 1, n).getDisplayValues().filter(function (b) { return b[0]; }) : []; }
function indeks_() { return barisBahan_(failPBD_().getSheetByName("RPHBahan"), 6); }
function bahan_(q) { // isi penuh satu minggu, atau setahun
  var s = failPBD_().getSheetByName("RPHBahan"), k = barisBahan_(s, 2), a = -1, z = -1;
  k.forEach(function (b, i) { if (b[0] === String(q.tahun) && (!q.minggu || b[1] === String(q.minggu))) { if (a < 0) a = i; z = i; } });
  return a < 0 ? [] : s.getRange(a + 2, 2, z - a + 1, 6).getDisplayValues().map(function (b) { return [b[0], b[1], b[5]]; });
}
// ---------- RPH guru (sulit): ubahan dan refleksi sahaja ----------
function rphGuru_() { var s = failPBD_().getSheetByName("RPHGuru"); return s ? bacaH_(s) : []; }
function rph_(q) {
  var d = q.rekod || {}, L = LAJUR_PBD.RPHGuru, o = {};
  L.forEach(function (k) { o[k] = bersih_(d[k]); });
  if (!/^\d{4}-\d\d-\d\d$/.test(o.Tarikh) || !o.Kelas || !o.Masa) throw new Error("RPH tidak lengkap.");
  if ([o.Hadir, o.Capai].some(function (n) { return n && !/^\d{1,3}$/.test(n); })) throw new Error("Bilangan murid mesti nombor.");
  o.Ubahan = String(d.Ubahan || "");
  if (o.Ubahan) {
    var u = JSON.parse(o.Ubahan);
    if (!u || typeof u !== "object" || Array.isArray(u) || o.Ubahan.charAt(0) !== "{") throw new Error("Ubahan tidak sah.");
    if (o.Ubahan.length > 45000) throw new Error("RPH terlalu panjang. Pendekkan sedikit.");
  }
  var s = failPBD_().getSheetByName("RPHGuru") || tabBaru_(failPBD_(), "RPHGuru"), ada = bacaH_(s);
  var kunci = function (r) { return [r.Tarikh, r.Kelas.trim().toLowerCase(), r.Masa.replace(/\D/g, "")].join("|"); };
  var lama = ada.filter(function (r) { return kunci(r) === kunci(o); })[0], baris = [L.map(function (k) { return o[k]; })];
  if (!o.Hadir && !o.Capai && !o.Refleksi && !o.Ubahan) { if (lama) buangBaris_(s, lama._r); return; }
  if (lama) s.getRange(lama._r, 1, 1, L.length).setNumberFormat("@").setValues(baris); else tulisBawah_(s, ada, baris);
}
// ---------- PBD (sulit) ----------
// ---------- Salinan sandaran fail sulit ----------
// Hanya salinan yang dicipta di sini (ID direkod) yang pernah dipindahkan ke Tong Sampah
function senaraiSandaran_() { try { return JSON.parse(PropertiesService.getScriptProperties().getProperty("sandaran") || "[]"); } catch (x) { return []; } }
function infoSandaran_() {
  var a = senaraiSandaran_(), f = PropertiesService.getScriptProperties().getProperty("folderSandaran");
  return { masa: a.length ? a[0].t : 0, bil: a.length, hari: SANDARAN_HARI, folder: f && a.length ? "https://drive.google.com/drive/folders/" + f : "" };
}
function folderSandaran_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty("folderSandaran");
  if (id) try { var f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (x) {}
  var baru = DriveApp.createFolder(FOLDER_SANDARAN);
  p.setProperty("folderSandaran", baru.getId());
  return baru;
}
function sandar_(paksa) {
  var kunci = LockService.getScriptLock(); kunci.waitLock(20000);
  try {
    var a = senaraiSandaran_(), kini = Date.now(), hari = Utilities.formatDate(new Date(kini), "Asia/Kuala_Lumpur", "yyyy-MM-dd");
    if (!paksa && a.length && kini - a[0].t < SANDARAN_HARI * 864e5) return infoSandaran_();
    var id = failPBD_().getId(); SpreadsheetApp.flush();
    var f = DriveApp.getFileById(id).makeCopy(FAIL_PBD + " - sandaran " + hari, folderSandaran_());
    f.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.VIEW);
    // salinan kedua pada hari yang sama menggantikan yang pertama, supaya salinan minggu-minggu lama tidak tersingkir
    var lama = a.filter(function (x) { return x.h === hari; }), simpan = [{ id: f.getId(), t: kini, h: hari }].concat(a.filter(function (x) { return x.h !== hari; }));
    PropertiesService.getScriptProperties().setProperty("sandaran", JSON.stringify(simpan.slice(0, SANDARAN_MAKS)));
    lama.concat(simpan.slice(SANDARAN_MAKS)).forEach(function (x) { try { DriveApp.getFileById(x.id).setTrashed(true); } catch (e) {} });
    return infoSandaran_();
  } finally { kunci.releaseLock(); }
}

var buku_ = null; // buka fail sekali sahaja setiap permintaan
function failPBD_() { return buku_ || (buku_ = bukaPBD_()); }
function bukaPBD_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty("pbd");
  if (id) return SpreadsheetApp.openById(id); // gagal = beri ralat; jangan sekali-kali cipta fail kedua secara senyap
  var f = SpreadsheetApp.create(FAIL_PBD), nama = Object.keys(LAJUR_PBD);
  DriveApp.getFileById(f.getId()).setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.VIEW);
  nama.forEach(function (n, i) {
    tabBaru_(f, n, i ? null : f.getSheets()[0].setName(n));
  });
  p.setProperty("pbd", f.getId());
  return f;
}
function tabBaru_(f, n, s) {
  s = s || f.insertSheet(n);
  s.getRange(1, 1, 1, LAJUR_PBD[n].length).setNumberFormat("@").setValues([LAJUR_PBD[n]]);
  s.setFrozenRows(1);
  return s;
}
function helaianPBD_(n) {
  var s = failPBD_().getSheetByName(n);
  if (!s) throw new Error("Tab " + n + " tiada dalam fail PBD.");
  return s;
}
function pbd_() { return { Rekod: bacaH_(helaianPBD_("Rekod")), Keseluruhan: bacaH_(helaianPBD_("Keseluruhan")) }; }
function sesiSekolah_() {
  var r = baca_("Tetapan").filter(function (x) { return String(nilaiIkut_(x, "Perkara")).trim().toLowerCase() === "sesi"; })[0];
  return (r && String(nilaiIkut_(r, "Nilai")).trim()) || String(new Date().getFullYear());
}
function semakTP_(tp) { tp = bersih_(tp); if (tp && !/^[1-6]$/.test(tp)) throw new Error("TP mesti 1 hingga 6."); return tp; }
function semakNilai_(d) {
  var m = bersih_(d.Markah), tp = semakTP_(d.TP);
  if (m && !(/^\d{1,3}(\.\d)?$/.test(m) && Number(m) <= 100)) throw new Error("Markah mesti 0 hingga 100.");
  if (BIDANG.indexOf(d.Bidang) < 0) throw new Error("Sila pilih bidang.");
  return !!(tp || m || d.Gambar);
}
// Simpan ke tab PBD: kemas kini rekod sedia ada, atau tambah di bawah, dalam satu tulisan
function simpanPBD_(tab, senarai, cariLama, kosong) {
  if (!senarai || !senarai.length || senarai.length > 200) throw new Error("Tiada rekod untuk disimpan.");
  var s = helaianPBD_(tab), L = LAJUR_PBD[tab], ada = bacaH_(s), murid = {}, sesi = sesiSekolah_(), baru = [], buang = [];
  if (tajuk_(s).slice(0, L.length).join() !== L.join()) throw new Error("Tajuk lajur dalam fail PBD sudah diubah. Kembalikan seperti asal.");
  baca_("Murid").forEach(function (m) { murid[nilaiIkut_(m, "ID")] = m; });
  senarai.forEach(function (d) {
    var m = murid[d.MuridID]; if (!m) throw new Error("Murid tidak dijumpai. Muat semula data.");
    var lama = ada.filter(function (r) { return cariLama(r, d, sesi); })[0];
    if (d.ID && !lama) throw new Error("Rekod itu sudah tiada. Muat semula data.");
    if (kosong(d)) { if (lama) buang.push(lama._r); return; }
    var o = {}; L.forEach(function (k) { o[k] = d[k] !== undefined ? bersih_(d[k]) : lama ? lama[k] : ""; });
    if (d.gabung && lama && lama.Gambar) o.Gambar = (lama.Gambar + " " + o.Gambar).trim(); // kekalkan gambar terdahulu
    o.ID = lama ? lama.ID : idBaru_(); o.Sesi = lama ? lama.Sesi : sesi;
    o.Murid = bersih_(nilaiIkut_(m, "Nama Murid")); o.Kelas = bersih_(nilaiIkut_(m, "Kelas"));
    var baris = L.map(function (k) { return o[k]; });
    if (lama) s.getRange(lama._r, 1, 1, L.length).setNumberFormat("@").setValues([baris]); else baru.push(baris);
  });
  tulisBawah_(s, ada, baru);
  buang.sort(function (a, b) { return b - a; }).forEach(function (r) { buangBaris_(s, r); });
}
function nilai_(q) { // TP & markah kosong = padam rekod itu
  (q.senarai || []).forEach(semakNilai_);
  simpanPBD_("Rekod", q.senarai, function (r, d) {
    return d.ID ? r.ID === d.ID : !!d.TugasanID && r.TugasanID === d.TugasanID && r.MuridID === d.MuridID && r.Bidang === d.Bidang;
  }, function (d) { return !semakNilai_(d); });
}
function keseluruhan_(q) {
  (q.senarai || []).forEach(function (d) { semakTP_(d.TP); if (["Pertengahan tahun", "Akhir tahun"].indexOf(d.Tempoh) < 0) throw new Error("Tempoh tidak sah."); });
  simpanPBD_("Keseluruhan", q.senarai, function (r, d, sesi) { return r.MuridID === d.MuridID && r.Tempoh === d.Tempoh && r.Sesi === sesi; },
    function (d) { return !bersih_(d.TP) && !bersih_(d.Ulasan); });
}

// ---------- Gambar ----------
function folder_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty("folder");
  if (id) try { var f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (x) {}
  var baru = DriveApp.createFolder(FOLDER_GAMBAR);
  p.setProperty("folder", baru.getId());
  return baru;
}
function simpanGambar_(q) {
  if (["image/jpeg", "image/png", "image/webp"].indexOf(q.jenis) < 0) throw new Error("Jenis gambar tidak disokong.");
  if (!q.isi || q.isi.length > 8e6) throw new Error("Gambar terlalu besar.");
  var nama = "gambar-" + Date.now(); // nama fail asal mungkin nama murid, dan pautan Drive boleh dilihat umum
  var f = folder_().createFile(Utilities.newBlob(Utilities.base64Decode(q.isi), q.jenis, nama));
  try { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); }
  catch (x) { f.setTrashed(true); throw new Error("Google tidak membenarkan gambar dikongsi dari akaun ini."); }
  return "https://drive.google.com/file/d/" + f.getId() + "/view";
}
// RPH mingguan untuk Google Classroom. Fail peribadi; fail lama tidak diganti kerana mungkin sudah dilampirkan dalam Classroom.
function folderRPH_() {
  var p = PropertiesService.getScriptProperties(), id = p.getProperty("folderRPH");
  if (id) try { var f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (x) {}
  var baru = DriveApp.createFolder(FOLDER_RPH);
  p.setProperty("folderRPH", baru.getId());
  return baru;
}
function simpanRPH_(q) {
  var isi = String(q.isi || ""), asal = String(q.nama || "").replace(/[\\\/:*?"<>|\x00-\x1f]/g, "-").trim().slice(0, 120);
  if (!/^RPH Minggu \d{1,2} /.test(asal)) throw new Error("Nama fail RPH tidak sah.");
  if (isi.slice(0, 5) !== "UEsDB" || isi.length > 8e6) throw new Error("Fail RPH tidak sah.");
  var f = folderRPH_(), nama = asal + ".docx";
  for (var i = 2; f.getFilesByName(nama).hasNext() && i < 50; i++) nama = asal + " - versi " + i + ".docx";
  var b = f.createFile(Utilities.newBlob(Utilities.base64Decode(isi), "application/vnd.openxmlformats-officedocument.wordprocessingml.document", nama));
  return { nama: nama, namaFolder: FOLDER_RPH, pautan: "https://drive.google.com/file/d/" + b.getId() + "/view" };
}
// Pindah ke Sampah Drive (boleh dipulihkan 30 hari). Hanya fail dalam folder gambar laman ini.
function buangGambar_(pautan) {
  var m = String(pautan || "").match(/\/d\/([\w-]{20,})/); if (!m) return;
  if (JSON.stringify([baca_("HasilKerja"), baca_("Tetapan")]).indexOf(m[1]) >= 0) return; // masih dipakai
  try {
    var f = DriveApp.getFileById(m[1]), ibu = f.getParents();
    if (!ibu.hasNext() || ibu.next().getId() !== PropertiesService.getScriptProperties().getProperty("folder")) return;
    f.setSharing(DriveApp.Access.PRIVATE, DriveApp.Permission.VIEW); // pautan lama terus tidak boleh dibuka
    f.setTrashed(true);
    var s = helaianPBD_("Rekod"), j = LAJUR_PBD.Rekod.indexOf("Gambar") + 1;
    bacaH_(s).forEach(function (r) {
      if (r.Gambar.indexOf(m[1]) >= 0) tulis_(s, r._r, j, r.Gambar.split(" ").filter(function (g) { return g.indexOf(m[1]) < 0; }).join(" "));
    });
  } catch (x) {}
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
