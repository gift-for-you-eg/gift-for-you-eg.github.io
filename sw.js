/* باسورد الحب — service worker (نسخة 2)
   Purpose: keep the shell (HTML/CSS/JS/icons) available on a weak or lost
   connection, without ever serving a stale page as if it were fresh.
   The three files that carry the artwork (hero0.js, hero.js, memimg.js) are
   cache-first: a returning visitor never re-downloads them. Bump CACHE when
   any of those files change so the new copy reaches everyone. */
const CACHE = 'bh-shell-v51';
const ART = ['hero0.js', 'hero.js', 'memimg.js'];
const SHELL = [
  './',
  'index.html',
  'app.js?v=24',
  'follow.js?v=2',
  'invite.js?v=2',
  'places.js?v=4',
  'songtry.js?v=2',
  'landing.js?v=20',
  'seasons.js?v=16',
  'worlds.css?v=3','counter-modes.css?v=1',
  'wbg-paper.js?v=1',
  'wbg-floral.js?v=1',
  'wbg-sea.js?v=1',
  'wbg-garden.js?v=1',
  'wbg-marble.js?v=1',
  'wbg-roses.js?v=1',
  'wbg-stars.js?v=1',
  'wbg-rain.js?v=1',
  'wbg-piano.js?v=1',
  'wbg-roof.js?v=1',
  'wbg-coffee.js?v=1',
  'wbg-mother.js?v=1',
  'wbg-love.js?v=1',
  'wbg-ramadan.js?v=1',
  'wbg-eid.js?v=1',
  'wbg-graduation.js?v=1',
  'wbg-newborn.js?v=1',
  'worlds.js?v=3',
  'scenes.css?v=3',
  'scenes.js?v=4',
  'xpick.js?v=3',
  'lines.js?v=6',
  'opened.js?v=2',
  'hero0.js?v=1',
  'hero.js?v=1',
  'memimg.js?v=1',
  'mem.css',
  'giftimg.js?v=2',
  'xsec.js?v=1',
  'xqr.js?v=1',
  'xedit.js?v=5',
  'xui.js?v=2',
  'xvoice.js?v=4',
  'xdreams.js?v=1',
  'privacy.html',
  'favicon.svg',
  'icon-192.png'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      Promise.all(SHELL.map((url) => cache.add(url).catch(() => {})))
    )
  );
  self.skipWaiting();
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE).map((k) => caches.delete(k)))
    )
  );
  self.clients.claim();
});

self.addEventListener('fetch', (event) => {
  const req = event.request;
  if (req.method !== 'GET') return;

  const url = new URL(req.url);
  if (url.origin !== self.location.origin) return; // Firebase and fonts stay untouched

  // Artwork files: cache-first, no background re-download.
  const file = url.pathname.split('/').pop();
  if (ART.indexOf(file) !== -1) {
    event.respondWith(
      caches.match(req).then((hit) => {
        if (hit) return hit;
        return fetch(req).then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        });
      })
    );
    return;
  }

  // Pages: always try the network first so a new version is picked up at once.
  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req)
        .then((res) => {
          const copy = res.clone();
          caches.open(CACHE).then((c) => c.put('index.html', copy)).catch(() => {});
          return res;
        })
        .catch(() => caches.match('index.html').then((hit) => hit || caches.match('./')))
    );
    return;
  }

  // Refresh the letter styles and transition handler through versioned asset URLs.
  if (file === 'mem.css' && url.searchParams.get('v') === '2') {
    url.searchParams.set('v', '6');
    event.respondWith(fetch(new Request(url.href, req)));
    return;
  }
  if (file === 'lines.js' && url.searchParams.get('v') === '1') {
    url.searchParams.set('v', '4');
    event.respondWith(fetch(new Request(url.href, req)));
    return;
  }

  // Other static files: serve the cached copy immediately, refresh it in the background.
  event.respondWith(
    caches.match(req).then((hit) => {
      const network = fetch(req)
        .then((res) => {
          if (res && res.ok) {
            const copy = res.clone();
            caches.open(CACHE).then((c) => c.put(req, copy)).catch(() => {});
          }
          return res;
        })
        .catch(() => hit);
      return hit || network;
    })
  );
});
