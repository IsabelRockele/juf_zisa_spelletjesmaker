let grootBlad=false, oudeZoom=null;
document.addEventListener('bladstand',({detail})=>{
 if(detail){oudeZoom=zoom;zoom=null}else zoom=oudeZoom;
 grootBlad=detail;fit();
});
// Losse acties blijven bij de oefening, ook in een afgeschermde preview.
function mixVernieuw(wis,actie,afstand=27){
  if(answers)return;
  const knop=wis.cloneNode(false);
  knop.type='button';
  knop.textContent='↻';
  knop.title=wis.title.replace(/^Verwijder/,'Vernieuw');
  knop.setAttribute('aria-label',knop.title);
  knop.style.right=afstand+'px';
  knop.style.color='#075e58';
  knop.style.background='#e6f5f2';
  knop.onclick=e=>{e.stopPropagation();actie()};
  wis.after(knop);
}
const $=id=>document.getElementById(id);
function toolsOverzicht(){
  const url=new URL(location.href),args=url.searchParams;
  const versie=url.pathname.match(/\/(pro|ontdek)\/rekenmix\//)?.[1]||'gratis';
  const base=new URL(/\/(pro|ontdek)\/rekenmix\//.test(url.pathname)?'../../':'../',url);
  const target=new URL(versie==='pro'?'pro/app.html':versie==='ontdek'?'ontdek/app.html':'index.html',base);
  const reken=args.get('categorie')!=='overzicht';
  if(reken)target.hash='reken';
  $('naarTools').href=target.href;
  $('naarTools').textContent=reken?'Rekenoefeningen':'Alle tools';
  $('naarTools').title='Terug naar '+$('naarTools').textContent+' · '+versie;
}
toolsOverzicht();
const paths={
  undo:'M9 5 3 11l6 6 M3 11h11a6 6 0 0 1 6 6',
  redo:'M15 5l6 6-6 6 M21 11H10a6 6 0 0 0-6 6',
  edit:'M4 16 16 4q2-2 4 0t0 4L8 20l-5 1z M14 6l4 4',
  print:'M6 9V3h12v6M6 17H2V9h20v8h-4M6 14h12v7H6z M18 12h1',
  plus:'M4 12h16M12 4v16',paper:'M5 2h10l4 4v16H5z M9 11h6M9 15h6',
  check:'M3 12l6 6L21 5',refresh:'M20 10a8 8 0 1 0-1 7M20 4v6h-6',
  up:'M5 12l7-7 7 7M12 5v15',down:'M5 12l7 7 7-7M12 19V4',
  copy:'M8 8h13v13H8zM4 16H3V3h13v1',
  trash:'M3 6h18M9 6V3h6v3M5 6l1 15h12l1-15M10 10v7m4-7v7',
  back:'M11 5l-7 7 7 7M4 12h16'
};
function icon(k){return `<svg class="icon" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="${paths[k]}"/></svg>`}
document.querySelectorAll('[data-icon]').forEach(el=>{
  el.innerHTML=icon(el.dataset.icon)+el.innerHTML;
  if(el.title)el.setAttribute('aria-label',el.title);
});
function block(type,grade,seed=Math.floor(Math.random()*500)){
  return {type,grade,seed,mode:0,count:topics[type][4],task:topics[type][2]};
}
async function example(){return {titelPlaats:state.titelPlaats,title:!state.blocks.length && state.title !== 'Mijn rekenblad' ? state.title : 'Mijn herhalingsblad',space:'Normaal',blocks:[...structuredClone(startblokken),await Klok.example(),Puzzels.example()]}}
let state={title:'Mijn rekenblad',space:'Normaal',titelPlaats:'all',blocks:[]},answers=false,zoom=null,selected=-1;
const past=[],future=[];
function library(){
  Getalinzicht.close();Bundel.close();Geld.close();Klok.close();Kalender.close();Vraagstukken.close();Meetkunde.close();
  selected=-1;
  $('settings').hidden=true;
  $('library').hidden=false;
  document.querySelector('.intro').hidden=false;
  document.querySelectorAll('.selected').forEach(el=>el.classList.remove('selected'));
  fit();
}
const startPrenten=['03-Bundel-getalinzicht','01-Bundel-bewerkingen','02-Tempotoetsen','04-Werkblad-cijferen','05-Geld-oefenen','7-Tijd-en-klok/02-Bundel-kloklezen','7-Tijd-en-klok/03-Bundel-kalenders',null,'06-Bundel-meetkunde',null,'10-Rekenpiramide','17-Verliefde-harten','14-Rekenspellen','07-Reken-en-kleur'];
$('tiles').innerHTML=topics.map(([name,img])=>`<button><img alt=""><span>${name}</span></button>`).join('');
document.querySelectorAll('#tiles img').forEach((img,i)=>{
  const key=startPrenten[i];
  if(!key){if(i===9)img.outerHTML='<svg viewBox="0 0 100 100" aria-hidden="true"><rect x="19" y="8" width="62" height="84" rx="8" fill="#fff7dd" stroke="#b87d3d" stroke-width="4"/><text x="50" y="66" text-anchor="middle" font-size="55" font-weight="900" fill="#18756f">?</text></svg>';return}
  const remote=new Image();
  remote.onload=()=>img.src=remote.src;
  remote.src='https://zisa-startprenten.pages.dev/tools/'+(key.includes('/')?'':'1-Rekenoefeningen/')+key+'.webp';
});
$('tiles').children[7].querySelector('img').outerHTML=Meten.icon();
document.querySelectorAll('#tiles button').forEach((el,i)=>el.onclick=()=>configure(block(i)));
function configure(b,index=-1,quick=false,refresh=false){
  if(refresh&&[12,13].includes(b.type)&&selected<0)return Werkvormen.open(b,index,true);
  library();
  selected=index;
  if(index>=0)document.querySelectorAll('[data-block="'+index+'"]').forEach(el=>el.classList.add('selected'));
  if(b.type===0)return Getalinzicht.open(b,index,refresh);
  if(b.type===9)return Vraagstukken.open(b,index,refresh);
  if(b.type===6)return Kalender.open(b,index,refresh);
  if(b.type===7)return Meten.open(b,index,refresh);
  if(b.type===8)return Meetkunde.open(b,index,refresh);
  if([11,12,13].includes(b.type))return Werkvormen.open(b,index,refresh);
  if(b.type===10)return Puzzels.open(b,index,refresh);
  if(b.type===5)return Klok.open(b,index,refresh);
  if(b.type===4)return Geld.open(b,index,refresh);
  if(b.type===3)return Bundel.open(b,index,refresh);
  if((b.type===1||b.type===2)&&!b.math&&!quick)return Bundel.open(b,index,refresh);
  const topic=topics[b.type], form=$('settings');
  let n=b.count;
  $('library').hidden=true;
  document.querySelector('.intro').hidden=true;
  form.hidden=false;
  const math=b.type===1||b.type===2;
  form.innerHTML=`<button type="button" id="back">${icon('back')} Alle onderdelen</button>
    ${math?'<button type="button" id="expanded">Uitgebreid</button>':''}
    <h2>${topic[0]}</h2><small>${math?'Bundel bewerkingen':'Voorbeeldoefening'}</small>
    ${math?'<div id="math"></div>':'<label>Oefenvorm<select id="mode">'+topic.slice(5).map(v=>'<option>'+v+'</option>').join('')+'</select></label>'}
    <label for="quantity">Aantal oefeningen</label>
    <div class="counter"><button type="button" id="less" aria-label="Minder">−</button><output id="quantity"></output><button type="button" id="more" aria-label="Meer">+</button></div>
    <label>Opdrachtzin<input id="task" maxlength="90" required></label>
    <label><input id="break" type="checkbox" style="display:inline;width:auto"> Begin op een nieuwe pagina</label>
    <div class="apply"><small id="error" role="alert"></small><button class="primary">${icon(index<0?'plus':'check')}${index<0?'Voeg toe aan werkblad':'Wijzigingen toepassen'}</button></div>`;
  const readMath=math?configureMath(b):null;
  if(!math)$('mode').selectedIndex=b.mode;
  $('task').value=b.task;
  $('break').checked=!!b.newPage;
  $('back').onclick=library;
  if(math)$('expanded').onclick=()=>configure({...b,math:undefined,items:undefined},index);
  function count(delta){
    n+=delta;
    $('quantity').value=n;
    $('less').disabled=n===1;
    $('more').disabled=n>=([4,18,18,9,10,9,7,10,3,1,9,6][b.type]);
  }
  count(0);
  $('less').onclick=()=>count(-1);
  $('more').onclick=()=>count(1);
  form.onsubmit=e=>{
    e.preventDefault();
    const item={...b,count:n,mode:math?0:$('mode').selectedIndex,task:$('task').value.trim()||topic[2],newPage:$('break').checked};
    if(math){
      try{
        item.math=readMath();
        if(index<0||n!==b.count||JSON.stringify(item.math)!==JSON.stringify(b.math))generateMath(item);
      }catch(err){$('error').textContent=err.message;return}
    }
    change(()=>{state.blocks[index<0?state.blocks.length:index]=item},index<0?state.blocks.length:index,math);
    if(math&&index>=0){
      configure({...item,source:undefined},-1,true);
      $('break').checked=false;
    }
    if(math&&index<0)$('break').checked=false;
  };
  form.parentElement.scrollTop=0;
}
// Na opslaan blijven de keuzes staan. De volgende opdracht krijgt een eigen blok.
function volgendeOpdracht(prefix,session){
  session.index=-1;
  if(session.b)session.b=block(session.b.type,session.b.grade);
  $(prefix+'Pagina').checked=false;
  $(prefix+'Klaar').textContent='＋ Voeg toe aan werkblad';
  $(prefix+'Tip').textContent='';
}
function bewaarFormulier(item,index,extra=[]){
  const pos=index<0?state.blocks.length:index;
  change(()=>state.blocks.splice(pos,index<0?0:1,item,...extra),pos,true);
  $('break').checked=false;
  $('error').textContent='';
  $('settings').querySelector('.primary').innerHTML=icon('plus')+'Voeg toe aan werkblad';
}
function change(action,focus,stay=selected<0){
  past.push(structuredClone(state));
  if(past.length>80)past.shift();
  future.length=0;
  action();
  if(stay)selected=-1;else library();
  render();
  if(focus!=null)document.querySelector('[data-block="'+focus+'"]')?.scrollIntoView({block:'nearest'});
}
function restore(from,to){
  if(!from.length)return;
  to.push(state);state=from.pop();if(selected>=0)library();render();
}
$('undo').onclick=()=>restore(past,future);
$('redo').onclick=()=>restore(future,past);
function replace(next,label){
  const confirm=$('confirm');
  const apply=()=>{answers=false;change(()=>state=next,null,false);$('desk').scrollTop=0};
  if(!state.blocks.length)return apply();
  confirm.querySelector('h2').textContent=label;
  confirm.returnValue='';
  confirm.onclose=()=>{if(confirm.returnValue==='ok')apply()};
  confirm.showModal();
}
$('empty').onclick=()=>replace({...state,title:'Mijn rekenblad',blocks:[]},'Een nieuw werkblad starten?');
$('sample').onclick=async()=>replace(await example(),'Het voorbeeldblad opnieuw laden?');
function layoutChange(key,value){
  if(state[key]===value)return;
  past.push(structuredClone(state));future.length=0;
  state[key]=value;render();
}
$('title').onchange=e=>layoutChange('title',e.target.value.trim()||'Mijn rekenblad');
$('title').onkeydown=e=>{if(e.key==='Enter')e.target.blur()};
$('titelPlaats').onchange=e=>layoutChange('titelPlaats',e.target.value);

const kaartStijl=new CSSStyleSheet();
kaartStijl.replaceSync(':host(.geen-kaartkader) :is(.oefening-item:not(.rr-familie),.cij-oefening,.inzicht-oef,.gl-oefening,.tafel-oef,.tafel-oefening,.hv-card,.rt-oef-rij,.vs-kaart,.breuk-vraagstuk,.dg-som,.e-kaarten>div,.verhaal-grid>div,.gb-grid>div,.oefening-kader,.meetCel,.mix-duration>div,.daily-duration>div,.tijdsbesef-oefening,.oef-rij,.klokRij,.exercise,.j-card,.row-delete-wrap,.mix-item,.gi4-block [data-minus],.gi4-block [data-minus]>[class*="-card"],.exercises>div,.invul-opgave,.spelKaart,.picture-card,.page-content .exercise-card):not(.bk-voorbeeld,.tussenstappen-voorbeeld,.comp-voorbeeld,.trans-voorbeeld,.eerst10-voorbeeld,.komma-voorbeeld,.sommodel,.tafel-uitgewerkt,.voorbeeld,.bk-voorbeeld *,.tafel-uitgewerkt *){border-color:transparent!important;outline-color:transparent!important;box-shadow:none!important}\n:host(.geen-kaartkader) :is(.e-kaarten>div,.ck-kaart,.hv-card):not(.bk-voorbeeld,.sommodel) svg>rect:first-child:is([stroke="#c6d6de"],[stroke="#aac2d4"]){stroke:none!important}\n');
const bladStijl=document.createElement('style');
bladStijl.textContent='#pages.geen-kaartkader :is(.oefening-item:not(.rr-familie),.cij-oefening,.inzicht-oef,.gl-oefening,.tafel-oef,.tafel-oefening,.hv-card,.rt-oef-rij,.vs-kaart,.breuk-vraagstuk,.dg-som,.e-kaarten>div,.verhaal-grid>div,.gb-grid>div,.oefening-kader,.meetCel,.mix-duration>div,.daily-duration>div,.tijdsbesef-oefening,.oef-rij,.klokRij,.exercise,.j-card,.row-delete-wrap,.mix-item,.gi4-block [data-minus],.gi4-block [data-minus]>[class*="-card"],.exercises>div,.invul-opgave,.spelKaart,.picture-card,.page-content .exercise-card):not(.bk-voorbeeld,.tussenstappen-voorbeeld,.comp-voorbeeld,.trans-voorbeeld,.eerst10-voorbeeld,.komma-voorbeeld,.sommodel,.tafel-uitgewerkt,.voorbeeld,.bk-voorbeeld *,.tafel-uitgewerkt *){border-color:transparent!important;outline-color:transparent!important;box-shadow:none!important}\n#pages.geen-kaartkader :is(.e-kaarten>div,.ck-kaart,.hv-card):not(.bk-voorbeeld,.sommodel) svg>rect:first-child:is([stroke="#c6d6de"],[stroke="#aac2d4"]){stroke:none!important}\n';
document.head.append(bladStijl);
function kaderWeergave(){
 const uit=document.getElementById('somkaders')?.checked===false;
 const pages=document.getElementById('pages');
 pages.classList.toggle('geen-kaartkader',uit);
 for(const host of pages.querySelectorAll('.native')){
   if(!host.shadowRoot)continue;
   host.classList.toggle('geen-kaartkader',uit);
   const root=host.shadowRoot;
   if(!root.adoptedStyleSheets.includes(kaartStijl))root.adoptedStyleSheets.push(kaartStijl);
 }
}
const somBalk=$('space').closest('.toolbar');
if(somBalk){
 somBalk.style.flexWrap='wrap';
 $('space').closest('label').insertAdjacentHTML('afterend','<label style="display:inline-flex;align-items:center;gap:6px;white-space:nowrap;font-size:14px;font-weight:700;cursor:pointer" title="Toon de buitenrand van de oefeningen"><input type="checkbox" id="somkaders" checked style="width:16px;height:16px;margin:0;accent-color:#14766a"> Kader per oefening</label>');
 $('somkaders').onchange=e=>layoutChange('somkaders',e.target.checked);
}
$('space').onchange=e=>layoutChange('space',e.target.value);
$('sheet').onclick=()=>{answers=false;render()};
$('answers').onclick=()=>{answers=true;render()};
function fit(){
  const width=$('desk').clientWidth;
  const margin=innerWidth<=790?70:innerWidth<=1100?104:140;
  const pct=zoom??Math.min(grootBlad?125:100,Math.floor(width*100/(794+margin)));
  $('pages').style.zoom=pct+'%';
  $('scale').textContent=pct+'%';
  $('minus').disabled=pct<=35;
  $('plus').disabled=pct>=145;
}
function magnify(d){zoom=Math.min(145,Math.max(35,parseInt($('scale').textContent)+d));fit()}
$('minus').onclick=()=>magnify(-10);
$('plus').onclick=()=>magnify(10);
$('scale').onclick=()=>{zoom=null;fit()};
window.addEventListener('resize',fit);
function makePage(){
  const page=document.createElement('article');
  page.className='page';page.dataset.space=state.space;
  page.innerHTML='<div class="paperhead">Naam: <i></i> Datum: <i></i></div><h2></h2><div class="paperfoot"><span>Gemaakt met Zisa Tools · www.jufzisa.be</span><span></span></div>';
  page.querySelector('h2').textContent=state.title+(answers?' · Oplossingen':'');
  if(state.titelPlaats==='first'&&$('pages').childElementCount)page.querySelector('h2').remove();
  if(state.titelPlaats==='none'||state.titelPlaats==='headFirst'&&$('pages').childElementCount){
    page.querySelector('h2')?.remove();page.querySelector('.paperhead').remove();
  }
  $('pages').append(page);return page;
}
function makeBlock(b,i){
  const el=document.createElement('div');
  el.dataset.block=i;
  el.className='block'+(i===selected?' selected':'');el.tabIndex=0;
  el.style.setProperty('--accent',accents[i%4]);
  const actions={edit:'Aanpassen',refresh:'Hele blok vernieuwen',up:'Omhoog',down:'Omlaag',copy:'Kopiëren',trash:'Verwijderen'};
  el.innerHTML=`<h3><span class="num">${i+1}</span><span></span></h3>
    ${b.source?'<div class="native"></div>':'<div class="exercises" style="--cols:'+Math.min(b.count,mathColumns(b))+'">'+range(b.count,j=>'<div>'+exercise(b,j,answers)+'</div>')+'</div>'}
    <div class="tools">${Object.entries(actions).map(([k,label])=>`<button data-action="${k}" title="${label}" aria-label="${label}" ${(k==='up'&&!i)||(k==='down'&&i===state.blocks.length-1)?'disabled':''}>${icon(k)}</button>`).join('')}</div>`;
  el.querySelector('h3 span:last-child').textContent=b.task;
  // De gedeelde opdrachtzin-opmaak kiest kleur en kader. Houd de tekst hier op 14 pt.
  for(const label of el.querySelectorAll('h3,h3 > span'))label.style.setProperty('font-size','14pt','important');
  if(!b.source&&b.math){
    const plus=document.createElement('button');
    plus.className='extraOef';plus.textContent='+ Oefening';plus.disabled=b.count>=18;
    plus.onclick=e=>{
      e.stopPropagation();
      const next={...b,count:b.count+1};
      const key=o=>o.sleutel||o.vraag||JSON.stringify(o);
      const used=new Set(b.items.map(key));
      try{
        generateMath(next);
        const item=next.items.find(o=>!used.has(key(o)));
        if(!item)throw Error('Geen nieuwe oefening gevonden met deze keuzes.');
        next.items=[...b.items,item];
        change(()=>state.blocks[i]=next,i);
      }catch(err){Bundel.notice(err.message)}
    };
    el.querySelector('h3').append(plus);
    el.querySelectorAll('.exercises>div').forEach((card,j)=>{
      const btn=document.createElement('button');
      btn.className='quickDel';btn.title='Verwijder oefening '+(j+1);btn.textContent='×';
      btn.onclick=e=>{
        e.stopPropagation();
        change(()=>{
          if(b.count===1)state.blocks.splice(i,1);
          else state.blocks[i]={...b,count:b.count-1,items:b.items.filter((_,k)=>k!==j)};
        },i);
      };
      card.append(btn);
      mixVernieuw(btn,()=>{
        const key=o=>o.sleutel||o.vraag||JSON.stringify(o);
        const used=new Set(b.items.map(key));
        const candidate={...b,count:Math.min(18,b.count+1)};
        try{
          generateMath(candidate);
          const item=candidate.items.find(o=>!used.has(key(o)));
          if(!item)throw Error('Geen nieuwe oefening gevonden met deze keuzes.');
          const items=b.items.slice();
          items[j]=item;
          change(()=>state.blocks[i]={...b,items},i);
        }catch(error){Bundel.notice(error.message)}
      },13);
    });
  }
  el.onkeydown=e=>{if(e.target===el&&e.key==='Enter')configure(b,i)};
  el.onclick=e=>{
    const action=e.target.closest('button')?.dataset.action||'edit';
    if(action==='edit')return configure(b,i);
    if(action==='refresh'&&b.source)return configure(b,i,false,true);
    const blocks=state.blocks;
    const dest=i+(action==='up'?-1:1);
    let updated;
    if(action==='refresh'&&b.math){
      updated={...b};
      try{generateMath(updated)}catch(err){configure(b,i);$('error').textContent=err.message;return}
    }
    change(()=>{
      if(action==='trash')blocks.splice(i,1);
      if(action==='refresh'){if(updated)blocks[i]=updated;else b.seed+=1}
      if(action==='copy')blocks.splice(i+1,0,{...b});
      if(action==='up'||action==='down')blocks.splice(dest,0,...blocks.splice(i,1));
    },action==='trash'||action==='refresh'?i:dest);
  };
  return el;
}
// Een eerdere rijafbreking in één van beide weergaven geldt voor allebei.
// Meet na zo'n wijziging opnieuw vanaf dat beslispunt, want de rest schuift op.
let paginaPlan=null;
function volgensBlad(keuze){
  const plan=paginaPlan;
  if(!plan)return keuze;
  const i=plan.index++,oud=plan.keuzes[i];
  if(oud===undefined)return plan.keuzes[i]=keuze;
  // Getalinzicht geeft het laatste passende rijnummer, -2 voor verplaatsen,
  // -1 voor alles. Bij sommen kiezen we het kleinste passende aantal kolommen.
  // Voor rijen gebruiken beide weergaven de vroegste paginaovergang.
  const eerder=typeof keuze==='boolean'?keuze&&!oud:
    keuze!==-1&&(oud===-1||keuze<oud);
  if(eerder){
    plan.keuzes.length=i;
    plan.hermeet=true;
    return plan.keuzes[i]=keuze;
  }
  return oud;
}
function render(){
  const gevraagd=answers;
  paginaPlan={index:0,keuzes:[],hermeet:false};
  try{
    answers=!gevraagd;
    tekenBundel();
    do{
      answers=!answers;
      paginaPlan.index=0;
      paginaPlan.hermeet=false;
      tekenBundel();
    }while(paginaPlan.hermeet||answers!==gevraagd);
  }finally{answers=gevraagd;paginaPlan=null;kaderWeergave()}
}
function tekenBundel(){
  $('titelPlaats').value=state.titelPlaats||'all';
  $('title').value=state.title;$('space').value=state.space;if($('somkaders'))$('somkaders').checked=state.somkaders!==false;
  $('undo').disabled=!past.length;$('redo').disabled=!future.length;
  $('print').disabled=$('answers').disabled=!state.blocks.length;
  $('sheet').classList.toggle('active',!answers);
  $('answers').classList.toggle('active',answers);
  const pages=$('pages');pages.replaceChildren();pages.style.zoom=1;
  let page=makePage();
  if(!state.blocks.length)page.insertAdjacentHTML('beforeend','<div class="blank"><img src="../pro/zisa-welkom-modern.png" alt="">Kies links je eerste oefening.</div>');
  state.blocks.forEach((b,i)=>{
    if(b.source){
      page=(b.type===9?Vraagstukken:b.type===6?Kalender:b.type===7?Meten:b.type===8?Meetkunde:[11,12,13].includes(b.type)?Werkvormen:b.type===0?Getalinzicht:b.type===4?Geld:b.type===5?Klok:b.type===10?Puzzels:Bundel).place(b,i,page);
      return;
    }
    const el=makeBlock(b,i);
    page.append(el);
    MixTekst.pasAan(el);
    if(volgensBlad(page.querySelector('.block')!==el&&(b.newPage||el.offsetTop+el.offsetHeight>1064))){
      page=makePage();page.append(el);
    }
  });
  const n=pages.children.length;
  document.querySelectorAll('.paperfoot span:last-child').forEach((el,i)=>el.textContent=state.pageNumbers===false?'':(i+1)+' / '+n);
  $('status').textContent=state.blocks.length+' oefenblok'+(state.blocks.length===1?'':'ken')+'  ·  '+n+' pagina'+(n===1?'':'’s')+'  ·  A4';
  fit();
}
library();render();
document.fonts.ready.then(render);
if(location.hash==='#cijferen')configure(block(3));
if(location.hash==='#geld')configure(block(4));
if(location.hash==='#kloklezen')configure(block(5));
if(location.hash==='#rekenenkleur')configure(block(13));
if(location.hash==='#rekenspellen')configure(block(12));
if(location.hash==='#harten')configure(block(11));
if(location.hash==='#puzzels')configure(block(10));
if(location.hash==='#meetkunde')configure(block(8));
if(location.hash==='#meten')configure(block(7));
if(location.hash==='#kalender')configure(block(6));
if(location.hash==='#vraagstukken')configure(block(9));
