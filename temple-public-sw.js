/* Public asset cache. Never cache registration/auth/API/payment requests. */
const PREFIX='temple-public-cache-', CACHE=PREFIX+'v2', MAX_IMAGES=32;
const root=new URL(self.registration.scope);
const guide=new URL('guide.html',root);
const poses=new Set(['media/guide/pancha-v1.webp','media/guide/nama-v1.webp','media/guide/seva-v1.webp','media/guide/krishna-small-v1.webp','media/guide/pancha-small-v1.webp','media/guide/japa-small-v1.webp','media/guide/tilak-small-v1.webp','media/guide/bhoga-small-v1.webp','media/guide/gaura-panchanga-small-v1.webp','media/guide/family-small-v1.webp','media/guide/nama-small-v1.webp','media/guide/seva-small-v1.webp','media/guide/krishna-v1.webp','media/guide/kirtan-v1.webp','media/guide/japa-v1.webp','media/guide/tilak-v1.webp','media/guide/bhoga-v1.webp','media/guide/family-v1.webp','media/guide/gaura-dandavat-v1.webp','media/guide/gaura-panchanga-v1.webp','media/guide/guru-panchanga-v1.webp','media/guide/radha-dandavat-v1.webp','pranam-full-v1.webp','pranam-kneel-v1.webp'].map(path=>new URL(path,root).pathname));

const academyAssets=new URL('academy/assets/',root).pathname;
const pages=new Set(['guide.html','news.html','pune.html','calendar.html','mantras.html','aarti-pustak.html','e_mokshada.html','e_papanku.html','e_rama.html','e_utpanna.html','e_utthana.html'].map(p=>new URL(p,root).href));
const scripts=new Set(['database.js','iskcon-news.js?v=6','temple-runtime.js','temple-native-ui.js?v=1'].map(p=>new URL(p,root).href));
const home=new URL('index.html',root).href;
pages.add(home);
const shell=['temple-runtime.js?v=17-local','temple-live-language.js?v=1','temple-native-ui.js?v=1'].map(p=>new URL(p,root).href);
shell.forEach(url=>scripts.add(url));
// Exact public URLs only. Never strip arbitrary query strings.
for(const name of ['about','privacy','privacy-policy','terms','contact','contact-us','dev','developer','kids_class','bhakti_tube','media','vaishnav-geet','daily-reflection','schedule','gallery','lec','tul','granth-daan','stickers','daily_darshan','darshan','global_jap']){
  pages.add(new URL(name+'.html',root).href);
}
for(const name of ['global_jap.html?v=34','global_jap.html?v=33','global_jap.html?v=32','global_jap.html?v=24','schedule.html?v=24'])pages.add(new URL(name,root).href);
for(const name of ['global-japa-live.js?v=4','global-japa-live.js?v=3','global-japa-live.js?v=2','temple-runtime.js?v=14-routing','temple-runtime.js?v=20-offline','temple-live-language.js?v=2','rk-media-share.js?v=1','temple-public-cache.js?v=2','temple-public-cache.js?v=1'])scripts.add(new URL(name,root).href);
const catalog=new URL('data/vaishnav-geet.json',root).href;
const localImages=new Set(['temple-shared-v1.webp','krishna.webp'].map(path=>new URL(path,root).href));
function asset(u){
  if(u.protocol!=='https:'||u.username||u.password)return false;
  if(u.origin===root.origin)return !u.search&&(localImages.has(u.href)||poses.has(u.pathname)||u.pathname.startsWith(academyAssets));
  if(u.search)return false;
  return (u.hostname==='blogger.googleusercontent.com'&&u.pathname.startsWith('/img/b/R29vZ2xl/'))||
    (u.hostname==='i.ibb.co'&&/\.(jpe?g|webp|png)$/i.test(u.pathname))||
    (u.hostname==='fonts.gstatic.com'&&u.pathname.endsWith('.woff2'))||
    (u.hostname==='cdn.jsdelivr.net'&&/^\/npm\/bootstrap@[0-9.]+\/dist\/(css|js)\//.test(u.pathname))||
    (u.hostname==='cdnjs.cloudflare.com'&&u.pathname.startsWith('/ajax/libs/font-awesome/'));
}
// An uncontrolled first visit already loaded its resources. Copy just that page
// and its observed public dependencies, with two low-priority reads at a time.
async function seed(client,items){
  const url=new URL(client.url);url.hash='';
  const page=url.href===root.href?home:url.href;
  if(!pages.has(page))return;
  const queue=[page];
  for(const raw of new Set(items.slice(0,150))){
    try{
      const u=new URL(raw);
      if(scripts.has(u.href)||u.href===catalog||asset(u))queue.push(u.href);
    }catch{}
  }
  async function copy(){
    while(queue.length){
      try{
        const target=queue.shift(),u=new URL(target);
        const remote=u.origin!==root.origin;
        const photo=remote&&['i.ibb.co','blogger.googleusercontent.com'].includes(u.hostname);
        const key=new Request(target,{mode:photo?'no-cors':remote?'cors':'same-origin',credentials:'omit'});
        if(await lookup(key))continue;
        const res=await fetch(key,{cache:'force-cache',priority:'low'});
        if(valid(key,res)||(photo&&res.type==='opaque'))await save(key,res,asset(u));
      }catch{}
    }
  }
  await Promise.all([copy(),copy()]);
}
self.addEventListener('message',event=>{
  if(event.data?.type==='save-open-page'&&event.source?.url&&Array.isArray(event.data.items))
    event.waitUntil(seed(event.source,event.data.items));
});
function valid(key,res){
  return reusable(res)&&(key.url!==catalog||/json/i.test(res.headers.get('content-type')||''))&&(!pages.has(key.url)||/text\/html/i.test(res.headers.get('content-type')||''))
    &&(!scripts.has(key.url)||/javascript/i.test(res.headers.get('content-type')||''));
}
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
      const keys=(await cache.keys()).filter(k=>!pages.has(k.url)&&!scripts.has(k.url)&&k.url!==catalog);
      let remove=keys.length-MAX_IMAGES+(keys.some(k=>k.url===key.url)?0:1);
      for(const entry of keys){if(remove--<=0)break;await cache.delete(entry)}
    }
    await cache.put(key,response);
    if(!image)checks.set(key.url,Date.now());
  }).catch(()=>{});
  return writes;
}
async function lookup(key){
  try{return await (await caches.open(CACHE)).match(key)}catch{}
}
// One conditional check per public file per 15 minutes while the worker is alive.
const checks=new Map();
async function refresh(key,hit){
  const now=Date.now();
  // HTTP Date survives worker suspension. Keep HTML update checks independent.
  if(scripts.has(key.url)){
    const age=now-Date.parse(hit.headers.get('date')||'');
    if(age>=0&&age<900000)return;
  }
  if(now-(checks.get(key.url)||0)<900000)return;
  checks.set(key.url,now);
  try{
    const headers=new Headers();
    const tag=hit.headers.get('etag'), date=hit.headers.get('last-modified');
    if(tag)headers.set('If-None-Match',tag);
    else if(date)headers.set('If-Modified-Since',date);
    const res=await fetch(key.url,{headers,cache:'no-cache',credentials:'omit'});
    if(valid(key,res))await save(key,res,false);
    else if(res.status===404||res.status===410)await (await caches.open(CACHE)).delete(key);
    else if(res.status!==304)checks.delete(key.url);
  }catch{checks.delete(key.url)}
}
// Only share identical public, same-origin static GETs. Navigation, user data,
// remote media and API calls never participate.
const pending=new Map();
async function readPublic(req){
  if(req.cache==='reload'||(!scripts.has(req.url)&&!localImages.has(req.url)))return fetch(req);
  const id=JSON.stringify([req.url,req.mode,req.credentials,req.cache,req.integrity,Array.from(req.headers)]);
  let task=pending.get(id);
  if(!task){
    task=fetch(req).finally(()=>pending.delete(id));
    pending.set(id,task);
  }
  return (await task).clone();
}
async function handle(event,image){
  const req=event.request;
  const key=req.url===root.href?new Request(home):req;
  const saved=await lookup(key);
  const hit=saved?.type==='opaque'&&req.mode!=='no-cors'?null:saved;
  if(hit&&req.cache!=='reload'){
    if(!image&&self.navigator?.onLine!==false)event.waitUntil(refresh(key,hit));
    return hit;
  }
  try{
    const res=await readPublic(req);
    if(valid(key,res)||(image&&res.type==='opaque'&&req.destination==='image'&&!res.redirected))event.waitUntil(save(key,res.clone(),image));
    if(res.status<500||!hit)return res;
  }catch(e){if(image&&!hit)throw e}
  return hit||new Response('Offline · Open this page once while connected.',{status:503,headers:{'Content-Type':'text/plain;charset=utf-8','Cache-Control':'no-store'}});
}
self.addEventListener('fetch',event=>{
  const r=event.request,u=new URL(r.url);
  if(r.method!=='GET'||u.protocol!=='https:'||r.headers.has('Authorization')||r.headers.has('Range')||r.cache==='no-store')return;
  if(u.href===catalog||(r.mode==='navigate'&&(u.href===root.href||pages.has(u.href)))||(r.destination==='script'&&scripts.has(u.href))){
    event.respondWith(handle(event,false));return;
  }
  if(!asset(u)||!['image','style','script','font'].includes(r.destination))return;
  if(u.origin===root.origin){event.respondWith(handle(event,true));return}
  if(!event.clientId)return;
  const client=self.clients.get(event.clientId).then(c=>{
    if(!c)return false;
    const url=new URL(c.url);url.hash='';
    return url.href===root.href||pages.has(url.href);
  }).catch(()=>false);
  event.respondWith(client.then(ok=>ok?handle(event,true):fetch(r)));
});
