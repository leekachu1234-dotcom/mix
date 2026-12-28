// 그림은 한 번 받으면 폰에 두고 쓴다. 게임 파일은 늘 새것을 먼저 찾고, 인터넷이 없을 때만 둔 것을 쓴다
const C='mix-1';
self.addEventListener('install',()=>self.skipWaiting());
self.addEventListener('activate',e=>e.waitUntil((async()=>{for(const k of await caches.keys())if(k!==C)await caches.delete(k);await clients.claim()})()));
self.addEventListener('fetch',e=>{const q=e.request,u=new URL(q.url);if(q.method!=='GET'||u.origin!==location.origin)return;
 const img=/\.(webp|png|jpg|mp3|flac)$/.test(u.pathname),ver=/\.js$/.test(u.pathname)&&u.search.startsWith('?v=');
 e.respondWith((async()=>{const c=await caches.open(C),h=await c.match(q);
  const net=()=>fetch(q).then(r=>{if(r.ok&&r.status===200)c.put(q,r.clone()).catch(()=>{});return r});
  if(h&&ver)return h;
  if(h&&img){e.waitUntil(fetch(q,{cache:'no-cache'}).then(r=>r.ok&&c.put(q,r)).catch(()=>{}));return h}
  try{return await net()}catch(x){if(h)return h;throw x}})())});
