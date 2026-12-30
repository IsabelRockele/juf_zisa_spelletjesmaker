// De bestaande chips blijven de bron voor de oefengenerator en zijn instellingen.
(()=>{
 const start=()=>{
 const $=s=>document.querySelector(s),kaart=$('#kaart-hulpmiddelen');
 if(!kaart||$('#hulpstijl'))return;
 const lijst=$('#cg-hulpmiddelen'),rij=lijst.parentElement;
 const keuze=document.createElement('div');
 keuze.className='hk-keuze';
 keuze.innerHTML='<label for="hulpstijl">Kies een hulpmiddel</label><select id="hulpstijl"></select><div class="hk-proef"><strong>Voorbeeld</strong><div id="hk-demo"></div><button type="button" class="hk-groot">Vergroot voorbeeld</button></div>';
 rij.before(keuze);
 const select=$('#hulpstijl'),demo=$('#hk-demo');
 const inputs=()=>[...kaart.querySelectorAll('.hulp-keuzerij input[type=checkbox]')];
 const label=i=>i.closest('label');
 function beschikbaar(i){
  for(let n=label(i);n&&n!==kaart;n=n.parentElement)if(n.hidden||n.style.display==='none')return false;
  return true;
 }
 function tonen(){
  if(!kaart.offsetWidth)return;
  const n=Number($('[name=niveau]:checked')?.value);
  const aftrekken=!!$('.tab-aftrekken.active');
  const aantal=$('[name=schrijflijnen-aantal]:checked')?.value||'2';
  const lijnNaam=aftrekken&&n===20?'3 schrijflijnen voor tussenstappen':'Invulvak + '+aantal+' schrijflijnen';
  const direct=n<=10||n===20&&$('[name=brug-hoofd]:checked')?.value==='zonder';
  const types=[...document.querySelectorAll('#cg-types input:checked')].map(i=>i.value);
  const stappen=direct&&n===20&&!!$('.tab-aftrekken.active')&&types.some(t=>['TE-TE','T-TE','Gemengd'].includes(t));
  const titel=kaart.querySelector(':scope > .kaart-titel');
  if(titel) titel.hidden=direct;
  kaart.classList.toggle('hk-direct',direct);
  keuze.querySelector('label').textContent=direct?'Waar schrijven de kinderen het antwoord?':'Kies een hulpmiddel';
  const passend=i=>!direct||i.value==='invullijn'||(stappen&&i.value==='schrijflijnen');
  for(const i of inputs())if(i.checked&&(!passend(i)||direct&&keuze.dataset.brug==='met'&&i.value!=='invullijn'))label(i).click();
  const alle=inputs().filter(i=>beschikbaar(i)&&passend(i));
  keuze.dataset.brug=direct?'zonder':'met';
  const items=[['','Invulhokje']];
  const uitleg=$('#tussenstappen-tot20-uitleg');
  if(uitleg&&direct)uitleg.textContent='Schrijf eerst de aftrekking met 10 en trek daarna de eenheden af. Bij eenvoudige sommen volstaat de uitkomst.';
  if(uitleg&&!direct)uitleg.textContent='Gebruik de lijnen om de tussenstappen op te schrijven.';
  for(const i of [...alle].sort((a,b)=>Number(b.value==="invullijn")-Number(a.value==="invullijn"))){
   const naam=label(i).querySelector('span:last-child')?.textContent.trim().replace(/\s*\(\d+ per rij\)$/i,'')||i.value;
   items.push([i.value,i.value==='invullijn'?'Invullijn':i.value==='schrijflijnen'?lijnNaam:i.value==='brug-lijnen'?'3 schrijflijnen met = onder elkaar':direct?(i.value==='invullijn'?'Op een lijn':'Met schrijflijnen voor tussenstappen'):naam]);
   if(i.value==='schrijflijnen'&&alle.some(n=>n.value==='splitsbeen'))items.push(['splitsbeen+schrijflijnen','Splitsbeen en schrijflijnen']);
  }
  const key=JSON.stringify(items);
  if(select.dataset.items!==key){select.replaceChildren(...items.map(([v,t])=>new Option(t,v)));select.dataset.items=key}
  const actieve=alle.filter(n=>n.checked),waarde=actieve.map(n=>n.value).join('+');
  select.value=items.some(m=>m[0]===waarde)?waarde:actieve[0]?.value||'';
  const positie=$('#rij-splitspositie');
  if(positie){
   positie.style.display=aftrekken&&select.value.split('+').includes('splitsbeen')?'block':'none';
   if(positie.parentElement!==keuze)keuze.insertBefore(positie,keuze.querySelector('.hk-proef'));
  }
  const tien=$('#tot20-hulp-keuze');
  if(tien)tien.classList.toggle('hk-extra',!!actieve[0]?.closest('#tot20-hulp-keuze'));
  demo.replaceChildren();
  const input=actieve[0];
  if(input){
   const host=input.closest('.hulp-keuzerij').querySelector('.hulp-voorbeeld-inhoud');
   if(['splitsbeen','schrijflijnen','splitsbeen+schrijflijnen'].includes(select.value)&&!direct){
    const details=document.createElement('div');details.dataset.hulp=select.value;details.open=true;
    details.innerHTML='<div class="hulp-voorbeeld-inhoud"></div>';demo.append(details);
    Tot20Hulp.voorbeeld(details);
   }else if(host)demo.append(host.cloneNode(true));
  }
  if(direct){
   const min=!!$('.tab-aftrekken.active');
   const som=({ 'E-E':'7 − 2','TE-E':'16 − 3','T-E':'10 − 4','TE-T':'18 − 10','T-TE':'20 − 14','TE-TE':'17 − 13','TE+E':'14 + 3','T+E':'10 + 3','E+E':'7 + 2' })[types[0]]||(min?'7 − 2':'7 + 2');
   if(select.value==='schrijflijnen'){
    const twintig=types.includes('T-TE')&&!types.includes('TE-TE');
    demo.innerHTML='<div class="hk-stap">'+(twintig?'20 − 14 = <b>(20 − 10) − 4<br>= 10 − 4<br>= 6</b>':'17 − 13 = <b>(17 − 10) − 3<br>= 7 − 3<br>= 4</b>')+'</div>';
   }else demo.innerHTML='<div class="hk-som">'+(n<10?(min?'4 − 1':'2 + 3'):som)+' = <span class="'+(select.value==='invullijn'?'hk-lijn':'')+'"></span></div>';
  }
  if(!demo.children.length){
   const niveau=Number($('[name=niveau]:checked')?.value),brug=$('[name=brug-hoofd]:checked')?.value!=='zonder';
   const aftrek=document.querySelector('.tab-aftrekken.active,.tab-aftrekken.actief')||document.getElementById('tab-aftrekken')?.offsetWidth;
   demo.innerHTML='<div class="hk-som">'+(niveau<=10?(aftrek?'4 − 1':'2 + 3'):niveau===20?(aftrek?(brug?'16 − 7':'16 − 4'):(brug?'8 + 7':'13 + 4')):(aftrek?(brug?'63 − 29':'57 − 23'):(brug?'37 + 29':'23 + 14')))+' = <span></span></div>';
  }
  pas(demo);
 }
 function pas(root){
  for(const el of root.querySelectorAll('.hulp-echt-voorbeeld')){
   const w=parseFloat(el.style.width)||360;
   el.style.width=w+'px';el.style.zoom=Math.min(1,Math.max(1,root.clientWidth-16)/w);
   Preview.positioneerBlok(el)
  }
 }
 select.onchange=()=>{
   const v=select.value;
   const lijst=inputs();
   for(const i of lijst)if(i.checked)label(i).click();
   for(const k of v.split('+')){
    const i=lijst.find(n=>n.value===k);
    if(i&&!i.checked)label(i).click();
   }
   requestAnimationFrame(tonen);
 };
 function groot(host){
  const dlg=document.createElement('dialog');dlg.className='hk-dialoog';
  dlg.innerHTML='<form method="dialog"><strong>Voorbeeld</strong><button>Sluiten</button></form>';
  const content=host.cloneNode(true);content.removeAttribute('id');dlg.append(content);
  document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.showModal();pas(content)
 }
 keuze.querySelector('button').onclick=()=>groot(demo);
 let raf;
 function sync(){
  cancelAnimationFrame(raf);
  raf=requestAnimationFrame(()=>{
    tonen();
    const gem=$('#kaart-gem-hulpmiddelen');
    if(gem&&$('#tab-gemengd')?.offsetWidth)GemengdHulp.filterTwintig();
    for(const o of document.querySelectorAll('#gem-hulp-extra option')) {
      const t=o.textContent.replace(/\s*\(\d+ per rij\)$/i,'');
      if(t!==o.textContent)o.textContent=t;
    }
    const gemPos=$('#rij-gem-splitspositie'),minGem=$('#gem-hulp-aftrekken');
    if(gemPos&&minGem&&gemPos.parentElement!==minGem)minGem.querySelector('details').before(gemPos);
    for(const d of document.querySelectorAll('.gem-hulp-detail')){
      d.open=true;
      if(d.nextElementSibling?.classList.contains('hk-groot'))continue;
      const b=document.createElement('button');b.type='button';b.textContent='Vergroot voorbeeld';b.className='hk-groot';
      b.onclick=()=>groot(d.querySelector('.hulp-voorbeeld-inhoud'));d.after(b);
    }
  })
 }
 document.addEventListener('change',sync);document.addEventListener('click',sync);
 new ResizeObserver(sync).observe(kaart);
 new MutationObserver(sync).observe(lijst,{childList:true,subtree:true});
 sync()
 };
 if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',start);else start();
})();
