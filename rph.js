/* =====================================================================
   Laman PdP: RPH setahun (Mod Guru sahaja).
   Isi RPH datang daripada fail Word dalam Google Drive guru, disalin oleh skrip
   ke fail sulit (bukan ke laman ini). Fail ini hanya menyusunnya mengikut Jadual,
   kalendar 2027 Kumpulan B dan cuti Selangor.
   ===================================================================== */
(function () {
  "use strict";
  var P = window.PDP, esc = P.esc, v = P.v, U = null, REKOD = null, INDEKS = [], ISI = {}, minggu = -1, kelas = "", bukaBelum = false;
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
  // Fail RPH tidak mengira minggu yang cuti sepenuhnya
  var KE_FAIL = {}; (function () { var n = 0; MINGGU.forEach(function (x, i) { if ([0, 1, 2, 3, 4].some(function (h) { return !cutiPada(iso(hariKe(i + 1, h))); })) KE_FAIL[i + 1] = ++n; }); })();
  function mingguIni() { var h = iso(new Date()); for (var i = 1; i <= MINGGU.length; i++) if (iso(hariKe(i, 6)) >= h) return i; return MINGGU.length; }

  // ---------- Bahan RPH ----------
  function kod(l) { return l.m + "-" + l.b; }
  function kunciIsi(t, l) { return t + "-" + kod(l); }
  function pelajaran(t, m) { return INDEKS.filter(function (l) { return l.t === t && (!m || l.m === m); }); }
  function namaBidang(l) {
    return NAMA[l.j] || (/عقيد/.test(l.bidang) ? "Akidah" : /عباد/.test(l.bidang) ? "Ibadah" : /سير/.test(l.bidang) ? "Sirah" : /ادب|أدب/.test(l.bidang) ? "Adab" : /حديث/.test(l.bidang) ? "Hadis" : "Pendidikan Islam");
  }
  function tapisStandard(s, l) { // fail asal menyenaraikan standard seluruh minggu pada setiap RPH
    var a = String(s || "").split("\n"), b = a.filter(function (x) { return l.j === "K" ? !/^\s*\d/.test(x) && x.indexOf(l.tajuk) >= 0 : (l.j === "Q" ? /^\s*1\./ : l.j === "J" ? /^\s*7\./ : /^\s*[2-6]\./).test(x); });
    return (b.length ? b : a).join("\n");
  }
  function ambilIsi(perlu) { // perlu: [{t, l}]
    var mg = {}; perlu.forEach(function (x) { if (!ISI[kunciIsi(x.t, x.l)]) (mg[x.t] = mg[x.t] || {})[x.l.m] = 1; });
    var minta = [];
    Object.keys(mg).forEach(function (t) { var m = Object.keys(mg[t]); if (m.length > 3) minta.push({ tahun: t }); else m.forEach(function (n) { minta.push({ tahun: t, minggu: +n }); }); });
    return minta.reduce(function (p, q) {
      return p.then(function () { return U.hantar({ aksi: "bahan", tahun: q.tahun, minggu: q.minggu }); }).then(function (r) {
        r.bahan.forEach(function (b) {
          var l = pelajaran(q.tahun, +b[0]).filter(function (x) { return x.b === +b[1]; })[0], o; if (!l) return;
          o = JSON.parse(b[2]); o.tajuk = l.tajuk; o.sk = tapisStandard(o.sk, l); o.sp = tapisStandard(o.sp, l); ISI[kunciIsi(q.tahun, l)] = o;
        });
      });
    }, Promise.resolve());
  }

  // ---------- Jadual -> slot ----------
  function minit(s) { // 1:00 hingga 6:59 dikira petang
    return (String(s).match(/\d{1,2}[:.]\d{2}/g) || []).map(function (x) { var a = x.split(/[:.]/); return (+a[0] < 7 ? +a[0] + 12 : +a[0]) * 60 + +a[1]; });
  }
  function tempoh(s) { var a = minit(s); return a.length > 1 && a[1] > a[0] ? a[1] - a[0] : 60; }
  function tahunKelas(k) {
    var r = (P.data().Kelas || []).filter(function (x) { return v(x, "Kelas") === k; })[0], m = String((r && v(r, "Tahun")) || k).match(/[456]/); return m ? m[0] : "";
  }
  function petunjuk(s) {
    var j = /jawi/.test(s), k = /khatam|tasmik/.test(s), q = !k && /quran|tajwid|tilawah|hafazan/.test(s);
    return j && q ? "QJ" : j ? "J" : k ? "K" : q ? "Q" : /akidah|ibada[ht]|sirah|adab|akhlak|hadis|ulum|syariah/.test(s) ? "U" : "";
  }
  function slot() {
    var ikut = {};
    (P.data().Jadual || []).forEach(function (r) {
      var h = HARI.indexOf(v(r, "Hari").trim()), s = v(r, "Subjek");
      if (h < 0 || (s && !/islam|jawi|quran|tasmik|khatam|hafazan|\bpi\b|\bpai\b/i.test(s))) return;
      P.kelasBaris(r).forEach(function (k) {
        var t = tahunKelas(k); if (!t) return;
        (ikut[k] = ikut[k] || []).push({ kelas: k, t: t, h: h, masa: v(r, "Masa"), min: tempoh(v(r, "Masa")), mula: minit(v(r, "Masa"))[0] || 0, tanda: petunjuk((s + " " + v(r, "Catatan")).toLowerCase()) });
      });
    });
    Object.keys(ikut).forEach(function (k) { ikut[k].sort(function (a, b) { return a.h - b.h || a.mula - b.mula; }); });
    return ikut;
  }
  // Agihkan RPH minggu itu kepada kelas yang berjalan. Pulangkan RPH yang tidak muat.
  function agih(sesi, ls) {
    var baki = ls.slice();
    function ambil(j) { for (var i = 0; i < baki.length; i++) if (!j || baki[i].j === j) return baki.splice(i, 1)[0]; }
    sesi.forEach(function (s) { s.ls = []; s.tanda.split("").forEach(function (j) { var l = ambil(j); if (l) s.ls.push(l); }); });
    var kosong = sesi.filter(function (s) { return !s.ls.length; }), pilih = [];
    ["U", "Q", "J", "K"].forEach(function (j) { if (pilih.length < kosong.length) { var l = ambil(j); if (l) pilih.push([l]); } });
    while (pilih.length < kosong.length && baki.length) pilih.push([ambil()]);
    // dua kelas sahaja: Al-Quran dan Jawi (30 minit setiap satu) dikongsi dalam satu slot
    var satuJ = pilih.length && pilih.filter(function (x) { return x[0].j === "Q"; })[0];
    if (satuJ && kosong.length > 1) { var jw = ambil("J"); if (jw) satuJ.push(jw); }
    var sama = kosong.every(function (s) { return s.min === kosong[0].min; }), berat = function (x) { return x.length > 1 ? 60 : x[0].j === "U" ? 62 : x[0].j === "K" ? 61 : 30; };
    if (sama) pilih.sort(function (a, b) { return a[0].b - b[0].b; });
    else { pilih.sort(function (a, b) { return berat(b) - berat(a) || a[0].b - b[0].b; }); kosong.sort(function (a, b) { return b.min - a.min || a.no - b.no; }); }
    kosong.forEach(function (s, i) { if (pilih[i]) s.ls = pilih[i]; });
    return baki;
  }
  function kunci(t, k, masa) { return t + "|" + String(k).trim().toLowerCase() + "|" + String(masa).replace(/\D/g, ""); }
  function semuaRekod() {
    var o = {}; (REKOD || []).forEach(function (r) { var u = {}; try { u = JSON.parse(r.Ubahan || "{}") || {}; } catch (e) {} o[kunci(r.Tarikh, r.Kelas, r.Masa)] = { r: r, u: u }; }); return o;
  }
  function setahun() {
    var ikut = slot(), rek = semuaRekod(), hasil = [], lebih = {};
    Object.keys(ikut).forEach(function (k) {
      var t = ikut[k][0].t;
      MINGGU.forEach(function (x, i) {
        var m = i + 1, sesi = ikut[k].map(function (s, no) {
          var tr = iso(hariKe(m, s.h)), a = rek[kunci(tr, k, s.masa)] || { r: {}, u: {} }, cuti = cutiPada(tr);
          return { m: m, no: no, tarikh: tr, hari: HARI[s.h], kelas: k, t: t, masa: s.masa, min: s.min, mula: s.mula, tanda: s.tanda, cuti: cuti, rekod: a.r, ubah: a.u, jalan: a.u.s ? a.u.s === "ya" : !cuti, ls: [] };
        });
        var jalan = sesi.filter(function (o) { return o.jalan; }), baki = agih(jalan, KE_FAIL[m] ? pelajaran(t, KE_FAIL[m]) : []);
        lebih[k + "|" + m] = baki.filter(function (l) { return l.j !== "K"; });
        jalan.forEach(function (o) { o.asal = o.ls; var l = o.ubah.l && pelajaran(t).filter(function (y) { return kod(y) === o.ubah.l; }); if (l && l.length) o.ls = l; });
        hasil = hasil.concat(sesi);
      });
    });
    hasil.sort(function (a, b) { return a.tarikh < b.tarikh ? -1 : a.tarikh > b.tarikh ? 1 : a.mula - b.mula; });
    return { sesi: hasil, lebih: lebih };
  }
  function isi(o, l) { return Object.assign({}, ISI[kunciIsi(o.t, l)] || {}, (o.ubah.f || {})[kod(l)] || {}); }

  // ---------- Paparan ----------
  function jawi(s) { return /[\u0600-\u06ff\u0750-\u077f]/.test(s); }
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
      b("Guru", esc(P.tetapan("nama_guru"))) + b("Mata pelajaran", "Pendidikan Islam Tahun " + o.t) + b("Minggu / Tarikh", "Minggu " + o.m + ", " + o.hari + " " + esc(P.tarikh(o.tarikh))) + b("Kelas / Masa", esc(o.kelas) + ", " + esc(o.masa)) +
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
        return '<option value="' + kod(l) + '">RPH minggu ' + l.m + " · " + esc(namaBidang(l) + " · " + l.tajuk.replace(/\n/g, " ")) + "</option>";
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
      }, Promise.resolve()).then(function (r) { ISI = {}; U.selesai(r, false, "RPH setahun sudah dimasukkan"); });
    });
  }

  // ---------- Papan di tab RPH ----------
  function papar(selepas) {
    if (!REKOD) return;
    if (minggu < 1) minggu = mingguIni();
    var A = setahun(), semua = A.sesi, ks = semua.map(function (o) { return o.kelas; }).filter(function (k, i, a) { return a.indexOf(k) === i; }).sort();
    if (ks.indexOf(kelas) < 0) kelas = "";
    var pilihK = semua.filter(function (o) { return !kelas || o.kelas === kelas; }), ini = pilihK.filter(function (o) { return o.m === minggu; }), el = document.createElement("section"), nm = kelas || "semua kelas", hari = "";
    var lebih = ks.filter(function (k) { return (!kelas || k === kelas) && A.lebih[k + "|" + minggu].length; }).map(function (k) { return "<b>" + esc(k) + "</b>: " + A.lebih[k + "|" + minggu].map(function (l) { return esc(namaBidang(l)); }).join(", "); });
    el.className = "rph-auto";
    el.innerHTML = '<div class="group-title">RPH ' + SESI + " 🔒 guru sahaja</div>" + (!INDEKS.length ? '<div class="empty">RPH setahun belum dimasukkan.<div class="rph-mula"></div></div>' :
      !ks.length ? '<div class="empty">Isi tab <b>Jadual</b> dan <b>Kelas</b> dahulu. RPH setahun akan tersusun sendiri mengikut jadual anda.</div>' :
      '<div class="chips">' + [""].concat(ks).map(function (k) { return '<button class="chip' + (k === kelas ? " on" : "") + '" data-k="' + esc(k) + '">' + esc(k || "Semua kelas") + "</button>"; }).join("") + "</div>" +
      '<div class="rph-nav"><button data-m="-1" aria-label="Minggu sebelum"' + (minggu < 2 ? " disabled" : "") + '>‹</button><select aria-label="Pilih minggu">' + MINGGU.map(function (x, i) {
        return '<option value="' + (i + 1) + '"' + (i + 1 === minggu ? " selected" : "") + ">Minggu " + (i + 1) + " · " + esc(P.tarikh(iso(hariKe(i + 1, 0)))) + "</option>";
      }).join("") + '</select><button data-m="1" aria-label="Minggu seterusnya"' + (minggu >= MINGGU.length ? " disabled" : "") + ">›</button></div>" +
      '<div class="list">' + ini.map(function (o) {
        var kepala = o.tarikh !== hari ? '<div class="rph-hari">' + o.hari + ", " + esc(P.tarikh(o.tarikh)) + "</div>" : ""; hari = o.tarikh;
        return kepala + '<button class="item rph' + (o.jalan ? "" : " cuti") + '" data-i="' + semua.indexOf(o) + '"><span class="ic">' + (o.jalan ? "📝" : "🏖️") + '</span><span class="tx"><small>' + esc([o.masa, o.kelas].join(" · ")) + "</small>" +
          (!o.jalan ? "<b>" + esc(o.cuti || "Kelas tidak berjalan") + "</b>" : o.ls.map(function (l) { var u = (o.ubah.f || {})[kod(l)] || {}; return '<b dir="auto">' + esc(u.tajuk || l.tajuk) + '</b><i class="tanda">' + esc(namaBidang(l)) + "</i>"; }).join("") || "<b>Pilih RPH</b>") +
          (o.jalan && siap(o) ? '<i class="tanda ok">Refleksi siap</i>' : "") + (o.jalan && (o.ubah.f || o.ubah.l) ? '<i class="tanda">Diubah</i>' : "") + "</span></button>" + window.MOD.baris(o, semua.indexOf(o));
      }).join("") + "</div>" + (lebih.length ? '<p class="kecil">ℹ️ Tidak muat dalam jadual minggu ini: ' + lebih.join("; ") + ".</p>" : "") + '<div class="pbd-alat">' + pilihFormat() + '</div><p class="kecil">Sumber isi: RPH 2027 Cikgu2Cikgu dalam Drive anda. Semak dan ubah suai sebelum digunakan.</p>') + '<section class="mod-ruang"></section><div class="group-title">RPH dikongsi (umum)</div>';
    selepas.insertAdjacentElement("beforebegin", el);
    window.MOD.papar(el.querySelector(".mod-ruang"), { m: minggu, f: KE_FAIL[minggu] || 0, ts: (kelas ? [tahunKelas(kelas)] : ks.map(tahunKelas)).filter(function (t, i, a) { return t && a.indexOf(t) === i; }).sort() });
    if (!INDEKS.length) { el.querySelector(".rph-mula").appendChild(U.butang("⬇️ Masukkan RPH dari Drive", "Masukkan RPH dari Drive", "btn-guru", import_)); return; }
    if (!ks.length) return;
    var alat = el.querySelector(".pbd-alat"), sedia = function (ss, fn) {
      ss = ss.filter(function (o) { return o.jalan && o.ls.length; }); if (!ss.length) { U.beritahu("Tiada kelas berjalan pada minggu ini."); return; }
      U.beritahu("Menyediakan " + ss.length + " RPH…");
      ambilIsi(ss.reduce(function (a, o) { return a.concat(o.ls.map(function (l) { return { t: o.t, l: l }; })); }, [])).then(function () { fn(gabung(ss)); }).catch(function (e) { U.beritahu(e.message); });
    };
    alat.querySelector("select").onchange = function (ev) { ingatFormat(ev.target.value); };
    alat.appendChild(U.butang("🖨️ Cetak minggu ini", "Cetak minggu ini", "btn-guru kecil", function () { sedia(ini, P.cetak); }));
    alat.appendChild(U.butang("📄 Word minggu ini", "Muat turun Word minggu ini", "btn-guru kecil", function () { sedia(ini, function (h) { word(h, "RPH " + nm + " minggu " + minggu); }); }));
    alat.appendChild(U.butang("📚 Word setahun", "Muat turun Word setahun", "btn-guru kecil", function () { sedia(pilihK, function (h) { word(h, "RPH " + nm + " " + SESI); }); }));
    el.querySelector(".rph-nav select").onchange = function (ev) { minggu = +ev.target.value; P.papar(); };
    el.onclick = function (ev) {
      var b = ev.target.closest("button"); if (!b || window.MOD.klik(b, semua, pelajaran)) return;
      if (b.dataset.k !== undefined) { kelas = b.dataset.k; P.papar(); } else if (b.dataset.m) { minggu += +b.dataset.m; P.papar(); } else if (b.dataset.i) buka(semua[b.dataset.i]);
    };
  }

  // ---------- Hari Ini: di atas Laman Utama ----------
  function siap(o) { return !!(o.rekod.Refleksi || o.rekod.Capai); }
  function hariIni(tunjuk) {
    var utama = document.querySelector("main"), hero = utama.querySelector(".hero"), lama = utama.querySelector(".hari-ini"), sebelum = hero.getBoundingClientRect().top;
    if (lama) lama.remove();
    if (tunjuk && REKOD) utama.insertBefore(binaHariIni(), hero);
    // kandungan yang sedang dibaca tidak melompat apabila bahagian ini keluar atau hilang
    var beza = hero.getBoundingClientRect().top - sebelum; if (beza && sebelum < 0) window.scrollBy({ top: beza, behavior: "instant" });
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
        (t ? '<i class="tanda ok">' + t + "</i>" : "") + (siap(o) ? '<i class="tanda ok">Refleksi siap</i>' : "") + "</span></button>" + (tarikh ? "" : window.MOD.baris(o, semua.indexOf(o)));
    }
    function senarai(a, tarikh) { return '<div class="list">' + a.map(function (o) { return kad(o, tarikh); }).join("") + "</div>"; }
    var cuti = ini.filter(function (o) { return !o.jalan; })[0], tiada = cuti ? "🏖️ " + (cuti.cuti || "Kelas tidak berjalan hari ini") + "." : "Tiada kelas Pendidikan Islam hari ini.";
    el.className = "hari-ini glass rph-auto"; el.setAttribute("aria-label", "Hari Ini");
    el.innerHTML = '<div class="hi-kepala"><div><h2>Hari Ini</h2><p>' + esc(kini.toLocaleDateString("ms-MY", { weekday: "long", day: "numeric", month: "long", year: "numeric" })) + "</p></div></div>" +
      (!semua.length ? '<div class="empty">Isi tab <b>Jadual</b> dan <b>Kelas</b> dahulu. Kelas setiap hari akan keluar di sini.</div>' :
        (jalan.length ? senarai(jalan) : '<p class="hi-tiada">' + esc(tiada) + "</p>") +
        (esok.length ? '<div class="group-title">Kelas seterusnya: ' + esc(esok[0].hari + ", " + P.tarikh(esok[0].tarikh)) + "</div>" + senarai(esok) : "") +
        (belum.length ? '<details class="hi-belum"' + (bukaBelum ? " open" : "") + "><summary>✍️ <b>" + belum.length + " refleksi belum diisi</b> <small>dalam 14 hari lepas</small></summary>" + senarai(belum, true) + "</details>" : "")) + '<div class="hi-alat"></div>';
    var alat = el.querySelector(".hi-alat"), mulaan = jalan.filter(function (o) { return o.mula <= jam; }), kelasKini = mulaan[mulaan.length - 1] || jalan[0]; // kelas sekarang atau yang baru selesai
    function pergi(tab) { location.hash = tab; setTimeout(function () { P.keKandungan(true); }, 100); }
    if (semua.length) alat.appendChild(U.butang("📖 RPH minggu ini", "Buka RPH minggu ini", "btn-guru kecil", function () { minggu = mingguIni(); kelas = ""; pergi("rph"); }));
    alat.appendChild(U.butang("📊 Rekod TP", "Rekod tahap penguasaan murid", "btn-guru kecil", function () { window.PBD.pilihKelas(kelasKini && kelasKini.kelas); pergi("pentaksiran"); }));
    el.onclick = function (ev) { var b = ev.target.closest("button"); if (!b || window.MOD.klik(b, semua, pelajaran)) return; if (b.dataset.i) buka(semua[b.dataset.i]); };
    var dt = el.querySelector(".hi-belum"); if (dt) dt.addEventListener("toggle", function () { bukaBelum = dt.open; });
    return el;
  }

  P.word = word;
  window.RPH = {
    set: function (r, x) {
      if (!r && !x) { REKOD = null; INDEKS = []; ISI = {}; return; } // log keluar: buang semua daripada ingatan
      if (r) REKOD = r;
      if (x) INDEKS = x.map(function (a) { return { t: a[0], m: +a[1], b: +a[2], j: a[3], bidang: a[4], tajuk: a[5] }; });
    },
    sambung: function (u) { U = u; }, papar: papar, setahun: setahun, hariIni: hariIni
  };
})();
