/* =====================================================================
   Laman PdP — logik aplikasi.
   TIDAK PERLU diubah. Semua kandungan datang daripada Google Sheet.
   ===================================================================== */
(function () {
  "use strict";

  // ---------- Elemen asas (warna & sticker lalai) ----------
  var ELEMEN = [
    { kod: "profil",      tab: "Profil",      tajuk: "Profil Guru",                 ikon: "👤", warna: "#2563eb", stk: ["📚", "🕌", "⭐", "✏️"] },
    { kod: "dskp",        tab: "DSKP",        tajuk: "DSKP",                        ikon: "📘", warna: "#059669", stk: ["📖", "🌙", "🎯", "✅"] },
    { kod: "rpt",         tab: "RPT",         tajuk: "Rancangan Pengajaran Tahunan",ikon: "🗓️", warna: "#7c3aed", stk: ["🗓️", "🧭", "📈", "🧩"] },
    { kod: "rph",         tab: "RPH",         tajuk: "Rancangan Pengajaran Harian", ikon: "📝", warna: "#dc2626", stk: ["📝", "💡", "📎", "⏰"] },
    { kod: "jadual",      tab: "Jadual",      tajuk: "Jadual Kelas",                ikon: "⏰", warna: "#0891b2", stk: ["⏰", "🔔", "📅", "🎒"] },
    { kod: "kelas",       tab: "Kelas",       tajuk: "Senarai Kelas",               ikon: "🏫", warna: "#db2777", stk: ["🏫", "👫", "🎒", "📿"] },
    { kod: "hasil",       tab: "Hasil Kerja", tajuk: "Hasil Kerja Murid",           ikon: "🎨", warna: "#ca8a04", stk: ["🎨", "🏆", "🖍️", "🌟"] },
    { kod: "pentaksiran", tab: "Pentaksiran", tajuk: "Pentaksiran",                 ikon: "📊", warna: "#ea580c", stk: ["📊", "🏅", "🔍", "💯"] }
  ];
  // Tab Hari Ini wujud hanya selepas guru log masuk
  var HARI_INI = { kod: "hariini", tab: "Hari Ini", tajuk: "Hari Ini", ikon: "☀️", warna: "#4f46e5", stk: ["☀️", "✅", "⏰", "📚"] }, hashMula = location.hash.slice(1);
  function susunTab() {
    var ada = ELEMEN[1] === HARI_INI, // Profil dahulu, kemudian Hari Ini
      guru = document.body.classList.contains("guru-on");
    if (guru && !ada) { ELEMEN.splice(1, 0, HARI_INI); aktif = aktif > 0 ? aktif + 1 : hashMula === "hariini" ? 1 : 0; }
    else if (!guru && ada) { ELEMEN.splice(1, 1); aktif = Math.max(0, aktif - 1); hashMula = ""; }
  }
  // Ikon besar untuk kad selain Profil (garisan putih, viewBox 64x64)
  var IKON_BESAR = {
    hariini: '<circle cx="32" cy="32" r="11"/><path d="M32 8v7M32 49v7M8 32h7M49 32h7M15 15l5 5M44 44l5 5M49 15l-5 5M20 44l-5 5"/>',
    dskp: '<path d="M8 15c8-4 16-4 24 2 8-6 16-6 24-2v33c-8-3-16-3-24 3-8-6-16-6-24-3z"/><path d="M32 17v34"/><path d="M14 24c4-1 8-1 12 1M14 32c4-1 8-1 12 1M38 25c4-2 8-2 12-1M38 33c4-2 8-2 12-1"/>',
    rpt: '<rect x="9" y="13" width="46" height="42" rx="8"/><path d="M9 25h46M21 8v10M43 8v10"/><g class="f"><circle cx="20" cy="34" r="2.6"/><circle cx="32" cy="34" r="2.6"/><circle cx="44" cy="34" r="2.6"/><circle cx="20" cy="45" r="2.6"/><circle cx="32" cy="45" r="2.6"/></g><path d="M40 45l3 3 6-6"/>',
    rph: '<rect x="13" y="11" width="38" height="46" rx="7"/><rect class="f" x="23" y="6" width="18" height="10" rx="4"/><path d="M21 28l4 4 7-7M21 43l4 4 7-7M37 30h7M37 45h7"/>',
    jadual: '<circle cx="32" cy="34" r="22"/><path d="M32 21v14l9 6M24 6h16M32 6v6"/>',
    kelas: '<circle cx="23" cy="22" r="8"/><circle cx="43" cy="25" r="6.5"/><path d="M8 52c0-10 6.5-16 15-16s15 6 15 16M40 37c8 0 14 5 14 14"/>',
    hasil: '<rect x="8" y="12" width="48" height="40" rx="8"/><path d="M8 44l14-14 11 11 7-7 16 16"/><circle class="f" cx="43" cy="24" r="4.5"/>',
    pentaksiran: '<path d="M10 54h44"/><rect x="13" y="34" width="8" height="16" rx="2.5"/><rect x="28" y="22" width="8" height="28" rx="2.5"/><rect x="43" y="28" width="8" height="22" rx="2.5"/><path d="M14 22l10-9 8 6 14-11"/>'
  };
  var NAMA_SHEET =["Tetapan", "Elemen", "DSKP", "RPT", "RPH", "Jadual", "Kelas", "HasilKerja", "Pentaksiran"];
  // lajur wajib untuk mengesahkan tab betul (Google memulangkan tab pertama jika nama tab salah)
  var LAJUR_KUNCI = { Tetapan: "perkara", Elemen: "kod", DSKP: "pautan", RPT: "pautan", RPH: "objektif", Jadual: "hari",
    Kelas: "guru kelas", HasilKerja: "gambar", Pentaksiran: "jenis" };
  var HARI = ["Ahad", "Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu"];
  var CACHE_KEY = "lamanPdP.data.v1";

  var $ = function (s) { return document.querySelector(s); };
  var betulPoster = null, skrolProgram = 0, leret = false; // leret: pengguna sendiri yang menggerakkan poster
  var D = null, T = {}, aktif = 0, sumber = "contoh", masaKemas = null;

  // ---------- Utiliti ----------
  function esc(s) {
    return String(s == null ? "" : s).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }
  function nl(s) { return esc(s).replace(/\n/g, "<br>"); }
  function v(row, key) { // baca lajur tanpa kira huruf besar/kecil
    if (!row) return "";
    var k = key.toLowerCase();
    for (var p in row) if (p.trim().toLowerCase() === k) return String(row[p] == null ? "" : row[p]).trim();
    return "";
  }
  function driveId(u) {
    var m = u.match(/\/d\/([\w-]{20,})/) || u.match(/[?&]id=([\w-]{20,})/);
    return m && /google\.com/.test(u) ? m[1] : null;
  }
  function gambarURL(s) {
    s = (s || "").trim();
    if (!s) return "";
    var id = driveId(s);
    if (id) return "https://lh3.googleusercontent.com/d/" + id + "=w1200";
    if (/^(https?:|data:)/.test(s)) return s;
    if (window.GAMBAR_TERBENAM && window.GAMBAR_TERBENAM[s]) return window.GAMBAR_TERBENAM[s]; // versi Google Sites
    return "gambar/" + s;
  }
  function pautanURL(s) { s = (s || "").trim(); return /^https?:\/\//.test(s) ? s : ""; }
  function keTarikh(s) { // terima 12/1/2026 (hari/bulan/tahun) atau 2026-01-12
    var m = String(s).match(/^(\d{1,2})[\/.-](\d{1,2})[\/.-](\d{4})/);
    return m ? new Date(+m[3], +m[2] - 1, +m[1]) : new Date(s);
  }
  function tarikh(s) {
    if (!s) return "";
    var d = keTarikh(s);
    if (isNaN(d)) return s;
    return d.toLocaleDateString("ms-MY", { day: "numeric", month: "short", year: "numeric" });
  }
  function tarikhNilai(s) { var d = keTarikh(s); return isNaN(d) ? 0 : d.getTime(); }
  function masaNilai(s) { // "7:30 - 8:30" kepada minit; 1:00 hingga 6:59 dikira petang
    var m = String(s).match(/(\d{1,2})[:.](\d{2})/); if (!m) return 9999;
    return (+m[1] < 7 ? +m[1] + 12 : +m[1]) * 60 + +m[2];
  }
  function kosong(tab, teks) {
    return '<div class="empty" data-kosong="' + esc(tab) + '">' + (teks || "Belum ada maklumat.") + "</div>";
  }

  // ---------- CSV ----------
  function parseCSV(text) {
    var rows = [], row = [], f = "", q = false, i, c;
    for (i = 0; i < text.length; i++) {
      c = text[i];
      if (q) {
        if (c === '"') { if (text[i + 1] === '"') { f += '"'; i++; } else q = false; }
        else f += c;
      } else if (c === '"') q = true;
      else if (c === ",") { row.push(f); f = ""; }
      else if (c === "\n") { row.push(f); rows.push(row); row = []; f = ""; }
      else if (c !== "\r") f += c;
    }
    if (f !== "" || row.length) { row.push(f); rows.push(row); }
    if (!rows.length) return [];
    var head = rows[0].map(function (h) { return h.trim(); });
    return rows.slice(1).map(function (r) {
      var o = {}; head.forEach(function (h, j) { if (h) o[h] = r[j] || ""; }); return o;
    }).filter(function (o) { return Object.keys(o).some(function (k) { return String(o[k]).trim(); }); });
  }

  // ---------- Muat data ----------
  function idSheet() {
    var p = (window.PAUTAN_GOOGLE_SHEET || "").trim();
    if (!p) return null;
    var m = p.match(/\/spreadsheets\/d\/([\w-]+)/);
    return m ? m[1] : (/^[\w-]{25,}$/.test(p) ? p : null);
  }
  function semakKunci(nama, rows) {
    var kunci = LAJUR_KUNCI[nama];
    if (rows.length && kunci && !Object.keys(rows[0]).some(function (k) { return k.toLowerCase() === kunci; })) return [];
    return rows;
  }
  // Cara 1: muat CSV terus
  function ambilCSV(id, nama) {
    var url = "https://docs.google.com/spreadsheets/d/" + id + "/gviz/tq?tqx=out:csv&headers=1&sheet=" +
      encodeURIComponent(nama) + "&t=" + Date.now();
    return fetch(url, { cache: "no-store" }).then(function (r) {
      if (!r.ok) throw new Error("HTTP " + r.status);
      return r.text();
    }).then(function (t) {
      if (/^\s*<!DOCTYPE|<html/i.test(t)) throw new Error("Sheet tidak dikongsi secara awam");
      return parseCSV(t);
    });
  }
  // Cara 2 (sandaran, contohnya dalam Google Sites): muat melalui tag <script>
  var bilJ = 0;
  function ambilJSONP(id, nama) {
    return new Promise(function (ok, gagal) {
      var cb = "__pdp" + (++bilJ) + "_" + Date.now(), s = document.createElement("script");
      var masa = setTimeout(function () { bersih(); gagal(new Error("Tamat masa")); }, 15000);
      function bersih() { clearTimeout(masa); delete window[cb]; s.remove(); }
      window[cb] = function (res) {
        bersih();
        if (!res || res.status === "error" || !res.table) return gagal(new Error("Sheet tidak dikongsi secara awam"));
        var cols = res.table.cols.map(function (c) { return (c.label || "").trim(); });
        ok((res.table.rows || []).map(function (r) {
          var o = {};
          cols.forEach(function (h, j) {
            var c = r.c[j];
            if (h) o[h] = c ? (c.f != null ? c.f : (c.v != null ? String(c.v) : "")) : "";
          });
          return o;
        }).filter(function (o) { return Object.keys(o).some(function (k) { return String(o[k]).trim(); }); }));
      };
      s.onerror = function () { bersih(); gagal(new Error("Tiada sambungan")); };
      s.src = "https://docs.google.com/spreadsheets/d/" + id + "/gviz/tq?headers=1&tqx=responseHandler:" + cb +
        "&sheet=" + encodeURIComponent(nama) + "&t=" + Date.now();
      document.head.appendChild(s);
    });
  }
  var guna = null; // cara yang berjaya diingati
  function ambilTab(id, nama) {
    if (guna === "jsonp") return ambilJSONP(id, nama).then(function (r) { return semakKunci(nama, r); });
    return ambilCSV(id, nama).then(function (r) { guna = "csv"; return semakKunci(nama, r); }, function () {
      return ambilJSONP(id, nama).then(function (r) { guna = "jsonp"; return semakKunci(nama, r); });
    });
  }
  function muatSheet() {
    var id = idSheet();
    if (window.PDP.muat) return window.PDP.muat(); // mod guru: data terus daripada skrip Sheet
    if (!id) { setStatus(); return Promise.resolve(); }
    setStatus("Memuat data terkini…");
    return Promise.all(NAMA_SHEET.map(function (n) {
      return ambilTab(id, n).then(function (r) { return [n, r]; }, function (e) { return [n, null, e]; });
    })).then(function (hasil) {
      if (window.PDP.muat) return;
      var gagal = hasil.filter(function (h) { return h[1] === null; });
      if (gagal.length === hasil.length) throw gagal[0][2];
      var data = {};
      hasil.forEach(function (h) { data[h[0]] = h[1] || []; });
      D = data; sumber = "sheet"; masaKemas = new Date().toISOString();
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ data: D, masa: masaKemas, id: id })); } catch (e) {}
      paparSemua();
    }).catch(function (e) {
      setStatus("⚠️ Gagal memuat Google Sheet (" + e.message + "). Memaparkan data simpanan.");
    });
  }

  // ---------- Sambungan untuk mod guru (urus.js) ----------
  var pilihan = {}, bukaan = {}; // tapisan kelas & folder terbuka, diingati semasa panel dilukis semula
  window.PDP = {
    esc: esc, v: v, keTarikh: keTarikh, gambarURL: gambarURL,
    data: function () { return D; },
    kod: function () { return ELEMEN[aktif].kod; },
    kelasDipilih: function () { return pilihan[ELEMEN[aktif].kod] || ""; },
    kelasBaris: kelasBaris, tarikh: tarikh, tetapan: function (k) { return T[k] || ""; }, namaTahun: namaTahun,
    papar: function () { paparPanel(); }, paparSemua: function () { paparSemua(); }, keKandungan: keKandungan,
    status: setStatus,
    guna: function (data, semua) {
      D = data; sumber = "sheet"; masaKemas = new Date().toISOString();
      // nama murid tidak disimpan dalam pelayar
      try { localStorage.setItem(CACHE_KEY, JSON.stringify({ data: Object.assign({}, D, { Murid: undefined }), masa: masaKemas, id: idSheet() })); } catch (e) {}
      if (semua) paparSemua(); else { sediakan(); paparPanel(); setStatus(); }
    }
  };
  function atributUrus(tab, r) { return r._r ? ' data-tab="' + tab + '" data-r="' + r._r + '"' : ""; }

  // ---------- Bina tema & data elemen ----------
  function sediakan() {
    T = {};
    (D.Tetapan || []).forEach(function (r) { var k = v(r, "Perkara"); if (k) T[k.toLowerCase()] = v(r, "Nilai"); });
    var ubah = {};
    (D.Elemen || []).forEach(function (r) { var k = v(r, "Kod").toLowerCase(); if (k) ubah[k] = r; });
    ELEMEN.forEach(function (e) {
      var r = ubah[e.kod];
      e.namaTab = (r && v(r, "Nama Tab")) || e.tab;
      e.tajukP = (r && v(r, "Tajuk")) || e.tajuk;
      e.penerangan = (r && v(r, "Penerangan")) || "";
      var w = r && v(r, "Warna");
      e.w = /^#?[0-9a-f]{6}$/i.test(w || "") ? (w[0] === "#" ? w : "#" + w) : e.warna;
    });
  }

  // ---------- Lukisan vektor sekolah ----------
  function svgSekolah() {
    var win = "";
    for (var f = 0; f < 3; f++) for (var c = 0; c < 9; c++) {
      if (c === 4) continue;
      win += '<rect x="' + (92 + c * 24) + '" y="' + (128 + f * 34) + '" width="15" height="18" rx="2" fill="#5b8fd6"/>' +
             '<rect x="' + (92 + c * 24) + '" y="' + (128 + f * 34) + '" width="15" height="6" rx="2" fill="#8fb8ee"/>';
    }
    return '<svg viewBox="0 0 400 300" xmlns="http://www.w3.org/2000/svg" preserveAspectRatio="xMidYMid slice">' +
      '<defs><linearGradient id="sky" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5aa7f0"/><stop offset="1" stop-color="#d7ecff"/></linearGradient>' +
      '<linearGradient id="grass" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#5cbf4a"/><stop offset="1" stop-color="#2f8a34"/></linearGradient></defs>' +
      '<rect width="400" height="300" fill="url(#sky)"/>' +
      '<g fill="#fff" opacity=".95"><ellipse cx="70" cy="70" rx="38" ry="16"/><ellipse cx="96" cy="60" rx="26" ry="18"/><ellipse cx="300" cy="56" rx="42" ry="16"/><ellipse cx="330" cy="46" rx="26" ry="16"/><ellipse cx="200" cy="92" rx="30" ry="10"/></g>' +
      // bangunan
      '<rect x="78" y="112" width="244" height="120" fill="#f4e9d6"/>' +
      '<rect x="72" y="104" width="256" height="12" rx="3" fill="#c0463c"/>' +
      '<rect x="78" y="152" width="244" height="5" fill="#d9c6a8"/><rect x="78" y="186" width="244" height="5" fill="#d9c6a8"/>' +
      '<rect x="178" y="92" width="44" height="140" fill="#efe1c8"/><path d="M172 92 L200 72 L228 92 Z" fill="#c0463c"/>' +
      '<rect x="190" y="200" width="20" height="32" rx="2" fill="#7a4b2a"/>' + win +
      '<rect x="186" y="104" width="28" height="10" rx="2" fill="#fff"/><rect x="186" y="128" width="28" height="18" rx="2" fill="#5b8fd6"/><rect x="186" y="162" width="28" height="18" rx="2" fill="#5b8fd6"/>' +
      // tiang bendera & Jalur Gemilang
      '<rect x="40" y="70" width="3" height="170" fill="#9aa4b2"/>' +
      '<g transform="translate(43 72)">' +
        [0, 1, 2, 3, 4, 5, 6].map(function (i) { return '<rect y="' + (i * 5.4) + '" width="50" height="2.7" fill="#cc0001"/><rect y="' + (i * 5.4 + 2.7) + '" width="50" height="2.7" fill="#fff"/>'; }).join("") +
        '<rect width="25" height="18.9" fill="#010066"/><circle cx="9" cy="9.4" r="6" fill="#fc0"/><circle cx="10.8" cy="9.4" r="5" fill="#010066"/>' +
        '<path d="M18 4.6l1 3.4 3.4-.9-2.4 2.4 2.4 2.4-3.4-.9-1 3.4-1-3.4-3.4.9 2.4-2.4-2.4-2.4 3.4.9z" fill="#fc0"/></g>' +
      // pokok & rumput
      '<path d="M0 228 Q200 214 400 228 V300 H0 Z" fill="url(#grass)"/>' +
      '<path d="M182 300 L192 232 H208 L218 300 Z" fill="#e8dcc4"/>' +
      '<g><rect x="20" y="200" width="7" height="34" fill="#7a4b2a"/><circle cx="23" cy="190" r="22" fill="#2e8b3a"/><circle cx="8" cy="204" r="14" fill="#38a046"/><circle cx="38" cy="202" r="15" fill="#38a046"/></g>' +
      '<g><rect x="360" y="196" width="7" height="38" fill="#7a4b2a"/><circle cx="364" cy="184" r="24" fill="#2e8b3a"/><circle cx="346" cy="200" r="15" fill="#38a046"/><circle cx="384" cy="198" r="16" fill="#38a046"/></g>' +
      '<g fill="#3fa94b"><circle cx="100" cy="236" r="12"/><circle cx="116" cy="238" r="10"/><circle cx="292" cy="236" r="12"/><circle cx="308" cy="238" r="10"/></g>' +
      "</svg>";
  }

  // ---------- Paparan ----------
  function paparKepala() {
    var sek = T.sekolah || "Sekolah";
    $("#namaSekolah").textContent = sek;
    $("#moto").textContent = T.moto_sekolah || "";
    var lg = gambarURL(T.logo_sekolah || "logo-sekolah.png");
    $("#logo").src = lg;
    document.title = (T.nama_guru ? T.nama_guru + " · " : "") + "Laman PdP " + sek;
  }

  function paparCarousel() {
    var guru = gambarURL(T.gambar_guru || "guru.png");
    var nama = T.nama_guru || "Nama Guru";
    var seni = T.gambar_sekolah ? '<img src="' + esc(gambarURL(T.gambar_sekolah)) + '" alt="">' : svgSekolah();
    $("#carousel").innerHTML = ELEMEN.map(function (e, i) {
      var profil = e.kod === "profil";
      return '<article class="card" data-i="' + i + '" style="--c2:' + e.w + '" aria-label="' + esc(e.tajukP) + '">' +
        '<span class="kicker">' + esc(profil ? (T.jawatan || "Guru") : nama) + "</span>" +
        "<h1>" + esc(profil ? nama : e.tajukP) + "</h1>" +
        '<div class="stage">' +
          (profil
            ? '<div class="school-art">' + seni + '</div><img class="guru" src="' + esc(guru) + '" alt="' + esc(nama) + '">'
            : '<div class="orb"></div><div class="hero-icon"><svg viewBox="0 0 64 64" aria-hidden="true">' + IKON_BESAR[e.kod] + "</svg></div>") +
          e.stk.map(function (s, j) { return '<span class="stk s' + (j + 1) + '"><span class="ht"></span><span class="em">' + s + "</span></span>"; }).join("") +
        "</div></article>";
    }).join("");
    $("#tabs").innerHTML = ELEMEN.map(function (e, i) {
      return '<button class="tab" data-i="' + i + '">' + esc(e.namaTab) + "</button>";
    }).join("");
    $("#menuList").innerHTML = ELEMEN.map(function (e, i) {
      return '<button data-i="' + i + '">' + e.ikon + " " + esc(e.namaTab) + "</button>";
    }).join("");
  }

  // ---------- Tapisan kelas (RPH, Hasil Kerja, Pentaksiran) ----------
  // Lajur Kelas boleh diisi: "4 Bestari", "4 Bestari, 4 Cerdas", "Tahun 4" (semua kelas tahun itu) atau "Semua"
  function kelasBaris(r) {
    var semua = D.Kelas || [], hasil = [];
    v(r, "Kelas").split(",").forEach(function (l) {
      l = l.trim(); if (!l) return;
      var padan = semua.filter(function (k) {
        return /^semua( kelas)?$/i.test(l) || v(k, "Tahun").toLowerCase() === l.toLowerCase();
      }).map(function (k) { return v(k, "Kelas"); });
      (padan.length ? padan : [l]).forEach(function (k) { if (k && hasil.indexOf(k) < 0) hasil.push(k); });
    });
    return hasil;
  }
  function atributKelas(r) { return ' data-kelas="' + esc(kelasBaris(r).join("|")) + '"'; }
  function cipKelas(rows) {
    var ada = [], susun = (D.Kelas || []).map(function (k) { return v(k, "Kelas"); });
    rows.forEach(function (r) { kelasBaris(r).forEach(function (k) { if (ada.indexOf(k) < 0) ada.push(k); }); });
    if (ada.length < 2) return "";
    var pangkat = function (k) { var i = susun.indexOf(k); return i < 0 ? 999 : i; };
    ada.sort(function (a, b) { return pangkat(a) - pangkat(b); });
    return '<div class="chips tapis"><button class="chip on" data-k="">Semua</button>' + ada.map(function (k) {
      return '<button class="chip" data-k="' + esc(k) + '">' + esc(k) + "</button>";
    }).join("") + "</div>";
  }

  function tapis(k) {
    document.querySelectorAll(".tapis .chip").forEach(function (c) { c.classList.toggle("on", c.dataset.k === k); });
    document.querySelectorAll("#panel [data-kelas]").forEach(function (it) {
      it.style.display = !k || it.dataset.kelas.split("|").indexOf(k) >= 0 ? "" : "none";
    });
    // sembunyikan folder unit & tahun yang kosong selepas ditapis
    document.querySelectorAll("#panel .unit").forEach(function (u) {
      var n = [].filter.call(u.querySelectorAll("[data-kelas]"), function (w) { return w.style.display !== "none"; }).length;
      u.style.display = n ? "" : "none"; u.querySelector(".n").textContent = n + " hasil";
    });
    document.querySelectorAll("#panel .tahun").forEach(function (t) {
      t.style.display = [].some.call(t.querySelectorAll(".unit"), function (u) { return u.style.display !== "none"; }) ? "" : "none";
    });
  }
  function tahunBaris(r) {
    var t = [];
    kelasBaris(r).forEach(function (k) {
      var b = (D.Kelas || []).filter(function (x) { return v(x, "Kelas") === k; })[0], m = k.match(/^(?:tahun\s*)?(\d)/i);
      var th = (b && v(b, "Tahun")) || (m ? "Tahun " + m[1] : "Lain-lain");
      if (t.indexOf(th) < 0) t.push(th);
    });
    return t.length === 1 ? t[0] : t.length ? "Gabungan tahun" : "Lain-lain";
  }
  function susunSemula(a, b) { // Unit 2 sebelum Unit 10; "Tanpa unit" di hujung
    var x = /^(Tanpa unit|Gabungan tahun|Lain-lain)$/, p = x.test(a), q = x.test(b);
    return p !== q ? (p ? 1 : -1) : a.localeCompare(b, "ms", { numeric: true });
  }

  function namaTahun(t) { return t === "P" ? "Prasekolah" : "Tahun " + t; }
  function dokumen(tab, rows, kumpulLajur, ikon) {
    if (!rows.length) return kosong(tab);
    var kump = {}, urutan = [];
    rows.forEach(function (r) {
      var g = v(r, kumpulLajur) || "Lain-lain";
      if (!kump[g]) { kump[g] = []; urutan.push(g); }
      kump[g].push(r);
    });
    return urutan.map(function (g) {
      return '<div class="kumpulan"' + (kumpulLajur === "Kelas" ? atributKelas(kump[g][0]) : "") + '><div class="group-title">' + esc(g) + '</div><div class="list">' + kump[g].map(function (r) {
        var url = pautanURL(v(r, "Pautan"));
        var sub = [v(r, "Jenis"), v(r, "Catatan")].filter(Boolean).join(" · ");
        var isi = '<span class="ic">' + ikon + '</span><span class="tx"><b>' + esc(v(r, "Tajuk")) + "</b>" +
          (sub ? "<small>" + esc(sub) + "</small>" : "") + "</span>" +
          (url ? '<span class="go">Buka ↗</span>' : '<span class="go off">Akan datang</span>');
        return url ? '<a class="item"' + atributUrus(tab, r) + ' href="' + esc(url) + '" target="_blank" rel="noopener">' + isi + "</a>"
                   : '<div class="item"' + atributUrus(tab, r) + ">" + isi + "</div>";
      }).join("") + "</div></div>";
    }).join("");
  }

  function kadHasil(r) {
    var g = gambarURL(v(r, "Gambar"));
    return '<button class="work"' + atributKelas(r) + atributUrus("HasilKerja", r) + ' data-img="' + esc(g) + '" data-cap="' + esc(v(r, "Tajuk") + (v(r, "Penerangan") ? " — " + v(r, "Penerangan") : "")) + '">' +
      '<div class="ph">' + (g ? '<img src="' + esc(g) + '" alt="' + esc(v(r, "Tajuk")) + '" loading="lazy">' : "🎨") + "</div>" +
      '<div class="t"><b>' + esc(v(r, "Tajuk")) + "</b><small>" + esc([v(r, "Kelas"), tarikh(v(r, "Tarikh"))].filter(Boolean).join(" · ")) + "</small></div></button>";
  }

  var DSKP_PRA = { Tahun: "Prasekolah", Tajuk: "Dokumen Kurikulum Prasekolah 2026", Catatan: "KPM · Pendidikan Islam bermula di halaman 67", Pautan: "https://drive.google.com/file/d/1JgZwOs4yL6VH6UrnuMkhSmFx56kJ0BiZ/view" };
  var PAPAR = {
    hariini: function () { return ""; }, // kandungan dilukis oleh rph.js di atas panel
    profil: function () {
      var info = [["Jawatan", T.jawatan], ["Mata Pelajaran", T.mata_pelajaran], ["Sekolah", T.sekolah],
        ["Kelulusan", T.kelulusan], ["Pengalaman", T.pengalaman], ["Sesi", T.sesi], ["E-mel", T.emel]]
        .filter(function (x) { return x[1]; });
      var kelas = [], susun = (D.Kelas || []).map(function (r) { return v(r, "Kelas"); }).filter(Boolean); // ikut Jadual; tab Kelas hanya jika Jadual kosong
      (D.Jadual || []).forEach(function (r) { kelasBaris(r).forEach(function (k) { if (kelas.indexOf(k) < 0) kelas.push(k); }); });
      if (!kelas.length) kelas = susun; else kelas.sort(function (a, b) { return a.localeCompare(b, "ms", { numeric: true }); });
      return (T.kata_aluan ? '<p class="lead">' + nl(T.kata_aluan) + "</p>" : "") +
        '<dl class="info">' + info.map(function (x) {
          var val = x[0] === "E-mel" ? '<a href="mailto:' + esc(x[1]) + '">' + esc(x[1]) + "</a>" : nl(x[1]);
          return "<div><dt>" + x[0] + "</dt><dd>" + val + "</dd></div>";
        }).join("") + "</dl>" +
        (kelas.length ? '<div class="group-title">Kelas yang diajar</div><div class="chips">' +
          kelas.map(function (k) { return '<span class="chip">' + esc(k) + "</span>"; }).join("") + "</div>" : "");
    },
    dskp: function () { // dokumen prasekolah KPM sentiasa ada, kecuali guru sudah memasukkan sendiri dalam Sheet
      var rows = D.DSKP || [], pra = rows.some(function (r) { return /pra/i.test(v(r, "Tahun") + v(r, "Tajuk")); });
      return dokumen("DSKP", pra ? rows : [DSKP_PRA].concat(rows), "Tahun", "📘");
    },
    rpt: function () { return dokumen("RPT", D.RPT || [], "Tahun", "🗓️"); },
    pentaksiran: function () { return cipKelas(D.Pentaksiran || []) + dokumen("Pentaksiran", D.Pentaksiran || [], "Kelas", "📊"); },
    rph: function () {
      var rows = (D.RPH || []).slice().sort(function (a, b) { return tarikhNilai(v(b, "Tarikh")) - tarikhNilai(v(a, "Tarikh")); });
      if (!rows.length) return kosong("RPH");
      return cipKelas(rows) + '<div class="list">' + rows.map(function (r) {
          var url = pautanURL(v(r, "Pautan"));
          var isi = '<span class="ic">📝</span><span class="tx"><b>' + esc(v(r, "Tajuk")) + "</b><small>" +
            esc([tarikh(v(r, "Tarikh")), v(r, "Kelas")].filter(Boolean).join(" · ")) + "</small>" +
            (v(r, "Objektif") ? "<small>🎯 " + esc(v(r, "Objektif")) + "</small>" : "") + "</span>" +
            (url ? '<span class="go">Buka ↗</span>' : "");
          var at = atributKelas(r) + atributUrus("RPH", r);
          return url ? '<a class="item rph" ' + at + ' href="' + esc(url) + '" target="_blank" rel="noopener">' + isi + "</a>"
                     : '<div class="item rph"' + at + ">" + isi + "</div>";
        }).join("") + "</div>";
    },
    jadual: function () {
      var rows = D.Jadual || [];
      if (!rows.length) return kosong("Jadual");
      var hariIni = HARI[new Date().getDay()];
      var ikut = {}; rows.forEach(function (r) { var h = v(r, "Hari") || "Lain"; (ikut[h] = ikut[h] || []).push(r); });
      var susun = HARI.filter(function (h) { return ikut[h]; }).concat(Object.keys(ikut).filter(function (h) { return HARI.indexOf(h) < 0; }));
      return susun.map(function (h) {
        return '<div class="day' + (h === hariIni ? " today" : "") + '"><h4>' + esc(h) + (h === hariIni ? "<em>HARI INI</em>" : "") + "</h4>" +
          ikut[h].slice().sort(function (a, b) { return masaNilai(v(a, "Masa")) - masaNilai(v(b, "Masa")); }).map(function (r) {
            return '<div class="slot"' + atributUrus("Jadual", r) + '><span>' + esc(v(r, "Masa")) + "</span><span><b>" + esc(v(r, "Kelas")) + "</b><small>" + esc([v(r, "Subjek"), v(r, "Catatan")].filter(Boolean).join(" · ")) + "</small>" + "</span></div>";
          }).join("") + "</div>";
      }).join("");
    },
    kelas: function () {
      var kelas = D.Kelas || [], murid = D.Murid; // Murid hanya ada dalam Mod Guru
      if (!kelas.length) return kosong("Kelas");
      return kelas.map(function (r) {
        var k = v(r, "Kelas");
        var senarai = (murid || []).filter(function (m) { return v(m, "Kelas") === k; });
        var sub = [v(r, "Tahun"), v(r, "Guru Kelas") ? "Guru Kelas: " + v(r, "Guru Kelas") : "", v(r, "Catatan")].filter(Boolean).join(" · ");
        var tajuk = "🏫 <span>" + esc(k) + (sub ? '<br><small style="font-weight:400;color:var(--muted)">' + esc(sub) + "</small>" : "") + "</span>";
        if (!murid) return '<div class="cls rata">' + tajuk + "</div>";
        return '<details class="cls"' + atributUrus("Kelas", r) + ' data-kunci="kelas|' + esc(k) + '"' + (bukaan["kelas|" + k] ? " open" : "") + '><summary>' + tajuk +
          '<span class="n">' + senarai.length + " murid</span></summary>" +
          (senarai.length ? "<ol>" + senarai.map(function (m) { return "<li" + atributUrus("Murid", m) + ">" + esc(v(m, "Nama Murid")) + "</li>"; }).join("") + "</ol>"
                          : '<div class="empty" style="padding:6px 10px 16px">Belum ada senarai murid.</div>') +
          "</details>";
      }).join("");
    },
    hasil: function () {
      var rows = (D.HasilKerja || []).slice().sort(function (a, b) { return tarikhNilai(v(b, "Tarikh")) - tarikhNilai(v(a, "Tarikh")); });
      if (!rows.length) return kosong("HasilKerja");
      var ikut = {}, pertama = true;
      rows.forEach(function (r) {
        var t = tahunBaris(r), u = v(r, "Unit") || "Tanpa unit";
        if (!ikut[t]) ikut[t] = {};
        if (!ikut[t][u]) ikut[t][u] = [];
        ikut[t][u].push(r);
      });
      return cipKelas(rows) + Object.keys(ikut).sort(susunSemula).map(function (t) {
        return '<div class="tahun"><div class="group-title">' + esc(t) + "</div>" + Object.keys(ikut[t]).sort(susunSemula).map(function (u) {
          var kunci = "unit|" + t + "|" + u, buka = kunci in bukaan ? bukaan[kunci] : pertama;
          pertama = false;
          return '<details class="cls unit" data-kunci="' + esc(kunci) + '" data-unit="' + esc(u === "Tanpa unit" ? "" : u) + '"' + (buka ? " open" : "") + ">" +
            "<summary>📁 <span>" + esc(u) + '</span><span class="n">' + ikut[t][u].length + ' hasil</span></summary><div class="gallery">' +
            ikut[t][u].map(kadHasil).join("") + "</div></details>";
        }).join("") + "</div>";
      }).join("");
    }
  };

  function paparPanel() {
    var e = ELEMEN[aktif]; $("#panel").dataset.ruang = e.kod;
    $("#desc").textContent = e.penerangan;
    $("#panel").innerHTML = '<div class="panel-head"><span class="badge">' + e.ikon + "</span><div><h2>" + esc(e.tajukP) +
      "</h2><small>" + esc(T.mata_pelajaran || "") + "</small></div></div>" +
      (T.notis ? '<p class="contoh">' + nl(T.notis) + "</p>" : "") + '<div class="isi-awam">' + PAPAR[e.kod]() + "</div>";
    if (e.kod === "rpt" && window.MOD && window.RPH) window.MOD.rpt($("#panel"));
    if (window.PDP.hias) window.PDP.hias(e.kod);
    var k = pilihan[e.kod];
    if (k) { if ([].some.call(document.querySelectorAll(".tapis .chip"), function (c) { return c.dataset.k === k; })) tapis(k); else pilihan[e.kod] = ""; }
  }

  function paparFooter() {
    var sek = T.sekolah || "";
    $("#footer").innerHTML = '<img src="' + esc(gambarURL(T.logo_sekolah || "logo-sekolah.png")) + '" alt="">' +
      "<b>" + esc(sek) + "</b>" + (T.kod_sekolah ? " · " + esc(T.kod_sekolah) : "") +
      (T.alamat_sekolah ? "<p>" + nl(T.alamat_sekolah) + "</p>" : "") +
      "<p>Laman PdP " + esc(T.nama_guru || "") + (T.sesi ? " · Sesi " + esc(T.sesi) : "") + "</p>" +
      "<p style=\"opacity:.65\">© " + new Date().getFullYear() + " " + esc(sek) + "</p>";
  }

  function setAktif(i, skrol) {
    aktif = Math.max(0, Math.min(ELEMEN.length - 1, i));
    var e = ELEMEN[aktif];
    document.documentElement.style.setProperty("--c2", e.w);
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", "#f5f5f7");
    document.querySelectorAll(".card").forEach(function (c, j) { c.classList.toggle("active", j === aktif); });
    document.querySelectorAll(".tab").forEach(function (t, j) { t.classList.toggle("active", j === aktif); });
    var tb = document.querySelectorAll(".tab")[aktif];
    if (tb) { var bar = $("#tabs"); bar.scrollTo({ left: tb.offsetLeft - (bar.clientWidth - tb.offsetWidth) / 2, behavior: "smooth" }); }
    if (skrol) {
      var card = document.querySelectorAll(".card")[aktif], car = $("#carousel");
      skrolProgram = Date.now(); leret = false; // abaikan peristiwa skrol semasa carousel bergerak sendiri
      car.scrollTo({ left: card.offsetLeft - (car.clientWidth - card.offsetWidth) / 2, behavior: skrol === "segera" ? "instant" : "smooth" });
      var kali = 0; clearInterval(betulPoster); betulPoster = setInterval(function () { // skrol lancar boleh terhenti separuh jalan; pastikan ikon sepadan dengan tab
        var x = card.offsetLeft - (car.clientWidth - card.offsetWidth) / 2;
        if (++kali > 3 || leret || !card.isConnected) return clearInterval(betulPoster);
        if (Math.abs(car.scrollLeft - x) > 2) { skrolProgram = Date.now(); car.scrollTo({ left: x, behavior: "instant" }); }
      }, 500);
    }
    paparPanel();
    try { history.replaceState(null, "", "#" + e.kod); } catch (x) {}
  }

  // Bawa pembaca ke permulaan kandungan tab. Tanpa "paksa": hanya jika sudah skrol melepasinya.
  function keKandungan(paksa) {
    var mula = $("#desc").offsetHeight ? $("#desc") : document.querySelector(".hari-ini") || $("#panel");
    var y = mula.getBoundingClientRect().top + window.scrollY - document.querySelector(".tabs").offsetHeight - 22;
    if (paksa || window.scrollY > y) window.scrollTo({ top: y, behavior: "instant" });
  }

  function setStatus(teks) {
    var s = teks || (sumber === "sheet"
      ? "✅ Data daripada Google Sheet" + (masaKemas ? " · dikemas kini " + new Date(masaKemas).toLocaleString("ms-MY") : "")
      : idSheet() ? "Memaparkan data simpanan." : "ℹ️ Memaparkan DATA CONTOH. Sambungkan Google Sheet dalam fail tetapan.js.");
    $("#status").textContent = s;
  }

  function paparSemua() {
    susunTab(); sediakan(); paparKepala(); paparCarousel(); paparFooter();
    setAktif(aktif, "segera");
    setStatus();
  }

  // ---------- Interaksi ----------
  function pasangInteraksi() {
    var car = $("#carousel"), tunggu = null;
    ["pointerdown", "touchstart", "wheel"].forEach(function (n) { car.addEventListener(n, function () { leret = true; }, { passive: true }); });
    car.addEventListener("scroll", function () {
      clearTimeout(tunggu);
      tunggu = setTimeout(function () {
        if (!leret || Date.now() - skrolProgram < 800 || !car.clientWidth) return; // tersembunyi dalam Mod Guru
        var tengah = car.scrollLeft + car.clientWidth / 2, best = 0, jarak = 1e9;
        document.querySelectorAll(".card").forEach(function (c, j) {
          var d = Math.abs(c.offsetLeft + c.offsetWidth / 2 - tengah);
          if (d < jarak) { jarak = d; best = j; }
        });
        if (best !== aktif) setAktif(best, false);
      }, 90);
    }, { passive: true });

    $("#tabs").addEventListener("click", function (ev) {
      var b = ev.target.closest(".tab"); if (b) { setAktif(+b.dataset.i, true); keKandungan(); }
    });
    car.addEventListener("click", function (ev) {
      var c = ev.target.closest(".card"); if (c && +c.dataset.i !== aktif) setAktif(+c.dataset.i, true);
    });
    $("#prev").onclick = function () { setAktif(aktif - 1, true); };
    $("#next").onclick = function () { setAktif(aktif + 1, true); };
    document.addEventListener("keydown", function (ev) {
      if (document.querySelector("dialog[open]") || /^(INPUT|TEXTAREA|SELECT)$/.test(ev.target.tagName)) return;
      if (ev.key === "ArrowLeft") setAktif(aktif - 1, true);
      if (ev.key === "ArrowRight") setAktif(aktif + 1, true);
      if (ev.key === "Escape") { tutupMenu(); $("#lightbox").hidden = true; }
    });
    $("#btnHome").onclick = $("#btnBrand").onclick = function (ev) {
      ev.preventDefault(); setAktif(0, true); window.scrollTo({ top: 0, behavior: "instant" }); // skrol selepas panel siap dilukis
    };

    // gambar hasil kerja yang gagal dibuka: tunjuk ikon, bukan gambar rosak
    $("#panel").addEventListener("error", function (ev) {
      var ph = ev.target.tagName === "IMG" && ev.target.closest(".ph"); if (ph) { ph.textContent = "🎨"; ph.closest(".work").dataset.img = ""; }
    }, true);

    // panel: tapisan kelas & galeri
    $("#panel").addEventListener("click", function (ev) {
      var chip = ev.target.closest(".tapis .chip");
      if (chip) { pilihan[ELEMEN[aktif].kod] = chip.dataset.k; tapis(chip.dataset.k); }
      var w = ev.target.closest(".work");
      if (w && w.dataset.img) {
        var lb = $("#lightbox"); lb.querySelector("img").src = w.dataset.img; lb.querySelector("p").textContent = w.dataset.cap; lb.hidden = false;
      }
    });
    $("#panel").addEventListener("toggle", function (ev) {
      if (ev.target.dataset && ev.target.dataset.kunci) bukaan[ev.target.dataset.kunci] = ev.target.open;
    }, true);
    $("#lightbox").onclick = function () { this.hidden = true; };
    window.addEventListener("hashchange", function () {
      ELEMEN.forEach(function (e, i) { if (e.kod === location.hash.slice(1) && i !== aktif) setAktif(i, true); });
    });

    // menu
    $("#btnMenu").onclick = function () { $("#menu").hidden = false; $("#menuBackdrop").hidden = false; };
    $("#menuBackdrop").onclick = tutupMenu;
    $("#menuList").addEventListener("click", function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      tutupMenu(); setAktif(+b.dataset.i, true); keKandungan(true);
    });
    $("#btnReload").onclick = function () { muatSheet(); };

    // pasang PWA
    var tunda = null;
    window.addEventListener("beforeinstallprompt", function (ev) { ev.preventDefault(); tunda = ev; $("#btnInstall").hidden = false; });
    $("#btnInstall").onclick = function () { if (tunda) { tunda.prompt(); tunda = null; $("#btnInstall").hidden = true; } };
    var dalamIframe = false; try { dalamIframe = window.self !== window.top; } catch (x) { dalamIframe = true; }
    var ios = !dalamIframe && /iphone|ipad|ipod/i.test(navigator.userAgent) && !window.navigator.standalone;
    $("#iosHint").hidden = !ios;
  }
  function tutupMenu() { $("#menu").hidden = true; $("#menuBackdrop").hidden = true; }

  // ---------- Mula ----------
  function mula() {
    var simpan = null;
    try { simpan = JSON.parse(localStorage.getItem(CACHE_KEY) || "null"); } catch (e) {}
    if (simpan && simpan.id === idSheet() && simpan.data) { D = simpan.data; sumber = "sheet"; masaKemas = simpan.masa; }
    else D = window.DATA_CONTOH || {};
    delete D.Murid; // nama murid hanya dimuat melalui Mod Guru
    var hash = location.hash.slice(1);
    ELEMEN.forEach(function (e, i) { if (e.kod === hash) aktif = i; });
    pasangInteraksi();
    paparSemua();
    muatSheet();
    if ("serviceWorker" in navigator && location.protocol !== "file:") {
      navigator.serviceWorker.register("sw.js").catch(function () {});
    }
  }
  mula();
})();
