/* Default limited cookieless GA4 where the server permits; full measurement requires opt-in. */
(function templeAnalytics(w,d){
  'use strict';
  var ID='G-RLF5FVXC2Y', KEY='rkc.analytics.consent.v1', ROOT='/iskcon-mob/', PREFIX='rkcstats';
  var names={'index.html':'Home','courses.html':'Courses','bhakti_tube.html':'Bhakti Tube','aarti-pustak.html':'Aarti & Prayers','calendar.html':'Calendar','daily_darshan.html':'Daily Darshan','darshan.html':'Live Darshan','gallery.html':'Gallery','lec.html':'Lectures','media.html':'Media','mantras.html':'Mantras','schedule.html':'Schedule','stickers.html':'Stickers','vaishnav-geet.html':'Vaishnav Geet','about.html':'About'};
  if(w.__rkcAnalyticsLoaded||w.top!==w.self||w.location.protocol!=='https:'||w.location.hostname!=='bjendermisra-ops.github.io'||w.location.pathname.indexOf(ROOT)!==0)return;
  var page=w.location.pathname.slice(ROOT.length)||'index.html', privacy=page==='privacy.html';
  if(!privacy&&!Object.prototype.hasOwnProperty.call(names,page))return;
  // Only allow ordinary page routes; a public video ID may be present but is never sent.
  if(!privacy&&(w.location.search&&!(page==='bhakti_tube.html'&&/^\?v=[A-Za-z0-9_-]{1,32}$/.test(w.location.search))||w.location.hash&&!/^#[A-Za-z0-9_-]{1,80}$/.test(w.location.hash)))return;
  w.__rkcAnalyticsLoaded=true;
  // Native V29 advertises the SDK only when Firebase App ID matches and the SDK initializes.
  // Keep the same optional consent controls, but do not send duplicate web hits.
  var nativeMode=/(?:^|\s)RadhaKrishnaAnalytics\/1(?:\s|$)/.test(w.navigator.userAgent||'');
  if(nativeMode)w.__rkcNativeAnalyticsMode=true;
  var available=true, choice=null, started=false, sent=false, status, mode='off', eligible=null, checking=false;
  var canonical=w.location.origin+ROOT+(page==='index.html'?'':page);
  var disabled='ga-disable-'+ID;
  function stored(){try{return w.localStorage.getItem(KEY);}catch(e){available=false;return null;}}
  choice=stored();if(choice!=='yes'&&choice!=='no')choice=null;w[disabled]=true;
  function privacySignal(){return w.navigator.globalPrivacyControl===true||w.navigator.doNotTrack==='1'||w.doNotTrack==='1';}
  function safeRef(){try{var u=new URL(d.referrer);if(u.origin!==w.location.origin||u.pathname.indexOf(ROOT)!==0)return '';var p=u.pathname.slice(ROOT.length)||'index.html';return Object.prototype.hasOwnProperty.call(names,p)?u.origin+ROOT+(p==='index.html'?'':p):'';}catch(e){return '';}}
  function data(){return {page_location:canonical,page_title:names[page],page_referrer:safeRef(),send_to:ID};}
  function view(){if(mode==='off'||!started||d.visibilityState==='hidden'||sent)return;sent=true;w.gtag('event','page_view',data());}
  function stop(){
    mode='off';w[disabled]=true;
    if(started&&typeof w.gtag==='function')w.gtag('consent','update',{analytics_storage:'denied',ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
  }
  function start(){
    if(privacy||!available||privacySignal()||choice==='no'){stop();return;}
    if(d.visibilityState==='hidden')return;
    if(choice==='yes'&&nativeMode){stop();return;} // native SDK collects only with explicit consent
    if(choice===null&&eligible===null){
      if(checking)return;checking=true;
      // No cookies, identifiers, query values, or referrer sent by this policy request.
      w.fetch('https://www.srisriradhakrishnachandra.online/api/analytics-policy',{credentials:'omit',cache:'no-store',referrerPolicy:'no-referrer'})
        .then(function(r){if(!r.ok)throw Error('policy');return r.json();})
        .then(function(r){eligible=r.basic===true;}).catch(function(){eligible=false;})
        .then(function(){checking=false;paint();start();});
      return;
    }
    if(choice===null&&eligible!==true){stop();return;}
    var next=choice==='yes'?'full':'basic', consent=next==='full'?'granted':'denied';
    w[disabled]=false;
    if(started){if(mode!==next){mode=next;w.gtag('consent','update',{analytics_storage:consent,ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});}view();return;}
    started=true;mode=next;
    w.dataLayer=w.dataLayer||[];w.gtag=w.gtag||function(){w.dataLayer.push(arguments);};
    w.gtag('consent','default',{analytics_storage:consent,ad_storage:'denied',ad_user_data:'denied',ad_personalization:'denied'});
    w.gtag('set','ads_data_redaction',true);
    w.gtag('js',new Date());
    w.gtag('config',ID,{send_page_view:false,page_location:canonical,page_title:names[page],page_referrer:safeRef(),allow_google_signals:false,allow_ad_personalization_signals:false,cookie_prefix:PREFIX,cookie_path:ROOT,cookie_domain:'none',cookie_flags:'SameSite=Lax;Secure'});
    view();
    var script=d.createElement('script');script.async=true;script.src='https://www.googletagmanager.com/gtag/js?id='+ID;script.referrerPolicy='no-referrer';d.head.appendChild(script);
  }
  function clearCookies(){try{d.cookie.split(';').forEach(function(c){var name=c.split('=')[0].trim();if(name.indexOf(PREFIX+'_')===0&&/^[A-Za-z0-9_]+$/.test(name))d.cookie=name+'=; Max-Age=0; Path='+ROOT+'; Secure; SameSite=Lax';});}catch(e){}}
  function paint(){if(status)status.textContent=!available?'Analytics unavailable in this browser.':privacySignal()||choice==='no'?'Analytics: off':choice==='yes'?'Analytics: full measurement enabled':'Analytics: basic default (cookieless where permitted)';}
  function apply(next){choice=next==='yes'||next==='no'?next:null;
    if(choice!=='yes'){stop();clearCookies();}
    if(!privacy)start();paint();
  }
  function save(next){try{if(next===null)w.localStorage.removeItem(KEY);else w.localStorage.setItem(KEY,next);apply(next);}catch(e){available=false;apply('no');}}
  function el(tag,txt){var n=d.createElement(tag);if(txt)n.textContent=txt;return n;}
  function button(txt,next){var b=el('button',txt);b.type='button';b.style.cssText='border:1px solid #78513a;border-radius:8px;padding:8px 12px;min-height:38px;background:#fff;color:#44281b;font:600 13px system-ui;cursor:pointer';if(next==='yes')b.style.cssText+=';background:#9b471b;color:#fff;border-color:#9b471b';b.addEventListener('click',function(){save(next==='basic'?null:next);});return b;}
  function controls(mount){var bar=el('div');bar.style.cssText='display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-top:8px';bar.appendChild(button('Full analytics / पूर्ण आँकड़े','yes'));bar.appendChild(button('Basic default / सामान्य','basic'));bar.appendChild(button('Turn off / बंद रखें','no'));mount.appendChild(bar);}
  function init(){
    if(privacy){var mount=d.getElementById('temple-analytics-settings');if(mount){status=el('p');status.setAttribute('role','status');mount.appendChild(status);controls(mount);paint();}return;}
    // No intrusive startup consent popup. Full tracking is only offered in Privacy.
    if(available)start();
  }
  w.addEventListener('storage',function(e){if(e.key===KEY||e.key===null)apply(e.key===null?stored():e.newValue);});
  d.addEventListener('visibilitychange',function(){if(d.visibilityState!=='hidden')start();});
  w.addEventListener('pageshow',function(e){if(e.persisted){sent=false;start();}});
  if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',init,{once:true});else init();
})(window,document);
