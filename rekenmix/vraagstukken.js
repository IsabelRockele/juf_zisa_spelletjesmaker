const Vraagstukken=(()=>{
  const el=id=>document.getElementById(id);
  const frame=el('vsEditor'),ok=el('vsKlaar'),tip=el('vsTip');
  const css=bundelSjabloon.match(/<style>([\s\S]*?)<\/style>/)[1];
  const stijl=new CSSStyleSheet();
  stijl.replaceSync(css.replaceAll(':root',':host')+`
    :host{display:block;color:#233649;font:16px "Segoe UI",sans-serif;overflow-wrap:anywhere}
    .vs-kaart{position:relative;margin:0 0 8px;break-inside:avoid}
    .vs-kaart-tekst{padding-right:20px}
    .vs-antw-tekst{font-size:14px}
    .vs-bew-lijn.ingevuld,.vs-antw-tekst.ingevuld{color:#087553;font-weight:700;white-space:pre-line}
    .vs-bew-lijn.ingevuld{font-size:13px;margin-bottom:6px;min-height:18px}
    .vs-kaart .vs-antwoordzin-rij{width:100%;max-width:none;margin-top:16px}
    .vs-kaart :is(.vs-antw-label,.vs-antw-tekst,.vs-bew-label,.vs-schema-label){font-size:14pt;line-height:1.35}
    .vs-kaart .vs-schema-label{font-weight:600;text-transform:none;color:#222}
    .vs-kaart .vs-schema-zone.naast{width:100%;max-width:none;flex-wrap:wrap;gap:14px 24px;align-items:flex-start}
    .vs-kaart .naast .vs-rooster{width:fit-content}
    .vs-kaart .naast .vs-schema-rechts{flex:1 1 255px;width:auto}
    .vs-kaart .naast .vs-bewerking-blok{width:100%;max-width:none;margin:0}
    .vs-kaart .naast .vs-bew-label{margin-bottom:0}
    .vs-kaart .naast .vs-bew-lijn{width:100%;height:auto;min-height:12mm;margin:0;display:flex;align-items:flex-end;font-size:14pt;line-height:1.35}
    .vs-schema-rechts{min-width:0;flex-shrink:1}
    .vs-cijfer-stappen{flex-wrap:wrap}
    .wis{position:absolute;right:5px;top:6px;border:1px solid #edcccc;border-radius:50%;width:23px;height:23px;background:white;color:#ae3232;cursor:pointer}
    @media print{.wis{display:none!important}}
  `);
  const teksten={vraagstuk:'Vraagstuk',antwoordzin:'Antwoordzin met invulruimte',berekening:'Bewerking voor de oplossingen',oplossing:'Volledige antwoordzin'};
  const editor=`<style>
    html,body{height:auto;overflow:auto;display:block;background:white}
    #tab-vraagstukken{display:block;padding:10px 14px 18px;overflow:visible}
    #vs-kaart-tafels{display:none!important}
    #vs-val-niveau,#vs-val-schema{max-width:180px}
    .vs-acc-waarde{max-width:145px}
    #tab-vraagstukken p{margin:8px 0}
    #vs-accordeon select{min-width:0}
    .mixVeld{display:block;font:600 13px "Segoe UI",sans-serif;color:#193e63;margin:9px 0}
    .mixVeld input,.mixVeld textarea{display:block;width:100%;margin-top:5px;padding:8px;border:1px solid #bdd5e4;border-radius:7px;font:14px "Segoe UI",sans-serif;resize:vertical}
    .mixVeld small,p{font:13px/1.45 "Segoe UI",sans-serif;color:#475f72}
    #maak{width:100%;padding:10px;border:none;border-radius:8px;background:#1565c0;color:white;cursor:pointer;font-weight:bold}
    details{padding:10px 0}summary{cursor:pointer;color:#115478;font-weight:600}
  </style>`;
  const script=`
    const App={selecteerRadio(naam,waarde,el){
      document.getElementsByName(naam).forEach(input=>{
        input.checked=input.value===waarde;
        input.closest('label').classList.toggle('geselecteerd',input.checked);
      });
      const input=el.querySelector('input');
      input.dispatchEvent(new Event('change',{bubbles:true}));
    }};
    ${vragenBron.script}
    // Laat de decimalen meteen kiezen wanneer het niveau op kommagetallen staat.
    const sluitNiveau=vsAccSluit;
    vsAccSluit=label=>{
      if(!label.querySelector('input[value="kommagetallen"]'))sluitNiveau(label);
    };
    document.querySelectorAll('label[onclick]').forEach(label=>label.addEventListener('click',e=>e.preventDefault()));
  `;
  let current;
  function close(){current=null;el('vsPaneel').hidden=true}
  el('vsTerug').onclick=()=>library();
  function settings(w){
    const s=w.leesInstellingen();
    s.type100=w.document.getElementById('vs-type100').value;
    return s;
  }
  function snapshot(d){
    const node=d.getElementById('vs-accordeon');
    for(const input of node.querySelectorAll('input')){
      input.setAttribute('value',input.value);input.toggleAttribute('checked',input.checked);
    }
    for(const option of node.querySelectorAll('option'))option.toggleAttribute('selected',option.selected);
    return node.outerHTML;
  }
  function serie(s,n,items=[]){
    const rows=items.slice();
    while(rows.length<n){
      let item;
      for(let i=0;i<30;i++){
        item=LokaleVraag.maak(s,rows);
        if(!rows.some(v=>v.vraagstuk===item.vraagstuk))break;
      }
      rows.push(item);
    }
    return rows.slice(0,n);
  }
  function open(b,index,refresh){
    const session=current={b,index},bron=b.source;
    el('library').hidden=true;document.querySelector('.intro').hidden=true;
    document.body.classList.add('editing');el('vsPaneel').hidden=false;
    el('vsPagina').checked=!!b.newPage;tip.textContent='';
    ok.disabled=true;ok.textContent=index<0?'＋ Voeg toe aan werkblad':'✓ Wijzigingen toepassen';fit();
    frame.onload=()=>{
      if(session!==current)return;
      const w=frame.contentWindow,d=w.document,id=x=>d.getElementById(x);
      const lijst=id('teksten'),aantal=id('aantal');
      if(!bron)w.filterNiveaus('2');
      aantal.value=bron?.items.length||1;
      id('taak').value=bron?b.task:'Lees en los op. Schrijf een antwoordzin.';
      let items=structuredClone(bron?.items||[]),vorige=bron?.s;
      function toon(){
        lijst.replaceChildren();
        items.forEach((v,j)=>{
          const vak=d.createElement('details'),kop=d.createElement('summary');
          kop.textContent='Vraagstuk '+(j+1)+' aanpassen';vak.append(kop);vak.open=items.length===1;
          for(const [key,title] of Object.entries(teksten)){
            const label=d.createElement('label');label.className='mixVeld';label.textContent=title;
            const veld=d.createElement('textarea');veld.rows=key==='vraagstuk'?4:2;
            veld.value=v[key];veld.dataset.key=key;veld.oninput=()=>v[key]=veld.value;
            label.append(veld);vak.append(label);
          }
          lijst.append(vak);
        });
      }
      function genereer(force){
        const s=settings(w);
        if(!aantal.value||!aantal.checkValidity())throw Error('Kies 1 tot 12 vraagstukken.');
        const relevant=({schema,antwoordzin,...rest})=>JSON.stringify(rest);
        if((force&&id('vs-berekening').dataset.eigen!=='ja')||!vorige||relevant(s)!==relevant(vorige)){
          if(id('vs-berekening').dataset.eigen==='ja'){
            items=Array.from({length:+aantal.value},(_,j)=>({vraagstuk:j?'':s.berekening,antwoordzin:'________',oplossing:'',berekening:'',stappen:1}));
          }else items=serie(s,+aantal.value);
        }else if(id('vs-berekening').dataset.eigen==='ja'){
          items=items.slice(0,+aantal.value);
          while(items.length<+aantal.value)items.push({vraagstuk:'',antwoordzin:'________',oplossing:'',berekening:'',stappen:1});
        }else items=serie(s,+aantal.value,items);
        vorige=s;toon();return s;
      }
      function toepassen(force){
        try{
          const s=genereer(force);
          if(items.some(v=>!v.vraagstuk.trim()||!v.oplossing.trim()||!v.berekening.trim())){
            const j=items.findIndex(v=>!v.vraagstuk.trim()||!v.oplossing.trim()||!v.berekening.trim());
            lijst.children[j].open=true;lijst.children[j].scrollIntoView();
            throw Error('Vul voor je eigen vraagstuk ook de bewerking en de oplossing in.');
          }
          const source={s,items:structuredClone(items),html:snapshot(d)};
          const item={...b,task:id('taak').value.trim()||'Lees en los op.',newPage:el('vsPagina').checked,source,count:items.length};
          change(()=>{if(index<0)state.blocks.push(item);else state.blocks[index]=item},index<0?state.blocks.length:index,!refresh);
          if(!refresh){
            index=session.index=-1;
            items=[];vorige=null;toon();tip.textContent='';
            ok.textContent='＋ Voeg toe aan werkblad';el('vsPagina').checked=false;
          }
        }catch(e){tip.textContent=e.message}
      }
      id('vs-berekening').placeholder='Of schrijf hier je eigen vraagstuk…';
      id('vs-berekening').addEventListener('input',e=>e.target.dataset.eigen=e.target.value.trim()?'ja':'nee');
      id('vs-accordeon').addEventListener('click',e=>{
        const knop=e.target.closest('button');
        if(knop&&knop.closest('.vs-acc-blok')?.querySelector('#vs-berekening')){
          id('vs-berekening').dataset.eigen='nee';
          if(knop.getAttribute('onclick')?.includes('_kiesBerekening'))w.vsHideAllSub();
          const type=id('vs-berekening').value.split(' ')[0];
          if(['verschil','rest','totaal'].includes(type)){
            const bewerking=type==='totaal'?'optellen':'aftrekken';
            d.querySelector('[data-bew="'+bewerking+'"]').click();
          }
        }
        queueMicrotask(()=>{
          w.werkBrugtypeBij();w.vsUpdateNiveauZichtbaarheid();
          const s=settings(w);
          if(!id('vs-brug-keuze').style.display&&s.brug!=='met')w.vsSetWaarde('vs-val-niveau',d.querySelector('[name=vs-niveau]:checked').parentNode.textContent.trim()+' · '+(s.brug==='beide'?'Beide':'Zonder brug'));
        });
      });
      id('maak').onclick=()=>{
        try{tip.textContent='';genereer(true);lijst.firstChild.open=true;lijst.scrollIntoView()}catch(e){tip.textContent=e.message}
      };
      session.extra=()=>{
        aantal.value=items.length+1;
        genereer(false);
        lijst.lastChild.open=true;
        lijst.lastChild.querySelector('textarea').focus();
      };
      toon();ok.disabled=false;ok.onclick=()=>toepassen(false);
      if(refresh&&id('vs-berekening').dataset.eigen!=='ja')toepassen(true);
    };
    frame.srcdoc='<!doctype html><html lang="nl"><meta charset="utf-8"><style>'+css+'</style>'+editor+
      '<body><div id="tab-vraagstukken">'+(bron?.html||vragenBron.html)+`
      <label class="mixVeld">Aantal vraagstukken<input type="number" id="aantal" min="1" max="12"></label>
      <label class="mixVeld">Opdrachtzin<input id="taak"></label>
      <button id="maak">Maak een nieuw voorstel</button>
      <p>Je kunt de tekst, de bewerking en het antwoord zelf aanpassen. Verander je de rekenkeuzes, dan krijg je nieuwe verhalen.</p>
      <div id="teksten"></div></div><script>${script}</script></body></html>`;
  }
  function place(b,index,page){
    const {items,s}=b.source;
    function wijzig(j,vernieuw=false){
      try{
        const next=items.slice();

        if(vernieuw){
          const candidate=serie(s,next.length+1,next).at(-1);
          if(!candidate||next.some(item=>item.vraagstuk===candidate.vraagstuk))
            throw Error('Geen ander vraagstuk gevonden met deze keuzes.');
          next[j]=candidate;
        }
        else if(j!=null)next.splice(j,1);
        else if(b.source.html.includes('data-eigen="ja"')){
          configure(b,index);
          frame.addEventListener('load',()=>{
            if(current?.index===index)current.extra();
          },{once:true});
          return;
        }
        else next.push(serie(s,next.length+1,next).at(-1));
        change(()=>{
          if(next.length)state.blocks[index]={...b,count:next.length,source:{...b.source,items:next}};
          else state.blocks.splice(index,1);
        },index,current?.index===-1);
      }catch(e){Bundel.notice(e.message)}
    }
    function start(off){
      const block=makeBlock(b,index),host=block.querySelector('.native'),h=block.querySelector('h3');
      if(off)h.lastElementChild.textContent+=' (vervolg)';
      const add=document.createElement('button');add.className='extraOef';add.textContent='+ Oefening';add.disabled=items.length>=12;
      add.onclick=e=>{e.stopPropagation();wijzig()};h.append(add);
      host.style.pointerEvents='auto';
      const root=host.attachShadow({mode:'open'});root.adoptedStyleSheets=[stijl];page.append(block);
      return {block,root,off};
    }
    const esc=t=>String(t).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
    if(b.newPage&&page.querySelector('.block'))page=makePage();
    let part=start(0);
    items.forEach((v,j)=>{
      const inst={...s,aantalGetallen:v.stappen>1?'3':'2'};
      const kaart=vraagstukKaart({id:'vraag'+j,inst,vraagstuk:v.vraagstuk,antwoordzin:answers?v.oplossing:s.antwoordzin==='leeg'?'':v.antwoordzin},answers,esc).querySelector('.vs-kaart');
      if(!answers&&v.schrijfMm&&s.antwoordzin!=='leeg'&&!b.source.html.includes('data-eigen="ja"')){
        const zin=kaart.querySelector('.vs-antw-tekst');
        if(zin&&/_{3,}/.test(zin.textContent)){
          zin.replaceChildren(...zin.textContent.split(/(_{3,})/).map(deel=>{
            if(!deel.startsWith('___'))return deel;
            const lijn=document.createElement('span');
            lijn.style.cssText='display:inline-block;max-width:100%;height:8mm;border-bottom:1px solid #456581;width:'+v.schrijfMm+'mm';
            return lijn;
          }));
        }
      }
      if(answers){
        const lijnen=kaart.querySelectorAll('.vs-bew-lijn'),stappen=v.berekening.split('\n');
        lijnen.forEach((lijn,k)=>{
          lijn.classList.add('ingevuld');
          lijn.textContent=k===lijnen.length-1?stappen.slice(k).join('\n'):stappen[k]||'';
        });
        kaart.querySelector('.vs-antw-tekst')?.classList.add('ingevuld');
      }
      const del=document.createElement('button');del.className='wis';del.textContent='×';del.title='Verwijder vraagstuk '+(j+1);
      del.onclick=e=>{e.stopPropagation();wijzig(j)};kaart.append(del);
      if(!b.source.html.includes('data-eigen="ja"'))mixVernieuw(del,()=>wijzig(j,true),33);
      const zone=kaart.querySelector('.vs-schema-zone');
      const right=zone?.querySelector('.vs-schema-rechts');
      const calc=zone?.querySelector('.vs-schema-links .vs-bewerking-blok');
      if(calc&&right&&!right.childElementCount&&zone.querySelector('.vs-rooster')){
        right.append(calc);zone.classList.add('naast');
      }
      part.root.append(kaart);
      MixTekst.pasAan(kaart);
      if(volgensBlad(part.block.offsetTop+part.block.offsetHeight>1058&&(j>part.off||page.querySelector('.block')!==part.block))){
        kaart.remove();if(j===part.off)part.block.remove();
        page=makePage();part=start(j);part.root.append(kaart);
      }
    });
    return page;
  }
  return {open,close,place};
})();
