'use strict';
const KlokStijl=(()=>{
 const namen={fijn:'Fijne rand',breed:'Brede rand',boog:'Kleurbogen'};
 let stijl='fijn';
 const lees=()=>({stijl,...(stijl==='boog'?KlokKleuren.lees('samen'):{})});
 function init(menu,ververs){
  const aantal=document.querySelector('#numKlokken').closest('.config-kaart');
  aantal.classList.add('kort-aantal');
  for(const card of document.querySelectorAll('.config-kaart')){
   const title=card.querySelector('.kaart-titel');
   if(!title||(!card.querySelector('textarea')&&card.id!=='kaart-hulpmiddelen'))continue;
   if(!/opdrachtzin|^Hulpmiddelen/i.test(title.textContent.trim()))continue;
   const toggle=document.createElement('button');
   toggle.type='button';toggle.className='klap-keuze';
   toggle.textContent=card.id==='kaart-hulpmiddelen'?'Extra hulp bij de klok':'Opdrachtzin aanpassen';
   title.before(toggle);
   card.classList.add('inklapbaar','dicht');
   toggle.setAttribute('aria-expanded','false');
   toggle.onclick=()=>toggle.setAttribute('aria-expanded',String(!card.classList.toggle('dicht')));
  }
  const rij=document.createElement('div');
  rij.className='klokstijl-rij';
  rij.innerHTML='<div class="kaart-titel">Kies je klokstijl</div><div class="stijlen" role="group" aria-label="Klokstijl"></div>';
  const grid=rij.querySelector('.stijlen');
  const kleur=KlokKleuren.plaats('samen',grid,()=>stijl==='boog',update);
  for(const [id,naam] of Object.entries(namen)){
   const b=document.createElement('button');b.type='button';b.dataset.stijl=id;
   b.innerHTML='<canvas width="280" height="280"></canvas><strong>07:30</strong>'+naam;
   b.onclick=()=>{stijl=id;update()};grid.append(b)
  }
  function update(){
   kleur();

   document.body.dataset.klokstijl=stijl;document.dispatchEvent(new Event('klokstijl'));
   for(const b of grid.children){
    const id=b.dataset.stijl,hulp={stijl:id,...(id==='boog'?KlokKleuren.lees('samen'):{})};
    b.setAttribute('aria-pressed',String(id===stijl));
    const c=b.firstChild.getContext('2d');c.clearRect(0,0,280,280);
    KlokHulp.analoog(c,140,140,132,7,30,hulp);
    b.children[1].textContent='07:30';KlokHulp.scherm(b.children[1],hulp);
   }
   ververs()
  }
  const id=k=>document.getElementById(k);
  const kaart=naam=>document.querySelector('[name="'+naam+'"]').closest('.config-kaart');
  const waarde=naam=>document.querySelector('[name="'+naam+'"]:checked')?.value;
  const plaats={
   klok:kaart('klokType'),
   verbinden:id('verbSectie1').querySelector('.config-kaart'),
   tijdverschil:kaart('tvLeerjaar'),
   rangschikken:kaart('rangWeergave'),
   start:id('ks-type').closest('.config-kaart'),
   duurplus:id('td-type').closest('.config-kaart')
  };
  const tussen=document.createElement('div');
  tussen.className='config-kaart stijl-tussen';
  function toon(){
   const tab=document.querySelector('.sidebar-content.actief')?.id.slice(4);
   let doel=plaats[tab];
   if(tab==='klok'&&waarde('klokType')==='digitaal')doel=null;
   if(tab==='tijdverschil'){
    const niveau=waarde('tvLeerjaar');
    if(niveau==='23')doel=waarde('tvKlokType')==='analoog'?kaart('tvKlokType'):null;
    if(niveau==='56')doel=null;
   }
   if(tab==='rangschikken'&&waarde('rangWeergave')==='digitaal')doel=null;
   if(tab==='duurplus'&&id('td-hulp').parentElement.hidden)doel=null;
   if(tab==='start'){
    const k=id('ks-type').value;
    if(['kleurdag','omgekeerd','wijzerraad','middag','deel','raad','schat'].includes(k)
       ||(k==='type'&&id('ks-foto').value==='foto'))doel=null;
   }
   rij.hidden=!doel;
   if(!doel){if(tussen.contains(rij))plaats.klok.append(rij);tussen.remove();return}
   if(tab==='verbinden'){
    if(tussen.parentElement!==id('verbSectie1'))id('verbSectie1').prepend(tussen);
    doel=tussen;
   }else tussen.remove();
   if(rij.parentElement!==doel)doel.append(rij);
  }
  // Houd de kleurvelden buiten het vastgelegde formulier van een afzonderlijke graad.
  id('tab-klok').append(rij);
  const observer=new MutationObserver(toon);
  for(const panel of document.querySelectorAll('.sidebar-content'))observer.observe(panel,{attributes:true,attributeFilter:['class']});
  for(const k of ['ks-keuze','td-keuze'])observer.observe(id(k),{childList:true});
  document.addEventListener('change',()=>queueMicrotask(toon));
  update();toon()
 }
 return {init,lees};
})();
