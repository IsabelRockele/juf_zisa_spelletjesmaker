// Volledige zijbalk en preview uit de lokale Bundel bewerkingen.
// De zijbalk draait in een eigen document om de CSS en globale namen te scheiden.
const Bundel = (() => {
  const chapters = {
    optellen:'Optellen', aftrekken:'Aftrekken', gemengd:'Gemengd', maal:'Vermenigvuldigen', deel:'Delen',
    brug:'Herken de brug', splits:'Splitsingen', halveren:'Halveren en verdubbelen',
    rekenrelaties:'Rekenrelaties', komma:'Kommagetallen', schatten:'Schatten',
    breuken:'Breuken', percentages:'Percentages', rekentaal:'Rekentaal', vraagstukken:'Vraagstukken met schema’s',
    tafels:'Tafels oefenen', 'tafels-inzicht':'Tafels begrijpen'
  };
  const editorCSS = `
    .preview-zone {position:fixed;left:-4000px;top:0;width:720px;visibility:hidden}
    .sidebar {width:100%;border:0}
    .sidebar-tabs,.tabs-scroll-hint,.bundel-info{display:none!important}
    .sidebar-content{padding:10px 14px 20px;scroll-padding-bottom:70px}
    .sidebar-content>.btn-toevoegen,.sidebar-content>.voeg-toe-knop{
      position:sticky;bottom:0;z-index:10;background:#087971!important;color:white;
      box-shadow:0 6px 0 6px white,0 -4px 14px #18365120
    }
    .toast {white-space:normal;max-width:95%;width:max-content;pointer-events:none;bottom:70px}
    .config-kaart{max-width:100%}
    #tafel-voorbeeld-dialog{max-width:98vw;margin:auto}
  `;
  let current, position;
  const css = new CSSStyleSheet();
  const baseCSS=bundelSjabloon.match(/<style>([\s\S]*?)<\/style>/)[1];
  css.replaceSync(baseCSS.replaceAll(':root',':host').replaceAll('body.toont-oplossingen','.toont-oplossingen')+`
    .rt-invulhokje{display:inline-flex!important;justify-content:center;align-items:center;width:auto!important;min-width:12mm!important;min-height:9mm!important;vertical-align:middle;color:#076447}
    .rt-oef-rij{min-height:14mm;align-items:center}
    :host{display:block;color:#233649;font:16px "Segoe UI",sans-serif;print-color-adjust:exact}
    .preview-blok{border:none!important;margin:0!important;box-shadow:none;background:white;overflow:visible}

.somgroep .oefening-item:is(.tot20-oefening,.tot100-oefening){border:1px solid #b4c8e1!important;border-radius:7px!important;box-sizing:border-box}
.somgroep .sommodel{border-color:#df9e32!important;outline:1px solid #df9e32}
.zonder-somkaders .somgroep .oefening-item:not(.bk-voorbeeld,.tussenstappen-voorbeeld,.comp-voorbeeld,.trans-voorbeeld,.eerst10-voorbeeld,.sommodel){border-color:transparent!important;box-shadow:none!important;outline:none!important}
.brug-ring{display:none}
.toont-oplossingen .brug-ring,.bk-voorbeeld .brug-ring,.brug-model .brug-ring,.tussenstappen-voorbeeld .brug-ring{display:block}
.brug-model :is(.splits-vak,.antwoord-vak){display:inline-flex;align-items:center;justify-content:center}

.oefening-hulp.tot20-aftrekken-lijnen .hulp-som-rij{align-items:baseline}
.oefening-hulp.tot20-aftrekken-lijnen .tussenstappen-eerste-lijn{height:auto;min-height:1.15em;line-height:1.15;padding-bottom:2px}
.oefening-hulp.tot20-aftrekken-lijnen .tussenstappen-eerste-lijn:empty::before{content:'\\00a0'}

    .preview-blok-body{padding:0!important}
    .preview-blok-header,.preview-blok-footer,.opdrachtzin-wrapper,button{display:none!important}
    img{max-width:100%}
    .oefening-item{break-inside:avoid}
    .cijferen-grid,.cijferen-grid-3{color:var(--tekst);font:16px "Segoe UI",system-ui,sans-serif}
    /* Houd bij afdrukken dezelfde rijindeling als bij het pagineren op het scherm. */
    .oefeningen-grid.cijferen-grid,.oefeningen-grid.cijferen-grid-3{grid-template-columns:repeat(var(--cijfer-kolommen,3),1fr)}
    .oefeningen-grid.hulp-grid{grid-template-columns:repeat(2,minmax(0,1fr))}
    .oefening-hulp:has(.hulp-schrijflijnen){min-height:39mm!important}
    .oefening-hulp:has(.schrijflijn:nth-child(3)){min-height:51mm!important}
    .oefening-hulp .hulp-schrijflijnen{top:9mm;gap:0}
    .hulp-schrijflijnen .schrijflijn{height:12mm!important;line-height:16mm;margin:0!important;white-space:nowrap}
    .toont-oplossingen .oefening-hulp [data-antwoord]{color:#006100;font-weight:700}
    .oefening-hulp :is(.splits-vak,.splits-vak-groot,.antwoord-vak):not(:empty){display:flex;align-items:center;justify-content:center}
    .toont-oplossingen .oefening-hulp :is(.splits-vak,.splits-vak-groot,.antwoord-vak){background:#c6efce;border-color:#00a650}
    .mixDel{display:block!important;position:absolute;top:3px;right:3px;z-index:5;pointer-events:auto;
      border:1px solid #e8bec0;border-radius:50%;width:24px;height:24px;padding:0;background:#fff5f5;color:#ad2834;font:bold 18px Arial;cursor:pointer}
    @media (hover:hover){.mixDel{opacity:0}:host(:hover) .mixDel,.mixDel:focus{opacity:1}}
    @media print{.mixDel{display:none!important}}
  `);
  function close(){
    current=null;
    $('bundle').hidden=true;
    document.body.classList.remove('editing');
    $('editor').replaceChildren();
  }

  // De originele keuzeknoppen beheren ook interne variabelen. Speel de
  // keuzes opnieuw af in een schone zijbalk bij aanpassen of vernieuwen.
  function pathTo(el){
    const path=[];
    while(el && !el.id){
      path.unshift(Array.prototype.indexOf.call(el.parentElement.children,el));
      el=el.parentElement;
    }
    return {id:el.id,path};
  }
  function replay(doc,step){if(step.event==='dayClear')return DagKeuzes.clear(doc,step.kind);
    let el=doc.getElementById(step.id);
    for(const n of step.path)el=el?.children[n];
    if(!el)throw Error('Kies de instellingen opnieuw. De oorspronkelijke keuze is gewijzigd.');
    if(step.event==='click')el.click();
    else{
      el.value=step.value;
      el.dispatchEvent(new doc.defaultView.Event(step.event,{bubbles:true}));
    }
  }
  function record(doc,session){
    for(const event of ['click','input','change'])doc.addEventListener(event,e=>{
      if(session.replaying||session.busy||e.target.closest('.gi-voorbeeldknop,.gi-monster'))return;
      const el=e.target;
      if(!el.closest(session.getal?'.sidebar,#sheet':'.sidebar-content'))return;
      if(session.getal&&el.closest('.sidebar-footer,#sheet .sheetHeader')&&!el.closest('#btnClearSheet'))return;
      if(!e.isTrusted && !doc.defaultView.frameElement.hasAttribute('data-controle'))return;
      const check=el.matches('input[type=radio],input[type=checkbox]');
      if(event==='click'){
        if(session.getal && !el.closest('input,label,button,summary,[onclick],.sidebar-tab'))return;
        if(el.matches('select,option,textarea,input:not([type=checkbox]):not([type=radio])'))return;
        if(check && el.closest('label') && e.detail===0 && session.lastLabel===el.closest('label')){
          session.lastLabel=null;
          return;
        }
        session.lastLabel=check?null:el.closest('label');
        if(el.closest('[onclick*="vergroot"]'))return;
      }else if(check||!el.matches('input,textarea,select'))return;
      const target=event==='click'&&!check?el.closest('button,label,summary,[onclick]')||el:el;
      const step={...pathTo(target),event};
      if(event!=='click')step.value=el.value;
      session.steps.push(step);
    },true);
  }
  function cleanSnapshot(doc){
    const source=doc.querySelector('#preview-inhoud .preview-blok');
    if(!source)throw Error('Dit blok heeft geen afdrukvoorbeeld.');
    const node=source.cloneNode(true);
    for(const svg of node.querySelectorAll('.bk-grid > div > svg')){
      const vb=svg.viewBox.baseVal;
      if(vb.width)svg.style.maxWidth=Math.round(vb.width*1.12)+'px';
    }
    node.querySelectorAll('.btn-del-oef,[onclick*="App.verwijderOefening"]').forEach(button=>{
      const idx=button.getAttribute('onclick')?.match(/,\s*(\d+)\s*\)/)?.[1];
      if(idx!=null)button.parentElement.dataset.mixIndex=idx;
    });
    node.querySelectorAll('button,.bk-opties,.preview-blok-header,.preview-blok-footer,.opdrachtzin-wrapper,script').forEach(el=>el.remove());
    node.querySelectorAll('*').forEach(el=>{
      for(const attr of [...el.attributes])if(attr.name.startsWith('on'))el.removeAttribute(attr.name);
    });
    node.querySelectorAll('.tussenstappen-voorbeeld :is(.splits-vak,.splits-vak-groot)[data-antwoord]').forEach(n=>{
      if(!n.textContent&&n.dataset.antwoord!=='undefined')n.textContent=n.dataset.antwoord;
    });
    return node.outerHTML;
  }
  function consume(session,win,blocks,renderOriginal){
    if((!session.adjust&&session!==current)||session.busy)return;
    session.busy=true;
    const doc=win.document,preview=win.DKRekenPreview;
    const capture=preview.render;
    const stay=!session.adjust&&!session.refresh;
    try{
      const data=structuredClone(blocks);
      // Houd de antwoordweergave en opgaven strikt bij hetzelfde gegenereerde blok.
      preview.render=renderOriginal;
      const old=session.block;
      const unchanged=data.length===1 && data[0].oefeningen.length===old.count && !session.adjust && old.source && !session.refresh && JSON.stringify(old.source.steps)===JSON.stringify(session.steps)
        && old.source.graad===session.graad && old.source.chapter===session.chapter;

        if(session.refresh && old.count>0 && data.length===1 && data[0].oefeningen.length>old.count){
          data[0].oefeningen.length=old.count;
          if(data[0].config)data[0].config.aantalOefeningen=old.count;
        }
        const items=unchanged?[{...old}]:data.map(block=>{
        renderOriginal([block]);
        const sheet=cleanSnapshot(doc);
        // Voor een leeg leerlingrooster bevat de bron-HTML geen operanden.
        // Teken dezelfde getallen opnieuw in het ingevulde schema voor de sleutel.
        if(block.bewerking==='cijferen'&&block.config.invulling==='leeg'){
          renderOriginal([{...block,config:{...block.config,invulling:'ingevuld'}}]);
        }
        preview.toggleOplossingen();
        // De bron plant dit ook in na een volledige heropbouw. Onze kopie
        // gaat meteen naar de A4-weergave en moet dan al ingevuld zijn.
        doc.querySelectorAll('#preview-inhoud [data-antwoord]').forEach(node=>{
          if(!node.children.length&&!node.textContent.trim()&&node.dataset.antwoord!=='undefined')
            node.textContent=node.dataset.antwoord;
        });
        doc.querySelectorAll('#preview-inhoud .rt-oef-rij').forEach((row,i)=>{
          const field=row.querySelector('.rt-invulhokje');
          const value=block.oefeningen[i]?.antwoord;
          if(field&&value!=null)field.textContent=String(value).replace('.',',');
        });
        const solution=cleanSnapshot(doc);
        preview.toggleOplossingen();
        let alternatief;
        if(CijferNotatie.relevant(block)){
          const notatie=block.config.notatie==='ijsberg'?'gewoon':'ijsberg';
          renderOriginal([{...block,config:{...block.config,invulling:'ingevuld',notatie}}]);
          preview.toggleOplossingen();
          alternatief=cleanSnapshot(doc);
          preview.toggleOplossingen();
        }
        return {
          type:old.type,grade:old.grade,
          count:block.oefeningen.length,task:block.opdrachtzin||'Los op.',
          source:{graad:session.graad??old.source?.graad,chapter:session.chapter,steps:session.steps.slice(),sheet,solution,alternatief,data:block,adjusted:!!session.adjust}
        };
      });

        if(session.adjust){
          for(const key of ['dailyTitle','dailyNumber','dailyWidth','dailyColumn','dailyExercisesPerRow']){
            if(Object.hasOwn(old,key))items[0][key]=old[key];
          }
        }
        items[0].newPage=session.adjust?old.newPage:$('startPage').checked;
      const idx=session.index<0?state.blocks.length:session.index;
      change(()=>state.blocks.splice(idx,session.index<0?0:1,...items),idx,stay||!!(session.adjust&&current?.index<0&&items[0].count));
      if(stay){
        // De volgende klik voegt een nieuw blok toe. Bewaar de keuzes, niet de vorige toevoegklik.
        session.index=-1;
        session.block=block(old.type,old.grade);
        session.steps.pop();DagKeuzes.next(doc,'rekenen',session);
        $('startPage').checked=false;
        doc.querySelectorAll('.sidebar-content > .btn-toevoegen,.sidebar-content > .voeg-toe-knop')
          .forEach(btn=>btn.textContent='＋ Voeg toe aan werkblad');
        $('bundleError').textContent='';
      }
    }catch(error){
      if(session.adjust)notice(error.message);
      $('bundleError').textContent=error.message;
      console.error(error);
    }finally{
      if(stay){
        preview.render=capture;
        session.pending=[];
        session.busy=false;
      }
    }
  }
  function start(session,steps){
    const frame=document.createElement('iframe');
    const cijferen=session.chapter==='cijferen';
    frame.title=cijferen?'Werkblad Cijferen':'Keuzes uit Bundel bewerkingen';
    $('bundleError').textContent='';
    frame.onload=()=>{
      if(session!==current||!frame.isConnected)return;
      const win=frame.contentWindow,doc=frame.contentDocument;
      try{
        const preview=win.DKRekenPreview;
        if(!preview||!win.RekenbundelShared)throw Error('De lokale bundel kon niet geladen worden.');
        position=preview.positioneerBlok;
        const original=preview.render;
        doc.querySelector('[data-g="'+session.graad+'"]').click();
        const tab=doc.querySelector('.tab-'+session.chapter);
        if(!tab)throw Error('Dit onderdeel is niet beschikbaar.');
        tab.click();
        if(session.chapter==='vraagstukken'){
          const pane=doc.querySelector('#tab-vraagstukken');
          const menu=pane.querySelector('.g-methode,.t-menu,.bb-menu');
          if(!menu)throw Error('Kies een graad voor de vraagstukken.');
          const buttons=menu.querySelectorAll('button');
          buttons[session.graad===3?1:0].style.setProperty('display','none','important');
          buttons[session.graad===3?0:1].click();
          if(session.graad===1)menu.style.setProperty('display','none','important');
        }DagKeuzes.clear(doc,'rekenen');
        if(cijferen){
          // Een eerder gekozen brug over nul mag niet ongemerkt actief blijven bij optellen.
          const panel=doc.getElementById('tab-cijferen');
          panel.addEventListener('click',event=>{
            const radio=event.target.closest('label')?.querySelector('input');
            if(radio?.name==='cijfer-bewerking'&&radio.value!=='aftrekken'&&
              panel.querySelector('[name="cijfer-brug"][value="over_nul"]:checked')){
              panel.querySelector('[name="cijfer-brug"][value="beide"]').closest('label').click();
            }
          });
        }
        if(!steps.length&&['optellen','aftrekken','gemengd'].includes(session.chapter)){
          const limit=[20,100,1000,10000,10000,10000][session.block.grade-1];
          const group=session.chapter==='gemengd'?'gem-niveau':'niveau';
          const chip=doc.querySelector('input[name="'+group+'"][value="'+limit+'"]')?.closest('label');
          if(chip&&!chip.closest(".g-weg"))steps.push({...pathTo(chip),event:'click'});
        }
        session.steps=steps;
        session.replaying=true;
        const add=doc.querySelectorAll('.sidebar-content > .btn-toevoegen,.sidebar-content > .voeg-toe-knop');
        add.forEach(el=>el.textContent=session.index<0?'＋ Voeg toe aan werkblad':'✓ Wijzigingen toepassen');
        record(doc,session);
        preview.render=data=>{
          if(!data.length)return original(data);
          // Halveren en verdubbelen kan in één actie meerdere blokken maken.
          const block=win.RekenbundelShared.getLaatsteBlok();
          if(!block)return;
          (session.pending??=[]).push(block);
          if(session.pending.length===1)queueMicrotask(()=>consume(session,win,session.pending,original));
        };
        const run=steps.slice();
        const labelButtons=()=>{
          for(const btn of doc.querySelectorAll('.btn-toevoegen,.voeg-toe-knop')){
            const text=session.index<0?'＋ Voeg toe aan '+(typeof DagKeuzes==='undefined'?'werkblad':'vak'):'✓ Wijzigingen toepassen';
            if(btn.textContent!==text)btn.textContent=text;
          }
        };
        labelButtons();
        new win.MutationObserver(labelButtons).observe(doc.querySelector('.sidebar'),{childList:true,subtree:true});
        const submit=session.refresh?run.pop():null;
        if(typeof DagKeuzes!=='undefined'){
          const initAantal=()=>{
            for(const select of doc.querySelectorAll('[data-t="aantal"],[data-b="aantal"]')){
              if(select.dataset.kort||![...select.options].some(o=>o.value==='2'))continue;
              select.dataset.kort='1';
              select.value=doc.querySelector('[data-b="maalvorm"]')?.value==='vraagstukken'?'1':'2';
              select.dispatchEvent(new win.Event('change',{bubbles:true}));
            }
          };
          initAantal();
          doc.addEventListener('click',initAantal);
          doc.addEventListener('change',e=>{
            if(e.target.dataset.b==='maalvorm')win.queueMicrotask(initAantal);
          },true);
          doc.addEventListener('change',initAantal);
        }

        {
          for(const input of doc.querySelectorAll('[id^="inp-aantal"],#rr-aantal,#rt-aantal')){
            const n=session.block.type===3?'2':'4';
            if(input.options && ![...input.options].some(o=>o.value===n))input.add(new win.Option(n,n),0);
            input.value=n;
            input.dispatchEvent(new win.Event('change',{bubbles:true}));
          }
        }
        for(const step of run)replay(doc,step);
        if(session.block.source?.chapter===session.chapter){
          const field=[...doc.querySelectorAll('[id^="inp-aantal"],#rr-aantal,#rt-aantal')].find(el=>el.offsetHeight>0);
          const count=String(session.block.count);
          if(field){
            if(field.options&&![...field.options].some(o=>o.value===count))field.add(new win.Option(count,count));
            field.value=count;
          }
        }
        if(session.chapter==='halveren'&&session.block.source?.chapter==='halveren'){
          for(const input of doc.querySelectorAll('[name="hv-type"]'))
            input.checked=input.value===session.block.source.data.config.type;
        }
        session.replaying=false;
        frame.dataset.ready='true';
        if(submit){session.replaying=true;replay(doc,submit);session.replaying=false}
      }catch(err){
        $('bundleError').textContent=err.message;
        console.error(err);
      }
    };
    frame.srcdoc=bundelSjabloon.replace('/rekenbundel/gemengd-hulp.js','/dagelijkse-kost/gemengd-hulp.js').replace('</head>','<style>'+(cijferen?cijferCSS:'')+editorCSS+'</style></head>');
    $('editor').replaceChildren(frame);
  }
  function open(block,index,refresh=false){
    $('settings').hidden=true;$('library').hidden=true;
    document.querySelector('.intro').hidden=true;
    $('bundle').hidden=false;document.body.classList.add('editing');
    $('bundle').parentElement.scrollTop=0;
    $('startPage').checked=!!block.newPage;
    const cijferen=block.type===3;
    $('quick').style.display=cijferen?'none':'';
    $('chapter').parentElement.style.display=cijferen?'none':'';
    $('cijferTitel').hidden=!cijferen;
    let chapter=block.source?.chapter||(cijferen?'cijferen':block.type===2?'tafels':index>=0&&block.mode===0?'gemengd':'optellen');
    const select=$('chapter');
    const grades=$('mixGraad');
    grades.value=String(block.source?.graad??(block.grade?Math.ceil(block.grade/2):block.source?0:1));
    if(block.type===2&&grades.value==='3')grades.value='2';
    grades.querySelector('[value="3"]').disabled=block.type===2;
    function lijst(){
      const g=Number(grades.value);
      select.replaceChildren();
      if(cijferen)select.add(new Option('Cijferen','cijferen'));
      else for(const [key,name] of Object.entries(chapters)){
        if(key==='vraagstukken'&&!g)continue;
        if(key.startsWith('tafels')!==(block.type===2))continue;
        const bereik={maal:'23',deel:'23',brug:'1',splits:'1',halveren:'1',rekenrelaties:'123',komma:'23',schatten:'23',breuken:'23',percentages:'3',rekentaal:'12'};
        if(g&&bereik[key]&&!bereik[key].includes(g))continue;
        select.add(new Option(name+(g===2&&['maal','deel'].includes(key)?' · grotere getallen':''),key));
      }
      if([...select.options].some(o=>o.value===chapter))select.value=chapter;
      chapter=select.value;
    }
    lijst();
    grades.onchange=()=>{chapter=select.value;lijst();select.onchange()};
    const steps=structuredClone(block.source?.steps||[]);
    // De laatste stap is de toevoegknop zelf. Alleen bij vernieuwen ook die uitvoeren.
    if(!refresh&&steps.length)steps.pop();
    current={block,index,chapter,refresh,graad:+grades.value};
    start(current,steps);
    select.onchange=()=>{
      current={block:current.block,index:current.index,chapter:select.value,refresh:false,graad:+grades.value};
      start(current,[]);
    };
    $('quick').onclick=()=>configure({...current.block,source:undefined,count:Math.min(18,current.block.count),task:topics[block.type][2]},current.index,true);
    $('leaveBundle').onclick=library;
    fit();
  }
  // Houd de originele generator in een eigen document. Preview.render ontvangt
  // de actieve lijst van App. Voor elke bewerking laden we alleen het gekozen blok.
  let engine, timer;
  function notice(msg){
    $('melding').hidden=false;$('melding').textContent=msg;
    clearTimeout(timer);timer=setTimeout(()=>$('melding').hidden=true,3500);
  }
  function loadEngine(){
    return new Promise((resolve,reject)=>{
      const frame=document.createElement('iframe');
      frame.style.cssText='position:fixed;left:-5000px;width:1200px;height:850px;visibility:hidden';
      frame.tabIndex=-1;
      frame.onload=()=>{
        try{
          const win=frame.contentWindow,doc=win.document,p=win.DKRekenPreview;
          const original=p.render;
          let list;
          p.render=data=>{list=data};
          if(!doc.querySelector('#cg-types input:checked'))doc.querySelector('#cg-types .vink-chip')?.click();
          win.mixApp.voegBlokToe();
          p.render=original;
          if(!list)throw Error('Generator kon niet starten.');
          resolve({win,list,original});
        }catch(error){reject(error)}
      };
      frame.srcdoc=bundelSjabloon.replace('/rekenbundel/gemengd-hulp.js','/dagelijkse-kost/gemengd-hulp.js').replace('</body>','<script>window.mixApp=App;window.dagKomma=Kommagetallen;window.dagTafels=TafelsAanvulling</script></body>');
      document.body.append(frame);
    });
  }
  function appendExercise(win,list,data,check=false){
    const {bewerking,niveau,config,brug,oefeningen}=data;
    const generator=win.DKRekenGenerator;
    const key=o=>{
          if(bewerking==='kommagetallen'&&!o.rooster){
            if(o.a!=null&&o.b!=null)return JSON.stringify([o.a,o.b]);
            if(o.sleutel)return o.sleutel.replace(/-[0-9]+$/,'');
          }
          return o.sleutel||o.vraag||JSON.stringify(o);
        };
    const used=new Set(oefeningen.map(key));
    function candidates(){
          if(bewerking==='kommagetallen')return win.dagKomma.genereer({...config,toonVoorbeeld:false,aantalOefeningen:12});
          if(bewerking==='tafels')return Tafels.genereer({...config,aantalOefeningen:2000});
          if(bewerking==='tafels-aanvulling')return win.dagTafels.genereer({...config,aantalOefeningen:0});
      if(bewerking==='rekenrelaties'){
        const options={soort:config.soort,niveau,brug,bewerking:config.roosterBewerking};
        for(const [name,value] of Object.entries(options)){
          const radio=win.document.querySelector('[name="rr-'+name+'"][value="'+value+'"]');
          if(radio)radio.checked=true;
        }
        win.mixApp.voegRelatieBlokToe();
        return list.pop().oefeningen;
      }
      if(bewerking==='gemengd'&&!config.hulpPerBewerking){
        return generator.maakGemengdBlok({...config,aantalOefeningen:16})?.oefeningen;
      }
      if(['optellen','aftrekken','tafels','splitsingen'].includes(bewerking)&&config.bewerking&&!config.tientallen&&!config.getalbeelden&&!config.rekenverhalen){
        // De losse plusknop uit de bron geeft bij sommige modules enkel het niveau
        // door. De blokgenerator neemt ook strategie, tafelpositie en bereik mee.
        return generator.maakBlok({...config,bewerking,niveau,aantalOefeningen:24})?.oefeningen;
      }
      return null;
    }
    for(let i=0;i<4;i++){
      const pool=candidates();
      if(!pool){
        if(!check)win.mixApp.voegOefeningToe(data.id);
        return;
      }
      const next=DagKeuzes.pick(pool,o=>!used.has(key(o)));
      if(next){
        if(bewerking==='gemengd'){
          const layout=oefeningen.find(o=>o.vraag?.includes('+')===next.vraag?.includes('+'));
          next.antwoordLayout=layout?.antwoordLayout||'vak';
          next.layoutVoorbeeld=false;
        }
        oefeningen.push(next);return;
      }
    }
  }
  async function adjust(b,index,remove,renew=false){
    if(!renew&&remove!=null&&b.count===1)return change(()=>state.blocks.splice(index,1));
    try{
      const {win,list,original}=await (engine??=loadEngine());
      if(state.blocks[index]!==b)return;
      const data=structuredClone(b.source.data);
      list.splice(0,list.length,data);
      if(data.bewerking==='gemengd'&&data.config?.hulpPerBewerking){
          if(!win.wijzigGemengdeSom(data,remove,renew))return notice('Geen nieuwe unieke oefening gevonden voor deze bewerking.');
        }else if(!renew&&remove!=null)data.oefeningen.splice(remove,1);
      else{
        appendExercise(win,list,data);
        if(data.oefeningen.length>b.count&&data.oefeningen.at(-1)?.hulpConfig){
          const hulp=data.oefeningen.at(-1).hulpConfig;
          hulp.metVoorbeeld=false;hulp.tot100Voorbeeld=false;
        }
        if(data.oefeningen.length===b.count){DagVoorraad.exhausted(b);return notice('Geen nieuwe unieke oefening gevonden met deze keuzes.');}if(renew)data.oefeningen[remove]=data.oefeningen.pop();
      }
      const session={adjust:true,block:b,index,chapter:b.source.chapter,steps:b.source.steps};
      consume(session,win,list,original);
    }catch(error){notice(error.message);console.error(error)}
  }
  function mount(el,b,solution){
    const host=el.querySelector('.native');
    host.style.pointerEvents="auto";
    const root=host.attachShadow({mode:'open'});
    root.adoptedStyleSheets=[css];
    const wrap=document.createElement('div');
    if(solution)wrap.className='toont-oplossingen';
    if(document.getElementById('somkaders')?.checked===false)wrap.classList.add('zonder-somkaders');
    const keuze=CijferNotatie.uitvoer;
    const wissel=b.source.alternatief&&keuze&&keuze!=='behoud'&&keuze!=='blok'&&keuze!==(b.source.data.config.notatie||'gewoon');
    wrap.innerHTML=solution?(wissel?b.source.alternatief:b.source.solution):b.source.sheet;
    root.append(wrap);
    return root;
  }
  // Splits op een volle rij, nooit door een som, getallenlijn of hulpschema.
  function place(b,index,page){
          const d=b.source.data;
          if(['optellen','aftrekken','splitsingen'].includes(d.bewerking)&&d.config?.bewerking&&
            !d.config.tientallen&&!d.config.getalbeelden&&!d.config.rekenverhalen){
            DagVoorraad.probe(b,async()=>{
              const {win}=await (engine??=loadEngine());
              const sample=structuredClone(d);
              appendExercise(win,[],sample,true);
              return sample.oefeningen.length>d.oefeningen.length;
            });
          }
          if(['tafels','tafels-aanvulling'].includes(d.bewerking)){
            DagVoorraad.probe(b,async()=>{
              const pool=d.bewerking==='tafels'?Tafels.genereer({...d.config,aantalOefeningen:2000}):
                (await (engine??=loadEngine())).win.dagTafels.genereer({...d.config,aantalOefeningen:0});
              const used=new Set(d.oefeningen.map(o=>o.sleutel));
              return pool.some(o=>!used.has(o.sleutel));
            });
          }

    let offset=0;
    while(true){
      const el=makeBlock(b,index);
      if(offset)el.querySelector('h3 span:last-child').textContent+=' (vervolg)';
      if((offset||b.newPage)&&page.querySelector('.block'))page=makePage();
      const plus=document.createElement('button');
      plus.className='extraOef';plus.textContent='+ Oefening';
      plus.onclick=e=>{e.stopPropagation();adjust(b,index)};
      el.querySelector('h3').append(plus);
      page.append(el);
      const root=mount(el,b,answers);
      const body=root.querySelector('.preview-blok-body');
      const grid=body.querySelector('.bk-grid,.oefeningen-grid,.hv-grid,.gb-grid,.verhaal-grid')||body;
      if(b.type===3){
        // Behoud de afmetingen van de originele roosters, ook bij brede staartdelingen.
        let cols=Math.min(dagCijferKolommen(grid,b),b.dailyExercisesPerRow||4);
        while(cols>0){
          grid.style.setProperty('--cijfer-kolommen',cols);
          if(grid.scrollWidth<=el.clientWidth||cols===1)break;
          cols--;
        }
      }
      if(offset){
        if(grid!==body)while(grid.previousElementSibling)grid.previousElementSibling.remove();
        Array.from(grid.children).slice(0,offset).forEach(node=>node.remove());
      }
      const wrap=root.firstElementChild;
      const available=el.clientWidth;
          if(b.type===1 && window.dagMeetBewerkingen)window.dagMeetBewerkingen(el,b,root);
      if(wrap.scrollWidth>available)wrap.style.zoom=available/wrap.scrollWidth;
      const children=Array.from(grid.children);
      const rows=[];
      for(const node of children){
        const top=node.getBoundingClientRect().top;
        if(!rows.length||Math.abs(rows.at(-1).top-top)>2)rows.push({top,nodes:[]});
        rows.at(-1).nodes.push(node);
      }
      // De bronpagina heeft een andere kop dan het dagblad. Meet nieuwe kaarten
      // als één vak, los van de positie van het vak op de tijdelijke pagina.
      const tooTall=()=>grid.matches('.bk-grid')?el.offsetHeight>880:el.offsetTop+el.offsetHeight>(b.type===1?(b.dailyWidth==='narrow'||b.dailyColumn!=null?935:1010):1060);
      let kept=children.length;
      while(volgensBlad(tooTall()&&rows.length>1)){
        for(const node of rows.pop().nodes){node.remove();kept--}
      }
      if(volgensBlad(tooTall()&&page.querySelector('.block')!==el)){
        el.remove();
        page=makePage();
        continue;
      }
      position?.(root);
      if(!root.querySelector('.toont-oplossingen'))root.querySelectorAll('.brug-ring').forEach(ring=>{
        if(!ring.closest('.bk-voorbeeld,.tussenstappen-voorbeeld,.brug-model'))ring.remove();
      });

      const marked=root.querySelectorAll('[data-mix-index]');
      const targets=marked.length?marked:children.length+offset===b.count?children:[];
      targets.forEach((card,j)=>{
        const id=Number(card.dataset.mixIndex??(offset+j));
        const btn=document.createElement('button');
        btn.className='mixDel';btn.textContent='×';btn.title='Verwijder oefening '+(id+1);
        btn.setAttribute('aria-label',btn.title);
        btn.onclick=e=>{e.stopPropagation();adjust(b,index,id)};
        if(getComputedStyle(card).position==='static')card.style.position='relative';

        card.append(btn);
        if(!answers){
          const renew=btn.cloneNode();
          renew.textContent='↻';
          renew.title='Vernieuw oefening '+(id+1);
          renew.setAttribute('aria-label',renew.title);
          renew.style.right='26px';
          renew.onclick=e=>{e.stopPropagation();adjust(b,index,id,true)};
          card.append(renew);
        }
      });
      if(tooTall()){
        const height=el.querySelector('.native').offsetHeight;
        if(height>0)wrap.style.zoom=(parseFloat(wrap.style.zoom)||1)*Math.max(0.1,1-(el.offsetTop+el.offsetHeight-1050)/height);
      }
      if(kept===children.length||!kept)return page;
      offset+=kept;
    }
  }
  return {open,close,place,record,replay,notice};
})();
