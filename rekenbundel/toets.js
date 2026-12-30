window.RBToets=(()=>{
 const $=s=>document.querySelector(s),fmt=n=>String(n).replace('.',','),blokken=()=>window.rbBlokken?.()||[];
 let toets=false;
 const instellingen=new Map();
 function bereken(b){
  const c=b.config||{},os=b.vraagstuk?[b]:b.oefeningen||[],soort=b.bewerking||'';
  const vb=['derde','herken-brug','halveren-verdubbelen'].includes(soort)||c.getalbeelden||c.rekenverhalen?c.voorbeeld:soort.startsWith('tafels')?c.eersteVoorbeeld:b.voorbeeldKeuze??(b.metVoorbeeld||b.tot100Voorbeeld||c.voorbeeld);
  let voorbeelden=new Set(vb?[0]:[]);
  for(const [i,o] of os.entries()){
   if(o.hulpConfig?.metVoorbeeld)voorbeelden.add(i)
  }
  const n=Math.max(0,os.length-voorbeelden.size);
  const extra=k=>k.hulpmiddelen?.some(h=>!['per-bewerking','invullijn','vakje'].includes(h))||k.tot100Hulp&&!['invullijn','vakje'].includes(k.tot100Hulp);
  const tussen=os.length&&os.every(o=>!directAntwoord(o)&&extra(o.hulpConfig||b));
  const labels=soort==='vraagstukken'?['Bewerking','Antwoordzin','Schema']:soort==='herken-brug'?['Brug herkennen','Uitkomst']:soort==='cijferen'?['Cijferwerk','Uitkomst','Schatting','Controle']:['Uitkomst','Tussenstappen','Schema','Controle'];
  const def={unit:1,keuzes:labels.slice(0,tussen||['cijferen','herken-brug','vraagstukken'].includes(soort)?2:1)};
  const cfg=instellingen.get(b.id)||def;
  const per=cfg.eigen??cfg.keuzes.length*cfg.unit;
  return {...cfg,labels,n,per,som:n*per,vb:os.length-n};
 }
 const totaal=()=>fmt(blokken().reduce((s,b)=>s+bereken(b).som,0));
 function wijzig(b){
  const x=bereken(b),d=document.createElement('dialog');d.className='rb-keuze';
  d.innerHTML='<form><h3>Punten per oefening</h3><p>Vink aan wat je apart telt. Elk onderdeel telt voor '+fmt(x.unit)+' punt.</p><fieldset></fieldset><p><label>Of kies zelf het totaal per oefening <input type="number" step="0.5" min="0" max="100" placeholder="Auto"></label></p><output></output><footer><button type="button">Herstel</button> <button type="button">Annuleer</button><button type="submit">Bewaar</button></footer></form>';
  const f=d.firstChild,veld=f.querySelector('fieldset'),vrij=f.querySelector('input');
  vrij.value=x.eigen??'';
  for(const naam of x.labels){
   const l=document.createElement('label'),i=document.createElement('input');i.type='checkbox';i.value=naam;i.checked=x.keuzes.includes(naam);i.onchange=()=>{vrij.value='';update()};l.append(i,naam);veld.append(l)
  }
  const lees=()=>({unit:x.unit,keuzes:[...veld.querySelectorAll(':checked')].map(i=>i.value),eigen:vrij.value===''?null:Number(vrij.value)});
  function update(){const k=lees();f.querySelector('output').textContent=x.n+' × '+fmt(k.eigen??k.unit*k.keuzes.length)+' = '+fmt(x.n*(k.eigen??k.unit*k.keuzes.length))+' punten'}
  f.oninput=update;update();
  f.querySelectorAll('button')[0].onclick=()=>{instellingen.delete(b.id);d.close();toon()};
  f.querySelectorAll('button')[1].onclick=()=>d.close();
  f.onsubmit=e=>{e.preventDefault();instellingen.set(b.id,lees());d.close();toon()};
  document.body.append(d);d.onclose=()=>d.remove();d.showModal()
 }
 function toon(){
  document.querySelectorAll('.rb-regel,.rb-punten').forEach(e=>e.remove());
  if(!toets)return;
  const eerste=$('#preview-inhoud .preview-blok');if(!eerste)return;
  const kop=document.createElement('div');kop.className='rb-punten';kop.innerHTML='<div><span>Score</span><i></i><strong>/ '+totaal()+'</strong></div>';eerste.before(kop);
  blokken().forEach((b,i)=>{
   const el=$('.preview-blok[data-id="'+b.id+'"]');if(!el)return;
   const x=bereken(b),bar=document.createElement('div');bar.className='rb-regel';
   bar.innerHTML='<b>Opdracht '+(i+1)+' · / '+fmt(x.som)+'</b><span>'+x.n+' × '+fmt(x.per)+(x.vb?' · voorbeeld telt niet mee':'')+'</span><label>Per onderdeel <select><option value="1">1 punt</option><option value="0.5">0,5 punt</option></select></label><button>Punten aanpassen</button>';
   const s=bar.querySelector('select');s.value=x.unit;s.onchange=()=>{instellingen.set(b.id,{unit:+s.value,keuzes:x.keuzes});toon()};
   bar.querySelector('button').onclick=()=>wijzig(b);
   const zin=el.querySelector('.opdrachtzin-wrapper');if(zin)zin.after(bar);else el.prepend(bar)
  })
 }
 function correctieblad(){
  if(location.pathname.includes('/ontdek/'))return;
  const doc=new window.jspdf.jsPDF();let y=0;
  function kop(){doc.setTextColor(24,56,84);doc.setFont('helvetica','bold');doc.setFontSize(15);doc.text('Correctieblad · Bewerkingen',16,20);doc.text('Totaal   / '+totaal(),194,20,{align:'right'});y=33}
  kop();
  blokken().forEach((b,i)=>{
   const x=bereken(b);doc.setFontSize(11);
   const a=doc.splitTextToSize((i+1)+'. '+(b.opdrachtzin||b.bewerking).replace(/−/g,'-'),154);
   const regels=doc.splitTextToSize((x.eigen!=null?'Eigen puntentelling':x.keuzes.length?x.keuzes.join(' + ')+' ('+fmt(x.unit)+' p. per onderdeel)':'Geen punten')+'   |   '+x.n+' x '+fmt(x.per)+' p.'+(x.vb?'   |   Voorbeelden tellen niet mee.':''),176);
   if(y+(a.length+regels.length)*6+10>280){doc.addPage();kop();doc.setFontSize(11)}
   doc.setFont('helvetica','bold');doc.text(a,16,y);doc.text('/ '+fmt(x.som),194,y,{align:'right'});y+=a.length*6+1;
   doc.setFont('helvetica','normal');doc.text(regels,16,y);y+=regels.length*6+6
  });return doc.output('blob')
 }
 if(!location.pathname.includes('/ontdek/'))window.zisaBladPdf=(answers,v)=>PdfEngine.genereer(answers?CijferNotatie.met(blokken(),v):blokken(),$('#bundel-titel').value.trim()||'Rekenbundel',answers,null,true);
 document.addEventListener('DOMContentLoaded',()=>{
  if(new URLSearchParams(location.search).get('blad')==='cijferen')return; const menu=document.createElement('div');menu.className='rb-modus';menu.innerHTML='<button aria-pressed="true">Werkbundel</button><button aria-pressed="false">Toets</button>';
  $('.sidebar').prepend(menu);
  [...menu.children].forEach((btn,i)=>btn.onclick=()=>{
   toets=!!i;for(const b of menu.children)b.setAttribute('aria-pressed',String(b===btn));
   const t=$('#bundel-titel');if(['','Rekenbundel','Toets bewerkingen'].includes(t.value.trim())){t.value=toets?'Toets bewerkingen':'Rekenbundel';t.dispatchEvent(new Event('input',{bubbles:true}))}
   toon()
  })
 });
 return {actief:()=>toets,toon,totaal,correctieblad,voorPdf:bs=>bs.map((b,i)=>({...b,rbScore:(i+1)+'.   ____ / '+fmt(bereken(b).som),opdrachtzin:(i+1)+'.   ____ / '+fmt(bereken(b).som)+'     '+(b.opdrachtzin||b.bewerking)}))}
})();

document.querySelector('.preview-toolbar')?.insertAdjacentHTML('beforeend','<label style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap;font-size:14px;font-weight:700;cursor:pointer" title="Toon de buitenrand van de oefeningen"><input type="checkbox" id="somkaders" checked style="width:16px;height:16px;margin:0;accent-color:#14766a"> Kader per oefening</label>');
document.getElementById('somkaders')?.addEventListener('change',e=>document.body.classList.toggle('zonder-somkaders',!e.target.checked));
