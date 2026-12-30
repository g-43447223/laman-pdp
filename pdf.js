/* Hasilkan PDF A4 bagi RPH terus dalam pelayar. Pelayar sendiri yang melukis huruf, jadi tulisan Jawi sama seperti di skrin. */
(function () {
  "use strict";
  var L = 595.28, T = 841.89, TEPI = 40, LAJUR = [115, L - 2 * TEPI - 115], PAD = 5, SKALA = 200 / 72, ARAB = /[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff]/;
  function fon(b, s) { return (b ? "bold " : "") + s + 'px Arial, "Noto Naskh Arabic", "Noto Sans Arabic", "Geeza Pro", sans-serif'; }

  // ---------- HTML kepada perenggan: {rtl, tengah, kata: [{t, b}]} ----------
  function perenggan(el) {
    var hasil = [], kini = null;
    function tutup() { if (kini && kini.kata.length) hasil.push(kini); kini = null; }
    (function jalan(n, b, rtl, tengah) {
      [].forEach.call(n.childNodes, function (c) {
        if (c.nodeType === 3) {
          var t = c.nodeValue.trim(); if (!t) return;
          if (!kini) kini = { rtl: rtl, tengah: tengah, kata: [] };
          t.split(/\s+/).forEach(function (k) { kini.kata.push({ t: k, b: b }); }); return;
        }
        if (c.nodeType !== 1) return;
        if (c.tagName === "BR") return tutup();
        if (/^(P|DIV|LI|H[1-6])$/.test(c.tagName)) { tutup(); jalan(c, b, rtl || c.dir === "rtl", tengah); return tutup(); }
        jalan(c, b || /^(B|STRONG)$/.test(c.tagName), rtl, tengah);
      });
    })(el, el.tagName === "TH", false, el.align === "center");
    tutup(); return hasil;
  }
  function susunBaris(x, ps, lebar) { // pecahkan perenggan kepada baris yang muat
    var o = [];
    ps.forEach(function (p) {
      var s = p.kata.some(function (k) { return ARAB.test(k.t); }) ? 12 : 10, tinggi = s === 12 ? 18 : 14, baris = [], w = 0;
      function siap() { if (baris.length) o.push({ rtl: p.rtl, tengah: p.tengah, s: s, h: tinggi, kata: baris }); baris = []; w = 0; }
      p.kata.forEach(function (k) {
        x.font = fon(k.b, s); var ruang = x.measureText(" ").width, t = k.t, lk = x.measureText(t).width;
        if (baris.length && w + ruang + lk > lebar) siap();
        while (lk > lebar) { // perkataan atau pautan yang lebih panjang daripada lajur
          var n = t.length; while (n > 1 && x.measureText(t.slice(0, n)).width > lebar) n--;
          baris.push({ t: t.slice(0, n), b: k.b }); siap(); t = t.slice(n); lk = x.measureText(t).width;
        }
        if (t) { w += (baris.length ? ruang : 0) + lk; baris.push({ t: t, b: k.b }); }
      });
      siap();
    });
    return o;
  }
  function lukisBaris(x, b, kiri, lebar, y) {
    var kump = []; // kata sebelah-menyebelah yang sama tebal dilukis sekali supaya arah bacaan betul
    b.kata.forEach(function (k) { var a = kump[kump.length - 1]; if (a && a.b === k.b) a.t += " " + k.t; else kump.push({ t: k.t, b: k.b }); });
    x.direction = b.rtl ? "rtl" : "ltr"; x.textAlign = b.rtl ? "right" : "left"; x.textBaseline = "alphabetic";
    x.font = fon(false, b.s); var ruang = x.measureText(" ").width;
    kump.forEach(function (k) { x.font = fon(k.b, b.s); k.w = x.measureText(k.t).width; });
    var jum = kump.reduce(function (a, k) { return a + k.w + ruang; }, -ruang), px = b.rtl ? kiri + lebar : b.tengah ? kiri + (lebar - jum) / 2 : kiri;
    kump.forEach(function (k) { x.font = fon(k.b, b.s); x.fillStyle = "#000"; x.fillText(k.t, px, y + b.h * 0.74); px += (b.rtl ? -1 : 1) * (k.w + ruang); });
  }

  // ---------- Lukis semua RPH ----------
  function lukis(html, siapHalaman) {
    var c = document.createElement("canvas"); c.width = Math.round(L * SKALA); c.height = Math.round(T * SKALA);
    var x = c.getContext("2d", { willReadFrequently: true }), d = new DOMParser().parseFromString("<body>" + html + "</body>", "text/html"), y = TEPI, rantai = Promise.resolve(), arahan = [], halaman = [];
    function baharu() { arahan = []; halaman.push(arahan); y = TEPI; }
    x.setTransform(1, 0, 0, 1, 0, 0);
    [].forEach.call(d.body.children, function (el) {
      baharu();
      [].forEach.call(el.querySelectorAll("tr"), function (tr) {
        var kiri = TEPI, sel = [].map.call(tr.cells, function (td, i) {
          var lebar = td.colSpan > 1 ? LAJUR[0] + LAJUR[1] : LAJUR[i], o = { x: kiri, w: lebar, kelabu: td.tagName === "TH", b: susunBaris(x, perenggan(td), lebar - 2 * PAD) }; kiri += lebar; return o;
        });
        function tinggi(s) { return s.b.reduce(function (a, b) { return a + b.h; }, 0); }
        var bawah = T - TEPI, penuh = Math.max.apply(null, sel.map(tinggi)) + 2 * PAD;
        if (y + penuh > bawah && penuh <= bawah - TEPI) baharu();
        do { // baris jadual yang lebih tinggi daripada sehelai kertas disambung ke halaman seterusnya
          var bhg = sel.map(function (s) { var t = 0, n = 0; while (n < s.b.length && y + t + s.b[n].h + 2 * PAD <= bawah) t += s.b[n++].h; return { s: s, b: s.b.splice(0, n), t: t }; });
          var h = Math.max.apply(null, bhg.map(function (q) { return q.t; }).concat(14)) + 2 * PAD;
          arahan.push({ y: y, h: h, sel: bhg.map(function (q) { return { x: q.s.x, w: q.s.w, kelabu: q.s.kelabu, b: q.b }; }) }); y += h;
          var baki = sel.some(function (s) { return s.b.length; }); if (baki) baharu();
        } while (baki);
      });
    });
    var hasil = [];
    halaman.forEach(function (hl, i) {
      rantai = rantai.then(function () {
        x.setTransform(SKALA, 0, 0, SKALA, 0, 0); x.fillStyle = "#fff"; x.fillRect(0, 0, L, T);
        hl.forEach(function (r) {
          r.sel.forEach(function (s) {
            if (s.kelabu) { x.fillStyle = "#eee"; x.fillRect(s.x, r.y, s.w, r.h); }
            x.strokeStyle = "#000"; x.lineWidth = 0.6; x.strokeRect(s.x, r.y, s.w, r.h);
            var yy = r.y + PAD; s.b.forEach(function (b) { lukisBaris(x, b, s.x + PAD, s.w - 2 * PAD, yy); yy += b.h; });
          });
        });
        if (siapHalaman) siapHalaman(i + 1, halaman.length);
        return kelabu4(x.getImageData(0, 0, c.width, c.height)).then(function (g) { hasil.push(g); });
      });
    });
    return rantai.then(function () { return { lebar: c.width, tinggi: c.height, imej: hasil }; });
  }
  function kelabu4(im) { // 16 tona kelabu, dimampatkan: kecil dan huruf kekal tajam
    var a = im.data, w = im.width, h = im.height, baris = Math.ceil(w / 2), o = new Uint8Array(baris * h);
    for (var y = 0, p = 0; y < h; y++) for (var i = 0; i < w; i++, p += 4) { var g = Math.round((a[p] * 3 + a[p + 1] * 6 + a[p + 2]) / 170); o[y * baris + (i >> 1)] |= i & 1 ? g : g << 4; }
    if (!window.CompressionStream) return Promise.resolve({ b: o, mampat: false });
    return new Response(new Blob([o]).stream().pipeThrough(new CompressionStream("deflate"))).arrayBuffer().then(function (z) { return { b: new Uint8Array(z), mampat: true }; });
  }

  // ---------- Tulis fail PDF ----------
  window.RPHPDF = function (html, siapHalaman) {
    return lukis(html, siapHalaman).then(function (r) {
      var e = new TextEncoder(), bah = [], jarak = 0, letak = [], n = r.imej.length;
      function tulis(s) { var b = typeof s === "string" ? e.encode(s) : s; bah.push(b); jarak += b.length; }
      function objek(i, isi, strim) { letak[i] = jarak; tulis(i + " 0 obj\n" + isi); if (strim) { tulis("\nstream\n"); tulis(strim); tulis("\nendstream"); } tulis("\nendobj\n"); }
      tulis("%PDF-1.5\n%\u00e2\u00e3\n");
      objek(1, "<< /Type /Catalog /Pages 2 0 R >>");
      objek(2, "<< /Type /Pages /Count " + n + " /Kids [" + r.imej.map(function (x, i) { return (3 + i * 3) + " 0 R"; }).join(" ") + "] >>");
      r.imej.forEach(function (im, i) {
        var a = 3 + i * 3, lukisan = e.encode("q " + L + " 0 0 " + T + " 0 0 cm /I Do Q");
        objek(a, "<< /Type /Page /Parent 2 0 R /MediaBox [0 0 " + L + " " + T + "] /Resources << /XObject << /I " + (a + 2) + " 0 R >> >> /Contents " + (a + 1) + " 0 R >>");
        objek(a + 1, "<< /Length " + lukisan.length + " >>", lukisan);
        objek(a + 2, "<< /Type /XObject /Subtype /Image /Width " + r.lebar + " /Height " + r.tinggi + " /ColorSpace /DeviceGray /BitsPerComponent 4" + (im.mampat ? " /Filter /FlateDecode" : "") + " /Length " + im.b.length + " >>", im.b);
      });
      var mula = jarak, bil = 3 + n * 3;
      tulis("xref\n0 " + bil + "\n0000000000 65535 f \n"); for (var i = 1; i < bil; i++) tulis(("000000000" + letak[i]).slice(-10) + " 00000 n \n");
      tulis("trailer\n<< /Size " + bil + " /Root 1 0 R >>\nstartxref\n" + mula + "\n%%EOF\n");
      return new Blob(bah, { type: "application/pdf" });
    });
  };
})();
