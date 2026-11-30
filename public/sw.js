// Cache only public static assets. Never cache accounts, API responses, or drafts.
const CACHE='jansahaay-static-v1';
self.addEventListener('install',event=>{event.waitUntil(caches.open(CACHE).then(cache=>cache.addAll(['/favicon.svg','/manifest.webmanifest'])));self.skipWaiting()});
self.addEventListener('activate',event=>{event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener('fetch',event=>{const url=new URL(event.request.url);if(event.request.method!=='GET'||url.origin!==self.location.origin||!['/favicon.svg','/manifest.webmanifest'].includes(url.pathname))return;event.respondWith(caches.match(event.request).then(cached=>cached||fetch(event.request)))});
