// Menyimpan file aplikasi di HP supaya tetap terbuka tanpa internet.
// Halaman utama: ambil dari internet dulu (versi terbaru), pakai salinan di HP kalau tidak ada sinyal.
var CACHE = 'kasir-warung-v3.0.2';
var FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) {
    return c.addAll(FILES.map(function (f) { return new Request(f, { cache: 'reload' }); }));
  }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
function halaman(req) {
  var u = new URL(req.url);
  return req.mode === 'navigate' || /\/$|\.html$/.test(u.pathname);
}
self.addEventListener('fetch', function (e) {
  var req = e.request, url = new URL(req.url);
  if (req.method !== 'GET' || url.origin !== location.origin) return; // data ke server tidak disimpan
  if (halaman(req)) {
    e.respondWith(new Promise(function (selesai) {
      var sudah = false;
      var cadangan = function () { if (sudah) return; sudah = true; caches.match('index.html').then(function (r) { selesai(r || fetch(req)); }); };
      var tunggu = setTimeout(cadangan, 4000); // sinyal lemah: jangan buat Ibu menunggu
      fetch(new Request('index.html', { cache: 'no-cache' })).then(function (res) {
        clearTimeout(tunggu);
        if (res && res.ok) { var s = res.clone(); caches.open(CACHE).then(function (c) { c.put('index.html', s); }); }
        if (!sudah) { sudah = true; selesai(res); }
      }).catch(function () { clearTimeout(tunggu); cadangan(); });
    }));
    return;
  }
  e.respondWith(caches.match(req, { ignoreSearch: true }).then(function (hit) {
    return hit || fetch(req).then(function (res) {
      if (res && res.ok) { var s = res.clone(); caches.open(CACHE).then(function (c) { c.put(req, s); }); }
      return res;
    });
  }));
});
