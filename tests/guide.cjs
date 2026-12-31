// node tests/guide.cjs (no browser required)
const fs=require('fs'),vm=require('vm'),assert=require('assert')
const script=fs.readFileSync(require('path').join(__dirname,'../guide.html'),'utf8').split('<script>').pop().split('</script>')[0];
const elements={},context={URL,setTimeout,clearTimeout,window:{scrollTo(){}},addEventListener(){},syncTempleMode(){},document:{documentElement:{},getElementById(id){return elements[id]??={}}},location:{hash:''},navigator:{}}
vm.runInNewContext(script,context)
for(let lang of ['en','hi','mr']) for(let day=0;day<10;day++){
context.location.hash='#day-'+day;elements.language.onchange({target:{value:lang}})
const out=elements.main.innerHTML
assert(!out.includes('undefined')&&!out.includes('|'))
assert(!/id="practice"|<canvas|<audio|<video/.test(out))
let photos=[...out.matchAll(/data-photo="([^"]+)"/g)].map(m=>m[1])
assert.equal(new Set(photos).size,day===6?6:day?1:0)
if(process.argv[2])for(let p of photos)assert(fs.existsSync(require('path').join(__dirname,'..',p)),p)
}
console.log('30 views OK')
