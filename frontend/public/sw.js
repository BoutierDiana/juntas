// Service worker de "Juntas nos cuidamos".
// Guarda la app en el teléfono para que abra aunque no haya internet.
// No guarda nada de la API ni datos de salud: esos quedan en localStorage.

const VERSION = 'juntas-v6';
const BASICOS = [
  '/',
  '/index.html',
  '/manifest.webmanifest',
  '/ilustraciones/logo.webp',
  '/iconos/juntas-192.png',
  '/iconos/juntas-512.png',
  '/iconos/juntas-maskable-512.png',
  '/iconos/juntas-favicon.png',
  '/iconos/juntas-apple-180.png',
];

// Al instalar: guarda la página y los archivos de la app (JS y CSS con nombre único).
self.addEventListener('install', (evento) => {
  evento.waitUntil((async () => {
    const cache = await caches.open(VERSION);
    // cache: 'reload' pide cada archivo de nuevo al servidor y no una copia vieja del navegador.
    await cache.addAll(BASICOS.map((url) => new Request(url, { cache: 'reload' })));
    const html = await (await fetch('/index.html', { cache: 'no-store' })).text();
    const archivos = [...html.matchAll(/(?:src|href)="(\/assets\/[^"]+)"/g)].map((m) => m[1]);
    await cache.addAll(archivos.map((url) => new Request(url, { cache: 'reload' })));
    await self.skipWaiting();
  })());
});

// Al activar: borra versiones viejas.
self.addEventListener('activate', (evento) => {
  evento.waitUntil((async () => {
    const nombres = await caches.keys();
    await Promise.all(nombres.filter((n) => n !== VERSION).map((n) => caches.delete(n)));
    await self.clients.claim();
  })());
});

self.addEventListener('fetch', (evento) => {
  const pedido = evento.request;
  if (pedido.method !== 'GET') return;
  const url = new URL(pedido.url);

  // Páginas: primero internet (para tener siempre la última versión); sin internet, la guardada.
  if (pedido.mode === 'navigate') {
    evento.respondWith((async () => {
      try {
        const respuesta = await fetch(pedido);
        const cache = await caches.open(VERSION);
        cache.put('/index.html', respuesta.clone());
        return respuesta;
      } catch {
        return (await caches.match('/index.html', { ignoreVary: true })) ?? Response.error();
      }
    })());
    return;
  }

  // Archivos de la app y tipografía: primero lo guardado, si no, internet (y se guarda).
  const esPropio = url.origin === self.location.origin;
  const esFuente = url.hostname === 'fonts.googleapis.com' || url.hostname === 'fonts.gstatic.com';
  if (!esPropio && !esFuente) return; // la API va siempre por internet

  evento.respondWith((async () => {
    const guardado = await caches.match(pedido, { ignoreVary: true, ignoreSearch: esPropio });
    if (guardado) return guardado;
    const respuesta = await fetch(pedido);
    if (respuesta.ok || respuesta.type === 'opaque') {
      const cache = await caches.open(VERSION);
      cache.put(pedido, respuesta.clone());
    }
    return respuesta;
  })());
});
