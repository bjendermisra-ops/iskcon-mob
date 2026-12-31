'use strict';
const $ = id => document.getElementById(id);
const article = document.querySelector('article');

function read(key){try{return localStorage.getItem(key)}catch{return null}}
let lang = ['hi','mr'].includes(read('lang')) ? read('lang') : 'en';
let currentPost=null,dateFormat;
let title,search,back,refresh,loading,more,retry,offline,empty,failed,play;
function applyLanguage(){
$('language').value=lang;
document.documentElement.lang = lang;
document.documentElement.classList.toggle('dark',read('theme')==='dark');
[title,search,back,refresh,loading,more,retry,offline,empty,failed,play] = {
 en:['ISKCON News','Search all stories','Back','Refresh','Loading stories…','More stories','Try again','Showing saved stories','No stories found','Could not load news','Play video'],
 hi:['इस्कॉन समाचार','सभी खबरें खोजें','वापस','ताज़ा करें','खबरें आ रही हैं…','और खबरें','फिर कोशिश करें','सहेजी हुई खबरें','कोई खबर नहीं मिली','खबरें लोड नहीं हुईं','वीडियो चलाएँ'],
 mr:['इस्कॉन बातम्या','सर्व बातम्या शोधा','मागे','रिफ्रेश करा','बातम्या येत आहेत…','आणखी बातम्या','पुन्हा प्रयत्न करा','जतन केलेल्या बातम्या','बातम्या सापडल्या नाहीत','बातम्या लोड झाल्या नाहीत','व्हिडिओ पहा']
}[lang];
document.title=document.querySelector('h1').textContent=title;
$('search').placeholder=search;
$('search').setAttribute('aria-label',search);
$('back').setAttribute('aria-label',back);
$('refresh').setAttribute('aria-label',refresh);
$('more').textContent=more;
$('status').textContent='';
dateFormat=new Intl.DateTimeFormat(lang+'-IN',{day:'numeric',month:'short',year:'numeric'});
}
applyLanguage();
const source='https://iskconnews.org';
const endpoint=location.protocol==='https:' && !['localhost','127.0.0.1'].includes(location.hostname) && !location.hostname.endsWith('.github.io')
 ? '/api/iskcon-news' : 'https://iskcon-mob.vercel.app/api/iskcon-news';
const strings={
 en:['Original article','Copyright notice','Content and photos belong to ISKCON News and the respective rights holders.','','','','English original','Source'],
 hi:['मूल लेख','कॉपीराइट सूचना','लेख और तस्वीरों के अधिकार इस्कॉन न्यूज़ और संबंधित अधिकारधारकों के पास हैं।','अनुवाद हो रहा है…','स्वचालित अनुवाद। त्रुटियाँ संभव हैं।','कुछ अंशों का अनुवाद नहीं हो पाया। अंग्रेज़ी मूल दिखाया गया है।','अंग्रेज़ी मूल पढ़ें','स्रोत'],
 mr:['मूळ लेख','कॉपीराइट सूचना','लेख आणि छायाचित्रांचे हक्क इस्कॉन न्यूज व संबंधित हक्कधारकांकडे आहेत.','भाषांतर सुरू आहे…','स्वयंचलित भाषांतर. चुका असू शकतात.','काही भागांचे भाषांतर झाले नाही. मूळ इंग्रजी मजकूर दाखवला आहे.','मूळ इंग्रजी वाचा','स्रोत']
};
function attribution(post){
 const box=element('aside');
 box.className='attribution';
 box.lang=lang;
 const labels=strings[lang];
 box.append(element('b',labels[7]+' · ISKCON News'));
 function link(text,url){
  const a=element('a',text+' ↗');
  a.href=url;
  a.target='_blank';
  a.rel='noopener noreferrer';
  box.append(a);
 }
 try{
  const url=new URL(post.link);
  if(url.origin===source && !url.username && !url.password){
   link(labels[0],url.href);
   box.append(element('span',url.href));
  }
 }catch{}
 box.append(element('p',labels[2]));
 link(labels[1],source+'/copyright-notice/');
 return box;
}

// Translate public story text only. Never send searches, markup, user data or attribution.
const pending=new Map();
const devices=new Map();
let quotaReached=false;
function device(locale){
 if(!devices.has(locale)){
  devices.set(locale,(async()=>{
   if(!window.Translator)return null;
   const options={sourceLanguage:'en',targetLanguage:locale};
   if(await Translator.availability(options)!=='available')return null;
   return Translator.create(options);
  })().catch(()=>null));
 }
 return devices.get(locale);
}
async function online(raw,locale){
 if(quotaReached)throw Error();
 const controller=new AbortController();
 const timeout=setTimeout(()=>controller.abort(),12000);
 try{
  const url=new URL('https://api.mymemory.translated.net/get');
  url.search=new URLSearchParams({langpair:'en|'+locale,q:raw});
  const res=await fetch(url,{signal:controller.signal,credentials:'omit',referrerPolicy:'no-referrer'});
  if(res.status===429)quotaReached=true;
  if(!res.ok)throw Error();
  const data=await res.json();
  if(data.quotaFinished || Number(data.responseStatus)===429)quotaReached=true;
  if(Number(data.responseStatus)!==200 || quotaReached)throw Error();
  return data.responseData.translatedText;
 }finally{clearTimeout(timeout)}
}
const terms=new Map([
 ['gita','गीता'],['gītā','गीता'],['bhagavad-gita','भगवद्गीता'],['bhagavad-gītā','भगवद्गीता'],
 ['bhagavad gita','भगवद्गीता'],['krishna','कृष्ण'],['kṛṣṇa','कृष्ण'],['iskcon','इस्कॉन'],
 ['hare krishna','हरे कृष्ण'],['srila prabhupada','श्रील प्रभुपाद'],['śrīla prabhupāda','श्रील प्रभुपाद']
]);
function translated(raw,locale){
 const term=terms.get(raw.toLowerCase());
 if(term)return Promise.resolve(term);
 const key='news.tr2.'+locale+':'+raw;
 if(pending.has(key))return pending.get(key);
 const task=(async()=>{
  const cached=read(key);
  if(cached)return cached;
  const local=await device(locale);
  let result=local && await local.translate(raw).catch(()=>null);
  if(!result)result=await online(raw,locale);
  if(!/[\u0900-\u097f]/.test(result))throw Error();
  try{
   const keys=Object.keys(localStorage).filter(k=>k.startsWith('news.tr2.'));
   if(keys.length>=250)localStorage.removeItem(keys[0]);
   localStorage.setItem(key,result);
  }catch{}
  return result;
 })().finally(()=>pending.delete(key));
 pending.set(key,task);
 return task;
}
function segments(text){
 const parts=[];
 const encoder=new TextEncoder();
 let chunk='';
 for(const word of text.split(/\s+/)){
  if(encoder.encode(word).length>480)throw Error();
  if(encoder.encode(chunk+' '+word).length>480){
   const end=chunk.lastIndexOf('. ');
   if(end>chunk.length/2){
    parts.push(chunk.slice(0,end+1));
    chunk=chunk.slice(end+2);
   }else{parts.push(chunk);chunk=''}
  }
  chunk=(chunk+' '+word).trim();
 }
 if(chunk)parts.push(chunk);
 return parts;
}
async function localize(root,notice){
 const locale=lang;
 const token=Symbol();
 notice.job=token;
 notice.lang=locale;
 notice.replaceChildren();
 if(locale==='en')return;
 const labels=strings[locale];
 const current=()=>notice.job===token && notice.isConnected && lang===locale;
 const nodes=[];
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 while(walker.nextNode()){
  const node=walker.currentNode;
  if(!node.parentElement.hasAttribute('data-done') && !node.parentElement.closest('small,.sourceLink,aside,.trans,button:not(.story),script,style') && /[A-Za-z]/.test(node.data) && !/^(https?:|www\.)/i.test(node.data.trim())){
   nodes.push(node);
  }
 }
 if(!nodes.length){if(root.querySelector('[data-done]'))notice.textContent=labels[4];return;}
 notice.textContent=labels[3];
 let failed=false;
 async function worker(){
  while(nodes.length && current()){
   const node=nodes.shift();
   try{
    const output=[];
    for(const part of segments(node.data.trim())){
     if(!current())return;
     output.push(await translated(part,locale));
    }
    if(!current())return;
    node.data=node.data.replace(/\S[\s\S]*\S|\S/,()=>output.join(' '));
    node.parentElement.lang=locale;
    node.parentElement.dataset.done='1';
   }catch{failed=true}
  }
 }
 await Promise.all([worker(),worker()]);
 if(!current())return;
 notice.textContent=failed?labels[4]+' '+labels[5]:labels[4];
 if(failed){
  const again=element('button',retry);
  again.onclick=()=>{quotaReached=false;switchLanguage(locale)};
  notice.append(again);
 }
 const original=element('button',labels[6]);
 original.onclick=()=>switchLanguage('en');
 notice.append(original);
}
function switchLanguage(next){
 if(!['en','hi','mr'].includes(next))return;
 lang=next;
 applyLanguage();
 const selected=currentPost;
 const y=window.scrollY;
 const old=posts.slice();
 draw(old,true);
 if(selected){
  const card=$('stories').children[posts.findIndex(p=>p.id===selected.id)];
  const prior=scroll;
  display(selected,card,false);
  scroll=prior;
 }
 window.scrollTo(0,y);
}
$('language').onchange=e=>switchLanguage(e.target.value);
let appLang=lang;
function syncLanguage(){
 const next=read('lang')||'en';
 if(next!==appLang){appLang=next;switchLanguage(next)}
}
window.addEventListener('pageshow',syncLanguage);
window.addEventListener('storage',syncLanguage);
window.addEventListener('temple-language-change',syncLanguage);
document.addEventListener('visibilitychange',()=>{if(!document.hidden)syncLanguage()});

let posts=[], page=0, active, timer, scroll=0, lastCard, query='';

function element(tag,text){
 const el=document.createElement(tag);
 if(text)el.textContent=text;
 return el;
}
// Parse in an inert template. Never insert remote nodes or copy attributes into the page.
function parse(html){
 const template=element('template');
 template.innerHTML=html || '';
 return template.content;
}
function image(url,alt='',lazy=true){
 try{
  const u=new URL(url,source);
  if(u.origin!==source || !u.pathname.startsWith('/wp-content/uploads/'))return;
  const img=element('img');
  img.alt=alt;
  img.loading=lazy?'lazy':'eager';
  img.decoding='async';
  img.onerror=()=>img.remove();
  img.src=u.href;
  return img;
 }catch{}
}
function renderContent(node,parent){
 if(node.nodeType===3){parent.append(node.data);return}
 if(node.nodeType!==1)return;
 let tag=node.localName;
 if(['style','script','noscript','form','object','svg','template','embed','button'].includes(tag))return;
 if(tag==='img'){
  const img=image(node.getAttribute('src'),node.getAttribute('alt')||'');
  if(img)parent.append(img);
  return;
 }
 if(tag==='iframe'){
  const match=/^https:\/\/(?:www\.)?youtube(?:-nocookie)?\.com\/embed\/([\w-]{11})(?:[?#]|$)/.exec(node.getAttribute('src')||'');
  if(match){
   const btn=element('button','▶ '+play);
   btn.onclick=()=>{
    const frame=element('iframe');
    frame.title=play;
    frame.allowFullscreen=true;
    frame.referrerPolicy='strict-origin-when-cross-origin';
    frame.src='https://www.youtube-nocookie.com/embed/'+match[1];
    btn.replaceWith(frame);
   };
   parent.append(btn);
  }
  return;
 }
 if(tag==='dd'||node.classList.contains('wp-caption-text'))tag='figcaption';
 if(/^h[1-6]$/.test(tag))tag='h3';
 let target=parent;
 if(['p','br','em','b','i','ul','li','ol','h3','blockquote','figcaption','table','tbody','tr','td','th'].includes(tag)){
  target=element(tag);
  parent.append(target);
 }
 if(tag==='a' && !node.querySelector('img')){
  try{
   const u=new URL(node.getAttribute('href')||'',source);
   if(u.protocol==='https:' && u.origin!==source){
    target=element('a');
    target.href=u.href;
    target.rel='noopener noreferrer';
    target.target='_blank';
    parent.append(target);
   }
  }catch{}
 }
 for(const child of node.childNodes)renderContent(child,target);
}
function display(post,card,push=true){
 currentPost=post;
 lastCard=card;
 scroll=window.scrollY;
 if(push)history.pushState({reader:true},'','#story-'+post.id);
 $('feed').hidden=$('refresh').hidden=true;
 article.replaceChildren(element('h2',post.headline),element('small',post.credit));
 const notice=element('div');
 notice.className='trans';
 notice.setAttribute('role','status');
 const credit=attribution(post);
 const original=credit.querySelector('a');
 if(original){const top=original.cloneNode(true);top.className='sourceLink';article.append(top)}
 article.append(notice);
 const hero=image(post.photo,'',false);
 if(hero)article.append(hero);
 const content=parse(post.content.rendered);
 for(const child of content.childNodes)renderContent(child,article);
 article.append(credit);
 article.lang=lang;
 article.hidden=false;
 localize(article,notice);
 article.focus({preventScroll:true});
 window.scrollTo(0,0);
}
if(location.hash.startsWith('#story-'))history.replaceState(null,'',location.pathname);
history.scrollRestoration='manual';
window.onpopstate=()=>{
 if(location.hash.startsWith('#story-')){
  const post=posts.find(p=>'#story-'+p.id===location.hash);
  if(post){display(post,lastCard,false);return}
 }
 currentPost=null;
 article.hidden=true;
 article.replaceChildren();
 $('feed').hidden=$('refresh').hidden=false;
 lastCard?.focus({preventScroll:true});
 window.scrollTo(0,scroll);
};
$('back').onclick=()=>{
 if(!article.hidden || (document.referrer && new URL(document.referrer).origin===location.origin))history.back();
 else location.replace('index.html');
};
function draw(items,replace){
 if(replace){posts=[];$('stories').replaceChildren()}
 for(const p of items){
  if(!p?.title?.rendered || !p.content?.rendered || p.content.protected || posts.some(x=>x.id===p.id))continue;
  const date=new Date(p.date_gmt+'Z');
  p.headline=parse(p.title.rendered).textContent.trim();
  p.credit=['ISKCON News',p.yoast_head_json?.author,isNaN(date)?'':dateFormat.format(date)].filter(Boolean).join('  ·  ');
  p.photo=p.yoast_head_json?.og_image?.[0]?.url || parse(p.content.rendered).querySelector('img')?.getAttribute('src');
  const card=element('button');
  card.className='story';
  const img=image(p.photo,'',posts.length>0);
  if(img)card.append(img);
  const copy=element('span');
  copy.append(element('strong',p.headline),element('small',p.credit));
  card.append(copy);
  card.onclick=()=>display(p,card);
  $('stories').append(card);
  posts.push(p);
 }
 localize($('stories'),$('translation'));
}
// Only store public, unfiltered pages 1–5. Search text never enters this database.
const newsDB=new Promise(resolve=>{
 try{
  const req=indexedDB.open('temple-public-news',1)
  req.onupgradeneeded=()=>req.result.createObjectStore('pages')
  req.onerror=req.onblocked=()=>resolve(null)
  req.onsuccess=()=>{const db=req.result;db.onversionchange=()=>db.close();resolve(db)}
 }catch{resolve(null)}
})
async function savedPage(n){
 if(n>5)return
 const readPage=new Promise(resolve=>{
  newsDB.then(db=>{
  try{
   if(!db)return resolve()
   const request=db.transaction('pages').objectStore('pages').get(n)
   request.onerror=()=>resolve()
   request.onsuccess=()=>resolve(request.result)
  }catch{resolve()}
  })
 })
 const item=await Promise.race([readPage,new Promise(resolve=>setTimeout(resolve,180))])
 const age=Date.now()-item?.time
 if(age>=0&&age<7*86400000&&Array.isArray(item.data))return item
}
async function rememberPage(n,data){
 if(n>5)return
 try{
  const db=await newsDB
  if(!db||JSON.stringify(data).length>900000)return
  db.transaction('pages','readwrite').objectStore('pages').put({time:Date.now(),data},n)
 }catch{}
}
function showPage(data,n,stale=false){
 draw(data,n===1)
 page=n
 $('status').textContent=stale?offline:posts.length?'':empty
 $('more').hidden=data.length<8
 $('more').textContent=more
 $('more').onclick=()=>load(page+1)
 $('stories').classList.remove('busy')
}

async function load(number,force=false){
 active?.abort();
 const controller=active=new AbortController();
 const q=$('search').value.trim();
 if(q!==query){draw([],true);page=0;query=q}
 $('more').hidden=true;
 $('status').textContent=loading;
 $('stories').classList.add('busy');
 const cached=q?null:await savedPage(number)
 if(controller.signal.aborted)return
 if(cached&&!force&&Date.now()-cached.time<120000)return showPage(cached.data,number)
 if(cached&&number===1&&!posts.length)draw(cached.data,true)
 const params='page='+number+'&search='+encodeURIComponent(q);
 const urls=[endpoint+'?'+params,source+'/wp-json/wp/v2/posts?per_page=8&'+params+'&_fields=id,date_gmt,link,title,content,yoast_head_json.author,yoast_head_json.og_image'];
 for(const url of urls){
  if(controller.signal.aborted)return;
  const request=new AbortController();
  controller.signal.addEventListener('abort',()=>request.abort(),{once:true});
  const timeout=setTimeout(()=>request.abort(),12000);
  try{
   const r=await fetch(url,{signal:request.signal,credentials:'omit'});
   if(r.redirected&&!r.ok)break
   if(r.status===429||r.status===503||(cached&&!r.ok))break
   const data=await r.json();
   if(!r.ok||!Array.isArray(data))continue;
   if(controller.signal.aborted)return;
   const stale=r.headers.get('X-Temple-Stale')==='1'
   if(!q&&!stale)rememberPage(number,data)
   showPage(data,number,stale)
   return
  }catch{}finally{clearTimeout(timeout)}
 }
 if(controller.signal.aborted)return;
 if(cached)return showPage(cached.data,number,true)
 $('stories').classList.remove('busy');
 $('status').textContent=posts.length && number===1 && !q ? offline : failed;
 $('more').hidden=false;
 $('more').textContent=retry;
 $('more').onclick=()=>load(number);
}
$('search').oninput=()=>{
 active?.abort();
 clearTimeout(timer);
 timer=setTimeout(()=>load(1),450);
};
$('refresh').onclick=()=>{clearTimeout(timer);load(1,true)};
load(1);
