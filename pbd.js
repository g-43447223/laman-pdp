/* =====================================================================
   Laman PdP: rekod PBD Pendidikan Islam (Mod Guru sahaja).
   Bidang & tafsiran TP diringkaskan daripada DSKP KSSR (Semakan 2017)
   Pendidikan Islam Tahun 4, 5 dan 6. Data murid TIDAK disimpan dalam pelayar.
   ===================================================================== */
(function () {
  "use strict";
  var P = window.PDP, esc = P.esc, v = P.v, U = null, D = null, kelas = "";
  var BIDANG = [["Al-Quran: Bacaan", "Bacaan", "b"], ["Al-Quran: Hafazan", "Hafazan", "b"], ["Al-Quran: Kefahaman", "Faham", "k"], ["Hadis", "Hadis", "k"],
    ["Akidah", "Akidah", "k"], ["Ibadah", "Ibadah", "k"], ["Sirah", "Sirah", "k"], ["Adab", "Adab", "k"], ["Jawi", "Jawi", "j"]];
  var RUBRIK = {
    b: ["Dengan bimbingan", "Betul", "Betul, lancar dan bertajwid", "Seperti TP3, serta diamalkan", "Diamalkan secara beradab", "Diamalkan secara beradab dan istiqamah"],
    k: ["Ingat perkara asas", "Faham", "Boleh mengaplikasi", "Boleh menganalisis dan mengamalkan", "Boleh menilai, amal secara beradab", "Boleh merumus, amal secara beradab dan istiqamah"],
    j: ["Dengan bimbingan", "Betul", "Betul dan tepat", "Betul, tepat dan kemas", "Seperti TP4, dan dibudayakan", "Seperti TP4, dan dicontohi"],
    s: ["Tahu perkara asas", "Faham dan boleh menjelaskan", "Boleh menggunakan dalam satu situasi", "Mengamalkan kemahiran", "Mengamal dalam situasi baharu, beradab", "Mengamal dalam situasi baharu, beradab dan istiqamah"]
  };
  var KAEDAH = ["Pemerhatian", "Lisan", "Penulisan"], TEMPOH = ["Pertengahan tahun", "Akhir tahun"];
  // Prasekolah: empat Standard Prestasi sahaja, TP1 hingga TP3 (Kurikulum Prasekolah 2026)
  var BIDANG_PRA = [["Al-Quran: Hafazan", "Hafazan", "p"], ["Ibadah", "Ibadah", "p"], ["Akidah", "Akidah", "p"], ["Adab", "Adab", "p"]], AM_PRA = ["Boleh menyatakan perkara yang dipelajari", "Boleh menerangkan perkara yang dipelajari", "Boleh melakukannya dengan beradab"];
  function kelasPra(k) { return (P.data().Kelas || []).some(function (r) { return v(r, "Kelas") === k && /pra/i.test(v(r, "Tahun")); }); }
  function muridPra(ms) { return ms.length > 0 && ms.every(function (m) { return kelasPra(v(m, "Kelas")); }); }
  function bidangKelas(pra) { return pra ? BIDANG_PRA : BIDANG; }
  function tafsir(b, pra) { return pra ? window.PRA.rubrik[b] : RUBRIK[jenis(b)]; }
  function jenis(b) { return (BIDANG.filter(function (x) { return x[0] === b; })[0] || [0, 0, "k"])[2]; }

  // ---------- Data ----------
  function sesi() { return P.tetapan("sesi") || String(new Date().getFullYear()); }
  function rekod() { return ((D && D.Rekod) || []).filter(function (r) { return r.Sesi === sesi(); }); }
  function masa(r) { var d = P.keTarikh(r.Tarikh); return isNaN(d) ? 0 : +d; }
  function susun(a, b) { return masa(a) - masa(b) || a._r - b._r; }
  function rekodMurid(id, b) { return rekod().filter(function (r) { return r.MuridID === id && (!b || r.Bidang === b); }).sort(susun); }
  function terkini(id, b) { var x = rekodMurid(id, b).filter(function (r) { return r.TP; }); return x.length ? x[x.length - 1].TP : ""; }
  function muridKelas(k) { return (P.data().Murid || []).filter(function (m) { return v(m, "ID") && (!k || k.indexOf(v(m, "Kelas")) >= 0); }); }
  function cariMurid(id) { return muridKelas().filter(function (m) { return v(m, "ID") === id; })[0]; }
  function semuaKelas() { return (P.data().Kelas || []).map(function (k) { return v(k, "Kelas"); }).filter(Boolean); }
  function keseluruhan(id, t) { return ((D && D.Keseluruhan) || []).filter(function (r) { return r.Sesi === sesi() && r.MuridID === id && r.Tempoh === t; })[0]; }
  function tpAkhir(id) { var a = keseluruhan(id, TEMPOH[1]), b = keseluruhan(id, TEMPOH[0]); return (a && a.TP) || (b && b.TP) || ""; }
  function cadangan(id) { // median TP terkini setiap bidang; panduan sahaja, guru yang menentukan
    var m = cariMurid(id), x = bidangKelas(m && muridPra([m])).map(function (b) { return +terkini(id, b[0]); }).filter(Boolean).sort();
    return x.length ? String(x[Math.floor((x.length - 1) / 2)]) : "";
  }
  function pil(tp) { return tp ? '<i class="tp tp' + tp + '">' + tp + "</i>" : '<i class="tp kosong">–</i>'; }

  // ---------- Bahagian borang ----------
  function pilih(n, o, nilai, awal) {
    return '<select name="' + n + '"><option value="">' + (awal || "Pilih…") + "</option>" + o.map(function (x) {
      var a = x.push ? x : [x, x]; return '<option value="' + esc(a[0]) + '"' + (a[0] === nilai ? " selected" : "") + ">" + esc(a[1]) + "</option>";
    }).join("") + "</select>";
  }
  function medan(l, isi, bantu) { return '<label class="medan"><span>' + l + "</span>" + isi + (bantu ? "<small>" + bantu + "</small>" : "") + "</label>"; }
  function radio(n, nilai, pra) {
    return '<span class="tp-pilih" role="radiogroup">' + ["", "1", "2", "3", "4", "5", "6"].slice(0, pra ? 4 : 7).map(function (x) {
      return '<label class="tp' + (x || "0") + '"><input type="radio" name="' + n + '" value="' + x + '"' + (x === (nilai || "") ? " checked" : "") + ' aria-label="' + (x ? "TP" + x : "Belum") + '"><b>' + (x || "–") + "</b></label>";
    }).join("") + "</span>";
  }
  function senaraiTP(a) { return '<details class="rubrik"><summary>Panduan TP1 hingga TP' + a.length + '</summary><ol>' + a.map(function (x) { return "<li>" + esc(x) + "</li>"; }).join("") + "</ol></details>"; }
  function rubrik(j) { return senaraiTP(RUBRIK[j]); }
  function namaBidang(b) { return [b[0], b[0]]; }

  // ---------- Rekod TP untuk ramai murid sekali gus ----------
  // o: { murid, bidang, tugasan, id (TugasanID), rekod (edit satu rekod), selepas }
  function borangNilai(o) {
    if (!o.murid.length) { U.beritahu("Tambah nama murid dahulu di tab Kelas."); return; }
    var id = U.op(), pra = muridPra(o.murid), r = o.rekod || {}, tajuk = o.id ? "Nilai: " + o.tugasan : o.murid.length === 1 ? v(o.murid[0], "Nama Murid") : "Rekod TP " + o.kelas;
    function lama(m, b) { return o.rekod || (o.id && rekodMurid(v(m, "ID"), b).filter(function (x) { return x.TugasanID === o.id; })[0]) || {}; }
    var satu = o.id && rekod().filter(function (x) { return x.TugasanID === o.id; })[0] || r;
    U.buka(tajuk,
      medan("Bidang *", pilih("Bidang", bidangKelas(pra).map(namaBidang), o.bidang)) + '<div class="rubrik-t"></div>' +
      '<div class="dua">' + medan("Tarikh *", '<input type="date" name="Tarikh" value="' + esc(U.iso(satu.Tarikh || o.tarikh)) + '">') +
      medan("Kaedah", pilih("Kaedah", KAEDAH, satu.Kaedah)) + "</div>" +
      (o.id ? "" : medan("Tugasan / aktiviti", '<input name="Tugasan" value="' + esc(r.Tugasan || "") + '" placeholder="Contoh: Bacaan Surah Al-Kauthar">')) +
      medan("Standard Pembelajaran", '<input name="Standard" value="' + esc(satu.Standard || o.standard || "") + '" placeholder="Contoh: ' + (pra ? "PI 1.1.3" : "3.1.2") + '">', "Pilihan. Ikut kod dalam DSKP.") +
      (o.murid.length > 1 ? '<div class="nilai-baris semua"><b>Semua murid</b>' + radio("semua", "", pra) + "</div>" : "") +
      '<div class="nilai"></div>' +
      (o.murid.length === 1 ? medan("Catatan", '<textarea name="Catatan" rows="2">' + esc(lama(o.murid[0], o.bidang).Catatan || "") + "</textarea>") : ""),
      "Simpan", function (f) {
        var b = f.elements.Bidang.value;
        if (!b) throw new Error("Sila pilih bidang.");
        if (!f.elements.Tarikh.value) throw new Error("Sila isi tarikh.");
        var senarai = [];
        o.murid.forEach(function (m, i) {
          var x = lama(m, b), tp = f.elements["tp" + i].value, mk = f.elements["mk" + i].value.trim();
          if (mk && !(+mk >= 0 && +mk <= 100)) { f.elements["mk" + i].focus(); throw new Error("Markah mesti 0 hingga 100."); }
          if (!tp && !mk && !x.ID) return;
          var d = { MuridID: v(m, "ID"), Bidang: b, TP: tp, Markah: mk, Tarikh: f.elements.Tarikh.value, Kaedah: f.elements.Kaedah.value, Standard: f.elements.Standard.value,
            Tugasan: o.id ? o.tugasan : f.elements.Tugasan.value, TugasanID: o.id || x.TugasanID || "" };
          if (x.ID) { d.ID = x.ID; if (tp || mk) d.Gambar = x.Gambar; }
          if (f.elements.Catatan) d.Catatan = f.elements.Catatan.value;
          senarai.push(d);
        });
        if (!senarai.length) throw new Error("Pilih TP untuk sekurang-kurangnya seorang murid.");
        return U.hantar({ aksi: "nilai", op: id, senarai: senarai }).then(function (r) { U.selesai(r, false, "TP disimpan"); if (o.selepas) setTimeout(o.selepas, 50); });
      });
    var f = document.querySelector("dialog.borang form"), kotak = f.querySelector(".nilai");
    function isi() { // tugasan yang sama boleh dinilai dalam lebih daripada satu bidang
      var b = f.elements.Bidang.value;
      f.querySelector(".rubrik-t").innerHTML = o.kriteria ? senaraiTP(o.kriteria) : b ? senaraiTP(tafsir(b, pra)) : "";
      kotak.innerHTML = o.murid.map(function (m, i) {
        var x = lama(m, b);
        return '<div class="nilai-baris"><b>' + esc(v(m, "Nama Murid")) + "</b>" + radio("tp" + i, x.TP, pra) +
          '<input class="mk" name="mk' + i + '" inputmode="decimal" placeholder="Markah" aria-label="Markah" value="' + esc(x.Markah || "") + '"></div>';
      }).join("");
    }
    f.elements.Bidang.onchange = isi; isi();
    f.addEventListener("change", function (ev) {
      if (ev.target.name === "semua") o.murid.forEach(function (m, i) { f.elements["tp" + i].value = ev.target.value; });
    });
  }

  // ---------- TP keseluruhan ----------
  function borangKeseluruhan(k) {
    var ms = muridKelas([k]), id = U.op(), pra = kelasPra(k); if (!ms.length) return;
    U.buka("TP keseluruhan " + k, "<p>Guru menentukan TP keseluruhan secara holistik. <b>Cadangan</b> hanyalah nilai tengah TP terkini setiap bidang.</p>" +
      medan("Tempoh", '<select name="Tempoh">' + TEMPOH.map(function (t) { return "<option>" + t + "</option>"; }).join("") + "</select>") + (pra ? senaraiTP(AM_PRA) : rubrik("s")) +
      '<button type="button" class="btn ghost wide guna-cadang">Isi yang kosong dengan cadangan</button><div class="nilai"></div>', "Simpan", function (f) {
      var t = f.elements.Tempoh.value, senarai = [];
      ms.forEach(function (m, i) {
        var x = keseluruhan(v(m, "ID"), t), tp = f.elements["tp" + i].value;
        if (tp !== ((x && x.TP) || "")) senarai.push({ MuridID: v(m, "ID"), Tempoh: t, TP: tp, Ulasan: (x && x.Ulasan) || "" });
      });
      if (!senarai.length) throw new Error("Tiada perubahan untuk disimpan.");
      return U.hantar({ aksi: "keseluruhan", op: id, senarai: senarai }).then(function (r) { U.selesai(r, false, "TP keseluruhan disimpan"); });
    });
    var f = document.querySelector("dialog.borang form");
    function isi() {
      f.querySelector(".nilai").innerHTML = ms.map(function (m, i) {
        var x = keseluruhan(v(m, "ID"), f.elements.Tempoh.value), c = cadangan(v(m, "ID"));
        return '<div class="nilai-baris"><b>' + esc(v(m, "Nama Murid")) + (c ? " <small>cadangan " + c + "</small>" : "") + "</b>" + radio("tp" + i, x && x.TP, pra) + "</div>";
      }).join("");
    }
    f.elements.Tempoh.onchange = isi; isi();
    f.querySelector(".guna-cadang").onclick = function () { ms.forEach(function (m, i) { if (!f.elements["tp" + i].value) f.elements["tp" + i].value = cadangan(v(m, "ID")); }); };
  }

  // ---------- Profil seorang murid ----------
  function profil(id) {
    var m = cariMurid(id), op = U.op(), pra = m && muridPra([m]); if (!m) return;
    var rs = rekodMurid(id).reverse(), c = cadangan(id), gambar = [];
    rs.forEach(function (r) { (r.Gambar || "").split(" ").forEach(function (g) { if (/^https?:/.test(g) && gambar.indexOf(g) < 0) gambar.push(g); }); });
    U.buka(v(m, "Nama Murid"), "<p>" + esc(v(m, "Kelas")) + " · Sesi " + esc(sesi()) + "</p>" + '<div class="ringkas">' + bidangKelas(pra).map(function (b) {
      var j = rekodMurid(id, b[0]).filter(function (r) { return r.TP; }).map(function (r) { return r.TP; });
      return "<div><span>" + esc(b[0]) + "</span><small>" + (j.length > 1 ? j.slice(-5).join(" → ") : "") + "</small>" + pil(j[j.length - 1]) + "</div>";
    }).join("") + "</div>" +
      (gambar.length ? '<div class="pra-baris">' + gambar.map(function (g) { return '<a href="' + esc(g) + '" target="_blank" rel="noopener"><img class="pra" src="' + esc(P.gambarURL(g)) + '" alt="Hasil kerja"></a>'; }).join("") + "</div>" : "") +
      '<h4>TP keseluruhan</h4><p class="kecil">' + (c ? "Cadangan TP" + c + " (nilai tengah bidang). " : "") + "Ditentukan oleh guru.</p>" + TEMPOH.map(function (t, i) {
        var x = keseluruhan(id, t) || {};
        return '<div class="nilai-baris"><b>' + t + "</b>" + radio("k" + i, x.TP, pra) + '</div><label class="medan"><textarea name="u' + i + '" rows="2" aria-label="Ulasan ' + t + '" placeholder="Ulasan guru">' + esc(x.Ulasan || "") + "</textarea></label>";
      }).join("") + "<h4>Sejarah rekod (" + rs.length + ')</h4><div class="sejarah"></div>', "Simpan keseluruhan", function (f) {
      var s = [];
      TEMPOH.forEach(function (t, i) {
        var x = keseluruhan(id, t) || {}, tp = f.elements["k" + i].value, u = f.elements["u" + i].value.trim();
        if (tp !== (x.TP || "") || u !== (x.Ulasan || "")) s.push({ MuridID: id, Tempoh: t, TP: tp, Ulasan: u });
      });
      if (!s.length) throw new Error("Tiada perubahan untuk disimpan.");
      return U.hantar({ aksi: "keseluruhan", op: op, senarai: s }).then(function (r) { U.selesai(r, false, "Disimpan"); });
    });
    var h = document.querySelector("dialog.borang .sejarah"), semula = function () { profil(id); };
    if (!rs.length) h.innerHTML = '<p class="kecil">Belum ada rekod.</p>';
    rs.forEach(function (r) {
      var el = document.createElement("div"); el.className = "sj";
      el.innerHTML = pil(r.TP) + "<span><b>" + esc(r.Tugasan || r.Bidang) + "</b><small>" + esc([r.Bidang, r.Standard, P.tarikh(r.Tarikh), r.Kaedah, r.Markah ? r.Markah + "%" : "", r.Catatan].filter(Boolean).join(" · ")) + "</small></span>";
      var a = document.createElement("span"); a.className = "alat";
      a.appendChild(U.butang("✏️", "Edit rekod", "ikon-guru", function () { tutup(); borangNilai({ murid: [m], bidang: r.Bidang, rekod: r, selepas: semula }); }));
      a.appendChild(U.butang("🗑️", "Padam rekod", "ikon-guru", function () {
        var op2 = U.op(); tutup();
        U.buka("Padam rekod?", "<p>" + esc(r.Bidang) + (r.TP ? ", TP" + r.TP : "") + (r.Tugasan ? " untuk \"" + esc(r.Tugasan) + "\"" : "") + " akan dipadam.</p>", "Padam", function () {
          return U.hantar({ aksi: "nilai", op: op2, senarai: [{ ID: r.ID, MuridID: id, Bidang: r.Bidang, TP: "", Markah: "" }] }).then(function (x) { U.selesai(x, false, "Rekod dipadam"); setTimeout(semula, 50); });
        }, true);
      }));
      el.appendChild(a); h.appendChild(el);
    });
    var cetakan = U.butang("🖨️ Cetak laporan murid", "Cetak laporan murid", "btn-guru kecil", function () { cetak(laporan(m)); });
    h.parentNode.insertBefore(cetakan, h.nextSibling);
  }
  function tutup() { document.querySelector("dialog.borang").close(); }

  // ---------- Cetak & muat turun ----------
  var bukaAnalisis = false;
  function cetak(html) {
    var c = document.createElement("div"); c.id = "cetak"; c.innerHTML = html; document.body.appendChild(c); document.body.classList.add("cetak-on");
    var siap = function () { document.body.classList.remove("cetak-on"); c.remove(); window.removeEventListener("afterprint", siap); };
    window.addEventListener("afterprint", siap); window.print();
  }
  function kepala(t) { return "<h2>" + esc(t) + "</h2><p>" + esc(P.tetapan("sekolah")) + " · Pendidikan Islam · Sesi " + esc(sesi()) + "</p>"; }
  function kaki() { return '<p class="tt">Guru: ' + esc(P.tetapan("nama_guru")) + "<br>Tarikh: " + esc(P.tarikh(new Date())) + "</p>"; }
  function laporan(m) {
    var id = v(m, "ID"), pra = muridPra([m]);
    return kepala("Laporan PBD Murid") + "<p><b>" + esc(v(m, "Nama Murid")) + "</b><br>" + esc(v(m, "Kelas")) + "</p><table><tr><th>Bidang</th><th>TP</th><th>Tafsiran ringkas</th></tr>" + bidangKelas(pra).map(function (b) {
      var tp = terkini(id, b[0]); return "<tr><td>" + esc(b[0]) + "</td><td>" + (tp || "–") + "</td><td>" + (tp ? tafsir(b[0], pra)[tp - 1] || "" : "") + "</td></tr>";
    }).join("") + TEMPOH.map(function (t) { var x = keseluruhan(id, t); return x ? "<tr><td><b>Keseluruhan (" + t + ")</b></td><td><b>" + (x.TP || "–") + "</b></td><td>" + esc(x.Ulasan) + "</td></tr>" : ""; }).join("") + "</table>" + kaki();
  }
  function jadual(k) {
    var BIDANG = bidangKelas(kelasPra(k)); return [["Nama"].concat(BIDANG.map(function (b) { return b[0]; }), "Pertengahan tahun", "Akhir tahun")].concat(muridKelas([k]).map(function (m) {
      var id = v(m, "ID"); return [v(m, "Nama Murid")].concat(BIDANG.map(function (b) { return terkini(id, b[0]); }), TEMPOH.map(function (t) { return (keseluruhan(id, t) || {}).TP || ""; }));
    }));
  }
  function muatTurun(k) {
    var csv = "\ufeff" + jadual(k).map(function (r) { return r.map(function (x) { return '"' + String(x).replace(/^[=+@-]/, "'$&").replace(/"/g, '""') + '"'; }).join(","); }).join("\r\n");
    var a = document.createElement("a"); a.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" })); a.download = "PBD " + k + " " + sesi() + ".csv"; a.click();
    setTimeout(function () { URL.revokeObjectURL(a.href); }, 5000);
  }

  // ---------- Papan PBD di tab Pentaksiran ----------
  function papar(selepas) {
    if (!D) return false;
    var ks = semuaKelas(); if (ks.indexOf(kelas) < 0) kelas = ks.filter(function (k) { return muridKelas([k]).length; })[0] || ks[0] || "";
    var BIDANG = bidangKelas(kelasPra(kelas)), ms = muridKelas([kelas]), el = document.createElement("section"); el.className = "pbd";
    el.innerHTML = '<div class="group-title">Rekod PBD murid</div><div class="chips">' + ks.map(function (k) { return '<button class="chip' + (k === kelas ? " on" : "") + '" data-kelas-pbd="' + esc(k) + '">' + esc(k) + "</button>"; }).join("") + "</div>" +
      (!ms.length ? '<div class="empty">Belum ada murid dalam kelas ini. Tambah nama di tab <b>Kelas</b> dahulu.</div>' :
      '<p class="kecil">Tekan <b>nama bidang</b> untuk seluruh kelas, atau <b>petak</b> untuk seorang murid.</p>' +
      '<div class="pbd-skrol"><table class="pbd-t"><thead><tr><th>Murid</th>' + BIDANG.map(function (b, i) { return '<th><button data-b="' + i + '" title="' + esc(b[0]) + '">' + (b[0].indexOf("Al-Quran") === 0 ? "<small>Al-Quran</small>" : "") + b[1] + "</button></th>"; }).join("") + '<th><button data-b="s">TP<small>Keseluruhan</small></button></th></tr></thead><tbody>' +
      ms.map(function (m, i) {
        var id = v(m, "ID");
        return '<tr><th><button data-m="' + i + '">' + esc(v(m, "Nama Murid")) + "</button></th>" + BIDANG.map(function (b, j) { return '<td><button data-m="' + i + '" data-j="' + j + '" aria-label="' + esc(v(m, "Nama Murid") + ", " + b[0]) + '">' + pil(terkini(id, b[0])) + "</button></td>"; }).join("") +
          '<td><button data-m="' + i + '" aria-label="Keseluruhan">' + pil(tpAkhir(id)) + "</button></td></tr>";
      }).join("") + '</tbody></table></div><details class="cls analisis-lipat"' + (bukaAnalisis ? " open" : "") + '><summary>📈 <span>Analisis ' + esc(kelas) + '</span></summary><div class="analisis">' + BIDANG.map(function (b) {
        var x = ms.map(function (m) { return +terkini(v(m, "ID"), b[0]); }).filter(Boolean), n = x.filter(function (t) { return t >= 3; }).length;
        return "<div><span>" + esc(b[0]) + '</span><span class="jalur">' + (BIDANG === BIDANG_PRA ? [1, 2, 3] : [1, 2, 3, 4, 5, 6]).map(function (t) { var c = x.filter(function (y) { return y === t; }).length; return c ? '<i class="tp' + t + '" style="flex:' + c + '" title="TP' + t + ": " + c + ' murid">' + c + "</i>" : ""; }).join("") +
          "</span><small>" + (x.length ? n + "/" + x.length + (BIDANG === BIDANG_PRA ? " TP3" : " TP3 ke atas") : "Belum dinilai") + "</small></div>";
      }).join("") + '</div></details><div class="pbd-alat"></div>');
    var an = el.querySelector(".analisis-lipat"); if (an) an.ontoggle = function () { bukaAnalisis = an.open; };
    selepas.insertAdjacentElement("beforebegin", el);
    var ins = document.createElement("section"); ins.className = "pbd"; el.insertAdjacentElement("afterend", ins); window.INS.papar(ins);
    var alat = el.querySelector(".pbd-alat");
    if (alat) {
      alat.appendChild(U.butang("⬇️ Muat turun Excel", "Muat turun rekod kelas", "btn-guru kecil", function () { muatTurun(kelas); }));
      alat.appendChild(U.butang("🖨️ Cetak kelas", "Cetak rekod kelas", "btn-guru kecil", function () {
        var j = jadual(kelas); cetak(kepala("Rekod PBD " + kelas) + '<table class="kelas-t">' + j.map(function (r, i) { return "<tr>" + r.map(function (x) { return i ? "<td>" + esc(x || "–") + "</td>" : "<th>" + esc(x) + "</th>"; }).join("") + "</tr>"; }).join("") + "</table>" + kaki());
      }));
    }
    el.onclick = function (ev) {
      var b = ev.target.closest("button"); if (!b) return;
      if (b.dataset.kelasPbd) { kelas = b.dataset.kelasPbd; P.papar(); return; }
      if (b.dataset.b === "s") return borangKeseluruhan(kelas);
      if (b.dataset.b) return borangNilai({ murid: ms, kelas: kelas, bidang: BIDANG[b.dataset.b][0] });
      var m = ms[b.dataset.m]; if (b.dataset.j) borangNilai({ murid: [m], kelas: kelas, bidang: BIDANG[b.dataset.j][0] }); else profil(v(m, "ID"));
    };
    return ms.length > 0;
  }

  // ---------- Sambungan dengan borang Hasil Kerja ----------
  P.cetak = cetak;
  window.PBD = {
    bidang: BIDANG.map(function (b) { return b[0]; }),
    set: function (d) { D = d || null; }, sambung: function (u) { U = u; }, papar: papar, murid: profil,
    bilTugasan: function (id) { var s = {}; rekod().forEach(function (r) { if (r.TugasanID === id && (r.TP || r.Markah)) s[r.MuridID] = 1; }); return Object.keys(s).length; },
    sesi: sesi, kelasKini: function () { return kelas; },
    tpTugasan: function (id, m) { var r = rekod().filter(function (x) { return x.TugasanID === id && x.MuridID === m; })[0]; return (r && r.TP) || ""; },
    nilaiInstrumen: function (o) { o.murid = muridKelas([o.kelas]); borangNilai(o); },
    pilihKelas: function (k) { if (k) kelas = k; },
    mula: function () { borangNilai({ murid: muridKelas([kelas]), kelas: kelas, bidang: "" }); },
    nilaiTugasan: function (r) {
      var ks = P.kelasBaris(r);
      borangNilai({ murid: muridKelas(ks), kelas: ks.join(", "), bidang: v(r, "Bidang"), tugasan: v(r, "Tajuk"), id: v(r, "ID"), tarikh: v(r, "Tarikh") });
    },
    medanMurid: function () {
      var ks = semuaKelas();
      return '<fieldset class="medan kotak"><legend>Hasil kerja seorang murid? (pilihan)</legend><select name="_murid" aria-label="Murid"><option value="">Seluruh kelas / nilai kemudian</option>' + ks.map(function (k) {
        return '<optgroup label="' + esc(k) + '">' + muridKelas([k]).map(function (m) { return '<option value="' + esc(v(m, "ID")) + '">' + esc(v(m, "Nama Murid")) + "</option>"; }).join("") + "</optgroup>";
      }).join("") + "</select>" + radio("_tp", "") + '<div class="dua"><input name="_markah" inputmode="decimal" placeholder="Markah (0-100)" aria-label="Markah">' + pilih("_kaedah", KAEDAH, "Penulisan", "Kaedah") +
        "</div><small>Nama, TP dan markah masuk ke rekod sulit sahaja, tidak dipaparkan kepada umum. Untuk nilai seluruh kelas, simpan dahulu, kemudian tekan 📊 pada hasil itu.</small></fieldset>";
    },
    bacaMurid: function (f) {
      var id = f.elements._murid.value, tp = f.elements._tp.value, mk = f.elements._markah.value.trim();
      if (!id) { if (tp || mk) throw new Error("Pilih nama murid untuk TP atau markah ini."); return undefined; }
      if (!tp && !mk) throw new Error("Pilih TP atau isi markah untuk murid ini.");
      if (mk && !(+mk >= 0 && +mk <= 100)) throw new Error("Markah mesti 0 hingga 100.");
      if (+tp > 3 && muridPra([cariMurid(id)])) throw new Error("Prasekolah menggunakan TP1 hingga TP3 sahaja.");
      var k = v(cariMurid(id), "Kelas"), ada = [].filter.call(f.elements, function (x) { return x.name === "Kelas" && x.checked; }).map(function (x) { return x.value; });
      if (P.kelasBaris({ Kelas: ada.join(", ") }).indexOf(k) < 0) throw new Error("Murid ini dalam kelas " + k + ". Pilih kelas itu juga.");
      return { MuridID: id, TP: tp, Markah: mk, Kaedah: f.elements._kaedah.value };
    }
  };
})();
