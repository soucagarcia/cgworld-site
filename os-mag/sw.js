// Faz o sistema abrir sem internet. Os dados das ordens não passam por aqui.
const C = 'mag-app-v1';
const BASE = ['./', 'manifest.webmanifest', 'lib/html2canvas.min.js', 'lib/jspdf.umd.min.js', 'icones/icone-192.png'];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(BASE)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('mag-app-') && k !== C).map(k => caches.delete(k)))).then(() => self.clients.claim())
));
self.addEventListener('fetch', e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== 'GET') return;
  // Página: sempre a versão mais nova; sem internet, a última guardada.
  if (r.mode === 'navigate') {
    e.respondWith(fetch(r).then(res => {
      if (res.ok && !res.redirected) { const k = res.clone(); e.waitUntil(caches.open(C).then(c => c.put('./', k))); }
      return res;
    }).catch(() => caches.match('./')));
    return;
  }
  if (u.origin === location.origin || /^fonts\.(googleapis|gstatic)\.com$/.test(u.hostname)) {
    e.respondWith(caches.match(r).then(m => m || fetch(r).then(res => {
      if (res.ok || res.type === 'opaque') { const k = res.clone(); e.waitUntil(caches.open(C).then(c => c.put(r, k))); }
      return res;
    })));
  }
});
