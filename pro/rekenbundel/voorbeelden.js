document.addEventListener('DOMContentLoaded',()=>{
 const pop=document.createElement('dialog');pop.className='t-zoom';
 pop.innerHTML='<button type="button">Sluiten</button><strong>Voorbeeld met oplossing</strong><div></div>';
 document.body.append(pop);
 pop.querySelector('button').onclick=()=>pop.close();
 pop.onclick=e=>{if(e.target===pop)pop.close()};
 function toon(svg){const inhoud=pop.querySelector('div');inhoud.innerHTML=svg;inhoud.classList.toggle('bk-mix-demo',inhoud.children.length>1);pop.showModal();}
 const bereik=document.querySelector('#hv-bereik');
 function hints(){
  const n=bereik.value==='20'?4:24;
  const teksten={tekenen:'Teken er nog 4 bij. Vul aan  ·  4 + 4 = …',schema:'Splits '+2*n+' in twee gelijke delen.',zinnen:n+' + '+n+' = '+2*n+'  ·  Het dubbel van '+n+' is …',kort:'Wat is de helft van '+2*n+'?'};
  for(const el of document.querySelectorAll('.hv-keuze')){
   const type=el.querySelector('input').value;
   const btn=el.querySelector('button')||document.createElement('button');btn.className='t-hint';btn.type='button';
   btn.innerHTML=teksten[type]+'<br><span class="t-open">Bekijk voorbeeld</span>';
   btn.onclick=()=>toon(HalverenVerdubbelen.layout(type,{n,variant:0},true).svg);el.append(btn);
  }
 }
 hints();bereik.addEventListener('change',hints);
 const sidebar=document.querySelector('.sidebar');
 function knoppen(){
  for(const demo of sidebar.querySelectorAll('.e-demo:not([data-zoom])')){
   demo.dataset.zoom=1;
   const knop=document.createElement('button');knop.className='t-open';knop.type='button';knop.textContent='Vergroot voorbeeld';
   demo.after(knop);knop.onclick=demo.onclick=()=>{if(demo.firstChild)toon(demo.innerHTML)};
  }
 }
 new MutationObserver(knoppen).observe(sidebar,{childList:true,subtree:true});knoppen();
});
