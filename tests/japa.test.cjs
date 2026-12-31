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
test('Three independent Zoom joins and copy controls in each language',()=>{
 const {nodes,links,copied,run,context}=launch();
 for(const lang of ['hi','mr','en']){
  run("setLanguage('"+lang+"')");
  const actions=[...nodes.rooms.innerHTML.matchAll(/onclick="([^"]+)"/g)];
  assert.equal(actions.length,9);
  for(const [,action] of actions)run(action);
 }
 assert.deepEqual(copied.slice(-6),['84368040601','1896','9415113791','1896','5067935173','1111']);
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
 assert.match(html,/href="https:\/\/app\.zoom\.us\/wc"/);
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
