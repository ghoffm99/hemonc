const C='hemonc-2.0.0';
const ASSETS=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png','./apple-touch-icon.png'];
const get=(r,ms)=>new Promise((ok,no)=>{setTimeout(no,ms);fetch(r,{cache:'no-cache'}).then(x=>x.ok?ok(x):no(),no);});
// A missing file must never block an update: each one is cached on its own.
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(C).then(c=>Promise.all(ASSETS.map(a=>get(a,20000).then(r=>c.put(a,r)).catch(()=>{})))));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  const saved=()=>caches.match(e.request,{ignoreSearch:true});
  // The page itself: newest version if online (4 s limit), otherwise the saved one.
  if(e.request.mode==='navigate')e.respondWith(get(e.request.url,4000).then(r=>{const cp=r.clone();e.waitUntil(caches.open(C).then(c=>c.put('./index.html',cp)));return r;}).catch(()=>caches.match('./index.html').then(r=>r||fetch(e.request))));
  else e.respondWith(saved().then(r=>r||fetch(e.request)));
});
// Paper alerts
self.addEventListener('push',e=>{let d={};try{d=e.data.json();}catch(x){}
  e.waitUntil(Promise.all([self.registration.showNotification(d.title||'New papers',{body:d.body||'',icon:'icon-192.png',badge:'icon-192.png',tag:d.tag||'papers'}),self.navigator.setAppBadge?self.navigator.setAppBadge(d.n||1).catch(()=>{}):0]));});
self.addEventListener('notificationclick',e=>{e.notification.close();
  e.waitUntil(self.clients.matchAll({type:'window',includeUncontrolled:true}).then(ws=>{const u=new URL('./#papers',self.registration.scope).href;const w=ws[0];return w?w.focus().then(()=>w.navigate(u)).catch(()=>self.clients.openWindow(u)):self.clients.openWindow(u);}));});
