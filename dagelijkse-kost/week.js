// De eerste paginaverdeling en de uiteindelijke plaatsing moeten dezelfde
// kolommen gebruiken. Anders knipt de bron zes staartdelingen op in 4 + 2.
function dagCijferKolommen(node,b){
  const cfg=b.source.data.config;
  const division=cfg.bewerking==='delen';
  const hundreds=division?cfg.deelType==='HTE:E':Number(cfg.bereik)>=1000;
  for(const card of node.children){
    card.style.alignItems='center';
    if(division)card.style.paddingInline='4px';
  }
  node.style.setProperty('gap','10px','important');
  return hundreds?3:4;
}

// Alleen oefenkeuzes wissen. Niveau, bereik, hulp, aantallen en opmaak
// blijven in het bronpaneel staan. Bewerkingen van een bestaand vak
// herstellen de eerder opgeslagen keuzes via de broncode van Rekenmix.
// Beschikbaarheid hoort bij de huidige inhoud, niet bij het menu links.
// Een wijziging (ook verwijderen) levert een nieuw vak op en dus een nieuwe controle.
const DagVoorraad=(()=>{
  const checks=new WeakMap();
  const empty='Alle verschillende oefeningen met deze keuzes staan al op je blad.';
  function disable(button,reason=empty){
    button.disabled=true;
    button.title=reason;
    button.setAttribute('aria-description',reason);
    button.dataset.dagVol='1';
    // Ook de knoppen in de afgeschermde stijlen van de brontools.
    for(const [name,value] of Object.entries({background:'#eaedef',color:'#727b82','border-color':'#cbd1d5',cursor:'not-allowed','box-shadow':'none',opacity:'1'})){
      button.style.setProperty(name,value,'important');
    }
  }
  function apply(el,b){
    const fixed=b.source?.dagVol||checks.get(b)?.full;
    const host=el.querySelector('.native,.daily-language-body');
    for(const root of [el,host?.shadowRoot]){
      if(!root)continue;
      for(const btn of root.querySelectorAll('button.extraOef,button.day-plus,button[title^="Vernieuw "],button[title^="Voeg een oefening"],button[data-act="addsame"],button[data-act="replace"]')){
        if(btn.dataset.dagVol)continue;
        if(fixed)disable(btn);
        else if(btn.disabled)disable(btn,'Het maximumaantal voor dit vak is bereikt.');
      }
    }
  }
  function exhausted(b){
    checks.set(b,{full:true});
    for(const el of document.querySelectorAll('#pages .day-block')){
      if(state.blocks[el.dataset.block]===b)apply(el,b);
    }
  }
  function probe(b,fn){
    if(checks.has(b))return;
    const pending={};
    checks.set(b,pending);
    // Alleen zichtbare vakken testen. Snelle tussenrenders en PDF's overslaan.
    setTimeout(async()=>{
      if(!state.blocks.includes(b)||answers){checks.delete(b);return}
      try{
        const result=await fn();
        if(checks.get(b)!==pending)return;
        if(result===false)exhausted(b);
        else if(result!==true)checks.delete(b);
      }catch{if(checks.get(b)===pending)checks.delete(b)}
    },80);
  }
  function prepare(el,b){
    if(!checks.has(b)){
      const d=b.source?.data;
      if(d?.type==='kloklezen'&&!d.start&&d.digitaalNotatie!=='stopwatch'){
        const levels=d.moeilijkheden;
        const minutes=levels.includes('minuut')?60:levels.includes('5minuten')?12:
          (levels.includes('uur')?1:0)+(levels.includes('halfuur')?1:0)+(levels.includes('kwartier')?2:0);
        if(minutes&&!levels.some(x=>['bijna','netover'].includes(x))&&new Set(d.tijden.map(t=>t.uur+':'+t.minuut)).size>=12*minutes)checks.set(b,{full:true});
      }
      if(b.type===2&&b.math){
        const s=b.math,keys=new Set(b.items.map(o=>o.sleutel));
        const full=s.forms.every(form=>Tafels.genereer({tafels:s.tables,tafelPositie:s.position,tafelMax:s.max,
          oefeningstypes:[form],aantalOefeningen:2000}).every(o=>keys.has(o.sleutel)));
        checks.set(b,{full});
      }
    }
    apply(el,b);
  }
  return {disable,exhausted,probe,prepare};
})();

const DagKeuzes=(()=>{
  const fields={
    rekenen:['#cg-types input','#cg-gem-opt-types input','#cg-gem-aft-types input',
      '#cg-splits-getallen input','#cg-groot-getallen input','#cg-tafels input',
      '#cg-tafels-types input','[name=tafel-vraagsoort]','[name=hv-type]',
      '[name=vs-tafels]','[name=vs-tafels-verm]','[name=vs-tafels-deel]'],
    getal:['.rekentaal-vorm','.rekentaal-zinsvorm','[name=rang-type]','[name=evenoneven-type]',
      '[name=verdelen-type]','[name=grade3-type]','.evenoneven-type','.verdelen-type','.grade3-type'],
    klok:['#selecteerAlles','[name=moeilijkheid]','[name=tvMoeilijkheid]','[name=tvMoeilijkheid4]',
      '[name=verbMoeilijkheid]','[name=maatzin]','[name=schrijfMoeilijkheid]'],
    kal:['[name=dagenType]','[name=maandenType]','[name=algemeenType]'],
    geld:['.kortingPercentCheck'],
    vs:['[name=vs-vraagsoort]','[name=vs-tafels]','[name=vs-tafels-verm]','[name=vs-tafels-deel]'],
    formulier:['#math fieldset input','#werkKeuze input[name=mode]','#puzzelKeuzes input[type=checkbox]']
  };
  function clear(doc,kind){
    if(kind==='meet'){
      for(const field of doc.querySelectorAll('.exercise-picker input[id^="count-"]')){
        if(+field.value>0)field.dataset.dayCount=field.value;
        if(!field.dataset.dayListener){
          field.dataset.dayListener='1';
          const title=field.closest('.exercise-picker').querySelector('.group-title');
          const restore=()=>{
            if(title.getAttribute('aria-expanded')==='true' && field.dataset.dayCount)
              field.value=field.dataset.dayCount;
          };
          title?.addEventListener('click',restore);
          title?.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' ')restore()});
        }
        field.value='0';
        const picker=field.closest('.exercise-picker');
        picker.classList.remove('selected');
        picker.querySelector('.group-title')?.setAttribute('aria-expanded','false');
      }
      return;
    }
    for(const input of doc.querySelectorAll(fields[kind].join(','))){
      if(input.type!=='checkbox'||!input.checked)continue;
      const label=input.closest('label,.checkbox-chip');
      // Tafels en splitsingen hebben naast de vinkjes een eigen getallenlijst.
      if(input.closest('#cg-tafels,#cg-splits-getallen,#cg-groot-getallen') && label?.onclick)
        label.onclick.call(label);
      input.checked=false;
      input.indeterminate=false;
      label?.classList.remove('geselecteerd','selected','active','actief');
      const box=label?.querySelector('.vink-box');
      if(box)box.textContent='';
    }
    if(kind==='vs' && !doc.getElementById('vs-berekening')?.value)
      doc.defaultView.vsSetWaarde('vs-val-berekening','geen');
    if(kind==='rekenen'){
      const info=doc.getElementById('types-info-tekst');
      if(info)info.style.display='none';
      const firstTen=doc.querySelector('#cg-types [data-type="Maak eerst 10"]');
      if(firstTen)for(const prop of ['opacity','cursor','pointer-events'])firstTen.style.removeProperty(prop);
    }
    if(kind==='formulier'){
      doc.querySelectorAll('#types .allTypes').forEach(button=>button.textContent='Alles kiezen');
    }
    if(kind==='klok'){
      for(const id of ['klokSnelleKeuze','verbSnelleKeuze']){
        const select=doc.getElementById(id);
        if(select)select.value='eigen';
      }
    }
  }
  function next(doc,kind,session){
    clear(doc,kind);
    // De bron speelt klikgeschiedenis af voor bewerken en +1. Bewaar ook
    // de grens tussen opdrachten zodat oude vinkjes niet terugkomen.
    session.steps.push({id:'dayClear',event:'dayClear',kind});
  }
  // De bron sorteert soms per tafel, categorie of bewerking. Bij één
  // extra oefening mag de eerste categorie geen voorrang krijgen.
  function pick(items,allowed){
    const choices=Array.from(items).filter(allowed);
    return choices[Math.floor(Math.random()*choices.length)];
  }
  return {clear,next,pick};
})();

// Rekenmix beheert de keuzes, oefenblokken en afdruk. Hier bewaren we
// afzonderlijke werkbladen en hun geschiedenis per dag.
(() => {
  const renderSheet = render;
  // Geef de bron een leeg meetblad per opdracht. Alleen een opdracht die
  // zelf een hele kant overschrijdt hoeft al in de bron te worden gesplitst.
  for(const tool of [Bundel,Klok,Kalender]){
    const place=tool.place;
    tool.place=(block,index,page)=>place(block,index,page.querySelector('.block')?makePage():page);
  }
  $('tiles').children[13]?.remove();
  $('tiles').children[12]?.remove();
  const days = Array.from({ length: 5 }, () => ({
    sheet: { ...structuredClone(state), title: 'Dagelijkse Kost', blocks: [] },
    past: [], future: []
  }));
  let active = 0;
  let length = 5;
  const formatter = new Intl.DateTimeFormat('nl-BE', { dateStyle: 'full' });
  // Zelfde basis voor de ingebedde keuzepanelen. Alleen binnen Dagelijkse Kost.
  document.addEventListener('load',event=>{
    const frame=event.target;
    if(frame.tagName!=='IFRAME'||!frame.closest('aside')||!frame.contentDocument?.head)return;
    const doc=frame.contentDocument;
    const card=doc.getElementById('kaart-hulpmiddelen');
    if(card && !card.querySelector('.day-aids')){
      const bar=doc.createElement('div');
      bar.className='day-aids';
      bar.innerHTML='<button type="button" aria-expanded="false">Voorbeelden tonen</button><details><summary>Welke keuzes passen?</summary><p>Tot 20 met brug geeft ook tienramen en splitsbenen.</p><p>Tot 100 met brug geeft extra schema’s bij TE + E en TE + TE of TE − E en TE − TE. Zonder brug kies je alleen TE + TE of TE − TE.</p><p>Tot 1 000 met brug kies je HTE en E, HTE en T of HT en T voor extra splitsschema’s.</p></details>';
      card.querySelector('.kaart-titel')?.append(bar);
      const toggle=bar.querySelector('button');
      // Voorbeeldknoppen zijn geen oefenkeuzes en horen niet in het
      // stappenplan waarmee Rekenmix een bewerkt vak opnieuw genereert.
      frame.contentWindow.addEventListener('click',event=>{
        if(!bar.contains(event.target))return;
        event.stopPropagation();
        if(event.target===toggle)toggleExamples();
      },true);
      function toggleExamples(){
        const open=card.classList.toggle('day-examples');
        toggle.textContent=open?'Voorbeelden verbergen':'Voorbeelden tonen';
        toggle.setAttribute('aria-expanded',String(open));
      };
    }
    const style=frame.contentDocument.createElement('style');
    style.textContent=`
      body{font-family:Nunito,Arial,sans-serif}
      #kaart-hulpmiddelen .kaart-titel{flex-wrap:wrap}
      .day-aids{flex:1 0 100%;display:flex;align-items:start;gap:12px;flex-wrap:wrap;font-size:13px;font-weight:600;letter-spacing:normal;text-transform:none}
      .day-aids button,.day-aids summary{cursor:pointer;color:#09685e;background:white;border:1px solid #bddbd4;border-radius:7px;padding:6px 8px;font-size:13px;font-weight:700}
      .day-aids details[open]{width:100%}
      .day-aids p{font-size:13px;line-height:1.4;margin:6px 0}
      #kaart-hulpmiddelen:not(.day-examples) .hulp-voorbeeld-inhoud,
      #kaart-hulpmiddelen:not(.day-examples) .hulp-voorbeeld{display:none!important}
      #kaart-hulpmiddelen:not(.day-examples) .hulp-keuzerij>.vink-chip{min-height:38px;padding:6px;gap:5px;color:#213b50}
      #kaart-hulpmiddelen .hulp-keuzerij:has(input:checked){background:#e5f6ef;border-color:#08786f}
      #kaart-hulpmiddelen #cg-hulpmiddelen,#kaart-hulpmiddelen #tot100-hulp-opties,#kaart-hulpmiddelen .tot20-keuzes{gap:5px}
      #kaart-hulpmiddelen.day-examples :is(#cg-hulpmiddelen,#tot100-hulp-opties,.tot20-keuzes){grid-template-columns:1fr}
      #kaart-hulpmiddelen .hulp-voorbeeld-inhoud{overflow:auto}
      #kaart-hulpmiddelen .hulp-keuzerij label{overflow-wrap:anywhere}
      #kaart-hulpmiddelen .hulp-keuzerij .vink-chip>span:last-child {font-size:13px}

      select,input[type=number],input[type=text],textarea{border-radius:8px!important;border:1px solid #cbd9e5!important;font-family:Nunito,Arial,sans-serif!important;padding:6px 8px!important;max-width:100%}
      input[type=radio],input[type=checkbox]{accent-color:#08786f}
      button{font-family:Nunito,Arial,sans-serif!important}
      button.primary,.primair,.btn-primary{background:#08786f!important;color:white!important;border-radius:9px!important}
    `;
    frame.contentDocument.head.append(style);
  },true);
  const sheets = $('pages');
  new MutationObserver(()=>{
    const button=$('expanded');
    if(button)button.textContent='Alle keuzes en hulpmiddelen';
  }).observe($('settings'),{childList:true});
  const names = ['Maandag','Dinsdag','Woensdag','Donderdag','Vrijdag'];
  const daySheet = i => i === active ? state : days[i].sheet;
  const visible = () => days.map((_,i)=>i).filter(i=>length===5 || i!==Number(free.value));
  const options = names.map((name,i)=>'<option value="'+i+'">'+name+'</option>').join('');
  const titleColour=document.createElement('label');
  titleColour.innerHTML='Titel <select aria-label="Titelkleur voor de hele week"><option value="colour">Kleur</option><option value="mono">Zwart-wit</option></select>';
  const colourChoice=titleColour.querySelector('select');
  $('space').closest('label').before(titleColour);
  colourChoice.onchange=()=>render();

  const toolbar = document.createElement('div');
  toolbar.className = 'toolbar week-bar';
  toolbar.innerHTML = `
    <label>Week van <input type="date"></label>
    <label><select aria-label="Schooldagen"><option value="5">5 dagen</option><option value="4">4 dagen</option></select></label>
    <label hidden>Vrij op <select>${options}</select></label>
    <div class="week-tabs" role="group" aria-label="Dag kiezen"></div>
    <button type="button" class="week-copy">Dag kopiëren</button>`;
  $('desk').before(toolbar);
  const start = toolbar.querySelector('input');
  const tabs = toolbar.querySelector('.week-tabs');
  const [total,free] = toolbar.querySelectorAll('select');
  const copy = toolbar.querySelector('button');
  free.value='2';
  const sides=document.createElement('select');
  sides.setAttribute('aria-label','Bedrukking van deze dag');
  sides.innerHTML='<option value="1">Enkel voorkant</option><option value="2">Voor- en achterkant</option>';
  sides.onchange=()=>layoutChange('sides',Number(sides.value));
  copy.before(sides);
  const warning=document.createElement('div');
  warning.className='day-warning';
  warning.hidden=true;
  $('desk').before(warning);
  const baseLibrary=library;
  library=()=>{
    document.querySelector('.daily-language-dialog')?.remove();
    baseLibrary();
  };
  const baseChange=change;
  change=(action,focus,stay)=>baseChange(()=>{
    const before=state.blocks.slice();
    action();
    // Een broneditor vervangt bij bewerken soms het hele vak.
    if(before.length===state.blocks.length) state.blocks.forEach((b,i)=>{
      if(before.includes(b)||state.blocks.includes(before[i])||before[i].type!==b.type)return;
      for(const key of ['dailyTitle','dailyNumber','dailyWidth','dailyColumn','dailyVertical','dailySpace','dailyExercisesPerRow']){
        if(key in before[i] && !(key in b))b[key]=before[i][key];
      }
    });
  },focus,stay);
  for (const [kind, label, symbol] of [['spelling', 'Spelling', '✏️'], ['taalsystematiek', 'Taalsystematiek', '📚']]) {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.language = kind;
    const illustration = document.createElement('span');
    illustration.className = 'daily-tile-illustration';
    illustration.setAttribute('aria-hidden', 'true');
    illustration.textContent = symbol;
    const caption = document.createElement('span');
    caption.textContent = label;
    button.append(illustration, caption);
    button.onclick = event => {
      event.stopPropagation();
      DagelijkseTaal.choose(kind);
    };
    $('tiles').append(button);
  }

  function monday(date) {
    date.setDate(date.getDate() - (date.getDay() + 6) % 7);
    return [date.getFullYear(), date.getMonth() + 1, date.getDate()]
      .map(value => String(value).padStart(2, '0')).join('-');
  }
  start.value = monday(new Date());
  function dateFor(index) {
    const date = new Date(start.value + 'T12:00:00');
    date.setDate(date.getDate() + index);
    return formatter.format(date);
  }

  function select(index) {
    if (!visible().includes(index) || index===active) return;
    days[active] = { ...days[active], sheet: state, past: past.splice(0), future: future.splice(0) };
    active=index;
    state=days[index].sheet;
    past.push(...days[index].past);
    future.push(...days[index].future);
    library();
    if(!state.blocks.length)answers=false;
    render();
    $('desk').scrollTop=0;
  }
  function dialog(title,content,submit,apply){
    const box=document.createElement('dialog');
    box.className='day-edit';
    box.innerHTML='<form method="dialog"><h2>'+title+'</h2>'+content+
      '<div class="day-actions"><button type="button">Annuleren</button><button type="submit">'+submit+'</button></div></form>';
    const form=box.querySelector('form');
    form.querySelector('button[type=button]').onclick=()=>box.close();
    form.onsubmit=e=>{
      e.preventDefault();
      if(apply(form.elements)!==false)box.close();
    };
    box.onclose=()=>box.remove();
    document.body.append(box);
    box.showModal();
    return form;
  }
  copy.onclick=()=>{
    const targets=visible().filter(i=>i!==active);
    const form=dialog(names[active]+' kopiëren',
      '<label>Naar <select name="day">'+targets.map(i=>'<option value="'+i+'">'+names[i]+'</option>').join('')+'</select></label><p></p>',
      'Kopiëren',f=>{
        const i=Number(f.day.value);
        days[i].past.push(days[i].sheet);
        days[i].future=[];
        days[i].sheet=structuredClone(state);
        select(i);
      });
    const target=form.elements.day;
    target.value=String(targets.find(i=>i>active)??targets[0]);
    target.onchange=()=>form.querySelector('p').textContent=daySheet(+target.value).blocks.length?
      'Dit vervangt de inhoud van '+names[target.value].toLowerCase()+'. Je kunt dit daar ongedaan maken.':'De oefeningen en indeling worden meegekopieerd.';
    target.onchange();
  };
  function edit(i,label,canGrid){
    const prompts=[...sheets.querySelectorAll('.day-slot > [data-block="'+i+'"].meetBlok')]
      .flatMap(el=>[...el.querySelector('.native').shadowRoot.querySelectorAll('.prompt')])
      .filter(n=>n.dataset.promptId);
    const b=state.blocks[i];
    const form=dialog('Vak aanpassen',`
      <label>Opdrachtzin<textarea name="sentence" rows="2"></textarea></label>
      ${prompts.map((_,j)=>'<label>Kleine opdrachtzin'+(prompts.length>1?' '+(j+1):'')+'<textarea name="prompt'+j+'" rows="2"></textarea></label>').join('')}
      <div class="day-pair">
        <label>Vaknummer<input name="badge" maxlength="5" placeholder="Automatisch"></label>
        <label>Volgorde<select name="order">${state.blocks.map((_,j)=>'<option value="'+j+'">'+(j+1)+'</option>').join('')}</select></label>
        <label>Breedte<select name="sizeChoice"><option value="">Automatisch</option><option value="narrow">Half blad</option><option value="wide">Bladbreed</option></select></label>
        <label>Plaats<select name="side"><option value="">Automatisch</option><option value="0">Links</option><option value="1">Rechts</option></select></label>
        <label>Verticaal<select name="vertical">
          <option value="">Bovenaan</option>
          <option value="middle">Midden naast het andere vak</option>
          <option value="bottom">Onderaan naast het andere vak</option>
          ${typeof b.dailyVertical==='number'?'<option value="manual">Versleepte positie</option>':''}
        </select></label>
        <label>Schrijfruimte<select name="room"><option value="0">Geen extra</option><option value="1">1 lijn</option><option value="2">2 lijnen</option><option value="3">3 lijnen</option><option value="4">4 lijnen</option></select></label>
        <label ${canGrid?'':'hidden'}>Oefeningen per rij<select name="cols"><option value="0">Automatisch</option><option>1</option><option>2</option><option>3</option><option>4</option></select></label>
      </div>
      <label class="day-check"><input type="checkbox" name="fresh">Begin op de volgende kant</label>
      <p>Sleep de opdrachtzin omhoog of omlaag om het vak in de vrije ruimte te plaatsen.</p>`,
      'Toepassen',f=>{
        const j=Number(f.order.value);
        change(()=>{
          if(f.fresh.checked && j>0)state.sides=2;
          const dailyPrompts={...b.dailyPrompts};
          prompts.forEach((node,k)=>{
            const text=f['prompt'+k].value.trim(),key=node.dataset.promptId;
            if(!text||text===node.dataset.originalPrompt)delete dailyPrompts[key];
            else dailyPrompts[key]=text;
          });
          state.blocks.splice(i,1);
          state.blocks.splice(j,0,{...b,dailyPrompts,dailyTitle:f.sentence.value.trim()||undefined,
            dailyNumber:f.badge.value.trim(),dailyWidth:f.sizeChoice.value,
            dailyColumn:f.side.value===''||f.side.disabled?undefined:Number(f.side.value),
            dailyVertical:f.vertical.value==='manual'?b.dailyVertical:f.vertical.value,
            dailySpace:+f.room.value,dailyExercisesPerRow:+f.cols.value,newPage:f.fresh.checked});
        },j,true);
      });
    const f=form.elements;
    prompts.forEach((node,k)=>{
      const field=f['prompt'+k];
      field.value=node.textContent.trim();
      field.placeholder=node.dataset.originalPrompt;
    });
    f.sentence.value=label;
    f.badge.value=b.dailyNumber||'';
    f.order.value=i;
    f.room.value=b.dailySpace||0;
    f.cols.value=b.dailyExercisesPerRow||0;
    f.fresh.checked=!!b.newPage;
    f.sizeChoice.value=b.dailyWidth||'';
    f.vertical.value=typeof b.dailyVertical==='number'?'manual':b.dailyVertical||'';
    f.side.value=b.dailyColumn??'';
    f.sizeChoice.onchange=()=>f.vertical.disabled=f.side.disabled=f.sizeChoice.value==='wide';
    f.sizeChoice.onchange();
  }
  const dragType='application/x-dagelijkse-kost-vak';
  const targets=document.createElement('div');
  targets.className='day-targets';
  targets.hidden=true;
  targets.innerHTML='<span>Voorkant</span><span>Achterkant</span>';
  toolbar.append(targets);
  const marker=document.createElement('div');
  marker.className='day-marker no-print';
  // Pas de positie pas na het verdelen aan. Zo blijven paginagrenzen en
  // de andere kolom intact, ook als de hoogte van een oefening verandert.
  function alignSlots(page,bottom,gap){
    const slots=[...page.querySelectorAll('.day-slot')];
    for(const slot of slots){
      if(slot.offsetWidth>400)continue;
      const start=slot.offsetTop,height=slot.offsetHeight;
      const same=s=>s.offsetWidth>400||s.offsetLeft===slot.offsetLeft;
      const below=slots.filter(s=>same(s)&&s.offsetTop>start);
      const end=Math.min(bottom,...below.map(s=>s.offsetTop-gap))-height;
      if(end<=start)continue;
      const adjacent=slots.filter(s=>!same(s)&&s.offsetTop<start+height&&s.offsetTop+s.offsetHeight>start)
        .sort((a,b)=>Math.abs(a.offsetTop-start)-Math.abs(b.offsetTop-start))[0];
      const clamp=v=>Math.max(start,Math.min(end,Math.round(v)));
      const middle=adjacent?clamp(adjacent.offsetTop+(adjacent.offsetHeight-height)/2):null;
      const low=adjacent?clamp(adjacent.offsetTop+adjacent.offsetHeight-height):start;
      slot.dayRange={start,end,middle,low};
      const pos=state.blocks[slot.firstChild.dataset.block].dailyVertical;
      const top=pos==='middle'?middle:pos==='bottom'?low:typeof pos==='number'?clamp(start+pos):start;
      slot.style.top=(top??start)+'px';
    }
  }
  let moving=null,origin=null,grab=0;
  function finish(){
    marker.remove();
    targets.hidden=true;
    document.body.classList.remove('moving-vak');
    moving=null;
    origin=null;
    marker.className='day-marker no-print';
    marker.style.height='';
    marker.textContent='';
  }
  function move(to,side,face){
    const from=moving;
    if(from==null)return;
    const dest=to-Number(from<to);
    const slots=[...sheets.querySelectorAll('.day-slot')];
    const starts=slots.find(slot=>slot.parentElement===sheets.children[1]);
    const back=Number(starts?.firstChild.dataset.block??state.blocks.length);
    finish();
    change(()=>{
      // Laat de vakken in de andere kolom op hun plaats staan.
      for(const slot of slots){
        const model=state.blocks[slot.firstChild.dataset.block];
        if(slot.offsetWidth<400)model.dailyColumn=Number(slot.offsetLeft>300);
      }
      const item=state.blocks[from];
      delete item.dailyVertical;
      if(item.newPage && state.blocks[from+1])state.blocks[from+1].newPage=true;
      state.blocks.splice(from,1);
      const next=state.blocks[dest];
      const firstBack=face===1 && (to<=back || !starts || (from===back && dest===back));
      item.newPage=firstBack;
      if(firstBack && next)next.newPage=false;
      if(face===1)state.sides=2;
      if(side!=null){
        item.dailyWidth='narrow';
        item.dailyColumn=side;
      }
      state.blocks.splice(dest,0,item);
    },dest,true);
  }
  [...targets.children].forEach((target,face)=>{
    target.ondragover=e=>{
      if(moving==null)return;
      e.preventDefault();
      marker.remove();
      target.classList.add('target-active');
    };
    target.ondragleave=()=>target.classList.remove('target-active');
    target.ondrop=e=>{
      e.preventDefault();
      target.classList.remove('target-active');
      const first=sheets.children[face]?.querySelector('.block');
      move(first?Number(first.dataset.block):state.blocks.length,null,face);
    };
  });
  function drag(page){
    function destination(e){
      const rect=page.getBoundingClientRect();
      const scale=rect.width/794;
      const side=Number(e.clientX>rect.left+rect.width/2);
      const y=(e.clientY-rect.top)/scale;
      const slots=[...page.querySelectorAll('.day-slot')];
      const range=origin?.dayRange;
      if(range&&origin.parentElement===page&&Number(origin.offsetLeft>300)===side){
        const {start,end,middle,low}=range;
        const raw=Math.round(y-grab);
        if(raw>=start-12&&raw<=end+origin.offsetHeight/2){
          const top=Math.max(start,Math.min(end,raw));
          if(middle>start&&Math.abs(top-middle)<=9)return {top:middle,side,pos:'middle',label:'Midden'};
          if(low>start&&Math.abs(top-low)<=6)return {top:low,side,pos:'bottom',label:'Onderaan'};
          return {top,side,pos:top-start,label:top===start?'Bovenaan':'Hier plaatsen'};
        }
      }
      const matching=slots.filter(s=>s.offsetWidth>400||Number(s.offsetLeft>300)===side);
      const after=matching.find(s=>s.offsetTop+s.offsetHeight/2>y);
      const prev=matching[matching.indexOf(after)-1]||(!after?matching.at(-1):null);
      const to=after?Number(after.firstChild.dataset.block):Number(slots.at(-1).firstChild.dataset.block)+1;
      const top=prev?prev.offsetTop+prev.offsetHeight+3:slots[0].offsetTop-5;
      return {to,side,top,face:[...sheets.children].indexOf(page)};
    }
    page.ondragover=e=>{
      if(moving==null)return;
      e.preventDefault();
      e.dataTransfer.dropEffect='move';
      const {top,side,label}=destination(e);
      marker.classList.toggle('day-outline',!!label);
      marker.style.height=label?origin.offsetHeight+'px':'';
      marker.textContent=label||'';
      marker.style.left=(side?404:42)+'px';
      marker.style.top=top+'px';
      if(marker.parentElement!==page)page.append(marker);
    };
    page.ondrop=e=>{
      if(moving==null)return;
      e.preventDefault();
      const {to,side,face,pos}=destination(e);
      if(pos!=null){
        const index=moving;
        finish();
        change(()=>{state.blocks[index].dailyVertical=pos},index,true);
        return;
      }
      move(to,side,face);
    };
  }
  // Alleen de tussenruimte van de losse werkbladen aanpassen. Laat de
  // schrijflijnen, tekenvlakken en de schaal van de oefeningen intact.
  const daySpacing=new CSSStyleSheet();
  daySpacing.replaceSync(`
    .page-content > section.exercise {padding-block:7px!important;margin-bottom:6px!important}
    .page-content > section.exercise:first-of-type {padding-top:2px!important}
    .page-content > section.exercise:last-of-type {margin-bottom:0!important;padding-bottom:4px!important}
    .exercise .prompt,.gi4-fraction-instructions,.sort-instruction {margin-bottom:8px!important}
    .cij-schema-wrap {margin-top:9px!important}
    .kaders-grid > .oefening-kader {margin-bottom:0!important;padding-block:10px!important}
    .winkel-poster {margin-bottom:12px!important;padding-block:14px!important;row-gap:20px!important}
    .vs-kaart,.word-bank,.basis-card,.rang-card {padding-block:9px!important}
    #sheet :is(.basis-grid,.rang-card,.rang-block,.gi4-block) {margin-block:6px!important}
    .ov16-zinnen,.ov07-rooster {margin-top:7px!important}
    .ov01-rooster,.ov04-woorden-lijst {margin-bottom:7px!important}
    .ov22-uitleg,.ov29-uitleg,.ov35-uitleg {margin-block:6px!important;padding-block:8px!important}
    .grammar-field {row-gap:10px!important}
  `);
  const geometryLayout=new CSSStyleSheet();
  geometryLayout.replaceSync(`
    .figures-row > .choice {min-width:0!important;max-width:100%;box-sizing:border-box}
    .figures-row > .choice:has(.day-figure-key) {position:relative;outline:none!important;padding:0!important}
    .figures-row > .choice svg {box-sizing:border-box;padding:5px 9px}
    .day-figure-key {position:absolute;inset:0;border:3px solid #2f9e57;border-radius:30%;pointer-events:none}
    .figures-row > .choice svg {max-width:100%;object-fit:contain}
    .page-content section.exercise > .editbar {position:absolute!important;transform:none!important;top:0!important;right:0!important;opacity:0;pointer-events:none}
    .page-content section.exercise:is(:hover,:focus-within) > .editbar {opacity:1;pointer-events:auto}
  `);
  const spellingLayout=new CSSStyleSheet();
  spellingLayout.replaceSync(`
    .ov16-basistabel.day-small .ov16-kop {display:none!important}
    .ov16-basistabel.day-small .ov16-basisrij {
      grid-template-columns:minmax(0,1fr) minmax(0,1.3fr)!important;gap:8px;
      padding:8px;align-items:start;overflow-wrap:anywhere
    }
    .day-field-label {display:none}
    .ov16-basistabel.day-small .day-field-label {
      display:block;font:700 14pt/1.5 Arial;color:#295467
    }
    .ov16-basistabel.day-small .ov16-antwoord:not(.day-solution) {
      display:block;white-space:nowrap;overflow:hidden;text-overflow:clip
    }
  `);
  // De A4-preview is 794 CSS-pixels breed. De pdf gebruikt dezelfde maat.
  const rekenStijl=new CSSStyleSheet();
  rekenStijl.replaceSync(`
    .oef-tekst,.antwoord-vak,.eerst10-onderstreep,.eerst10-schrijflijn,
    .oefening-item [data-antwoord],.oefening-item .schrijflijn,.splits-vak,.splits-vak-groot,
    .sh-dak-getal,.sh-vakje,.sh-kamer-getal,.rr-rooster :is(td,th,span),
    .rt-oef-zin,.rt-oef-lijn,.dag-getal {font-size:14pt!important}
    .oefeningen-grid:has(.oef-tekst,.antwoord-vak){row-gap:5mm!important}
    .oefening-item .antwoord-vak{min-height:9mm!important}
    .antwoord-vak,.sh-vakje,.splits-vak,.splits-vak-groot {min-height:25px;line-height:1.15!important}
    .oef-tekst {white-space:nowrap}
    .rr-rooster td span {min-width:2ch;min-height:24px;line-height:1.15}
    .komma-oef.komma-kort>span:first-child{white-space:nowrap}
    .rt-oef-rij{min-height:14mm;align-items:center}
    .rt-invulhokje{min-width:12mm!important;min-height:9mm!important;vertical-align:middle}
    .komma-rooster-oef th {padding-inline:1px!important}
    .komma-oef .komma-schijf {min-width:2.35em;min-height:2.35em}
    .komma-schijf.weg::after {top:50%!important}
    .komma-aftrek-brug-schema .komma-brug-stappen {margin-left:0!important;padding-top:8px;gap:12px}
    .komma-compenseren .komma-comp-werk {grid-template-columns:minmax(0,1fr);gap:10px}
    .percentage-stappen .percentage-pijl {display:none}
    .percentage-stappen .percentage-stapregels {margin-left:0}
    .percentage-stappen .percentage-stapregels span:not(:empty)::after {content:none}
    .percentage-stappen .percentage-stapregels span {white-space:normal;overflow-wrap:anywhere}
    .mg-taarten svg {width:46px!important;height:46px!important;flex:none}
    .hv-card {max-width:348px;width:100%;margin-inline:auto}
  `);
  function rekenTekst(root){
    if(root.adoptedStyleSheets.includes(rekenStijl))return;
    root.adoptedStyleSheets.push(rekenStijl);
    // Ook samengestelde sommen met losse termen en tekens.
    for(const node of root.querySelectorAll('.preview-blok-body *:not(svg,svg *,button,button *)')){
      if([...node.childNodes].some(c=>c.nodeType===3&&/[0-9=+×÷−]/.test(c.textContent))){
        node.classList.add('dag-getal');
      }
    }
  }
  function rekenTekeningen(root){
    // SVG-tekst schaalt mee met zowel de kolombreedte als interne groepen.
    // Meet na de kolomkeuze, terwijl de pagina nog op 100% staat.
    for(const svg of root.querySelectorAll('.tot100-oefening > svg,.tot20-oefening > svg,.hv-card svg,.hv-uitleg svg')){
      // Reserveer plaats voor twee tweecijferige termen vóór het gelijkteken.
      // Houd de lijnen, tussenuitkomsten en het splitsbeen bij elkaar.
      if(!svg.hasAttribute('data-dag-lijnen') && svg.querySelector('text[x="88"][y="35"]')){
        svg.setAttribute('data-dag-lijnen','');
        for(const node of svg.querySelectorAll('text[x="88"],text[x="110"],text[y="132"]')){
          node.setAttribute('x',Number(node.getAttribute('x'))+20);
        }
        for(const line of svg.querySelectorAll('line')){
          if(line.getAttribute('x1')==='108')line.setAttribute('x1','128');
          else if(line.getAttribute('y1')==='94' && line.getAttribute('y2')==='110'){
            for(const x of ['x1','x2'])line.setAttribute(x,Number(line.getAttribute(x))+20);
          }
        }
      }
      const maten=[...svg.querySelectorAll('text')].map(t=>[t,t.getScreenCTM()?.a]);
      for(const [t,schaal] of maten){
        if(!(schaal>0)||!/[0-9=+×÷−]/.test(t.textContent))continue;
        const px=14*96/72/schaal;
        t.setAttribute('font-size',px.toFixed(3));
      }
    }
  }
  // Meet op het A4-blad (96 CSS-pixels per inch), vóór de voorbeeldzoom.
  const minimumPx=14*96/72;
  function lettermaat(container,tekeningen=false){
    const changes=[];
    const elements=tekeningen?container.querySelectorAll('svg text,svg tspan'):
      [container,...container.querySelectorAll('*:not(svg,svg *)')];
    if(tekeningen){
      // Een proef op halve breedte mag de volgende meting niet beïnvloeden.
      for(const node of elements){
        if(!node.dayOriginalFont)node.dayOriginalFont=[node.style.fontSize,node.style.getPropertyPriority('font-size')];
        else node.style.setProperty('font-size',...node.dayOriginalFont);
      }
    }
    for(const node of elements){
      if(tekeningen&&node.closest('.bk-grid'))continue;
      if(!node.matches || node.closest('style,script,button,.tools,.daily-source-actions,.daily-word-actions'))continue;
      if(node.closest('.no-print')&&!node.matches('.mini'))continue;
      if(!node.matches('input,textarea,[data-dk-text]')&&
        ![...node.childNodes].some(n=>n.nodeType===3&&n.textContent.trim()))continue;
      const css=getComputedStyle(node);
      const m=node.getScreenCTM?.();
      const scale=m?Math.hypot(m.a,m.b):(node.currentCSSZoom||1);
      const px=minimumPx/scale;
      if(scale>0 && parseFloat(css.fontSize)<px-.001){
        changes.push([node,px,parseFloat(css.lineHeight)]);
      }
    }
    for(const [node,px,line] of changes){
      node.style.setProperty('font-size',px+'px','important');
      if(!tekeningen&&line<px*1.1)node.style.setProperty('line-height','1.15','important');
    }
  }
  window.dagLettermaat=lettermaat;
  // De tekenmodules rekenen in canvas-eenheden. Teken opnieuw op de
  // definitieve kaartbreedte, zonder de resolutie van het canvas te wijzigen.
  window.dagCanvas=(ctx,draw)=>{
    const canvas=ctx.canvas, fill=ctx.fillText, matrix=ctx.getTransform();
    let lastWidth=0;
    canvas.dagTeken=()=>{
      const width=canvas.getBoundingClientRect().width;
      if(!width||Math.abs(width-lastWidth)<.01)return;
      lastWidth=width;
      ctx.save();
      ctx.resetTransform();ctx.clearRect(0,0,canvas.width,canvas.height);
      ctx.setTransform(matrix);
      ctx.fillText=function(text,x,y,max){
        const m=this.getTransform();
        const min=minimumPx*canvas.width/width/Math.hypot(m.a,m.b);
        const font=this.font;
        this.font=font.replace(/([0-9.]+)px/,(_,v)=>Math.max(min,+v)+'px');
        if(canvas.closest('.daily-clock-cards')&&this.fillStyle==='#448866'){
          const middle=canvas.height/6,dy=y-middle,dx=x-110;
          // Minuten op een eigen binnenring. Houd de wijzerplaat vrij.
          const distance=Math.hypot(dx,dy);
          const target=distance<52?45:distance<80?(distance<63?67:70):distance;
          if(distance){x=110+dx*target/distance;y=middle+dy*target/distance}
        }
        fill.call(this,text,x,y,...(max?[max]:[]));
        this.font=font;
      };
      try{draw()}finally{delete ctx.fillText;ctx.restore()}
    };
    draw();
  };

  function prepare(el,last,single){
    const i=Number(el.dataset.block), b=state.blocks[i];
    el.classList.add('day-block');
    const somRoot=el.querySelector('.native')?.shadowRoot;
    if(b.type===1 && somRoot)rekenTekst(somRoot);
    if(state.space!=='Ruim'){
      el.classList.add('day-tight');
      el.style.setProperty('--day-pad',state.space==='Compact'?'5px':'7px');
      const root=el.querySelector('.native,.daily-language-body')?.shadowRoot;
      if(root&&(b.type!==0||single)&&!root.adoptedStyleSheets.includes(daySpacing))root.adoptedStyleSheets.push(daySpacing);
    }
    if(b.type===11)heartControls(el,b,i);
    if(el.querySelector('.daily-clock-cards'))el.classList.add('daily-clocks');
    el.style.removeProperty('zoom');
    el.style.removeProperty('width');
    el.style.setProperty('--accent','#11665f');
    if(b.type===8&&!el.querySelector(':scope > h3')){
      const root=el.querySelector('.native')?.shadowRoot;
      for(const node of root.querySelectorAll('section[data-id]')){
        [...node.querySelectorAll('.prompt')].forEach((prompt,k)=>{
          if(!prompt.textContent.trim()||prompt.querySelector('svg,img,button,input,canvas'))return;
          const key=node.dataset.id+'-'+k;
          prompt.dataset.promptId=key;
          prompt.dataset.originalPrompt=prompt.textContent.trim();
          if(b.dailyPrompts?.[key]){
            prompt.textContent=b.dailyPrompts[key];
            prompt.style.cssText+=';white-space:pre-line;overflow-wrap:anywhere';
          }
        });
      }
      const title=root?.querySelector('.page-content h3');
      if(title){
        const header=document.createElement('h3');
        header.innerHTML='<span class="num"></span><span></span>';
        header.firstChild.textContent=i+1;
        header.lastChild.textContent=title.textContent.replace(/^\d+(?:\.\d+)?\.?\s*/,'');
        if(!title.querySelector('button'))title.hidden=true;
        el.prepend(header);
      }
    }
    if(!el.querySelector(':scope > h3 .num')){
      const kop=el.querySelector(':scope > h3')||document.createElement('h3');
      const name=kop.textContent||b.task||'Opdracht';
      kop.innerHTML='<span class="num"></span><span></span>';
      kop.firstChild.textContent=i+1;kop.lastChild.textContent=name;el.prepend(kop);
    }
    const h=el.querySelector(':scope > h3');
    const badge=h?.querySelector('.num');
    if(badge){
      const label=h.querySelector(':scope > span:not(.num)')||[...h.childNodes].find(n=>n.nodeType===3&&n.textContent.trim());
      if(label && b.dailyTitle)label.textContent=b.dailyTitle;
      if(b.dailyNumber)badge.textContent=b.dailyNumber;
      const tools=el.querySelector(':scope > .tools')||document.createElement('div');
      if(!tools.parentNode){
        tools.className='tools';
        tools.innerHTML='<button data-action="copy" title="Kopiëren">'+icon('copy')+'</button><button data-action="trash" title="Verwijderen">'+icon('trash')+'</button>';
        tools.querySelector('[data-action=copy]').onclick=()=>change(()=>state.blocks.splice(i+1,0,structuredClone(b)),i+1,true);
        tools.querySelector('[data-action=trash]').onclick=()=>change(()=>state.blocks.splice(i,1),null,true);
        el.append(tools);
        el.tabIndex=0;
      }
      for(const [key,title] of [['refresh','Heel vak vernieuwen'],['trash','Heel vak verwijderen']]){
        const btn=tools.querySelector('[data-action="'+key+'"]');
        if(btn){btn.title=title;btn.setAttribute('aria-label',title)}
      }
      const pencil=tools.querySelector('[data-action="edit"]');
      if(pencil){
        pencil.title='Oefeningen aanpassen in de keuzebalk';
        pencil.setAttribute('aria-label',pencil.title);
        pencil.onclick=event=>{
          event.stopPropagation();
          configure(b,i);
          const panel=document.querySelector('aside');
          panel.scrollTop=0;
          if(matchMedia('(max-width:790px)').matches)panel.scrollIntoView({block:'start'});
          panel.animate([{boxShadow:'inset 0 0 0 4px #08786f'},{boxShadow:'none'}],{duration:1200});
          Bundel.notice('Vak '+badge.textContent+' · Pas de oefeningen aan in de keuzebalk.');
        };
      }
      const button=document.createElement('button');
      button.className='day-layout no-print';
      button.textContent='Vak aanpassen';
      button.onclick=e=>{
        e.stopPropagation();
        edit(i,label?.textContent.trim()||b.task,!!el.dayGrids?.length||!!el.querySelector(':scope > .exercises,.daily-clock-cards')||!!el.querySelector('.daily-language-body')?.shadowRoot?.querySelector('.article-grid,.picture-pair,.rewrite-grid,.ov08-rooster')||
          !!el.querySelector('.native')?.shadowRoot?.querySelector('.mixed-exercise-block,.oefeningen-grid:not(.cijferen-grid):not(.cijferen-grid-3)'));
      };
      tools.prepend(button);
      if(b.type===10){
        if(!answers&&b.count===1){
          tools.querySelector('[data-action="refresh"]')?.remove();
          tools.querySelector('[data-action="trash"]')?.remove();
        }
        for(const card of el.querySelectorAll('.puzzelKaart')){
          const line=card.querySelector('.puzzelNaam');
          const hint=card.querySelector('.puzzelHint');
          // Alleen de genummerde opdrachtzin hoort op het blad.
          // De tijdelijke hulp bij het bewerken van vakjes blijft beschikbaar.
          if(hint){
            hint.hidden=true;
            const pen=card.querySelector('[title="Vakjes leegmaken of herstellen"]');
            pen?.addEventListener('click',()=>{hint.hidden=pen.getAttribute('aria-pressed')!=='true'});
          }
          if(line){
            for(const control of line.querySelectorAll('button'))tools.append(control);
            line.remove();
          }
        }
      }
      for(const plus of h.querySelectorAll(':scope > button')){
        plus.classList.add('day-plus');
        if(plus.textContent.trim()==='+ Oefening'){plus.title='Oefening toevoegen';plus.textContent='+ 1'}
        tools.append(plus);
      }
      h.draggable=true;
      h.title='Sleep de opdrachtzin. Laat los bij Midden om het vak te centreren.';
      h.ondragend=finish;
      h.ondragstart=e=>{
        moving=i;
        origin=h.closest('.day-slot');
        const rect=origin.getBoundingClientRect();
        grab=(e.clientY-rect.top)*origin.offsetWidth/rect.width;
        targets.hidden=false;
        document.body.classList.add('moving-vak');
        e.dataTransfer.setData(dragType,String(i));
        e.dataTransfer.effectAllowed='move';
      };
    }
    DagVoorraad.prepare(el,b);
    if(last && b.dailySpace)for(let k=0;k<b.dailySpace;k++)el.insertAdjacentHTML('beforeend','<div class="day-line"></div>');
  }
  function label(page,index){
    const name=page.querySelector('.paperhead');
    if(name){
      name.innerHTML='Naam <span class="daily-name-guide"></span><strong></strong>';
      name.querySelector('strong').textContent=dateFor(index);
    }
    const heading=page.querySelector('h2');
    if(heading){
      const title=document.createElement('span');
      heading.classList.toggle('day-mono',colourChoice.value==='mono');
      title.className='day-title';
      title.textContent=state.title;
      const chef=new Image(38,38);
      chef.src='https://dagelijkse-kost.zisa-startprenten.pages.dev/zebra-kok.png';
      chef.alt='';
      title.prepend(chef);
      heading.replaceChildren(title);
    }
    if(answers)page.querySelector('.paperfoot span').textContent='Oplossingen · '+dateFor(index);
  }
  // Een brede en een halve pagina delen dezelfde minima voor lees- en schrijfruimte.
  function fitRows(el,b,width,root,single){
    const small=width<400,available=width-26;
    const grids=[];
    const grid=(node,min,max,gap=10)=>{
      if(!node||!node.children.length)return;
      const limit=Math.max(1,Math.floor((available+gap)/(min+gap)));
      const cells=node.matches('.ov01-rooster')?[...node.querySelectorAll('.ov01-cel')]:[...node.children];
      if(!cells.length)return;
      let n=Math.min(limit,max,b.dailyExercisesPerRow||max,cells.length);
      node.style.setProperty('display','grid','important');
      node.style.setProperty('gap',(state.space==='Ruim'?gap:Math.min(gap,state.space==='Compact'?6:8))+'px '+gap+'px','important');
      const set=count=>{
        node.style.setProperty('grid-template-columns','repeat('+count+',minmax(0,1fr))','important');
        node.style.setProperty('--cijfer-kolommen',count);
      };
      do{
        set(n);
        if(n===1||!cells.some(child=>child.scrollWidth>child.clientWidth+3||child.offsetWidth>node.clientWidth/n+2))break;
        n--;
      }while(n>0);
      grids.push({set,n});
    };
    const lang=el.querySelector('.daily-language-body')?.shadowRoot;
    if(lang){
      for(const item of lang.querySelectorAll('.ov01-zin-blok,.ov08-eigen-blok,.ov11-zin-extra,.ov40-extra,.to-verbind-extra')){
        item.style.setProperty('box-sizing','border-box','important');
        item.style.setProperty('max-width','100%','important');
      }
      for(const table of lang.querySelectorAll('.ov16-basistabel')){
        if(!lang.adoptedStyleSheets.includes(spellingLayout))lang.adoptedStyleSheets.push(spellingLayout);
        table.classList.toggle('day-small',small);
        const labels=[...table.querySelectorAll('.ov16-kop b')].map(n=>n.textContent);
        for(const row of table.querySelectorAll('.ov16-basisrij')){
          if(row.querySelector('.day-field-label'))continue;
          [...row.children].slice(0,labels.length).forEach((cell,i)=>{
            const wrap=document.createElement('div'),label=document.createElement('b');
            label.className='day-field-label';label.textContent=labels[i];
            wrap.style.minWidth='0';
            cell.before(wrap);wrap.append(label,cell);
          });
        }
      }
      for(const row of lang.querySelectorAll('.ov01-rooster-rij'))row.style.display='contents';
      const layouts=[
        ['.ov01-rooster,.ov05-rooster,.ov09-basis-rooster,.ov09-kern-rooster',171,3],
        ['.ov03-rooster-2kol,.ov41-kaarten,.ov28-kaarten,.ov29-kaarten,.ov30-kaarten',285,2],
        ['.picture-pair,.to-prenten',148,3],['.dimin-pair,.alphabet-card-grid',246,2],['.article-grid',145,4],
        ['.rewrite-grid',208,3],['.ov08-rooster,.ov07-rooster',285,2],
        ['.to-tweekolommen',150,3],['.to-codewoorden',270,2],
        ['.ov11-kaarten,.ov12-kaarten,.ov15-grid,.ov22-kaarten,.ov32-kaarten,.ov35-kaarten',205,3],
        ['.ov44-antwoorden,.to-verbind-woorden',142,4]
      ];
      for(const [selector,min,max] of layouts)for(const node of lang.querySelectorAll(selector)){
        if(selector==='.to-tweekolommen' && node.matches('.to-codewoorden'))continue;
        grid(node,min,max);
      }
    }
    const host=el.querySelector('.native');
    if(!host)return grids;
    if(b.type===0 && single && root){
      const sheet=root.querySelector('#sheet');
      // Laat de rangtabellen samen op de beschikbare breedte staan.
      if(sheet.querySelector('.gi4-decimal-thousand-amount-material .amount-model')){
        sheet.style.setProperty('min-width','0','important');
      }
      const groups=new Set([...sheet.querySelectorAll('[data-minus]')].map(n=>n.parentElement));
      for(const node of groups){
        if(!node.matches('[class*="-grid"]')||![...node.children].every(n=>n.hasAttribute('data-minus')))continue;
        // De bron kent de juiste tekenmaat van de schema's. Gebruik die ook
        // in een halve kolom, zonder de volledige bronpagina te verkleinen.
        if(!node.dataset.cols){
          const cols=getComputedStyle(node).gridTemplateColumns.split(' ').length;
          node.dataset.cols=Math.max(1,Math.min(cols,4));
        }
        root.firstElementChild.style.cssText='width:100%!important;transform:none';
        sheet.style.setProperty('width','100%','important');
        host.style.height='auto';
        host.style.overflow='visible';
        const cols=+node.dataset.cols;
        grid(node,cols>=4?147:cols===3?200:cols===2?280:available,cols);
      }
    }
    if(b.type===8&&root){
      const content=root.querySelector('.page-content');
      // Gemeten zijden blijven in cm. Laat de antwoordzin over twee regels lopen.
      for(const cell of content?.querySelectorAll('section div[style*="88mm"]')||[]){
        if(!cell.querySelector('div[style*="width:"][style*="cm"]'))continue;
        cell.parentElement.style.gridTemplateColumns='repeat(2,minmax(0,1fr))';
        cell.parentElement.style.maxWidth='100%';
        cell.style.minWidth='0';
        cell.style.padding='3mm 2mm';
        const lines=cell.lastElementChild;
        lines.lastElementChild.style.whiteSpace='normal';
        lines.lastElementChild.style.marginTop='2mm';
        lines.children[1]?.style.setProperty('padding-top','1mm');
      }
      if(!root.adoptedStyleSheets.includes(geometryLayout))root.adoptedStyleSheets.push(geometryLayout);
      // Meetopdrachten en constructies behouden hun gedrukte schaal.
      if(content?.querySelector('.compare-shapes-svg svg[width="18cm"]'))content.style.width='18cm';
      else if(content && !content.querySelector('[class*="measure"],[class*="perimeter"],[class*="construct"],[class*="length"],[class*="area"]')){
        content.style.width='100%';
        for(const node of content.querySelectorAll('section[data-id]')){
          node.querySelector('[data-act=delete]')?.setAttribute('title','Verwijder deze oefening');
        }
        for(const row of content.querySelectorAll('.figures-row')){
          if(![...row.children].every(n=>n.matches('.choice')))continue;
          // De pdf-export tekent geen CSS-outline. Een echte rand blijft zichtbaar.
          for(const cell of row.children){
            if(cell.style.outlineStyle==='solid'&&!cell.querySelector('.day-figure-key')){
              const ring=document.createElement('span');
              ring.className='day-figure-key';
              cell.append(ring);
            }
          }
          grid(row,145,4);
        }
        for(const node of content.querySelectorAll('.space-assignment-grid'))grid(node,275,2);
        for(const row of content.querySelectorAll('.line-name-cards,.parallel-three'))grid(row,198,3);
        for(const row of content.querySelectorAll('.figure-object-grid,.object-views'))grid(row,298,2);
        for(const row of content.querySelectorAll('.parallel-statements:has(.property-box)')){
          row.style.gridTemplateColumns=small?'minmax(0,1fr)':'';
        }
        if(content.children.length>1&&[...content.children].every(n=>n.matches('.space-compact'))){
          grid(content,300,2);
        }
      }
    }
    if([1,2,3].includes(b.type)){
      for(const n of root?.querySelectorAll('.bk-grid')||[]){
        const max=Number(n.style.getPropertyValue('--kol'))||2;
        const vb=n.querySelector('svg')?.viewBox?.baseVal;
        const min=vb?.width?Math.min(660,Math.max(145,vb.width*.88)):max===1?415:260;
        grid(n,min,max,10);
      }
    }
    if([1,2].includes(b.type)){
      for(const n of root?.querySelectorAll('.gb-grid,.hv-grid,.verhaal-grid')||[])grid(n,255,2);
    }
    if(b.type===3){
      const node=root?.querySelector('.cijferen-grid,.cijferen-grid-3');
      if(node){
        root.firstElementChild.style.zoom='';
        const max=dagCijferKolommen(node,b);
        grid(node,max===3?190:148,max);
      }
    }
    if(b.type===4){
      const cards=root?.querySelector('.kaders-grid');
      if(cards){
        root.firstElementChild.style.zoom='';
        grid(cards,277,2);
      }
    }
    if(b.type===9&&root){
      for(const zone of root.querySelectorAll('.vs-schema-zone')){
        const left=zone.querySelector('.vs-schema-links'),right=zone.querySelector('.vs-schema-rechts');
        const calc=zone.querySelector('.vs-bewerking-blok');
        if(!left?.querySelector('.vs-rooster')||!right||!calc||right.querySelector(':scope > :not(.vs-bewerking-blok)'))continue;
        if(!right.contains(calc))right.append(calc);
        zone.style.cssText='display:flex;flex-wrap:wrap;gap:14px 24px;align-items:flex-start;width:100%;max-width:none';
        left.style.flex='0 0 auto';
        left.querySelector('.vs-rooster').style.width='fit-content';
        const title=left.querySelector('.vs-schema-label');
        if(title)title.style.cssText='font:600 14pt/1.35 Arial;color:#222;text-transform:none;margin-bottom:6px';
        right.style.cssText='flex:1 1 255px;min-width:0;width:auto';
        calc.style.cssText='width:100%;max-width:none;margin:0';
        calc.querySelector('.vs-bew-label')?.style.setProperty('margin-bottom','0');
        for(const line of calc.querySelectorAll('.vs-bew-lijn'))
          line.style.cssText='width:100%;height:auto;min-height:12mm;margin:0;display:flex;align-items:flex-end;font-size:14pt;line-height:1.35';
      }
      for(const sentence of root.querySelectorAll('.vs-antwoordzin-rij')){
        sentence.style.maxWidth='none';
        sentence.style.width='100%';
      }
      for(const label of root.querySelectorAll('.vs-bew-label,.vs-antw-label,.vs-antw-tekst')){
        label.style.setProperty('font-size','14pt','important');
        label.style.setProperty('line-height','1.35','important');
      }
    }
    if(b.type===6&&root){
      for(const mini of root.querySelectorAll('.mini')){
        mini.style.flexWrap='wrap';
        for(const month of mini.children)month.style.flex='1 1 270px';
      }
      for(const day of root.querySelectorAll('.kal-dag-nr,.kal-dag-header')){
        day.style.whiteSpace='nowrap';
        day.style.paddingInline='0';
      }
    }
    if(b.type===6||b.type===9){
      const items=[...root.children].filter(n=>n.matches('.vs-kaart,.oef-rij,.eigen,.tijdsbesef-raster'));
      if(items.length){
        host.style.setProperty('display','grid','important');
        host.style.gap='10px';
        for(const n of root.children)if(!items.includes(n)||n.matches('.tijdsbesef-raster'))n.style.gridColumn='1/-1';
        for(const node of root.querySelectorAll('.tijdsbesef-raster:not(.breed)'))grid(node,270,2);
        const cols=small||items.length===1||b.dailyExercisesPerRow===1?1:2;
        const set=n=>host.style.setProperty('grid-template-columns','repeat('+n+',minmax(0,1fr))','important');
        set(cols);
        const n=items.some(child=>child.scrollWidth>child.clientWidth+3)?1:cols;
        set(n);grids.push({n,set});
      }
    }
    const rows=[...host.querySelectorAll('.meetRij')];
    if(rows.length){
      const row=rows[0];
      for(const other of rows.slice(1)){row.append(...other.children);other.remove()}
      const mode=b.source.cfg?.mode||[...row.classList].find(c=>c.startsWith('meet-'))?.slice(5);
      if(mode==='measure'){
        // Behoud de fysieke lengte. Alleen opeenvolgende korte stukken delen een rij.
        const cells=[...row.children];
        const pair=available>=620&&b.dailyExercisesPerRow!==1;
        row.style.display='grid';
        row.style.gridTemplateColumns=pair?'repeat(2,minmax(0,1fr))':'minmax(0,1fr)';
        row.style.gap='8px 10px';
        const short=cell=>parseFloat(cell?.querySelector('.meetLengte > span')?.style.width)<=45;
        for(let i=0;i<cells.length;i++){
          if(pair&&short(cells[i])&&short(cells[i+1])){
            cells[i].style.gridColumn=cells[i+1].style.gridColumn='auto';
            i++;
          }else cells[i].style.gridColumn='1/-1';
        }
      }else if(row.dataset.cols){
        const cols=Number(row.dataset.cols);
        grid(row,cols===4?155:cols===2?310:available,cols);
      }else if(['read','color'].includes(mode))grid(row,141,4);
      else if(['difference','change','convert','compare','unit'].includes(mode))grid(row,260,2);
      else grid(row,available,1);
    }
    if(host.matches('.puzzelRij'))grid(host,292,2,14);
    if(b.type===11){
      for(const n of host.querySelectorAll('.werkblad-hart')){
        n.style.transform=n.style.transform.replace(/scale\([^)]+\)/g,'');
        n.style.scale='none';
        n.querySelector('span')?.style.setProperty('font-size','max(14pt,18cqmin)','important');
      }
      const area=host.querySelector('.werkblad-inhoud');
      area.style.height='auto';
      area.style.gridTemplateRows='none';
      const mode=b.source.cfg.mode;
      if(mode==='verbinden'){
        for(const col of area.querySelectorAll('.verbind-kolom')){
          col.style.gridTemplateRows='repeat('+col.children.length+','+(small?80:100)+'px)';
        }
      }else{
        const fill=mode==='invullen';
        grid(area,fill?196:142,fill?3:4);
        area.style.gridAutoRows=fill?'148px':'125px';
      }
    }
    return grids;
  }
function heartControls(el,b,index){
    const {mode,total}=b.source.cfg,fill=mode==='invullen';
    const selector=fill?'.invul-opgave':'.werkblad-hart';
    const parse=html=>{const box=document.createElement('div');box.innerHTML=html;return box};
    const cards=[...el.querySelectorAll(selector)];
    const value=node=>Number(node.querySelector('span').textContent);
    const key=node=>Math.min(value(node),total-value(node));
    const pairs=[...parse(b.source.solution).querySelectorAll(selector)].map(key);
    const free=Array.from({length:6},(_,i)=>i*total/10).filter(n=>!pairs.includes(n));
    const count=cards.length/(fill?1:2);
    function edit(action,j){
      if(state.blocks[index]!==b)return;
      if(action==='del'&&count===1)return change(()=>state.blocks.splice(index,1),null,true);
      const source={...b.source};
      const next=free[Math.floor(Math.random()*free.length)];
      const fresh=action==='del'||next==null?null:Werkvormen.hearts(b.source.cfg);
      const side=fill&&j!=null&&cards[j].querySelector('span').textContent===''?1:0;
      for(const field of ['sheet','solution']){
        const box=parse(source[field]),area=box.querySelector('.werkblad-inhoud');
        const nodes=[...box.querySelectorAll(selector)];
        const targets=fill?[nodes[j]]:nodes.filter((_,k)=>pairs[k]===pairs[j]);
        const outer=n=>n.closest('.knip-vak')||n;
        if(action==='del')targets.forEach(n=>outer(n).remove());
        else if(fresh){
          const pool=[...parse(fresh.solution).querySelectorAll(selector)];
          const choices=[...parse(fresh[field]).querySelectorAll(selector)].filter((_,k)=>key(pool[k])===next);
          for(const node of choices){
            const left=node.classList.contains('left-half');
            if(action==='renew'){
              const old=fill?nodes[j]:targets.find(n=>n.classList.contains('left-half')===left);
              outer(old).replaceWith(outer(node));
            }else if(mode==='verbinden')area.querySelectorAll('.verbind-kolom')[left?0:1].append(node);
            else area.append(outer(node));
          }
        }else if(fill){
          const values=[...parse(b.source.solution).querySelectorAll(selector)][j].querySelectorAll('span');
          const digits=[...values].map(n=>n.textContent);
          if(field==='sheet')digits[side]='';
          nodes[j].querySelectorAll('span').forEach((span,k)=>{
            span.textContent=digits[k];span.dataset.digits=digits[k].length;
            span.style.color=field==='solution'&&k===side?'#087553':'';
          });
          nodes[j].querySelector('.invul-som').textContent=digits.map(x=>x||'____').join(' + ')+' = '+total;
        }
        const svg=box.querySelector('.hartLijnen');
        if(svg){
          const [left,right]=[...box.querySelectorAll('.verbind-kolom')].map(col=>[...col.children].map(value));
          svg.setAttribute('viewBox','0 0 100 '+(left.length*2));
          svg.innerHTML=left.map((n,k)=>'<line x1="0" x2="100" y1="'+(k*2+1)+'" y2="'+(right.indexOf(total-n)*2+1)+'" stroke="#087553" stroke-width="2" vector-effect="non-scaling-stroke"/>').join('');
        }
        source[field]=box.innerHTML;
      }
      change(()=>state.blocks[index]={...b,source,count:count+(action==='add'?1:action==='del'?-1:0)},index,true);
    }
    const plus=el.querySelector('.extraOef');
    plus.disabled=!free.length;
    plus.onclick=e=>{e.stopPropagation();edit('add')};
    if(answers)return;
    cards.forEach((card,j)=>{
      let controls=card;
      if(mode==='zoeken'){
        controls=document.createElement('div');
        card.before(controls);
        controls.append(card);
        controls.style.minHeight='0';
      }else if(mode==='knippen')controls=card.closest('.knip-vak');
      controls.style.position='relative';
      for(const action of ['del','renew']){
        const del=action==='del',btn=document.createElement('button');
        btn.type='button';btn.className='quickDel no-print';btn.textContent=del?'×':'↻';
        btn.title=(del?'Verwijder ':'Vernieuw ')+(fill?'deze oefening':'dit hartenpaar');
        if(!del){
          Object.assign(btn.style,{right:'26px',color:'#075e58',background:'#e6f5f2'});
          if(!fill&&!free.length){btn.disabled=true;btn.title='Alle zes hartenparen staan al in dit vak.'}
        }
        btn.setAttribute('aria-label',btn.title);
        btn.onclick=e=>{e.stopPropagation();edit(action,j)};
        controls.append(btn);
      }
    });
  }

  // Laat de bron al met de uiteindelijke maten op volledige rijen pagineren.
  window.dagMeetBewerkingen=(el,b,root)=>{
    rekenTekst(root);
    // De dagkaders nemen 13 px links en rechts in, de bronpagina nog niet.
    measure(el,b.dailyWidth==='narrow'||b.dailyColumn!=null?322:684,true);
  };
  function measure(el,width,single){
    el.style.width=width+'px';
    const b=state.blocks[el.dataset.block];
    if(el.classList.contains('daily-clocks')){
      const soort=Number(el.querySelector('.daily-clock-cards')?.dataset.kolommen);
      const max=soort?Math.min(soort,width<400?1:width<580?2:3):el.querySelector('.daily-duration')?(width<400?1:2):width<400?(el.querySelector('.daily-clock-cards canvas')?1:2):3;
      el.style.setProperty('--clock-columns',Math.min(b.dailyExercisesPerRow||max,max));
    }
    if(!el.dayFont){
      if([1,2,3].includes(b.type))el.querySelector('.native')?.shadowRoot?.firstElementChild?.style.removeProperty('zoom');
      const inner=el.querySelector('.native,.daily-language-body')?.shadowRoot;
      lettermaat(el);
      if(inner)lettermaat(inner);
      el.dayFont=true;
    }
    el.dayGrids=[];
    const grid=el.querySelector(':scope > .exercises');
    if(grid){
      const max=width<400?2:Math.max(mathColumns(b),b.type===2?4:3);
      let n=Math.min(grid.childElementCount,b.dailyExercisesPerRow||max,max);
      const set=cols=>grid.style.setProperty('--cols',cols,'important');
      set(n);
      while(n>1&&[...grid.children].some(child=>child.scrollWidth>child.clientWidth+1))set(--n);
      el.dayGrids.push({n,set});
    }
    const host=el.querySelector('.native');
    const root=host?.shadowRoot;
    if(b.type===1 && root)root.firstElementChild.style.zoom='';
    el.dayGrids.push(...fitRows(el,b,width,root,single));
    const sums=root?.querySelector('.oefeningen-grid');
    // Sommige sommen hebben al geen opvulling (bv. de schattingstabel).
    if(sums && [1,2].includes(b.type) && state.space!=='Ruim' && !el.dayPaddingChecked){
      const trims=[];
      for(const item of sums.querySelectorAll('.oefening-item')){
        const css=getComputedStyle(item);
        for(const side of ['padding-top','padding-bottom']){
          if(parseFloat(css.getPropertyValue(side))>10)trims.push([item,side]);
        }
      }
      for(const [item,side] of trims)item.style.setProperty(side,'10px','important');
      el.dayPaddingChecked=true;
    }
    if(sums && !sums.matches('.bk-grid') && [1,2].includes(b.type)){
      const large=sums.matches('.hulp-grid,.tot100-grid,.tot20-grid');
      if(large){
        sums.style.rowGap=state.space==='Compact'?'6px':state.space==='Ruim'?'20px':'10px';
        // Het schema blijft een geheel. Geen twee kleine schema’s in één halve kolom.
        for(const svg of sums.querySelectorAll('.tot100-oefening > svg,.tot20-oefening > svg')){
          const {width:w,height:h}=svg.viewBox.baseVal;
          if(((w===360 && h>=180) || sums.matches('.tot20-grid')) && state.space!=='Ruim'){
            svg.style.maxWidth=state.space==='Compact'?'262px':'278px';
            svg.style.marginInline='auto';
            svg.style.display='block';
          }
        }
      }
      const schema=b.type===1 && sums.matches('.percentage-grid,.komma-getallen-grid');
      const max=sums.matches('.korte-lijnen')?Math.max(1,Math.min(3,Math.floor((width+16)/201))):sums.querySelector('.breuk-vraagstuk')?1:sums.matches('.tot100-sprongen-grid,.mg-grid,.komma-vermenigvuldigen-factoren')?1:
        width<400?(large||schema?1:2):large||schema?2:4;
      let n=Math.min(max,b.dailyExercisesPerRow||max,sums.children.length);
      const set=cols=>sums.style.setProperty('grid-template-columns','repeat('+cols+',minmax(0,1fr))','important');
      set(n);
      while(n>1&&[...sums.children].some(cell=>cell.scrollWidth>cell.clientWidth+(b.type===1?0:3)))set(--n);
      el.dayGrids.push({n,set});
    }
    const sheet=root?.querySelector('#sheet');
    const mixed=sheet?.querySelector('.mixed-exercise-block');
    if(single && b.type===0 && mixed && mixed.querySelector('.mixed-first .mix-item,.mixed-grid .mix-item')){
      let layout=mixed.querySelector('.day-mixed');
      if(!layout){
        const items=[...mixed.querySelectorAll('.mix-item')];
        const rows=[...mixed.querySelectorAll('.mixed-first,.mixed-grid')];
        layout=document.createElement('div');
        layout.className='day-mixed';
        layout.style.cssText='display:grid;gap:8px';
        rows[0]?.before(layout);
        layout.append(...items.map(item=>item.closest('.row-delete-wrap')||item));
        rows.filter(row=>!row.querySelector('.mix-item')).forEach(row=>row.remove());
        root.firstElementChild.style.setProperty('width','100%','important');
        root.firstElementChild.style.transform='none';
        sheet.style.setProperty('width','100%','important');
        host.style.height='auto';
        host.style.overflow='visible';
      }
      layout.style.gridTemplateColumns='repeat('+Math.min(width<400?1:2,b.dailyExercisesPerRow||2)+',minmax(0,1fr))';
    }
    // Sommige bronrasters verbergen hun overloop intern. Meet beide versies
    // voor de kolomkeuze, ook wanneer de buitenkant geen overloop meldt.
    if(b.type===5&&host&&!el.classList.contains('daily-clocks')){
      const type=b.source.data.type;
      if(width<400&&!['maateenheden','kloklezen'].includes(type))return 4;
      for(const svg of host.querySelectorAll('.klokRij svg')){
        if(type==='maateenheden'){
          svg.style.width='684px';
          svg.style.maxWidth='none';
          svg.style.overflow='visible';
          if(width<400&&svg.getBBox().width>86)return 4;
        }else if(type==='kloklezen'){
          const count=svg.querySelectorAll('text').length;
          const clocks=Math.max(1,svg.querySelectorAll('text[text-anchor="middle"]').length||Math.floor(count/2));
          if(width<400&&clocks>2)return 4;
          const key=svg.parentNode.nextElementSibling;
          if(key?.matches('.klokAntwoord')){
            key.style.gridTemplateColumns='repeat('+clocks+',1fr)';
            key.style.width=Math.min(100,clocks*66/192*100)+'%';
          }
        }
      }
    }
    if(width<400&&b.type===1&&root?.querySelector('.hv-uitleg,.rt-oefeningen-lijst'))return 4;
    if(width<400&&sums&&(sums.matches('.gl-grid,.mg-grid,.komma-aftrek-brug-splitsen,.komma-transformeren-honderdsten')||
       sums.querySelector('.scht-t-col4,.scht-lijn')))return 4;
    if(b.type===0&&host?.style.overflow==='hidden'&&single){
      const wrap=root.firstElementChild;
      wrap.style.transform='none';
      host.style.height='auto';
      host.style.overflow='visible';
      wrap.style.width='100%';
      root.querySelector('#sheet')?.style.setProperty('width','100%','important');
    }
    if(b.type===0&&host?.style.overflow==='hidden'&&width>400){
      const wrap=root.firstElementChild;
      // De bron meet met zijn eigen paginabreedte. Pas de volledige rij
      // aan de binnenmaat van dit vak aan, inclusief de antwoordkolom.
      const original=wrap.dataset.dayTransform??=wrap.style.transform;
      const scale=Math.min(1,host.clientWidth/Math.max(1,wrap.scrollWidth));
      wrap.style.transform=original.replace(/scale\(([0-9.]+)\)/,(_,n)=>'scale('+Math.min(+n,scale)+')');
      return 0;
    }
    const language=el.querySelector('.daily-language-body');
    return Math.max(el.scrollWidth-el.clientWidth,language?language.scrollWidth-language.clientWidth:0,host?host.scrollWidth-host.clientWidth:0);
  }
  function arrange(index,compactPages=null){
    const solved=answers;
    const mark=page=>{
      const n=sheets.childElementCount;
      page.dataset.face=n===1?'Voorkant':n===2 && state.sides===2?'Achterkant':'Extra kant '+n;
    };
    if(!state.blocks.length){
      renderSheet();
      label(sheets.firstElementChild,index);mark(sheets.firstElementChild);
      return;
    }
    // De bronmodules verdelen grote opdrachten in stukken. Meet elk stuk
    // met én zonder antwoorden, zodat beide bladen hetzelfde ritme houden.
    const fragments=()=>[...sheets.querySelectorAll('.page > .block')];
    let work,key;
    paginaPlan=[];
    try{
      answers=false;
      tekenBundel();
      work=fragments();
      answers=true;
      tekenBundel();
      key=fragments();
    } finally { answers=solved; paginaPlan=null; }
    sheets.replaceChildren();
    sheets.style.zoom='1';
    let page,y,holes,bottom,gap;
    const nearMisses=new Set();
    const fresh=()=>{
      page=makePage();
      label(page,index);mark(page);
      const tight=compactPages?.has(sheets.childElementCount);
      page.classList.toggle('day-packed',!!tight);
      gap=tight?6:({Compact:6,Normaal:10,Ruim:20}[state.space]||10);
      // Houd ook bij het afdrukken ruimte voor de lijn boven de voettekst.
      bottom=Math.min(1064,(page.querySelector('.paperfoot')?.offsetTop||1063)-9);
      page.dayLimits={bottom,gap};
      drag(page);
      const marker=document.createElement('div');
      page.append(marker);
      const top=marker.offsetTop;
      marker.remove();
      y=[top,top];
      holes=[];
    };
    fresh();

    work.forEach((source,j)=>{
      const id=source.dataset.block,b=state.blocks[id];
      const first=work[j-1]?.dataset.block!==id,last=work[j+1]?.dataset.block!==id;
      if(first && b.newPage && page.querySelector('.block'))fresh();
      const pair=[source,key[j]||source];
      const current=pair[Number(solved)];
      for(const el of pair){prepare(el,last,first&&last);page.append(el)}
      // Probeer eerst de twee kolommen. Bewaar ook vrije plaats die boven
      // een bladbreed vak overblijft. Respecteer handmatige kant- en kolomkeuzes.
      const size=w=>{
        const extra=Math.max(0,...pair.map(el=>measure(el,w,first&&last)));
        // Ook als een antwoord breder is dan een invullijn, blijven de twee roosters gelijk.
        if(pair[0].dayGrids.length===pair[1].dayGrids.length){
          pair[0].dayGrids.forEach((g,k)=>{
            const other=pair[1].dayGrids[k],n=Math.min(g.n,other.n);
            if(g.n!==n)g.set(n);
            if(other.n!==n)other.set(n);
          });
        }
        if(b.type===1)for(const el of pair){
          const root=el.querySelector('.native')?.shadowRoot;
          if(root)rekenTekeningen(root);
        }
        for(const el of pair){
          const inner=el.querySelector('.native,.daily-language-body')?.shadowRoot;
          lettermaat(inner||el,true);
          if(b.dailyLanguage&&inner)DagelijkseTaal.reserveKey(inner);
          if(b.type===5){
            for(const svg of el.querySelectorAll('.klokRij svg')){
              const lines=new Map();
              for(const text of svg.querySelectorAll('text')){
                const y=text.getAttribute('y'),last=lines.get(y);
                const x=Number(text.dataset.startX??=text.getAttribute('x'));
                if(text.getAttribute('text-anchor')==='middle')continue;
                text.setAttribute('x',Math.max(x,last||x));
                const rect=text.getBBox();
                lines.set(y,rect.x+rect.width+1);
              }
            }
          }
        }
        const height=Math.max(...pair.map(el=>el.offsetHeight));
        return {height,extra};
      };
      const auto=!b.dailyWidth && b.dailyColumn==null;
      const preferWide=b.dailyWidth==='wide'||(!b.dailyWidth && ![1,2].includes(b.type) &&
        source.querySelector('.native')&&!(b.type===10&&b.source?.items?.length===1)&&(!source.classList.contains('daily-clocks')||
          (b.dailyColumn==null && b.count>=3 && (!b.dailyExercisesPerRow||b.dailyExercisesPerRow===3))));
      const bredeKaart=Array.from(source.querySelector('.native')?.shadowRoot?.querySelectorAll('.bk-grid svg')||[])
        .some(svg=>svg.viewBox.baseVal.width>410);
      // Eén doorlopende tekening met tekst of een rooster op schaal heeft de volle bladbreedte nodig.
      const vasteTekening=b.type===8&&pair.some(item=>item.querySelector('.native')?.shadowRoot?.querySelector(
        '.junior-task>svg:has(text),.mg-vervolg>svg,.cm-grid,.compare-shapes-svg,[style*="width:"][style*="cm"],.junior-task:has(> svg [data-mg-row])'));
      const vasteMaat=b.type===7&&['length','area'].includes(b.source?.cfg?.topic);
      const longAxis=vasteMaat||vasteTekening||bredeKaart||source.querySelector('.native')?.shadowRoot?.querySelector('.tot100-sprongen-grid') ||
        b.source?.data?.oefeningen?.some(o=>o.hulpConfig?.tot100Hulp?.startsWith('sprongen'));
      // Een laatste reeks losse sommen mag beide vrije kolommen benutten.
      const laatsteSommen=auto&&j===work.length-1&&y[0]===y[1]&&!holes.length&&
        !b.dailyExercisesPerRow&&source.querySelector(':scope > .exercises .line');
      const halfGekozen=b.dailyWidth==='narrow'||(!b.dailyWidth&&b.dailyColumn!=null);
      let wide=!halfGekozen&&!!(preferWide||longAxis||laatsteSommen||(auto&&b.type===4));
      if(b.type===1&&(!first||!last)&&auto)wide=true;
      let box=size(wide?710:348);
      if(!vasteMaat&&!bredeKaart&&auto&&first&&last&&wide&&[3,6,7,9].includes(b.type)&&source.dayGrids.length){
        const half=size(348);
        if(half.extra<=2&&half.height<=box.height*1.12){
          wide=false;box=half;
        }else box=size(710);
      }
      const colChoice=b.dailyColumn??Number(y[1]<y[0]);
      const lower=Math.max(...y);
      let hole=null;
      if(!halfGekozen && !wide && (box.height>bottom-150 || box.extra>2 && !source.classList.contains('daily-clocks'))){
        wide=true;
        box=size(710);
      }
      if(!wide&&auto&&first&&last&&source.dayGrids.length&&box.height>320&&lower===y[colChoice]){
        const full=size(710);
        if(full.extra<=2&&full.height*2<box.height){wide=true;box=full}
        else box=size(348);
      }
      if(!wide && auto && first && last && y[colChoice]+box.height>bottom){
        hole=holes.find(h=>h.top+box.height<=h.bottom);
        if(!hole){
          const full=size(710);
          if((lower+full.height<=bottom || full.height<box.height) && full.extra<=2){
            wide=true;
            box=full;
          }else box=size(348);
        }
      }
      if(wide && auto && !longAxis && lower+box.height>bottom && first && last){
        const half=size(348);
        if(half.extra<=2 && y[colChoice]+half.height<=bottom){
          wide=false;
          box=half;
        }else box=size(710);
      }
      // Verkort bij een volle pagina eerst marges en afbeeldingen. Meet
      // de letters opnieuw in de effectieve schaal, voor beide bladen.
      const bodies=pair.map(el=>el.querySelector(':scope > .daily-language-body,:scope > .native,:scope > .exercises'));
      if(halfGekozen){
        // Eerst herschikken, dan alleen de inhoud passend maken. De kop mag vrij doorlopen.
        const content=pair.map(el=>el.querySelector(':scope > .daily-language-body,:scope > .native,:scope > .exercises,:scope > .ex-body'));
        for(const n of content){
          if(!n)continue;
          const root=n.shadowRoot||n;
          for(const row of root.querySelectorAll('.j-grid,.dk-regel,.dk-kaarten,.article-grid,.picture-pair,.rewrite-grid,.ov08-rooster,.mixed-grid,.puzzelRij')){
            const style=getComputedStyle(row);
            if(style.display==='grid'&&(row.scrollWidth>row.clientWidth+1||row.matches('.j-grid,.article-grid,.rewrite-grid')))row.style.setProperty('grid-template-columns','minmax(0,1fr)','important');
            if(style.display==='flex')row.style.setProperty('flex-wrap','wrap','important');
          }
        }
        // Meet na het omschikken opnieuw, ook bij sterk afwijkende oplossingen.
        let factor=1;
        const widths=content.map((n,k)=>n?Math.min(n.clientWidth,pair[k].clientWidth-24):0);
        const zooms=content.map(n=>Number(n?.style.zoom)||1);
        for(let pass=0;pass<6;pass++){
          const ratio=Math.min(1,...content.map((n,k)=>{
            if(!n||!widths[k])return 1;
            const size=Math.max(n.scrollWidth,n.offsetWidth)*factor*zooms[k];
            const extra=pair[k].scrollWidth-pair[k].clientWidth;
            return Math.min(extra>1?widths[k]/(widths[k]+extra+3):1,size>widths[k]+1?(widths[k]-2)/size:1);
          }));
          if(ratio>=.999)break;
          factor*=ratio;
          content.forEach((n,k)=>{
            if(!n||!widths[k])return;
            n.style.setProperty('width',Math.floor(widths[k]/(factor*zooms[k]))+'px','important');
            n.style.zoom=factor*zooms[k];
          });
        }
        box.height=Math.max(...pair.map(n=>n.offsetHeight));
        box.extra=0;
        if(factor<.83||box.height>bottom-150||((vasteTekening||vasteMaat)&&factor<.999))current.dataset.pasOp=vasteTekening||vasteMaat?'maat':'klein';
      }
      if(wide && bodies.every(Boolean)){
        const room=bottom-(page.querySelector('.day-slot')?150:Math.max(...y))-2;
        const widths=bodies.map(n=>n.offsetWidth);
        let zoom=1;
        for(let pass=0;pass<9 && (box.height>room||box.extra>1);pass++){
          const next=Math.min(zoom*(room-10)/box.height,zoom*674/(684+box.extra));
          if(pass===0 && box.extra>0 && box.height<room-75){
            bodies.forEach((body,k)=>body.style.width=Math.max(300,widths[k]-box.extra-3)+'px');
            box.height=Math.max(...pair.map(n=>n.offsetHeight));
            box.extra=Math.max(0,...bodies.map((n,k)=>n.scrollWidth-widths[k]));
            continue;
          }
          if(next<.43)break;
          zoom=next;
          bodies.forEach((body,k)=>{
            body.style.width=((widths[k]-Math.max(0,box.extra)-2)/zoom)+'px';
            body.style.zoom=zoom;
          });
          for(const body of bodies){
            const r=body.shadowRoot||body;
            lettermaat(r);
            lettermaat(r,true);
          }
          box.height=Math.max(...pair.map(n=>n.offsetHeight));
          box.extra=Math.max(0,...bodies.map((n,k)=>Math.ceil(n.scrollWidth*zoom-widths[k])));
        }
      }
      let {height,extra}=box;
      const scale=wide&&extra>2?710/(710+extra):1;
      const body=current.querySelector(':scope > .daily-language-body,:scope > .native,:scope > .exercises');
      const bodyHeight=body?.offsetHeight,bodyWidth=body?.offsetWidth;
      const over=(wide?lower:y[colChoice])+Math.ceil(height*scale)-bottom;
      if(!hole && over>0 && page.querySelector('.day-slot')){
        if(!compactPages&&state.space!=='Ruim'&&over<=20+page.querySelectorAll('.day-slot').length*12){
          nearMisses.add(sheets.childElementCount);
        }
        fresh();
        for(const el of pair)page.append(el);
        height=Math.max(...pair.map(el=>el.offsetHeight));
      }
      pair.forEach(el=>el.remove());
      const col=hole?.col??(wide?Number(y[1]>y[0]):b.dailyColumn??Number(y[1]<y[0]));
      const top=hole?.top??y[col];
      if(wide && y[1-col]+gap<top)holes.push({col:1-col,top:y[1-col],bottom:top-gap});
      const factor=Math.min(scale,(bottom-top)/height);
      const slot=document.createElement('div');
      slot.className='day-slot';
      slot.style.left=(!wide&&col?404:42)+'px';
      slot.style.top=top+'px';
      slot.style.width=(wide?710:348)+'px';
      slot.style.height=Math.ceil(height*factor)+'px';
      if(factor<1){
        // Houd de instructie even groot als alle andere opdrachten.
        if(body && bodyHeight>height*(1-factor)){
          const ratio=Math.max(.1,(bodyHeight-height*(1-factor)-2)/bodyHeight);
          body.style.width=bodyWidth+'px';
          body.style.zoom=ratio*(Number(body.style.zoom)||1);
        }else current.style.zoom=factor;
      }
      // Ook het zichtbare kader volgt de grootste van werkblad en sleutel.
      current.style.minHeight=(Math.ceil(height*factor)/(Number(current.style.zoom)||1))+'px';
      slot.append(current);
      page.append(slot);
      for(const canvas of current.querySelectorAll('canvas'))canvas.dagTeken?.();
      if(solved && b.dailyLanguage)DagelijkseTaal.showKey(current);
      if(solved&&b.type===0){
        // De opgeslagen lijnen gebruiken de coördinaten van de aparte tool.
        // Behoud de koppels en leg de uiteinden op de afgedrukte stippen.
        const root=current.querySelector('.native').shadowRoot;
        for(const svg of root.querySelectorAll('.gi4-connect-solution-svg')){
          const lines=[...svg.querySelectorAll('line')],box=svg.getBoundingClientRect();
          const dots=side=>[...svg.parentElement.querySelectorAll('.gi4-connect-dot.'+side)];
          const left=dots('left'),right=dots('right');
          if(!box.width||!box.height||left.length!==lines.length||right.length!==lines.length)continue;
          for(const [k,points] of [[1,left],[2,right]]){
            const sorted=lines.slice().sort((a,b)=>a.getAttribute('y'+k)-b.getAttribute('y'+k));
            sorted.forEach((line,i)=>{
              const dot=points[i].getBoundingClientRect();
              line.setAttribute('x'+k,(dot.left+dot.width/2-box.left)*svg.viewBox.baseVal.width/box.width);
              line.setAttribute('y'+k,(dot.top+dot.height/2-box.top)*svg.viewBox.baseVal.height/box.height);
            });
          }
        }
      }
      if(hole){hole.top=top+Math.ceil(height*factor)+gap;return}
      y[col]=top+Math.ceil(height*factor)+gap;
      if(wide)y[1-col]=y[col];
    });
    for(const sheet of sheets.children)alignSlots(sheet,sheet.dayLimits.bottom,sheet.dayLimits.gap);
    if(nearMisses.size){
      // Tweede poging met kleinere randen, zonder de oefeningen te schalen.
      const original=[...sheets.children];
      const counts=pages=>pages.map(p=>p.querySelectorAll('.day-slot').length);
      const before=counts(original);
      arrange(index,nearMisses);
      const after=counts([...sheets.children]);
      const first=before.findIndex((n,i)=>n!==after[i]);
      if(after.length>before.length||(after.length===before.length&&(first<0||after[first]<before[first]))){
        sheets.replaceChildren(...original);
      }
    }
    $('sheet').classList.toggle('active',!answers);
    $('answers').classList.toggle('active',answers);
    fit();
  }
  function numberPages(){
    const pages=[...sheets.children];
    pages.forEach((page,i)=>{
      const footer=page.querySelector('.paperfoot span:last-child');
      if(footer)footer.textContent=page.dataset.face+'   ·   '+(i+1)+' / '+pages.length;
    });
    return pages.length;
  }
  render=()=>{
    if(document.querySelector('dialog[role=status][open]')){
      const original=state,all=[];
      const duplex=visible().some(i=>daySheet(i).blocks.length && daySheet(i).sides===2);
      try{
        for(const i of visible()){
          state=i===active?original:days[i].sheet;
          if(!state.blocks.length)continue;
          arrange(i);
          if(sheets.childElementCount>(state.sides||1))throw Error(names[i]+' is te vol. Pas eerst de vakken aan.');
          if(duplex && all.length%2){
            const blank=document.createElement('article');
            blank.className='page';
            all.push(blank);
          }
          all.push(...sheets.children);
        }
      }finally{state=original}
      sheets.replaceChildren(...all);kaderWeergave();
      numberPages();
      return;
    }
    arrange(active);kaderWeergave();
    const n=numberPages(),count=state.blocks.length;
    if(count)for(const page of sheets.children)page.setAttribute('aria-label',names[active]+' · '+page.dataset.face);
    targets.children[1].hidden=!count||count===1;
    const filled=visible().filter(i=>daySheet(i).blocks.length).length;
    $('status').textContent=names[active]+' · '+count+(count===1?' vak':' vakken')+' · '+(count?n:0)+(count&&n===1?' kant':' kanten')+'  |  Download · '+filled+(filled===1?' dag':' dagen');
    sides.value=state.sides||1;
    days[active].pages=count?n:0;
    const problems=visible().filter(i=>days[i].pages>(daySheet(i).sides||1));
    const duplex=visible().some(i=>daySheet(i).blocks.length && daySheet(i).sides===2);
    $('downloadTitel').textContent=duplex?'Druk dubbelzijdig af langs de lange zijde':'Wat wil je downloaden?';
    warning.hidden=!problems.length;
    if(problems.length){
      warning.textContent=problems.includes(active)?
        (state.sides===2?'Beide kanten zijn vol. Verplaats of verklein een vak.':'De voorkant is vol. Kies voor- en achterkant of verklein een vak.')+' Alles blijft zichtbaar.':
        'Pas eerst de indeling aan op '+problems.map(i=>names[i].toLowerCase()).join(', ')+'.';
    }
    const smal=[...sheets.querySelectorAll('[data-pas-op]')];
    if(smal.length){
      const ids=[...new Set(smal.map(n=>n.querySelector('.num')?.textContent||Number(n.dataset.block)+1))];
      warning.textContent=(warning.hidden?'':warning.textContent+' ')+'Vak '+ids.join(', ')+': '+(smal.some(n=>n.dataset.pasOp==='maat')?'kies Bladbreed om de meetmaat te behouden.':'de inhoud wordt klein. Kies eventueel Bladbreed of minder oefeningen.');
      warning.hidden=false;
    }
    $('print').disabled=!filled||!!problems.length;
    copy.disabled=!count;
    tabs.replaceChildren(...visible().map(i=>{
      const button=document.createElement('button');
      const amount=daySheet(i).blocks.length;
      button.title=dateFor(i);
      button.classList.toggle('over-limit',problems.includes(i));
      button.textContent=names[i].slice(0,2);
      if(amount)button.insertAdjacentHTML('beforeend','<small>'+amount+'</small>');
      button.setAttribute('aria-label',names[i]+', '+amount+(amount===1?' vak':' vakken'));
      button.classList.toggle('active',i===active);
      button.setAttribute('aria-pressed',String(i===active));
      button.onclick=()=>select(i);
      return button;
    }));
  };
  start.onchange=()=>{
    start.value=monday(start.value?new Date(start.value+'T12:00:00'):new Date());
    render();
  };
  total.onchange=free.onchange=()=>{
    length=Number(total.value);
    free.parentElement.hidden=length===5;
    if(!visible().includes(active))select(visible()[0]);
    else render();
  };
  document.querySelector('footer span:last-child').textContent='Sleep de opdrachtzin of kies Vak aanpassen.';
  $('empty').lastChild.textContent='Dag wissen';
  $('empty').onclick=()=>replace({...state,title:'Dagelijkse Kost',blocks:[]},names[active]+' leegmaken?');
  $('title').onchange=e=>layoutChange('title',e.target.value.trim()||'Dagelijkse Kost');
  $('sample').lastChild.textContent='Voorbeelddag laden';
  $('sample').onclick=async()=>{
    const day=active,clock=await Klok.example();
    if(day!==active)return;
    clock.count=clock.source.data.tijden.length;
    const sums={...block(1,2),count:6,dailyWidth:'wide'};
    replace({...state,title:'Dagelijkse Kost',blocks:[sums,{...clock,dailyWidth:'wide'},{...block(2,2),count:8,dailyWidth:'wide'}]},'Voorbeeld laden op '+names[active].toLowerCase()+'?');
  };
  state=days[0].sheet;
  render();
})();

// Geef de bron al vóór de paginaverdeling de echte schrijfruimte.
// De vraag en de sleutel gebruiken dezelfde maat, ook bij een leeg antwoord.
function dagKalenderRuimte(row,data,j){
  const key=data.type;
  const schrijf=(line,long=false)=>{
    if(!line)return;
    Object.assign(line.style,{display:'flex',alignItems:'flex-end',width:'100%',minWidth:'0',
      maxWidth:long?'none':'82mm',height:'9mm',boxSizing:'border-box',fontSize:'16px',
      borderBottom:'1.5px solid #333',flex:'none'});
  };
  if(row.matches('.oef-rij')){
    const [nummer,vraag,lijn]=row.querySelectorAll(':scope > span');
    if(!lijn)return;
    const antwoord=String(data.oefeningen[j].antwoord);
    const kort=key!=='dagen'&&/^(?:[0-9]{1,4}|ja|nee)$/i.test(antwoord.trim());
    Object.assign(row.style,{display:'grid',gridTemplateColumns:kort?'18px minmax(0,1fr) 30mm':'18px minmax(0,1fr)',
      alignItems:kort?'center':'start',rowGap:'0',paddingBottom:'10px'});
    nummer.style.gridColumn='1';
    vraag.style.gridColumn='2';
    lijn.style.gridColumn=kort?'3':'2';
    schrijf(lijn,antwoord.length>12);
    if(antwoord.length>15){
      const extra=document.createElement('span');
      extra.style.gridColumn='2';
      schrijf(extra,true);
      lijn.after(extra);
      lijn.style.marginBottom='2mm';
    }
  }else if(key==='kalender'&&row.matches('.eigen')){
    row.style.display='block';
    row.style.marginTop='8px';
    row.style.paddingBottom='9px';
    schrijf(row.querySelector('.antwoord'),true);
  }else if(key==='tellen'){
    const line=row.querySelector('.antwoord');
    schrijf(line,true);
    if(line)line.style.marginBottom='10px';
    if(data.eenheid==='gemengd'&&line){
      const extra=document.createElement('span');
      schrijf(extra,true);
      line.after(extra);
    }
  }
}
