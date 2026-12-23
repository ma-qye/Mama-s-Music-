// Keeps a copy on the phone so the studio opens fast and works offline.
const C = 'studio-v12', F = ['./', 'manifest.webmanifest', 'app.js', 'lessons.js', 'stage.js', 'stage3d.js', 'guide.js', 'pages.js', 'analysis.js', 'assets/three.js', 'assets/hand.json', 'assets/hand.bin', 'assets/vexflow.js', 'assets/figtree.woff2', 'assets/dmserif.woff2', 'assets/icon-192.png',
  ...['yes1', 'yes2', 'yes3', 'mhm1', 'mhm2', 'wow1', 'wow2', 'ohno', 'laugh'].map(n => `assets/voice/${n}.mp3`)];
self.addEventListener('install', e => e.waitUntil(caches.open(C).then(c => c.addAll(F)).then(() => self.skipWaiting())));
self.addEventListener('activate', e => e.waitUntil(caches.keys().then(k => Promise.all(k.filter(x => x.startsWith('studio-') && x !== C).map(x => caches.delete(x)))).then(() => self.clients.claim())));
self.addEventListener('fetch', e => {
  if (e.request.method !== 'GET' || e.request.url.endsWith('.mp4') || !e.request.url.startsWith(self.registration.scope)) return;
  const net = fetch(e.request).then(r => { if (r.ok) { const k = r.clone(); caches.open(C).then(c => c.put(e.request, k)); } return r; });
  // The page itself comes fresh when online; everything else comes from the phone first.
  if (e.request.mode === 'navigate') e.respondWith(net.catch(() => caches.match('./')));
  else { net.catch(() => {}); e.respondWith(caches.match(e.request).then(r => r || net)); }
});
