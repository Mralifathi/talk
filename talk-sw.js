/* Talk service worker: network first, so updates always arrive; cached copy opens the page if offline */
const C="talk-v1";
self.addEventListener("install",e=>{self.skipWaiting()});
self.addEventListener("activate",e=>{e.waitUntil(self.clients.claim())});
self.addEventListener("fetch",e=>{
  if(e.request.method!=="GET")return;const u=new URL(e.request.url);if(u.origin!==location.origin)return;
  e.respondWith(fetch(e.request).then(r=>{if(r.ok){const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp)).catch(()=>{})}return r}).catch(()=>caches.match(e.request).then(m=>m||caches.match("./"))));
});
/* v73: phone alerts (Web Push). The teacher's Talk sends a short message; it shows here even when Talk is closed. */
self.addEventListener("push",e=>{
  let d={};try{d=e.data.json()}catch(x){try{d={b:e.data.text()}}catch(y){}}
  e.waitUntil(self.registration.showNotification(d.t||"📞 Talk",{body:d.b||"Your teacher is calling — tap to join",icon:"talk-icon-192.png",badge:"talk-icon-192.png",tag:"talk-call",renotify:true,requireInteraction:true,vibrate:[300,150,300,150,300],data:{u:d.u||"./"}}));
});
self.addEventListener("notificationclick",e=>{
  e.notification.close();const u=(e.notification.data&&e.notification.data.u)||"./";
  e.waitUntil(clients.matchAll({type:"window",includeUncontrolled:true}).then(l=>{
    for(const c of l){if("focus" in c&&c.url.split("?")[0]===new URL(u,self.location.href).href.split("?")[0]){return c.focus()}}
    return clients.openWindow(u)}));
});
