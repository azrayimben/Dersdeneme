const CACHE_NAME="azra-yks-2027-offline-v10";
const CORE=["./","./index.html","./denemeler.html","./soru-gunlugu.html","./soru-matematik.html","./soru-fizik.html","./soru-kimya.html","./soru-biyoloji.html","./manifest.webmanifest","./icon.svg","./icon-192.png","./icon-512.png","./offline.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE_NAME).then(c=>c.addAll(CORE)).catch(()=>{}));self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE_NAME).map(k=>caches.delete(k)))));self.clients.claim()});
self.addEventListener("fetch",e=>{
 const req=e.request;if(req.method!=="GET")return;
 const url=new URL(req.url);
 // Same-origin application pages/assets: network first, cached fallback.
 if(url.origin===self.location.origin){
  e.respondWith(fetch(req).then(res=>{if(res&&res.ok){const copy=res.clone();caches.open(CACHE_NAME).then(c=>c.put(req,copy))}return res}).catch(()=>caches.match(req).then(r=>r||caches.match("./index.html"))));
 } else if(["cdn.jsdelivr.net","fonts.googleapis.com","fonts.gstatic.com"].includes(url.hostname)){
  // Cache external runtime libraries/fonts after first successful visit.
  e.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(res=>{if(res&&res.ok){const copy=res.clone();caches.open(CACHE_NAME).then(c=>c.put(req,copy))}return res})));
 }
});
