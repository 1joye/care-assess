const C='chms-v38',F=['./','index.html','style.css','chat.js','auth.js','profile.js','tips.js','stg.js','manifest.json','icon.svg','icon-192.png','icon-512.png','bg.svg','pattern.svg','photo.jpg','me.jpg'];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>c.addAll(F)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n!=C&&n!='stg').map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!='GET')return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const x=r.clone();caches.open(C).then(c=>c.put(e.request,x))}return r}).catch(async()=>await(await caches.open(C)).match(e.request,{ignoreSearch:true})||await caches.match(e.request)||Response.error()))});
