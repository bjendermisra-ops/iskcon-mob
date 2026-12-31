/* Public asset cache. Never cache registration/auth/API/payment requests. */
const PREFIX='temple-public-cache-', CACHE=PREFIX+'v2', MAX_IMAGES=24;
const root=new URL(self.registration.scope);
const guide=new URL('guide.html',root);
const poses=new Set(['media/guide/pancha-v1.webp','media/guide/nama-v1.webp','media/guide/seva-v1.webp','media/guide/krishna-small-v1.webp','media/guide/pancha-small-v1.webp','media/guide/japa-small-v1.webp','media/guide/tilak-small-v1.webp','media/guide/bhoga-small-v1.webp','media/guide/gaura-panchanga-small-v1.webp','media/guide/family-small-v1.webp','media/guide/nama-small-v1.webp','media/guide/seva-small-v1.webp','media/guide/krishna-v1.webp','media/guide/kirtan-v1.webp','media/guide/japa-v1.webp','media/guide/tilak-v1.webp','media/guide/bhoga-v1.webp','media/guide/family-v1.webp','media/guide/gaura-dandavat-v1.webp','media/guide/gaura-panchanga-v1.webp','media/guide/guru-panchanga-v1.webp','media/guide/radha-dandavat-v1.webp','pranam-full-v1.webp','pranam-kneel-v1.webp'].map(path=>new URL(path,root).pathname));
const pune=new URL('pune.html',root).pathname;
const academyAssets=new URL('academy/assets/',root).pathname;
self.addEventListener('install',event=>{
  event.waitUntil((async()=>{try{
    const cache=await caches.open(CACHE);
    await cache.add(new Request(guide,{credentials:'omit',cache:'reload'})).catch(()=>{});
    const page=await fetch(new URL('pune.html',root),{cache:'reload',credentials:'omit'});
    if(page.ok)await cache.put(new URL('pune.html',root),page);
  }catch{} await self.skipWaiting()})());
});
self.addEventListener('activate',event=>{
  event.waitUntil((async()=>{for(const name of await caches.keys())if(name.startsWith(PREFIX)&&name!==CACHE)await caches.delete(name);await self.clients.claim()})());
});
let trimQueue=Promise.resolve();
function remember(request,response){
  trimQueue=trimQueue.catch(()=>{}).then(async()=>{
    const cache=await caches.open(CACHE);
    const keys=(await cache.keys()).filter(k=>poses.has(new URL(k.url).pathname)||k.destination==='image'||new URL(k.url).origin!==root.origin||new URL(k.url).pathname.startsWith(academyAssets));
    // Keep storage bounded, including opaque third-party responses.
    if(keys.length>=MAX_IMAGES&&!keys.some(k=>k.url===request.url))await cache.delete(keys[0]);
    await cache.put(request,response);
  }).catch(()=>{});
  return trimQueue;
}
async function imageResponse(event){
  const request=event.request;
  try{
    const cache=await caches.open(CACHE);
    const hit=await cache.match(request);
    if(hit)return hit;
  }catch{}
  const response=await fetch(request);
  if(response.ok||response.type==='opaque')event.waitUntil(remember(request,response.clone()));
  return response;
}
async function publicPage(event,key=new URL('pune.html',root)){
  const request=event.request;
  try{
    const response=await fetch(request);
    if(response.ok){const copy=response.clone();event.waitUntil(caches.open(CACHE).then(cache=>cache.put(key,copy)).catch(()=>{}))}
    return response;
  }catch{
    try{const cache=await caches.open(CACHE);const saved=await cache.match(key);if(saved)return saved}catch{}
    return new Response('Offline. Open this page once while connected.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8'}});
  }
}
self.addEventListener('fetch',event=>{
  const r=event.request,u=new URL(r.url);
  if(r.method!=='GET'||u.protocol!=='https:'||r.headers.has('Authorization'))return;
  if(r.mode==='navigate'&&u.origin===root.origin&&u.pathname===guide.pathname&&!u.search){event.respondWith(publicPage(event,guide));return}
  if(r.destination==='image'&&u.origin===root.origin&&poses.has(u.pathname)&&!u.search){event.respondWith(imageResponse(event));return}
  if(r.mode==='navigate'&&u.origin===root.origin&&u.pathname===pune&&!u.search){event.respondWith(publicPage(event));return}
  if(r.destination!=='image'||u.search)return;
  if(u.origin===root.origin&&u.pathname.startsWith(academyAssets)){event.respondWith(imageResponse(event));return}
  if(u.hostname==='blogger.googleusercontent.com'&&u.pathname.startsWith('/img/b/R29vZ2xl/')){
    event.respondWith((async()=>{
      const client=event.clientId?await self.clients.get(event.clientId):null;
      if(!client||new URL(client.url).pathname!==pune)return fetch(r);
      return imageResponse(event);
    })());
  }
});

