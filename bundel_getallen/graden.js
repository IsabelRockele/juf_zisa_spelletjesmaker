document.addEventListener('DOMContentLoaded',()=>{
 const $=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
 const namen=['Alle graden','1ste graad','2de graad','3de graad'],jaren=['Leerjaar 1 tot 6','Leerjaar 1 en 2','Leerjaar 3 en 4','Leerjaar 5 en 6'];
 const menu=document.createElement('div');menu.id='g-keuze';
 menu.innerHTML='<div class="g-rij" role="group" aria-label="Kies een graad">'+[1,2,3,0].map(g=>'<button type="button" data-g="'+g+'"><span>'+namen[g]+'</span><small>'+jaren[g]+'</small></button>').join('')+'</div><p><span>Weergave</span><span class="g-stand" role="group" aria-label="Weergave van de onderwerpen"><button type="button" data-stand="rij">Scrollen</button><button type="button" data-stand="rooster">Alle knoppen</button></span></p>';
 const nav=document.createElement('div');nav.id='onderwerpen';
 nav.innerHTML='<div id="vakken" role="group" aria-label="Onderwerpen"></div><div id="pijlen"><button aria-label="Vorige onderwerpen">←</button>Scroll opzij voor meer keuzes<button aria-label="Volgende onderwerpen">→</button></div>';
 $('#sidebarTabs').before(menu,nav);
 const terug=document.createElement('button');terug.id='j-terug';terug.type='button';terug.textContent='↑ Kies een ander onderwerp of een andere graad';
 nav.after(terug);terug.onclick=()=>$('.sidebar').scrollTo({top:0,behavior:'smooth'});
 const rij=$('#vakken'), boven=$('#boven'),side=$('.sidebar'),pijlen=all('#pijlen button');
 const lower=all('#sidebarTabs .sidebar-tab'),upper=all('#bovenTabs .sidebar-tab');
 let graad=1,actief,stand=localStorage.getItem('gi-weergave')==='rooster'?'rooster':'rij';
 const key=t=>t.getAttribute('onclick')?.split("'")[1]||t.className.match(/\btab-([\w-]+)/)?.[1];
 const label=t=>t.textContent.trim().replace(/^[^\p{L}\d]+/u,'');
 function zet(id,v){
  const el=document.getElementById(id);if(!el||el.value===String(v))return;
  el.value=v;el.dispatchEvent(new Event('change',{bubbles:true}));
 }
 const waarden={verdelenLeerjaar:[2,3],rekentaalLeerjaar:[1,3],rekentaalMax:[20,1000],mixedMax:[100,1000],mabMax:[99,999],pvRange:[100,1000],fillNextRange:[100,1000],gb1000Max:[100,999],jumpStart:[31,310],seqStart:[22,322],seqEnd:[40,340],start:[0,200],end:[100,300],unit:[1,1]};
 const bewaard={};
 function bereik(g){
  bewaard[graad]=Object.fromEntries(Object.keys(waarden).map(id=>[id,$('#'+id).value]));
  const groot=g===2;
  for(const [id,paar] of Object.entries(waarden))zet(id,bewaard[g]?.[id]??paar[+groot]);
  all('input[name=preset]').forEach(i=>{
   i.closest('label').hidden=g===1&&['200-300','0-1000'].includes(i.value);
   i.checked=i.value===$('#start').value+'-'+$('#end').value;
   i.closest('label').classList.toggle('geselecteerd',i.checked);
  });
  $('#tip-bereik-1000').style.display='none';
  all('#rekentaalLeerjaar option[value="3"],#rekentaalMax option[value="1000"],#pvRange option[value="1000"],#fillNextRange option[value="1000"],#gb1000Max option[value="999"]').forEach(o=>o.hidden=g===1);
 }
 function positie(){
  pijlen[0].disabled=rij.scrollLeft<2;pijlen[1].disabled=rij.scrollLeft+rij.clientWidth>=rij.scrollWidth-2;
  $('#pijlen').hidden=stand==='rooster'||rij.scrollWidth<=rij.clientWidth+1;
 }
 function kies(t,knop){
  actief=t;
  const hoog=upper.includes(t);
  side.classList.toggle('hoger',hoog);boven.hidden=!hoog;
  if(hoog){
   const niveau=graad===0?'custom':graad===2?'grade4':t.dataset.levels.includes('grade5')?'grade5':t.dataset.levels.includes('grade6')?'grade6':'grade4';
   if(graad!==0)zet('gi4Level',niveau);
  }
  side.classList.toggle('jong-actief',!!t.dataset.jong);
  t.click();
  if(stand==='rooster'&&matchMedia('(max-height:820px)').matches&&knop.matches(':focus')){
   const paneel=all('.sidebar-content').find(p=>p.getClientRects().length);
   if(paneel)side.scrollTop+=terug.getBoundingClientRect().top-side.getBoundingClientRect().top;
  }
  all('#vakken button').forEach(b=>b.setAttribute('aria-pressed',b===knop));
  if(stand==='rij'){
   const r=rij.getBoundingClientRect(),k=knop.getBoundingClientRect();
   rij.scrollLeft+=k.left<r.left?k.left-r.left-8:k.right>r.right?k.right-r.right+8:0;
  }
  positie();
 }
 function toon(g){
  if(g!==graad||!actief){bereik(g);zet('gi4Range','auto')}
  graad=g;side.dataset.graad=g;
  $('#gi4ShowAllLevels').checked=!g;
  if(!g)zet('gi4Level','custom');
  $('#gi4Level').dispatchEvent(new Event('change'));
  all('#g-keuze [data-g]').forEach(b=>b.setAttribute('aria-pressed',+b.dataset.g===g));
  document.getElementById("verdelenLeerjaar").closest('.config-kaart').hidden=!!g;
  document.getElementById("gi4Level").closest('label').hidden=!!g;
  const laag=lower.filter(t=>{
   if(!g)return true;
   if(t.dataset.denk)return +t.dataset.denk===g;
   if(g===3)return !!t.dataset.derde;
   if(t.dataset.derde)return false;
   if(g===1)return !t.dataset.tweede;
   if(t.dataset.jong)return t.dataset.tweede||t.dataset.jong==='Verzamelingen';
   return true;
  });
  const hoog=g===1?[]:upper.filter(t=>!g||t.dataset.levels.includes('grade'+(g===2?4:5))||g===3&&(t.dataset.levels.includes('grade6')||key(t)==='negatief'));
  const lijst=g===3?hoog.slice(0,3).concat(laag.slice(0,2),hoog.slice(3),laag.slice(2)):laag.concat(hoog);rij.replaceChildren();rij.scrollLeft=0;
  // Houd de opgeslagen tabposities in gemengde bundels intact.
  lijst.sort((a,b)=>Number(!!a.dataset.denk)-Number(!!b.dataset.denk));
  const start=lijst.includes(actief)?actief:lijst[0];
  lijst.forEach(t=>{
   const b=document.createElement('button');b.type='button';b.textContent=label(t);
   b.addEventListener('click',()=>b.focus({preventScroll:true}));
   let sub='';
   if(g===2&&['rangorde','evenoneven','pictogrammen','puzzel','honderdveld'].includes(key(t)))sub='tot 100';
   if(hoog.includes(t)&&key(t)==='breuken')sub='4de leerjaar';
   if(key(t)==='breuken5')sub='5de en 6de';
   if(key(t)==='sprongen'&&hoog.length)sub=hoog.includes(t)?'tot 10 000':'tot 1 000';
   if(sub){const s=document.createElement('small');s.textContent=sub;b.append(s)}
   if(g&&t.dataset.denk)b.style.order='-1';if(t===lijst[0])b.style.order='-2';b.onclick=()=>kies(t,b);rij.append(b);
  });
  kies(start,rij.children[lijst.indexOf(start)]);
 }
 function stijl(s){
  stand=s;nav.classList.toggle('rooster',s==='rooster');
  all('[data-stand]').forEach(b=>b.setAttribute('aria-pressed',b.dataset.stand===s));
  positie();
 }
 all('#g-keuze [data-g]').forEach(b=>b.onclick=()=>toon(+b.dataset.g));
 all('#g-keuze [data-stand]').forEach(b=>b.onclick=()=>{localStorage.setItem('gi-weergave',b.dataset.stand);stijl(b.dataset.stand);rij.querySelector('[aria-pressed=true]')?.click()});
 pijlen.forEach((b,i)=>b.onclick=()=>rij.scrollBy({left:(i?1:-1)*rij.clientWidth*.75,behavior:'smooth'}));
 rij.addEventListener('scroll',positie);new ResizeObserver(positie).observe(rij);
 all('input[name=preset]').forEach(i=>i.addEventListener('change',()=>{
  if(i.checked)zet('majorStep',i.value==='0-5'?1:i.value==='0-10'?5:10);
 }));
 stijl(stand);
 const proefDerde=new URLSearchParams(location.search).get('graad')==='3';
 toon(proefDerde?3:1);
 if(proefDerde)all('#vakken button').find(b=>b.textContent==='Tot 10 miljard')?.click();
});
