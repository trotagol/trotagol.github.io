// Trotagol sin conexión: primero la red; si no hay, la última copia guardada
const C='trotagol-12';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add(new Request('./',{cache:'reload'}))).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;const pag=r.mode==='navigate';
  e.respondWith(fetch(pag?new Request(r.url,{cache:'no-cache',credentials:'same-origin'}):r).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(pag?'./':r,y))}return x}).catch(()=>caches.match(pag?'./':r).then(x=>x||Response.error())))});
