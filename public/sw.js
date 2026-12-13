// Likeness service worker: keeps the app shell available offline. It never caches API calls,
// share links or sign-in routes, so nothing personal is stored here beyond the public app code.
const CACHE = 'likeness-shell-v5';
const SHELL = [
  '/', '/index.html', '/styles.css', '/app.js', '/state.js', '/manifest.webmanifest', '/favicon.svg', '/favicon.ico', '/icon-192.png',
  '/lib/dom.js', '/lib/image.js', '/lib/gif.js', '/lib/zip.js', '/lib/apng.js', '/fonts/inter-latin-wght.woff2',
  '/views/stickers.js', '/views/editor.js', '/views/team.js', '/views/settings.js', '/views/admin.js', '/views/sticker-dialog.js', '/views/welcome.js',
  '/shared/avatar.js',
];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});

// Network first (so updates show up immediately), cache as the offline fallback.
self.addEventListener('fetch', (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== 'GET' || url.origin !== location.origin) return;
  if (/^\/(api|s|auth|hooks)\//.test(url.pathname)) return;
  e.respondWith(
    fetch(e.request, { cache: 'no-cache' }).then((res) => {
      if (res.ok && res.type === 'basic') {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy));
      }
      return res;
    }).catch(() => caches.match(e.request).then((hit) => hit || caches.match('/index.html'))),
  );
});
