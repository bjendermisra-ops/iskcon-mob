/* Live-event language and stable public share links. */
(function(root){
'use strict';
const langs=['en','hi','mr'], temple={en:'Sri Sri Radha Krishna Chandra Temple',hi:'श्री श्री राधाकृष्ण चंद्र मंदिर',mr:'श्री श्री राधाकृष्ण चंद्र मंदिर'};
const words={
 en:{darshan:'Live Darshan',katha:'Live Bhagavad Katha',kirtan:'Live Kirtan',festival:'Live Festival',special:'Live Special Program',custom:'Live Event',live:'LIVE',watch:'Watch Live ›',view:'View ›',choose:'Choose a live broadcast',events:'live events',hare:'🙏 Hare Krishna!',invite:'Watch this live broadcast:',offlineInvite:'View live broadcasts and upcoming darshan:',link:'https://www.srisriradhakrishnachandra.online/live/watch'},
 hi:{darshan:'लाइव दर्शन',katha:'श्रीमद् भागवत कथा लाइव',kirtan:'लाइव कीर्तन',festival:'लाइव उत्सव',special:'विशेष कार्यक्रम लाइव',custom:'लाइव कार्यक्रम',live:'लाइव',watch:'लाइव देखें ›',view:'देखें ›',choose:'लाइव कार्यक्रम चुनें',events:'लाइव कार्यक्रम',hare:'🙏 हरे कृष्ण!',invite:'इस लाइव कार्यक्रम से जुड़ें:',offlineInvite:'लाइव कार्यक्रम और आगामी दर्शन देखें:',link:'https://www.srisriradhakrishnachandra.online/live/watch'},
 mr:{darshan:'थेट दर्शन',katha:'श्रीमद् भागवत कथा थेट',kirtan:'थेट कीर्तन',festival:'थेट उत्सव',special:'विशेष कार्यक्रम थेट',custom:'थेट कार्यक्रम',live:'थेट',watch:'थेट पहा ›',view:'पहा ›',choose:'थेट कार्यक्रम निवडा',events:'थेट कार्यक्रम',hare:'🙏 हरे कृष्ण!',invite:'या थेट कार्यक्रमात सहभागी व्हा:',offlineInvite:'थेट कार्यक्रम आणि आगामी दर्शन पहा:',link:'https://www.srisriradhakrishnachandra.online/live/watch'}
};
function get(){try{const l=localStorage.getItem('lang');if(langs.includes(l))return l}catch(_){}return 'en'}
function set(l){if(!langs.includes(l))return;try{localStorage.setItem('lang',l);if(root.AndroidBridge&&typeof root.AndroidBridge.setReminderLanguage==='function')root.AndroidBridge.setReminderLanguage(l)}catch(_){}document.documentElement.lang=l;root.dispatchEvent(new CustomEvent('temple-language-change',{detail:l}));}
function label(cat,l=get()){return words[l]?.[cat]||words[l]?.custom||words.en.custom}
function translateDefault(value,l=get()){if(!value)return '';const s=String(value).trim();if(Object.values(temple).includes(s)||s==='Sri Sri Radha Krishna Chandra Mandir')return temple[l];for(const k of ['darshan','katha','kirtan','festival','special','custom','watch']){if(Object.values(words).some(w=>w[k].toLowerCase()===s.toLowerCase())||k==='watch'&&/^watch live\s*[›→]?$/.test(s.toLowerCase()))return words[l][k]}return s}
function title(e,l=get()){return translateDefault(e?.streamTitle,l)||label(e?.category||'darshan',l)}
function subtitle(e,l=get()){return [e?.speaker,translateDefault(e?.description||e?.streamSubtitle,l)].filter(Boolean).join(' • ')}
function url(id,videoId){const p=new URLSearchParams();const validId=/^[A-Za-z0-9_-]{1,64}$/.test(id||'');if(/^[A-Za-z0-9_-]{11}$/.test(videoId||'')){p.set('v',videoId);return 'https://www.srisriradhakrishnachandra.online/bhakti/watch?'+p.toString()}if(validId)p.set('event',id);return 'https://www.srisriradhakrishnachandra.online/live/watch'+(p.toString()?'?'+p.toString():'')}
function message(e,l=get(),id=e?.id){const w=words[l],line=e?title(e,l):label('darshan',l),sub=e?subtitle(e,l):'';return [w.hare,'',line,...(sub&&sub!==temple[l]?[sub]:[]),'',e?w.invite:w.offlineInvite,url(id,e?.ytVideoId),'',temple[l]].join('\n')}
root.TempleLiveLanguage=Object.freeze({get,set,label,title,subtitle,translateDefault,url,message,temple,words,langs});
})(window);
