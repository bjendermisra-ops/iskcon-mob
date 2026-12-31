// node tests/guide.cjs (no browser required)
const fs=require('fs'),vm=require('vm'),assert=require('assert')
const script=fs.readFileSync(require('path').join(__dirname,'../guide.html'),'utf8').split('<script>').pop().split('</script>')[0];
const elements={},context={URL,setTimeout,clearTimeout,window:{scrollTo(){}},addEventListener(){},syncTempleMode(){},document:{documentElement:{},getElementById(id){return elements[id]??={}}},location:{hash:''},navigator:{}}
vm.runInNewContext(script,context)
for(let lang of ['en','hi','mr']) for(let day=0;day<10;day++){
context.location.hash='#day-'+day;elements.language.onchange({target:{value:lang}})
const out=elements.main.innerHTML
assert(!out.includes('undefined')&&!out.includes('|'))
let photos=[...out.matchAll(/data-photo="([^"]+)"/g)].map(m=>m[1])
assert.equal(new Set(photos).size,day===6?6:day?1:0)
if(process.argv[2])for(let p of photos)assert(fs.existsSync(require('path').join(__dirname,'..',p)),p)
}
console.log('30 views OK')
const ctx=new Proxy({},{get(){return ()=>({addColorStop(){}})}});const canvas={getContext(){return ctx}}
let tick,now=0,sounds=[],a
class Audio{
 constructor(){this.currentTime=0;a=this}
 play(){sounds.push(this.src);return Promise.resolve()}
 pause(){}
 load(){}
 removeAttribute(){}
}
function el(){return {firstChild:{append(){}},append(){},setAttribute(){},getContext(){return canvas.getContext('2d')}}}
Object.assign(context,{Audio,Image:class{},cancelAnimationFrame(){},requestAnimationFrame(cb){tick=cb},performance:{now:()=>now}})
Object.assign(context.document,{getElementById(id){return elements[id]??=el()},createElement:el,addEventListener(){},removeEventListener(){}})
for(let n=1;n<=7;n++){
context.location.hash='#day-'+n;vm.runInNewContext('render()',context)
elements.practice.open=true;elements.practice.ontoggle()
for(let btn of ['gFemale','gMale',...(n===6?['gGaura','gGuru']:[])]){
 elements[btn].onclick()
 let s=elements.gSlider
 for(let i=0;i<=s.max;i+=2){
 s.value=i;s.oninput()
 }
}
if(n===3){
 sounds.length=0
 vm.runInNewContext("localClips.set('m0',{url:'p',duration:1});localClips.set('m1',{url:'h',duration:1})",context)
 elements.gMale.onclick();elements.gPlay.onclick()
 for(let i=0;i<180;i++){now+=100;a.currentTime+=.1;a.ended=a.currentTime>=(a.src==='p'||a.src==='h'?1:10);let before=sounds.length;tick(now);if(sounds.length>before){a.currentTime=0;a.ended=false}}
 console.log(sounds);assert.equal(sounds.slice(1).join(), 'p,h,h')
 vm.runInNewContext('localClips.clear()',context)
}
}
console.log('7 players OK')
assert(!script.includes('speechSynthesis'))
