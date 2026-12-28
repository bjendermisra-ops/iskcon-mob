// Optional acceleration; normal HTTP loading remains available on older WebViews.
(function(){
  if(!('serviceWorker' in navigator)||location.protocol!=='https:')return;
  const start=()=>navigator.serviceWorker.register('./temple-public-sw.js',{scope:'./'}).catch(()=>{});
  if(document.readyState==='complete')start();else addEventListener('load',start,{once:true});
})();
