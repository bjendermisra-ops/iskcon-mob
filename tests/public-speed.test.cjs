const test=require('node:test'),assert=require('node:assert/strict'),vm=require('node:vm');
const root='https://example.test/iskcon-mob/';
const source=require('node:fs').readFileSync(__dirname+'/../temple-public-sw.js','utf8');
test('Concurrent public scripts share one read, then use cache across worker restarts',async()=>{
 const files=new Map(),events={};
 const cache={match:key=>files.get(key.url)?.clone(),put:(key,res)=>files.set(key.url,res)};
 let count=0;
 function boot(){
   vm.runInNewContext(source,{URL,Headers,Response,Request,caches:{open:async()=>cache},
     self:{registration:{scope:root},addEventListener:(k,f)=>events[k]=f},
     fetch:async()=>{count++;await new Promise(done=>setTimeout(done,10));
       return new Response('script',{headers:{Date:new Date().toUTCString(),'Content-Type':'text/javascript'}})}
   });
 }
 async function get(path,headers={}){
   const pending=[];let result;
   events.fetch({request:{url:root+path,headers:new Headers(headers),method:'GET',destination:'script',mode:'cors'},
     respondWith:p=>result=p,waitUntil:p=>pending.push(p)});
   const r=await result;await Promise.all(pending);return r?.text();
 }
 boot();
 const path='global-japa-live.js?v=3';
 assert.deepEqual(await Promise.all(Array.from({length:10},()=>get(path))),Array(10).fill('script'));
 assert.equal(count,1);
 boot();
 assert.equal(await get(path),'script');
 assert.equal(count,1);
 assert.equal(await get(path,{Authorization:'private'}),undefined);
 assert.equal(await get('api/iskcon-news'),undefined);
});
