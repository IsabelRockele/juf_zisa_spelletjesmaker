// Draait in het oorspronkelijke kalendervenster. Bewaar per opdracht een eigen kopie.
function kalTekst(value){
  return value.replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
}
let mixAntwoorden=[];
const mixVragen=renderKalOpdrachten;
renderKalOpdrachten=function(){
  mixVragen();
  document.querySelectorAll('#kalOpdrachtenLijst textarea').forEach((vraag,i)=>{
    const veld=document.createElement('input');
    veld.placeholder='Antwoord voor de verbetersleutel (optioneel)';
    veld.value=mixAntwoorden[i]||'';
    veld.oninput=()=>mixAntwoorden[i]=veld.value;
    vraag.parentElement.after(veld);
  });
};
const mixMaand=tekenSidebarKalender;
tekenSidebarKalender=function(){
  mixMaand();
  const tweede=document.getElementById('tweedeKalOpties');
  let vak=tweede.querySelector('.extraMaand');
  if(!vak){vak=document.createElement('div');vak.className='extraMaand';tweede.append(vak)}
  const data=KalenderModule.leesInstellingen();
  if(data.heeft2de)tekenKalenderGrid(vak,data.jaar2,data.maand2,data.regio,kalEvents,openPopup);
};
for(const id of ['tweedeKalender','kalMaand2','kalJaar2'])document.getElementById(id).addEventListener('change',tekenSidebarKalender);
window.kalMix=(()=>{
  const id=name=>document.getElementById(name);
  const modules={dagen:DagenModule,maanden:MaandenModule,algemeen:AlgemeenModule,tellen:TellenModule,kalender:KalenderModule};
  function fields(key){
    return [...id('tab-'+key).querySelectorAll('input,select,textarea')].filter(el=>!el.closest('#kalOpdrachtenLijst,#tellenEventsList,#kalGeslagenLijst'));
  }
  function save(key){
    const form={};
    fields(key).forEach(el=>{
      if(el.id)form[el.id]=el.type==='checkbox'?el.checked:el.value;
      else if(el.name&&el.checked)(form[el.name]??=[]).push(el.value);
    });
    if(key==='kalender')Object.assign(form,{kalEvents,kalOpdrachten,mixAntwoorden,herhalKleur});
    if(key==='tellen')form.tellenEvents=tellenEvents;
    if(key==='tijdsbesef')form.variant=document.querySelector('[data-variant][aria-pressed=true]').dataset.variant;
    return structuredClone(form);
  }
  function restore(key,saved){
    const f=structuredClone(saved);
    sluitPopup();
    if(key==='dagen')renderDagenNiveauChips(+f.dagenNiveau[0]);
    if(key==='tijdsbesef')document.querySelector('[data-variant="'+f.variant+'"]').click();
    if(key==='kalender'){
      kalEvents=f.kalEvents;kalOpdrachten=f.kalOpdrachten;mixAntwoorden=f.mixAntwoorden;
      renderKalOpdrachten();
      document.querySelector('.herhal-kleur[data-kleur="'+f.herhalKleur+'"]')?.click();
    }
    if(key==='tellen'){tellenEvents=f.tellenEvents;renderTellenEvents()}
    for(const el of fields(key)){
      if(el.type==='checkbox'||el.type==='radio'){
        el.checked=el.id?!!f[el.id]:!!f[el.name]?.includes(el.value);
        el.closest('.radio-chip,.checkbox-chip')?.classList.toggle('geselecteerd',el.checked);
      }else if(el.id in f)el.value=f[el.id];
    }
    for(const el of fields(key)){
      if(el.id==='tweedeKalender'||el.id==='kalMaand'||(el.checked&&['dagenMetDatum','dagenRef','tellenStart','herhalFreq'].includes(el.name)))el.dispatchEvent(new Event('change'));
    }
    const panel=id('tab-'+key);
    panel.scrollTop=0;
    panel.querySelectorAll('.melding-box').forEach(el=>el.textContent='');
  }
  let captured;
  Bundel.voegToe=(data,task)=>captured={data,task};
  async function read(key){
    const panel=id('tab-'+key);
    for(const el of panel.querySelectorAll('input[type=number]')){
      if(el.offsetWidth&&(!el.value||!el.checkValidity())){el.focus();throw Error('Kies een getal van '+el.min+' tot '+el.max+'.')}
    }
    const form=save(key);
    if(key==='tijdsbesef'){
      await Tijdsbesef.laad();
      return {data:Tijdsbesef.maak(form.variant,+form.tijdAantal),task:form.tijdOpdracht.trim()||'Los de oefeningen op.',form};
    }
    captured=null;
    panel.querySelector('.voeg-toe-knop').click();
    if(!captured)throw Error(panel.querySelector('.melding-box').textContent||'Controleer je keuzes.');
    const {data,task}=captured;
    if(key==='kalender'){
      data.antwoorden=kalOpdrachten.flatMap((v,i)=>v.trim()?[mixAntwoorden[i]||'']:[]);
      form.kalOpdrachten=data.opdrachten;form.mixAntwoorden=data.antwoorden;
    }
    if(key==='tellen'){
      if(form.tellenStart.includes('kies')&&!form.tellenDatumStart)throw Error('Kies een startdatum.');
      data.startDatum=form.tellenStart.includes('kies')?new Date(form.tellenDatumStart+'T00:00:00'):new Date();
      data.startDatum.setHours(0,0,0,0);
      if(data.events.length!==tellenEvents.length||data.events.some(e=>!e.naam.trim()))throw Error('Vul voor elke gebeurtenis een naam en een datum in.');
      if(data.events.some(e=>e.datum<data.startDatum))throw Error('Kies een datum op of na de startdatum.');
    }
    return structuredClone({data,task,form});
  }
  return {save,restore,read,modules,Tijdsbesef,tekenKalenderGrid,tekenSidebarKalender};
})();

document.addEventListener('DOMContentLoaded',()=>{
  const id=name=>document.getElementById(name);
  const info=document.createElement('p');
  info.textContent='Automatische vakanties voor schooljaar 2024–2025 en 2025–2026.';
  info.style.cssText='font-size:12px;margin:8px 0 0;color:#435971';
  document.querySelector('[name=kalRegio]').closest('.config-kaart').append(info);
  // Ook na één oefening toevoegen of verwijderen moet het aantal selecteerbaar blijven.
  const aantal=id('tijdAantal');
  for(const n of [1,3,5,7])aantal.add(new Option(n,n),n-1);
  aantal.value='4';
  function volgende(){
    if(id('tweedeKalender').checked)return;
    const maand=+id('kalMaand').value,jaar=+id('kalJaar').value;
    if(jaar===2035&&maand===11)return;
    id('kalMaand2').value=(maand+1)%12;
    id('kalJaar2').value=jaar+(maand===11?1:0);
  }
  for(const name of ['kalMaand','kalJaar'])id(name).addEventListener('change',volgende);
  id('kalLaadBtn').addEventListener('click',volgende);
  const taken={dagen:'Hoeveel dagen zijn het er nog?',weken:'Hoeveel volledige weken zijn het er nog?',gemengd:'Hoeveel weken en dagen zijn het er nog?'};
  document.querySelectorAll('[name=tellenEenheid]').forEach(r=>r.addEventListener('change',()=>{
    const opdracht=id('opdrachtzinTellen');
    if(Object.values(taken).includes(opdracht.value))opdracht.value=taken[r.value];
  }));
});
