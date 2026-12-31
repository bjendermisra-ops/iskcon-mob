const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm');
const read=name=>fs.readFileSync(__dirname+'/../'+name,'utf8');
const root='https://example.test/iskcon-mob/', events={}, files=new Map(), storage=new Map();
let offline=false, requests=0;
const cache={keys:()=>[...files.keys()].map(url=>({url})),match:key=>files.get(key.url)?.clone(),put:(key,res)=>files.set(key.url,res)};
const sw={URL,Headers,Response,Request,caches:{open:async()=>cache},
 self:{registration:{scope:root},skipWaiting(){},addEventListener:(k,f)=>events[k]=f},
 fetch:async key=>{
   requests++;
   if(offline)throw Error('offline');
   const html=key.url.endsWith('.html');
   return new Response(html?'Home':'Script',{headers:{'Content-Type':html?'text/html':'text/javascript'}});
 }};
vm.runInNewContext(read('temple-public-sw.js'),sw);
async function run(){
 let installed;
 events.install({waitUntil:p=>installed=p});
 await installed;
 assert.equal(requests,0);
 async function visit(url,items){
   let work;
   events.message({source:{url},data:{type:'save-open-page',items},waitUntil:p=>work=p});
   await work;
 }
 await visit(root+'dono.html',[root+'database.js']);
 assert.equal(requests,0);
 await visit(root,['temple-runtime.js?v=17-local','temple-live-language.js?v=1','temple-native-ui.js?v=1','version.json','guide.html','api/iskcon-news'].map(x=>root+x));
 assert.equal(files.size,4);
 assert(!files.has(root+'guide.html'));
 await visit(root+'guide.html#day-1',[root+'media/guide/japa-small-v1.webp']);
 assert(files.has(root+'guide.html'));
 assert(files.has(root+'media/guide/japa-small-v1.webp'));
 assert(!files.has(root+'media/guide/bhoga-small-v1.webp'));
 offline=true;
 for(const url of [root,root+'index.html']){
   let result,done;
   events.fetch({request:{url,method:'GET',mode:'navigate',headers:new Headers()},respondWith:p=>result=p,waitUntil:p=>done=p});
   assert.equal(await (await result).text(),'Home');
   await done;
 }
 const code=read('index.html').split('<div id="homeExtras"></div>')[1].split('<script>')[1].split('</script>')[0];
 let nodes;
 const document={documentElement:{lang:'en'},createElement:()=>({}),getElementById:()=>({replaceChildren:(...items)=>nodes=items})};
 const boot=()=>vm.runInNewContext(code,{URL,location:new URL(root),document,localStorage:{getItem:k=>storage.get(k),setItem:(k,v)=>storage.set(k,v)},window:{addEventListener:(k,f)=>events[k]=f}});
 boot();
 const apply=detail=>events['temple-home-buttons']({detail});
 apply([{page:'calendar.html',en:'Calendar',hi:'कैलेंडर'}]);
 assert.equal(nodes[0].href,'./calendar.html');
 document.documentElement.lang='hi';
 boot();
 assert.equal(nodes[0].textContent,'कैलेंडर');
 apply([{page:'https://other.test/abc.html',en:'unsafe'}]);
 assert.equal(nodes[0].textContent,'कैलेंडर');
 apply([]);
 assert.equal(nodes.length,0);
 console.log('Home seed, offline navigation, button sync, persistence, language and URL validation passed');
}
run().catch(e=>{console.error(e);process.exitCode=1});
