const cache="bench-c524c282944b", files=["./", "./ai.js", "./app.js", "./audio.js", "./icon.png", "./index.html", "./manifest.webmanifest", "./model.js", "./protocols.js", "./pubmed.js", "./schedule.js", "./small.png", "./style.css", "./sync.js", "./vendor/chi_sim.traineddata.gz", "./vendor/core.wasm.js", "./vendor/eng.traineddata.gz", "./vendor/fflate.js", "./vendor/NOTICE.txt", "./vendor/qrcode.js", "./vendor/tesseract.min.js", "./vendor/worker.min.js"];
self.oninstall=e=>e.waitUntil(caches.open(cache).then(c=>c.addAll(files)).then(()=>self.skipWaiting()));
self.onactivate=e=>e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith('bench-')&&k!==cache).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));
self.onfetch=e=>{
 const u=new URL(e.request.url);
 if(e.request.method!=='GET'||u.origin!==location.origin||u.pathname.includes('/api/')||u.pathname.endsWith('/lan.json')||u.pathname.endsWith('/version.json'))return;
 const isStaticAsset=u.pathname.includes('/vendor/')||/\.(?:png|gz|ico)$/i.test(u.pathname);
 if(isStaticAsset){
  e.respondWith(caches.open(cache).then(c=>c.match(e.request)).then(r=>r||fetch(e.request)));
  return;
 }
 e.respondWith(
  fetch(e.request,{cache:'no-cache'}).then(res=>{
   if(res&&res.status===200){const copy=res.clone();caches.open(cache).then(c=>c.put(e.request,copy)).catch(()=>{});}
   return res;
  }).catch(()=>caches.open(cache).then(c=>c.match(e.request)).then(r=>r||(e.request.mode==='navigate'?caches.match('./index.html'):Response.error())))
 );
};
