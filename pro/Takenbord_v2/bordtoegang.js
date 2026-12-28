// Alleen de leerkrachtpagina's van Takenbord. De QR-gastpagina's laden dit bestand niet.
(() => {
  'use strict';
  const wachtrij = [];
  const root = document.documentElement;
  let gestart = false, klaar = false, gestopt = false;
  window.fbOnReady = fn => wachtrij.push(fn);

  function fout(){
    if (klaar || gestopt) return;
    gestopt = true;
    clearTimeout(wacht);
    if (document.getElementById('pro-verification-error')) return;
    const d = document.createElement('dialog');
    d.id = 'tb-toegang-fout';
    d.setAttribute('aria-labelledby','tb-foutkop');
    d.style.cssText='max-width:min(420px,90vw);border:0;border-radius:18px;padding:24px;color:#213452;font:16px/1.5 system-ui';
    d.innerHTML = '<strong id="tb-foutkop">Je bord is nog niet geopend</strong><p>We konden je aanmelding en toestel niet controleren. Controleer je verbinding en probeer opnieuw. Je bord blijft bewaard.</p><button type="button" style="border:0;background:#345fae;color:white;border-radius:10px;padding:12px;font:inherit">Opnieuw proberen</button>';
    d.addEventListener('cancel',e=>e.preventDefault());
    d.querySelector('button').onclick=()=>location.reload();
    document.body.append(d);
    d.showModal();
  }
  const wacht=setTimeout(()=>document.body?fout():addEventListener('DOMContentLoaded',fout,{once:true}),30000);

  async function begin(){
    if (location.protocol==='file:' || !window.ZisaDevice?.getOrCreateDeviceId) return fout();
    const dashboard = window.onProReady;
    window.onProReady = info => {
      if (gestopt || gestart) return;
      const user=info?.user;
      if (!user?.uid || user.isAnonymous || (info.expiresAt!=null && !(Date.parse(info.expiresAt)>Date.now()))) return fout();
      gestart=true;
      const script=document.createElement('script');
      script.src='./firebase-klasbord.js?v=server1';
      script.onerror=fout;
      const voor=window.fbOnReady;
      script.onload=()=>{
        if (gestopt || window.fbOnReady===voor || typeof window.fbOnReady!=='function') return fout();
        window.fbOnReady(uid=>{
          if (gestopt) return;
          const current=window.firebase?.app().auth().currentUser;
          if (!uid || uid!==user.uid || current?.uid!==uid || current.isAnonymous ||
              (info.expiresAt!=null && !(Date.parse(info.expiresAt)>Date.now()))) return fout();
          clearTimeout(wacht);
          klaar=true;
          root.removeAttribute('data-tb-wacht');
          if (typeof dashboard==='function') dashboard(info);
          wachtrij.splice(0).forEach(fn=>fn(uid));
        });
      };
      document.head.append(script);
    };
    try {
      const {getFunctions,httpsCallable}=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-functions.js');
      const {getApp}=await import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js');
      window.proBordCall=data=>httpsCallable(getFunctions(getApp(),'europe-west1'),'proTakenbord')(data);
      await import('../guard.js');
    } catch { fout(); }
  }
  addEventListener('pageshow',e=>{if(e.persisted){root.setAttribute('data-tb-wacht','');location.reload()}});
  document.addEventListener('DOMContentLoaded',begin,{once:true});
})();
