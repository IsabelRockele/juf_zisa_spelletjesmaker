// Eén inwisseling per rang, gerekend van rechts naar links.
const CijferNotatie=(()=>{
 const labels=['Oplossingen gewoon','Oplossingen volgens ijsbergrekenen'];
 function rangen(a,b,keuze='gewoon'){
  const uit=[];
  let af=0;
  if(!Number.isSafeInteger(a)||!Number.isSafeInteger(b)||a<b||b<0)return uit;
  while(a||b){
   const x=a%10,y=b%10,leen=+(x-af<y);
   const nieuw=x-af+10*leen;
   const apart=keuze==='ijsberg'&&leen&&x>=af;
   const boven=apart?'10':af||leen?String(nieuw):'';
   const onder=apart&&af?String(x-1):'';
   uit.push({boven,onder,streep:!!af||!!leen&&!apart});
   af=leen;a=Math.floor(a/10);b=Math.floor(b/10);
  }
  return uit
 }
 function kies(){
  return document.querySelector('#ck-notatie')?.value||'gewoon'
 }
 function voorbeeld(keuze){
  const rr=rangen(42,16,keuze);
  return '<span style="display:inline-grid;grid-template-columns:16px 31px 31px;text-align:center;line-height:24px;font:bold 16px/24px Arial;color:#183852">'+
   [0,1,2,3].map((r)=>'<span>'+(r===2?'−':'')+'</span>'+[1,0].map(i=>{
    const v=[rr[i].boven,'42'[1-i],'16'[1-i],'26'[1-i]][r];
    return '<span style="border:1px solid #b2c8da;'+(r===3?'border-top:2px solid #193954;':'')+(r===1&&rr[i].streep?'text-decoration:line-through;':'')+(r===0||r===3?'color:#0066b2;':'')+'">'+v+'</span>'
   }).join('')).join('')+'</span>'
 }
 function knoppen(el,value,actie){
  el.innerHTML='';
  el.style.cssText='display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;margin:10px 0';
  for(const [i,v] of ['gewoon','ijsberg'].entries()){
   const b=document.createElement('button');b.type='button';b.dataset.notatie=v;
   b.style.cssText='display:flex;flex-direction:column;justify-content:space-between;align-items:center;gap:8px;white-space:normal;min-width:0;padding:9px 3px;border-radius:12px;cursor:pointer;font:600 13px/1.3 Segoe UI,sans-serif;color:#193954';
   b.innerHTML='<span>'+labels[i]+'</span>'+voorbeeld(v);
   b.onclick=()=>actie(v);el.append(b)
  }
  markeer(el,value)
 }
 function markeer(el,v){
  for(const b of el.children){
   const aan=b.dataset.notatie===v;
   b.setAttribute('aria-pressed',String(aan));b.style.border='2px solid '+(aan?'#126b59':'#d7e3ed');b.style.background=aan?'#e4f6ef':'#fff'
  }
 }
 function paneel(id="ck"){
  const kaart=document.createElement('div');kaart.className='config-kaart';kaart.id=id+'-sleutel';
  kaart.innerHTML='<div class="kaart-titel">Hoe toon je de oplossingen?</div><input type="hidden" id="ck-notatie" value="gewoon"><div></div><small>Voor aftrekkingen met inwisselen, ook bij de controle.</small>';
  const input=kaart.querySelector('input'),grid=kaart.lastElementChild.previousElementSibling;input.id=id+'-notatie';
  knoppen(grid,input.value,v=>{input.value=v;input.dispatchEvent(new Event('change',{bubbles:true}))});
  input.onchange=()=>{markeer(grid,input.value);
   if(id==='ck'){
    CijferKeuze.update();
    document.querySelector('#tab-cijferen [data-t=k]')?.dispatchEvent(new Event('change',{bubbles:true}));
   }};
  return kaart
 }
 function relevant(b){
  const c=b?.config;
  if(!c)return false;
  if(c.type==='cijfer'||c.cijferMin)return true;
  if(b.bewerking!=='cijferen'||(c.bewerking==='komma'?c.kommaBrug:c.brug)==='zonder')return false;
  return b.oefeningen.some(o=>/[-−]/.test(o.operator)&&rangen(+o.g1,+o.g2).some(x=>x.boven))
 }
 async function vraag(blokken,afdruk=false){
  const lijst=blokken.filter(relevant);
  if(!lijst.length)return 'behoud';
  const d=document.createElement('dialog');
  d.style.cssText='width:min(420px,94vw);margin:auto;padding:20px;background:white;color:#193954;border:none;border-radius:18px;box-shadow:0 6px 40px #17314b44;font:15px/1.5 Segoe UI,sans-serif';
  d.innerHTML='<h2 style="margin:0 0 6px;font-size:19px">Welke oplossingssleutel wil je?</h2><p>Voor alle aftrekkingen met inwisselen.</p><div></div><form method="dialog" style="display:flex;justify-content:space-between;gap:10px;flex-wrap:wrap"></form>';
  const form=d.querySelector('form');
  const keuzes=new Set(lijst.map(b=>b.config.notatie||'gewoon'));
  const btn=(naam,waarde)=>{
   const b=document.createElement('button');b.value=waarde;b.textContent=naam;b.style.cssText='border:0;border-radius:10px;font-weight:bold;padding:10px;cursor:pointer;background:'+(waarde?'#ffe19b':'#eef3f8');form.append(b)
  };
  if(afdruk)btn('Alleen werkblad afdrukken','blad');
  if(keuzes.size>1)btn('Keuze per blok behouden','blok');
  btn('Annuleren','');
  knoppen(d.querySelector('div'),keuzes.size===1?[...keuzes][0]:'',v=>d.close(v));
  document.body.append(d);
  return new Promise(resolve=>{d.onclose=()=>{d.remove();resolve(d.returnValue)};d.showModal()})
 }
 function met(blokken,v){
  return !v||v==='behoud'||v==='blok'?blokken:blokken.map(b=>relevant(b)?{...b,config:{...b.config,notatie:v}}:b)
 }
 function schema(html,b,o){
  if(!/[-−]/.test(o.operator))return html;
  const t=document.createElement('template');t.innerHTML=html;
  const notes=[...t.content.querySelectorAll('.cij-onthoud,.komma-onthoud:not(.komma-kolom)')].reverse();
  const rr=rangen(o.g1,o.g2,b.config.notatie);
  notes.forEach((el,i)=>{
   const r=rr[i]||{};
   el.textContent='';delete el.dataset.gestapeld;delete el.dataset.antwoord;
   if(r.boven)el.dataset.antwoord=r.boven;
   if(r.onder){
    el.dataset.gestapeld=r.onder;
    el.innerHTML='<span class="cij-onth-boven">'+r.boven+'</span><span class="cij-onth-onder">'+r.onder+'</span>';
   }
  });
  [...t.content.querySelectorAll('tr:has(.cij-getal)')].slice(0,2).forEach((row,k)=>{
   const str=String(k?o.g2:o.g1).padStart(o.isKomma?2:1,'0');
   [...row.querySelectorAll('.cij-getal')].reverse().forEach((el,i)=>{
    const digit=str.at(-1-i)||'',strike=!k&&notes.length&&rr[i]?.streep;
    delete el.dataset.antwoord;
    el.textContent=b.config.invulling==='leeg'?'':digit;
    if(strike||!el.textContent&&digit)el.dataset.antwoord=digit;
    if(!strike)el.dataset.geenStreep='1';
    if(!el.textContent)el.dataset.leeg='1';
   })
  });
  return t.innerHTML
 }
 return {schema,rangen,kies,paneel,relevant,vraag,met};
})();