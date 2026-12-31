// node tests/guide.cjs (no browser required)
const spoken=[]
let utterance
const engine={speak(u){spoken.push(u.text);utterance=u},cancel(){utterance=null},getVoices(){return [{lang:'hi-IN',name:'Hindi'}]}}
const fs=require('fs'),vm=require('vm'),assert=require('assert')
const script=fs.readFileSync(require('path').join(__dirname,'../guide.html'),'utf8').split('<script>').pop().split('</script>')[0];
const elements={},context={URL,setTimeout,clearTimeout,window:{speechSynthesis:engine,SpeechSynthesisUtterance:class{constructor(text){this.text=text}},scrollTo(){}},addEventListener(){},syncTempleMode(){},document:{documentElement:{},getElementById(id){return elements[id]??={}}},location:{hash:''},navigator:{}}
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
if([2,3,4,5,6].includes(n)){
 const playThrough=(keys)=>{
  spoken.length=0
  elements.gReset.onclick()
  a.currentTime=10;a.ended=false
  for(let j=0;j<500&&elements.gSlider.value<elements.gSlider.max;j++){
   now+=100;tick(now)
   if(utterance){
    const u=utterance;utterance=null
    assert.equal(u.lang,'hi-IN')
    const frozen=elements.gSlider.value;now+=200;tick(now);assert.equal(elements.gSlider.value,frozen)
    u.onend()
   }
  }
  const expected=vm.runInNewContext(JSON.stringify(keys)+'.flatMap(linesFor)',context)
  assert.deepStrictEqual(spoken,Array.from(expected,t=>t.replace(/[।॥]/g,'').replace(/ॐ/g,'ओम्')))
 }
 playThrough({2:[0,1],3:[0,1,1],4:[5],5:[2,2,2,3,3,3,4,4,4],6:[2]}[n])
 if(n===6){elements.gGaura.onclick();playThrough([0])}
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
for(let k=0;k<6;k++){
 const btn={...el(),dataset:{listen:String(k)},nextElementSibling:{}}
 context.btn=btn
 spoken.length=0
 vm.runInNewContext('listen(btn)',context)
 while(utterance){const u=utterance;utterance=null;u.onend()}
 assert.equal(spoken.length,vm.runInNewContext('linesFor('+k+').length',context))
 vm.runInNewContext('listen(btn)',context)
 const late=utterance
 vm.runInNewContext('listen(btn)',context)
 late.onend()
 assert(!utterance)
}
console.log('6 read-aloud buttons, cancellation and prayer order OK')
