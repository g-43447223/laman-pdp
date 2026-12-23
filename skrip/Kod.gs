/* =====================================================================
   Laman PdP: skrip "Mod Guru".
   Ditampal dalam Google Sheet: Extensions > Apps Script.
   Tiada kata laluan dalam fail ini. Kata laluan ditetapkan melalui menu
   "Laman PdP" dalam Sheet dan disimpan dalam bentuk hash sahaja.
   ===================================================================== */
var TAB_DATA = ["DSKP", "RPT", "RPH", "Jadual", "Kelas", "Murid", "HasilKerja", "Pentaksiran"];
var TAB_SEMUA = ["Tetapan", "Elemen"].concat(TAB_DATA);
var FOLDER_GAMBAR = "Laman PdP - Gambar";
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
  var s = helaian_("HasilKerja"), t = tajuk_(s);
  if (cari_(t, "Unit") < 0) {
    var i = cari_(t, "Kelas") + 1; // 0 jika tiada lajur Kelas
    if (i > 0) s.insertColumnAfter(i); else s.insertColumnBefore(1);
    s.getRange(1, i + 1).setValue("Unit");
  }
  folder_();
}

function doGet() { return json_({ ok: true, nama: "Laman PdP", versi: 1 }); }

function doPost(e) {
  try {
    var q = JSON.parse(e.postData.contents);
    if (q.aksi === "masuk") return json_(masuk_(String(q.kata || "")));
    if (!sesiSah_(String(q.token || ""))) return json_({ ok: false, kod: "sesi", ralat: "Sila masuk semula." });
    if (q.aksi === "semua") return json_({ ok: true, data: semua_() });
    if (q.aksi === "gambar") return json_({ ok: true, pautan: simpanGambar_(q) });
    if (q.aksi === "keluar") { buangSesi_(String(q.token)); return json_({ ok: true }); }
    var kerja = { tambah: tambah_, ubah: ubah_, padam: padam_, unit: unit_, tetapan: tetapan_ }[q.aksi];
    if (!kerja) throw new Error("Arahan tidak dikenali.");

    var kunci = LockService.getScriptLock();
    kunci.waitLock(20000);
    try {
      // Hantaran semula selepas talian terputus tidak ditulis dua kali
      var c = CacheService.getScriptCache(), op = "op_" + String(q.op || "").slice(0, 60);
      if (!q.op || !c.get(op)) { kerja(q); SpreadsheetApp.flush(); if (q.op) c.put(op, "1", 3600); }
      return json_({ ok: true, data: semua_() });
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
function baca_(nama) {
  var s = helaian_(nama), semua = s.getDataRange().getDisplayValues(), t = semua[0].map(function (h) { return h.trim(); }), hasil = [];
  for (var i = 1; i < semua.length; i++) {
    if (!semua[i].some(function (x) { return x.trim(); })) continue;
    var o = { _r: i + 1 };
    t.forEach(function (h, j) { if (h) o[h] = semua[i][j]; });
    hasil.push(o);
  }
  return hasil;
}
function semua_() {
  var d = {}; TAB_SEMUA.forEach(function (n) { d[n] = baca_(n); }); return d;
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
  var ada = baca_(nama), mula = ada.length ? ada[ada.length - 1]._r + 1 : 2;
  var nilai = senarai.map(function (d) { return t.map(function (h) { return bersih_(nilaiIkut_(d, h)); }); });
  if (nilai.some(function (b) { return !b.join(""); })) throw new Error("Rekod kosong.");
  var perlu = mula + nilai.length - 1 - s.getMaxRows();
  if (perlu > 0) s.insertRowsAfter(s.getMaxRows(), perlu);
  s.getRange(mula, 1, nilai.length, t.length).setNumberFormat("@").setValues(nilai);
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
// Nama kelas ditukar: kemas kini juga di tab lain
function namaKelas_(a, b) {
  ["Murid", "Jadual", "RPH", "HasilKerja", "Pentaksiran"].forEach(function (nama) {
    var s = helaian_(nama), j = cari_(tajuk_(s), "Kelas"); if (j < 0) return;
    baca_(nama).forEach(function (r) {
      var l = String(nilaiIkut_(r, "Kelas") || ""), n = l.split(",").map(function (x) { x = x.trim(); return x === a ? b : x; }).join(", ");
      if (l.split(",").some(function (x) { return x.trim() === a; })) tulis_(s, r._r, j + 1, n);
    });
  });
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
  var nama = String(q.nama || "gambar").replace(/[^\w .()-]/g, "").slice(0, 80) || "gambar";
  var f = folder_().createFile(Utilities.newBlob(Utilities.base64Decode(q.isi), q.jenis, nama));
  try { f.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); }
  catch (x) { f.setTrashed(true); throw new Error("Google tidak membenarkan gambar dikongsi dari akaun ini."); }
  return "https://drive.google.com/file/d/" + f.getId() + "/view";
}
// Pindah ke Sampah Drive (boleh dipulihkan 30 hari). Hanya fail dalam folder gambar laman ini.
function buangGambar_(pautan) {
  var m = String(pautan || "").match(/\/d\/([\w-]{20,})/); if (!m) return;
  if (JSON.stringify([baca_("HasilKerja"), baca_("Tetapan")]).indexOf(m[1]) >= 0) return; // masih dipakai
  try {
    var f = DriveApp.getFileById(m[1]), ibu = f.getParents();
    if (ibu.hasNext() && ibu.next().getId() === PropertiesService.getScriptProperties().getProperty("folder")) f.setTrashed(true);
  } catch (x) {}
}

function json_(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
