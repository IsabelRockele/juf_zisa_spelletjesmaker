// De originele editor genereert de opgaven en de oplossingen in hetzelfde document.
const Getalinzicht=(()=>{
  let current;
  const tick=()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve)));
  const editorStyle=`
    #g-keuze,#onderwerpen,#j-terug,#btnModusWerkbundel,#modusSwitcher,.modus-schakelaar,#btnModusToets,#sidebarTabs{display:none!important}
    header,#btnDownloadPdf,#btnDownloadSolutions{display:none!important}
    #sheet{width:684px!important;max-width:none!important;margin:auto!important;padding:0!important}
    .main,.sidebar{width:100%!important;height:100%!important;min-height:0}
    .sidebar{border:0!important;flex:1}
    .sidebar-content{min-height:0}
    .sidebar-footer,.tabs-scroll-hint,#toast{display:none!important}
    .sidebar-tabs{flex-wrap:wrap;overflow:auto;max-height:26vh;flex:none}
    .sidebar-tab{padding:7px 9px}
    .btn-toevoegen{cursor:pointer}
    @media(max-height:500px){
      .sidebar{overflow-y:auto!important;display:block!important}
      .sidebar-tabs{max-height:none}
      .sidebar-content{overflow:visible;height:auto!important}
    }
    /* De generator meet hier nog steeds de breedte en de verbindingslijnen. */
    .werkblad-zone{position:fixed!important;left:-2000px!important;top:0;width:800px!important;overflow:visible!important;pointer-events:none}
  `;
  const omit='.gi4-block-controls,.sheetHeader,.title-add-btn,.title-delete-btn,.delete-btn,.row-delete-btn,.sheet-title-hint,.basis-tools,.ruler-warning,.edit-hint-btn,button,script';
  const actions='.j-tools button:last-child,.title-add-btn,.row-delete-btn,.delete-btn';
  function snapshot(doc){
    const sheet=doc.getElementById('sheet').cloneNode(true);
    const main=sheet.querySelector('.exercise-title')?.closest('.title-row');
    sheet.querySelectorAll(actions).forEach((btn,i)=>{
      if(btn.matches('.title-add-btn')){
        const row=btn.closest('.title-row');
        if(row)(row===main?sheet:row).dataset.plus=i;
      }else{
        const card=btn.closest('.row-delete-wrap,.exercise')||btn.parentElement;
        if(!card.querySelector('.row-delete-btn')||btn.matches('.row-delete-btn'))card.dataset.minus=i;
      }
    });
    if(!main&&sheet.querySelector('.exercise svg'))sheet.dataset.plus='-1';
    sheet.querySelectorAll(omit).forEach(n=>n.remove());
    sheet.querySelectorAll('*').forEach(el=>{
      for(const attr of [...el.attributes])if(attr.name.startsWith('on'))el.removeAttribute(attr.name);
      el.removeAttribute('contenteditable');
      if(el.matches('input,textarea,select')){
        el.tabIndex=-1;
        if(el.matches('textarea'))el.textContent=el.value;
        if(el.matches('input')){el.setAttribute('value',el.value);el.toggleAttribute('checked',el.checked)}
        if(el.matches('select'))for(const opt of el.options)opt.toggleAttribute('selected',opt.selected);
      }
      if(el.matches('img[src]'))el.src=new URL(el.getAttribute('src'),doc.baseURI).href;
    });
    const first=sheet.querySelector('.exercise-title');
    const task=first?.textContent.trim() && (first.closest('.dk-titel')?'★ Verdieping · ':'')+first.textContent.trim()||(sheet.querySelector('.exercise svg')?'Getallenlijn':'Getalinzicht');
    if(first&&!doc.body.classList.contains('modus-toets'))(first.closest('.title-row')||first).remove();
    return {classes:doc.body.className,html:sheet.outerHTML,task:doc.body.classList.contains('modus-toets')?'Getalinzicht · Toets':task};
  }
  const keuzes=steps=>steps.filter(step=>!step.addBlock&&step.id!=='j-add'&&step.id!=='sheet'&&step.id!=='btnClearSheet'&&!step.id.startsWith('btnAdd'));
  function tip(s){
    $('getalTip').textContent=s.index<0?'':'Je past een blok aan. Kies je oefeningen om dit blok te vervangen.';
  }
  function dayMove(sheet,step){
          const at=path=>path.reduce((node,i)=>node?.children[i],sheet);
          const target=at(step.path),origin=step.origin?at(step.origin):target;
          const card=origin?.children[step.from],before=target?.children[step.to];
          if(!card||!before)throw Error('De plaats van de oefening is gewijzigd.');
          before.before(card);
          // De bovenbouw maakt voor één extra kaart soms een apart rooster.
          if(origin!==target&&!origin.children.length){
            const block=origin.closest('.gi4-block');
            origin.remove();
            if(block&&!block.querySelector('.row-delete-wrap,.exercise')&&
              [...block.children].every(n=>n.matches('.gi4-block-controls,.gi4-block-title')))block.remove();
          }
        }
  async function save(s){
    if(s!==current||s.busy)return;
    const win=s.frame.contentWindow,doc=win.document,sheet=doc.getElementById('sheet');
    if(!sheet.querySelector(':scope > :not(.sheetHeader,.title-row,style)')){
      $('getalTip').textContent='Voeg eerst een oefening toe met de knop in het keuzepaneel.';return;
    }
    s.busy=true;s.frame.inert=true;
    try{
      const views=[];
      for(const mode of [false,true]){
        win.GI4SetSolutionsMode(mode);
        await tick();
        if(s!==current)return;
        win.GI4DrawSolutionLines?.();await tick();
        if(s!==current)return;
        views.push(snapshot(doc));
      }
      const extra=[...doc.querySelectorAll('style:not([data-base],[data-editor])')].map(n=>n.textContent).join('\n');
      const source={part:s.part,steps:s.steps.slice(),seed:s.seed,extra,classes:views.map(v=>v.classes),sheet:views[0].html,solution:views[1].html};
      const b={type:0,task:views[0].task,source,newPage:$('getalPagina').checked};
      const idx=s.index<0?state.blocks.length:s.index;
      if(s.index>=0&&state.blocks[idx]!==s.original)return;
      change(()=>state.blocks[idx]=b,idx,true);
      // De editor heeft een eigen werkblad. Begin het volgende blok met dezelfde keuzes.
      win.GI4SetSolutionsMode(false);
      doc.getElementById('btnClearSheet').click();
      // Bewaar de keuzes zonder de oude invoeg- en verwijderacties opnieuw af te spelen.
      s.steps=keuzes(s.steps);
      s.seed=s.random;
      s.index=-1;
      $('getalPagina').checked=false;
      tip(s);
      for(const btn of doc.querySelectorAll('[data-mix-label]'))btn.textContent=btn.dataset.mixLabel;
    }catch(error){$('getalTip').textContent=error.message;console.error(error)}
    finally{s.busy=false;s.frame.inert=false}
  }
  function start(b,index,part,refresh,action){
    const previous=b.source?.part===part?b.source:null;
    $('getalOnderdeel').disabled=true;
    const frame=document.createElement('iframe');
    const seed=(!refresh&&previous?.seed)||Math.floor(Math.random()*2147483646)+1;
    const s=current={frame,index,part,original:state.blocks[index],getal:true,seed,steps:structuredClone(previous?.steps||[]),replaying:true};
    if(!action&&!refresh)s.steps=keuzes(s.steps);
    tip(s);
    frame.inert=true;
    frame.title='Bundel getalinzicht';
    frame.onload=async()=>{
      if(s!==current)return;
      const doc=frame.contentDocument,win=frame.contentWindow;
      if(part.startsWith('g'))doc.querySelector('[data-g="'+part.slice(1)+'"]').click();
      doc.querySelector('.sidebar').id||='getalSidebar';
      // Bewaar dezelfde getallen bij opnieuw openen. Vernieuwen krijgt een nieuw startgetal.
      s.random=seed;
      win.Math.random=()=>((s.random=s.random*16807%2147483647)-1)/2147483646;
      doc.querySelector('.werkblad-zone').inert=true;
      Bundel.record(doc,s);
      try{
        for(const step of s.steps){
          if(s!==current)return;
          if(step.addBlock&&part.startsWith('g')){
            if(refresh)step.startGetal=s.random;
            else if(step.startGetal)s.random=step.startGetal;
          }
          if(step.dailyMove)dayMove(doc.getElementById('sheet'),step);
          else Bundel.replay(doc,step);
          // De onderbouwtool blokkeert dubbelklikken 350 ms na toevoegen.
          if(part!=='boven'&&step.id.startsWith('btnAdd'))await new Promise(resolve=>setTimeout(resolve,360));
          else if(step.event==='click')await tick();
        }
        s.restored=true;
      }catch(err){$('getalTip').textContent=err.message;refresh=false}
      if(s!==current)return;
      s.replaying=false;toonGetalmenu(doc,s);
      if(part.startsWith('g')){
        const setLabels=()=>{
          for(const b of doc.querySelectorAll('.btn-toevoegen')){
            const label=s.index>=0?'Wijzigingen toepassen':'＋ Voeg toe aan Rekenmix';
            if(b.textContent!==label)b.textContent=label;
          }
        };
        setLabels();new MutationObserver(setLabels).observe(doc.querySelector('.sidebar'),{childList:true,subtree:true});
      }frame.dataset.ready='true';
      if(!part.startsWith('g')&&index>=0&&!refresh&&!action){
        for(const btn of doc.querySelectorAll('.btn-toevoegen')){
          btn.dataset.mixLabel=btn.textContent;
          btn.textContent='Wijzigingen toepassen · '+btn.textContent.replace(/^[^a-zA-Z]*Voeg\s+|\s+toe$/gi,'');
        }
      }
      // De originele toevoegknop genereert het blok. Neem het na de klik direct over.
      doc.addEventListener('click',async e=>{
        if(!e.isTrusted||s!==current||s.busy||!e.target.closest('.sidebar .btn-toevoegen'))return;
        const step=s.steps.at(-1);
        if(step){
          step.addBlock=true;
          if(part.startsWith('g'))step.startGetal=s.random;
        }
        frame.inert=true;
        await tick();
        if(s!==current)return;
        if(!doc.querySelector('#sheet > :not(.sheetHeader,.title-row,style)')){
          s.steps=keuzes(s.steps);frame.inert=false;return;
        }
        await save(s);
      },true);
      frame.inert=false;
      if(action&&s.restored){
        if(action.renew){
          const sheet=doc.getElementById('sheet');
          const controls=()=>[...sheet.querySelectorAll(':is('+actions+')')];
          const original=controls()[action.id];
          if(!original||original.matches('.title-add-btn'))return;
          const cardOf=button=>button.closest('.row-delete-wrap,.exercise')||button.parentElement;
          if(original.closest('.j-tools')){
            const renew=original.previousElementSibling,path=[];
            for(let n=renew;n!==sheet;n=n.parentElement)path.unshift([...n.parentElement.children].indexOf(n));
            s.steps.push({id:'sheet',path,event:'click'});renew.click();await tick();await save(s);return;
          }
          const group=cardOf(original).parentElement;
          const addButton=controls()[action.plus];
          if(!addButton?.matches('.title-add-btn')){
            $('getalTip').textContent='Vernieuwen per oefening is beschikbaar bij één oefengroep met een toevoegknop.';
            return;
          }
          const recordClick=button=>{
            const path=[];
            for(let node=button;node!==sheet;node=node.parentElement)
              path.unshift(Array.prototype.indexOf.call(node.parentElement.children,node));
            s.steps.push({id:'sheet',path,event:'click'});
            button.click();
          };
          const matches=()=>controls().filter(button=>button.matches(original.matches('.row-delete-btn')?'.row-delete-btn':'.delete-btn')&&
            (cardOf(button).parentElement===group||(
              group.closest('.gi4-block')&&cardOf(button).parentElement.className===group.className&&
              cardOf(button).closest('.gi4-block')?.dataset.titleKey===group.closest('.gi4-block').dataset.titleKey)));
          const previous=matches();
          recordClick(addButton);
          await tick();
          const next=matches();
          if(!original.isConnected||next.length!==previous.length+1||!previous.every(button=>next.includes(button))){

            const message=doc.querySelector('.basis-notice')?'Alle verschillende oefeningen met deze keuzes staan al op je blad.':
              'Deze bron kon geen losse oefening toevoegen. Het werkblad is ongewijzigd.';
            $('getalTip').textContent=message;
            Bundel.notice(message);
            return;
          }
          const replacement=next.find(button=>!previous.includes(button));
          const oldCard=cardOf(original),newCard=cardOf(replacement);
          const pathTo=node=>{
            const path=[];
            for(;node!==sheet;node=node.parentElement)path.unshift(Array.prototype.indexOf.call(node.parentElement.children,node));
            return path;
          };
          const origin=newCard.parentElement;
          const move={id:'sheet',path:pathTo(group),origin:pathTo(origin),dailyMove:true,
            from:Array.prototype.indexOf.call(origin.children,newCard),
            to:Array.prototype.indexOf.call(group.children,oldCard)};
          s.steps.push(move);
          dayMove(sheet,move);
          recordClick(original);
          await tick();
          await save(s);
          return;
        }
        if(action.id===-1){
          const step={id:'btnAddToSheet',path:[],event:'click'};
          s.steps.push(step);Bundel.replay(doc,step);await tick();await save(s);return;
        }
        const button=doc.querySelectorAll('#sheet :is('+actions+')')[action.id];
        if(!button||button.matches('.title-add-btn')!==action.add){
          $('getalTip').textContent='Controleer de oefeningen en pas ze hier aan.';return;
        }
        const path=[];
        for(let node=button;node.id!=='sheet';node=node.parentElement)
          path.unshift(Array.prototype.indexOf.call(node.parentElement.children,node));
        s.steps.push({id:'sheet',path,event:'click'});
        button.click();await tick();
        if(s!==current)return;
        if(!doc.querySelector('#sheet > :not(.sheetHeader,.title-row,style)')){
          change(()=>state.blocks.splice(index,1),null,true);s.index=-1;s.steps=keuzes(s.steps);tip(s);return;
        }
        await save(s);
      }else if(refresh)save(s);
    };
    frame.srcdoc=(part.startsWith('g')?gradenBron:getalSjablonen[part]).replace('</head>','<style data-editor>'+editorStyle+'</style></head>');
    $('getalEditor').replaceChildren(frame);
  }
  function close(){
    current=null;
    $('getallen').hidden=true;
    $('getalDeel').onchange=null;
    $('getalOnderdeel').onchange=null;
    $('getalOnderdeel').replaceChildren();
    $('getalEditor').replaceChildren();
  }
  function open(b,index,refresh,action){
    if(action)library();
    const part=$('getalDeel');
    $('library').hidden=true;
    document.querySelector('.intro').hidden=true;
    $('getallen').hidden=false;
    document.body.classList.add('editing');
    if(['onder','boven'].includes(b.source?.part)&&!part.querySelector('[value="'+b.source.part+'"]'))part.add(new Option('Eerder oefenblok',b.source.part));
    part.value=b.source?.part||'g1';
    $('getalPagina').checked=!!b.newPage;
    $('getalTerug').onclick=library;
    const drafts={};
    part.onchange=()=>{
      if(current?.frame.dataset.ready)drafts[current.part]={part:current.part,seed:current.seed,steps:current.steps};
      start({source:drafts[part.value]||b.source},current.index,part.value,false);
    };
    start(b,index,part.value,refresh,action);fit();
  }
  const styles=new Map();
  function style(source){
    const key=source.part+source.extra;
    if(!styles.has(key)){
      const css=new CSSStyleSheet();
      const base=[...(source.part.startsWith('g')?gradenBron:getalSjablonen[source.part]).matchAll(/<style data-base>([\s\S]*?)<\/style>/g)].map(m=>m[1]).join('\n');
      css.replaceSync((base+'\n'+source.extra).replaceAll(':root',':host').replaceAll('body.','.')+`
        :host{display:block;color:#193553;font:16px "Segoe UI",sans-serif;print-color-adjust:exact}
        #sheet{width:684px!important;max-width:none!important;padding:0!important;margin:0!important;display:flow-root}
        #sheet .gi4-g5-riddle-answer,#sheet .gi4-frac-compare-final{gap:2px;flex-wrap:wrap}
        #sheet .gi4-g5-connect-rule{padding-inline:3px;white-space:normal}
        #sheet .gi4-build-number-card{grid-template-columns:minmax(0,40%) minmax(0,1fr);gap:10px}
        #sheet .gi4-build-number-row{grid-template-columns:minmax(0,1fr) 108px;gap:4px}
        #sheet .gi4-line{min-width:0;max-width:100%;box-sizing:border-box}
        #sheet .gi4-short-value-row{gap:3px;flex-wrap:wrap}
        #sheet .gi4-jump-row{grid-template-columns:66px repeat(5,minmax(0,1fr) 66px);gap:1px}
        #sheet .gi4-jump-arrow-svg{width:100%;max-width:100%}
        #sheet .gi4-connect-row{grid-template-columns:minmax(0,1fr) 114px 158px;gap:8px}
        #sheet .gi4-connect-row.dots{grid-template-columns:minmax(0,1fr) 105px 110px}
        #sheet .gi4-decimal-thousand-grid{grid-template-columns:minmax(0,1fr)}
        #sheet .gi4-decimal-thousand-card{min-width:0;padding:6px}
        #sheet .gi4-decimal-thousand-place-wrap{grid-template-columns:44% 54%;gap:2%}
        #sheet .gi4-decimal-thousand-material-fractions,#sheet .gi4-decimal-thousand-model:is(.amount-model,.gi4-decimal-thousand-material-exercise *){
          grid-template-columns:17% 34% 30% 16%;gap:1%
        }
        #sheet .gi4-decimal-thousand-equivalent-color-table td,#sheet .gi4-decimal-table th{
          overflow-wrap:anywhere;white-space:normal;padding-inline:1px;hyphens:auto
        }
        #sheet .gi4-decimal-place-table :is(th,td){min-width:0;padding-inline:1px;width:auto}
        #sheet .gi4-decimal-place-table :is(.answer-col,.prompt-col){width:21%}
        #sheet .gi4-decimal-thousand-write-list{gap:6px;grid-template-columns:minmax(0,1fr)}
        #sheet :is(.gi4-g5-fraction-arrow-work,.gi4-g5-common-short-top,.gi4-g5-common-down-arrows,.gi4-g5-common-short-bottom){max-width:100%}
        #sheet :is(.gi4-g5-arrow-grid,.gi4-decimal-hundred-compare-grid){grid-template-columns:repeat(2,minmax(0,1fr))!important}
        #sheet :is(.gi4-decimal-mixed-intro-grid,.hundred-intro-rows){grid-template-columns:minmax(0,1fr)!important}
        #sheet .gi4-g5-operator-equation{gap:3px;flex-wrap:wrap}
        #sheet .gi4-g5-connect-rule{flex-wrap:wrap;gap:3px}
        #sheet .gi4-common-steps{grid-template-columns:360px 1fr}
        #sheet .gi4-decimal-thousand-amount-material{grid-template-columns:minmax(0,1fr)}
        #sheet .gi4-decimal-thousand-amount-work{grid-template-columns:17% 34% 30% 16%;gap:1%}
        #sheet .gi4-decimal-thousand-model > div{max-width:100%;min-width:0;justify-content:center;flex-wrap:wrap}
        #sheet .gi4-decimal-thousand-model .model-cubes{grid-template-columns:1fr}
        #sheet .gi4-decimal-thousand-model .model-plates{gap:2px}
        #sheet .gi4-decimal-thousand-material-text{margin-block:4px;line-height:1.2}
        #sheet .gi4-decimal-thousand-model .model-plates svg.compact{width:100px;height:44px}
        #sheet .gi4-g5-connect-rule.dot-right i{right:-2px}
        #sheet .d-kans,#sheet .d-tellen{flex-wrap:nowrap;gap:7px;white-space:nowrap;overflow-wrap:normal;width:100%}
        #sheet .d-kans .d-fractie{width:44px;min-width:36px}
        #sheet .d-oefening:has(.d-kaarten){width:100%;height:auto;flex:1}
        #sheet .d-tellen>span{gap:4px}
        #sheet .j-card .d-pct{min-width:60px}
        .mixControl{display:block!important;pointer-events:auto;background:white;border-radius:20px;padding:3px 7px;border:1px solid #cad7de;color:#087971;cursor:pointer;font:bold 14px "Segoe UI";position:absolute;right:2px;top:2px;z-index:10}
        .mixControl.del{background:#fff5f5;color:#ad2834;font-size:17px;padding:0;width:23px;height:23px}
        @media (hover:hover){.mixControl.del{opacity:0}:host(:hover) .mixControl.del,.mixControl.del:focus{opacity:1}}
        @media print{
          .mixControl{display:none!important}
          #sheet.solutions-mode .print-overlay-input[data-gi-corrected]{display:block!important;opacity:1!important;visibility:visible!important}
        }
      `);
      if(styles.size>20)styles.clear();
      styles.set(key,css);
    }
    return styles.get(key);
  }
  function place(b,index,page){
    const src=b.source;
    if(b.newPage&&page.querySelector('.block'))page=makePage();
    let offset=0;
    for(;;){
      const el=makeBlock(b,index);
      if(offset)el.querySelector('h3 span:last-child').textContent+=' (vervolg)';
      page.append(el);
      const host=el.querySelector('.native'),root=host.attachShadow({mode:'open'});
      root.adoptedStyleSheets=[style(src)];
      const wrap=document.createElement('div');
      wrap.className=src.classes[answers?1:0];wrap.innerHTML=answers?src.solution:src.sheet;root.append(wrap);
      const sheet=wrap.querySelector('#sheet');
      host.style.pointerEvents='auto';
      sheet.querySelectorAll('input,textarea,select').forEach(el=>el.inert=true);
      for(const node of root.querySelectorAll('[data-plus],[data-minus]')){
        const add=node.dataset.plus!=null;
        const id=Number(add?node.dataset.plus:node.dataset.minus);
        const btn=document.createElement('button');
        btn.textContent=add?'+ Oefening':'×';
        btn.title=add?'Voeg een oefening toe':'Verwijder deze oefening';
        btn.setAttribute('aria-label',btn.title);
        btn.onclick=e=>{e.stopPropagation();open(b,index,false,{id,add})};
        if(node===sheet){
          btn.className='extraOef';el.querySelector('h3').append(btn);
        }else{
          btn.className='mixControl'+(add?'':' del');
          if(getComputedStyle(node).position==='static')node.style.position='relative';
          node.append(btn);
          const plus=[...root.querySelectorAll('[data-plus]')].map(n=>Number(n.dataset.plus)).filter(k=>k>=0&&k<id).at(-1);
          if(!add&&id>=0&&plus!=null)
            mixVernieuw(btn,()=>open(b,index,false,{id,renew:true,plus}));
        }
      }
      // Bepaal de overgangen tussen volledige rijen, ook in geneste rasters.
      for(const row of sheet.querySelectorAll('.seq-row')){
        row.style.setProperty('flex-wrap','wrap','important');
        row.style.setProperty('height','auto','important');
        row.style.rowGap='8px';
      }
      MixTekst.pasAan(root);
      const top=wrap.getBoundingClientRect().top;
      const ranges=[...sheet.querySelectorAll('.exercise,.keep-together,.row-delete-wrap,.title-row,:scope > *')].filter(n=>n.offsetHeight&&!n.querySelector('.exercise,.keep-together,.row-delete-wrap')).map(n=>{
        const r=n.getBoundingClientRect();return [Math.floor(r.top-top),Math.ceil(r.bottom-top),n.matches(".title-row")];
      }).sort((a,b)=>a[0]-b[0]);
      const stops=[];
      for(const [a,z,title] of ranges){
        if(title)continue;
        if(!stops.length||a>=stops.at(-1)-1)stops.push(z);
        else stops[stops.length-1]=Math.max(z,stops.at(-1));
      }
      const height=Math.max(wrap.scrollHeight,Math.ceil(wrap.getBoundingClientRect().height));
      if(height-stops.at(-1)<40)stops.pop();
      // Grote, samengestelde schema's alleen tussen volledige stappen splitsen.
      for(const part of sheet.querySelectorAll('.gi4-decimal-thousand-material-exercise,.gi4-decimal-thousand-amount-material,.gi4-decimal-thousand-zoom-exercise,.gi4-decimal-thousand-axis-zoom-wrap')){
        const bottom=Math.ceil(part.getBoundingClientRect().bottom-top);
        if(bottom<height-40&&!stops.includes(bottom))stops.push(bottom);
      }
      for(const part of sheet.querySelectorAll('.gi4-common-steps,.gi4-decimal-thousand-axis-result')){
        const before=Math.floor(part.getBoundingClientRect().top-top);
        if(before>100&&!stops.includes(before))stops.push(before);
      }
      stops.sort((a,b)=>a-b);
      const room=1055-el.offsetTop-el.offsetHeight+host.offsetHeight;
      const end=offset+room;
      let cut=height<=end?height:stops.filter(y=>y>offset&&y<=end).at(-1);
      const grens=volgensBlad(!cut?-2:cut===height?-1:stops.indexOf(cut));
      cut=grens===-2?undefined:grens===-1?height:stops[grens];
      if(!cut&&page.querySelector('.block')!==el){el.remove();page=makePage();continue}
      cut??=stops.find(y=>y>offset)||height;
      host.style.cssText='pointer-events:auto;overflow:hidden;height:'+Math.ceil(cut-offset)+'px';
      wrap.style.cssText='width:684px;transform:translateY(-'+offset+'px)';
      for(const button of root.querySelectorAll('.mixControl')){
        const rect=button.getBoundingClientRect(),box=host.getBoundingClientRect();
        if(rect.top>=box.bottom||rect.bottom<=box.top)button.remove();
      }
      if(cut>=height-1||cut<=offset)return page;
      offset=cut;page=makePage();
    }
  }
  return {open,close,place};
})();
