const C='treeger-v179';
self.addEventListener('install',e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(['./','index.html','manifest.json','q.html','icon-192.png','icon-512.png'])).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{const u=new URL(e.request.url);if(e.request.method!=='GET'||u.origin!==location.origin)return;
e.respondWith(fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r}).catch(()=>caches.match(e.request,{ignoreSearch:true})))});
/* Treeger v179: notification click opens the project; push handler is
   ready for the server stage (no sender/VAPID yet). */
self.addEventListener('notificationclick',e=>{
  e.notification.close();
  const d=e.notification.data||{};
  const url=d.url||'./';
  e.waitUntil(clients.matchAll({type:'window',includeUncontrolled:true}).then(cs=>{
    for(const c of cs){
      if('focus' in c){
        c.focus();
        if(d.projectId)c.postMessage({type:'treeger-open-project',projectId:d.projectId,visitId:d.visitId||''});
        return;
      }
    }
    return clients.openWindow(url);
  }));
});
self.addEventListener('push',e=>{
  let data={};
  try{data=e.data?e.data.json():{}}catch(_){data={body:e.data?e.data.text():''}}
  const title=data.title||'Treeger · תזכורת';
  e.waitUntil(self.registration.showNotification(title,{
    body:data.body||'',icon:'icon-192.png',badge:'icon-192.png',dir:'rtl',lang:'he',
    tag:data.tag||('push:'+Date.now()),
    data:{projectId:data.projectId||'',visitId:data.visitId||'',
      url:data.url||(data.projectId?'./?v179project='+encodeURIComponent(data.projectId):'./')}
  }));
});
