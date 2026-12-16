/* Natalia López Studio · service worker prudente
   - Cachea SOLO la carcasa de la app (HTML, CSS, JS, manifest, iconos).
   - Nunca cachea /api/ ni datos privados: esas peticiones van siempre
     a la red y su respuesta no se guarda.
   - Nunca cachea fuentes externas ni imágenes de usuarias (solo se
     interceptan los ficheros propios de la carcasa, mismo origen).
   - Navegación: network-first con fallback al index cacheado.
   - Estáticos propios: stale-while-revalidate.
   Rutas relativas al ámbito: funciona en raíz y en subruta (Pages). */
'use strict';

var CACHE = 'nl-studio-shell-v1';
var SHELL = [
  './',
  './index.html',
  './styles.css',
  './app.js',
  './manifest.webmanifest',
  './icon-192.png',
  './icon-512.png',
  './icon-maskable-512.png',
  './apple-touch-icon.png'
];
var SHELL_FILES = {
  'index.html': true, 'styles.css': true, 'app.js': true,
  'manifest.webmanifest': true, 'icon-192.png': true, 'icon-512.png': true,
  'icon-maskable-512.png': true, 'apple-touch-icon.png': true
};

self.addEventListener('install', function (event) {
  event.waitUntil(
    caches.open(CACHE).then(function (cache) {
      /* Uno a uno: si un icono aún no está materializado, el resto
         de la carcasa se cachea igual. */
      return Promise.all(SHELL.map(function (url) {
        return cache.add(url).catch(function () { /* opcional */ });
      }));
    }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (event) {
  event.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.map(function (key) {
        return key === CACHE ? null : caches.delete(key);
      }));
    }).then(function () { return self.clients.claim(); })
  );
});

function isApiRequest(url) {
  return url.pathname.indexOf('/api/') !== -1
    || /\/api$/.test(url.pathname);
}

self.addEventListener('fetch', function (event) {
  var req = event.request;
  if (req.method !== 'GET') return;
  var url;
  try { url = new URL(req.url); } catch (e) { return; }
  if (url.origin !== self.location.origin) return; /* fuentes e imágenes externas: red */
  if (isApiRequest(url)) return;                    /* API y datos privados: red, sin caché */

  if (req.mode === 'navigate') {
    event.respondWith(
      fetch(req).then(function (res) {
        var copy = res.clone();
        caches.open(CACHE).then(function (cache) { cache.put('./index.html', copy); });
        return res;
      }).catch(function () {
        return caches.match('./index.html', { ignoreSearch: true })
          .then(function (cached) { return cached || caches.match('./'); });
      })
    );
    return;
  }

  var file = url.pathname.split('/').pop();
  if (!SHELL_FILES[file]) return; /* cualquier otro recurso: red, sin caché */

  event.respondWith(
    caches.open(CACHE).then(function (cache) {
      return cache.match(req, { ignoreSearch: true }).then(function (cached) {
        var network = fetch(req).then(function (res) {
          if (res && res.ok) cache.put(req, res.clone());
          return res;
        }).catch(function () { return cached; });
        return cached || network;
      });
    })
  );
});
