// Realtime Translator PWA Service Worker
const CACHE = 'rt-v1'

self.addEventListener('install', (e) => {
  self.skipWaiting()
})

self.addEventListener('activate', (e) => {
  e.waitUntil(clients.claim())
})

// Ağ öncelikli: canlı çeviri uygulaması olduğu için her zaman güncel içerik
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return
  e.respondWith(
    fetch(e.request).catch(() => caches.match(e.request))
  )
})
