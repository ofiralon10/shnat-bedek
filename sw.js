// שנת בדק service worker. Bump CACHE with every VERSION change.
const CACHE = 'shnat-bedek-1.024';
const SHARE = 'shnat-bedek-share'; // files shared from the gallery, until the page picks them up
const SHELL = ['./', './index.html', './manifest.webmanifest', './icon-192.png', './icon-512.png', './icon-maskable-192.png', './icon-maskable-512.png'];
const LIBS = ['https://www.gstatic.com/firebasejs/', 'https://cdn.jsdelivr.net/npm/mediabunny@', 'https://fonts.googleapis.com/', 'https://fonts.gstatic.com/'];

self.addEventListener('install', e => {
  e.waitUntil(caches.open(CACHE).then(c => c.addAll(SHELL.map(u => new Request(u, {cache: 'reload'})))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', e => {
  e.waitUntil(caches.keys().then(keys => Promise.all(keys.filter(k => k !== CACHE && k !== SHARE).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});
self.addEventListener('fetch', e => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.method === 'POST' && url.origin === location.origin && url.pathname === new URL('./share', location.href).pathname) {
    e.respondWith(takeShare(req)); return;
  }
  if (req.method !== 'GET') return;
  // The page itself: network first, so updates show at once; the saved copy only when offline.
  if (req.mode === 'navigate' && url.origin === location.origin) {
    e.respondWith(fetch(req).then(res => {
      const copy = res.clone(); caches.open(CACHE).then(c => c.put('./index.html', copy)); return res;
    }).catch(() => caches.match('./index.html')));
    return;
  }
  // The manifest: always the current one, because the installed app is built from it. The saved copy only when offline.
  if (url.origin === location.origin && url.pathname.endsWith('.webmanifest')) {
    e.respondWith(fetch(req.url, {cache: 'no-cache'}).catch(() => caches.match('./manifest.webmanifest')));
    return;
  }
  // Icons: cache first.
  if (url.origin === location.origin) {
    e.respondWith(caches.match(req).then(hit => hit || fetch(req)));
    return;
  }
  // Firebase library and fonts: saved copy at once, refreshed in the background.
  if (LIBS.some(p => req.url.startsWith(p))) {
    e.respondWith(caches.open(CACHE).then(c => c.match(req).then(hit => {
      const net = fetch(req).then(res => { if (res.ok || res.type === 'opaque') c.put(req, res.clone()); return res; }).catch(() => hit);
      return hit || net;
    })));
  }
  // Everything else (sign-in, database, photos) goes straight to the network.
});

// "Share" from the gallery arrives as a form post. Keep the files on the device and open the app, which asks for the apartment.
async function takeShare(req) {
  let ok = 1;
  try {
    const files = (await req.formData()).getAll('media').filter(f => f instanceof File && /^(image|video)\//.test(f.type));
    await caches.delete(SHARE);
    if (files.length) {
      const c = await caches.open(SHARE), t = Date.now();
      for (const [i, f] of files.entries())
        await c.put('./shared/' + i, new Response(f, {headers: {'content-type': f.type, 'x-name': encodeURIComponent(f.name), 'x-time': String(t)}}));
    } else ok = 0;
  } catch (e) { ok = 0; await caches.delete(SHARE).catch(() => {}); }
  return Response.redirect('./?share=' + ok, 303);
}
