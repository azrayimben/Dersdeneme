const CACHE_NAME="azra-yks-2027-offline-v11";
const CORE=["./","./index.html","./denemeler.html","./soru-gunlugu.html","./soru-matematik.html","./soru-fizik.html","./soru-kimya.html","./soru-biyoloji.html","./manifest.webmanifest","./icon.svg","./icon-192.png","./icon-512.png","./offline.js"];
const RUNTIME_HOSTS=["cdn.jsdelivr.net","fonts.googleapis.com","fonts.gstatic.com"];
self.addEventListener("install",event=>{
  event.waitUntil((async()=>{
    const cache=await caches.open(CACHE_NAME);
    await Promise.all(CORE.map(path=>cache.add(path).catch(()=>null)));
    self.skipWaiting();
  })());
});
self.addEventListener("activate",event=>{
  event.waitUntil((async()=>{
    const keys=await caches.keys();
    await Promise.all(keys.filter(key=>key.startsWith("azra-yks-")&&key!==CACHE_NAME).map(key=>caches.delete(key)));
    await self.clients.claim();
  })());
});
self.addEventListener("fetch",event=>{
  const req=event.request;
  if(req.method!=="GET")return;
  const url=new URL(req.url);
  if(url.origin===self.location.origin){
    // Sayfalar çevrimiçiyken güncellenir; bağlantı yoksa kayıtlı sürüm açılır.
    if(req.mode==="navigate"){
      event.respondWith(fetch(req).then(res=>{
        if(res&&res.ok){const copy=res.clone();caches.open(CACHE_NAME).then(cache=>cache.put(req,copy));}
        return res;
      }).catch(async()=> (await caches.match(req))||(await caches.match("./index.html"))));
    }else{
      event.respondWith(caches.match(req).then(cached=>{
        const update=fetch(req).then(res=>{if(res&&res.ok){const copy=res.clone();caches.open(CACHE_NAME).then(cache=>cache.put(req,copy));}return res;}).catch(()=>cached);
        return cached||update;
      }));
    }
  }else if(RUNTIME_HOSTS.includes(url.hostname)){
    // Supabase istemcisi, grafik kütüphanesi ve yazı tipleri ilk çevrimiçi ziyarette saklanır.
    event.respondWith(caches.match(req).then(cached=>cached||fetch(req).then(res=>{
      if(res&&res.ok){const copy=res.clone();caches.open(CACHE_NAME).then(cache=>cache.put(req,copy));}
      return res;
    })));
  }
});
