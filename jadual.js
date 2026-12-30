/* =====================================================================
   Laman PdP: baca jadual waktu daripada gambar (Mod Guru sahaja).
   Gambar dibaca dalam peranti guru dengan Tesseract.js (sumber terbuka).
   Gambar TIDAK dihantar atau disimpan di mana-mana. Guru menyemak sebelum simpan.
   ===================================================================== */
(function () {
  "use strict";
  var P = window.PDP, esc = P.esc, v = P.v, U = null;
  var PUSTAKA = "https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js", SIDIK = "sha384-2BQ3U3OdKOb0Uczxqr41I9UvZkzr4V9Hv8uSzMMZAlmhsFClvdZX5wi5fDCzG+tM";
  var HARI = ["Isnin", "Selasa", "Rabu", "Khamis", "Jumaat"], SUBJEK = ["Pendidikan Islam", "Al-Quran", "Ulum Syariah", "Tasmik", "Jawi", "Perhimpunan", "Etika dan Kerohanian"];
  // Jadual rasmi guru sesi 2027 (30 waktu). Dipasang selepas guru menyemak.
  var J2027 = ["0|7:20|7:50|6D|Perhimpunan", "0|8:50|9:50|6W|Al-Quran|K1P", "0|10:40|11:40|6D|Tasmik", "0|11:40|12:10|6D|Jawi", "1|8:20|8:50|6G|Al-Quran", "1|8:50|9:50|5B|Al-Quran", "1|10:40|11:40|6W|Tasmik", "1|12:10|13:10|6D|Ulum Syariah",
    "2|8:20|9:20|IS|Pendidikan Islam|Prasekolah", "2|9:20|9:50|6W|Al-Quran|K1P", "2|9:50|11:10|5H|Al-Quran|Rehat 10:20 - 10:40", "3|8:20|9:20|6G|Al-Quran", "3|9:20|10:20|6G|Tasmik", "3|10:40|11:10|5B|Al-Quran", "3|11:40|12:40|6D|Al-Quran",
    "4|7:20|7:50|6D|Etika dan Kerohanian", "4|9:50|11:10|IS|Pendidikan Islam|Prasekolah, rehat 10:20 - 10:40", "4|11:10|11:40|5H|Al-Quran", "4|11:40|12:10|6D|Al-Quran"];
  var NAMA_KELAS = { "5B": "5 Bestari", "5H": "5 Harmoni", "6D": "6 Dedikasi", "6G": "6 Gemilang", "6W": "6 Wawasan", IS: "Ibnu Sina" };
  var POLA = [["ISNIN", "ISN", "MONDAY", "MON"], ["SELASA", "SEL", "TUESDAY", "TUE"], ["RABU", "RAB", "WEDNESDAY", "WED"], ["KHAMIS", "KHA", "KHM", "THURSDAY", "THU"], ["JUMAAT", "JUM", "JMT", "FRIDAY", "FRI"]];

  // ---------- Pembaca teks ----------
  var pekerja = null, lapor = function () {};
  function muatPustaka() {
    if (window.Tesseract) return Promise.resolve();
    return new Promise(function (ok, gagal) {
      var s = document.createElement("script"); s.src = PUSTAKA; s.integrity = SIDIK; s.crossOrigin = "anonymous";
      s.onload = ok; s.onerror = function () { s.remove(); gagal(new Error("Pembaca gambar tidak dapat dimuatkan. Semak internet dan cuba lagi.")); }; document.head.appendChild(s);
    });
  }
  function sediaPekerja() {
    if (pekerja) return Promise.resolve(pekerja);
    return muatPustaka().then(function () { return window.Tesseract.createWorker("eng"); }).then(function (w) { return (pekerja = w); });
  }
  function ocr(c, mod, kotak) { // pulangkan perkataan dengan kedudukannya
    return pekerja.setParameters({ tessedit_pageseg_mode: mod, user_defined_dpi: "200" }).then(function () { return pekerja.recognize(c, kotak ? { rectangle: kotak } : {}, { blocks: true, text: true }); }).then(function (r) {
      var o = [];
      (r.data.blocks || []).forEach(function (b) { b.paragraphs.forEach(function (p) { p.lines.forEach(function (l) { l.words.forEach(function (w) { o.push({ t: w.text, x0: w.bbox.x0, y0: w.bbox.y0, x1: w.bbox.x1, y1: w.bbox.y1 }); }); }); }); });
      return { kata: o, teks: r.data.text };
    });
  }

  function zum(c, k, had) {
    var z = Math.max(1, Math.min(3, had / Math.min(k.width, k.height))), d = document.createElement("canvas"), x = d.getContext("2d"); d.width = Math.round(k.width * z) + 40; d.height = Math.round(k.height * z) + 40;
    x.fillStyle = "#fff"; x.fillRect(0, 0, d.width, d.height); x.imageSmoothingQuality = "high"; x.drawImage(c, k.left, k.top, k.width, k.height, 20, 20, d.width - 40, d.height - 40);
    return ocr(d, "6");
  }
  function ocrMasa(G, k) {
    return pekerja.setParameters({ tessedit_char_whitelist: "0123456789:.- " }).then(function () { return zum(G.k, k, 180); }).then(function (r) {
      var m = masaDalam(r.teks); return m.length > 1 ? m : zum(G.c, k, 150).then(function (q) { return m.concat(masaDalam(q.teks)); });
    }).then(function (m) { return pekerja.setParameters({ tessedit_char_whitelist: "" }).then(function () { return m; }); });
  }
  // Pilih sempadan masa yang berturutan dan paling sepadan dengan semua bacaan (satu bacaan salah tidak merosakkan yang lain)
  function susunMasa(ks) {
    var M = [], i, a, b, n = ks.length, skor = [], dari = []; for (i = 360; i <= 1110; i += 5) M.push(i);
    function ada(c, t) { return c && c.m.indexOf(t) >= 0 ? 3 : 0; }
    for (i = 0; i <= n; i++) { skor[i] = []; dari[i] = []; for (b = 0; b < M.length; b++) {
      var baik = i ? -1e9 : 0, d = -1;
      if (i) for (a = Math.max(0, b - 24); a < b - 1; a++) { var j = M[b] - M[a], p = skor[i - 1][a] - (j === 30 || j === 60 ? 0 : j === 20 || j === 40 ? .5 : 1) - j / 600; if (p > baik) { baik = p; d = a; } }
      skor[i][b] = baik + ada(ks[i], M[b]) + ada(ks[i - 1], M[b]); dari[i][b] = d;
    } }
    var t = 0; for (b = 0; b < M.length; b++) if (skor[n][b] > skor[n][t]) t = b;
    for (i = n; i > 0; i--) { ks[i - 1].e = M[t]; t = dari[i][t]; ks[i - 1].s = M[t]; }
    ks.forEach(function (k, i) { k.ragu = !(ada(k, k.s) || ada(ks[i - 1], k.s)) || !(ada(k, k.e) || ada(ks[i + 1], k.e)); });
  }

  // ---------- Kemaskan gambar: terangkan, luruskan, asingkan garisan ----------
  function bukaGambar(fail) {
    return new Promise(function (ok, gagal) {
      var im = new Image(), u = URL.createObjectURL(fail);
      im.onload = function () { ok(im); }; im.onerror = function () { URL.revokeObjectURL(u); gagal(new Error("Gambar tidak dapat dibuka. Cuba gambar JPG atau PNG.")); }; im.src = u;
    });
  }
  function lukis(im, sudut, pusing) {
    var w = im.naturalWidth, h = im.naturalHeight, tegak = pusing % 180 !== 0, s = Math.min(4, 2300 / (tegak ? h : w)), W = Math.round((tegak ? h : w) * s), H = Math.round((tegak ? w : h) * s);
    if (H > 3200) { s *= 3200 / H; W = Math.round(W * 3200 / H); H = 3200; }
    var c = document.createElement("canvas"), x; c.width = W; c.height = H; x = c.getContext("2d", { willReadFrequently: true });
    x.fillStyle = "#fff"; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = "high"; x.translate(W / 2, H / 2); x.rotate((pusing + sudut) * Math.PI / 180); x.scale(s, s); x.drawImage(im, -w / 2, -h / 2);
    return c;
  }
  function kelabu(c) { // normalkan cahaya: kertas jadi putih walaupun ada bayang
    var W = c.width, H = c.height, d = c.getContext("2d").getImageData(0, 0, W, H).data, g = new Uint8Array(W * H), I = new Float64Array((W + 1) * (H + 1)), r = Math.round(W / 45), x, y, i;
    for (i = 0; i < g.length; i++) g[i] = (d[i * 4] * 77 + d[i * 4 + 1] * 151 + d[i * 4 + 2] * 28) >> 8;
    for (y = 0; y < H; y++) { var s = 0; for (x = 0; x < W; x++) { s += g[y * W + x]; I[(y + 1) * (W + 1) + x + 1] = I[y * (W + 1) + x + 1] + s; } }
    var n = new Uint8Array(W * H);
    for (y = 0; y < H; y++) for (x = 0; x < W; x++) {
      var a = Math.max(0, x - r), b = Math.min(W, x + r + 1), t = Math.max(0, y - r), u = Math.min(H, y + r + 1);
      var m = (I[u * (W + 1) + b] - I[t * (W + 1) + b] - I[u * (W + 1) + a] + I[t * (W + 1) + a]) / ((b - a) * (u - t));
      n[y * W + x] = Math.min(255, g[y * W + x] * 245 / Math.max(30, m));
    }
    return { W: W, H: H, n: n };
  }
  function sudutSenget(g) { // cari sudut yang menjadikan garisan mendatar paling jelas
    var tk = [], x, y, k = 3, W = Math.floor(g.W / k), H = Math.floor(g.H / k);
    for (y = 1; y < H - 1; y++) for (x = 1; x < W - 1; x++) if (g.n[y * k * g.W + x * k] < 165) tk.push(x - W / 2, y);
    var baik = 0, skor = -1;
    function nilai(a) { var b = new Float64Array(H + 400), t = Math.tan(a * Math.PI / 180), s = 0, i; for (i = 0; i < tk.length; i += 2) { var q = Math.round(tk[i + 1] - tk[i] * t) + 200; if (q >= 0 && q < b.length) b[q]++; } for (i = 0; i < b.length; i++) s += b[i] * b[i]; if (s > skor) { skor = s; baik = a; } }
    for (var a = -8; a <= 8; a += .5) nilai(a); var c = baik; for (a = c - .4; a <= c + .4; a += .1) nilai(a);
    return Math.abs(baik) < .15 ? 0 : -baik;
  }
  function garisan(g) { // garisan jadual = larian gelap yang panjang; kemudian dipadam supaya tidak mengganggu bacaan
    var W = g.W, H = g.H, n = g.n, h = new Uint8Array(W * H), t = new Uint8Array(W * H), x, y, m, i, pH = Math.round(W / 22), pT = Math.round(H / 24);
    // d: garisan nipis berwarna cerah dikira juga jika lebih gelap daripada kedua-dua belahnya (petikan skrin, Excel, petak berwarna)
    function gelap(i, d) { return n[i] < 175 || (n[i] + 10 < n[i - d] && n[i] + 10 < n[i + d]); }
    for (y = 1; y < H - 1; y++) for (x = 0, m = 0; x <= W; x++) { i = y * W + x; if (x < W && (gelap(i, W * 4) || gelap(i - W, W * 4) || gelap(i + W, W * 4))) m++; else { if (m >= pH) for (var a = x - m; a < x; a++) h[y * W + a] = 1; m = 0; } }
    for (x = 1; x < W - 1; x++) for (y = 0, m = 0; y <= H; y++) { i = y * W + x; if (y < H && (gelap(i, 4) || gelap(i - 1, 4) || gelap(i + 1, 4))) m++; else { if (m >= pT) for (var b = y - m; b < y; b++) t[b * W + x] = 1; m = 0; } }
    var c = document.createElement("canvas"), k = c.getContext("2d"), im; c.width = W; c.height = H; im = k.createImageData(W, H);
    var pd = new Uint8Array(W * H), e; // lebarkan sedikit supaya sisa tepi garisan turut hilang
    for (y = 3; y < H - 3; y++) for (x = 3; x < W - 3; x++) { i = y * W + x; if (h[i]) for (e = -3; e <= 3; e++) pd[i + e * W] = 1; if (t[i]) for (e = -3; e <= 3; e++) pd[i + e] = 1; }
    for (i = 0; i < n.length; i++) { var z = pd[i] ? 255 : Math.max(0, Math.min(255, (n[i] - 30) * 255 / 175)); im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = z; im.data[i * 4 + 3] = 255; }
    k.putImageData(im, 0, 0);
    var c2 = document.createElement("canvas"), k2 = c2.getContext("2d"); c2.width = W; c2.height = H;
    for (i = 0; i < n.length; i++) im.data[i * 4] = im.data[i * 4 + 1] = im.data[i * 4 + 2] = pd[i] ? 255 : n[i];
    k2.putImageData(im, 0, 0);
    return { W: W, H: H, h: h, t: t, c: c, k: c2 };
  }
  // Kedudukan garisan merentas satu jalur. menegak=true: garisan menegak antara y=a..b
  function sempadan(G, menegak, a, b, had) {
    var n = menegak ? G.W : G.H, o = [], mula = -1; a = Math.round(a); b = Math.round(b);
    for (var p = 0; p <= n; p++) {
      var j = 0; if (p < n) for (var q = a; q < b; q += 2) { var o1 = menegak ? q * G.W + p : p * G.W + q, l1 = menegak ? 1 : G.W, L = menegak ? G.t : G.h; if (L[o1] || L[o1 - l1] || L[o1 + l1]) j++; }
      if (j * 2 >= (b - a) * (had || .6)) { if (mula < 0) mula = p; } else if (mula >= 0) { o.push((mula + p) / 2); mula = -1; }
    }
    return o.filter(function (x, i) { return !i || x - o[i - 1] > 8; });
  }

  // ---------- Fahamkan teks ----------
  function jarak(a, b) { var d = [], i, j; for (i = 0; i <= a.length; i++) { d[i] = [i]; for (j = 1; j <= b.length; j++) d[i][j] = i ? Math.min(d[i - 1][j] + 1, d[i][j - 1] + 1, d[i - 1][j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1)) : j; } return d[a.length][b.length]; }
  function hariApa(t) {
    var s = t.toUpperCase().replace(/[^A-Z]/g, ""); if (s.length < 3) return -1;
    for (var i = 0; i < 5; i++) if (POLA[i].some(function (p) { return p === s || (p.length > 4 && jarak(p, s) <= 1); })) return i; return -1;
  }
  function masaDalam(t) {
    var o = [], m, r = /(^|[^\d])([01]?\d)\s*[:.;,]?\s*([0-5]\d)(?!\d)/g;
    while ((m = r.exec(t))) { var j = +m[2], x = (j < 7 ? j + 12 : j) * 60 + +m[3]; if (j >= 1 && x >= 420 && x <= 1110 && x % 5 === 0) o.push(x); r.lastIndex--; if (r.lastIndex <= m.index) r.lastIndex = m.index + 1; }
    return o;
  }
  function subjekApa(s) {
    s = s.replace(/\(\s*K1P\s*\)?/i, " ").trim(); // kod ringkas jadual sekolah
    if (/^[QO0]U[RA]$/i.test(s)) return "Al-Quran"; if (/^TA[S5]$/i.test(s)) return "Tasmik"; if (/^(P|PERH.*)$/i.test(s)) return "Perhimpunan"; if (/^(E[DO0]K|ETIKA.*)$/i.test(s)) return "Etika dan Kerohanian";
    if (/TA[S5]M[I1l]|KHATAM/i.test(s)) return "Tasmik"; if (/\b[JI]?[A4]W[I1l!|]\b|J[A4]W/i.test(s)) return "Jawi"; if (/[QO0]UR.?[A4]?N/i.test(s)) return "Al-Quran"; if (/ULUM|SYARIAH/i.test(s)) return "Ulum Syariah";
    if (/ISLAM|\bP\.?\s?[I1l]\.?\b|\bPAI\b|\bP\.?\s?ISL/i.test(s)) return "Pendidikan Islam";
    return s.replace(/[^A-Za-zÀ-ÿ0-9 .()&/-]/g, "").trim();
  }
  function uraiSel(teks) { // "P. Islam\n4 Gemilang" -> kelas dan subjek
    var kelas = "", lain = [], masa = null;
    // masa yang ditulis di dalam petak bukan nama subjek
    teks = teks.replace(/(?:^|[^\d.:])(\d{1,2})[.:]?([0-5]\d)\s*(?:-|–|—)\s*(\d{1,2})[.:]?([0-5]\d)(?!\d)/g, function (x, a, b, c, d) { var j = function (h, m) { h = +h; return (h < 7 ? h + 12 : h) * 60 + +m; }, s = j(a, b), e = j(c, d); if (+a < 24 && +c < 24 && e > s && e - s <= 180) masa = [s, e]; return " "; });
    teks.split("\n").map(function (x) { return x.replace(/[|_~*"“”\[\]{}]/g, " ").replace(/\s+/g, " ").trim(); }).filter(Boolean).forEach(function (b) {
      var m = !kelas && (b.match(/(?:^|\s)([1-6])\s*[-.]?\s*([A-Za-z][A-Za-z0-9'’-]*(?: [A-Za-z][A-Za-z'’-]+)*)\s*$/) || b.match(/^([1-6])\s*[-.]?\s*([A-Za-z][A-Za-z0-9'’-]*)/));
      if (!m && !kelas) { var z = b.match(/^([SsGb&A])\s+([A-Z][A-Za-z]{3,})$/); if (z) m = [z[0], { S: 5, s: 5, G: 6, b: 6, "&": 6, A: 4 }[z[1]], z[2]]; }
      if (m) {
        var nm = m[2].replace(/(^|\s)l(?=[bcdfghjklmnpqrstvwxz])/g, "$1I"); kelas = m[1] + (nm.length <= 2 ? nm.toUpperCase() : " " + (nm === nm.toUpperCase() ? nm.toLowerCase().replace(/(^|\s)\S/g, function (c) { return c.toUpperCase(); }) : nm.charAt(0).toUpperCase() + nm.slice(1)));
        b = b.replace(m[0], " ").trim();
      }
      if (b) lain.push(b);
    });
    if ((!kelas || /^1S$/.test(kelas)) && lain.length) { var pr = /^1S$/.test(kelas) ? "IS" : lain.length > 1 && /^([Il|1]S|IBNU.*)$/i.test(lain[lain.length - 1]) ? lain.pop() && "IS" : ""; if (pr) kelas = pr; } // kelas prasekolah tiada nombor tahun
    return { kelas: kelas, subjek: subjekApa(lain.join(" ")), masa: masa };
  }
  function samakan(rs, kenal) { // betulkan ejaan kelas yang hampir sama
    var bil = {}; rs.forEach(function (r) { if (r.kelas) bil[r.kelas] = (bil[r.kelas] || 0) + 1; });
    var calon = kenal.concat(Object.keys(bil).sort(function (a, b) { return bil[b] - bil[a]; }));
    rs.forEach(function (r) {
      if (!r.kelas) return; var a = r.kelas.toLowerCase(), p = calon.filter(function (k) { return k.charAt(0) === r.kelas.charAt(0) && k.length > 4 && r.kelas.length > 4 && jarak(k.toLowerCase(), a) <= 2 && (kenal.indexOf(k) >= 0 || bil[k] >= bil[r.kelas]); })[0];
      if (p) r.kelas = p;
    });
  }

  function ralatHari(t) { var e = new Error(t); e.hari = true; return e; }
  function bacaPusing(im, p) { // gambar baring atau terbalik: cuba pusingan lain sendiri
    var cuba = [p, p + 90, p + 270, p + 180], e1;
    return cuba.reduce(function (j, q) { return j.catch(function (e) { if (e1 && !e.hari) throw e; e1 = e1 || e; return baca(im, q % 360).then(function (rs) { rs.pusing = q % 360; return rs; }); }); }, Promise.reject(ralatHari(""))).catch(function (e) { throw e; });
  }

  // ---------- Susun menjadi jadual ----------
  function baca(im, pusing) {
    var G, menegak, paksi, had, lajur = [];
    function tgh(w, x) { return x ? (w.x0 + w.x1) / 2 : (w.y0 + w.y1) / 2; }
    lapor("Mengemaskan gambar…");
    return new Promise(function (ok) { setTimeout(ok, 30); }).then(function () {
      var c = lukis(im, 0, pusing), g = kelabu(c), a = sudutSenget(g); if (a) { c = lukis(im, a, pusing); g = kelabu(c); }
      G = garisan(g); lapor("Membaca hari dan masa…"); return ocr(G.c, "11");
    }).then(function (r) { // bacaan kedua dengan cara lain jika hari belum cukup
      function cukup(K) { var s = {}; K.forEach(function (w) { var i = hariApa(w.t); if (i >= 0) s[i] = 1; }); return Object.keys(s).length; }
      return cukup(r.kata) >= 4 ? r.kata : ocr(G.c, "6").then(function (q) { return r.kata.concat(q.kata); });
    }).then(function (K) {
      var h = [];
      K.forEach(function (w) { var i = hariApa(w.t); if (i >= 0) h.push({ i: i, x: tgh(w, 1), y: tgh(w, 0), w: w }); });
      // hari mesti sebaris: pilih baris atau lajur yang mengandungi paling banyak hari berbeza
      function kumpul(ax) { var baik = []; h.forEach(function (a) { var s = {}, z = []; h.forEach(function (b) { if (Math.abs(a[ax] - b[ax]) < G.W / 28 && !s[b.i]) { s[b.i] = 1; z.push(b); } }); if (z.length > baik.length) baik = z; }); return baik; }
      var A = kumpul("x"), B = kumpul("y"); menegak = A.length >= B.length; // menegak: hari tersusun ke bawah
      var D = menegak ? A : B, ax = menegak ? "y" : "x"; if (D.length < 3) throw ralatHari("Nama hari tidak dapat dibaca. Pastikan gambar tegak, terang dan seluruh jadual kelihatan.");
      // padankan kedudukan = a + b * hari (kuasa dua terkecil) untuk hari yang tidak terbaca
      var n = D.length, sx = 0, sy = 0, xx = 0, xy = 0; D.forEach(function (d) { sx += d.i; sy += d[ax]; xx += d.i * d.i; xy += d.i * d[ax]; });
      var b = (n * xy - sx * sy) / (n * xx - sx * sx), a = (sy - b * sx) / n; if (!(b > 20)) throw new Error("Susunan hari tidak dapat dikenal pasti. Cuba ambil gambar yang lebih jelas.");
      paksi = [0, 1, 2, 3, 4].map(function (i) { var d = D.filter(function (q) { return q.i === i; })[0]; return d ? d[ax] : a + b * i; });
      // jalur setiap hari: ikut garisan jika ada, jika tidak pertengahan antara hari
      var tepiH = menegak ? Math.max.apply(null, D.map(function (d) { return d.w.x1; })) : Math.max.apply(null, D.map(function (d) { return d.w.y1; }));
      var gr = sempadan(G, !menegak, menegak ? Math.max(0, tepiH - 60) : Math.max(0, tepiH - 30), menegak ? tepiH : tepiH, .6);
      had = paksi.map(function (p, i) {
        var bawah = gr.filter(function (q) { return q < p; }).pop(), atas = gr.filter(function (q) { return q > p; })[0];
        return bawah != null && atas != null && atas - bawah > b * .5 && atas - bawah < b * 1.5 ? [bawah, atas] : [p - b / 2, p + b / 2];
      });
      // masa: di luar jalur hari, pada paksi yang satu lagi
      var T = []; K.forEach(function (w) { var luar = menegak ? tgh(w, 0) < had[0][0] && tgh(w, 1) > tepiH - 10 : tgh(w, 1) < had[0][0] && tgh(w, 0) > tepiH; if (luar) masaDalam(w.t).forEach(function (m) { T.push({ m: m, p: tgh(w, menegak), q: tgh(w, !menegak) }); }); });
      // teks masa terlalu halus untuk bacaan penuh: guna petak tepat sebelum hari pertama, kemudian baca setiap petak dengan zum
      if (T.length < 3) {
        var tp = had[0][0], sb = sempadan(G, !menegak, tepiH + 20, (menegak ? G.W : G.H) * .8, .5).filter(function (x) { return x < tp - 25; }).pop();
        if (sb != null && tp - sb < b * 1.5) { var ps = sempadan(G, menegak, sb + 6, tp - 6, .6).filter(function (x) { return x > tepiH - 25; }); if (ps.length >= 4) T = ps.slice(1).map(function (x, i) { return { m: 0, p: (x + ps[i]) / 2, q: (sb + tp) / 2 }; }); }
      }
      if (T.length < 3) throw new Error("Baris masa tidak dapat dibaca. Pastikan masa pada jadual kelihatan jelas.");
      var qs = T.map(function (t) { return t.q; }).sort(function (x, y) { return x - y; }), qm = qs[qs.length >> 1];
      T = T.filter(function (t) { return Math.abs(t.q - qm) < (menegak ? G.H : G.W) / 12; });
      var q0 = Math.min.apply(null, T.map(function (t) { return t.q; })), q1 = Math.max.apply(null, T.map(function (t) { return t.q; }));
      var gl = sempadan(G, menegak, q0 - 6, q1 + 6, .7).filter(function (x) { return x > tepiH - 25; }), kump = [];
      if (gl.length >= 4) for (var i = 0; i + 1 < gl.length; i++) kump.push({ a: gl[i], b: gl[i + 1], m: T.filter(function (t) { return t.p > gl[i] && t.p < gl[i + 1]; }).map(function (t) { return t.m; }).filter(Boolean) });
      else {
        T.sort(function (x, y) { return x.p - y.p; }).forEach(function (t) { var k = kump[kump.length - 1]; if (k && t.p - k.b < G.W / 45) { k.m.push(t.m); k.b = t.p; } else kump.push({ a: t.p, b: t.p, m: [t.m] }); });
        kump.forEach(function (k) { k.c = (k.a + k.b) / 2; });
        kump.forEach(function (k, i) { var l = kump[i - 1], r = kump[i + 1], j = r ? r.c - k.c : l ? k.c - l.c : 60; k.a = l ? (l.c + k.c) / 2 : k.c - j / 2; k.b = r ? (k.c + r.c) / 2 : k.c + j / 2; });
      }
      var mel = sempadan(G, !menegak, kump[0].a, kump[kump.length - 1].b, .6), m0 = mel.filter(function (x) { return x < q0 - 4; }).pop(), m1 = mel.filter(function (x) { return x > q1 + 4; })[0];
      if (m0 == null || q0 - m0 > 160) m0 = q0 - 35; if (m1 == null || m1 - q1 > 160) m1 = q1 + 35;
      lajur = kump; lapor("Membaca masa…");
      return kump.reduce(function (p, k) {
        return p.then(function () {
          var o = menegak ? { left: k.a + 3, top: m0 + 3, width: k.b - k.a - 6, height: m1 - m0 - 6 } : { left: m0 + 3, top: k.a + 3, width: m1 - m0 - 6, height: k.b - k.a - 6 };
          return o.width < 12 || o.height < 12 ? [] : ocrMasa(G, o);
        }).then(function (m) { k.m = k.m.concat(m); });
      }, Promise.resolve()).then(function () { while (lajur.length > 3 && !lajur[lajur.length - 1].m.length && !lajur[lajur.length - 2].m.length) lajur.pop(); if (lajur.filter(function (l) { return l.m.length; }).length < 2) throw new Error("Masa pada jadual tidak dapat dibaca. Cuba gambar yang lebih dekat dan jelas."); susunMasa(lajur); return K; });
    }).then(function (K) {
      // sel setiap hari
      var sel = [];
      had.forEach(function (d, i) {
        var t = (d[1] - d[0]) * .18, gs = sempadan(G, menegak, d[0] + t, d[1] - t, .5).filter(function (x) { return x > lajur[0].a - 15; }), hj = lajur[lajur.length - 1].b;
        if (gs.length && gs[0] > lajur[0].a + 25) gs.unshift(lajur[0].a); if (gs.length && gs[gs.length - 1] < hj - 25) gs.push(hj);
        if (gs.length < 3) gs = lajur.map(function (l) { return l.a; }).concat(lajur[lajur.length - 1].b);
        for (var j = 0; j + 1 < gs.length; j++) {
          var ls = lajur.filter(function (l) { var c = (l.a + l.b) / 2; return c > gs[j] && c < gs[j + 1]; }); if (!ls.length) continue;
          var k = menegak ? { left: gs[j] + 3, top: d[0] + 3, width: gs[j + 1] - gs[j] - 6, height: d[1] - d[0] - 6 } : { left: d[0] + 3, top: gs[j] + 3, width: d[1] - d[0] - 6, height: gs[j + 1] - gs[j] - 6 };
          Object.keys(k).forEach(function (z) { k[z] = Math.round(k[z]); });
          var px = G.c.getContext("2d").getImageData(k.left, k.top, Math.max(1, k.width), Math.max(1, k.height)).data, gelap = 0; for (var z = 0; z < px.length; z += 16) if (px[z] < 170) gelap++;
          if (gelap > 14) sel.push({ hari: i, s: ls[0].s, e: ls[ls.length - 1].e, ragu: ls[0].ragu || ls[ls.length - 1].ragu, k: k, cadang: K.filter(function (w) { var x = tgh(w, 1), y = tgh(w, 0); return x > k.left && x < k.left + k.width && y > k.top && y < k.top + k.height; }) });
        }
      });
      return sel.reduce(function (p, s, i) {
        return p.then(function () {
          lapor("Membaca kelas " + (i + 1) + "/" + sel.length + "…"); return ocr(G.c, "6", s.k);
        }).then(function (r) {
          var o = uraiSel(r.teks); if (o.kelas) return o;
          return zum(G.k, s.k, 200).then(function (q) { // cuba lagi dengan zum, kemudian guna bacaan penuh tadi
            var o1 = uraiSel(q.teks); if (o1.kelas) return o1;
            var baris = []; s.cadang.sort(function (a, b) { return a.y0 - b.y0; }).forEach(function (w) { var l = baris[baris.length - 1]; if (l && Math.abs(l.y - w.y0) < (w.y1 - w.y0) * .7) l.w.push(w); else baris.push({ y: w.y0, w: [w] }); });
            var o2 = uraiSel(baris.map(function (l) { return l.w.sort(function (a, b) { return a.x0 - b.x0; }).map(function (w) { return w.t; }).join(" "); }).join("\n"));
            return o2.kelas ? o2 : SUBJEK.indexOf(o1.subjek) >= 0 ? o1 : o;
          });
        }).then(function (o) {
          s.kelas = o.kelas; s.subjek = o.subjek; if (o.masa) { s.s = o.masa[0]; s.e = o.masa[1]; }
        });
      }, Promise.resolve()).then(function () { return sel; });
    }).then(function (sel) {
      var rs = sel.filter(function (s) { return s.kelas || SUBJEK.indexOf(s.subjek) >= 0; }).map(function (s) { return { hari: s.hari, s: s.s, e: s.e, kelas: s.kelas, subjek: SUBJEK.indexOf(s.subjek) >= 0 ? s.subjek : "Pendidikan Islam", teks: SUBJEK.indexOf(s.subjek) >= 0 ? "" : s.subjek || "kosong", ragu: s.ragu, tiada: !s.kelas }; });
      samakan(rs, kelasAda()); rs.sort(function (a, b) { return a.hari - b.hari || a.s - b.s; });
      return rs.reduce(function (o, r) { var l = o[o.length - 1]; if (l && r.kelas && l.hari === r.hari && l.kelas === r.kelas && l.subjek === r.subjek && !l.teks && !r.teks && l.e === r.s) { l.e = r.e; l.ragu = l.ragu || r.ragu; } else o.push(r); return o; }, []);
    });
  }
  function kelasAda() { return (P.data().Kelas || []).map(function (k) { return v(k, "Kelas"); }).filter(Boolean); }

  // ---------- Muka 1: muat naik ----------
  function mula() {
    var im = null, pusing = 0;
    U.buka("Baca jadual dari gambar", '<label class="jg-ruang"><input type="file" name="g" accept="image/*"><span class="jg-ikon">📷</span><b>Pilih atau ambil gambar jadual</b><small>Gambar tegak, terang, dan seluruh jadual kelihatan.</small></label>' +
      '<div class="jg-pra" hidden><img alt="Gambar jadual yang dipilih"><div class="jg-pusing"></div></div><p class="kecil">🔒 Gambar dibaca dalam peranti anda sahaja, tidak dihantar atau disimpan. Kali pertama mengambil masa sedikit.</p>', "Baca gambar", function (f, l) {
      if (!im) throw new Error("Pilih gambar dahulu.");
      lapor = l; l("Menyediakan pembaca…");
      return sediaPekerja().then(function () { return bacaPusing(im, pusing); }).then(function (rs) {
        if (!rs.length) throw new Error("Tiada nama kelas dijumpai dalam jadual. Cuba gambar yang lebih jelas atau dekat.");
        setTimeout(function () { semak(rs, lukis(im, 0, rs.pusing).toDataURL("image/jpeg", .75)); }, 60);
      });
    });
    var f = document.querySelector("dialog.borang form"), pra = f.querySelector(".jg-pra"), g = pra.querySelector("img");
    f.elements.g.onchange = function () {
      var x = f.elements.g.files[0]; if (!x) return;
      bukaGambar(x).then(function (i) { im = i; pusing = 0; g.src = i.src; g.style.transform = ""; pra.hidden = false; f.querySelector(".jg-ruang b").textContent = "Tukar gambar"; }, function (e) { U.beritahu(e.message); });
    };
    pra.querySelector(".jg-pusing").appendChild(U.butang("⟳ Pusingkan", "Pusingkan gambar", "btn-guru kecil", function () { pusing = (pusing + 90) % 360; g.style.transform = "rotate(" + pusing + "deg)"; }));
  }

  // ---------- Muka 2: semak dan simpan ----------
  function jam(m) { return m == null ? "" : ("0" + Math.floor(m / 60)).slice(-2) + ":" + ("0" + m % 60).slice(-2); }
  function teksMasa(j) { var a = j.split(":"); return ((+a[0] + 11) % 12 + 1) + ":" + a[1]; }
  function semak(rs, src, tajuk) {
    var op = U.op(), lama = (P.data().Jadual || []).length;
    U.buka("Semak jadual", (tajuk ? "<p>" + tajuk + "</p>" : '<p>Sistem jumpa <b>' + rs.length + ' waktu</b>. Bandingkan dengan gambar dan betulkan jika perlu.</p><details class="jg-lihat"><summary>Lihat gambar</summary><div><img src="' + esc(src) + '" alt="Gambar jadual"></div></details>') +
      '<datalist id="jg-kelas">' + kelasAda().map(function (k) { return '<option value="' + esc(k) + '">'; }).join("") + '</datalist><div class="jg-senarai"></div><div class="jg-tambah"></div>' +
      '<p class="kecil jg-baharu" role="status"></p>' + (lama ? '<label class="jg-ganti"><input type="checkbox" name="_ganti" checked> <span>Ganti jadual sekarang (' + lama + " baris lama dibuang)</span></label>" : ""), "Simpan jadual", function (f) {
      var s = [];
      [].forEach.call(f.querySelectorAll(".jg-baris"), function (b) {
        var g = function (n) { return b.querySelector('[data-n="' + n + '"]'); }; if (!g("guna").checked) return;
        ["mula", "tamat", "kelas", "subjek"].forEach(function (n) { if (!g(n).value.trim()) { g(n).focus(); throw new Error("Lengkapkan masa, kelas dan subjek, atau buang tanda pada baris itu."); } });
        if (g("tamat").value <= g("mula").value) { g("tamat").focus(); throw new Error("Masa tamat mesti selepas masa mula."); }
        s.push({ Hari: g("hari").value, Masa: teksMasa(g("mula").value) + " - " + teksMasa(g("tamat").value), Kelas: g("kelas").value.trim(), Subjek: g("subjek").value.trim(), Catatan: b.dataset.nota || "" });
      });
      if (!s.length) throw new Error("Tiada baris dipilih.");
      return U.hantar({ aksi: "jadual", op: op, ganti: !!(f.elements._ganti && f.elements._ganti.checked), senarai: s, kelas: baharu(f).map(function (k) { return { Kelas: k, Tahun: /^[1-6]/.test(k) ? "Tahun " + k.charAt(0) : "Prasekolah", Catatan: NAMA_KELAS[k] || "" }; }) }).then(function (r) { U.selesai(r, false, "Jadual disimpan"); });
    });
    var f = document.querySelector("dialog.borang form"), sn = f.querySelector(".jg-senarai");
    function baharu(f) {
      var ada = kelasAda().map(function (k) { return k.toLowerCase(); }), o = [];
      [].forEach.call(f.querySelectorAll(".jg-baris"), function (b) { var k = b.querySelector('[data-n="kelas"]').value.trim(); if (b.querySelector('[data-n="guna"]').checked && k && ada.indexOf(k.toLowerCase()) < 0) { ada.push(k.toLowerCase()); o.push(k); } });
      return o;
    }
    function kemas() {
      var b = baharu(f), rs = [].map.call(f.querySelectorAll(".jg-baris"), function (x) { var g = function (n) { return x.querySelector('[data-n="' + n + '"]'); }; return { ya: g("guna").checked, h: g("hari").value, s: g("subjek").value }; }), ya = rs.filter(function (r) { return r.ya; });
      var tiada = HARI.filter(function (h) { return !ya.some(function (r) { return r.h === h; }); }), abai = rs.length - ya.length, a = [];
      if (abai) a.push("⚠️ " + abai + " baris tidak bertanda dan tidak akan disimpan."); if (tiada.length) a.push("⚠️ Tiada kelas pada " + tiada.join(", ") + "."); if (!ya.some(function (r) { return r.s === "Jawi"; })) a.push("⚠️ Tiada waktu Jawi.");
      if (b.length) a.push("Kelas baharu akan ditambah ke tab Kelas: " + b.join(", ") + "."); f.querySelector(".jg-baharu").innerHTML = a.map(esc).join("<br>");
    }
    function tambah(r) {
      var b = document.createElement("div"), sj = SUBJEK.indexOf(r.subjek) < 0 && r.subjek ? SUBJEK.concat(r.subjek) : SUBJEK; b.className = "jg-baris" + (r.ragu ? " ragu" : "") + (r.tiada ? " tiada" : ""); b.dataset.nota = r.nota || "";
      b.innerHTML = '<input type="checkbox" data-n="guna" aria-label="Guna baris ini"' + (r.teks && !/isl|agama|\bp\.?a?i\b|kosong/i.test(r.teks) ? "" : " checked") + '><div><div class="jg-dua"><select data-n="hari" aria-label="Hari">' + HARI.map(function (h, i) { return "<option" + (i === r.hari ? " selected" : "") + ">" + h + "</option>"; }).join("") +
        '</select><input data-n="kelas" list="jg-kelas" aria-label="Kelas" placeholder="Kelas" value="' + esc(r.kelas) + '"></div><div class="jg-dua"><span class="jg-masa"><input type="time" data-n="mula" aria-label="Mula" value="' + jam(r.s) + '"><input type="time" data-n="tamat" aria-label="Tamat" value="' + jam(r.e) + '"></span><select data-n="subjek" aria-label="Subjek">' +
        sj.map(function (x) { return "<option" + (x === r.subjek ? " selected" : "") + ">" + esc(x) + "</option>"; }).join("") + "</select></div>" + (r.ragu ? '<small class="jg-ragu">⚠️ Masa kurang jelas dalam gambar. Sila semak.</small>' : "") + (r.teks ? '<small class="jg-ragu">⚠️ Subjek tidak dikenali' + (r.teks === "kosong" ? "" : ' ("' + esc(r.teks) + '")') + '. Pilih subjek dan tandakan baris ini jika ia kelas anda.</small>' : "") + (r.tiada ? '<small class="jg-ragu">⚠️ Nama kelas tidak terbaca. Sila isi.</small>' : "") + "</div>";
      sn.appendChild(b); return b;
    }
    rs.forEach(tambah); kemas(); f.addEventListener("input", kemas);
    f.querySelector(".jg-tambah").appendChild(U.butang("＋ Tambah baris", "Tambah baris", "btn-guru kecil", function () { tambah({ hari: 0, kelas: "", subjek: SUBJEK[0] }).querySelector('[data-n="kelas"]').focus(); }));
  }

  function pasang2027() {
    var m = function (j) { var a = j.split(":"); return +a[0] * 60 + +a[1]; };
    semak(J2027.map(function (x) { var a = x.split("|"); return { hari: +a[0], s: m(a[1]), e: m(a[2]), kelas: a[3], subjek: a[4], nota: a[5] || "", teks: "" }; }), "", "Ini jadual yang anda beri: <b>30 waktu, 6 kelas</b>. IS ialah Prasekolah Ibnu Sina. Waktu yang bersambung digabungkan. Semak sekali lalu, kemudian tekan <b>Simpan jadual</b>.");
  }
  window.JADUAL = { pasang2027: pasang2027, sambung: function (u) { U = u; }, mula: mula, baca: function (im, p) { return sediaPekerja().then(function () { return bacaPusing(im, p || 0); }); } };
})();
