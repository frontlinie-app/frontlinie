// Bewaart de app op het toestel, zodat hij meteen opent en ook zonder internet werkt. Raakt alleen zijn eigen bewaarplek aan.
// Een nieuwe versie wordt op de achtergrond klaargezet; de app vraagt dan of je wilt bijwerken.
const VERSIE='6c78065965',PLEK='frontlinie-07e2496715',PAGINA={"./":"297c2ef90edd74c367ffb93f0efd2a0a5b0eb5fe8c6fda5832652b5377403e8a","app.html":"a9c4f9e6443aa99660ed33f1b1839481eed87bf9ddac357bf065204a5445025d"},REST=["manifest.json","icoon-192.png"];
const hex=b=>[...new Uint8Array(b)].map(x=>x.toString(16).padStart(2,'0')).join('');
// vers van het net, en alleen goed als de controlesom klopt: anders blijft de oude versie staan en probeert de browser het later opnieuw
const haal=async(k,p)=>{const a=await fetch(p,{cache:'reload'});if(!a.ok)throw Error(p);const b=await a.clone().arrayBuffer();if(hex(await crypto.subtle.digest('SHA-256',b))!==PAGINA[p])throw Error('nog niet compleet: '+p);await k.put(p,a)};
self.addEventListener('install',e=>e.waitUntil((async()=>{const k=await caches.open(PLEK);await Promise.all(Object.keys(PAGINA).map(p=>haal(k,p)));await k.addAll(REST.map(p=>new Request(p,{cache:'reload'})));await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(l=>Promise.all(l.filter(k=>k.startsWith('frontlinie-')&&k!==PLEK).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('message',e=>{if(e.data==='versie'&&e.source)e.source.postMessage({versie:VERSIE})});
// eerst uit de eigen kast, anders van het net
const naam=r=>{const u=new URL(r.url),p=u.href.slice(self.registration.scope.length).replace(/[?#].*$/,'');return r.mode!=='navigate'?r:PAGINA[p]?p:p===''||p==='index.html'?'./':null};
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||!r.url.startsWith(self.registration.scope))return;const n=naam(r);if(!n)return;
 e.respondWith(caches.open(PLEK).then(k=>k.match(n)).then(a=>a||fetch(r).then(b=>{if(b.ok&&r.mode!=='navigate'){const d=b.clone();e.waitUntil(caches.open(PLEK).then(k=>k.put(r,d)))}return b})))});
