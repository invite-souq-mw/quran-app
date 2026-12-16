/* Service worker — أوفلاين أولًا */
const VER = 'qp-v6';
const CORE = [
  './',
  './index.html',
  './css/app.css',
  './css/fonts.css',
  './js/app.js',
  './js/adhan.min.js',
  './manifest.webmanifest',
  './data/surahs.json',
  './data/adhkar.json',
  './data/verification-details.json',
  './data/pages.json',
  './icons/icon-192.png',
  './icons/icon-512.png',
  './icons/apple-touch-icon.png',
  './fonts/amiriquran-400.woff2',
  './fonts/cairo-400.woff2',
  './fonts/cairo-600.woff2',
  './fonts/cairo-700.woff2',
  './audio/adhan.mp3'
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(VER);
    await Promise.all(CORE.map(async (url) => {
      try { await cache.add(new Request(url, { cache: 'reload' })); } catch (err) {}
    }));
    self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VER).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

function isAudio(url) { return /\.mp3(\?|$)/i.test(url); }

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // طلبات الصفحة: من الكاش أولًا (أوفلاين)، وتحديث في الخلفية
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const cache = await caches.open(VER);
      const cached = await cache.match('./index.html');
      const network = fetch(req).then(r => {
        if (r && r.ok) cache.put('./index.html', r.clone());
        return r;
      }).catch(() => null);
      return cached || (await network) || new Response('أوفلاين', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
    })());
    return;
  }

  const sameOrigin = url.origin === self.location.origin;
  const isCode = /\.(js|css)$/i.test(url.pathname) || req.destination === 'script' || req.destination === 'style';
  const cacheable = sameOrigin || isAudio(url.href) || /islamic\.network|quran\.com|everyayah\.com|islamcan\.com/.test(url.host);

  e.respondWith((async () => {
    const caches_ = await caches.open(VER);
    const cached = await caches_.match(req, { ignoreSearch: true });
    // الكود (js/css) يتجاب من الشبكة الأول عشان التحديثات توصل فورًا
    if (cached && isCode && sameOrigin) {
      try {
        const fresh = await fetch(req);
        if (fresh && fresh.ok) { caches_.put(req, fresh.clone()).catch(() => {}); return fresh; }
      } catch (err) {}
      return cached;
    }
    if (cached) {
      if (!isAudio(url.href)) {
        fetch(req).then(r => { if (r && r.ok) caches_.put(req, r.clone()); }).catch(() => {});
      }
      return cached;
    }
    try {
      const res = await fetch(req);
      if (cacheable && res && (res.ok || res.type === 'opaque')) {
        caches_.put(req, res.clone()).catch(() => {});
      }
      return res;
    } catch (err) {
      const fallback = await caches_.match(req, { ignoreSearch: true });
      if (fallback) return fallback;
      return new Response('', { status: 504 });
    }
  })());
});

self.addEventListener('notificationclick', (e) => {
  e.notification.close();
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: 'window', includeUncontrolled: true });
    for (const c of all) { if ('focus' in c) return c.focus(); }
    return self.clients.openWindow('./#/prayer');
  })());
});
