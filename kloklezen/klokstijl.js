'use strict';
const KlokStijl=(()=>{
 const namen={fijn:'Fijne rand',breed:'Brede rand',boog:'Kleurbogen'};
 let stijl='fijn';
 const lees=()=>({stijl,...(stijl==='boog'?KlokKleuren.lees('samen'):{})});
 function init(menu,ververs){
  const knop=document.createElement('button');knop.type='button';knop.id='stijlkeuze';
  menu.append(knop);
  const d=document.createElement('dialog');d.id='klokstijl-dialoog';document.body.append(d);
  d.innerHTML='<h2>Kies je klokstijl</h2><p>Voor alle volgende wijzerklokken, ook in een andere graad.</p><div class="stijlen"></div><form method="dialog"><button>Klaar</button></form>';
  const grid=d.querySelector('.stijlen');
  const kleur=KlokKleuren.plaats('samen',grid,()=>stijl==='boog',update);
  for(const [id,naam] of Object.entries(namen)){
   const b=document.createElement('button');b.type='button';b.dataset.stijl=id;
   b.innerHTML='<canvas width="280" height="280"></canvas><strong>07:30</strong>'+naam;
   b.onclick=()=>{stijl=id;update()};grid.append(b)
  }
  function update(){
   kleur();
   knop.textContent='Klokstijl · '+namen[stijl]+'  ▾';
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
  knop.onclick=()=>d.showModal();update()
 }
 return {init,lees};
})();
