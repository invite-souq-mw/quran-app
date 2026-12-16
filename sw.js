/* Service worker — أوفلاين + تحديث صامت
   ملاحظات مهمة:
   - اسم الملف ثابت (sw.js) بدون hash، عشان المتصفح يقدر يلاقيه ويتحقق منه في أي وقت.
   - VER هنا هو نسخة الكاش؛ بيتغير مع كل نشر عشان المتصفح يكتشف إن فيه تحديث.
   - skipWaiting في الـinstall و clients.claim في الـactivate: النسخة الجديدة تاخد السيطرة فورًا.
   - الصفحة نفسها بتعمل reload مرة واحدة بس لما الـcontroller يتغير (شوف js/app.js). */
const VER = 'qp-v22';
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
  './fonts/uthmanic-hafs.woff2',
  './fonts/cairo-400.woff2',
  './fonts/cairo-600.woff2',
  './fonts/cairo-700.woff2',
  './audio/adhan.mp3',
  './audio/adhan2.mp3',
  './audio/adhan3.mp3'
];

self.addEventListener('install', (e) => {
  e.waitUntil((async () => {
    const cache = await caches.open(VER);
    await Promise.all(CORE.map(async (url) => {
      try { await cache.add(new Request(url, { cache: 'reload' })); } catch (err) {}
    }));
    // النسخة الجديدة تاخد السيطرة بدل ما تستنى كل التابات تتقفل
    await self.skipWaiting();
  })());
});

self.addEventListener('activate', (e) => {
  e.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(keys.filter(k => k !== VER).map(k => caches.delete(k)));
    await self.clients.claim();
  })());
});

// رسائل من الصفحة: تحديث فوري، تنزيل صوت سورة، مسح الصوت
self.addEventListener('message', (e) => {
  const d = e.data || {};
  if (d === 'SKIP_WAITING' || d.type === 'SKIP_WAITING') { self.skipWaiting(); return; }

  if (d.type === 'CACHE_AUDIO' && Array.isArray(d.urls)) {
    e.waitUntil((async () => {
      const cache = await caches.open(VER);
      let done = 0, ok = 0;
      for (const u of d.urls) {
        let stored = false;
        try {
          const hit = await cache.match(u);
          if (hit) stored = true;
          else {
            for (let attempt = 0; attempt < 2 && !stored; attempt++) {
              try {
                const r = await fetch(u, { mode: 'no-cors', cache: 'no-store' });
                if (r && (r.ok || r.type === 'opaque')) { await cache.put(u, r.clone()); stored = true; }
              } catch (err) {}
            }
          }
        } catch (err) {}
        if (stored) ok++;
        done++;
        if (d.id && (done % 2 === 0 || done === d.urls.length)) {
          const all = await self.clients.matchAll({ includeUncontrolled: true });
          all.forEach(c => c.postMessage({ type: 'CACHE_AUDIO_PROGRESS', id: d.id, done, total: d.urls.length, ok }));
        }
      }
      const all = await self.clients.matchAll({ includeUncontrolled: true });
      all.forEach(c => c.postMessage({ type: 'CACHE_AUDIO_DONE', id: d.id, total: d.urls.length, ok }));
    })());
    return;
  }

  if (d.type === 'CLEAR_AUDIO') {
    e.waitUntil((async () => {
      const cache = await caches.open(VER);
      const keys = await cache.keys();
      await Promise.all(keys.filter(k => /\.mp3(\?|$)/i.test(k.url)).map(k => cache.delete(k)));
      const all = await self.clients.matchAll({ includeUncontrolled: true });
      all.forEach(c => c.postMessage({ type: 'CLEAR_AUDIO_DONE' }));
    })());
  }
});

function isAudio(url) { return /\.mp3(\?|$)/i.test(url); }

self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET') return;
  const url = new URL(req.url);

  // طلبات الصفحة: من الشبكة الأول (عشان أي نشر جديد يظهر فورًا)، والكاش احتياطي أوفلاين.
  if (req.mode === 'navigate') {
    e.respondWith((async () => {
      const cache = await caches.open(VER);
      const network = fetch(req).then(r => {
        if (r && r.ok) cache.put('./index.html', r.clone()).catch(() => {});
        return r;
      }).catch(() => null);
      const timeout = new Promise(res => setTimeout(() => res('timeout'), 4000));
      const fresh = await Promise.race([network, timeout]);
      if (fresh && fresh !== 'timeout' && fresh.ok) return fresh;
      const cached = await cache.match('./index.html');
      if (cached) return cached;
      const late = await network;
      return late || new Response('أوفلاين', { status: 503, headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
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
        fetch(req).then(r => { if (r && r.ok) caches_.put(req, r.clone()).catch(() => {}); }).catch(() => {});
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
