// De originele bundel levert alle keuzepanelen, oefeningen en tekeningen.
// Een aparte meetpagina houdt de actieve keuzes los van de oefeningen in de mix.
const Meetkunde=(()=>{
  const el=id=>document.getElementById(id);
  const menu=el('meetOnderdeel'),ok=el('meetKlaar'),tip=el('meetTip');
  let editor,engine,ready,current,css,defaults;
  const all=(root,sel)=>[...root.querySelectorAll(sel)];
  function load(frame,editing){
    return new Promise((resolve,reject)=>{
      frame.onload=()=>{
        const w=frame.contentWindow,d=frame.contentDocument,m=w.meetMix;
        if(!m)return reject(Error('De meetkundebundel kon niet geladen worden.'));
        const env={w,d,m,q:s=>d.querySelector(s),warning:''};
        w.alert=msg=>{env.warning=msg;if(editing)tip.textContent=msg;else Bundel.notice(msg)};
        resolve(env);
      };
      frame.srcdoc=meetSjabloon.replace('</head>',editing?`<style>
        html,body,.layout{height:100%;min-height:0;display:block;margin:0;background:white}
        .layout>.work,.meet-instellingen,.mg-tip,header.hero,.work,.panel>h2,.panel>h3,.panel>.row,.panel>.field,.panel>.tab-scroller,.add-selection{display:none!important}
        .panel>label:has(#pageNumbers){display:flex}
        .layout>aside.panel{position:static;width:100%;max-height:none;height:100%;border:0;padding:4px 13px 15px;overflow:auto}
        .panel .group,.panel .group *{min-width:0}
        .group-title{overflow-wrap:anywhere}
        .panel .choose-intro{font-size:13px}
        .panel .tab-panel:not(.active){display:none!important}
      </style></head>`:'</head>');
    });
  }
  function init(){
    if(!ready){
      const worker=document.createElement('iframe');
      worker.className='meetEngine';worker.inert=true;worker.setAttribute('aria-hidden','true');
      document.body.append(worker);
      ready=Promise.all([load(el('meetEditor'),true),load(worker,false)]).then(pair=>{
        [editor,engine]=pair;
        defaults={};
        for(const tab of all(editor.d,'.tab')){
          const key=tab.dataset.tab;
          menu.add(new Option(tab.textContent.trim(),key));
          defaults[key]=snapshot(editor,key);
        }
        css=new CSSStyleSheet();
        css.replaceSync(all(engine.d,'style').map(s=>s.textContent).join('\n').replaceAll('.page .page-content','.page-content').replaceAll(':root',':host')+`
          :host{display:block;color:var(--ink);font:400 16px Arial,sans-serif;cursor:default}
          .page-content{display:flow-root;width:178mm}
          .page-content>.exercise:last-child,.page-content>.space-assignment:last-child{margin-bottom:0;border-bottom:0;padding-bottom:0}
          .space-group-member{display:none}
          .compare-shapes-svg:has(svg[width="18cm"]){width:18cm;margin-inline:calc((100% - 18cm)/2)}
          .page-content .compare:has(.cm-grid)>div>b{white-space:normal!important;line-height:1.3}
          .page-content .compare:has(.cm-grid){grid-template-columns:repeat(2,minmax(0,1fr));gap:5mm}
          .page-content .mg-nummer{display:inline-grid;place-items:center;min-width:8mm;height:8mm;border:1px solid currentColor;background:white}
          .page-content .editbar{z-index:3}
          @media print{.editbar,.no-print{display:none!important}}
        `);
      });
    }
    return ready;
  }
  const panel=(env,key)=>env.q('[data-panel="'+key+'"]');
  const controls=(env,key)=>env.m.fields.get(key);
  function snapshot(env,key){
    return controls(env,key).map(node=>[node.value,node.checked??null,node.closest('.junior-picker')?.dataset.mode]);
  }
  function activate(env,key){
    if(!panel(env,key).classList.contains('active'))env.q('[data-tab="'+key+'"]').click();
  }
  function restore(env,key,fields){
    activate(env,key);
    controls(env,key).forEach((node,j)=>{
      if(!fields[j]){if(node.id==='spaceCount')node.value='0';return;}
      const [v,checked,mode]=fields[j];
      node.value=v;if(checked!==null)node.checked=checked;
      if(node.id==='spaceGrade')env.m.state.spaceGrade=Number(v);
      if(node.id.startsWith('count-')){
        const box=node.closest('.exercise-picker'),on=Number(v)>0;
        if(!box)return;
        if(mode!=null&&(on||box.dataset.mode!==mode))box.querySelector('[data-mode="'+mode+'"]')?.click();
        box.classList.toggle('selected',on);
        box.querySelector('.group-title').setAttribute('aria-expanded',String(on));
      }
    });
  }
  function grade(env){
    return env.q('[data-g][aria-pressed=true]').dataset.g;
  }
  function context(env,source){
    if(source?.grade && grade(env)!==source.grade)env.q('[data-g="'+source.grade+'"]').click();
    if(source?.key==='space'){
      const input=controls(env,'space')[source.countIndex];
      input?.closest('.exercise-picker')?.querySelectorAll('.mg-directions button')[(source.spaceGrade||1)-1]?.click();
    }
  }
  function select(key){
    menu.value=key;activate(editor,key);editor.q('aside').scrollTop=0;tip.textContent='';
  }
  function close(){current=null;el('meetPaneel').hidden=true}
  async function open(b,index,refresh){
    const session=current={b,index};
    el('library').hidden=true;document.querySelector('.intro').hidden=true;
    el('meetPaneel').hidden=false;document.body.classList.add('editing');fit();
    ok.disabled=true;ok.textContent=index<0?'＋ Voeg toe aan werkblad':'✓ Wijzigingen toepassen';
    el('meetPagina').checked=!!b.newPage;
    try{
      await init();if(session!==current)return;
      editor.m.state.exercises=[];editor.m.state.solutionMode=false;
      session.grade=grade(editor);
      if(grade(editor)!=='1')editor.q('[data-g="1"]').click();
      for(const [key,fields] of Object.entries(defaults))restore(editor,key,fields);
      context(editor,b.source||{grade:session.grade||'1'});
      editor.q('#meet-graden .tab:not([hidden])').click();
      editor.q('#pageNumbers').checked=state.pageNumbers!==false;
      editor.q('#compactPages').checked=b.source?.compact??true;
      const key=b.source?.key||editor.q('.tab.active').dataset.tab;
      DagKeuzes.clear(editor.d,'meet');if(b.source)restore(editor,key,b.source.fields);
      select(key);
      if(b.source){
        const picked=panel(editor,key).querySelector('.exercise-picker.selected');
        if(picked)editor.q('aside').scrollTop=Math.max(0,picked.offsetTop-20);
      }
      ok.disabled=false;
      if(refresh)apply(true);
    }catch(err){tip.textContent=err.message;console.error(err)}
  }
  function apply(refresh){
    const {b,index}=current,key=editor.q('.tab.active').dataset.tab,fields=snapshot(editor,key);
    menu.value=key;
    const level=grade(editor);
    const compact=editor.q('#compactPages').checked;
    const counts=controls(editor,key).flatMap((node,j)=>node.id.startsWith('count-')&&!node.closest('.group[hidden]')&&Number(node.value)>0?[j]:[]);
    for(const j of counts){
      const box=controls(editor,key)[j].closest('.group');
      const options=box.querySelectorAll('.line-options input,input.drawmode');
      if(options.length&&![...options].some(opt=>opt.checked)){
        tip.textContent='Vink bij ‘'+box.querySelector('.group-title').textContent.trim()+'’ eerst een keuze aan.';return;
      }
    }
    if(!counts.length){tip.textContent='Klik eerst op de titel van een oefening om ze te kiezen.';return}
    const blocks=[],previous=state.blocks.filter((item,j)=>item.type===8&&j!==index).flatMap(item=>item.source.exercises);
    try{
      for(const j of counts){
        const directions=controls(editor,key)[j].closest('.exercise-picker').querySelectorAll('.mg-directions button');
        const spaceGrade=directions[1]?.getAttribute('aria-pressed')==='true'?2:1;
        const chosen=structuredClone(fields);
        for(const other of counts)if(other!==j)chosen[other][0]='0';
        const same=b.source?.key===key&&b.source.grade===level&&b.source.spaceGrade===spaceGrade&&JSON.stringify(b.source.fields)===JSON.stringify(chosen);
        let exercises;
        if(same&&!refresh)exercises=b.source.exercises;
        else{
          restore(editor,key,chosen);
          const base=structuredClone([...previous,...blocks.flatMap(item=>item.source.exercises)].filter(ex=>ex.type!=='spaceHelp'||ex.spaceGrade===spaceGrade));
          if(refresh&&same)base.push(...structuredClone(b.source.exercises));
          const ids=new Set(base.map(e=>e.id));
          editor.m.state.exercises=base;editor.warning='';
          editor.m.generate();
          exercises=editor.m.state.exercises.filter(ex=>!ids.has(ex.id));
          if(refresh&&same&&exercises.length<b.source.exercises.length){
            editor.m.state.exercises=[];restore(editor,key,chosen);editor.warning='';
            editor.m.generate();exercises=editor.m.state.exercises;
          }
          if(!exercises.length)throw Error(editor.q('.tab-panel.active [role=status]')?.textContent||editor.warning||'Geen andere oefening beschikbaar met deze keuzes.');
        }
        const source={key,grade:level,spaceGrade,fields:chosen,countIndex:j,compact,exercises:structuredClone(exercises)};
        blocks.push({...b,count:exercises.length,task:menu.selectedOptions[0].textContent,newPage:!blocks.length&&el('meetPagina').checked,source});
      }
      const pos=index<0?state.blocks.length:index;
      change(()=>{
        state.pageNumbers=editor.q('#pageNumbers').checked;
        state.blocks.splice(pos,index<0?0:1,...blocks);
      },pos,!refresh);
      if(!refresh){
        for(const j of counts)fields[j][0]='0';
        restore(editor,key,fields);
        volgendeOpdracht('meet',current);
      }
    }catch(err){
      restore(editor,key,fields);tip.textContent=err.message;
    }
  }
  menu.onchange=()=>select(menu.value);
  ok.onclick=()=>apply(false);el('meetTerug').onclick=()=>library();


  function place(b,i,page){
    const s=b.source,{m,d}=engine;
    const exercises=structuredClone(s.exercises);
    const bind=()=>{
      m.onChange=null;
      context(engine,s);
      restore(engine,s.key,s.fields);
      engine.q('#compactPages').checked=s.compact;
      engine.q('#spaceMode').value=({Compact:'compact',Normaal:'normal',Ruim:'roomy'})[state.space];
      m.state.exercises=exercises;m.state.solutionMode=answers;
    };
    bind();m.render();
    const rows=all(d,'#pages .page-content > :is(section,.mg-vervolg)');
    if(!rows.length)throw Error('Geen meetkundeoefening gevonden.');
    const commit=()=>{
      const next=structuredClone(m.state.exercises);
      if(!next.length)return change(()=>state.blocks.splice(i,1));
      const fields=structuredClone(s.fields);
      fields[s.countIndex][0]=String(Math.max(1,next.filter(e=>!['spaceHelp','viewpointHelp'].includes(e.type)).length));
      change(()=>state.blocks[i]={...b,count:next.length,source:{...s,fields,exercises:next}},i);
    };
    const adjust=(section,replace,check=false)=>{
      bind();
      const index=exercises.findIndex(e=>String(e.id)===section.dataset.id);
      if(index<0)return;
      const ex=exercises[index],fields=structuredClone(s.fields);
      fields[s.countIndex][0]='1';restore(engine,s.key,fields);
      engine.warning='';
      const other=state.blocks.filter((item,j)=>item.type===8&&j!==i).flatMap(item=>item.source.exercises);
      m.state.exercises=[...exercises,...structuredClone(other)];

          const alert=engine.w.alert;
          let fresh;
          try{
            if(check){engine.w.alert=()=>{};m.state.voorraadControle=true}
            fresh=m.desired().find(e=>e.type===ex.type);
          }finally{
            engine.w.alert=alert;delete m.state.voorraadControle;
            m.state.exercises=exercises;
          }
          if(check)return !!fresh;
      m.state.exercises=exercises;
      if(!fresh){if(!engine.warning)Bundel.notice('Er is geen andere oefening meer met deze keuzes.');return}
      if(ex.zin&&ex.mode===fresh.mode)fresh.zin=ex.zin;
      if(ex.patternGroup!=null)fresh.patternGroup=ex.patternGroup;
      exercises.splice(index+(replace?0:1),replace?1:0,fresh);
      commit();
    };
    const available=new Map();const groups=m.groups();
    const numbers=new Map(groups.flatMap((group,j)=>group.map(ex=>[String(ex.id),j+1])));
    for(const node of rows){
      dagMeetkunde(node,exercises.find(ex=>String(ex.id)===node.dataset.id),answers);
      for(const img of all(node,'img[src]'))img.setAttribute('src',new URL(img.getAttribute('src'),d.baseURI).href);
      for(const img of all(node,'image[href]')){
        const href=img.getAttribute('href');
        if(!href.startsWith('#'))img.setAttribute('href',new URL(href,d.baseURI).href);
      }
      for(const button of all(node,'[data-act="addsame"],[data-act="replace"]')){
        const replace=button.dataset.act==='replace';
        button.title=replace?'Vernieuw oefening':'Voeg een oefening toe met dezelfde keuzes';

          const section=button.closest('.exercise');
          const type=exercises.find(e=>String(e.id)===section?.dataset.id)?.type;
          if(type&&!answers){
            if(!available.has(type))available.set(type,adjust(section,false,true));
            if(available.get(type)===false)DagVoorraad.disable(button);
          }
          button.onclick=()=>adjust(section,replace);
      }
      for(const btn of all(node,'[data-act="up"],[data-act="down"]')){
        const step=btn.dataset.act==='up'?-1:1;
        const id=btn.closest('.exercise')?.dataset.id;
        const pos=groups.findIndex(group=>group.some(ex=>String(ex.id)===id));
        if(pos+step<0||pos+step>=groups.length){
          btn.disabled=!state.blocks[i+step];
          btn.onclick=()=>{if(state.blocks[i+step])change(()=>state.blocks.splice(i+step,0,...state.blocks.splice(i,1)),i+step)};
        }
      }
      for(const heading of all(node,'h3')){
        const first=heading.firstChild;
        if(first?.classList?.contains('mg-nummer')){
          first.textContent=groups.length===1?String(i+1):(i+1)+'.'+(numbers.get(node.dataset.id)||rows.indexOf(node)+1);
          first.style.width='auto';first.style.paddingInline='1.5mm';first.style.borderRadius='6mm';
        }
        if(first?.nodeType===3)first.textContent=first.textContent.replace(/^\d+\.\s*/,groups.length===1?(i+1)+'. ':(i+1)+'.'+(numbers.get(node.dataset.id)||rows.indexOf(node)+1)+' ');
      }
    }
    const start=()=>{
      const block=makeBlock(b,i);block.classList.add('meetBlok');block.querySelector('h3').remove();page.append(block);
      const host=block.querySelector('.native'),root=host.attachShadow({mode:'open'});
      root.adoptedStyleSheets=[css];
      const content=document.createElement('div');content.className='page-content';root.append(content);
      root.addEventListener('click',e=>{
        if(e.target.closest('button,input,textarea,select,[contenteditable],[data-space-choice],.space-ink')){
          bind();m.onChange=commit;
        }
      },true);
      root.addEventListener('click',e=>{
        if(e.target.closest('button,input,textarea,select,[contenteditable],[data-space-choice],.space-ink'))e.stopPropagation();
      });
      const sync=()=>{
        if(state.blocks[i]===b)b.source.exercises=structuredClone(exercises);
      };
      root.addEventListener('input',sync);
      root.addEventListener('pointerup',sync);
      return {block,content};
    };
    if(b.newPage&&page.querySelector('.block'))page=makePage();
    let part=start();
    for(const row of rows){
      part.content.append(row);
      if(volgensBlad(part.block.offsetTop+part.block.offsetHeight>1058&&(part.content.children.length>1||page.querySelector('.block')!==part.block))){
        row.remove();if(!part.content.children.length)part.block.remove();
        page=makePage();part=start();part.content.append(row);
      }
      lijn(page);
    }
    return page;
  }
  function lijn(page){
    const foot=page.querySelector('.paperfoot');
    if(!foot.querySelector('.meetLijn'))foot.lastElementChild.insertAdjacentHTML('beforebegin','<span class="meetLijn">Controlelijn 5 cm <i></i></span>');
  }
  return {open,close,place,lijn};
})();

// Dagelijkse Kost – werkblad en sleutel gebruiken dezelfde bronfiguren.
// Een oplossing voegt alleen inkt toe binnen bestaande vakken.
function dagMeetkunde(row, ex, sleutel) {
  if (!ex) return;
  const type=ex.type, ink='#087346';
  const all=(selector,root=row)=>[...root.querySelectorAll(selector)];
  const one=selector=>row.querySelector(selector);
  const svg=one('svg');
  function add(parent,tag,attrs,text){
    const node=row.ownerDocument.createElementNS('http://www.w3.org/2000/svg',tag);
    for(const [k,v] of Object.entries(attrs))node.setAttribute(k,v);
    if(text!=null)node.textContent=text;
    parent.append(node);
    return node;
  }
  function line(root,d,color=ink,width=2.6){
    return add(root,'path',{d,style:'stroke:'+color+';stroke-width:'+width+';fill:none;stroke-linecap:round;stroke-linejoin:round'});
  }
  function overlay(box,w,h){
    box.style.position='relative';
    return add(box,'svg',{viewBox:'0 0 '+w+' '+h,style:'position:absolute;inset:0;width:100%;height:100%;pointer-events:none'});
  }
  function draw(){
    // De bron kiest anders opnieuw getallen bij elke render. Het id blijft
    // bij de oefening, ook als een andere oefening wordt weggehaald.
    let seed=0;
    for(const c of String(ex.id))seed=(31*seed+c.charCodeAt(0))>>>0;
    const square=ex.shape==='square',mode=ex.mode;
    let w=square?2+seed%5:4+seed%5;
    let h=square?w:2+Math.floor(seed/5)%Math.min(4,w-2);
    let task='Teken een '+(square?'vierkant':'rechthoek')+' met ';
    if(mode==='perimeter'||(mode==='mixed'&&square)){
      if(square)w=h=3+seed%4;
      else {w=6+seed%3;h=3+Math.floor(seed/3)%3}
      task+='een omtrek van '+(2*w+2*h)+' cm.';
    }else if(mode==='area'||mode==='mixed'){
      if(square)w=h=3+seed%4;
      else if(mode==='area')[w,h]=[[4,3],[6,3],[5,4],[6,4],[6,5]][seed%5];
      else h=2+Math.floor(seed/5)%3;
      task+='een oppervlakte van '+(w*h)+' cm².';
      if(mode==='mixed')task+=' De lengte is '+w+' cm.';
    }else task+=square?'zijden van '+w+' cm.':'een lengte van '+w+' cm en een breedte van '+h+' cm.';
    one('.prompt').textContent=task;
    if(!sleutel)return;
    const grid=one('.cm-grid');
    const box=overlay(grid,120,90);
    box.style.width='120mm';box.style.height='90mm';
    line(box,'M10 10h'+10*w+'v'+10*h+'h-'+10*w+'Z',ink,.8);
    const label=(x,y,t)=>add(box,'text',{x,y,style:'fill:'+ink+';font:bold 4px Arial;text-anchor:middle'},t);
    label(10+5*w,8,w+' cm');label(21+10*w,11+5*h,h+' cm');
    if(!square&&['area','perimeter'].includes(mode))label(10+5*w,18+10*h,'Voorbeeld');
  }
  if(type==='draw')return draw();
}
