// only for sharing from another app (Android): keeps what was shared on this device for a moment, and opens the site, which reads it and deletes it. Nothing else goes through here
self.addEventListener('install',()=>self.skipWaiting());self.addEventListener('activate',e=>e.waitUntil(self.clients.claim()));
self.addEventListener('fetch',e=>{const u=new URL(e.request.url),home=new URL('./',self.registration.scope).href;if(e.request.method!=='POST'||u.origin+u.pathname!==home+'share')return;
 e.respondWith((async()=>{try{const f=await e.request.formData();await caches.delete('mida-share');const c=await caches.open('mida-share');await c.put(home+'shared/text',new Response(['title','text','url'].map(k=>f.get(k)||'').join(' ')));
  for(const[i,p]of f.getAll('pics').slice(0,6).entries())if(p?.size)await c.put(home+'shared/'+i,new Response(p,{headers:{'Content-Type':p.type}}))}catch{}return Response.redirect(home+'#shared',303)})())});
