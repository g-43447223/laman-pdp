/* =====================================================================
   Laman PdP: modul pengajaran dan latihan mingguan (Mod Guru sahaja).
   Kandungan: data/modul4.txt, modul5.txt, modul6.txt (nota dan soalan ikut Standard Pembelajaran)
   dan data/bahan.json (surah, contoh tajwid, Jawi, susunan minggu).
   Latihan disusun sendiri ikut minggu RPH; minggu yang sama sentiasa memberi soalan yang sama.
   ===================================================================== */
(function () {
  "use strict";
  var P = window.PDP, esc = P.esc, v = P.v, U = null, B = null, T = {}, tahun = "", bukaSemua = false;
  var SURAH = { "4-1.1": 102, "4-1.2": 101, "4-1.3": 102, "4-1.4": 101, "5-1.1": 97, "5-1.2": 95, "5-1.3": 97, "5-1.4": 95, "6-1.1": 94, "6-1.2": 93, "6-1.3": 94, "6-1.4": 93 };
  var HARI = ["Isn", "Sel", "Rab", "Kha", "Jum", "Sab", "Ahd"];
  var HUKUM = {
    "Ikhfa' syafawi": "Mim sukun bertemu ba' (ب). Mim dibaca samar dengan dengung 2 harakat.", "Idgham mithlain": "Mim sukun bertemu mim (م). Mim dimasukkan dengan dengung 2 harakat.", "Izhar syafawi": "Mim sukun bertemu huruf selain ba' dan mim. Mim dibaca jelas.",
    "Qalqalah sughra": "Huruf ق ط ب ج د yang bersukun asli, bacaan diteruskan. Lantunannya ringan.", "Qalqalah kubra": "Huruf ق ط ب ج د di hujung kalimah ketika berhenti. Lantunannya lebih jelas.",
    "Mad silah qasirah": "Ha' damir di antara dua huruf berbaris, dan selepasnya bukan hamzah. Panjang 2 harakat.", "Mad badal": "Hamzah diikuti huruf mad. Panjang 2 harakat.", "Mad iwad": "Tanwin fathah ketika berhenti, kecuali pada ta' marbutah. Panjang 2 harakat.",
    "Mad tamkin": "Ya' bertasydid berbaris bawah diikuti ya' sukun. Panjang 2 harakat.", "Mad tabi'i di awal surah": "Huruf ح ي ط ه ر di awal surah tertentu. Panjang 2 harakat.",
    "Mad lin": "Wau atau ya' sukun selepas huruf berbaris atas, kemudian berhenti. Panjang 2, 4 atau 6 harakat.", "Mad arid lissukun": "Huruf mad diikuti huruf yang disukunkan kerana berhenti. Panjang 2, 4 atau 6 harakat.",
    "Mad wajib muttasil": "Huruf mad bertemu hamzah dalam satu kalimah. Panjang 4 atau 5 harakat.", "Mad jaiz munfasil": "Huruf mad di hujung kalimah bertemu hamzah di awal kalimah berikutnya. Panjang 4 atau 5 harakat.", "Mad silah tawilah": "Ha' damir di antara dua huruf berbaris, dan selepasnya hamzah. Panjang 4 atau 5 harakat.",
    "Mad lazim harfi": "Huruf di awal surah yang sebutannya tiga huruf dan huruf tengahnya mad. Panjang 6 harakat.", "Mad lazim kalimi": "Huruf mad diikuti huruf bersukun asli atau bertasydid dalam satu kalimah. Panjang 6 harakat.", "Mad farq": "Hamzah pertanyaan bertemu \"al\". Mad ini membezakan ayat tanya dengan ayat penyata. Panjang 6 harakat."
  };
  var WAKAF = [["م", "Wajib berhenti"], ["لا", "Jangan berhenti"], ["ج", "Boleh berhenti atau menyambung"], ["صلى", "Menyambung lebih baik"], ["قلى", "Berhenti lebih baik"], ["∴ ∴", "Berhenti pada satu tempat sahaja"]];
  var MULA4 = "? Rukun Islam yang pertama ialah | mengucap dua kalimah syahadah | puasa | haji\n? Berapakah bilangan solat fardu sehari semalam? | 5 | 3 | 7\n_ Nabi dan rasul terakhir ialah Nabi ____. | Muhammad\n! Rukun iman ada enam perkara. | B | Allah, malaikat, kitab, rasul, hari akhirat, Qada' dan Qadar.\n? Kitab yang diturunkan kepada Nabi Muhammad ialah | al-Quran | Injil | Taurat\n_ Sebelum solat kita perlu berwuduk dan menghadap ____. | kiblat\n! Wuduk dimulakan dengan niat ketika membasuh muka. | B | Niat ialah rukun wuduk yang pertama.\n? Solat Subuh mempunyai | 2 rakaat | 3 rakaat | 4 rakaat\n? Apabila bertemu orang Islam, kita mengucapkan | salam | selamat jalan | syabas\n> Tulis dua cara menghormati ibu bapa. | Bercakap sopan, membantu, mendoakan, mematuhi nasihat. Mana-mana dua.";

  // ---------- Data ----------
  function urai(s) {
    var o = { tp: {}, sp: {} }, k = null;
    s.split(/\r?\n/).forEach(function (b) {
      var j = b[0], x = b.slice(1).trim().split(" | ");
      if (j === "@") o.tp[x[0].trim()] = { mula: x[1], buat: x[2], rumus: x[3] };
      else if (j === "#") { var m = b.match(/^#(\S+) (.*)$/); k = o.sp[m[1]] = { h: m[2], n: [], s: [] }; }
      else if (j === "-") k.n.push(b.slice(2)); else if (j && "?!_>".indexOf(j) >= 0) k.s.push(soalan(b));
    });
    return o;
  }
  function soalan(b) { var x = b.slice(2).split(" | "); return { j: b[0], q: x[0], a: x[1], x: x.slice(2) }; }
  function muat(ts) {
    var ver = ((document.querySelector('script[src^="modul.js"]') || {}).src || "").replace(/^[^?]*/, "");
    function ambil(f) { return fetch(f + ver).then(function (r) { if (!r.ok) throw new Error(); return r.text(); }); }
    return Promise.all([B || ambil("data/bahan.json").then(function (s) { B = JSON.parse(s); }), window.INS.muat()].concat(ts.map(function (t) { return T[t] || ambil("data/modul" + t + ".txt").then(function (s) { T[t] = urai(s); }); })))
      .catch(function () { throw new Error("Modul tidak dapat dimuat. Semak internet dan cuba lagi."); });
  }
  function topik(t, k) { return window.INSTRUMEN[t].filter(function (x) { return x.k === k; })[0]; }
  function nama(t, k) { return window.INS.nama(topik(t, k)); }
  function sk(c) { return c.split(".").slice(0, 2).join("."); }
  function unik(a) { return a.filter(function (x, i) { return a.indexOf(x) === i; }); }
  function acak(benih) { // nombor rawak yang sama bagi benih yang sama
    var h = 2166136261; String(benih).split("").forEach(function (c) { h = Math.imul(h ^ c.charCodeAt(0), 16777619); });
    function r() { h = h + 0x6D2B79F5 | 0; var z = Math.imul(h ^ h >>> 15, 1 | h); z = z + Math.imul(z ^ z >>> 7, 61 | z) ^ z; return ((z ^ z >>> 14) >>> 0) / 4294967296; }
    return { n: function (n) { return Math.floor(r() * n); }, k: function (a) { a = a.slice(); for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), x = a[i]; a[i] = a[j]; a[j] = x; } return a; } };
  }
  function br(s) { return window.INS.br(s); }
  function arab(s, besar) { return '<span class="ar' + (besar ? " besar" : "") + '" dir="rtl">&rlm;' + esc(s.replace(/\.$/, "")) + "&rlm;</span>&lrm;"; } // tanda arah untuk Word; titik di hujung dibuang kerana Word meletakkannya di permulaan

  // ---------- Bina soalan. Setiap soalan: {t: teks HTML, p: pilihan HTML, a: jawapan HTML, g: bilangan garis} ----------
  function pilih(q, betul, salah, R) { var o = R.k([betul].concat(salah)); return { t: q, p: o, a: "ABCD"[o.indexOf(betul)] + ". " + betul }; }
  function daripada(s, R) {
    if (s.j === "?") return pilih(br(s.q), br(s.a), s.x.map(br), R);
    if (s.j === "!") return { t: br(s.q), p: null, bs: 1, a: (s.a === "B" ? "Betul. " : "Salah. ") + br(s.x[0] || "") };
    return { t: br(s.q), a: br(s.a), g: s.j === ">" ? 2 : 0 };
  }
  function soalSurah(no, R, n) {
    var a = B.quran[no].a, h = [], L = a.length, i, guna = [];
    var kata = unik(a.join(" ").split(" "));
    R.k(a.map(function (x, y) { return y; })).forEach(function (y) { // satu perkataan yang unik dalam ayat itu
      if (h.length >= n) return; var w = a[y].split(" "), c = R.k(w.filter(function (z) { return z.length > 4 && w.indexOf(z) === w.lastIndexOf(z); }))[0]; if (!c || w.length < 2) return;
      var salah = R.k(kata.filter(function (z) { return z.length > 4 && w.indexOf(z) < 0; })).slice(0, 2);
      h.push(pilih("Pilih perkataan yang betul bagi ayat " + (y + 1) + ":<br>" + arab(w.map(function (z) { return z === c ? "ــــــــــــ" : z; }).join(" "), 1), arab(c), salah.map(function (z) { return arab(z); }), R));
    });
    for (i = 0; i < n; i++) { var y = R.n(L - 1); if (guna.indexOf(y) >= 0) continue; guna.push(y); h.push(pilih("Apakah ayat selepas ayat ini?<br>" + arab(a[y], 1), arab(a[y + 1]), R.k(a.filter(function (z, q) { return z !== a[y + 1] && q !== y; })).slice(0, 2).map(function (z) { return arab(z); }), R)); }
    if (L > 3) { var m = R.n(L - 3), s = [m, m + 1, m + 2, m + 3], c = R.k(s); if (String(c) === String(s)) c.reverse();
      h.push({ t: "Tulis nombor 1 hingga 4 mengikut susunan ayat yang betul." + c.map(function (z) { return "<br>( &nbsp; &nbsp; ) " + arab(a[z]); }).join(""), a: "Dari atas ke bawah: " + c.map(function (z) { return z - m + 1; }).join(", ") }); }
    return h;
  }
  function soalTajwid(t, k, R, f) {
    var d = B.tajwid[t + "-" + k], h = [], x = topik(t, k), s = x.s[f % 3], surah = [105, 106, 107, 108, 109, 110, 111, 112, 113, 114][f % 10];
    if (!d) R.k(WAKAF).slice(0, 4).forEach(function (w) { h.push(pilih("Apakah maksud tanda wakaf " + arab(w[0], 1) + " ?", w[1], R.k(WAKAF.filter(function (z) { return z !== w; })).slice(0, 2).map(function (z) { return z[1]; }), R)); });
    else R.k(d.reduce(function (a, g) { return a.concat(R.k(g[1]).slice(0, 3).map(function (c) { return [g[0], c]; })); }, [])).slice(0, 5).forEach(function (c) {
      var lain = d.map(function (g) { return g[0]; }).filter(function (g) { return g !== c[0]; });
      if (lain.length < 2) lain = lain.concat(d.length < 3 && /^Qalq/.test(c[0]) ? ["Izhar syafawi"] : ["Mad iwad"]);
      h.push(pilih("Apakah hukum tajwid bagi " + arab(c[1][0], 1) + (c[1][2] ? " (" + esc(c[1][2]) + ")" : "") + " ?", esc(c[0]), R.k(lain).slice(0, 2).map(esc), R));
    });
    if (s) h.push({ t: br(s[0]), a: br(s[1]), g: 2 });
    h.push({ t: "Baca Surah " + B.quran[surah].n + " di rumah. Penjaga menyemak: ☐ Lancar &nbsp; ☐ Perlu diulang", a: "Semak bacaan murid di kelas." });
    return h;
  }
  function soalJawi(t, k, R, f) {
    var d = B.jawi[t + "-" + k], tm = B.tema[t + "-" + k], kh = B.khat[t + "-" + k], h = [], w;
    if (kh) {
      var m = f % 4, c = [kh[m], kh[4 + m], kh[8 + m]].filter(Boolean);
      return [{ t: "Tekap tulisan kelabu, kemudian tulis semula mengikut kaedah khat " + (t === "5" ? "Nasakh" : "Rik'ah") + "." + c.map(function (z) { return '<table class="khat"><tr><td align="center"><span class="k' + t + ' pudar" dir="rtl">' + esc(z) + '</span></td><td width="60%">&nbsp;</td></tr></table>'; }).join(""), a: "Semak bentuk huruf, sambungan, saiz dan kekemasan." }];
    }
    if (tm) { var x = tm[f % tm.length]; w = R.k(x[1]);
      h.push({ t: "Baca petikan bertema <b>" + esc(x[0]) + "</b> ini.<br><span class=\"petikan\">" + x[2].map(function (z) { return arab(z, 1); }).join("<br>") + "</span>", a: esc(x[3]) });
      x[4].forEach(function (q) { h.push({ t: esc(q[0]), a: br(q[1]), g: 1 }); });
    } else w = R.k(d);
    var n = tm ? 3 : 4;
    h.push({ t: "Tulis dalam rumi:<br>" + w.slice(0, n).map(function (z) { return arab(z[1], 1) + " ______________"; }).join(" &nbsp; "), a: w.slice(0, n).map(function (z) { return arab(z[1]) + " " + esc(z[0]); }).join(", ") });
    h.push({ t: "Tulis dalam Jawi:<br>" + w.slice(n, 2 * n).map(function (z) { return esc(z[0]) + " ______________"; }).join(" &nbsp; "), a: w.slice(n, 2 * n).map(function (z) { return esc(z[0]) + " " + arab(z[1]); }).join(", ") });
    h.push({ t: "Bina satu ayat Jawi menggunakan perkataan <b>" + esc(w[0][0]) + "</b>.", a: "Ayat bermakna dan perkataan " + arab(w[0][1]) + " dieja dengan betul.", g: 1 });
    return h;
  }
  function bankSP(t, awalan) { return Object.keys(T[t].sp).filter(function (c) { return awalan.indexOf(c[0]) >= 0; }).reduce(function (a, c) { return a.concat(T[t].sp[c].s.filter(function (s) { return s.j !== ">"; })); }, []); }
  function kerja(t, f) { // semua bahagian latihan bagi satu minggu
    var R = acak(t + "/" + f), ks = B.minggu[t][f - 1], sks = unik(ks.map(sk)), g = [], lalu = String(+t - 1);
    if (f === 1 || f > 40) {
      var q = f === 1 ? (t === "4" ? MULA4.split("\n").map(soalan) : R.k(bankSP(lalu, "23456")).slice(0, 10)) : R.k(bankSP(t, f === 41 ? "1234" : "3456")).slice(0, 12);
      g.push([f === 1 ? "Saringan awal tahun" : "Ulang kaji", q.map(function (s) { return daripada(s, R); })]);
      g.push(["Al-Quran", soalSurah(f === 1 ? 114 - (+t - 4) : { 4: 101, 5: 95, 6: 93 }[t], R, 1)]);
      return g;
    }
    sks.forEach(function (k) {
      var nm = nama(t, k), x = topik(t, k), h;
      if (x.j === "k") {
        h = ks.filter(function (c) { return sk(c) === k; }).reduce(function (a, c) { return a.concat(T[t].sp[c].s); }, []).map(function (s) { return daripada(s, R); });
        var kb = x.s[3 + f % 3]; if (k[0] !== "1") h.push({ t: "<b>Cabaran:</b> " + br(kb[0]), a: br(kb[1]), g: 3 });
      } else h = x.j === "t" ? soalTajwid(t, k, R, f) : x.j === "w" ? soalJawi(t, k, R, f) : soalSurah(SURAH[t + "-" + k], R, sks.filter(function (z) { return z[0] === "1"; }).length > 1 ? 1 : 2);
      g.push([nm + (x.j === "w" && !/jawi/i.test(nm) ? " (Jawi)" : ""), h]);
    });
    return g;
  }

  // ---------- Dokumen ----------
  function kepala(tajuk, t, kedua) { return '<p align="center"><b>' + tajuk + "</b><br>" + esc(P.tetapan("sekolah")) + "</p>" + '<table class="ins-t" border="1" cellspacing="0" cellpadding="4"><tr><th width="20%">Tahun</th><td>Tahun ' + t + '</td></tr><tr><th>Topik</th><td>' + kedua + "</td></tr></table>"; }
  function garis(n) { return Array(n + 1).join('<p class="garis">&nbsp;</p>'); }
  function soalHTML(g, mula) {
    var n = mula || 0;
    return g.map(function (b, i) { return '<div class="soal"><p class="bhg"><b>Bahagian ' + "ABCDE"[i] + ": " + esc(b[0]) + "</b></p></div>" + b[1].map(function (q) {
      return '<div class="soal"><p><b>' + (++n) + ".</b> " + q.t.replace(/(^|[^_])____(?!_)/g, "$1________________") + (q.bs ? " &nbsp; <b>( Betul / Salah )</b>" : "") + "</p>" + (q.p ? "<p>" + q.p.map(function (o, j) { return "<b>" + "ABCD"[j] + ".</b> " + o; }).join("&lrm; &nbsp; &nbsp; &nbsp; &lrm;") + "</p>" : "") + garis(q.g || 0) + "</div>";
    }).join(""); }).join("");
  }
  function jumlah(g) { return g.reduce(function (a, b) { return a + b[1].length; }, 0); }
  function log() { return '<div class="soal"><p><b>Bacaan al-Quran di rumah minggu ini</b></p><table class="ins-t" border="1" cellspacing="0" cellpadding="4"><tr>' + HARI.map(function (d) { return "<th>" + d + "</th>"; }).join("") + "<th>Tandatangan penjaga</th></tr><tr>" + HARI.map(function () { return "<td>☐</td>"; }).join("") + "<td>&nbsp;</td></tr></table></div>"; }
  function namaMinggu(t, f) { return f === 1 ? "Saringan awal tahun" : f > 40 ? "Ulang kaji akhir tahun" : unik(B.minggu[t][f - 1].map(sk)).map(function (k) { return k + " " + nama(t, k); }).join("; "); }
  function dokLatihan(t, f, m) { var g = kerja(t, f); return kepala("LATIHAN MINGGU " + m + "<br>PENDIDIKAN ISLAM", t, esc(namaMinggu(t, f))) + "<p>Nama: ______________________________________ &nbsp; Kelas: ______________ &nbsp; Skor: ______ / " + jumlah(g) + "</p>" + soalHTML(g) + log(); }
  function skemaHTML(g) { var n = 0; return g.map(function (b, i) { return "<p><b>Bahagian " + "ABCDE"[i] + ": " + esc(b[0]) + "</b></p>" + b[1].map(function (q) { return "<p><b>" + (++n) + ".</b> " + q.a + "</p>"; }).join(""); }).join(""); }
  function dokSkema(t, f, m) { return kepala("SKEMA JAWAPAN LATIHAN MINGGU " + m, t, esc(namaMinggu(t, f))) + skemaHTML(kerja(t, f)); }
  function notaHTML(t, k, cs) {
    var x = topik(t, k), kod = t + "-" + k, a = SURAH[kod];
    if (x.j === "k") return (cs || Object.keys(T[t].sp).filter(function (c) { return sk(c) === k; })).map(function (c) { var s = T[t].sp[c]; return "<h4>" + c + " " + esc(s.h) + "</h4><ul>" + s.n.map(function (n) { return "<li>" + br(n) + "</li>"; }).join("") + "</ul>"; }).join("");
    if (a) return "<h4>Surah " + B.quran[a].n + '</h4><p class="petikan">' + B.quran[a].a.map(function (y, i) { return arab(y, 1) + " (" + (i + 1) + ")"; }).join("<br>") + "</p><h4>Fokus bacaan</h4><ul>" + x.f.map(function (z) { return "<li>" + br(z) + "</li>"; }).join("") + "</ul>";
    if (x.j === "t") return B.tajwid[kod] ? B.tajwid[kod].map(function (g) { return "<h4>" + esc(g[0]) + "</h4><p>" + br(HUKUM[g[0]]) + "</p><p>Contoh: " + g[1].map(function (c) { return arab(c[0], 1) + " <small>(" + (c[2] ? esc(c[2]) + ", " : "") + "Surah ke-" + c[1].replace(":", " ayat ") + ")</small>"; }).join("; ") + "</p>"; }).join("") : '<table class="ins-t" border="1" cellspacing="0" cellpadding="4"><tr><th width="25%">Tanda</th><th>Maksud</th></tr>' + WAKAF.map(function (w) { return "<tr><td>" + arab(w[0], 1) + "</td><td>" + w[1] + "</td></tr>"; }).join("") + "</table>";
    if (B.khat[kod]) return "<h4>Cara menulis khat</h4><ul><li>Pegang pen khat pada sudut yang tetap dan tulis dari kanan ke kiri.</li><li>" + (t === "5" ? "Khat Nasakh jelas dan bulat, sesuai untuk teks al-Quran dan buku." : "Khat Rik'ah ringkas, pendek dan cepat ditulis.") + "</li><li>Latih huruf tunggal, kemudian perkataan, kemudian ayat.</li></ul><p class=\"petikan\">" + B.khat[kod].map(function (z) { return '<span class="k' + t + '" dir="rtl">' + esc(z) + "</span>"; }).join(" &nbsp; &nbsp; ") + "</p>";
    function kata(w) { return '<table class="ins-t" border="1" cellspacing="0" cellpadding="4"><tr><th>Rumi</th><th>Jawi</th><th>Rumi</th><th>Jawi</th></tr>' + w.map(function (z, i) { return i % 2 ? "" : "<tr>" + [z, w[i + 1] || ["", ""]].map(function (y) { return "<td>" + esc(y[0]) + "</td><td>" + arab(y[1], 1) + "</td>"; }).join("") + "</tr>"; }).join("") + "</table>"; }
    return B.tema[kod] ? B.tema[kod].map(function (y) { return "<h4>Tema: " + esc(y[0]) + "</h4>" + kata(y[1]) + '<p class="petikan">' + y[2].map(function (z) { return arab(z, 1); }).join("<br>") + "</p><p><i>" + esc(y[3]) + "</i></p>"; }).join("") : "<h4>Perkataan</h4>" + kata(B.jawi[kod]);
  }
  function langkah(t, k) { // set induksi, aktiviti, rumusan
    var x = topik(t, k), p = T[t].tp[k]; if (p) return [p.mula, p.buat, p.rumus];
    return x.j === "b" ? ["Siapakah yang pernah mendengar surah ini? Dengar bacaan guru dahulu.", "Talaqqi: guru membaca satu ayat, murid mengikut. Kemudian murid membaca berpasangan dan saling menyemak.", "Baca dengan betul, bertajwid dan beradab setiap hari."] :
      x.j === "h" ? ["Baca surah ini bersama-sama sambil melihat mushaf.", "Hafazan berantai: seorang membaca satu ayat, rakan menyambung ayat berikutnya. Ulang tanpa melihat mushaf.", "Kekalkan hafazan dengan membacanya dalam solat."] :
      x.j === "t" ? ["Dengar dua bacaan guru. Yang manakah lebih tepat?", "Pemburu tajwid: kumpulan mencari contoh hukum dalam surah lazim, kemudian membacanya di hadapan kelas.", "Tajwid menjaga bacaan al-Quran daripada kesalahan."] :
      ["Baca perkataan Jawi pada papan tanda atau bungkusan makanan yang kamu tahu.", "Stesen Jawi: baca, eja, tulis dan semak bersama rakan. Pamerkan hasil terbaik.", "Baca dan tulis Jawi sedikit setiap hari."];
  }
  function soalModul(t, k, cs) { // latihan bagi satu topik
    var R = acak("modul/" + t + k), x = topik(t, k);
    return [["Latihan", x.j === "k" ? (cs || Object.keys(T[t].sp).filter(function (c) { return sk(c) === k; })).reduce(function (a, c) { return a.concat(T[t].sp[c].s); }, []).map(function (s) { return daripada(s, R); }) :
      x.j === "t" ? soalTajwid(t, k, R, 1) : x.j === "w" ? soalJawi(t, k, R, 0) : soalSurah(SURAH[t + "-" + k], R, 2)]];
  }
  function dokModul(t, k, cs) {
    var l = langkah(t, k);
    return kepala("MODUL PENGAJARAN PENDIDIKAN ISLAM", t, "<b>" + k + " " + esc(nama(t, k)) + "</b>") + "<h4>Permulaan</h4><p>" + esc(l[0]) + "</p>" + notaHTML(t, k, cs) + "<h4>Aktiviti</h4><p>" + esc(l[1]) + "</p><h4>Rumusan</h4><p>" + esc(l[2]) + "</p>" + soalHTML(soalModul(t, k, cs));
  }
  function dokModulSkema(t, k, cs) { return kepala("SKEMA JAWAPAN MODUL", t, "<b>" + k + " " + esc(nama(t, k)) + "</b>") + skemaHTML(soalModul(t, k, cs)); }
  function bungkus(a) { return a.map(function (h, i) { return '<div class="ins-dok mod-dok' + (i ? ' muka" style="page-break-before:always"' : '"') + ">" + h + "</div>"; }).join(""); }
  var GAYA = 'h4{margin:8pt 0 3pt;font-size:11pt}.besar{font-size:18pt}.petikan{line-height:150%}.k5{font-family:Amiri,"Times New Roman";font-size:30pt}.k6{font-family:"Aref Ruqaa","Times New Roman";font-size:30pt}.pudar{color:#aaa}ul{list-style:disc;margin:0 0 6pt 18pt;padding:0}';
  function word(a, n) { window.INS.word(bungkus(a), n, GAYA); }

  // ---------- Fon khat (hanya apabila perlu) ----------
  function fon(perlu) {
    if (!perlu) return Promise.resolve();
    if (!document.querySelector("#fonKhat")) { var l = document.createElement("link"); l.id = "fonKhat"; l.rel = "stylesheet"; l.href = "https://fonts.googleapis.com/css2?family=Amiri&family=Aref+Ruqaa&display=swap"; document.head.appendChild(l); }
    var masa = new Promise(function (r) { setTimeout(r, 3500); });
    var siap = new Promise(function (r) { var n = 0, h = setInterval(function () { Promise.all(["Amiri", "Aref Ruqaa"].map(function (f) { return document.fonts.load('30px "' + f + '"', "ابج"); })).then(function (x) { if ((x[0].length && x[1].length) || ++n > 14) { clearInterval(h); r(); } }, function () {}); }, 200); });
    return Promise.race([masa, siap]);
  }
  function adaKhat(t, ks) { return ks.some(function (k) { return B.khat[t + "-" + sk(k)]; }); }

  // ---------- Slaid ----------
  function kuiz(q) { return { h: "Cuba jawab", b: "<p>" + q.t + (q.bs ? "<br><b>Betul atau salah?</b>" : "") + "</p>" + (q.p ? '<ol type="A">' + q.p.map(function (o) { return "<li>" + o + "</li>"; }).join("") + "</ol>" : ""), a: q.a }; }
  function slaidTopik(t, k, cs, f) {
    var x = topik(t, k), kod = t + "-" + k, l = langkah(t, k), R = acak("slaid/" + kod + "/" + f), s = [{ k: "mula", h: nama(t, k), b: "<p>" + esc(l[0]) + "</p>" }], a = SURAH[kod];
    if (x.j === "k") cs.forEach(function (c) {
      var y = T[t].sp[c]; s.push({ h: y.h, b: "<ul>" + y.n.map(function (n) { return "<li>" + br(n) + "</li>"; }).join("") + "</ul>" });
      y.s.filter(function (q) { return q.j !== ">"; }).slice(0, 2).forEach(function (q) { s.push(kuiz(daripada(q, R))); });
    });
    else if (a) {
      var kump = [], y = B.quran[a].a; y.forEach(function (z, i) { var g = kump[kump.length - 1]; if (g && g.length < 2 && (g.join("") + z).length < 90) g.push([z, i + 1]); else kump.push([[z, i + 1]]); });
      kump.forEach(function (g) { s.push({ h: "Surah " + B.quran[a].n, b: '<div class="ayat">' + g.map(function (z) { return "<p>" + arab(z[0], 1) + " <small>(" + z[1] + ")</small></p>"; }).join("") + "</div>" }); });
      s.push({ h: "Fokus bacaan", b: "<ul>" + x.f.map(function (z) { return "<li>" + br(z) + "</li>"; }).join("") + "</ul>" });
      soalSurah(a, R, 2).slice(0, 4).forEach(function (q) { s.push(kuiz(q)); });
    } else if (x.j === "t") {
      (B.tajwid[kod] || []).forEach(function (g) { s.push({ h: g[0], b: "<p>" + br(HUKUM[g[0]]) + '</p><div class="ayat contoh">' + g[1].slice(0, 4).map(function (c) { return "<p>" + arab(c[0], 1) + (c[2] ? " <small>(" + esc(c[2]) + ")</small>" : "") + "</p>"; }).join("") + "</div>" }); });
      if (!B.tajwid[kod]) s.push({ h: "Tanda wakaf", b: "<ul>" + WAKAF.map(function (w) { return "<li>" + arab(w[0], 1) + " &nbsp; " + w[1] + "</li>"; }).join("") + "</ul>" });
      soalTajwid(t, k, R, f).filter(function (q) { return q.p; }).forEach(function (q) { s.push(kuiz(q)); });
    } else if (B.khat[kod]) B.khat[kod].forEach(function (z) { s.push({ h: "Tulis khat " + (t === "5" ? "Nasakh" : "Rik'ah"), b: '<div class="ayat"><p><span class="k' + t + ' gergasi" dir="rtl">' + esc(z) + "</span></p></div>" }); });
    else {
      var tm = B.tema[kod] && B.tema[kod][f % B.tema[kod].length], w = R.k(tm ? tm[1] : B.jawi[kod]).slice(0, 8);
      if (tm) s[0].b = "<p>Tema: <b>" + esc(tm[0]) + "</b></p>" + s[0].b;
      w.forEach(function (z) { s.push({ h: "Baca perkataan ini", b: '<div class="ayat"><p><span class="ar gergasi" dir="rtl">' + esc(z[1]) + "</span></p></div>", a: esc(z[0]) }); });
      if (tm) { s.push({ h: "Baca petikan", b: '<div class="ayat">' + tm[2].map(function (z) { return "<p>" + arab(z, 1) + "</p>"; }).join("") + "</div>", a: esc(tm[3]) }); tm[4].forEach(function (q) { s.push(kuiz({ t: esc(q[0]), a: br(q[1]) })); }); }
    }
    s.push({ h: "Aktiviti", b: "<p>" + esc(l[1]) + "</p>" }, { k: "mula", h: "Rumusan", b: "<p>" + esc(l[2]) + "</p>" });
    return s;
  }
  function tayang(s, tajuk) {
    if (document.querySelector("dialog.slaid[open]")) return;
    if (!s.length) { U.beritahu("Tiada slaid untuk kelas ini."); return; }
    var d = document.createElement("dialog"), i = 0, x0 = null; d.className = "slaid"; d.setAttribute("aria-label", "Slaid " + tajuk);
    d.innerHTML = '<header><span></span><button type="button" data-g="x" aria-label="Tutup slaid">✕</button></header><main tabindex="-1"></main><footer><button type="button" data-g="-1" aria-label="Slaid sebelum">‹</button><button type="button" data-g="a" class="jwb">Tunjuk jawapan</button><button type="button" data-g="1" aria-label="Slaid seterusnya">›</button></footer>';
    function q(z) { return d.querySelector(z); }
    function lukis() {
      var y = s[i]; q("header span").textContent = tajuk + " · " + (i + 1) + "/" + s.length;
      q("main").className = y.k || ""; q("main").innerHTML = "<div><h2>" + br(y.h) + "</h2>" + y.b + (y.a ? '<p class="jawapan" hidden>✅ ' + y.a + "</p>" : "") + "</div>"; q("main").scrollTop = 0;
      q(".jwb").style.visibility = y.a ? "" : "hidden"; q('[data-g="-1"]').disabled = !i; q('[data-g="1"]').disabled = i === s.length - 1;
    }
    function gerak(n) { if (s[i + n]) { i += n; lukis(); } }
    function jawab() { var j = q(".jawapan"); if (j && j.hidden) { j.hidden = false; j.scrollIntoView({ block: "nearest" }); return true; } }
    d.onclick = function (ev) { var b = ev.target.closest("button"); if (!b) return; var g = b.dataset.g; if (g === "x") d.close(); else if (g === "a") jawab(); else gerak(+g); };
    d.onkeydown = function (ev) { var k = ev.key; if (k === "ArrowRight" || k === "PageDown" || k === " ") { ev.preventDefault(); if (k === "ArrowRight" || !jawab()) gerak(1); } else if (k === "ArrowLeft" || k === "PageUp") { ev.preventDefault(); gerak(-1); } else if (k === "Enter" && ev.target.tagName !== "BUTTON") jawab(); };
    d.addEventListener("touchstart", function (ev) { x0 = ev.touches.length === 1 ? ev.touches[0].clientX : null; }, { passive: true });
    d.addEventListener("touchend", function (ev) { if (x0 === null) return; var b = ev.changedTouches[0].clientX - x0; x0 = null; if (Math.abs(b) > 60) gerak(b < 0 ? 1 : -1); }, { passive: true });
    d.onclose = function () { if (document.fullscreenElement) document.exitFullscreen(); d.remove(); };
    document.body.appendChild(d); lukis(); d.showModal(); q("main").focus();
    if (d.requestFullscreen) d.requestFullscreen().catch(function () {});
  }

  // ---------- Ikut kelas dalam jadual ----------
  function bahagi(cs, i, n) { return n < 2 ? cs : cs.slice(Math.floor(i * cs.length / n), Math.floor((i + 1) * cs.length / n)); }
  function kodPelajaran(t, l, semua) { // kod standard bagi satu pelajaran RPH
    var cs = B.minggu[t][l.m - 1]; if (l.j === "K" || l.m === 1 || l.m > 40) return [];
    if (l.j === "Q") return cs.filter(function (c) { return c[0] === "1"; }); if (l.j === "J") return cs.filter(function (c) { return c[0] === "7"; });
    function no(x) { return /عقيد/.test(x.bidang) ? "3" : /عباد/.test(x.bidang) ? "4" : /سير/.test(x.bidang) ? "5" : /ادب|أدب/.test(x.bidang) ? "6" : /حديث/.test(x.bidang) ? "2" : ""; }
    var d = no(l), c = cs.filter(function (z) { return d && z[0] === d; }), u = semua.filter(function (x) { return x.m === l.m && x.j === "U"; });
    if (c.length) u = u.filter(function (x) { return no(x) === d; }); else c = cs.filter(function (z) { return "23456".indexOf(z[0]) >= 0; });
    var b = bahagi(c, u.findIndex(function (x) { return x.b === l.b; }), u.length); return b.length ? b : c;
  }
  function slaidMinggu(t, f) { var g = kerja(t, f); return [{ k: "mula", h: g[0][0], b: "<p>Sedia? Jawab bersama-sama.</p>" }].concat(g.reduce(function (a, b) { return a.concat(b[1]); }, []).map(kuiz)); }
  function slaidKod(t, cs, f) { return unik(cs.map(sk)).reduce(function (a, k) { return a.concat(slaidTopik(t, k, cs.filter(function (c) { return sk(c) === k; }), f)); }, []); }
  function siapkan(ts, fn) { U.beritahu("Menyediakan bahan…"); muat(ts).then(fn).catch(function (e) { U.beritahu(e.message); }); }
  function ajar(o, semua) {
    siapkan(perluTahun(o.t, o.ls[0].m), function () {
      var cs = o.ls.reduce(function (a, l) { return a.concat(kodPelajaran(o.t, l, semua)); }, []), f = o.ls[0].m;
      return fon(adaKhat(o.t, cs)).then(function () { tayang(cs.length ? slaidKod(o.t, cs, f) : slaidKhatam(o, f), o.kelas); });
    });
  }
  function slaidKhatam(o, f) { return o.ls[0].m === 1 || o.ls[0].m > 40 ? slaidMinggu(o.t, f) : [{ k: "mula", h: "Khatam Al-Quran", b: "<p>" + br(o.ls[0].tajuk) + "</p>" }, { h: "Adab membaca al-Quran", b: "<ul><li>Berwuduk dan berpakaian bersih.</li><li>Duduk dengan sopan dan menghadap kiblat jika boleh.</li><li>Mulakan dengan isti'azah dan basmalah.</li><li>Baca dengan tartil dan dengar bacaan rakan.</li></ul>" }]; }
  function perluTahun(t, f) { return f === 1 && t !== "4" ? [t, String(+t - 1)] : [t]; }

  // ---------- Dialog latihan dan modul ----------
  function bukaLatihan(t, f, m) {
    siapkan(perluTahun(t, f), function () {
      return fon(adaKhat(t, B.minggu[t][f - 1])).then(function () {
        var g = kerja(t, f), n = "Latihan Tahun " + t + " minggu " + m;
        U.buka(n, '<p class="kecil">' + esc(namaMinggu(t, f)) + '</p><div class="ins-alat"></div><details class="rubrik" ><summary>✅ Lihat jawapan</summary>' + skemaHTML(g) + '</details><div class="mod-pra">' + soalHTML(g) + "</div>", "🖨️ Cetak latihan", function () { setTimeout(function () { P.cetak(bungkus([dokLatihan(t, f, m)])); }, 80); });
        alat([["🖨️ Cetak jawapan", function () { P.cetak(bungkus([dokSkema(t, f, m)])); }], ["⬇️ Word (boleh ubah)", function () { word([dokLatihan(t, f, m), dokSkema(t, f, m)], n); }], ["🖥️ Jawab di skrin", function () { tutup(); tayang(slaidMinggu(t, f), n); }]].concat(
          f > 1 && f < 41 ? unik(B.minggu[t][f - 1].map(sk)).map(function (k) { return ["📊 Rekod TP " + k, function () { tutup(); setTimeout(function () { window.INS.topik(t, k); }, 60); }]; }) : []));
      });
    });
  }
  function tutup() { document.querySelector("dialog.borang").close(); }
  function alat(a) { var f = document.querySelector("dialog.borang form"), r = f.querySelector(".ins-alat"); f.querySelector(".batal").textContent = "Tutup"; a.forEach(function (b) { r.appendChild(U.butang(b[0], b[0].replace(/^\S+ /, ""), "btn-guru kecil", b[1])); }); }
  function bukaModul(t, ks, cs, f, tajuk) {
    siapkan([t], function () {
      return fon(adaKhat(t, ks)).then(function () {
        function setiap(fn) { return ks.map(function (k) { return fn(t, k, cs && cs.filter(function (c) { return sk(c) === k; })); }); }
        U.buka(tajuk, '<div class="ins-alat"></div><div class="mod-pra">' + ks.map(function (k) { var l = langkah(t, k); return "<h3>" + k + " " + esc(nama(t, k)) + "</h3><p>💡 " + esc(l[0]) + "</p>" + notaHTML(t, k, cs && cs.filter(function (c) { return sk(c) === k; })) + "<p>👥 " + esc(l[1]) + "</p>" + soalHTML(soalModul(t, k, cs && cs.filter(function (c) { return sk(c) === k; }))); }).join("") + "</div>", "🖥️ Ajar di skrin", function () {
          var c = cs || Object.keys(T[t].sp).filter(function (x) { return ks.indexOf(sk(x)) >= 0; }); if (!c.length) c = ks.map(function (k) { return k + ".1"; });
          setTimeout(function () { tayang(slaidKod(t, c, f || 0), tajuk); }, 60);
        });
        alat([["🖨️ Cetak modul", function () { P.cetak(bungkus(setiap(dokModul))); }], ["✅ Cetak jawapan", function () { P.cetak(bungkus(setiap(dokModulSkema))); }], ["⬇️ Word (boleh ubah)", function () { word(setiap(dokModul).concat(setiap(dokModulSkema)), "Modul " + tajuk); }]].concat(ks.length === 1 ? [["📊 Rekod TP", function () { tutup(); setTimeout(function () { window.INS.topik(t, ks[0]); }, 60); }]] : []));
      });
    });
  }

  // ---------- Bahagian dalam tab RPH ----------
  function papar(el, o) { // o: {m: minggu persekolahan, f: minggu RPH, ts: tahun yang diajar}
    var ts = o.ts.length ? o.ts : ["4", "5", "6"]; if (!tahun) tahun = ts[0];
    el.innerHTML = '<div class="group-title">Modul dan latihan minggu ' + o.m + ' 🔒 guru sahaja</div><p class="kecil">Memuatkan…</p>';
    muat(["4", "5", "6"]).then(function () {
      if (!el.isConnected) return;
      el.innerHTML = '<div class="group-title">Modul dan latihan minggu ' + o.m + " 🔒 guru sahaja</div>" + (!o.f ? '<p class="kecil">🏖️ Minggu ini cuti. Tiada latihan.</p>' : ts.map(function (t) {
        return '<div class="mod-kad"><b>Tahun ' + t + "</b><p>" + esc(namaMinggu(t, o.f)) + '</p><div class="mod-baris">' + (o.f > 1 && o.f < 41 ? '<button data-mod="modul" data-t="' + t + '">📚 Modul</button>' : "") + '<button data-mod="latih" data-t="' + t + '">✏️ Latihan</button></div></div>';
      }).join("") + '<div class="mod-baris"><button data-mod="semua">🖨️ Cetak latihan ' + (ts.length > 1 ? "semua tahun" : "Tahun " + ts[0]) + '</button><button data-mod="word">⬇️ Word minggu ini</button></div>') +
        '<details class="cls mod-topik"' + (bukaSemua ? " open" : "") + '><summary>📚 <span>Semua modul ikut topik</span><span class="n">76 topik</span></summary><div class="mod-isi"></div></details>';
      function lukisTopik() {
        el.querySelector(".mod-isi").innerHTML = '<div class="chips">' + ["4", "5", "6"].map(function (t) { return '<button class="chip' + (t === tahun ? " on" : "") + '" data-mod="tahun" data-t="' + t + '">Tahun ' + t + "</button>"; }).join("") + '</div><div class="ins-senarai">' + window.INSTRUMEN[tahun].map(function (x) { return '<button data-mod="topik" data-k="' + x.k + '"><i>' + x.k + "</i><span><b>" + esc(window.INS.nama(x)) + "</b></span></button>"; }).join("") + "</div>";
      }
      lukisTopik(); el.querySelector("details").ontoggle = function (ev) { bukaSemua = ev.target.open; };
      function semuaDok() { return ts.reduce(function (a, t) { return a.concat(dokLatihan(t, o.f, o.m)); }, []); }
      el.onclick = function (ev) {
        var b = ev.target.closest("button[data-mod]"); if (!b) return; ev.stopPropagation(); var j = b.dataset.mod, t = b.dataset.t;
        if (j === "tahun") { tahun = t; lukisTopik(); } else if (j === "topik") bukaModul(tahun, [b.dataset.k], null, 0, "Tahun " + tahun + " · " + b.dataset.k + " " + nama(tahun, b.dataset.k));
        else if (j === "latih") bukaLatihan(t, o.f, o.m); else if (j === "modul") bukaModul(t, unik(B.minggu[t][o.f - 1].map(sk)), B.minggu[t][o.f - 1], o.f, "Modul Tahun " + t + " minggu " + o.m);
        else if (j === "semua") fon(ts.some(function (x) { return adaKhat(x, B.minggu[x][o.f - 1]); })).then(function () { P.cetak(bungkus(semuaDok())); });
        else word(semuaDok().concat(ts.map(function (x) { return dokSkema(x, o.f, o.m); })), "Latihan minggu " + o.m);
      };
    }).catch(function (e) { if (el.isConnected) el.querySelector("p").textContent = e.message; });
  }
  function baris(o, i) { return o.jalan && o.ls.length ? '<div class="mod-baris"><button data-ajar="' + i + '">🖥️ Ajar</button><button data-latih="' + i + '">✏️ Latihan</button></div>' : ""; }
  function klik(b, semua, pelajaran) { // benar jika butang ini milik modul
    var o = semua[b.dataset.ajar || b.dataset.latih]; if (b.dataset.ajar === undefined && b.dataset.latih === undefined) return false;
    if (b.dataset.ajar !== undefined) ajar(o, pelajaran(o.t)); else bukaLatihan(o.t, o.ls[0].m, o.m); return true;
  }
  window.MOD = { sambung: function (u) { U = u; }, papar: papar, baris: baris, klik: klik, uji: { muat: muat, latihan: dokLatihan, skema: dokSkema, modul: dokModul, modulSkema: dokModulSkema, slaid: slaidKod, bungkus: bungkus, kerja: kerja, gaya: GAYA, b: function () { return B; } } };
})();
