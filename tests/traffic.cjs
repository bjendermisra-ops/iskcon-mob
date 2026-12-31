const assert=require('node:assert/strict'),fs=require('node:fs'),vm=require('node:vm')
const news=require('../api/iskcon-news.js')
const wait=ms=>new Promise(resolve=>setTimeout(resolve,ms))
async function request(query){
 const res={headers:{},setHeader(k,v){this.headers[k]=v},status(n){this.code=n;return this},end(){return this},json(data){this.data=data;return this}}
 return news({method:'GET',query},res)
}
async function test(){
 let calls=0,down=false
 const now=Date.now()
 global.fetch=async()=>{
  calls++;await wait(15)
  return down?new Response('',{status:503}):Response.json([{id:1,title:{rendered:'Test'},content:{rendered:'OK'}}])
 }
 const batch=await Promise.all(Array.from({length:500},()=>request({page:'1'})))
 assert.equal(calls,1)
 assert(batch.every(x=>x.code===200&&x.data[0].id===1))
 assert.equal((await request({page:['1']})).code,400)
 assert.equal((await request({search:'x'.repeat(91)})).code,400)
 const many=await Promise.all(Array.from({length:20},(_,i)=>request({search:String(i)})))
 assert.equal(many.filter(x=>x.code===503).length,14)
 down=true;Date.now=()=>now+150000
 assert.equal((await request({})).headers['X-Temple-Stale'],'1')
 assert.equal((await request({page:'2'})).code,503)
 console.log('500 identical requests -> 1 mock upstream; 6 concurrent keys; stale and overload OK')
 const root='https://bjendermisra-ops.github.io/iskcon-mob/',events={},store=new Map()
 const cache={match:r=>store.get(r.url)?.clone(),put:(r,v)=>store.set(r.url,v),keys:()=>Array.from(store.keys(),url=>({url})),delete:r=>store.delete(r.url)}
 const sandbox={URL,Response,caches:{open:async()=>cache},fetch:async()=>{if(down)throw Error('offline');return new Response('public',{headers:{'Content-Type':'text/html'}})},self:{registration:{scope:root},addEventListener:(k,f)=>events[k]=f}}
 vm.runInNewContext(fs.readFileSync(__dirname+'/../temple-public-sw.js','utf8'),sandbox)
 async function nav(path,headers={},type='document'){
  let result,writes=[]
  events.fetch({request:{url:root+path,method:'GET',headers:new Headers(headers),mode:type==='document'?'navigate':'cors',destination:type},respondWith:p=>result=p,waitUntil:p=>writes.push(p)})
  let value=await result;await Promise.all(writes);return value
 }
 for(const path of ['dono.html','courses.html','news.html?uid=123','api/iskcon-news','admin.html','index.html?uid=123','version.json','data/live-darshan.json'])assert.equal(await nav(path),undefined)
 assert.equal(await nav('guide.html',{Authorization:'private'}),undefined)
 assert.equal((await nav('guide.html')).status,503)
 down=false
 for(const name of ['index.html','guide.html','news.html','aarti-pustak.html'])await nav(name)
 await Promise.all(Array.from({length:45},(_,i)=>nav('academy/assets/'+i+'.webp',{},'image')))
 assert.equal(store.size,36)
 down=true
 assert.equal(await (await nav('guide.html')).text(),'public')
 console.log('Offline read, image eviction, sensitive route bypass OK')
}
test().catch(e=>{console.error(e);process.exitCode=1})
