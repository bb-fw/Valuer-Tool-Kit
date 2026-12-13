// Network first, cache fallback. Add new files (e.g. new blocks) to FILES.
const CACHE='vtk-0.3.0';
const FILES=['./','index.html','app.css','manifest.webmanifest','icon-192.png','icon-512.png','js/core.js','js/db.js','js/ui.js','js/options.js','js/registry.js','js/blocks/shared.js','js/blocks/caseData.js','js/blocks/general.js','js/blocks/rooms.js'];
self.addEventListener('install',e=>e.waitUntil(caches.open(CACHE).then(c=>c.addAll(FILES)).then(()=>self.skipWaiting())));
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(n=>n.startsWith('vtk-')&&n!==CACHE).map(n=>caches.delete(n)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{if(e.request.method!=='GET')return;
e.respondWith(fetch(e.request).then(r=>{if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
