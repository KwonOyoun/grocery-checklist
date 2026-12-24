const CACHE = "grocery-pwa-v1";
const ASSETS = ["./","./index.html","./app.js","./manifest.webmanifest","./icon-192.png","./icon-512.png"];
self.addEventListener("install", event => {event.waitUntil(caches.open(CACHE).then(cache => cache.addAll(ASSETS)).then(()=>self.skipWaiting()));});
self.addEventListener("activate", event => {event.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(key=>key.startsWith("grocery-pwa-")&&key!==CACHE).map(key=>caches.delete(key)))).then(()=>self.clients.claim()));});
self.addEventListener("fetch", event => {
 const request=event.request;
 if(request.method!=="GET"||new URL(request.url).origin!==location.origin)return;
 if(request.mode==="navigate"){event.respondWith(fetch(request).catch(()=>caches.match("./index.html")));return}
 event.respondWith(caches.match(request).then(cached=>cached||fetch(request)));
});
