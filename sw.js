const CACHE = "myverse-v1";
const FILES = ["/", "/myverse-appv2.html", "/myverse.css", "/myverse-app.js", "/myverse-social.js", "/myverse-constelacao.js", "/myverse-profile.js", "/perfil.html"];
self.addEventListener("install", e => { e.waitUntil(caches.open(CACHE).then(c => c.addAll(FILES)).then(() => self.skipWaiting())); });
self.addEventListener("activate", e => { e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE).map(k => caches.delete(k)))).then(() => self.clients.claim())); });
self.addEventListener("fetch", e => { e.respondWith(caches.match(e.request).then(r => r || fetch(e.request).then(res => { const clone = res.clone(); caches.open(CACHE).then(c => c.put(e.request, clone)); return res; }).catch(() => caches.match("/myverse-appv2.html")))); });
