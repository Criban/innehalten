const prefix = 'innehalten-offline-'
const version = prefix + '25'
const root = self.registration.scope
const assets = [
  'index.html', 'ueber.html', 'impressum.html', 'datenschutz.html', 'ueber.css', 'style.css', 'app.js', 'wasserfall.webp', 'strand.webp', 'strand.png', 'beach.js',
  'manifest.webmanifest', 'favicon.svg', 'cormorant-garamond-latin-300-normal.woff2',
  'wasserfall-nina.webp', 'strand-nina.webp',
  'icon-180.png', 'icon-192.png', 'icon-512.png'
].map(file => new URL(file, root).href)

self.addEventListener('install', event => {
  event.waitUntil(caches.open(version).then(cache =>
    cache.addAll(assets.map(url => new Request(url, {cache:'reload'})))
  ))
})

self.addEventListener('activate', event => {
  event.waitUntil((async () => {
    for (const key of await caches.keys()) {
      if (key.startsWith(prefix) && key !== version) await caches.delete(key)
    }
    await self.clients.claim()
  })())
})

self.addEventListener('fetch', event => {
  if (event.request.method !== 'GET') return
  const url = new URL(event.request.url)
  url.search = ''
  const key = url.href === root ? assets[0] : url.href
  if (!assets.includes(key)) return
  event.respondWith((async () => {
    const cache = await caches.open(version)
    try {
      const response = await fetch(event.request)
      if (response.ok && response.type === 'basic') {
        await cache.put(key, response.clone()).catch(() => {})
        return response
      }
      return (await cache.match(key)) || response
    } catch (error) {
      const saved = await cache.match(key)
      if (saved) return saved
      throw error
    }
  })())
})
