// Offline shell: cache the app pages and static files so the app opens without a connection.
const CACHE = 'caiox-v12';
const SHELL = ['/rotina', '/estudos', '/treino', '/alimentacao', '/revisao', '/plano', '/mente', '/calendario', '/mais', '/mais/notificacoes', '/estudos/trilha', '/manifest.webmanifest', '/icon-192.png', '/icon-512.png', '/inicio/ace-portrait.webp'];

self.addEventListener('install', (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener('activate', (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))).then(() => self.clients.claim()),
  );
});

self.addEventListener('fetch', (e) => {
  const req = e.request;
  const url = new URL(req.url);
  if (req.headers.has('range')) return; // Partial video requests can't be answered from the cache.
  if (req.method !== 'GET' || url.origin !== self.location.origin) return; // Supabase and other APIs go straight to the network.
  if (req.mode === 'navigate') {
    // Pages: network first, cached copy when offline.
    e.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put(req, copy));
          return res;
        })
        .catch(() => caches.match(req, { ignoreSearch: true }).then((r) => r || caches.match('/rotina'))),
    );
    return;
  }
  if (url.pathname === '/3d/graphite.bin' || url.pathname.startsWith('/_next/static/') || /\.(png|svg|webp|webm|mp4|woff2?|webmanifest)$/.test(url.pathname)) {
    // Hashed build files never change: cache first.
    e.respondWith(
      caches.match(req).then(
        (hit) =>
          hit ||
          fetch(req).then((res) => {
            const copy = res.clone();
            if (res.status === 200) caches.open(CACHE).then((c) => c.put(req, copy));
            return res;
          }),
      ),
    );
  }
});

self.addEventListener('push', (e) => {
  let d = {};
  try { d = e.data.json(); } catch { /* keep the defaults */ }
  e.waitUntil(self.registration.showNotification(d.title || 'Ace07x', { body: d.body || '', icon: '/icon-192.png', badge: '/icon-192.png', tag: d.tag, data: { url: d.url || '/rotina' } }));
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  const url = new URL(e.notification.data?.url || '/rotina', self.location.origin).href;
  e.waitUntil(
    self.clients.matchAll({ type: 'window', includeUncontrolled: true }).then(async (all) => {
      const w = all[0];
      if (!w) return self.clients.openWindow(url);
      await w.focus();
      return w.navigate(url).catch(() => self.clients.openWindow(url));
    }),
  );
});
