const CACHE='roster-v1';
const FILES=['./','index.html','manifest.webmanifest','icon-180.png','icon-192.png','icon-512.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('roster-')&&x!==CACHE).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
/* ออนไลน์: ดึงของใหม่ก่อน / ออฟไลน์: ใช้ที่เก็บไว้ */
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.hostname==='api.github.com')return;
  e.respondWith(fetch(e.request).then(r=>{
    if((r.ok||r.type==='opaque')&&!(u.origin===location.origin&&u.search)){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}
    return r;
  }).catch(()=>caches.match(e.request,{ignoreSearch:true}).then(r=>r||(e.request.mode==='navigate'?caches.match('index.html'):Response.error()))));
});
