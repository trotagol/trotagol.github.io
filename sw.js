// Trotagol sin conexión. El empaquetador rellena estas dos listas: el programa de esta versión y la huella de cada imagen y sonido
const CODIGO=["trotagol.48c1eb9a.js","trotagol.6848e9be.css","historia.422c298b.js","nombres.037a6da6.js"],FIJOS={"portada.png":"f7cb7262","icono-192.png":"443288a9","icono-512.png":"7252daa6","aviso.png":"13c3ecf9","estadio.webp":"b13876a3","cesped.webp":"a241be5b","tela.webp":"b92b097c","tela-retro.webp":"f58f1b16","cofres.webp":"feecb53b","cofre-bronce.webp":"5827b2fa","cofre-plata.webp":"cd1bffcb","cofre-oro.webp":"8b222268","cofre-sorpresa.webp":"09e16dc4","cofre-anuncio.webp":"9d59ea4e","cofre-bienvenida.webp":"343df779","centro.webp":"368d523d","cancha.webp":"dd0b2257","taquilla.webp":"f34f91f9","tunel.webp":"273a090b","copa.webp":"68eb39c1","eterno.webp":"fdbbf59e","cancha-barrio.webp":"11a8d142","cancha-pueblo.webp":"7a6f00d3","vista-barrio.webp":"b321c3fb","vista-pueblo.webp":"8ae279c6","vista-estadio.webp":"7a049c6d","gente.webp":"fd84ba4f","munecos.webp":"eda828fa","club.webp":"b854ef41","camino.webp":"49ec94ec","esc-bar.webp":"7298fcb2","esc-futbolin.webp":"ab0e5778","esc-futbolin-fin.webp":"70d780dd","esc-futbolin-10.webp":"fa7ed389","esc-autobus.webp":"120c3987","esc-despacho.webp":"8adeb4a8","esc-aeropuerto.webp":"5bd5ac87","esc-mesa.webp":"a1650cb5","esc-calle.webp":"a9648442","musica-juego-1.mp3":"72b57508","musica-juego-2.mp3":"1b2629cb","musica-juego-3.mp3":"74aeef03","musica-juego-4.mp3":"11e06c3a","musica-partido-1.mp3":"f0f8c441","musica-partido-2.mp3":"47807db4","musica-partido-3.mp3":"1ff80f86","musica-copa.mp3":"f50f625d","musica-historia.mp3":"f4860ab1","musica-final.mp3":"e4b0a787","musica-pista.mp3":"4a542427","musica-ascenso.mp3":"bba36d46","sonidos.mp3":"bac151c0","letra-archivo.woff2":"4b7d5056","letra-archivo-ext.woff2":"bdc8d8c8","letra-prensa.woff2":"facefcd7","letra-mano.woff2":"3b058784"};
/* cada versión guarda su página junto a SU programa, así que nunca se mezclan dos. Lo que no cambia de una a otra se queda en FIJO */
const VER='trotagol-'+(CODIGO[0]||'pruebas'),FIJO='trotagol-fijos',RAIZ=new URL('./',location).href,ESPERA=5000;
self.addEventListener('install',e=>e.waitUntil((async()=>{
  const c=await caches.open(VER),p=await fetch(new Request(RAIZ,{cache:'no-cache'}));if(!p.ok)throw new Error('portada '+p.status);
  /* si justo se está publicando otra versión, la página y el programa no casan: se deja para la próxima visita */
  if(CODIGO.length&&!(await p.clone().text()).includes(CODIGO[0]))throw new Error('versiones distintas');
  for(const f of CODIGO){const y=await caches.match(RAIZ+f)||await fetch(f);if(!y.ok)throw new Error(f);await c.put(RAIZ+f,y)}await c.put(RAIZ,p);await self.skipWaiting()})()));
self.addEventListener('activate',e=>e.waitUntil((async()=>{
  for(const k of await caches.keys())if(k!==VER&&k!==FIJO)await caches.delete(k);
  const f=await caches.open(FIJO);for(const r of await f.keys()){const u=new URL(r.url);if(FIJOS[u.pathname.split('/').pop()]!==u.search.slice(1))await f.delete(r)}
  await self.clients.claim()})()));
/* la página: siempre la de la red. Si no hay, o tarda demasiado, la última guardada */
async function pagina(r,ev){const u=new URL(r.url),k=u.origin+u.pathname.replace(/index\.html$/,''),red=fetch(new Request(r.url,{cache:'no-cache',credentials:'same-origin'}));
  if(k!==RAIZ)ev.waitUntil(red.then(x=>{if(!x.ok)return;const z=x.clone();return caches.open(VER).then(c=>c.put(k,z))}).catch(()=>{}));
  const guardada=()=>caches.match(k,{cacheName:VER});let h;
  try{return await Promise.race([red,new Promise((_,no)=>h=setTimeout(no,ESPERA))])}catch{return await guardada()||red.catch(()=>Response.error())}finally{clearTimeout(h)}}
/* imágenes y sonidos: de lo guardado mientras no cambien. Si cambian, cambia su huella y se bajan una vez */
async function fijo(r,n,ev){const k=RAIZ+n+'?'+FIJOS[n],y=await caches.match(k,{cacheName:FIJO});if(y)return y;
  const x=await fetch(new Request(r.url,{cache:'no-cache'}));if(x.status===200){const z=x.clone();ev.waitUntil(caches.open(FIJO).then(c=>c.put(k,z)).catch(()=>{}))}return x}
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;const n=u.pathname.split('/').pop();
  if(r.mode==='navigate')e.respondWith(pagina(r,e));
  else if(CODIGO.includes(n))e.respondWith(caches.match(RAIZ+n,{cacheName:VER}).then(y=>y||fetch(r)));
  else if(FIJOS[n]&&!r.headers.has('range'))e.respondWith(fijo(r,n,e))});
// Los avisos: llegan aunque la web esté cerrada, y al tocarlos se abre la pantalla que toca
self.addEventListener('push',e=>{let d={};try{d=e.data.json()}catch{}
  e.waitUntil(self.registration.showNotification(d.t||'Trotagol',{body:d.c||'Los siete juegos de hoy te esperan.',icon:'icono-192.png',badge:'aviso.png',tag:'trotagol-'+(d.k||'dia'),lang:'es',data:{u:/^#[a-z]+$/.test(d.u||'')?d.u:'#hoy'}}))});
self.addEventListener('notificationclick',e=>{e.notification.close();const u=new URL(e.notification.data?.u||'#hoy',self.registration.scope).href;
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(async L=>{const w=L.find(x=>x.url.startsWith(self.registration.scope));if(!w)return self.clients.openWindow(u);await w.focus();w.postMessage({ir:u.split('#')[1]})}))});
