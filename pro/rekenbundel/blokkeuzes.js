const BlokKeuzes=(()=>{
 const eigen=b=>['derde','herken-brug','halveren-verdubbelen'].includes(b.bewerking);
 const sleutel=o=>o.key??o.sleutel??o.vraag;
 function vervang(b,i){
  const oud=b.oefeningen[i],kopie={...b,oefeningen:b.oefeningen.slice()};
  let nieuw;
  if(b.bewerking==='herken-brug'){
   nieuw=HerkenBrugTot100.genereer({oefeningstypes:[oud.type],aantalOefeningen:32}).find(o=>o.heeftBrug===oud.heeftBrug&&!b.oefeningen.some(v=>v.vraag===o.vraag));
  }else if(b.bewerking==='halveren-verdubbelen'){
   if(HalverenVerdubbelen.append(kopie))nieuw=kopie.oefeningen.at(-1);
  }else if(b.bewerking==='derde'){
   if(b.config.type==='mix'&&b.config.groep==='tweede')kopie.config={...b.config,reeks:[oud.teken]};
   if((b.config.eersteGraad?EersteGraad:DerdeGraad).voegToe(kopie,i))nieuw=kopie.oefeningen.at(-1);
  }
  if(!nieuw||sleutel(nieuw)===sleutel(oud))return false;
  b.oefeningen[i]=nieuw;return true;
 }
 function voegKeuzesToe(b,el,render,opgelost){
  if(!b.oefeningen?.length)return;
  const voet=el.querySelector('.preview-blok-footer');if(!voet)return;
  const opties=document.createElement('div');opties.className='bk-opties';voet.before(opties);
  function vink(naam,actief,fn){
   const label=document.createElement('label'),input=document.createElement('input');
   input.type='checkbox';input.checked=!!actief;input.onchange=()=>{fn(input.checked);render();};
   label.append(input,' '+naam);opties.append(label);
  }
  const hv=b.bewerking==='halveren-verdubbelen';
  if(b.tot100Hulp==='cirkelrekenen')vink('Uitlegkader',b.cirkelFiche,v=>b.cirkelFiche=v);
  if(hv)vink('Uitlegkader',b.config.uitleg,v=>b.config.uitleg=v);
  const tafels=['tafels','tafels-inzicht','tafels-getallenlijn','tafels-aanvulling'].includes(b.bewerking);
  const native=eigen(b)||b.config?.getalbeelden||b.config?.rekenverhalen;
  const vb=native?b.config.voorbeeld:tafels?b.config?.eersteVoorbeeld:b.voorbeeldKeuze??(b.metVoorbeeld||b.tot100Voorbeeld||b.config?.voorbeeld);
  vink('Eerste oefening als voorbeeld',vb,v=>{
   if(native)b.config.voorbeeld=v;
   else if(tafels){b.config??={};b.config.eersteVoorbeeld=v;}
   else{
    b.voorbeeldKeuze=v;
    b.metVoorbeeld=false;b.tot100Voorbeeld=false;
    if(b.config?.voorbeeld)b.config.voorbeeld=false;
   }
  });
  const items=el.querySelectorAll('.hv-card,.e-kaarten>div,.dg-som,.oefening-herken');
  const eerste=items[0]||el.querySelector('.btn-del-oef')?.parentElement;
  if(vb&&eerste){
   eerste.classList.add('bk-voorbeeld');
   if(b.voorbeeldKeuze){
    const solved=opgelost().querySelector('.btn-del-oef')?.parentElement;
    if(solved&&solved!==eerste&&solved.tagName===eerste.tagName){
     solved.classList.add('bk-voorbeeld');eerste.replaceWith(solved);
    }
   }
   const target=el.querySelector('.bk-voorbeeld');
   target?.querySelectorAll('[data-antwoord]').forEach(a=>{
    if(a.dataset.gestapeld)a.querySelectorAll('span').forEach(x=>x.style.display='block');
    else a.textContent=a.dataset.antwoord;
    if(a.classList.contains('cij-getal')&&!a.dataset.geenStreep)a.classList.add('cij-heeft-doorstreep');
    a.removeAttribute('data-antwoord');a.style.color='#0066b2'});
  }
  if(!eigen(b))return;
  function wissel(i){
   let gelukt=false;
   for(const j of i===undefined?b.oefeningen.keys():[i])if(vervang(b,j))gelukt=true;
   if(gelukt)render();else App.toonToast('Er is geen andere oefening mogelijk met deze keuzes.');
  }
  function knop(naam,parent,idx){
   const btn=document.createElement('button');btn.type='button';btn.className='bk-wissel';btn.title=naam;btn.setAttribute('aria-label',naam);btn.textContent=idx===undefined?'↻ Vernieuw blok':'↻';
   btn.onclick=()=>wissel(idx);parent.append(btn);
  }
  knop('Vernieuw blok',opties);
  items.forEach((card,i)=>knop('Vernieuw oefening',card,i));
 }
 return {voegKeuzesToe,eigen};
})();

document.addEventListener('DOMContentLoaded',()=>{
 const btn=document.querySelector('.bk-groot'),zone=btn.closest('.preview-zone');
 function groot(ja){
   zone.classList.toggle('bk-breed',ja);
   btn.setAttribute('aria-pressed',String(ja));btn.textContent=ja?'← Terug naar keuzes':'⛶ Vergroot preview';
   window.dispatchEvent(new Event('resize'));
 }
 btn.onclick=()=>groot(!zone.classList.contains('bk-breed'));
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]'))groot(false)});
});
