// Exercise feed caching in a page without network access or a real device database.
const vm=require('node:vm'),fs=require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync(__dirname+'/../iskcon-news.js','utf8')
const store=new Map()
function open(){
 const req={result:{transaction:()=>({objectStore:()=>({
  put:(v,n)=>store.set(n,structuredClone(v)),
  get:n=>{const result={result:store.get(n)};queueMicrotask(()=>result.onsuccess());return result}
 })})}}
 queueMicrotask(()=>req.onsuccess());return req
}
async function test(available){
 const context={indexedDB:available?{open}:undefined,setTimeout,Date}
 vm.runInNewContext(code.slice(code.indexOf('const newsDB='),code.indexOf('function showPage')),context)
 await context.rememberPage(1,[{id:42}])
 const saved=await context.savedPage(1)
 if(!available)return assert.equal(saved,undefined)
 assert.equal(saved.data[0].id,42)
 await context.rememberPage(6,[])
 assert(!store.has(6))
 store.get(1).time-=8*86400000
 assert.equal(await context.savedPage(1),undefined)
}
test(true).then(()=>test(false)).then(()=>console.log('News cache read, page cap, expiry and unavailable IndexedDB OK'))
