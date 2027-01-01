const {test}=require('node:test');
const assert=require('node:assert/strict'),vm=require('node:vm');
const html=require('node:fs').readFileSync(__dirname+'/../global_jap.html','utf8');
const scripts=Array.from(html.matchAll(/<script>([\s\S]*?)<\/script>/g),m=>m[1]);
for(const source of scripts)new vm.Script(source);
const main=scripts.find(s=>s.includes('function handleZoomConnect'));
function launch(){
 const nodes={},links=[],copied=[];
 for(const [,id] of html.matchAll(/ id="([^"]+)"/g))nodes[id]={style:{setProperty(){}},classList:{add(){},remove(){}},parentElement:{}};
 const context=vm.createContext({
   document:{documentElement:{},getElementById:id=>nodes[id],querySelectorAll:()=>[],addEventListener(){}},
   window:{AndroidBridge:{copyText:t=>copied.push(t)},TempleRuntime:{openLink:url=>!!links.push(url)},addEventListener(){}},
   navigator:{onLine:true},Date:{now:()=>0},setInterval:()=>1,clearInterval(){},setTimeout(){},clearTimeout(){}
 });
 const run=s=>vm.runInContext(s,context);
 run(main);
 return {nodes,links,copied,run,context};
}
test('Three full-card Zoom joins without credential controls in each language',()=>{
 const {nodes,links,copied,run,context}=launch();
 for(const lang of ['hi','mr','en']){
  run("setLanguage('"+lang+"')");
  const actions=[...nodes.rooms.innerHTML.matchAll(/onclick="([^"]+)"/g)];
  assert.equal(actions.length,3);
  assert.equal((nodes.rooms.innerHTML.match(/<button type="button" id="btn-server[123]" class="room"/g)||[]).length,3);
  assert.doesNotMatch(nodes.rooms.innerHTML,/copyText|passcode|1896|1111|Zoom ID|pwd=/i);
  for(const [,action] of actions)run(action);
 }
 assert.deepEqual(copied,[]);
 assert.deepEqual(links.slice(-3),[
 'https://app.zoom.us/wc/84368040601/join?pwd=eFNuMnRsS0IvdEM5K09xcVd6aTRYdz09',
 'https://app.zoom.us/wc/9415113791/join?pwd=ZDVhdGIxMmduaW9QeGNDeUFHaG1uZz09',
 'https://app.zoom.us/wc/5067935173/join?pwd=rUG62AIG2sjPrEMSset4QAv3FaLKHk.1']);
 context.navigator.onLine=false;run('handleZoomConnect(0)');assert.equal(links.length,9);
});
test('IST boundaries and 108-bead rollover',()=>{
 const {run,nodes,context}=launch();
 for(const [minute,active] of [[314,false],[315,true],[449,true],[450,false]]){
  context.Date.now=()=> (1440+minute-330)*60000;
  run('updateClockAndStatus()');assert.equal(nodes.elapsed.parentElement.hidden,!active);
 }
 run('for(let i=0;i<108;i++)tapJapa()');
 assert.equal(run('beads'),0);assert.equal(run('rounds'),1);
});
test('Browser fallback, optional encoded name and regular web navigation',()=>{
 const {nodes,context,run}=launch();
 assert.doesNotMatch(html,/webFallback|webHelp|exitTip|🕉|Real alarm test|AndroidManifest/);
 assert.ok(html.includes('#gj-live[data-live="offline"]'));
 assert.doesNotMatch(html,/zoom\.us\/j\/|play\.google\.com/);
 context.window.TempleRuntime=undefined;
 context.location={};
 nodes['devotee-name'].value='राधा & कृष्ण';
 run('handleZoomConnect(2)');
 const link=new URL(context.location.href);
 assert.equal(link.host,'app.zoom.us');
 assert.equal(link.pathname,'/wc/5067935173/join');
 assert.equal(link.searchParams.get('uname'),'राधा & कृष्ण - RK Chandra Mandir');
 assert.equal(link.searchParams.get('pwd'),'rUG62AIG2sjPrEMSset4QAv3FaLKHk.1');
});
test('Resume highlights the selected room without rejoining or losing beads',()=>{
 const {nodes,links,context,run}=launch();
 let focused=false,scrolled=false;
 nodes['btn-server2']={focus(){focused=true},closest(){return {classList:{add(){}},scrollIntoView(){scrolled=true}}}};
 run('tapJapa();handleZoomConnect(1);restoreRoom(2)');
 assert.ok(focused&&scrolled);assert.equal(run('beads'),1);assert.equal(links.length,1);
 context.window.japaSdkRooms=[2];
 run('handleZoomConnect(1)');
 assert.match(links[1],/japa-room\.html#2\/en\//);
 run('browserOnly=true;handleZoomConnect(1)');
 assert.equal(links[2],links[0]);
});
test('Only reserved app events return to Japa',()=>{
 const code=require('fs').readFileSync(__dirname+'/../darshan.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
 const resolve=search=>{let target;vm.runInNewContext(code,{location:{search,replace:v=>target=v}});return target};
 for(const n of [1,2,3])assert.equal(resolve('?event=temple-japa-return-'+n),'./global_jap.html?v=34#room-'+n);
 for(const q of ['?event=other','?event=temple-japa-return-4','?event=temple-japa-return-1&url=bad'])assert.equal(resolve(q),undefined);
});
test('SDK leave page provides an exact Room App Link without downloading SDK again',async()=>{
 const src=require('fs').readFileSync(__dirname+'/../japa-room.html','utf8').match(/<script>([\s\S]*?)<\/script>/)[1];
 const nodes={status:{},web:{},back:{}};
 await vm.runInNewContext(src,{location:{hash:'#return-3/hi'},document:{documentElement:{},getElementById:id=>nodes[id]}});
 assert.equal(nodes.back.href,'https://www.srisriradhakrishnachandra.online/live/watch?event=temple-japa-return-3');
 assert.equal(nodes.web.href,'global_jap.html?v=34#room-3');
});
test('Meeting SDK signing fails closed and binds role and room',()=>{
 const code=require('fs').readFileSync(__dirname+'/../api/japa-join.js','utf8');
 const mod={},enabled=[];
 vm.runInNewContext(code,{module:mod,Buffer,process:{env:{ZOOM_MEETING_CLIENT_ID:'test',ZOOM_MEETING_CLIENT_SECRET:'dummy'}},require:id=>id==='node:crypto'?require(id):{meetingSdkRooms:enabled}});
 const call=room=>{const res={setHeader(){},status(s){this.code=s;return this},end(){},json(body){this.body=body}};
 mod.exports({method:'POST',headers:{origin:'https://iskcon-mob.vercel.app','x-japa-client':'web'},body:{room,role:1,mn:'999'}},res);return res};
 assert.equal(call(1).code,503);assert.equal(call(10).code,400);
 enabled.push(1);
 const payload=JSON.parse(Buffer.from(call(1).body.signature.split('.')[1],'base64url'));
 assert.equal(payload.role,0);assert.equal(payload.mn,'84368040601');
});

function alarmUI(native){
 const nodes={},calls=[];
 const node=id=>nodes[id]??={checked:true,value:'10',style:{},parentElement:{style:{setProperty(){}}},addEventListener(k,f){this[k]=f}};
 const b={getReminderEngineVersion:()=>24,configureGlobalJapaReminders(...a){calls.push(a);return true},
 getTempleReminderStatus:()=>JSON.stringify({notifications:true,exact:true,channelEnabled:true,channelSound:true,enabled:true}),
 testTempleReminder:n=>{calls.push(n);return true},openTempleReminderSoundSettings(){}};
 const ctx=vm.createContext({document:{getElementById:node,addEventListener(){}},window:{AndroidBridge:native?b:null,addEventListener(){}},
 localStorage:{getItem:k=>k==='lang'?'en':null,setItem(){}},LIVE_START_MIN:315,LIVE_END_MIN:450,setInterval:()=>1,clearInterval(){}});
 vm.runInContext(scripts.find(s=>s.includes('function calendarFile')).replace('function save(){','window.calendarFile=calendarFile;function save(){'),ctx);
 return {node,calls,file:ctx.window.calendarFile,b};
}
test('Native alarms allow either alert, testing and switching off',()=>{
 const {node,calls,b}=alarmUI(true);
 assert.equal(node('japa-r-test').hidden,false);
 node('japa-r-early').checked=false;node('japa-r-early').change();
 assert.equal(node('japa-r-times').textContent,'5:15 AM IST');
 node('japa-r-save').click();node('japa-r-test').click();
 node('japa-r-early').checked=true;node('japa-r-start').checked=false;
 node('japa-r-ahead').value='15';node('japa-r-ahead').change();
 assert.equal(node('japa-r-times').textContent,'5:00 AM IST');
 node('japa-r-save').click();node('japa-r-early').checked=false;node('japa-r-save').click();
 assert.deepEqual(calls,[[false,true,10],10,[true,false,15],[false,false,15]]);
});
test('Calendar fallback has daily IST start and only selected alerts',()=>{
 const {node,file}=alarmUI(false);
 assert.equal(node('japa-r-save').textContent,'Add to calendar');
 const now=Date.parse('2027-01-01T11:00:00Z');
 assert.match(file(now),/DTSTART:20270101T234500Z/);
 assert.match(file(now),/RRULE:FREQ=DAILY/);
 assert.match(file(now),/TRIGGER:-PT10M/);
 assert.match(file(now),/TRIGGER:PT0M/);
 node('japa-r-start').checked=false;
 assert.doesNotMatch(file(now),/TRIGGER:PT0M/);
 node('japa-r-early').checked=false;assert.equal(file(now),'');
});
