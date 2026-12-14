// GeoDojo — service worker: shell offline, banderas visitadas y actualizaciones.
// Al publicar cambios en el shell, sube VERSION para invalidar la caché anterior.

const VERSION = 'v26';
const SHELL_CACHE = `geodojo-shell-${VERSION}`;
const FLAG_CACHE = `geodojo-flags-${VERSION}`;
const BASE = new URL('./', self.location).href;
const INDEX = new URL('./index.html', BASE).href;

const APP_SHELL = [
  './',
  './index.html',
  './manifest.json',
  './css/styles.css',
  './css/seo-pages.css',
  './js/main.js',
  './js/quiz.js',
  './js/stats.js',
  './js/i18n.js',
  './js/ui.js',
  './data/countries.js',
  './data/borders.js',
  './data/flag-ratios.js',
  './assets/favicon.svg',
  './assets/apple-touch-icon.png',
  './assets/icon-192.png',
  './assets/icon-512.png',
  './assets/icon-maskable-512.png',
  './assets/fonts/space-grotesk.woff2',
  './assets/fonts/ibm-plex-mono-400.woff2',
  './assets/fonts/ibm-plex-mono-500.woff2',
  // Páginas de contenido (SEO): sirven offline y calientan la caché.
  './banderas.html',
  './capitales.html',
  './continentes.html',
  './reto-diario.html',
  './flags.html',
  './capitals.html',
  './continents.html',
  './daily-challenge.html',
].map((path) => new URL(path, BASE).href);

// Cuatro banderas del inicio: calientan la caché para el primer uso offline.
const HOME_FLAGS = ['co', 'jp', 'ke', 'fr'].map((code) => `https://flagcdn.com/w320/${code}.png`);

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(SHELL_CACHE)
      .then((cache) => cache.addAll(APP_SHELL))
      .then(() => caches.open(FLAG_CACHE))
      .then((cache) => Promise.allSettled(HOME_FLAGS.map((url) => cache.add(url))))
      .then(() => self.skipWaiting()),
  );
});

self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const keys = await caches.keys();
    await Promise.all(
      keys
        .filter((key) => key.startsWith('geodojo-') && key !== SHELL_CACHE && key !== FLAG_CACHE)
        .map((key) => caches.delete(key)),
    );
    await self.clients.claim();
  })());
});

function fetchWithTimeout(request, ms) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error('timeout')), ms);
    fetch(request).then(
      (response) => {
        clearTimeout(timer);
        resolve(response);
      },
      (error) => {
        clearTimeout(timer);
        reject(error);
      },
    );
  });
}

async function cacheFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  const cached = await cache.match(request);
  if (cached) return cached;
  const response = await fetch(request);
  if (response.ok || response.type === 'opaque') cache.put(request, response.clone());
  return response;
}

async function networkFirst(request, cacheName) {
  const cache = await caches.open(cacheName);
  try {
    const response = await fetch(request);
    if (response.ok || response.type === 'opaque') cache.put(request, response.clone());
    return response;
  } catch {
    const cached = await cache.match(request);
    if (cached) return cached;
    throw new Error('offline');
  }
}

async function navigationResponse(request) {
  const cache = await caches.open(SHELL_CACHE);
  try {
    const response = await fetchWithTimeout(request, 3000);
    if (response.ok) cache.put(request.url === BASE ? INDEX : request, response.clone());
    return response;
  } catch {
    return (await cache.match(request))
      || (await cache.match(INDEX))
      || (await cache.match(BASE))
      || new Response(
      '<!doctype html><meta charset="utf-8"><title>GeoDojo</title><p>Sin conexión. Vuelve a abrir GeoDojo cuando tengas internet.</p>',
      { status: 503, headers: { 'Content-Type': 'text/html; charset=utf-8' } },
    );
  }
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;

  const url = new URL(request.url);

  // Banderas visitadas: disponibles sin conexión después de la primera carga.
  if (url.hostname === 'flagcdn.com') {
    event.respondWith(cacheFirst(request, FLAG_CACHE));
    return;
  }

  if (url.origin !== self.location.origin) return;

  if (request.mode === 'navigate') {
    event.respondWith(navigationResponse(request));
    return;
  }

  const isCode = request.destination === 'script'
    || request.destination === 'style'
    || url.pathname.endsWith('.js')
    || url.pathname.endsWith('.css')
    || url.pathname.endsWith('.json');
  event.respondWith(isCode ? networkFirst(request, SHELL_CACHE) : cacheFirst(request, SHELL_CACHE));
});
