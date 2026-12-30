/* =====================================================================
   Laman PdP: Mod Guru (tambah, edit, padam terus di laman).
   TIDAK PERLU diubah. Aktif apabila PAUTAN_SKRIP diisi dalam tetapan.js.
   ===================================================================== */
(function () {
  "use strict";
  var URL_SKRIP = (window.PAUTAN_SKRIP || "").trim(), KUNCI = "lamanPdP.sesi";
  if (!URL_SKRIP) return;
  var P = window.PDP, esc = P.esc, v = P.v, token = null;
  try { token = localStorage.getItem(KUNCI); } catch (e) {}

  var KELAS = { n: "Kelas", l: "Kelas", j: "kelas", w: 1 }, PAUTAN = { n: "Pautan", l: "Pautan Google Drive", j: "url" };
  var BORANG = {
    DSKP: { nama: "DSKP", m: [{ n: "Tahun", l: "Tahun", j: "tahun", w: 1 }, { n: "Tajuk", l: "Tajuk", w: 1 }, PAUTAN, { n: "Catatan", l: "Catatan" }] },
    RPT: { nama: "RPT", m: [{ n: "Tahun", l: "Tahun", j: "tahun", w: 1 }, { n: "Tajuk", l: "Tajuk", w: 1 }, PAUTAN, { n: "Catatan", l: "Catatan" }] },
    RPH: { nama: "RPH", m: [{ n: "Tarikh", l: "Tarikh", j: "date", w: 1 }, KELAS, { n: "Tajuk", l: "Tajuk", w: 1 }, { n: "Objektif", l: "Objektif", j: "panjang" }, PAUTAN] },
    Jadual: { nama: "Waktu", m: [{ n: "Hari", l: "Hari", j: "pilih", w: 1, o: ["Isnin", "Selasa", "Rabu", "Khamis", "Jumaat", "Sabtu", "Ahad"] },
      { n: "Masa", l: "Masa", w: 1, p: "7:30 - 8:30" }, KELAS, { n: "Subjek", l: "Subjek", w: 1, lalai: "Pendidikan Islam" }, { n: "Catatan", l: "Catatan" }] },
    Kelas: { nama: "Kelas", m: [{ n: "Kelas", l: "Nama kelas", w: 1, p: "4 Bestari" }, { n: "Tahun", l: "Tahun", j: "tahun", w: 1 }, { n: "Guru Kelas", l: "Guru kelas" }, { n: "Catatan", l: "Catatan" }] },
    Murid: { nama: "Murid", m: [{ n: "Kelas", l: "Kelas", j: "satuKelas", w: 1 }, { n: "Nama Murid", l: "Nama murid", w: 1, banyak: 1 }] },
    HasilKerja: { nama: "Hasil kerja", m: [KELAS, { n: "Bidang", l: "Bidang PBD", j: "pilih", o: window.PBD.bidang, w: 1 }, { n: "Unit", l: "Unit", w: 1, j: "cadang", p: "Unit 1: Al-Quran" }, { n: "Tajuk", l: "Tajuk", w: 1 },
      { n: "Tarikh", l: "Tarikh", j: "date", w: 1 }, { n: "Gambar", l: "Gambar", j: "gambar" }, { n: "Penerangan", l: "Penerangan", j: "panjang" }] },
    Pentaksiran: { nama: "Dokumen", m: [KELAS, { n: "Tajuk", l: "Tajuk", w: 1 }, { n: "Jenis", l: "Jenis", j: "cadang", p: "Instrumen" }, PAUTAN, { n: "Catatan", l: "Catatan" }] }
  };
  var PROFIL = [{ n: "nama_guru", l: "Nama guru", w: 1 }, { n: "gambar_guru", l: "Gambar guru", j: "gambar" }, { n: "jawatan", l: "Jawatan" }, { n: "mata_pelajaran", l: "Mata pelajaran" },
    { n: "kelulusan", l: "Kelulusan" }, { n: "pengalaman", l: "Pengalaman" }, { n: "sesi", l: "Sesi" }, { n: "emel", l: "E-mel" }, { n: "kata_aluan", l: "Kata aluan", j: "panjang" },
    { n: "sekolah", l: "Nama sekolah" }, { n: "moto_sekolah", l: "Moto sekolah" }, { n: "alamat_sekolah", l: "Alamat sekolah", j: "panjang" },
    { n: "notis", l: "Amaran kuning (kosongkan untuk buang)", j: "panjang" }];
  var TAB_KOD = { dskp: "DSKP", rpt: "RPT", rph: "RPH", jadual: "Jadual", kelas: "Kelas", hasil: "HasilKerja", pentaksiran: "Pentaksiran" };

  // ---------- Hubungan dengan skrip ----------
  function hantar(q, had) {
    q.token = token;
    var henti = new AbortController(), masa = setTimeout(function () { henti.abort(); }, had || 90000);
    return fetch(URL_SKRIP, { method: "POST", body: JSON.stringify(q), signal: henti.signal }).then(function (r) { return r.json(); })
      .catch(function () { throw new Error("Tiada sambungan. Semak internet dan cuba lagi."); })
      .then(function (r) {
        clearTimeout(masa);
        if (r.ok) return r;
        if (r.kod === "sesi") keluar(true);
        throw new Error(r.ralat || "Tidak berjaya.");
      }, function (e) { clearTimeout(masa); throw e; });
  }
  // Penunjuk di bawah skrin sementara butang Mod Guru belum keluar
  var pil = document.createElement("button"); pil.className = "pil-guru"; pil.hidden = true; pil.setAttribute("role", "status"); document.body.appendChild(pil);
  pil.onclick = function () { if (pil.classList.contains("gagal")) muat(); };
  function penunjuk(s, gagal) { pil.hidden = !s; pil.classList.toggle("gagal", !!gagal); document.body.classList.toggle("guru-muat", !!s); pil.innerHTML = (gagal ? "" : '<i aria-hidden="true"></i>') + esc(s || ""); }
  function muat() {
    P.status("Memuat data terkini…"); penunjuk("Memuatkan Mod Guru…");
    return hantar({ aksi: "semua" }).then(function (r) { penunjuk(""); if (!token) return; window.PBD.set(r.pbd); window.RPH.set(r.rph || [], r.indeks || []); sandaran = r.sandaran || null; P.guna(r.data, true); if (sandaran && Date.now() - sandaran.masa > sandaran.hari * 864e5) sandar(false); }, function (e) { P.status("⚠️ " + e.message); if (token) penunjuk("⚠️ Mod Guru gagal dimuatkan. Tekan untuk cuba lagi", true); else penunjuk(""); });
  }
  // Salinan sandaran fail sulit: seminggu sekali, sendiri, di belakang tabir
  var sandaran = null, sandarStatus = "";
  function sandar(paksa) {
    if (sandarStatus === "sibuk") return;
    sandarStatus = "sibuk"; paparSandaran();
    hantar({ aksi: "sandar", paksa: paksa }).then(function (r) { sandarStatus = ""; if (token) sandaran = r.sandaran; if (paksa) beritahu("Salinan sandaran siap"); },
      function (e) { sandarStatus = "gagal"; if (token) beritahu("Salinan sandaran gagal: " + e.message); }).then(paparSandaran);
  }
  function paparSandaran() {
    var el = document.querySelector(".sandaran"); if (!el || !sandaran) return;
    el.innerHTML = "<span>🛡️ <b>Salinan sandaran</b><small>" + (sandarStatus === "sibuk" ? "Sedang membuat salinan…" : (sandarStatus === "gagal" ? "⚠️ Cubaan terakhir gagal. " : "") +
      (sandaran.masa ? "Terakhir: " + esc(new Date(sandaran.masa).toLocaleDateString("ms-MY", { day: "numeric", month: "short", year: "numeric" })) + ". Dibuat sendiri setiap minggu." : "Belum ada salinan.")) + "</small></span>";
    if (sandarStatus === "sibuk") return;
    el.appendChild(butang("Salin sekarang", "Buat salinan sandaran sekarang", "btn-guru kecil", function () { sandar(true); }));
    if (sandaran.folder) el.appendChild(butang("Buka folder", "Buka folder sandaran dalam Drive", "btn-guru kecil", function () { window.open(sandaran.folder, "_blank", "noopener"); }));
  }
  function keluar(senyap) {
    if (!senyap) hantar({ aksi: "keluar" }).catch(function () {});
    token = null; try { localStorage.removeItem(KUNCI); } catch (e) {}
    penunjuk(""); sandaran = null; sandarStatus = ""; window.PBD.set(null); window.RPH.set(null); window.RPH.hariIni(false); delete P.data().Murid; P.muat = null; P.hias = null; butangMenu(); P.paparSemua();
    if (senyap) { if (d.open) d.close(); beritahu("Sesi tamat. Sila masuk semula."); }
    document.querySelector("#btnReload").click();
  }
  function hidup() { P.muat = muat; P.hias = hias; butangMenu(); return muat(); }

  // ---------- Dialog ----------
  var d = document.createElement("dialog"); d.className = "borang"; document.body.appendChild(d);
  var t = document.createElement("div"); t.className = "toast"; t.setAttribute("role", "status"); document.body.appendChild(t);
  var masaToast;
  function beritahu(s) { t.textContent = s; t.classList.add("on"); clearTimeout(masaToast); masaToast = setTimeout(function () { t.classList.remove("on"); }, 3500); }
  function buka(tajuk, isi, butang, simpan, bahaya) {
    d.innerHTML = '<form><h3>' + esc(tajuk) + "</h3>" + isi + '<p class="ralat" role="alert" hidden></p><div class="kaki">' +
      '<button type="button" class="btn ghost batal">Batal</button><button class="btn simpan' + (bahaya ? " bahaya" : "") + '">' + esc(butang) + "</button></div></form>";
    var f = d.querySelector("form"), b = f.querySelector(".simpan"), r = f.querySelector(".ralat"), sibuk = false;
    f.noValidate = true;
    f.querySelector(".batal").onclick = function () { if (!sibuk) d.close(); };
    d.oncancel = function (ev) { if (sibuk) ev.preventDefault(); };
    f.onsubmit = function (ev) {
      ev.preventDefault(); if (sibuk) return;
      r.hidden = true; sibuk = true; b.disabled = true; b.textContent = "Sebentar…";
      Promise.resolve().then(function () { return simpan(f, function (s) { b.textContent = s; }); }).then(function () { d.close(); }, function (e) { r.textContent = e.message; r.hidden = false; })
        .then(function () { sibuk = false; b.disabled = false; b.textContent = butang; });
    };
    d.showModal();
  }

  // ---------- Medan borang ----------
  function lajur(tab, n) { return (P.data()[tab] || []).map(function (r) { return v(r, n); }).filter(function (x, i, a) { return x && a.indexOf(x) === i; }); }
  function tahunSemua() {
    return ["Prasekolah", "Tahun 4", "Tahun 5", "Tahun 6"].concat(lajur("Kelas", "Tahun")).filter(function (x, i, a) { return a.indexOf(x) === i; }).sort();
  }
  function iso(s) {
    var x = s ? P.keTarikh(s) : new Date(); if (isNaN(x)) return "";
    return x.getFullYear() + "-" + ("0" + (x.getMonth() + 1)).slice(-2) + "-" + ("0" + x.getDate()).slice(-2);
  }
  function pilihan(o, nilai) {
    if (nilai && o.indexOf(nilai) < 0) o = o.concat(nilai);
    return '<option value="">Pilih…</option>' + o.map(function (x) { return "<option" + (x === nilai ? " selected" : "") + ">" + esc(x) + "</option>"; }).join("");
  }
  function medan(m, nilai, tab, baru) {
    var a = ' name="' + esc(m.n) + '"', isi, bantu = "";
    if (m.j === "kelas") {
      var ada = nilai.split(",").map(function (x) { return x.trim(); }).filter(Boolean);
      var o = lajur("Kelas", "Kelas").concat(tahunSemua(), "Semua");
      ada.forEach(function (x) { if (o.indexOf(x) < 0) o.push(x); });
      return '<fieldset class="medan"><legend>' + m.l + ' *</legend><div class="chips">' + o.map(function (x) {
        return '<label class="chip pil"><input type="checkbox"' + a + ' value="' + esc(x) + '"' + (ada.indexOf(x) >= 0 ? " checked" : "") + ">" + esc(x) + "</label>";
      }).join("") + "</div><small>Boleh pilih lebih daripada satu.</small></fieldset>";
    }
    if (m.j === "panjang" || (m.banyak && baru)) {
      isi = "<textarea" + a + ' rows="' + (m.banyak ? 6 : 3) + '">' + esc(nilai) + "</textarea>";
      if (m.banyak) bantu = "Satu nama setiap baris. Boleh tampal senarai terus. Hanya anda yang nampak nama ini.";
    } else if (m.j === "pilih" || m.j === "tahun" || m.j === "satuKelas")
      isi = "<select" + a + ">" + pilihan(m.j === "pilih" ? m.o : m.j === "tahun" ? tahunSemua() : lajur("Kelas", "Kelas"), nilai) + "</select>";
    else if (m.j === "gambar") {
      isi = '<input type="file" accept="image/*"' + a + (tab === "HasilKerja" && baru ? " multiple" : "") + ">";
      if (nilai) isi = '<img class="pra" src="' + esc(P.gambarURL(nilai)) + '" alt="Gambar sekarang">' + isi;
      bantu = (nilai ? "Biarkan kosong untuk kekalkan gambar sekarang. " : "") +
        (tab === "HasilKerja" ? (baru ? "Boleh pilih beberapa gambar sekali gus. " : "") + "Gambar, tajuk dan penerangan boleh dilihat umum, jadi elakkan muka dan nama murid." : "");
    } else {
      isi = "<input" + a + ' type="' + (m.j === "date" ? "date" : "text") + '"' + (m.j === "url" ? ' inputmode="url"' : "") +
        ' value="' + esc(m.j === "date" ? iso(nilai) : nilai) + '" placeholder="' + esc(m.j === "url" ? "https://…" : m.p || "") + '"' + (m.j === "cadang" ? ' list="cadang-' + m.n + '"' : "") + ">";
      if (m.j === "cadang") isi += '<datalist id="cadang-' + m.n + '">' + lajur(tab, m.n).map(function (x) { return '<option value="' + esc(x) + '">'; }).join("") + "</datalist>";
      if (m.j === "url") bantu = "Pastikan fail dikongsi sebagai \"Anyone with the link\".";
    }
    return '<label class="medan"><span>' + esc(m.l) + (m.w ? " *" : "") + "</span>" + isi + (bantu ? "<small>" + bantu + "</small>" : "") + "</label>";
  }
  function bacaBorang(f, ms) {
    var o = {};
    ms.forEach(function (m) {
      if (m.j === "gambar") return;
      var el = [].filter.call(f.elements, function (x) { return x.name === m.n; });
      var n = m.j === "kelas" ? el.filter(function (x) { return x.checked; }).map(function (x) { return x.value; }).join(", ") : el[0].value.trim();
      if (m.w && !n) { el[0] && el[0].focus(); throw new Error("Sila isi: " + m.l + "."); }
      if (m.j === "url" && n && !/^https?:\/\//i.test(n)) { el[0].focus(); throw new Error("Pautan mesti bermula dengan https://"); }
      o[m.n] = n;
    });
    return o;
  }

  // ---------- Gambar: kecilkan dahulu, kemudian muat naik ----------
  function kecilkan(fail) {
    return new Promise(function (ok, gagal) {
      var im = new Image(), u = URL.createObjectURL(fail);
      im.onload = function () {
        var s = Math.min(1, 1600 / Math.max(im.naturalWidth, im.naturalHeight)), c = document.createElement("canvas");
        c.width = Math.round(im.naturalWidth * s); c.height = Math.round(im.naturalHeight * s);
        c.getContext("2d").drawImage(im, 0, 0, c.width, c.height); URL.revokeObjectURL(u);
        var png = fail.type === "image/png" && fail.size < 3e6; // kekalkan latar lutsinar
        ok({ jenis: png ? "image/png" : "image/jpeg", isi: c.toDataURL(png ? "image/png" : "image/jpeg", .85).split(",")[1] });
      };
      im.onerror = function () { URL.revokeObjectURL(u); gagal(new Error("Gambar \"" + fail.name + "\" tidak dapat dibuka. Cuba format JPG.")); };
      im.src = u;
    });
  }
  function muatNaik(f, nama, lapor, siap) { // siap: ingat fail yang sudah dimuat naik jika perlu cuba semula
    var fail = [].slice.call([].filter.call(f.elements, function (x) { return x.name === nama; })[0].files), hasil = [];
    return fail.reduce(function (p, x, i) {
      return p.then(function () {
        var k = x.name + x.size + x.lastModified;
        if (siap[k]) { hasil.push(siap[k]); return; }
        lapor("Gambar " + (i + 1) + "/" + fail.length + "…");
        return kecilkan(x).then(function (g) { return hantar({ aksi: "gambar", nama: x.name, jenis: g.jenis, isi: g.isi }); })
          .then(function (r) { siap[k] = r.pautan; hasil.push(r.pautan); });
      });
    }, Promise.resolve()).then(function () { lapor("Menyimpan…"); return hasil; });
  }
  function op() { return Date.now().toString(36) + Math.random().toString(36).slice(2); }
  function selesai(r, semua, teks) {
    if (r.pbd) window.PBD.set(r.pbd);
    if (r.rph || r.indeks) window.RPH.set(r.rph, r.indeks);
    P.guna(Object.assign({}, P.data(), r.data || {}), semua); beritahu(teks);
  }

  // ---------- Tambah / edit / padam ----------
  function borang(tab, baris, awal) {
    var b = BORANG[tab], baru = !baris, id = op(), siap = {};
    buka((baru ? "Tambah " : "Edit ") + b.nama.toLowerCase().replace(/^(dskp|rpt|rph)$/, function (x) { return x.toUpperCase(); }), b.m.map(function (m) {
      return medan(m, baru ? (awal && awal[m.n]) || m.lalai || "" : v(baris, m.n), tab, baru);
    }).join("") + (baru && tab === "HasilKerja" ? window.PBD.medanMurid() : ""), "Simpan", function (f, lapor) {
      var data = bacaBorang(f, b.m), nilai = baru && tab === "HasilKerja" ? window.PBD.bacaMurid(f) : undefined;
      return (tab === "HasilKerja" ? muatNaik(f, "Gambar", lapor, siap) : Promise.resolve([])).then(function (g) {
        if (!baru) { if (g.length) data.Gambar = g[0]; return hantar({ aksi: "ubah", op: id, tab: tab, r: baris._r, asal: baris, data: data }); }
        var senarai = [data];
        if (tab === "Murid") senarai = data["Nama Murid"].split(/\n/).map(function (x) { return x.replace(/^\s*\d+[.)]\s*/, "").trim(); }).filter(Boolean)
          .map(function (x) { return { Kelas: data.Kelas, "Nama Murid": x }; });
        if (g.length) senarai = g.map(function (x) { return Object.assign({}, data, { Gambar: x }); });
        return hantar({ aksi: "tambah", op: id, tab: tab, senarai: senarai, nilai: nilai });
      }).then(function (r) { selesai(r, false, baru ? "Sudah ditambah" : "Sudah disimpan"); });
    });
  }
  function padam(tab, baris) {
    var nama = v(baris, "Tajuk") || v(baris, "Nama Murid") || (tab === "Jadual" ? v(baris, "Hari") + " " + v(baris, "Masa") : "") || v(baris, "Kelas"), tambahan = "", id = op();
    if (tab === "Kelas") {
      var n = (P.data().Murid || []).filter(function (m) { return v(m, "Kelas") === v(baris, "Kelas"); }).length;
      if (n) tambahan = "<p><b>" + n + " murid</b> dalam kelas ini akan dipadam sekali.</p>";
    }
    buka("Padam?", "<p>\"" + esc(nama) + "\" akan dibuang dari laman dan " + (tab === "Murid" ? "fail sulit" : "Google Sheet") + ".</p>" + tambahan, "Padam", function () {
      return hantar({ aksi: "padam", op: id, tab: tab, r: baris._r, asal: baris }).then(function (r) { selesai(r, false, "Sudah dipadam"); });
    }, true);
  }
  function namaUnit(folder) {
    var rs = [].map.call(folder.querySelectorAll(".work[data-r]"), function (w) { return cari("HasilKerja", w.dataset.r); }), id = op();
    buka("Tukar nama unit", medan({ n: "Unit", l: "Nama unit", w: 1 }, folder.dataset.unit, "HasilKerja") + "<p>" + rs.length + " hasil kerja dalam folder ini akan ikut nama baharu.</p>", "Simpan", function (f) {
      var o = bacaBorang(f, [{ n: "Unit", l: "Nama unit", w: 1 }]);
      return hantar({ aksi: "unit", op: id, unit: o.Unit, baris: rs }).then(function (r) { selesai(r, false, "Nama unit ditukar"); });
    });
  }
  function editProfil() {
    var T = {}, id = op(), siap = {};
    (P.data().Tetapan || []).forEach(function (r) { T[v(r, "Perkara").toLowerCase()] = v(r, "Nilai"); });
    var ms = PROFIL.filter(function (m) { return m.n in T; });
    buka("Edit profil & sekolah", ms.map(function (m) { return medan(m, T[m.n], "Tetapan"); }).join(""), "Simpan", function (f, lapor) {
      var data = bacaBorang(f, ms);
      return ("gambar_guru" in T ? muatNaik(f, "gambar_guru", lapor, siap) : Promise.resolve([])).then(function (g) {
        if (g.length) data.gambar_guru = g[0];
        return hantar({ aksi: "tetapan", op: id, data: data });
      }).then(function (r) { selesai(r, true, "Sudah disimpan"); });
    });
  }
  function cari(tab, r) { return (P.data()[tab] || []).filter(function (x) { return x._r === +r; })[0]; }

  // ---------- Letak butang pada panel ----------
  function butang(teks, label, kelas, fn) {
    var b = document.createElement("span"); // span: kad itu sendiri ialah pautan/butang
    b.className = kelas; b.textContent = teks; b.tabIndex = 0; b.setAttribute("role", "button"); b.setAttribute("aria-label", label);
    var jalan = function (ev) { ev.preventDefault(); ev.stopPropagation(); fn(); };
    b.addEventListener("click", jalan);
    b.addEventListener("keydown", function (ev) { if (ev.key === "Enter" || ev.key === " ") jalan(ev); });
    b.addEventListener("keyup", function (ev) { if (ev.key === " ") ev.preventDefault(); });
    return b;
  }
  var awamBuka = {}; // senarai yang dilihat pelawat: dilipat di hujung tab supaya alat guru sahaja yang kelihatan
  function lipatAwam(kod, panel, bar) {
    var isi = panel.querySelector(".isi-awam"), x = document.createElement("details"), n = isi.querySelectorAll("[data-r]").length;
    x.className = "cls lipat"; x.open = !!awamBuka[kod]; x.innerHTML = "<summary>👁️ <span>" + (kod === "rph" ? "RPH" : "Dokumen") + ' untuk paparan umum</span><span class="n">' + n + " dokumen</span></summary>";
    x.addEventListener("toggle", function () { awamBuka[kod] = x.open; }); x.appendChild(bar); x.appendChild(isi); panel.appendChild(x);
  }
  var ubahKod = ""; // tab yang sedang dalam mod edit atau padam
  function hias(kod) {
    var panel = document.querySelector("#panel"), bar = document.createElement("div"), tab = TAB_KOD[kod];
    bar.className = "bar-guru"; window.RPH.hariIni(kod === "hariini");
    if (kod === "hariini") { terapung.hidden = true; ubahKod = ""; return; }
    if (kod === "profil") bar.appendChild(butang("✏️ Edit profil & sekolah", "Edit profil dan sekolah", "btn-guru", editProfil));
    else bar.appendChild(butang("＋ Tambah " + BORANG[tab].nama, "Tambah " + BORANG[tab].nama, "btn-guru", function () {
      var k = P.kelasDipilih(); borang(tab, null, k ? { Kelas: k } : null);
    }));
    panel.querySelector(".panel-head").insertAdjacentElement("afterend", bar);
    if (kod === "profil" && sandaran) { var sd = document.createElement("div"); sd.className = "sandaran"; bar.insertAdjacentElement("afterend", sd); paparSandaran(); }
    // butang terapung hanya untuk kerja yang paling kerap: rekod TP
    terapung.hidden = true; if (ubahKod !== kod) ubahKod = ""; panel.classList.toggle("ubah", !!ubahKod);
    if (kod === "pentaksiran" && window.PBD.papar(bar)) { terapung.hidden = false; terapung.textContent = "＋ Rekod TP"; terapung.onclick = window.PBD.mula; }
    if (kod === "jadual") bar.appendChild(butang("📷 Baca dari gambar", "Baca jadual dari gambar", "btn-guru gambar", window.JADUAL.mula));
    if (kod === "rph") window.RPH.papar(bar);
    if (kod === "kelas") panel.querySelectorAll('li[data-tab="Murid"]').forEach(function (li) {
      var m = cari("Murid", li.dataset.r); if (!m || !v(m, "ID")) return;
      li.insertBefore(butang("📊", "Profil PBD murid", "pbd-ikon", function () { window.PBD.murid(v(m, "ID")); }), li.firstChild);
    });
    panel.querySelectorAll("[data-r]").forEach(function (el) {
      var tb = el.dataset.tab, r = cari(tb, el.dataset.r); if (!r) return;
      var a = document.createElement("span"); a.className = "alat";
      if (tb === "HasilKerja" && v(r, "ID")) a.appendChild(butang("📊 " + (window.PBD.bilTugasan(v(r, "ID")) || ""), "Nilai murid", "ikon-guru lebar", function () { window.PBD.nilaiTugasan(r); }));
      a.appendChild(butang("✏️", "Edit", "ikon-guru", function () { borang(tb, r); }));
      a.appendChild(butang("🗑️", "Padam", "ikon-guru", function () { padam(tb, r); }));
      (el.tagName === "DETAILS" ? el.querySelector("summary") : el).appendChild(a);
      if (tb === "Kelas") el.appendChild(butang("＋ Tambah murid", "Tambah murid", "btn-guru kecil", function () { borang("Murid", null, { Kelas: v(r, "Kelas") }); }));
    });
    panel.querySelectorAll(".unit").forEach(function (u) {
      var pertama = cari("HasilKerja", (u.querySelector("[data-r]") || { dataset: {} }).dataset.r); if (!pertama) return;
      var a = document.createElement("span"); a.className = "alat";
      a.appendChild(butang("✏️", "Tukar nama unit", "ikon-guru", function () { namaUnit(u); }));
      u.querySelector("summary").appendChild(a);
      u.appendChild(butang("＋ Tambah dalam unit ini", "Tambah hasil kerja dalam unit ini", "btn-guru kecil", function () {
        borang("HasilKerja", null, { Unit: u.dataset.unit, Kelas: P.kelasDipilih() || v(pertama, "Kelas") });
      }));
    });
    if (kod !== "profil" && panel.querySelector(".alat .ikon-guru:not(.lebar)")) {
      var ub = butang(ubahKod ? "✓ Siap" : "✏️ Edit atau padam", "Tunjuk atau sorok butang edit dan padam", "btn-guru kecil", function () {
        ubahKod = ubahKod ? "" : kod; panel.classList.toggle("ubah", !!ubahKod); ub.textContent = ubahKod ? "✓ Siap" : "✏️ Edit atau padam";
      }); bar.appendChild(ub);
    }
    if (kod === "rph" || kod === "pentaksiran" || kod === "rpt") lipatAwam(kod, panel, bar);
  }

  var alatGuru = { hantar: hantar, buka: buka, butang: butang, selesai: selesai, op: op, iso: iso, beritahu: beritahu, borang: borang };
  window.PBD.sambung(alatGuru); window.RPH.sambung(alatGuru); window.JADUAL.sambung(alatGuru); window.INS.sambung(alatGuru); window.MOD.sambung(alatGuru);

  // ---------- Masuk ----------
  var bm = document.createElement("button"); bm.className = "btn wide ghost";
  document.querySelector("#btnReload").insertAdjacentElement("beforebegin", bm);
  var kunciAtas = document.createElement("button"); kunciAtas.className = "kunci-guru";
  document.querySelector(".actions").insertAdjacentElement("afterbegin", kunciAtas);
  var terapung = document.createElement("button"); terapung.className = "btn-guru terapung"; terapung.hidden = true; document.body.appendChild(terapung);
  function butangMenu() {
    kunciAtas.textContent = token ? "🔓 Keluar" : "🔐 Guru"; kunciAtas.setAttribute("aria-label", token ? "Keluar Mod Guru" : "Masuk Mod Guru");
    if (!token) terapung.hidden = true;
    bm.textContent = token ? "🔓 Keluar Mod Guru" : "🔐 Mod Guru"; document.body.classList.toggle("guru-on", !!token); }
  kunciAtas.onclick = bm.onclick = function () {
    document.querySelector("#menuBackdrop").click();
    if (token) { keluar(); beritahu("Sudah keluar"); return; }
    buka("Mod Guru", '<p>Untuk guru sahaja. Selepas masuk, hanya ruang kerja guru dipaparkan.</p>' +
      '<label class="medan"><span>Kata laluan</span><input type="password" name="kata" autocomplete="current-password"></label>', "Masuk", function (f) {
      return hantar({ aksi: "masuk", kata: f.elements.kata.value }).then(function (r) {
        token = r.token; try { localStorage.setItem(KUNCI, token); } catch (e) {}
        return hidup();
      }).then(function () {
        beritahu("Mod Guru aktif");
        setTimeout(function () { if (P.kod() === "profil") location.hash = "hariini"; if (P.kod() === "hariini" || location.hash === "#hariini") window.scrollTo({ top: 0, behavior: "instant" }); else P.keKandungan(true); }, 150);
      });
    });
  };
  // Aplikasi dibuka semula selepas lama ditutup: kemas kini "Hari Ini" ikut masa sekarang
  document.addEventListener("visibilitychange", function () { if (!document.hidden && token && P.hias && P.kod() === "hariini" && !d.open) window.RPH.hariIni(true); });
  if (token) hidup(); else butangMenu();
})();
