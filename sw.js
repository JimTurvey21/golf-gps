// Keeps the app, and the aerial photos you have already looked at, on the phone.
const APP='somers-app-v5',PHOTOS='somers-photos-v1',FILES=['./','leaflet.js','leaflet.css','icon.png'];
self.addEventListener('install',e=>e.waitUntil(caches.open(APP).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==APP&&k!==PHOTOS).map(k=>caches.delete(k)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET')return;
  const u=new URL(e.request.url);
  if(u.hostname==='orthos.its.ny.gov'){
    e.respondWith(caches.open(PHOTOS).then(async c=>{
      const hit=await c.match(e.request.url);if(hit)return hit;
      const r=await fetch(e.request);
      if(r.ok||r.type==='opaque')e.waitUntil(c.put(e.request.url,r.clone()).catch(()=>{}));
      return r}));
  }else if(u.origin===location.origin){
    const nav=e.request.mode==='navigate',key=nav?'./':e.request;
    // always ask GitHub for the newest page instead of trusting a saved copy
    e.respondWith((nav?fetch(u.href,{cache:'no-cache'}):fetch(e.request)).then(r=>{if(r.ok){const c=r.clone();e.waitUntil(caches.open(APP).then(k=>k.put(key,c)))}return r}).catch(()=>caches.match(key)));
  }
});
