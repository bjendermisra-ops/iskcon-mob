// Optional acceleration; normal HTTP loading remains available on older WebViews.
(function(){
  if(!('serviceWorker' in navigator)||location.protocol!=='https:')return;
  function start(){
    const sw=navigator.serviceWorker;
    const first=!sw.controller;
    const url=new URL('temple-public-sw.js',location.href);
    sw.getRegistration(location.href).then(reg=>{
      if(reg&&reg.scope===new URL('.',url).href&&reg.active&&reg.active.scriptURL!==url.href)return;
      return sw.register(url.href).then(async()=>{
        if(!first)return;
        const ready=await sw.ready;
        const items=performance.getEntriesByType('resource')
          .filter(e=>['img','link','script','css','fetch'].includes(e.initiatorType))
          .map(e=>e.name);
        ready.active.postMessage({type:'save-open-page',items});
      });
    }).catch(()=>{});
  }
  if(document.readyState==='complete')start();else addEventListener('load',start,{once:true});
})();
