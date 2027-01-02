/* tiene l'app sul telefono: si apre subito, anche senza rete, e si aggiorna da sola */
var C = 'spc-1', FILE = ['./', 'manifest.json', 'icon-192.png', 'icon-512.png'];
/* indirizzo nuovo: le app installate dal vecchio (github.io) continuano ad aggiornarsi da qui */
var NUOVO = 'https://spsystem.it/app/';
function pagina() {
  return fetch('./', { cache: 'no-cache' }).catch(function (x) { if (/github\.io$/.test(location.hostname)) return fetch(NUOVO, { cache: 'no-cache' }); throw x; }).then(function (r) {
    if (!r.redirected && r.type !== 'cors') return r;
    return r.blob().then(function (b) { return new Response(b, { status: r.status, headers: { 'Content-Type': r.headers.get('Content-Type') || 'text/html; charset=utf-8' } }); });
  });
}
self.addEventListener('install', function (e) { e.waitUntil(caches.open(C).then(function (c) { return c.addAll(FILE); }).then(function () { return self.skipWaiting(); })); });
self.addEventListener('activate', function (e) { e.waitUntil(caches.keys().then(function (k) { return Promise.all(k.map(function (n) { return n === C || n.indexOf('spc-') !== 0 ? null : caches.delete(n); })); }).then(function () { return self.clients.claim(); })); });
self.addEventListener('fetch', function (e) {
  var u = new URL(e.request.url);
  if (e.request.method !== 'GET' || u.origin !== location.origin) return;
  var nav = e.request.mode === 'navigate', k = nav ? './' : e.request;
  var rete = (nav ? pagina() : fetch(e.request, { cache: 'no-cache' })).then(function (r) { if (r.ok && !r.redirected) { var x = r.clone(); caches.open(C).then(function (c) { c.put(k, x); }); } return r; });
  e.waitUntil(rete.catch(function () {}));
  e.respondWith(caches.match(k).then(function (r) { return r || rete; }));
});
