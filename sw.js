// Menyimpan file aplikasi di HP supaya tetap terbuka tanpa internet.
var CACHE = 'kasir-warung-v3.0.0';
var FILES = ['./', 'index.html', 'manifest.webmanifest', 'icon-192.png', 'icon-512.png'];
self.addEventListener('install', function (e) {
  e.waitUntil(caches.open(CACHE).then(function (c) { return c.addAll(FILES); }).then(function () { return self.skipWaiting(); }));
});
self.addEventListener('activate', function (e) {
  e.waitUntil(caches.keys().then(function (ks) {
    return Promise.all(ks.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
  }).then(function () { return self.clients.claim(); }));
});
self.addEventListener('fetch', function (e) {
  var url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return; // data ke server tidak disimpan di cache
  e.respondWith(caches.match(e.request, { ignoreSearch: true }).then(function (hit) {
    var jaringan = fetch(e.request).then(function (res) {
      if (res && res.ok) { var salin = res.clone(); caches.open(CACHE).then(function (c) { c.put(e.request, salin); }); }
      return res;
    }).catch(function () { return hit || caches.match('index.html'); });
    return hit || jaringan;
  }));
});
