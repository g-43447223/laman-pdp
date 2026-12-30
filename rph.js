/* =====================================================================
   Laman PdP: RPH setahun (Mod Guru sahaja).
   Isi RPH datang daripada fail Word dalam Google Drive guru, disalin oleh skrip
   ke fail sulit (bukan ke laman ini). Fail ini hanya menyusunnya mengikut Jadual,
   kalendar 2027 Kumpulan B dan cuti Selangor.
   ===================================================================== */
(function () {
  "use strict";
  var P = window.PDP, esc = P.esc, v = P.v, U = null, REKOD = null, INDEKS = [], ISI = {}, S = window.SUSUNAN, minggu = -1, kelas = "", bukaBelum = false;
  var HARI = ["Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu", "Ahad"], SESI = "2027", KF = "lamanPdP.rphFormat";
  // Isnin setiap minggu persekolahan
  var MINGGU = ("01-04 01-11 01-18 01-25 02-01 02-08 02-15 02-22 03-01 03-15 03-22 03-29 04-05 04-12 04-19 04-26 05-03 05-10 05-17 06-07 06-14 06-21 06-28 07-05 07-12 07-19 07-26 " +
    "08-02 08-09 08-16 08-23 09-06 09-13 09-20 09-27 10-04 10-11 10-18 10-25 11-01 11-08 11-15 11-22 11-29").split(" ");
  var CUTI = {
    "01-22": "Hari Thaipusam", "02-05": "Cuti tambahan Tahun Baharu Cina", "02-08": "Cuti Tahun Baharu Cina", "02-09": "Cuti tambahan Tahun Baharu Cina", "02-10": "Cuti tambahan Tahun Baharu Cina",
    "02-11": "Cuti tambahan Tahun Baharu Cina", "02-12": "Cuti tambahan Tahun Baharu Cina", "02-24": "Hari Nuzul Al-Quran", "05-17": "Hari Raya Qurban", "05-18": "Cuti tambahan Hari Raya Qurban",
    "05-19": "Cuti tambahan Hari Raya Qurban", "05-20": "Hari Wesak", "05-21": "Cuti tambahan Hari Wesak", "06-07": "Hari Keputeraan YDP Agong", "06-08": "Cuti ganti Awal Muharam (sahkan dengan sekolah)",
    "08-16": "Cuti ganti Maulidur Rasul (sahkan dengan sekolah)", "08-31": "Hari Kebangsaan", "09-16": "Hari Malaysia", "10-27": "Cuti tambahan Deepavali", "10-28": "Hari Deepavali", "10-29": "Cuti tambahan Deepavali"
  };
  // Tiga elemen pertama: Surat Pekeliling Ikhtisas Bil. 3/1999 (objektif, pengajaran, refleksi)
  var KPM = [["objektif", "Objektif", "🎯"], ["aktiviti", "Aktiviti PdP", "🧭"]];
  var LAGI = [["Standard & kejayaan", [["sk", "Standard Kandungan"], ["sp", "Standard Pembelajaran"], ["kriteria", "Kriteria Kejayaan"]]],
    ["Cara mengajar", [["terbeza", "Pembelajaran Terbeza"], ["strategi", "Strategi"], ["kaedah", "Kaedah"], ["bbm", "Bahan Bantu Mengajar"], ["alat", "Alat Berfikir / PAK21"]]],
    ["Pentaksiran", [["tp", "Sasaran TP"], ["penilaian", "Penilaian"], ["pbd", "PBD"], ["kbat", "Soalan KBAT"]]],
    ["Nilai & EMK", [["emk", "EMK"], ["nilai", "Nilai Murni"], ["kb", "Kemahiran Berfikir"], ["cerdas", "Kecerdasan Pelbagai"], ["sivik", "Pendidikan Sivik"], ["siviknilai", "Nilai Teras Sivik"], ["siviktajuk", "Tajuk Sivik"]]],
    ["Lain-lain", [["catatan", "Catatan"], ["rujukan", "Rujukan"], ["intervensi", "Intervensi"]]]];
  var SEMUA = [["tajuk", "Tajuk"]].concat(KPM, LAGI.reduce(function (a, g) { return a.concat(g[1]); }, []));
  var NAMA = { K: "Khatam Al-Quran", Q: "Al-Quran", J: "Jawi" };

  // ---------- Tarikh ----------
  function iso(d) { return d.getFullYear() + "-" + ("0" + (d.getMonth() + 1)).slice(-2) + "-" + ("0" + d.getDate()).slice(-2); }
  function hariKe(m, h) { var a = MINGGU[m - 1].split("-"); return new Date(+SESI, a[0] - 1, +a[1] + h); }
  function cutiPada(t) { return CUTI[t.slice(5)] || ""; }
  // Minggu yang ada hari persekolahan (minggu cuti penuh tiada RPH)
  var ADA = {}; MINGGU.forEach(function (x, i) { if ([0, 1, 2, 3, 4].some(function (h) { return !cutiPada(iso(hariKe(i + 1, h))); })) ADA[i + 1] = i + 1; });
  function takwim() { return MINGGU.map(function (x, i) { var m = i + 1, a = iso(hariKe(m, 0)), b = iso(hariKe(m, 4)); return { m: m, f: ADA[m] || 0, sesi: SESI, tarikh: P.tarikh(a).replace(/ \d{4}$/, "") + " - " + P.tarikh(b).replace(/ \d{4}$/, ""), cuti: ADA[m] ? "" : cutiPada(iso(hariKe(m, 1))).replace(/^Cuti tambahan /, "Cuti ") }; }); }
  function mingguIni() { var h = iso(new Date()); for (var i = 1; i <= MINGGU.length; i++) if (iso(hariKe(i, 6)) >= h) return i; return MINGGU.length; }

  // ---------- Bahan RPH ----------
  function selawat(s) { return String(s).replace(/محمد r(?=[^A-Za-z]|$)/g, "محمد ﷺ"); } // simbol selawat dalam fail asal tersimpan sebagai huruf r
  // Pelajaran disusun ikut minggu RPT (data/susunan.js); isinya datang daripada RPH "asal" dalam fail guru.
  function kod(l) { return "w" + l.m + "-" + l.b; }
  function kunciIsi(t, l) { return t + "-" + kod(l); }
  function susun(asal) { // asal: indeks fail RPH
    var ikut = {}, o = []; asal.forEach(function (a) { ikut[a.t + "-" + a.m + "-" + a.b] = a; });
    ["4", "5", "6"].forEach(function (t) { Object.keys(S[t]).forEach(function (m) { S[t][m].l.forEach(function (x, i) {
      var a = ikut[t + "-" + x[0]], k = x[2] || ""; if (!a) return;
      o.push({ t: t, m: +m, b: i + 1, j: a.j, bidang: a.bidang, asal: a, khas: k, sp: x[1] ? x[1].split(" ") : [], tajuk: !k ? a.tajuk : a.j === "K" || a.tajuk.indexOf("مد ") === 0 ? k : a.tajuk.indexOf(k) >= 0 ? a.tajuk : a.tajuk + " (" + k + ")" });
    }); }); });
    return o.sort(function (a, b) { return a.t - b.t || a.m - b.m || a.b - b.b; });
  }
  function dermaSivik(l) { var x = S.sivik[l.t + "-" + l.m] || S.sivik[l.m]; return x && { m: +x.split("-")[0], b: +x.split("-")[1] }; } // RPH asal yang membawa tema sivik minggu itu
  function penderma(l) { return l.sp.map(function (c) { var x = S.teks[l.t][c]; return x && { m: +x.split("-")[0], b: +x.split("-")[1] }; }).filter(Boolean); }
  var EKOR = /\nڤڠتاهوان:[\s\S]*$/;
  var SEMUA_HUKUM = /مد لين دان مد عارض للسكون|مد واجب متصل، مد جائز منفصل دان (?:مد )?صلة طويلة|مد لازم حرفي، مد لازم كلمي دان مد فرق|إظهار شفوي، إخفاء شفوي دان إدغام مثلين/g;
  function sesuaikan(l, isi, derma) { // isi fail asal -> isi minggu ini
    var o = Object.assign({}, isi), d = derma || {};
    o.sk = tapisStandard(o.sk, l); o.sp = tapisStandard(o.sp, l);
    // ayat bagi setiap standard minggu itu; yang tiada dalam RPH ini diambil daripada RPH lain
    var tepat = l.sp.map(function (c) { return [o.sp].concat(penderma(l).map(function (a) { return (MENTAH[l.t + "-" + a.m + "-" + a.b] || {}).sp || ""; })).join("\n").split("\n").filter(function (x) { return (x.match(/^\s*(\d\.\d+\.\d+)/) || [])[1] === c; })[0]; }).filter(Boolean); if (tepat.length) o.sp = tepat.join("\n");
    if (o.catatan) o.catatan = o.catatan.replace(/ · هاري \d\/\d ميڠݢو اين/, "");
    // Pendidikan Sivik ikut minggu dalam RPT, bukan minggu asal RPH
    o.objektif = o.objektif.replace(EKOR, "") + ((d.objektif || "").match(EKOR) || [""])[0];
    ["sivik", "siviknilai", "siviktajuk"].forEach(function (k) { delete o[k]; if (d[k]) o[k] = d[k].replace(/^M\d+ = /, ""); });
    Object.keys(o).forEach(function (k) {
      if (l.khas && l.j === "K" && l.tajuk !== l.asal.tajuk) o[k] = o[k].split(l.asal.tajuk).join(l.tajuk);
      if (l.khas && l.j === "Q" && k !== "sk" && k !== "sp") o[k] = o[k].replace(SEMUA_HUKUM, l.khas); // RPT mengajar satu hukum pada satu masa
      if (l.khas && l.j === "J" && l.t === "5") o[k] = o[k].replace(/عملن هيدوڤ صيحت|كبوداياءن( \(ايتنيك\))?/g, l.khas);
    });
    o.tajuk = l.tajuk; return o;
  }
  function pelajaran(t, m) { return INDEKS.filter(function (l) { return l.t === t && (!m || l.m === m); }); }
  function namaBidang(l) {
    return l.nb || (l.m === 1 ? "Orientasi" : NAMA[l.j] || (/عقيد/.test(l.bidang) ? "Akidah" : /عباد/.test(l.bidang) ? "Ibadah" : /سير/.test(l.bidang) ? "Sirah" : /ادب|أدب/.test(l.bidang) ? "Adab" : /حديث/.test(l.bidang) ? "Hadis" : "Pendidikan Islam"));
  }
  function tapisStandard(s, l) { // fail asal menyenaraikan standard seluruh minggu pada setiap RPH
    var a = String(s || "").split("\n"), b = a.filter(function (x) { return l.j === "K" ? !/^\s*\d/.test(x) && x.indexOf(l.asal.tajuk) >= 0 : (l.j === "Q" ? /^\s*1\./ : l.j === "J" ? /^\s*7\./ : /^\s*[2-6]\./).test(x); });
    return (b.length ? b : a).join("\n");
  }
  var MENTAH = {}; // isi fail asal: "tahun-minggu-bilangan"
  function ambilIsi(perlu) { // perlu: [{t, l}]
    perlu.forEach(function (x) { if (x.t === "P") ISI[kunciIsi("P", x.l)] = window.PRA.isi(x.l); });
    var mg = {}, baru = perlu.filter(function (x) { return !ISI[kunciIsi(x.t, x.l)]; });
    function mahu(t, a) { if (a && !MENTAH[t + "-" + a.m + "-" + a.b]) (mg[t] = mg[t] || {})[a.m] = 1; }
    baru.forEach(function (x) { mahu(x.t, x.l.asal); mahu(x.t, dermaSivik(x.l)); penderma(x.l).forEach(function (a) { mahu(x.t, a); }); });
    var minta = [];
    Object.keys(mg).forEach(function (t) { var m = Object.keys(mg[t]); if (m.length > 3) minta.push({ tahun: t }); else m.forEach(function (n) { minta.push({ tahun: t, minggu: +n }); }); });
    return minta.reduce(function (p, q) {
      return p.then(function () { return U.hantar({ aksi: "bahan", tahun: q.tahun, minggu: q.minggu }); }).then(function (r) {
        r.bahan.forEach(function (b) { MENTAH[q.tahun + "-" + +b[0] + "-" + +b[1]] = JSON.parse(selawat(b[2])); });
      });
    }, Promise.resolve()).then(function () {
      baru.forEach(function (x) { var a = MENTAH[x.t + "-" + x.l.asal.m + "-" + x.l.asal.b], d = dermaSivik(x.l); if (a) ISI[kunciIsi(x.t, x.l)] = sesuaikan(x.l, a, d && MENTAH[x.t + "-" + d.m + "-" + d.b]); });
    });
  }

  // ---------- Jadual -> slot ----------
  function minit(s) { // 1:00 hingga 6:59 dikira petang
    return (String(s).match(/\d{1,2}[:.]\d{2}/g) || []).map(function (x) { var a = x.split(/[:.]/); return (+a[0] < 7 ? +a[0] + 12 : +a[0]) * 60 + +a[1]; });
  }
  function tempoh(s) { var a = minit(s); return a.length > 1 && a[1] > a[0] ? a[1] - a[0] : 60; }
  function tahunKelas(k) {
    var r = (P.data().Kelas || []).filter(function (x) { return v(x, "Kelas") === k; })[0], m = String((r && v(r, "Tahun")) || k).match(/[456]|pra/i); return m ? (m[0].length > 1 ? "P" : m[0]) : "";
  }
  function petunjuk(s) {
    var j = /jawi/.test(s), k = /khatam|tasmi['’]?k?\b/.test(s), q = /quran|tajwid|tilawah|hafazan/.test(s);
    return j && q ? "QJ" : j ? "J" : k ? "K" : q ? "Q" : /akidah|ibada[ht]|sirah|adab|akhlak|hadis|ulum|syariah/.test(s) ? "U" : "";
  }
  var LAIN = /perhimpunan|etika|kerohanian/i; // waktu dalam jadual yang bukan kelas Pendidikan Islam
  var KENAL = /islam|jawi|quran|tasmi|khatam|hafazan|tajwid|tilawah|ulum|syariah|akidah|ibada[ht]|sirah|adab|akhlak|hadis|\bp\.? ?i\b|\bpai\b/i;
  function takKenal() { return (P.data().Jadual || []).filter(function (r) { return !LAIN.test(v(r, "Subjek")) && (HARI.indexOf(v(r, "Hari").trim()) < 0 || (v(r, "Subjek") && !KENAL.test(v(r, "Subjek"))) || minit(v(r, "Masa")).length < 2 || !P.kelasBaris(r).some(tahunKelas)); }); }
  function slot() {
    var ikut = {};
    (P.data().Jadual || []).forEach(function (r) {
      var h = HARI.indexOf(v(r, "Hari").trim()), s = v(r, "Subjek");
      if (h < 0 || LAIN.test(s) || (s && !KENAL.test(s))) return;
      P.kelasBaris(r).forEach(function (k) {
        var t = tahunKelas(k); if (!t) return;
        (ikut[k] = ikut[k] || []).push({ kelas: k, t: t, h: h, masa: v(r, "Masa"), min: tempoh(v(r, "Masa")), mula: minit(v(r, "Masa"))[0] || 0, tanda: petunjuk((s + " " + v(r, "Catatan")).toLowerCase()) });
      });
    });
    Object.keys(ikut).forEach(function (k) { ikut[k].sort(function (a, b) { return a.h - b.h || a.mula - b.mula; }); });
    return ikut;
  }
  // Agihkan RPH minggu itu kepada waktu kelas yang berjalan. Satu RPH = 30 minit.
  // Waktu bertanda (Al-Quran, Tasmik, Jawi) sentiasa dapat RPH jenis itu sahaja; jika habis, RPH yang sama disambung.
  // Pulangkan RPH yang tidak muat.
  function agih(sesi, ls, t, f, tanda, khusus) { // tanda: semua jenis waktu kelas ini; khusus: jadual ini mengasingkan jenis waktu
    var baki = ls.slice().sort(function (a, b) { return a.b - b.b; }), umum = sesi.filter(function (s) { return !s.tanda; });
    function ambil(j) { for (var i = 0; i < baki.length; i++) if (baki[i].j === j) return baki.splice(i, 1)[0]; }
    function ulang(j) { return ls.concat(pelajaran(t).filter(function (l) { return l.j === j && l.m < f && l.m > 1; })).filter(function (l) { return l.j === j; }).sort(function (a, b) { return a.m - b.m || a.b - b.b; }).pop(); }
    function had(s) { return Math.max(1, Math.floor(s.min / 30)); }
    function letak(s, j) { var l = ambil(j); if (!l) { l = ulang(j); if (l) s.sambung = true; } if (l && s.ls.indexOf(l) < 0) s.ls.push(l); }
    sesi.forEach(function (s) { s.ls = []; s.sambung = false; });
    if (!ls.length) return [];
    if (f === 1) { sesi.forEach(function (s, i) { s.ls = [ls[i % ls.length]]; }); return []; }
    sesi.forEach(function (s) { s.tanda.split("").forEach(function (j) { letak(s, j); }); });
    // waktu Pendidikan Islam biasa: topik dahulu, kemudian Al-Quran dan Jawi yang tiada waktu sendiri
    var boleh = (khusus ? ["U", "J"] : ["U", "Q", "J", "K"]).filter(function (j) { return j === "U" || tanda.indexOf(j) < 0; }), pilih = [];
    (khusus ? ["U", "U"].concat(boleh.slice(1)) : boleh).forEach(function (j) { if (pilih.length < umum.length) { var l = ambil(j); if (l) pilih.push(l); } });
    boleh.forEach(function (j) { var l; while (pilih.length < umum.length && (l = ambil(j))) pilih.push(l); });
    pilih.sort(function (a, b) { return a.b - b.b; });
    umum.forEach(function (s, i) { if (pilih[i]) s.ls = [pilih[i]]; else letak(s, "U"); });
    // waktu 60 minit atau lebih memuatkan lebih daripada satu RPH
    function tambah(ss, js) { js.forEach(function (j) { for (;;) { var s = ss.filter(function (x) { return x.ls.length < had(x); }).sort(function (a, b) { return (had(b) - b.ls.length) - (had(a) - a.ls.length); })[0], l = s && ambil(j); if (!l) return; s.ls.push(l); } }); }
    tambah(sesi.filter(function (s) { return s.tanda === "Q"; }), tanda.indexOf("K") < 0 ? ["Q", "K"] : ["Q"]);
    ["U", "K"].forEach(function (j) { tambah(sesi.filter(function (s) { return s.tanda === j; }), [j]); });
    tambah(umum, boleh);
    // topik yang bersambung kekal ikut turutan RPH
    ["U", "Q", "J", "K"].forEach(function (j) {
      var u = []; sesi.forEach(function (s) { if (!s.sambung) s.ls.forEach(function (l, i) { if (l.j === j) u.push([s, i]); }); });
      var urut = u.map(function (x) { return x[0].ls[x[1]]; }).sort(function (a, b) { return a.m - b.m || a.b - b.b; }); u.forEach(function (x, i) { x[0].ls[x[1]] = urut[i]; });
    });
    sesi.forEach(function (s) { s.ls.sort(function (a, b) { return a.m - b.m || a.b - b.b; }); });
    return baki.filter(function (l) { return l.j !== "K" && (l.j === "U" ? umum.length || tanda.indexOf("U") >= 0 : tanda.indexOf(l.j) >= 0 || (umum.length && boleh.indexOf(l.j) >= 0)); });
  }
  // Prasekolah: dua pelajaran seminggu. Waktu awal minggu dapat A, waktu akhir minggu dapat B, walaupun ada cuti.
  function agihPra(sesi, ls, n) {
    var guna = {}; sesi.forEach(function (s) { s.ls = n < 2 ? ls.slice() : ls.length ? [ls[Math.min(ls.length - 1, Math.floor(s.no * ls.length / n))]] : []; s.sambung = !!s.ls.length && s.ls.every(function (l) { return guna[l.b]; }); s.ls.forEach(function (l) { guna[l.b] = 1; }); });
    return sesi.length ? ls.filter(function (l) { return !guna[l.b]; }) : [];
  }
  function kunci(t, k, masa) { return t + "|" + String(k).trim().toLowerCase() + "|" + String(masa).replace(/\D/g, ""); }
  function semuaRekod() {
    var o = {}; (REKOD || []).forEach(function (r) { var u = {}; try { u = JSON.parse(r.Ubahan || "{}") || {}; } catch (e) {} o[kunci(r.Tarikh, r.Kelas, r.Masa)] = { r: r, u: u }; }); return o;
  }
  function setahun() {
    var ikut = slot(), rek = semuaRekod(), hasil = [], lebih = {}, khusus = Object.keys(ikut).some(function (k) { return ikut[k].some(function (s) { return /[QKJ]/.test(s.tanda); }); });
    Object.keys(ikut).forEach(function (k) {
      var t = ikut[k][0].t;
      MINGGU.forEach(function (x, i) {
        var m = i + 1, sesi = ikut[k].map(function (s, no) {
          var tr = iso(hariKe(m, s.h)), a = rek[kunci(tr, k, s.masa)] || { r: {}, u: {} }, cuti = cutiPada(tr);
          return { m: m, no: no, tarikh: tr, hari: HARI[s.h], kelas: k, t: t, masa: s.masa, min: s.min, mula: s.mula, tanda: s.tanda, cuti: cuti, rekod: a.r, ubah: a.u, jalan: a.u.s ? a.u.s === "ya" : !cuti, ls: [] };
        });
        var jalan = sesi.filter(function (o) { return o.jalan; }), baki = t === "P" ? agihPra(jalan, ADA[m] ? pelajaran(t, ADA[m]) : [], ikut[k].length) : agih(jalan, ADA[m] ? pelajaran(t, ADA[m]) : [], t, ADA[m], ikut[k].map(function (s) { return s.tanda; }).join(""), khusus);
        lebih[k + "|" + m] = baki;
        jalan.forEach(function (o) { o.asal = o.ls; var l = o.ubah.l && pelajaran(t).filter(function (y) { return kod(y) === o.ubah.l || y.asal.m + "-" + y.asal.b === o.ubah.l; }); if (l && l.length) o.ubah = Object.assign({}, o.ubah, { l: kod(l[0]) }); if (l && l.length) { o.ls = l.slice(0, 1); o.sambung = false; }
          // Suntingan lama disimpan dengan rujukan RPH asal; kenali semula jika RPH yang sama
          var f = o.ubah.f; if (f) o.ls.forEach(function (y) { var a = y.asal.m + "-" + y.asal.b; if (f[a] && !f[kod(y)]) { f = Object.assign({}, f); f[kod(y)] = f[a]; o.ubah = Object.assign({}, o.ubah, { f: f }); } }); });
        hasil = hasil.concat(sesi);
      });
    });
    hasil.sort(function (a, b) { return a.tarikh < b.tarikh ? -1 : a.tarikh > b.tarikh ? 1 : a.mula - b.mula; });
    return { sesi: hasil, lebih: lebih };
  }
  function isi(o, l) { return Object.assign({}, ISI[kunciIsi(o.t, l)] || {}, (o.ubah.f || {})[kod(l)] || {}); }

  // ---------- Paparan ----------
  function jawi(s) { return (s.match(/[\u0600-\u06ff\u0750-\u077f]/g) || []).length > (s.match(/[a-z]/gi) || []).length; }
  function baris(s) { // setiap baris satu perenggan; tajuk kecil sebelum ":" ditebalkan
    return String(s || "").split("\n").filter(function (x) { return x.trim(); }).map(function (x) {
      var m = x.match(/^([^:.]{2,24}):\s*(.*)$/), isi = m ? "<b>" + esc(m[1]) + ":</b> " + esc(m[2]) : esc(x);
      return jawi(x) ? '<p dir="rtl" align="right">' + isi + "</p>" : "<p>" + isi + "</p>";
    }).join("");
  }
  function ayatRefleksi(r) {
    if (r.Refleksi) return r.Refleksi;
    if (!r.Hadir || !r.Capai) return "____ / ____ orang murid mencapai objektif pembelajaran.";
    var b = r.Hadir - r.Capai;
    return r.Capai + " / " + r.Hadir + " orang murid mencapai objektif pembelajaran" + (b ? " dan diberi pengayaan atau pengukuhan. " + b + " orang murid belum mencapai objektif dan diberi pemulihan." : ".");
  }
  function lagiHTML(h) {
    return LAGI.map(function (g) {
      var x = g[1].filter(function (f) { return h[f[0]]; });
      return x.length ? "<h5>" + g[0] + "</h5><dl>" + x.map(function (f) { return "<dt>" + f[1] + "</dt><dd>" + baris(h[f[0]]) + "</dd>"; }).join("") + "</dl>" : "";
    }).join("");
  }
  function jadualHTML(o, bahan, r, penuh) { // untuk cetak dan Word
    function b(l, x) { return "<tr><th>" + l + "</th><td>" + x + "</td></tr>"; }
    return '<table class="rph-t" border="1" cellspacing="0" cellpadding="5"><tr><td colspan="2" align="center"><b>RANCANGAN PENGAJARAN HARIAN</b><br>' + esc(P.tetapan("sekolah")) + "</td></tr>" +
      b("Guru", esc(P.tetapan("nama_guru"))) + b("Mata pelajaran", "Pendidikan Islam " + P.namaTahun(o.t)) + b("Minggu / Tarikh", "Minggu " + o.m + ", " + o.hari + " " + esc(P.tarikh(o.tarikh))) + b("Kelas / Masa", esc(o.kelas) + ", " + esc(o.masa)) +
      bahan.map(function (x) {
        return b("Bidang / Tajuk", "<b>" + esc(namaBidang(x.l)) + "</b>" + baris(x.h.tajuk)) + KPM.map(function (f) { return b(f[1], baris(x.h[f[0]])); }).join("") +
          (penuh ? LAGI.map(function (g) { return g[1].map(function (f) { return x.h[f[0]] ? b(f[1], baris(x.h[f[0]])) : ""; }).join(""); }).join("") : "");
      }).join("") + b("Refleksi", baris(ayatRefleksi(r))) + "</table>";
  }
  function penuhkah() { try { return localStorage.getItem(KF) === "penuh"; } catch (e) { return false; } }
  function gabung(ss) {
    return ss.map(function (o, i) { return "<div" + (i ? ' class="muka" style="page-break-before:always"' : "") + ">" + jadualHTML(o, o.ls.map(function (l) { return { l: l, h: isi(o, l) }; }), o.rekod, penuhkah()) + "</div>"; }).join("");
  }
  function word(isi, namaFail, gaya) {
    // Word mewariskan page-break pada <div> kepada setiap perenggan di dalamnya, jadi guna satu pemisah sahaja
    isi = isi.replace(/<div class="([^"]*)muka" style="page-break-before:always">/g, '<p style="margin:0;font-size:1pt"><br clear="all" style="mso-special-character:line-break;page-break-before:always"></p><div>');
    var s = '<html xmlns:o="urn:schemas-microsoft-com:office:office" xmlns:w="urn:schemas-microsoft-com:office:word"><head><meta charset="utf-8"><title>Laman PdP</title><style>@page S{size:21cm 29.7cm;margin:1.5cm}div.S{page:S}body{font-family:Arial,sans-serif;font-size:10pt}p{margin:0 0 3pt}table{border-collapse:collapse;width:100%}td,th{border:1px solid #000;padding:4pt;vertical-align:top;text-align:left;font-size:10pt}th{background:#eee}' + (gaya || "th{width:22%}") + '</style></head><body><div class="S">' + isi + "</div></body></html>";
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob(["\ufeff" + s], { type: "application/msword" })); a.download = namaFail.replace(/[\\/:*?"<>|]/g, "-") + ".doc"; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }
  function pilihFormat() { return '<label class="rph-format">Format <select name="_format"><option value="">Ringkas: 3 elemen KPM</option><option value="penuh"' + (penuhkah() ? " selected" : "") + ">Penuh: semua elemen</option></select></label>"; }
  function ingatFormat(n) { try { localStorage.setItem(KF, n); } catch (e) {} }

  // ---------- Buka satu RPH ----------
  function buka(o) {
    if (o.ls.some(function (l) { return !ISI[kunciIsi(o.t, l)]; })) {
      U.beritahu("Membuka RPH…"); ambilIsi(o.ls.map(function (l) { return { t: o.t, l: l }; })).then(function () { borang(o); }, function (e) { U.beritahu(e.message); }); return;
    }
    borang(o);
  }
  function borang(o) {
    var op = U.op(), r = o.rekod, biasa = o.cuti ? "tidak" : "ya", ls = o.ls, ganti = o.ubah.l || "", teks = {};
    ls.forEach(function (l) { teks[kod(l)] = isi(o, l); });
    U.buka(o.hari + ", " + P.tarikh(o.tarikh), '<p class="rph-info">' + esc([o.kelas, o.masa, "Minggu " + o.m].join(" · ")) + "</p>" + (o.cuti ? "<p>🏖️ <b>" + esc(o.cuti) + "</b>. Tukar status di bawah jika kelas tetap berjalan.</p>" : "") +
      '<div class="rph-isi"></div><section class="rph-kad"><h4>✍️ Refleksi</h4><label class="medan"><span>Status</span><select name="_s"><option value="ya">Kelas berjalan</option><option value="tidak">Tidak berjalan (cuti atau program sekolah)</option></select></label>' +
      '<div class="dua"><label class="medan"><span>Murid hadir</span><input name="_hadir" inputmode="numeric" value="' + esc(r.Hadir || "") + '"></label><label class="medan"><span>Capai objektif</span><input name="_capai" inputmode="numeric" value="' + esc(r.Capai || "") + '"></label></div>' +
      '<p class="kecil rph-ayat" role="status"></p><label class="medan"><span>Tulis sendiri (pilihan)</span><textarea name="_ref" rows="2" placeholder="Biarkan kosong untuk guna ayat di atas">' + esc(r.Refleksi || "") + "</textarea></label></section>" +
      '<details class="rph-ubah"><summary>✏️ Ubah atau tukar RPH ini</summary><label class="medan"><span>Guna RPH lain</span><select name="_l"><option value="">Ikut susunan asal</option>' + pelajaran(o.t).map(function (l) {
        return '<option value="' + kod(l) + '">Minggu ' + l.m + " · " + esc(namaBidang(l) + " · " + l.tajuk.replace(/\n/g, " ")) + "</option>";
      }).join("") + '</select><small>Contohnya jika kelas tertinggal atau tajuk perlu diulang.</small></label><div class="rph-medan"></div></details>' +
      '<div class="rph-alat">' + pilihFormat() + "</div>",
      "Simpan", function (f) {
        var h = f.elements, a = h._hadir.value.trim(), c = h._capai.value.trim(), u = {}, beza = {};
        if ([a, c].some(function (n) { return n && !/^\d{1,3}$/.test(n); })) throw new Error("Bilangan murid mesti nombor.");
        if (c && !a) throw new Error("Isi bilangan murid hadir juga.");
        if (c && +c > +a) throw new Error("Bilangan capai objektif melebihi murid hadir.");
        ls.forEach(function (l) {
          var A = ISI[kunciIsi(o.t, l)] || {}, x = {}; SEMUA.forEach(function (m) { var n = (teks[kod(l)][m[0]] || "").trim(); if (n !== (A[m[0]] || "").trim()) x[m[0]] = n; });
          if (Object.keys(x).length) beza[kod(l)] = x;
        });
        if (Object.keys(beza).length) u.f = beza; if (ganti) u.l = ganti; if (h._s.value !== biasa) u.s = h._s.value;
        return U.hantar({ aksi: "rph", op: op, rekod: { Tarikh: o.tarikh, Kelas: o.kelas, Masa: o.masa, Hadir: a, Capai: c, Refleksi: h._ref.value, Ubahan: Object.keys(u).length ? JSON.stringify(u) : "" } })
          .then(function (x) { U.selesai(x, false, "RPH disimpan"); });
      });
    var f = document.querySelector("dialog.borang form"), E = f.elements, ruang = f.querySelector(".rph-isi"), medan = f.querySelector(".rph-medan"), alat = f.querySelector(".rph-alat");
    E._s.value = o.jalan ? "ya" : "tidak"; E._l.value = ganti;
    function lukis() {
      var buka = [].map.call(ruang.querySelectorAll("details"), function (d) { return d.open; });
      ruang.innerHTML = ls.map(function (l) {
        var h = teks[kod(l)];
        return '<div class="rph-tajuk"><i class="tanda">' + esc(namaBidang(l)) + "</i>" + baris(h.tajuk) + "</div>" + KPM.map(function (x) { return '<section class="rph-kad"><h4>' + x[2] + " " + x[1] + "</h4>" + baris(h[x[0]]) + "</section>"; }).join("") +
          '<details class="rph-lagi"><summary>Lihat lagi</summary>' + lagiHTML(h) + "</details>";
      }).join("") || '<p class="kecil">Tiada RPH untuk masa ini. Pilih satu di bahagian "Ubah atau tukar RPH ini".</p>';
      [].forEach.call(ruang.querySelectorAll("details"), function (d, i) { d.open = !!buka[i]; });
    }
    function lukisMedan() {
      medan.innerHTML = ls.map(function (l) { return "<h4>" + esc(namaBidang(l)) + "</h4>" + SEMUA.map(function (m) {
        var n = teks[kod(l)][m[0]] || ""; return '<label class="medan"><span>' + m[1] + '</span><textarea data-l="' + kod(l) + '" data-m="' + m[0] + '" dir="auto" rows="' + Math.min(9, Math.max(2, n.split("\n").length + 1)) + '">' + esc(n) + "</textarea></label>";
      }).join(""); }).join("");
    }
    function kini() { return { Hadir: E._hadir.value.trim(), Capai: E._capai.value.trim(), Refleksi: E._ref.value.trim() }; }
    function ayat() { var k = kini(); k.Refleksi = ""; f.querySelector(".rph-ayat").textContent = ayatRefleksi(k); }
    function html() { return jadualHTML(o, ls.map(function (l) { return { l: l, h: teks[kod(l)] }; }), kini(), E._format.value === "penuh"); }
    lukis(); lukisMedan(); ayat();
    f.addEventListener("input", function (ev) { var x = ev.target; if (x.dataset.l) { teks[x.dataset.l][x.dataset.m] = x.value; lukis(); } ayat(); });
    E._format.onchange = function () { ingatFormat(E._format.value); };
    E._l.onchange = function () {
      var kd = E._l.value, baru = kd ? pelajaran(o.t).filter(function (l) { return kod(l) === kd; }) : (o.asal || []);
      E._l.disabled = true;
      ambilIsi(baru.map(function (l) { return { t: o.t, l: l }; })).then(function () {
        ganti = kd; ls = baru; ls.forEach(function (l) { if (!teks[kod(l)]) teks[kod(l)] = isi(o, l); }); lukis(); lukisMedan(); ruang.scrollIntoView({ block: "nearest" });
      }, function (e) { E._l.value = ganti; U.beritahu(e.message); }).then(function () { E._l.disabled = false; });
    };
    alat.appendChild(U.butang("🖨️ Cetak", "Cetak RPH ini", "btn-guru kecil", function () { P.cetak(html()); }));
    alat.appendChild(U.butang("📄 Word", "Muat turun RPH ini dalam Word", "btn-guru kecil", function () { word(html(), "RPH " + o.kelas + " " + o.tarikh); }));
  }

  // ---------- Masukkan RPH dari Drive ----------
  function import_() {
    var op = U.op();
    U.buka("Masukkan RPH dari Drive", "<p>RPH Pendidikan Islam 2027 Tahun 4, 5 dan 6 akan disalin daripada fail Word dalam Drive ke fail sulit anda. Kerja ini sekali sahaja dan mengambil beberapa minit. Refleksi dan ubahan anda tidak disentuh.</p>", "Masukkan", function (f, lapor) {
      return ["4", "5", "6"].reduce(function (p, t) {
        return p.then(function (r) { lapor("Tahun " + t + "…"); return U.hantar({ aksi: "import", tahun: t, op: op + t }, 330000); });
      }, Promise.resolve()).then(function (r) { ISI = {}; MENTAH = {}; U.selesai(r, false, "RPH setahun sudah dimasukkan"); });
    });
  }

  // ---------- Papan di tab RPH ----------
  var hariBuka = {}, bukaLagi = false;
  function papar(selepas) {
    if (!REKOD) return;
    if (minggu < 1) minggu = mingguIni();
    var A = setahun(), semua = A.sesi, ks = semua.map(function (o) { return o.kelas; }).filter(function (k, i, a) { return a.indexOf(k) === i; }).sort();
    if (ks.indexOf(kelas) < 0) kelas = "";
    var pilihK = semua.filter(function (o) { return !kelas || o.kelas === kelas; }), ini = pilihK.filter(function (o) { return o.m === minggu; }), hariTr = iso(new Date()), utama = ini.some(function (o) { return o.tarikh === hariTr; }) ? hariTr : (ini[0] || {}).tarikh, el = document.createElement("section"), nm = kelas || "semua kelas", hari = "";
    var lebih = ks.filter(function (k) { return (!kelas || k === kelas) && A.lebih[k + "|" + minggu].length; }).map(function (k) { return "<b>" + esc(k) + "</b>: " + A.lebih[k + "|" + minggu].map(function (l) { return esc(namaBidang(l)); }).join(", "); });
    el.className = "rph-auto";
    el.innerHTML = (!INDEKS.length ? '<div class="empty">RPH setahun belum dimasukkan.<div class="rph-mula"></div></div>' :
      !ks.length ? '<div class="empty">Isi tab <b>Jadual</b> dan <b>Kelas</b> dahulu. RPH setahun akan tersusun sendiri mengikut jadual anda.</div>' :
      '<div class="chips">' + [""].concat(ks).map(function (k) { return '<button class="chip' + (k === kelas ? " on" : "") + '" data-k="' + esc(k) + '">' + esc(k || "Semua kelas") + "</button>"; }).join("") + "</div>" +
      '<div class="rph-nav"><button data-m="-1" aria-label="Minggu sebelum"' + (minggu < 2 ? " disabled" : "") + '>‹</button><select aria-label="Pilih minggu">' + MINGGU.map(function (x, i) {
        return '<option value="' + (i + 1) + '"' + (i + 1 === minggu ? " selected" : "") + ">Minggu " + (i + 1) + " · " + esc(P.tarikh(iso(hariKe(i + 1, 0)))) + "</option>";
      }).join("") + '</select><button data-m="1" aria-label="Minggu seterusnya"' + (minggu >= MINGGU.length ? " disabled" : "") + ">›</button></div>" +
      ini.map(function (o, i) { // setiap hari satu lipatan; hari ini (atau hari pertama) sahaja yang terbuka
        var n = ini.filter(function (x) { return x.tarikh === o.tarikh; }).length, buka = o.tarikh in hariBuka ? hariBuka[o.tarikh] : !!kelas || o.tarikh === utama;
        var kepala = o.tarikh !== hari ? (i ? "</div></details>" : "") + '<details class="cls" data-hari="' + o.tarikh + '"' + (buka ? " open" : "") + "><summary><span>" + o.hari + ", " + esc(P.tarikh(o.tarikh)) + '</span><span class="n">' + n + ' kelas</span></summary><div class="list">' : ""; hari = o.tarikh;
        return kepala + '<button class="item rph' + (o.jalan ? "" : " cuti") + '" data-i="' + semua.indexOf(o) + '"><span class="ic">' + (o.jalan ? "📝" : "🏖️") + '</span><span class="tx"><small>' + esc([o.masa, o.kelas].join(" · ")) + "</small>" +
          (!o.jalan ? "<b>" + esc(o.cuti || "Kelas tidak berjalan") + "</b>" : o.ls.map(function (l) { var u = (o.ubah.f || {})[kod(l)] || {}; return '<b dir="auto">' + esc(u.tajuk || l.tajuk) + '</b><i class="tanda">' + esc(namaBidang(l)) + "</i>"; }).join("") || "<b>Pilih RPH</b>") +
          (o.jalan && o.sambung ? '<i class="tanda">Sambungan</i>' : "") + (o.jalan && siap(o) ? '<i class="tanda ok">Refleksi siap</i>' : "") + (o.jalan && (o.ubah.f || o.ubah.l) ? '<i class="tanda">Diubah</i>' : "") + "</span></button>" + window.MOD.baris(o, semua.indexOf(o));
      }).join("") + (ini.length ? "</div></details>" : "") + (lebih.length ? '<p class="kecil">ℹ️ Tidak muat dalam jadual minggu ini: ' + lebih.join("; ") + ".</p>" : "") + '<div class="pbd-alat"></div><section class="mod-ruang"></section><details class="cls rph-tetap"' + (bukaLagi ? " open" : "") + '><summary>⚙️ <span>Format dan RPH setahun</span></summary><div class="mod-dalam">' + pilihFormat() + '<p class="kecil">Tahun 4 hingga 6: susunan minggu ikut RPT Rozayus, isi daripada RPH 2027 Cikgu2Cikgu dalam Drive anda. Prasekolah: susunan dan isi disediakan laman ini berdasarkan Kurikulum Prasekolah 2026 KPM. Semak dan ubah suai sebelum digunakan.</p></div></details>');
    selepas.insertAdjacentElement("beforebegin", el);
    if (el.querySelector(".mod-ruang")) window.MOD.papar(el.querySelector(".mod-ruang"), { m: minggu, f: ADA[minggu] || 0, sesi: ini.filter(function (o) { return o.jalan && o.ls.length && o.ls[0].m === ADA[minggu]; }), pelajaran: pelajaran });
    if (!INDEKS.length) { el.querySelector(".rph-mula").appendChild(U.butang("⬇️ Masukkan RPH dari Drive", "Masukkan RPH dari Drive", "btn-guru", import_)); return; }
    if (!ks.length) return;
    var alat = el.querySelector(".pbd-alat"), sedia = function (ss, fn) {
      ss = ss.filter(function (o) { return o.jalan && o.ls.length; }); if (!ss.length) { U.beritahu("Tiada kelas berjalan pada minggu ini."); return; }
      U.beritahu("Menyediakan " + ss.length + " RPH…");
      ambilIsi(ss.reduce(function (a, o) { return a.concat(o.ls.map(function (l) { return { t: o.t, l: l }; })); }, [])).then(function () { fn(gabung(ss)); }).catch(function (e) { U.beritahu(e.message); });
    };
    var lagi = el.querySelector(".rph-tetap"); lagi.ontoggle = function () { bukaLagi = lagi.open; };
    lagi.querySelector("select").onchange = function (ev) { ingatFormat(ev.target.value); };
    alat.appendChild(U.butang("🖨️ Cetak minggu ini", "Cetak minggu ini", "btn-guru kecil", function () { sedia(ini, P.cetak); }));
    alat.appendChild(U.butang("📄 Word minggu ini", "Muat turun Word minggu ini", "btn-guru kecil", function () { sedia(ini, function (h) { muatTurun(window.DOCX(h), "RPH " + nm + " minggu " + minggu + ".docx"); }); }));
    lagi.querySelector(".mod-dalam").appendChild(U.butang("📚 Word setahun", "Muat turun Word setahun", "btn-guru kecil", function () { sedia(pilihK, function (h) { muatTurun(window.DOCX(h), "RPH " + nm + " " + SESI + ".docx"); }); }));
    var hb = U.butang("📤 Hantar RPH minggu ini", "Simpan RPH minggu ini ke Drive untuk Google Classroom", "btn-guru", function () { hantarRPH(semua.filter(function (o) { return o.m === minggu; }), minggu, sedia); });
    alat.insertBefore(hb, alat.firstChild);
    el.querySelector(".rph-nav select").onchange = function (ev) { minggu = +ev.target.value; P.papar(); };
    el.onclick = function (ev) {
      var sm = ev.target.closest("[data-hari] > summary"); if (sm) { hariBuka[sm.parentNode.dataset.hari] = !sm.parentNode.open; return; }
      var b = ev.target.closest("button"); if (!b || window.MOD.klik(b, semua, pelajaran)) return;
      if (b.dataset.k !== undefined) { kelas = b.dataset.k; P.papar(); } else if (b.dataset.m) { minggu += +b.dataset.m; P.papar(); } else if (b.dataset.i) buka(semua[b.dataset.i]);
    };
  }

  // ---------- Hantar ke Google Classroom ----------
  // RPH semua kelas minggu itu disimpan ke folder peribadi dalam Drive guru; guru melampirkannya sendiri dalam Classroom.
  function hantarRPH(ss, m, sedia) {
    sedia(ss, function (h) {
      var a = P.tarikh(iso(hariKe(m, 0))), z = P.tarikh(iso(hariKe(m, 4))), nama = ("RPH Minggu " + m + " (" + a + " - " + z + ") " + P.tetapan("nama_guru")).replace(/[\\/:*?"<>|]/g, "-").trim() + ".pdf", fail;
      window.RPHPDF(h, function (i, n) { U.beritahu("Menyediakan PDF, halaman " + i + "/" + n + "…"); }).then(function (f) { fail = f; U.beritahu("Menyimpan ke Drive…"); return baca64(f); }).then(function (b) { return U.hantar({ aksi: "failrph", nama: nama, isi: b }); }).then(function (r) { siapHantar(r.fail); }, function (e) {
        if (!/Arahan tidak dikenali/.test(e.message)) { U.beritahu(e.message); return; }
        // skrip Google belum dikemas kini: muat turun fail, guru memuat naik sendiri
        muatTurun(fail, nama); siapHantar(null, nama);
      });
    });
  }
  function muatTurun(fail, nama) { var x = document.createElement("a"); x.href = URL.createObjectURL(fail); x.download = nama.replace(/[\\/:*?"<>|]/g, "-"); x.click(); setTimeout(function () { URL.revokeObjectURL(x.href); }, 5000); }
  function baca64(b) { return new Promise(function (ok, gagal) { var f = new FileReader(); f.onload = function () { ok(f.result.split(",")[1]); }; f.onerror = function () { gagal(new Error("Fail tidak dapat dibaca.")); }; f.readAsDataURL(b); }); }
  function siapHantar(f, nama) {
    U.buka(f ? "✅ RPH disimpan dalam Drive" : "✅ RPH dimuat turun", '<p><b>' + esc(f ? f.nama : nama) + "</b></p><ol><li>Buka Google Classroom dan tugasan RPH minggu ini.</li><li>" +
      (f ? "Tekan <b>Tambah</b>, kemudian <b>Google Drive</b>.</li><li>Pilih fail di atas dalam folder <b>" + esc(f.namaFolder) + "</b>." : "Tekan <b>Tambah</b>, kemudian <b>Fail</b>.</li><li>Pilih fail di atas daripada <b>Muat turun</b>.") +
      "</li><li>Tekan <b>Hantar</b>.</li></ol>" + (f ? '<p><a href="' + esc(f.pautan) + '" target="_blank" rel="noopener">👁️ Semak fail dahulu</a></p>' : ""), "Buka Google Classroom", function () { window.open("https://classroom.google.com/", "_blank", "noopener"); });
  }

  // ---------- Hari Ini: di atas Laman Utama ----------
  function siap(o) { return !!(o.rekod.Refleksi || o.rekod.Capai); }
  function hariIni(tunjuk) {
    var utama = document.querySelector("main"), hero = utama.querySelector("#panel"), lama = utama.querySelector(".hari-ini"), sebelum = hero.getBoundingClientRect().top;
    if (lama) lama.remove();
    if (tunjuk && REKOD) utama.insertBefore(binaHariIni(), utama.querySelector("#panel"));
    // kandungan yang sedang dibaca tidak melompat apabila bahagian ini keluar atau hilang
    var beza = hero.getBoundingClientRect().top - sebelum; if (beza && sebelum < 0) window.scrollBy({ top: beza, behavior: "instant" });
  }
  // ---------- Perlu dibetulkan: percanggahan data, setiap satu dengan butang pembetulan ----------
  var KS = "lamanPdP.semakanAbai";
  function abai() { try { return JSON.parse(localStorage.getItem(KS)) || []; } catch (e) { return []; } }
  function masaBetul(s) { // "10.10 - 1040" -> "10:10 - 10:40"
    var m = String(s).match(/^\D*(\d{1,2})[.:]?(\d{2})\s*(?:-|–|hingga)\s*(\d{1,2})[.:]?(\d{2})\D*$/); return m && +m[1] < 24 && +m[3] < 24 && +m[2] < 60 && +m[4] < 60 ? +m[1] + ":" + m[2] + " - " + +m[3] + ":" + m[4] : "";
  }
  function barisContoh() { // baris yang sama tepat dengan data contoh asal dan tidak pernah digunakan
    var C = window.DATA_CONTOH || {}, D = P.data(), o = [];
    function sama(tab, r) { return (C[tab] || []).some(function (c) { return ["Kelas", "Tajuk", "Hari", "Masa", "Tahun"].every(function (n) { return String(c[n] || "").trim() === v(r, n).trim(); }); }); }
    ["RPH", "HasilKerja", "Pentaksiran", "Jadual"].forEach(function (tab) { (D[tab] || []).forEach(function (r) { if (r._r && sama(tab, r) && !v(r, "Pautan") && !v(r, "Gambar")) o.push({ tab: tab, r: r }); }); });
    (D.Kelas || []).forEach(function (r) {
      var k = v(r, "Kelas"); function guna(tab) { return (D[tab] || []).some(function (x) { return P.kelasBaris(x).indexOf(k) >= 0 && !o.some(function (y) { return y.r === x; }); }); }
      if (!r._r || !sama("Kelas", r) || ["Jadual", "RPH", "HasilKerja", "Pentaksiran"].some(guna)) return;
      if ((D.Murid || []).some(function (m) { return v(m, "Kelas") === k && !(C.Murid || []).some(function (c) { return c["Nama Murid"] === v(m, "Nama Murid"); }); })) return;
      o.push({ tab: "Kelas", r: r });
    });
    return o;
  }
  function buangContoh(rs, notis, tajuk) {
    var nama = { Kelas: "Kelas", RPH: "RPH umum", HasilKerja: "Hasil Kerja", Pentaksiran: "Pentaksiran", Jadual: "Jadual" }, op = U.op();
    U.buka(tajuk || "Buang data contoh?", "<p>" + (tajuk ? "Kelas ini" : "Baris contoh asal ini") + " akan dibuang daripada laman dan Google Sheet. Data anda sendiri tidak disentuh.</p><ul>" + rs.map(function (x) { return "<li><b>" + nama[x.tab] + ":</b> " + esc([v(x.r, "Tajuk"), v(x.r, "Hari"), v(x.r, "Masa"), v(x.r, "Kelas")].filter(Boolean).join(" · ")) + "</li>"; }).join("") + (notis ? "<li><b>Amaran kuning:</b> " + esc(notis) + "</li>" : "") + "</ul>", tajuk ? "Buang kelas" : "Buang contoh", function (f, lapor) {
      // dari baris paling bawah supaya nombor baris lain tidak berganjak; Kelas selepas yang lain
      var urut = rs.slice().sort(function (a, b) { return (a.tab === "Kelas") - (b.tab === "Kelas") || (a.tab < b.tab ? -1 : a.tab > b.tab ? 1 : b.r._r - a.r._r); }), akhir = null;
      return urut.reduce(function (p, x, i) { return p.then(function () { lapor("Membuang " + (i + 1) + "/" + urut.length + "…"); return U.hantar({ aksi: "padam", op: op + i, tab: x.tab, r: x.r._r, asal: x.r }).then(function (r) { akhir = gabungHasil(akhir, r); }); }); }, Promise.resolve())
        .then(function () { return notis ? U.hantar({ aksi: "tetapan", op: op + "n", data: { notis: "" } }).then(function (r) { akhir = gabungHasil(akhir, r); }) : null; })
        .then(function () { U.selesai(akhir, true, tajuk ? "Kelas lama sudah dibuang" : "Data contoh sudah dibuang"); }, function (e) { if (akhir) U.selesai(akhir, true, "Sebahagian sudah dibuang"); throw e; });
    }, true);
  }
  function gabungHasil(a, b) { return Object.assign({}, a, b, { data: Object.assign({}, a && a.data, b.data) }); }
  function semakan() {
    var D = P.data(), J = D.Jadual || [], o = [], ab = abai();
    function terus(q, teks) { return function () { U.beritahu("Menyimpan…"); U.hantar(Object.assign({ op: U.op() }, q)).then(function (r) { U.selesai(r, true, teks); }, function (e) { U.beritahu(e.message); }); }; }
    takKenal().forEach(function (r) {
      var m = masaBetul(v(r, "Subjek")), asal = v(r, "Hari") + ", " + v(r, "Masa") + ", " + v(r, "Kelas"), baru = { Hari: v(r, "Hari"), Masa: m || v(r, "Masa"), Kelas: v(r, "Kelas"), Subjek: "Pendidikan Islam", Catatan: v(r, "Catatan") };
      o.push({ id: "", t: "<b>Jadual " + esc(asal) + ":</b> subjek atau masa tidak sah (\"" + esc(v(r, "Subjek")) + "\"), jadi kelas ini tidak dapat RPH, Ajar atau Latihan.", b: (m ? [["✅ Jadikan " + m + ", Pendidikan Islam", terus({ aksi: "ubah", tab: "Jadual", r: r._r, asal: r, data: baru }, "Jadual dibetulkan")]] : []).concat([["✏️ Betulkan sendiri", function () { U.borang("Jadual", r); }]]) });
    });
    if (!J.some(function (r) { return P.kelasBaris(r).some(function (k) { return tahunKelas(k) === "P"; }); })) o.push({ id: "jadual2027", t: "<b>Jadual 2027 anda sudah sedia:</b> 30 waktu seminggu, termasuk Prasekolah Ibnu Sina. Semak dan simpan untuk menggantikan jadual lama.", b: [["✅ Semak dan pasang", window.JADUAL.pasang2027], ["Tidak perlu", null]] });
    else {
      if (P.tetapan("mata_pelajaran") === "Pendidikan Islam Tahun 4, 5 & 6") o.push({ id: "mp-pra", t: "<b>Profil masih menyebut Tahun 4, 5 & 6.</b> Jadual anda sekarang Prasekolah, Tahun 5 dan Tahun 6.", b: [["✅ Kemas kini profil", terus({ aksi: "tetapan", data: { mata_pelajaran: "Pendidikan Islam Prasekolah, Tahun 5 & 6" } }, "Profil dikemas kini")], ["Kekalkan", null]] });
      var sisa = (D.Kelas || []).filter(function (r) { var k = v(r, "Kelas"); return r._r && k && !["Jadual", "RPH", "HasilKerja", "Pentaksiran"].some(function (tab) { return (D[tab] || []).some(function (x) { return P.kelasBaris(x).indexOf(k) >= 0; }); }) && !(D.Murid || []).some(function (m) { return v(m, "Kelas") === k; }); });
      if (sisa.length) o.push({ id: "sisa:" + sisa.map(function (r) { return v(r, "Kelas"); }).join(), t: "<b>Kelas yang tiada dalam jadual:</b> " + esc(sisa.map(function (r) { return v(r, "Kelas"); }).join(", ")) + ". Tiada murid atau rekod di dalamnya.", b: [["🧹 Lihat dan buang", function () { buangContoh(sisa.map(function (r) { return { tab: "Kelas", r: r }; }), "", "Buang kelas lama?"); }], ["Kekalkan", null]] });
    }
    if (J.length) {
      var tiada = HARI.slice(0, 5).filter(function (h) { return !J.some(function (r) { return v(r, "Hari").trim() === h; }); }), jw = !J.some(function (r) { return /jawi/i.test(v(r, "Subjek") + v(r, "Catatan")); }), id = "jadual:" + (jw ? "jawi," : "") + tiada.join();
      if (jw || tiada.length) o.push({ id: id, t: "<b>Jadual mungkin belum lengkap:</b> " + [jw ? "tiada waktu Jawi" : "", tiada.length ? "tiada kelas pada " + tiada.join(" dan ") : ""].filter(Boolean).join(", dan ") + ".", b: [["📷 Baca semula gambar", window.JADUAL.mula], ["＋ Tambah waktu" + (jw ? " Jawi" : ""), function () { U.borang("Jadual", null, { Subjek: jw ? "Jawi" : "Pendidikan Islam", Hari: tiada[0] || "" }); }], ["Memang tiada", null]] });
    }
    var s = P.tetapan("sesi"); if (s !== SESI) o.push({ id: "sesi:" + s, t: "<b>Sesi pada Profil ialah " + esc(s || "kosong") + "</b>, tetapi RPH, RPT dan kalendar ialah " + SESI + ". Rekod PBD akan masuk ke sesi yang salah.", b: [["✅ Tukar ke " + SESI, terus({ aksi: "tetapan", data: { sesi: SESI } }, "Sesi ditukar ke " + SESI)], ["Nanti", null]] });
    var c = barisContoh(), n = /contoh/i.test(P.tetapan("notis")) ? P.tetapan("notis") : ""; if (c.length) o.push({ id: "", t: "<b>" + c.length + " baris contoh</b> masih dilihat umum (contohnya " + esc(v(c[0].r, "Tajuk") || v(c[0].r, "Kelas")) + ").", b: [["🧹 Lihat dan buang", function () { buangContoh(c, n); }]] });
    else if (n) o.push({ id: "notis", t: "<b>Amaran kuning</b> \"" + esc(n) + "\" masih dilihat umum di setiap tab.", b: [["🧹 Buang amaran", terus({ aksi: "tetapan", data: { notis: "" } }, "Amaran dibuang")], ["Kekalkan", null]] });
    return o.filter(function (x) { return !x.id || ab.indexOf(x.id) < 0; });
  }
  function papanSemakan(el) {
    var a = semakan(); if (!a.length) return;
    var s = document.createElement("section"); s.className = "semakan"; s.innerHTML = '<div class="group-title">🔧 Perlu dibetulkan</div>';
    a.slice(0, 1).forEach(function (x) {
      var k = document.createElement("div"); k.className = "mod-kad"; k.innerHTML = "<p>" + x.t + '</p><div class="mod-baris"></div>';
      x.b.forEach(function (b) { var t = document.createElement("button"); t.type = "button"; t.textContent = b[0]; t.onclick = function (ev) { ev.stopPropagation(); if (b[1]) b[1](); else { try { localStorage.setItem(KS, JSON.stringify(abai().concat(x.id))); } catch (e) {} hariIni(true); } }; k.querySelector(".mod-baris").appendChild(t); });
      s.appendChild(k);
    });
    if (a.length > 1) s.insertAdjacentHTML("beforeend", '<p class="kecil">' + (a.length - 1) + " lagi akan keluar selepas ini.</p>"); // satu demi satu
    el.querySelector(".hi-kepala").insertAdjacentElement("afterend", s);
  }
  function binaHariIni() {
    var kini = new Date(), tr = iso(kini), jam = kini.getHours() * 60 + kini.getMinutes(), semua = setahun().sesi, el = document.createElement("section");
    function tamat(o) { return o.tarikh < tr || (o.tarikh === tr && o.mula + o.min <= jam); }
    var ini = semua.filter(function (o) { return o.tarikh === tr; }), jalan = ini.filter(function (o) { return o.jalan; }), akan = semua.filter(function (o) { return o.jalan && o.tarikh > tr; });
    var habis = jalan.every(tamat), esok = habis && akan.length ? akan.filter(function (o) { return o.tarikh === akan[0].tarikh; }) : [];
    var had = new Date(kini); had.setDate(had.getDate() - 14); had = iso(had);
    var belum = semua.filter(function (o) { return o.jalan && o.ls.length && o.tarikh >= had && tamat(o) && !siap(o); }).reverse();
    var depan = jalan.filter(function (o) { return !tamat(o) && o.mula > jam; })[0];
    function kad(o, tarikh) {
      var t = o.tarikh !== tr ? "" : tamat(o) ? "" : o.mula <= jam ? "Sekarang" : o === depan ? "Seterusnya" : "";
      return '<button class="item rph' + (t === "Sekarang" ? " kini" : "") + '" data-i="' + semua.indexOf(o) + '"><span class="ic">' + (siap(o) ? "✅" : "📝") + '</span><span class="tx"><small>' + esc((tarikh ? [o.hari + ", " + P.tarikh(o.tarikh)] : []).concat(o.masa, o.kelas).join(" · ")) + "</small>" +
        (o.ls.map(function (l) { var u = (o.ubah.f || {})[kod(l)] || {}; return '<b dir="auto">' + esc(u.tajuk || l.tajuk) + '</b><i class="tanda">' + esc(namaBidang(l)) + "</i>"; }).join("") || "<b>Pilih RPH</b>") +
        (o.sambung ? '<i class="tanda">Sambungan</i>' : "") + (t ? '<i class="tanda ok">' + t + "</i>" : "") + (siap(o) ? '<i class="tanda ok">Refleksi siap</i>' : "") + "</span></button>" + (tarikh ? "" : window.MOD.baris(o, semua.indexOf(o)));
    }
    function senarai(a, tarikh) { return '<div class="list">' + a.map(function (o) { return kad(o, tarikh); }).join("") + "</div>"; }
    var lain = (P.data().Jadual || []).filter(function (r) { return LAIN.test(v(r, "Subjek")) && HARI.indexOf(v(r, "Hari").trim()) === (kini.getDay() + 6) % 7 && tr.slice(0, 4) === SESI && !cutiPada(tr) && MINGGU.some(function (x, i) { return [0, 1, 2, 3, 4].some(function (h) { return iso(hariKe(i + 1, h)) === tr; }); }); });
    var cuti = ini.filter(function (o) { return !o.jalan; })[0], tiada = cuti ? "🏖️ " + (cuti.cuti || "Kelas tidak berjalan hari ini") + "." : "Tiada kelas Pendidikan Islam hari ini.";
    el.className = "hari-ini glass rph-auto"; el.setAttribute("aria-label", "Hari Ini");
    el.innerHTML = '<div class="hi-kepala"><div><h2>Hari Ini</h2><p>' + esc(kini.toLocaleDateString("ms-MY", { weekday: "long", day: "numeric", month: "long", year: "numeric" })) + "</p></div></div>" +
      (!semua.length ? '<div class="empty">Isi tab <b>Jadual</b> dan <b>Kelas</b> dahulu. Kelas setiap hari akan keluar di sini.</div>' :
        (jalan.length ? senarai(jalan) : '<p class="hi-tiada">' + esc(tiada) + "</p>") + (lain.length ? '<p class="kecil">🏫 Juga hari ini: ' + lain.map(function (r) { return esc(v(r, "Masa") + " " + v(r, "Subjek") + " (" + v(r, "Kelas") + ")"); }).join("; ") + "</p>" : "") +
        (esok.length ? '<div class="group-title">Kelas seterusnya: ' + esc(esok[0].hari + ", " + P.tarikh(esok[0].tarikh)) + "</div>" + senarai(esok) : "") +
        (belum.length ? '<details class="hi-belum"' + (bukaBelum ? " open" : "") + "><summary>✍️ <b>" + belum.length + " refleksi belum diisi</b> <small>dalam 14 hari lepas</small></summary>" + senarai(belum, true) + "</details>" : "")) + '<div class="hi-alat"></div>';
    var alat = el.querySelector(".hi-alat"), mulaan = jalan.filter(function (o) { return o.mula <= jam; }), kelasKini = mulaan[mulaan.length - 1] || jalan[0]; // kelas sekarang atau yang baru selesai
    function pergi(tab) { location.hash = tab; setTimeout(function () { P.keKandungan(true); }, 100); }
    if (semua.length) alat.appendChild(U.butang("📖 RPH minggu ini", "Buka RPH minggu ini", "btn-guru kecil", function () { minggu = mingguIni(); kelas = ""; pergi("rph"); }));
    alat.appendChild(U.butang("📊 Rekod TP", "Rekod tahap penguasaan murid", "btn-guru kecil", function () { window.PBD.pilihKelas(kelasKini && kelasKini.kelas); pergi("pentaksiran"); }));
    el.onclick = function (ev) { var b = ev.target.closest("button"); if (!b || window.MOD.klik(b, semua, pelajaran)) return; if (b.dataset.i) buka(semua[b.dataset.i]); };
    var dt = el.querySelector(".hi-belum"); if (dt) dt.addEventListener("toggle", function () { bukaBelum = dt.open; });
    papanSemakan(el);
    return el;
  }

  P.word = word;
  window.RPH = {
    set: function (r, x) {
      if (!r && !x) { REKOD = null; INDEKS = []; ISI = {}; MENTAH = {}; return; } // log keluar: buang semua daripada ingatan
      if (r) REKOD = r;
      if (x) INDEKS = susun(x.map(function (a) { return { t: a[0], m: +a[1], b: +a[2], j: a[3], bidang: a[4], tajuk: selawat(a[5]) }; })); if (INDEKS.length) INDEKS = INDEKS.concat(window.PRA.senarai());
    },
    sambung: function (u) { U = u; }, papar: papar, setahun: setahun, hariIni: hariIni, takwim: takwim, pelajaran: pelajaran, petunjuk: petunjuk
  };
})();
