const C="masu-v13";
self.addEventListener("install",e=>e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html","materi.js","config.js","versus.js","room.js","alur.js","manifest.webmanifest","icon-192.png","icon-512.png"]))));
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const s=r.clone();caches.open(C).then(c=>c.put(e.request,s))}return r}).catch(()=>caches.match(e.request)));
});
