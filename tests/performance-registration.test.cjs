const {test}=require('node:test');
const assert=require('node:assert/strict');
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const read=name=>fs.readFileSync(path.join(__dirname,'..',name),'utf8');
const course=read('courses.html'),pune=read('pune.html');
test('course catalogue is ordered by numeric level before admin order',()=>{
 const f=course.match(/function displayCatalogue\(data\)\{[\s\S]*?\n\}/)[0];
 const ctx={lv:c=>Number(c.level)||0};
 vm.runInNewContext('let C=[],catalogue={};'+f+';displayCatalogue({two:{level:2,order:1},three:{level:3,order:2},one:{level:1,order:3},hidden:{level:1,active:false}});this.result=C.map(c=>c.id)',ctx);
 assert.equal(Array.from(ctx.result).join(','),'one,two,three');
});
test('level one registration and details appear before batch and remaining courses',()=>{
 const f=course.match(/function home\(\)\{[\s\S]*?\n\}/)[0];
 const ctx={C:[{id:'one',level:1,title:'Gita'},{id:'two',level:2}],lv:c=>c.level,level:c=>'Level '+c.level,t:(h,e)=>e,E:String,name:c=>c.title,book:()=>'<img>',courseAction:c=>'<button data-r="'+c.id+'">Register</button>',card:c=>'<article>'+c.id+'</article>',icon:()=>'',policy:()=>'',ld:false,coursesError:false,liveCatalogue:true};
 vm.runInNewContext(f+';this.result=home()',ctx);
 assert.ok(ctx.result.indexOf('data-r="one"')<ctx.result.indexOf('class="batch"'));
 assert.ok(ctx.result.indexOf('class="batch"')<ctx.result.indexOf('<article>two</article>'));
 assert.match(course,/open\/content\?type=page&id=courses/);
 assert.match(course,/samePhone/);
});
test('Pune thumbnail sizing preserves original full photo and other origins',()=>{
 const f=pune.match(/function thumbnailUrl\(value\) \{[\s\S]*?\n        \}/)[0];
 const ctx={URL};vm.runInNewContext(f,ctx);
 assert.equal(ctx.thumbnailUrl('https://blogger.googleusercontent.com/img/b/foo/s1024/a.webp'),'https://blogger.googleusercontent.com/img/b/foo/s480/a.webp');
 assert.equal(ctx.thumbnailUrl('https://blogger.googleusercontent.com/img/b/foo/s294/a.jpg'),'https://blogger.googleusercontent.com/img/b/foo/s294/a.jpg');
 assert.equal(ctx.thumbnailUrl('https://example.com/s1024/a.jpg'),'https://example.com/s1024/a.jpg');
 assert.match(pune,/i===0\?'src':'data-src'/);
 assert.match(pune,/imgEl.src=original/);
 assert.doesNotMatch(pune,/renderTemples\(\);\s*\}, 600\)/);
});
test('service worker never intercepts registration, API, auth, payments or POST',()=>{
 const handlers={};const ctx={URL,Promise,self:{registration:{scope:'https://example.org/iskcon-mob/'},addEventListener:(key,f)=>handlers[key]=f},caches:{}};
 vm.runInNewContext(read('temple-public-sw.js'),ctx);
 function event(url,options={}){let called=false;const req={url,method:'GET',mode:'cors',destination:'',headers:{has:()=>false},...options};handlers.fetch({request:req,respondWith(p){called=true;Promise.resolve(p).catch(()=>{})}});return called}
 for(const suffix of ['courses.html','academy-login.html','api/academy-login','registrations.json','dono.html','version.json'])assert.equal(event('https://example.org/iskcon-mob/'+suffix),false);
 assert.equal(event('https://example.org/iskcon-mob/pune.html',{method:'POST',mode:'navigate'}),false);
 assert.equal(event('https://example.org/iskcon-mob/pune.html?secret=1',{mode:'navigate'}),false);
 assert.equal(event('https://example.org/iskcon-mob/academy/assets/gita.svg',{destination:'image',headers:{has:()=>true}}),false);
});
