// Alleen voor het PRO-planbord. De editor kan laden vóór de toegangscontrole.
(() => {
  let ready;
  const checked = new Promise(resolve => { ready=resolve; });
  const previous = window.onProReady;
  window.onProReady = info => {
    ready(info.user.uid);
    previous?.(info);
  };
  const endpoint='https://pro-planbord-weer.rockele.workers.dev/v1/weer';
  window.proPlanbordWeer = async data => {
    let timer;
    try {
      const uid=await Promise.race([checked,new Promise((_,reject)=>{
        timer=setTimeout(()=>reject(new Error('PRO-toegang nog niet bevestigd')),20000);
      })]);
      const {getAuth}=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js');
      if(getAuth().currentUser?.uid!==uid) throw new Error('Controleer je aanmelding.');
      const ctrl=new AbortController();
      const timeout=setTimeout(()=>ctrl.abort(),12000);
      try{
        const r=await fetch(endpoint,{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',
          redirect:'error',signal:ctrl.signal,headers:{'Content-Type':'application/json'},
          body:JSON.stringify(data)});
        if(!r.ok)throw new Error('Weer tijdelijk niet beschikbaar.');
        return await r.json();
      }finally{clearTimeout(timeout)}
    } finally {clearTimeout(timer);}
  };
})();
