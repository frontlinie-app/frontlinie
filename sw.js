// Bewaart de app op het toestel, zodat hij ook zonder internet werkt. Raakt alleen zijn eigen bewaarplek aan.
const PLEK='frontlinie-b1405c0b22',LIJST=['./','manifest.json','icoon-192.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(PLEK).then(c=>c.addAll(LIJST)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('frontlinie-')&&k!==PLEK).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;
 const net=fetch(r).then(a=>{if(a.ok){const k=a.clone();caches.open(PLEK).then(c=>c.put(r.mode==='navigate'?'./':r,k))}return a}),kast=()=>caches.open(PLEK).then(c=>c.match(r.mode==='navigate'?'./':r));
 // eerst het net, zodat iedereen de nieuwste versie heeft; duurt dat te lang, dan uit de eigen kast
 e.respondWith(r.mode==='navigate'?Promise.race([net,new Promise((_,n)=>setTimeout(n,2500))]).catch(()=>kast().then(a=>a||net)):kast().then(a=>a||net));e.waitUntil(net.catch(()=>{}));});
