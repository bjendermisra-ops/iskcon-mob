/* Public asset cache. Never cache registration/auth/API/payment requests. */
const PREFIX='temple-public-cache-', CACHE=PREFIX+'v2', MAX_IMAGES=32;
const root=new URL(self.registration.scope);
const guide=new URL('guide.html',root);
const poses=new Set(['media/guide/pancha-v1.webp','media/guide/nama-v1.webp','media/guide/seva-v1.webp','media/guide/krishna-small-v1.webp','media/guide/pancha-small-v1.webp','media/guide/japa-small-v1.webp','media/guide/tilak-small-v1.webp','media/guide/bhoga-small-v1.webp','media/guide/gaura-panchanga-small-v1.webp','media/guide/family-small-v1.webp','media/guide/nama-small-v1.webp','media/guide/seva-small-v1.webp','media/guide/krishna-v1.webp','media/guide/kirtan-v1.webp','media/guide/japa-v1.webp','media/guide/tilak-v1.webp','media/guide/bhoga-v1.webp','media/guide/family-v1.webp','media/guide/gaura-dandavat-v1.webp','media/guide/gaura-panchanga-v1.webp','media/guide/guru-panchanga-v1.webp','media/guide/radha-dandavat-v1.webp','pranam-full-v1.webp','pranam-kneel-v1.webp'].map(path=>new URL(path,root).pathname));
const pune=new URL('pune.html',root).pathname;
const academyAssets=new URL('academy/assets/',root).pathname;
const pages=new Set(['guide.html','news.html','pune.html','calendar.html','mantras.html','aarti-pustak.html','e_mokshada.html','e_papanku.html','e_rama.html','e_utpanna.html','e_utthana.html'].map(p=>new URL(p,root).href));
const scripts=new Set(['database.js','iskcon-news.js?v=6','temple-runtime.js','temple-native-ui.js?v=1'].map(p=>new URL(p,root).href));
// Demand only. Installing the worker must not download unused lessons or city pages.
self.addEventListener('install',event=>event.waitUntil(self.skipWaiting()));
self.addEventListener('activate',event=>event.waitUntil(self.clients.claim()));
function reusable(r){
  return r.status===200&&!r.redirected&&r.type!=='opaque'&&!/private|no-store/i.test(r.headers.get('cache-control')||'');
}
let writes=Promise.resolve();
function save(key,response,image){
  writes=writes.then(async()=>{
    const cache=await caches.open(CACHE);
    if(image){
      const keys=(await cache.keys()).filter(k=>!pages.has(k.url)&&!scripts.has(k.url));
      let remove=keys.length-MAX_IMAGES+(keys.some(k=>k.url===key.url)?0:1);
      for(const entry of keys){if(remove--<=0)break;await cache.delete(entry)}
    }
    await cache.put(key,response);
  }).catch(()=>{});
  return writes;
}
async function lookup(key){
  try{return await (await caches.open(CACHE)).match(key)}catch{}
}
async function handle(event,image){
  const req=event.request;
  if(image){
    const hit=await lookup(req);
    if(hit)return hit;
  }
  let response;
  try{
    response=await fetch(req);
    if(reusable(response)||(image&&response.type==='opaque')){
      event.waitUntil(save(req,response.clone(),image));
    }
    if(response.status<500||image)return response;
  }catch(e){if(image)throw e}
  return await lookup(req)||response||new Response('Offline · Open this page once while connected.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8','Cache-Control':'no-store'}});
}
self.addEventListener('fetch',event=>{
  const r=event.request,u=new URL(r.url);
  if(r.method!=='GET'||u.protocol!=='https:'||r.headers.has('Authorization')||r.headers.has('Range')||r.cache==='no-store')return;
  if((r.mode==='navigate'&&pages.has(u.href))||(r.destination==='script'&&scripts.has(u.href))){
    event.respondWith(handle(event,false));return;
  }
  if(r.destination!=='image'||u.search)return;
  if(u.origin===root.origin&&(poses.has(u.pathname)||u.pathname.startsWith(academyAssets))){
    event.respondWith(handle(event,true));return;
  }
  if(u.hostname==='blogger.googleusercontent.com'&&u.pathname.startsWith('/img/b/R29vZ2xl/')){
    event.respondWith((async()=>{
      const client=event.clientId?await self.clients.get(event.clientId):null;
      if(!client||new URL(client.url).pathname!==pune)return fetch(r);
      return handle(event,true);
    })());
  }
});
