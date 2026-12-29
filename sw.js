// two jobs. 1: the site opens without a network: what comes from this site is fetched fresh and a copy is kept, and the copy is used when there is no answer.
// The scanner in t/ is 11 MB and never changes, so it is taken from the copy; a new scanner needs a new name in SCAN
const PAGE='mida-page',SCAN='mida-scan-1',HOME=new URL('./',self.registration.scope).href,FIRST=['./','manifest.webmanifest','manifest.en.webmanifest','icon-192.png','rubik-he.woff2','rubik-la.woff2'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(PAGE).then(c=>c.addAll(FIRST.map(f=>new Request(f,{cache:'no-cache'})))))});
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k.startsWith('mida-scan-')&&k!==SCAN)await caches.delete(k);await self.clients.claim()})()));
const keep=async(name,key,r)=>{if(r.ok&&r.type==='basic')await(await caches.open(name)).put(key,r).catch(()=>{})};
async function get(e,key){const old=await(await caches.open(key.startsWith(HOME+'t/')?SCAN:PAGE)).match(key),scan=key.startsWith(HOME+'t/');if(old&&scan)return old;
 const net=fetch(key,{cache:scan?'default':'no-cache'}).then(r=>{e.waitUntil(keep(scan?SCAN:PAGE,key,r.clone()));return r});if(!old)return net;
 // a slow network waits 3 seconds, then the copy opens; the fresh one is kept for next time
 net.catch(()=>{});e.waitUntil(net.catch(()=>{}));return Promise.race([net.then(r=>r.ok?r:old,()=>old),new Promise(y=>setTimeout(y,3000,old))])}
// 2: sharing from another app (Android): keeps what was shared on this device for a moment, and opens the site, which reads it and deletes it
async function share(e){try{const f=await e.request.formData();await caches.delete('mida-share');const c=await caches.open('mida-share');await c.put(HOME+'shared/text',new Response(['title','text','url'].map(k=>f.get(k)||'').join(' ')));
  for(const[i,p]of f.getAll('pics').slice(0,6).entries())if(p?.size)await c.put(HOME+'shared/'+i,new Response(p,{headers:{'Content-Type':p.type}}))}catch{}return Response.redirect(HOME+'#shared',303)}
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),key=u.origin+u.pathname;if(e.request.method==='POST'&&key===HOME+'share')return e.respondWith(share(e));
 if(e.request.method==='GET'&&key.startsWith(HOME)&&!e.request.headers.has('range'))e.respondWith(get(e,key===HOME+'index.html'?HOME:key))});
