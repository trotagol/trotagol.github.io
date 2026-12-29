// Trotagol sin conexión: primero la red; si no hay, la última copia guardada
const C='trotagol-17';
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.add(new Request('./',{cache:'reload'}))).catch(()=>{}))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET'||new URL(r.url).origin!==location.origin)return;const pag=r.mode==='navigate';
  e.respondWith(fetch(pag?new Request(r.url,{cache:'no-cache',credentials:'same-origin'}):r).then(x=>{if(x.ok){const y=x.clone();caches.open(C).then(c=>c.put(pag?'./':r,y))}return x}).catch(()=>caches.match(pag?'./':r).then(x=>x||Response.error())))});
// Los avisos: llegan aunque la web esté cerrada, y al tocarlos se abre la pantalla que toca
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}
  e.waitUntil(self.registration.showNotification(d.t||'Trotagol',{body:d.c||'Los siete juegos de hoy te esperan.',icon:'icono-192.png',badge:'aviso.png',tag:'trotagol-'+(d.k||'dia'),lang:'es',data:{u:/^#[a-z]+$/.test(d.u||'')?d.u:'#hoy'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL(e.notification.data?.u||'#hoy',self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async L=>{const w=L.find(x=>x.url.startsWith(self.registration.scope));if(!w)return self.clients.openWindow(u);await w.focus();w.postMessage({ir:u.split('#')[1]})}))});
