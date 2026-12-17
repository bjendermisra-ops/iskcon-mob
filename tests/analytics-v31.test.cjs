const vm=require('node:vm'),assert=require('node:assert/strict'),fs=require('node:fs');
const src=fs.readFileSync(__dirname+'/../temple-analytics.js','utf8');
async function run({choice=null,allowed=true,native=false,dnt=false,privacy=false,policyFailure=false}={}){
  const scripts=[],listeners={};let queries=0;
  const loc=new URL('https://bjendermisra-ops.github.io/iskcon-mob/'+(privacy?'privacy.html':'index.html'));
  const document={referrer:'',visibilityState:'visible',readyState:'complete',head:{appendChild:x=>scripts.push(x)},getElementById:()=>null,createElement:()=>({}),addEventListener:(n,f)=>listeners[n]=f,cookie:''};
  const window={location:loc,navigator:{userAgent:native?'Android RadhaKrishnaAnalytics/1':'Android',doNotTrack:dnt?'1':'0'},localStorage:{getItem:()=>choice},fetch:async()=>{queries++;if(policyFailure)throw Error('failed');return {ok:true,json:async()=>({basic:allowed})};},addEventListener:(n,f)=>listeners[n]=f};window.top=window.self=window;
  vm.runInNewContext(src,{window,document,URL,Date,Error,console});
  await new Promise(r=>setTimeout(r,20));
  return {scripts,queries,window,commands:(window.dataLayer||[]).map(a=>Array.from(a))};
}
(async()=>{
  let r=await run();assert.equal(r.scripts.length,1);assert.equal(r.commands[0][2].analytics_storage,'denied');assert.equal(r.commands.filter(x=>x[0]==='event'&&x[1]==='page_view').length,1);
  assert.equal((await run({choice:'no'})).scripts.length,0);assert.equal((await run({choice:'no'})).queries,0);
  assert.equal((await run({allowed:false})).scripts.length,0);assert.equal((await run({policyFailure:true})).scripts.length,0);
  assert.equal((await run({dnt:true})).scripts.length,0);
  r=await run({choice:'yes'});assert.equal(r.commands[0][2].analytics_storage,'granted');assert.equal(r.queries,0);
  assert.equal((await run({choice:'yes',native:true})).scripts.length,0);
  assert.equal((await run({native:true})).scripts.length,1);
  assert.equal((await run({privacy:true})).scripts.length,0);
  console.log('PASS: eligible basic cookieless default, existing opt-out, unknown region/network failure, DNT, explicit full consent, native no duplicate, privacy page excluded.');
})().catch(e=>{console.error(e);process.exitCode=1});
