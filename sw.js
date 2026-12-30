// Service worker: membolehkan laman dibuka tanpa internet (PWA). Tidak perlu diubah.
var CACHE = "laman-pdp-v29";
var ASAS = ["./", "index.html", "style.css", "app.js", "pbd.js", "instrumen.js", "data/instrumen.js", "pra.js", "modul.js", "data/susunan.js", "data/bahan.json", "data/modul4.txt", "data/modul5.txt", "data/modul6.txt", "docx.js", "pdf.js", "rph.js", "jadual.js", "urus.js", "tetapan.js", "data/contoh.js", "manifest.json",
  "gambar/guru.png", "gambar/logo-sekolah.png", "gambar/ikon-192.png", "gambar/ikon-512.png"];

self.addEventListener("install", function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(ASAS.map(function (u) { return new Request(u, { cache: "reload" }); })); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener("activate", function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener("fetch", function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== "GET" || url.hostname === "docs.google.com") return; // data Sheet diurus oleh app.js
  // Internet dahulu (supaya perubahan terus kelihatan); jika tiada internet, guna simpanan.
  e.respondWith(caches.open(CACHE).then(function (c) {
    return fetch(req, url.origin === location.origin ? { cache: "no-cache" } : undefined).then(function (res) {
      if (res && (res.ok || res.type === "opaque")) c.put(req, res.clone());
      return res;
    }).catch(function () {
      return c.match(req, { ignoreSearch: true }).then(function (ada) { return ada || c.match("index.html"); });
    });
  }));
});
