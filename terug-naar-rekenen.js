// Alleen een directe terugstap naar hetzelfde overzicht of de eigen geldkeuze.
document.addEventListener('click',event=>{
  if(event.defaultPrevented||event.button!==0||event.metaKey||event.ctrlKey||event.shiftKey||event.altKey||self!==top)return;
  const link=event.target.closest('a[href]');
  if(!link||link.target||link.origin!==location.origin||link.search)return;
  const edition=location.pathname.match(/^\/(pro|ontdek)\//)?.[1];
  const menu=edition?'/'+edition+'/app.html':'/index.html';
  const geld=(edition?'/'+edition:'')+'/geldrekenen/keuze.html';
  if(link.pathname!==menu&&link.pathname!==geld)return;
  if(link.pathname===menu&&!link.hash)link.hash='reken';
  const nav=window.navigation;
  const last=nav?.entries()[nav.currentEntry.index-1];
  if(!last?.url||!nav.canGoBack)return;
  const prev=new URL(last.url);
  if(prev.origin!==location.origin||prev.search)return;
  if(prev.pathname!==link.pathname&&!(menu==='/index.html'&&link.pathname===menu&&prev.pathname==='/'))return;
  if(prev.hash&&prev.hash!==link.hash)return;
  if(link.pathname===menu&&last.getState()?.zisaTerug&&last.getState().zisaTerug!=='reken')return;
  event.preventDefault();
  nav.back().committed.catch(()=>location.assign(link.href));
});
