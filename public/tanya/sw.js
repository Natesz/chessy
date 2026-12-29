// Internet nélküli működés. HA BÁRMELYIK FÁJL VÁLTOZIK, a VERSION számot növelni kell!
const VERSION = 'tanya-12'
const FILES = ['index.html', 'style.css', 'main.js', 'sim.js', 'house.js', 'houseview.js', 'build.js', 'view.js', 'models.js', 'look.js', 'three.js', 'manifest.webmanifest', 'icon-180.png', 'icon-192.png', 'icon-512.png']
// Csak akkor vált új verzióra, ha minden fájl épségben megjött: kitételkor a szerver pár másodpercig
// egy hiányzó .js helyett is adhat HTML-oldalt, azt nem szabad elmenteni.
async function load() {
  const c = await caches.open(VERSION)
  const all = await Promise.all(FILES.map(async (f) => {
    const r = await fetch(new Request(f, { cache: 'reload' }))
    if (!r.ok || (f !== 'index.html' && /text\/html/.test(r.headers.get('content-type') ?? ''))) throw new Error(`hibás fájl: ${f}`)
    return [f, r]
  }))
  await Promise.all(all.map(([f, r]) => c.put(f, r)))
  await self.skipWaiting()
}
self.addEventListener('install', e => e.waitUntil(load()))
self.addEventListener('activate', e => e.waitUntil(
  caches.keys().then(ks => Promise.all(ks.filter(k => k.startsWith('tanya-') && k !== VERSION).map(k => caches.delete(k)))),
))
self.addEventListener('fetch', (e) => {
  if (e.request.method !== 'GET') return
  e.respondWith(caches.open(VERSION).then(c => c.match(e.request.mode === 'navigate' ? 'index.html' : e.request, { ignoreSearch: true })).then(r => r ?? fetch(e.request)))
})
