const KeuzeKaarten=(()=>{
 const q=s=>document.querySelector(s);
 const selectie={splits:'basis',halveren:'basis',rekenrelaties:'basis'};
 let huidig=null;
 function rij(opties,waarde,wijzig){
   const el=document.createElement('div');el.className='k-rij';
   for(const [id,titel] of opties){
     const b=document.createElement('button');b.type='button';b.textContent=titel;
     b.setAttribute('aria-pressed',String(id===waarde));
     b.onclick=()=>{for(const t of el.children)t.setAttribute('aria-pressed',String(t===b));wijzig(id);};
     el.append(b);
   }
   return el;
 }
 function init(){
   const kaart=q('#kaart-splits-niveau');
   const tot=q('#rg-splits-tot').closest('.form-rij'),los=q('#cg-splits-getallen').closest('.form-rij');
   const keuze=rij([['tot','Tot een getal'],['los','Zelf getallen kiezen']],'tot',id=>{
     kaart.dataset.splits=id;tot.classList.toggle('g-weg',id==='los');los.classList.toggle('g-weg',id==='tot');
     const val=Number(q('[name=splits-niveau]:checked').value.slice(4));
     App.selecteerSplitsNiveau('tot',val,q('[name=splits-niveau]:checked').closest('label'));
   });
   tot.before(keuze);los.classList.add('g-weg');
   tot.querySelector('label').textContent='Kies het hoogste getal';
   los.querySelector('label').textContent='Kies één of meer getallen';
   const hv=q('#hv-bereik');
   hv.closest('label').classList.add('g-weg');
   hv.closest('.config-kaart').classList.add('k-hv');
 }
 function schoon(){
   if(!huidig)return;
   if(huidig.p.id==='tab-rekenrelaties')q('#gb-relaties').open=false;
   huidig.bar.remove();
   huidig.p.classList.remove('k-extra','k-basis','k-rr','k-beeld','k-halve','k-splits');
   huidig=null;
 }
 function toon(k,g){
   schoon();
   if(!Object.hasOwn(selectie,k)||![0,1].includes(g))return;
   const p=q('#tab-'+(k==='splits'?'hoofdrekenen':k));
   const d=p.querySelector('.e-keuze');
   if(!d)return;
   const bar=document.createElement('div');bar.className='k-bar config-kaart';
   huidig={p,bar};
   p.prepend(bar);
   p.classList.add(k==='halveren'?'k-halve':k==='splits'?'k-splits':'k-rr');
   const hv=q('#hv-bereik');
   const titel=document.createElement('div');titel.className='kaart-titel';bar.append(titel);
   const vormen=document.createElement('div');
   function zet(id){
     selectie[k]=id;
     p.classList.toggle('k-extra',id==='extra');p.classList.toggle('k-basis',id==='basis');
     p.classList.toggle('k-beeld',id==='beeld');
     if(k==='rekenrelaties')q('#gb-relaties').open=id==='beeld';
     d.open=id==='extra';
     p.scrollTop=0;
   }
   function teken(){
     vormen.replaceChildren();
     if(k==='halveren'&&hv.value==='20'){
       vormen.textContent='Halveer even getallen tot 20 of verdubbel getallen tot 10.';
       zet('basis');return;
     }
     const tekst=k==='halveren'?['Basisvormen','Via splitsen']:k==='splits'?['Huisjes, benen en punten','T-schema']:['Familie, rooster en kader','Wisselen en omkeren'];
     const items=[['basis',tekst[0]],['extra',tekst[1]]];
     if(k==='rekenrelaties')items.push(['beeld','Vier bewerkingen bij een getalbeeld']);
     vormen.append(rij(items,selectie[k],zet));
     if(k==='halveren')vormen.insertAdjacentHTML('beforeend','<p>Halveer even getallen tot 100 of verdubbel getallen tot 50.</p>');
     zet(selectie[k]);
   }
   if(k==='halveren'){
     titel.textContent='Halveren en verdubbelen';
     bar.append(rij([['20','Tot 20'],['100','Tot 100']],hv.value,v=>{
       hv.value=v;hv.dispatchEvent(new Event('change',{bubbles:true}));teken();
     }));
   }else titel.textContent=k==='splits'?'Splitsen':'Rekenrelaties';
   vormen.className='k-vormen';bar.append(vormen);teken();
 }
 return {init,toon,schoon};
})();
document.addEventListener('DOMContentLoaded',KeuzeKaarten.init);
