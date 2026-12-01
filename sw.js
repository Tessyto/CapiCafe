// CapiCafe service worker — cache de la aplicación para uso offline.
const CACHE = 'capicafe-v5';

const ASSETS = [
    './',
    './index.html',
    './menu.html',
    './menu.js',
    './style.css',
    './script.js',
    './tutorial.js',
    './lz-string.min.js',
    './qrcode.min.js',
    './firebase-config.js',
    './cloud.js',
    './html2pdf.bundle.min.js',
    './favicon.svg',
    './manifest.webmanifest',
    './menu-data.json',
    './icon-192.png',
    './icon-512.png',
    './Banner.png',
    './overview.png'
];

self.addEventListener('install', event => {
    event.waitUntil(
        caches.open(CACHE)
            .then(cache => cache.addAll(ASSETS))
            .then(() => self.skipWaiting())
            .catch(() => {})
    );
});

self.addEventListener('activate', event => {
    event.waitUntil(
        caches.keys()
            .then(keys => Promise.all(keys.filter(k => k !== CACHE).map(k => caches.delete(k))))
            .then(() => self.clients.claim())
    );
});

self.addEventListener('fetch', event => {
    const req = event.request;
    if (req.method !== 'GET') return;
    const url = new URL(req.url);
    if (url.origin !== self.location.origin) return;

    // menu-data.json siempre a la red para que el QR estable se actualice.
    if (url.pathname.endsWith('/menu-data.json')) {
        event.respondWith(
            fetch(req, { cache: 'no-store' })
                .then(res => {
                    const copia = res.clone();
                    caches.open(CACHE).then(c => c.put(req, copia));
                    return res;
                })
                .catch(() => caches.match(req).then(res => res || Response.error()))
        );
        return;
    }

    if (req.mode === 'navigate') {
        event.respondWith(
            fetch(req)
                .then(res => {
                    const copia = res.clone();
                    caches.open(CACHE).then(c => c.put(req, copia));
                    return res;
                })
                .catch(() => caches.match(req).then(res => res || caches.match('./index.html')))
        );
        return;
    }

    // Network-first para el resto de los assets (CSS, JS, imágenes).
    event.respondWith(
        fetch(req).then(res => {
            if (res && res.status === 200) {
                const copia = res.clone();
                caches.open(CACHE).then(c => c.put(req, copia));
            }
            return res;
        }).catch(() => caches.match(req).then(res => res || Response.error()))
    );
});
