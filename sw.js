const CACHE = 'agricultorreo-v11'

function scoped(path) {
  return new URL(path, self.registration.scope).toString()
}

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE).then((cache) =>
      cache.addAll([
        scoped('./'),
        scoped('./manifest.webmanifest'),
        scoped('./favicon.svg'),
        scoped('./icon-192.png'),
        scoped('./icon-512.png'),
        scoped('./data/live-signals.json'),
      ]),
    ),
  )
  self.skipWaiting()
})

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))),
    ),
  )
  self.clients.claim()
})

self.addEventListener('fetch', (event) => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  if (url.origin !== self.location.origin) return
  if (url.pathname.includes('/api/')) {
    event.respondWith(
      fetch(event.request)
        .then((response) => {
          if (response.ok) return response
          return new Response(JSON.stringify({ ok: false, offline: true }), {
            status: 200,
            headers: { 'Content-Type': 'application/json' },
          })
        })
        .catch(
          () =>
            new Response(JSON.stringify({ ok: false, offline: true }), {
              status: 200,
              headers: { 'Content-Type': 'application/json' },
            }),
        ),
    )
    return
  }
  event.respondWith(
    fetch(event.request)
      .then((response) => {
        const copy = response.clone()
        caches.open(CACHE).then((cache) => cache.put(event.request, copy))
        return response
      })
      .catch(() => caches.match(event.request).then((cached) => cached || caches.match(scoped('./')))),
  )
})
