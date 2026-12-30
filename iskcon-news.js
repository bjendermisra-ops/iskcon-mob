'use strict';
const $ = id => document.getElementById(id);
const article = document.querySelector('article');
const cacheKey = 'temple.news.v1';
function read(key){try{return localStorage.getItem(key)}catch{return null}}
const lang = ['hi','mr'].includes(read('lang')) ? read('lang') : 'en';
document.documentElement.lang = lang;
document.documentElement.classList.toggle('dark',read('theme')==='dark');
const [title,search,back,refresh,loading,more,retry,offline,empty,failed,play] = {
 en:['ISKCON News','Search all stories','Back','Refresh','Loading stories…','More stories','Try again','Showing saved stories','No stories found','Could not load news','Play video'],
 hi:['इस्कॉन समाचार','सभी खबरें खोजें','वापस','ताज़ा करें','खबरें आ रही हैं…','और खबरें','फिर कोशिश करें','सहेजी हुई खबरें','कोई खबर नहीं मिली','खबरें लोड नहीं हुईं','वीडियो चलाएँ'],
 mr:['इस्कॉन बातम्या','सर्व बातम्या शोधा','मागे','रिफ्रेश करा','बातम्या येत आहेत…','आणखी बातम्या','पुन्हा प्रयत्न करा','जतन केलेल्या बातम्या','बातम्या सापडल्या नाहीत','बातम्या लोड झाल्या नाहीत','व्हिडिओ पहा']
}[lang];
document.title=document.querySelector('h1').textContent=title;
$('search').placeholder=search;
$('search').setAttribute('aria-label',search);
$('back').setAttribute('aria-label',back);
$('refresh').setAttribute('aria-label',refresh);
const source='https://iskconnews.org';
const endpoint=location.protocol==='https:' && !['localhost','127.0.0.1'].includes(location.hostname) && !location.hostname.endsWith('.github.io')
 ? '/api/iskcon-news' : 'https://iskcon-mob.vercel.app/api/iskcon-news';
const dateFormat=new Intl.DateTimeFormat(lang+'-IN',{day:'numeric',month:'short',year:'numeric'});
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
 lastCard=card;
 scroll=window.scrollY;
 if(push)history.pushState({reader:true},'','#story-'+post.id);
 $('feed').hidden=$('refresh').hidden=true;
 article.replaceChildren(element('h2',post.headline),element('small',post.credit));
 const hero=image(post.photo,'',false);
 if(hero)article.append(hero);
 const content=parse(post.content.rendered);
 for(const child of content.childNodes)renderContent(child,article);
 article.hidden=false;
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
  if(!p.title?.rendered || !p.content?.rendered || p.content.protected || posts.some(x=>x.id===p.id))continue;
  const date=new Date(p.date_gmt+'Z');
  p.headline=parse(p.title.rendered).textContent.trim();
  p.credit=[p.yoast_head_json?.author||'ISKCON News',isNaN(date)?'':dateFormat.format(date)].filter(Boolean).join('  ·  ');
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
}
async function load(number){
 active?.abort();
 const controller=active=new AbortController();
 const q=$('search').value.trim();
 if(q!==query){draw([],true);page=0;query=q}
 $('more').hidden=true;
 $('status').textContent=loading;
 $('stories').classList.add('busy');
 const params='page='+number+'&search='+encodeURIComponent(q);
 const urls=[endpoint+'?'+params,source+'/wp-json/wp/v2/posts?per_page=8&'+params+'&_fields=id,date_gmt,link,title,content,yoast_head_json.author,yoast_head_json.og_image'];
 for(const url of urls){
  if(controller.signal.aborted)return;
  const request=new AbortController();
  controller.signal.addEventListener('abort',()=>request.abort(),{once:true});
  const timeout=setTimeout(()=>request.abort(),12000);
  try{
   const r=await fetch(url,{signal:request.signal,credentials:'omit'});
   const data=await r.json();
   if(!r.ok||!Array.isArray(data))continue;
   if(controller.signal.aborted)return;
   if(number===1 && !q){
    try{const raw=JSON.stringify(data);if(raw.length<900000)localStorage.setItem(cacheKey,raw)}catch{}
   }
   draw(data,number===1);
   page=number;
   $('status').textContent=posts.length?'':empty;
   $('more').hidden=data.length<8;
   $('more').textContent=more;
   $('more').onclick=()=>load(page+1);
   $('stories').classList.remove('busy');
   return;
  }catch{}finally{clearTimeout(timeout)}
 }
 if(controller.signal.aborted)return;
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
$('refresh').onclick=()=>{clearTimeout(timer);load(1)};
try{const saved=JSON.parse(read(cacheKey));if(Array.isArray(saved))draw(saved,true)}catch{}
load(1);
