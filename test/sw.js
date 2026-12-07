// Офлайн-кэш справочника. При обновлении сайта поменяйте VERSION, чтобы телефоны подтянули новую версию.
const VERSION='dubai-v6';
const CORE=['./','./index.html','./manifest.webmanifest','./icon-192.png','./icon-512.png'];
self.addEventListener('install',e=>{ e.waitUntil(caches.open(VERSION).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting())) });
self.addEventListener('activate',e=>{ e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==VERSION&&k!=='dubai-img').map(k=>caches.delete(k)))).then(()=>self.clients.claim())) });
self.addEventListener('fetch',e=>{
  const r=e.request; if(r.method!=='GET') return;
  const u=new URL(r.url);
  // страница: сначала сеть (свежие данные), без сети — из кэша
  if(r.mode==='navigate' || (u.origin===location.origin && /index\.html$|\/$/.test(u.pathname))){
    e.respondWith(fetch(r).then(res=>{ const cp=res.clone(); caches.open(VERSION).then(c=>c.put('./index.html',cp)); return res }).catch(()=>caches.match('./index.html')));
    return;
  }
  // картинки, карта, шрифты: сначала кэш
  if((u.origin===location.origin && u.pathname.includes('/img/')) || /tile\.openstreetmap\.org|cdnjs\.cloudflare\.com|fonts\.(googleapis|gstatic)\.com/.test(u.host)){
    e.respondWith(caches.open('dubai-img').then(c=>c.match(r).then(hit=>hit||fetch(r).then(res=>{ if(res.ok||res.type==='opaque') c.put(r,res.clone()); return res }))));
  }
});
