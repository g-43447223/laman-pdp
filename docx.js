/* Tukar dokumen laman (jadual, perenggan, Jawi) kepada fail Word .docx sebenar, supaya boleh dilihat terus dalam Google Drive dan Classroom. */
(function () {
  "use strict";
  var ARAB = /[\u0600-\u06ff\u0750-\u077f\u08a0-\u08ff\ufb50-\ufdff\ufe70-\ufefc]/;
  function x(s) { return String(s).replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/g, "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;"); }
  function larian(teks, tebal, rtl) { // teks Jawi dan Rumi dalam larian berasingan
    return (rtl ? teks.match(/[A-Za-z\u00c0-\u024f][A-Za-z\u00c0-\u024f'\u2019. -]*|[^A-Za-z\u00c0-\u024f]+/g) || [] : [teks]).map(function (s) {
      var a = ARAB.test(s) || (rtl && !/[A-Za-z]/.test(s));
      return "<w:r><w:rPr>" + (tebal ? "<w:b/><w:bCs/>" : "") + (a ? "<w:rtl/>" : "") + '</w:rPr><w:t xml:space="preserve">' + x(s) + "</w:t></w:r>";
    }).join("");
  }
  function perenggan(r, o) { return "<w:p><w:pPr>" + (o.rtl ? "<w:bidi/>" : "") + '<w:spacing w:before="40" w:after="40"/>' + (o.tengah ? '<w:jc w:val="center"/>' : "") + "</w:pPr>" + r + "</w:p>"; }
  function blok(el, o) { // pulangkan senarai perenggan atau jadual di dalam el
    var hasil = [], kini = "";
    function tutup() { if (kini) { hasil.push(perenggan(kini, o)); kini = ""; } }
    (function jalan(n, tebal) {
      [].forEach.call(n.childNodes, function (c) {
        if (c.nodeType === 3) { var t = c.nodeValue.replace(/\s+/g, " "); if (t.trim() || (kini && t)) kini += larian(t, tebal, o.rtl); return; }
        if (c.nodeType !== 1) return;
        var g = c.tagName;
        if (g === "BR") return tutup();
        if (g === "TABLE") { tutup(); hasil.push(jadual(c)); return; }
        if (/^(P|DIV|H[1-6]|LI)$/.test(g)) { tutup(); hasil = hasil.concat(blok(c, { rtl: o.rtl || c.dir === "rtl", tengah: o.tengah })); return; }
        jalan(c, tebal || g === "B" || g === "STRONG" || g === "TH");
      });
    })(el, el.tagName === "TH" || /^H[1-6]$/.test(el.tagName));
    tutup(); return hasil;
  }
  function jadual(t) {
    var L = [2300, 7900];
    return '<w:tbl><w:tblPr><w:tblW w:w="10200" w:type="dxa"/><w:tblBorders>' + ["top", "left", "bottom", "right", "insideH", "insideV"].map(function (s) { return "<w:" + s + ' w:val="single" w:sz="4" w:space="0" w:color="000000"/>'; }).join("") +
      '</w:tblBorders><w:tblLayout w:type="fixed"/><w:tblCellMar><w:left w:w="100" w:type="dxa"/><w:right w:w="100" w:type="dxa"/></w:tblCellMar></w:tblPr><w:tblGrid>' + L.map(function (l) { return '<w:gridCol w:w="' + l + '"/>'; }).join("") + "</w:tblGrid>" +
      [].map.call(t.rows, function (r) {
        return "<w:tr>" + [].map.call(r.cells, function (c, i) {
          var isi = blok(c, { tengah: c.align === "center" }), hujung = isi[isi.length - 1] || "";
          return '<w:tc><w:tcPr><w:tcW w:w="' + (c.colSpan > 1 ? 10200 : L[i]) + '" w:type="dxa"/>' + (c.colSpan > 1 ? '<w:gridSpan w:val="' + c.colSpan + '"/>' : "") + (c.tagName === "TH" ? '<w:shd w:val="clear" w:color="auto" w:fill="EEEEEE"/>' : "") + "</w:tcPr>" + isi.join("") + (/<\/w:p>$/.test(hujung) ? "" : "<w:p/>") + "</w:tc>";
        }).join("") + "</w:tr>";
      }).join("") + "</w:tbl>";
  }
  // ---------- Zip tanpa mampatan ----------
  var JCRC = null;
  function crc(b) {
    if (!JCRC) { JCRC = []; for (var n = 0; n < 256; n++) { var c = n; for (var k = 0; k < 8; k++) c = c & 1 ? 0xedb88320 ^ (c >>> 1) : c >>> 1; JCRC[n] = c >>> 0; } }
    var h = 0xffffffff; for (var i = 0; i < b.length; i++) h = JCRC[(h ^ b[i]) & 255] ^ (h >>> 8); return (h ^ 0xffffffff) >>> 0;
  }
  function zip(fail) {
    var e = new TextEncoder(), bah = [], pusat = [], jarak = 0, saiz = 0;
    function le(a) { var o = []; a.forEach(function (p) { for (var i = 0; i < p[1]; i++) o.push((p[0] >>> (8 * i)) & 255); }); return new Uint8Array(o); }
    fail.forEach(function (f) {
      var n = e.encode(f[0]), b = e.encode(f[1]), umum = [[20, 2], [0x800, 2], [0, 2], [0, 2], [0x5821, 2], [crc(b), 4], [b.length, 4], [b.length, 4], [n.length, 2], [0, 2]];
      bah.push(le([[0x04034b50, 4]].concat(umum)), n, b);
      pusat.push(le([[0x02014b50, 4], [20, 2]].concat(umum, [[0, 2], [0, 2], [0, 2], [0, 4], [jarak, 4]])), n); saiz += 46 + n.length; jarak += 30 + n.length + b.length;
    });
    return new Blob(bah.concat(pusat, [le([[0x06054b50, 4], [0, 2], [0, 2], [fail.length, 2], [fail.length, 2], [saiz, 4], [jarak, 4], [0, 2]])]), { type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document" });
  }
  var W = 'xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"', K = '<?xml version="1.0" encoding="UTF-8" standalone="yes"?>', R = "http://schemas.openxmlformats.org/officeDocument/2006/relationships";
  window.DOCX = function (html) { // html: satu <div> bagi setiap RPH; setiap satu bermula di halaman baharu
    var d = new DOMParser().parseFromString("<body>" + html + "</body>", "text/html"), isi = "";
    [].forEach.call(d.body.children, function (el, i) { isi += (i ? '<w:p><w:pPr><w:pageBreakBefore/><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p>' : "") + blok(el, {}).join(""); });
    return zip([
      ["[Content_Types].xml", K + '<Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>'],
      ["_rels/.rels", K + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + R + '/officeDocument" Target="word/document.xml"/></Relationships>'],
      ["word/_rels/document.xml.rels", K + '<Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="' + R + '/styles" Target="styles.xml"/></Relationships>'],
      ["word/styles.xml", K + "<w:styles " + W + '><w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Arial" w:hAnsi="Arial" w:eastAsia="Arial" w:cs="Arial"/><w:sz w:val="20"/><w:szCs w:val="23"/><w:lang w:val="ms-MY" w:bidi="ar-SA"/></w:rPr></w:rPrDefault></w:docDefaults><w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style></w:styles>'],
      ["word/document.xml", K + "<w:document " + W + "><w:body>" + isi + '<w:p><w:pPr><w:spacing w:before="0" w:after="0" w:line="20" w:lineRule="exact"/></w:pPr></w:p><w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="850" w:right="850" w:bottom="850" w:left="850" w:header="400" w:footer="400" w:gutter="0"/></w:sectPr></w:body></w:document>']
    ]);
  };
})();
