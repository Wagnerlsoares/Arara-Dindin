// Service worker: deixa o app abrir sem internet.
// Tenta a internet primeiro (assim suas alterações no código aparecem) e, se estiver offline, usa a cópia guardada.
const C='arara-dindin-v4',ARQ=['./','index.html','manifest.json','icon-192.png','icon-512.png','splash.jpg'];
self.addEventListener('install',e=>e.waitUntil(caches.open(C).then(c=>c.addAll(ARQ))));
self.addEventListener('fetch',e=>{
  // Não mexe nas chamadas ao servidor de sincronização (outro endereço) nem em envios (PUT/POST)
  if(e.request.method!=='GET'||new URL(e.request.url).origin!==location.origin)return;
  e.respondWith(
    fetch(e.request).then(r=>{const cp=r.clone();caches.open(C).then(c=>c.put(e.request,cp));return r})
    .catch(()=>caches.match(e.request)));
});
