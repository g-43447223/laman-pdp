/* =====================================================================
   Laman PdP: instrumen PBD ikut tahun dan topik (Mod Guru sahaja).
   Kandungan dalam data/instrumen.js. TP yang direkod masuk ke rekod PBD murid.
   ===================================================================== */
(function () {
  "use strict";
  var P = window.PDP, esc = P.esc, v = P.v, U = null, tahun = "", bukaan = {};
  var BAB = ["", "Al-Quran", "Hadis", "Akidah", "Ibadah", "Sirah", "Adab", "Jawi"], HARI = ["Isn", "Sel", "Rab", "Kha", "Jum", "Sab", "Ahd"];
  var JENIS = { b: "Bacaan", h: "Hafazan", t: "Tajwid", k: "Kefahaman", w: "Jawi" };

  // ---------- Kriteria TP (ringkasan sendiri; ayat rasmi ada dalam DSKP) ----------
  function kriteria(t, x) { if (x.tp) return x.tp; // prasekolah: TP1 hingga TP3
    if (x.j === "w") return ["Masih perlu dibimbing untuk mengenal, membaca dan menulis.", "Mengenal, membaca dan menulis dengan betul.", "Betul dan tepat.", "Betul, tepat dan kemas."]
      .concat(t === "4" ? ["Seperti TP4 dan hasilnya boleh dijadikan contoh.", "Seperti TP4 dan boleh membimbing rakan."] : ["Seperti TP4 dan membudayakan tulisan Jawi di luar waktu belajar.", "Seperti TP5 dan boleh dicontohi oleh rakan."]);
    if (x.j === "k") return ["Menyebut perkara asas tentang " + x.x + ".", "Menerangkan " + x.x + " dengan ayat sendiri.", "Menggunakan kefahaman tentang " + x.x + " dalam situasi harian.",
      "Menghuraikan sebab dan akibat, serta mula mengamalkannya.", "Menilai tindakan dengan alasan, serta mengamalkannya secara beradab.", "Membuat rumusan, serta mengamalkannya secara beradab dan istiqamah."];
    var a = x.j === "h" ? ["Menghafaz", "hafazan", "surah ini"] : ["Membaca", "bacaan", x.j === "t" ? "contoh hukum ini" : "surah ini"];
    return [a[0] + " " + a[2] + " tetapi masih banyak perlu dibantu.", a[0] + " dengan sebutan huruf dan baris yang betul.", a[0] + " dengan betul dan bertajwid.",
      "Seperti TP3 dan mula mengamalkan " + a[1] + " di luar kelas.", "Seperti TP3 dan melazimkan " + a[1] + " secara beradab.", "Seperti TP3 dan mengamalkan " + a[1] + " secara beradab dan istiqamah."];
  }
  function bidang(x) { if (x.bd) return x.bd; var b = +x.k[0]; return b > 1 ? BAB[b] : x.j === "h" ? "Al-Quran: Hafazan" : x.j === "k" ? "Al-Quran: Kefahaman" : "Al-Quran: Bacaan"; }
  function nama(x) { return x.j === "b" || x.j === "h" ? JENIS[x.j] + " " + x.t : x.t; }
  function sp(x) { if (x.sp) return x.sp; var d = x.d || 1; return x.k + "." + d + " hingga " + x.k + "." + (d + x.n - 1); }
  function kaedah(x) { return x.j === "p" ? "Pemerhatian dan lisan" : x.j === "b" || x.j === "h" ? "Lisan" : x.j === "t" ? "Lisan dan penulisan" : "Penulisan, lisan dan pemerhatian"; }
  function amalan(x) { return x.a || (x.j === "w" ? "menulis dan membaca Jawi di luar kelas" : x.j === "h" ? "mengulang hafazan dan membacanya dalam solat" : "membaca surah ini di rumah"); }
  function br(s) { // tulisan Arab dan Jawi dibesarkan supaya baris bacaan jelas
    return esc(s).replace(/[\u0600-\u06ff\u0750-\u077f]+(?:[ ،]+[\u0600-\u06ff\u0750-\u077f]+)*/g, '<span class="ar" dir="rtl">$&</span>').replace(/\n/g, "<br>");
  }
  function praktikal(s) { return /di hadapan guru|baca dengan kuat|^Tunjuk/.test(s); }

  // ---------- Kelas dan rekod ----------
  function kelasTahun(t) {
    return (P.data().Kelas || []).filter(function (k) { return (/pra/i.test(v(k, "Tahun")) ? "P" : ((v(k, "Tahun") + " " + v(k, "Kelas")).match(/\d/) || [""])[0]) === t; }).map(function (k) { return v(k, "Kelas"); });
  }
  function murid(ks) { return (P.data().Murid || []).filter(function (m) { return v(m, "ID") && ks.indexOf(v(m, "Kelas")) >= 0; }); }
  function id(t, x) { return "INS-" + window.PBD.sesi() + "-" + t + "-" + x.k; } // sesi dalam ID supaya rekod tahun lepas tidak ditimpa

  // ---------- Dokumen cetak / Word ----------
  function kepala(tajuk, t, x) {
    return '<p align="center"><b>' + tajuk + "</b><br>" + esc(P.tetapan("sekolah")) + "</p>" +
      '<table class="ins-t" border="1" cellspacing="0" cellpadding="4"><tr><th width="20%">Tahun / Bidang</th><td>' + P.namaTahun(t) + " / " + esc(bidang(x)) + '</td></tr><tr><th>Topik</th><td><b>' + x.k + " " + esc(nama(x)) + "</b></td></tr>";
  }
  function dokGuru(t, x, k) {
    var kr = kriteria(t, x), s = x.s || [], ikutTP = x.j === "k", h = kepala("INSTRUMEN PENTAKSIRAN BILIK DARJAH (PBD)<br>PENDIDIKAN ISLAM", t, x) +
      "<tr><th>Standard</th><td>SK " + (x.sk || x.k) + ", SP " + sp(x) + "</td></tr><tr><th>Kaedah</th><td>" + kaedah(x) + "</td></tr></table><br>";
    h += '<table class="ins-t" border="1" cellspacing="0" cellpadding="4"><tr><th width="7%">TP</th><th>Murid boleh</th>' + (ikutTP ? '<th width="33%">Soalan</th><th width="33%">Panduan jawapan</th>' : "") + "</tr>" + kr.map(function (c, i) {
      return '<tr><td align="center"><b>' + (i + 1) + "</b></td><td>" + esc(c) + "</td>" + (ikutTP ? "<td>" + br(s[i][0]) + "</td><td>" + br(s[i][1]) + "</td>" : "") + "</tr>";
    }).join("") + "</table>";
    if (x.f) h += '<p><b>Fokus semakan (' + x.ayat + " ayat)</b></p><ul>" + ["Sebutan huruf dan baris", "Panjang pendek bacaan"].concat(x.f, "Adab ketika membaca").map(function (f) { return "<li>☐ " + br(f) + "</li>"; }).join("") + "</ul>";
    else if (!ikutTP) h += '<br><table class="ins-t" border="1" cellspacing="0" cellpadding="4"><tr><th width="7%">No.</th><th>Tugasan</th><th width="45%">Panduan jawapan</th></tr>' + s.map(function (q, i) { return '<tr><td align="center">' + (i + 1) + "</td><td>" + br(q[0]) + "</td><td>" + br(q[1]) + "</td></tr>"; }).join("") + "</table>";
    h += "<p><b>Pemerhatian amalan" + (x.j === "w" || x.j === "p" ? "" : " (TP4 hingga TP6)") + ":</b> " + esc(amalan(x)) + ".</p>";
    if (k == null) return h;
    var ms = murid([k]);
    return h + '</div><div class="muka" style="page-break-before:always"><p><b>Rekod kelas ' + esc(k) + "</b><br>" + x.k + " " + esc(nama(x)) + "</p>" +
      '<table class="ins-t" border="1" cellspacing="0" cellpadding="4"><tr><th width="6%">No.</th><th>Nama murid</th>' + kr.map(function (c, n) { return n + 1; }).map(function (n) { return '<th width="6%">TP' + n + "</th>"; }).join("") + '<th width="24%">Catatan</th></tr>' +
      (ms.length ? ms : Array.apply(null, Array(30))).map(function (m, i) {
        var tp = m ? window.PBD.tpTugasan(id(t, x), v(m, "ID")) : "";
        return '<tr><td align="center">' + (i + 1) + "</td><td>" + (m ? esc(v(m, "Nama Murid")) : "&nbsp;") + "</td>" + kr.map(function (c, n) { return n + 1; }).map(function (n) { return '<td align="center">' + (tp === String(n) ? "✓" : "") + "</td>"; }).join("") + "<td></td></tr>";
      }).join("") + "</table><p>Guru: " + esc(P.tetapan("nama_guru")) + "<br>Tarikh: ____________________</p>";
  }
  function garis(n) { return Array(n + 1).join('<p class="garis">&nbsp;</p>'); }
  function dokMurid(t, x) {
    var h = kepala(x.f ? "REKOD " + JENIS[x.j].toUpperCase() + " MURID" : "LEMBARAN MURID", t, x) + '</table><p>Nama: ______________________________________ &nbsp; Kelas: ______________ &nbsp; Tarikh: ______________</p>';
    if (x.f) {
      h += '<table class="ins-t" border="1" cellspacing="0" cellpadding="4"><tr><th width="12%">Ayat</th><th width="20%">Sudah betul</th><th width="20%">Perlu diulang</th><th>Catatan guru</th></tr>';
      for (var i = 1; i <= x.ayat; i++) h += '<tr><td align="center">' + i + '</td><td align="center">☐</td><td align="center">☐</td><td></td></tr>';
      h += "</table>";
    } else h += (x.s || []).map(function (q, i) {
      return '<div class="soal"><p><b>' + (i + 1) + ".</b> " + br(q[0]) + "</p>" + (praktikal(q[0]) ? "<p>Semakan guru: " + (x.j === "p" ? "☆ &nbsp; ☆ &nbsp; ☆ &nbsp; &nbsp; " : "") + "☐ Sudah boleh &nbsp; ☐ Perlu latihan lagi</p>" : garis(x.j === "k" && i === 0 ? 2 : i === 5 ? 4 : 3)) + "</div>";
    }).join("");
    return h + '<div class="soal"><p><b>Amalan saya minggu ini:</b> ' + esc(amalan(x)) + '.</p><table class="ins-t" border="1" cellspacing="0" cellpadding="4"><tr>' + HARI.map(function (d) { return "<th>" + d + "</th>"; }).join("") + "<th>Tandatangan penjaga</th></tr><tr>" +
      HARI.map(function () { return '<td align="center">☐</td>'; }).join("") + "<td>&nbsp;</td></tr></table></div>";
  }
  function bungkus(a) { return a.map(function (h, i) { return '<div class="ins-dok' + (i ? ' muka" style="page-break-before:always"' : '"') + ">" + h + "</div>"; }).join(""); }
  function word(h, n, gaya) { P.word(h.replace(/ dir="rtl"/g, ""), n, ".garis{border-bottom:solid #777 .75pt;mso-border-between:solid #777 .75pt;padding:0 0 1pt;font-size:14pt;margin:0 0 6pt}.ar{font-family:\"Times New Roman\",serif;font-size:14pt}ul{list-style:none;margin:0;padding:0}" + (gaya || "")); }

  // ---------- Buka satu instrumen ----------
  function buka(t, x) {
    var ks = kelasTahun(t), kr = kriteria(t, x), s = x.s || [], n = "Instrumen " + x.k + " " + nama(x);
    function soal(q, i) { return '<p class="ins-s">' + (i != null ? "<b>" + (i + 1) + ".</b> " : "") + br(q[0]) + '</p><details class="ins-j"><summary>Panduan jawapan</summary><p>' + br(q[1]) + "</p></details>"; }
    U.buka(x.k + " " + nama(x), '<p class="kecil">' + P.namaTahun(t) + " · " + esc(bidang(x)) + " · SP " + sp(x) + " · " + kaedah(x) + "</p>" +
      (ks.length ? '<label class="medan"><span>Kelas</span><select name="k">' + ks.map(function (k) { return "<option" + (k === window.PBD.kelasKini() ? " selected" : "") + ">" + esc(k) + "</option>"; }).join("") + "</select></label>" : "") +
      '<div class="ins-alat"></div><h4>Tahap penguasaan</h4>' + kr.map(function (c, i) {
        return '<div class="ins-tp"><i class="tp tp' + (i + 1) + '">' + (i + 1) + "</i><div><b>" + esc(c) + "</b>" + (x.j === "k" ? soal(s[i]) : "") + "</div></div>";
      }).join("") + (x.f ? "<h4>Fokus semakan</h4><ul>" + x.f.map(function (f) { return "<li>" + br(f) + "</li>"; }).join("") + "</ul>" : x.j !== "k" ? "<h4>Tugasan</h4>" + s.map(soal).join("") : "") +
      "<h4>Amalan yang diperhatikan</h4><p>" + esc(amalan(x)) + '.</p><p class="kecil">Kriteria ini ringkasan. Ayat rasmi ada dalam ' + (x.j === "p" ? "Dokumen Kurikulum Prasekolah 2026" : "DSKP") + ' di tab DSKP.</p>', "📊 Rekod TP", function (f) {
      if (!ks.length) throw new Error("Tambah kelas " + P.namaTahun(t) + " dahulu di tab Kelas.");
      var k = f.elements.k.value;
      if (!murid([k]).length) throw new Error("Belum ada murid dalam " + k + ". Tambah nama di tab Kelas.");
      setTimeout(function () { window.PBD.nilaiInstrumen({ kelas: k, bidang: bidang(x), tugasan: n, id: id(t, x), standard: x.sp || x.k, kriteria: kr }); }, 60);
    });
    var f = document.querySelector("dialog.borang form"), alat = f.querySelector(".ins-alat");
    f.querySelector(".batal").textContent = "Tutup";
    function kelas() { return f.elements.k ? f.elements.k.value : ""; }
    [["🖨️ Cetak instrumen guru", function () { P.cetak(bungkus([dokGuru(t, x, kelas())])); }], ["🖨️ Cetak lembaran murid", function () { P.cetak(bungkus([dokMurid(t, x)])); }],
     ["⬇️ Word (boleh ubah)", function () { word(bungkus([dokGuru(t, x, kelas()), dokMurid(t, x)]), "PBD " + P.namaTahun(t) + " " + x.k + " " + nama(x)); }]].forEach(function (b) { alat.appendChild(U.butang(b[0], b[0].replace(/^\S+ /, ""), "btn-guru kecil", b[1])); });
  }

  // ---------- Senarai di tab Pentaksiran ----------
  var bukaIns = false;
  function lukis(el) {
    var I = window.INSTRUMEN, semua = murid(kelasTahun(tahun)), kump = {};
    I[tahun].forEach(function (x, i) { var b = x.kum || BAB[+x.k[0]]; (kump[b] = kump[b] || []).push(i); });
    el.innerHTML = '<details class="cls ins-lipat"' + (bukaIns ? " open" : "") + '><summary>📋 <span>Instrumen PBD ikut topik</span></summary><div class="pbd-dalam"><div class="chips">' + Object.keys(I).map(function (t) { return '<button class="chip' + (t === tahun ? " on" : "") + '" data-t="' + t + '">' + P.namaTahun(t) + "</button>"; }).join("") + "</div>" +
      Object.keys(kump).map(function (b) {
        return '<details class="cls" data-b="' + b + '"' + (bukaan[b] ? " open" : "") + "><summary>📋 <span>" + b + '</span><span class="n">' + kump[b].length + ' topik</span></summary><div class="ins-senarai">' + kump[b].map(function (i) {
          var x = I[tahun][i], n = window.PBD.bilTugasan(id(tahun, x));
          return '<button data-i="' + i + '"><i>' + x.k + "</i><span><b>" + esc(nama(x)) + "</b><small>" + (n ? "✅ " + n + (semua.length ? "/" + semua.length : "") + " murid dinilai" : "Belum dinilai") + "</small></span></button>";
        }).join("") + "</div></details>";
      }).join("") + '<div class="pbd-alat"></div></div></details>';
    var lip = el.querySelector(".ins-lipat"); lip.addEventListener("toggle", function () { bukaIns = lip.open; });
    var alat = el.querySelector(".pbd-alat");
    [["⬇️ Semua instrumen guru " + P.namaTahun(tahun), dokGuru, "Instrumen PBD "], ["⬇️ Semua lembaran murid " + P.namaTahun(tahun), dokMurid, "Lembaran murid PBD "]].forEach(function (b) {
      alat.appendChild(U.butang(b[0], b[0].slice(3) + " dalam Word", "btn-guru kecil", function () { word(bungkus(I[tahun].map(function (x) { return b[1](tahun, x); })), b[2] + P.namaTahun(tahun)); U.beritahu("Fail Word dimuat turun"); }));
    });
    el.onclick = function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      if (b.dataset.t) { tahun = b.dataset.t; lukis(el); } else if (b.dataset.i) buka(tahun, I[tahun][b.dataset.i]);
    };
  }
  function papar(el) {
    if (!tahun) tahun = ["P", "4", "5", "6"].filter(function (t) { return kelasTahun(t).indexOf(window.PBD.kelasKini()) >= 0; })[0] || "4";
    el.addEventListener("toggle", function (ev) { if (ev.target.dataset.b) bukaan[ev.target.dataset.b] = ev.target.open; }, true);
    if (window.INSTRUMEN) return lukis(el);
    el.innerHTML = '<p class="kecil">Memuatkan instrumen…</p>'; // kandungan hanya dimuat apabila guru membuka tab ini
    muat().then(function () { if (el.isConnected) lukis(el); }, function () { el.innerHTML = '<p class="kecil">Instrumen tidak dapat dimuat. Semak internet dan buka semula tab ini.</p>'; });
  }
  var sedang = null;
  function muat() {
    if (window.INSTRUMEN) { window.INSTRUMEN.P = window.PRA.instrumen; return Promise.resolve(); }
    return sedang = sedang || new Promise(function (ya, tidak) {
      var s = document.createElement("script"); s.src = "data/instrumen.js" + ((document.querySelector('script[src^="instrumen.js"]') || {}).src || "").replace(/^[^?]*/, "");
      s.onload = function () { window.INSTRUMEN.P = window.PRA.instrumen; ya(); }; s.onerror = function () { sedang = null; s.remove(); tidak(new Error("Instrumen tidak dapat dimuat.")); }; document.head.appendChild(s);
    });
  }
  function topik(t, k) { muat().then(function () { buka(t, window.INSTRUMEN[t].filter(function (x) { return x.k === k; })[0]); }); }
  window.INS = { sambung: function (u) { U = u; }, papar: papar, muat: muat, topik: topik, nama: nama, br: br, word: word };
})();
