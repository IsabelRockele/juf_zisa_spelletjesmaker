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
        header.hero,.work,.panel>h2,.panel>h3,.panel>.row,.panel>.field,.panel>.tab-scroller,.add-selection{display:none!important}
        .panel>label:has(#pageNumbers){display:flex}
        aside.panel{position:static;width:100%;max-height:none;height:100%;border:0;padding:4px 13px 15px;overflow:auto}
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
        css.replaceSync(all(engine.d,'style').map(s=>s.textContent).join('\n').replaceAll(':root',':host')+`
          :host{display:block;color:var(--ink);font:400 16px Arial,sans-serif;cursor:default}
          .page-content{display:flow-root;width:178mm}
          .page-content>.exercise:last-child,.page-content>.space-assignment:last-child{margin-bottom:0;border-bottom:0;padding-bottom:0}
          .space-group-member{display:none}
          .compare-shapes-svg:has(svg[width="18cm"]){width:18cm;margin-inline:calc((100% - 18cm)/2)}
          .editbar{z-index:3}
          @media print{.editbar,.no-print{display:none!important}}
        `);
      });
    }
    return ready;
  }
  const panel=(env,key)=>env.q('[data-panel="'+key+'"]');
  const controls=(env,key)=>all(panel(env,key),'input,select,textarea');
  function snapshot(env,key){
    return controls(env,key).map(node=>[node.value,node.checked??null]);
  }
  function activate(env,key){
    if(!panel(env,key).classList.contains('active'))env.q('[data-tab="'+key+'"]').click();
  }
  function restore(env,key,fields){
    activate(env,key);
    controls(env,key).forEach((node,j)=>{
      const [v,checked]=fields[j];
      node.value=v;if(checked!==null)node.checked=checked;
      if(node.id==='spaceGrade')env.m.state.spaceGrade=Number(v);
      if(node.id.startsWith('count-')){
        const box=node.closest('.exercise-picker'),on=Number(v)>0;
        box.classList.toggle('selected',on);
        box.querySelector('.group-title').setAttribute('aria-expanded',String(on));
      }
    });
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
      for(const [key,fields] of Object.entries(defaults))restore(editor,key,fields);
      editor.q('#pageNumbers').checked=state.pageNumbers!==false;
      editor.q('#compactPages').checked=b.source?.compact??true;
      const key=b.source?.key||menu.options[0].value;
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
    const {b,index}=current,key=menu.value,fields=snapshot(editor,key);
    const compact=editor.q('#compactPages').checked;
    const counts=controls(editor,key).flatMap((node,j)=>node.id.startsWith('count-')&&Number(node.value)>0?[j]:[]);
    if(!counts.length){tip.textContent='Klik eerst op de titel van een oefening om ze te kiezen.';return}
    const blocks=[],previous=state.blocks.filter((item,j)=>item.type===8&&j!==index).flatMap(item=>item.source.exercises);
    try{
      for(const j of counts){
        const chosen=structuredClone(fields);
        for(const other of counts)if(other!==j)chosen[other][0]='0';
        const same=b.source?.key===key&&JSON.stringify(b.source.fields)===JSON.stringify(chosen);
        let exercises;
        if(same&&!refresh)exercises=b.source.exercises;
        else{
          restore(editor,key,chosen);
          const base=structuredClone([...previous,...blocks.flatMap(item=>item.source.exercises)].filter(ex=>ex.type!=='spaceHelp'||ex.spaceGrade===editor.m.state.spaceGrade));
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
        const source={key,fields:chosen,countIndex:j,compact,exercises:structuredClone(exercises)};
        blocks.push({...b,count:exercises.length,task:menu.selectedOptions[0].textContent,newPage:!blocks.length&&el('meetPagina').checked,source});
      }
      const pos=index<0?state.blocks.length:index;
      change(()=>{
        state.pageNumbers=editor.q('#pageNumbers').checked;
        state.blocks.splice(pos,index<0?0:1,...blocks);
      },pos,!refresh);
      if(!refresh){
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
      restore(engine,s.key,s.fields);
      engine.q('#compactPages').checked=s.compact;
      engine.q('#spaceMode').value=({Compact:'compact',Normaal:'normal',Ruim:'roomy'})[state.space];
      m.state.exercises=exercises;m.state.solutionMode=answers;
    };
    bind();m.render();
    const rows=all(d,'#pages .page-content > section');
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
            if(check)engine.w.alert=()=>{};
            fresh=m.desired().find(e=>e.type===ex.type);
          }finally{
            engine.w.alert=alert;
            m.state.exercises=exercises;
          }
          if(check)return !!fresh;
      m.state.exercises=exercises;
      if(!fresh){if(!engine.warning)Bundel.notice('Er is geen andere oefening meer met deze keuzes.');return}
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
  function mark(box){
    const layer=overlay(box,16,16);
    line(layer,'M3 3L13 13M3 13L13 3',ink,3);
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
  // De stukken delen een even lange snijlijn. De oorspronkelijke schetsen
  // hadden verschillende snijlengtes en konden niet worden samengelegd.
  if(type==='pieceIdentify'||type==='pieceBuild'){
    const build=type==='pieceBuild';
    const polys=build?['48,134 148,44 148,134','374,44 419,134 374,134']:
      ['20,100 110,20 110,100','158,20 220,100 158,100',
       '15,27 115,27 85,93 15,93','168,27 238,27 238,93 138,93'];
    all('polygon').forEach((p,i)=>p.setAttribute('points',polys[i]));
    if(!sleutel)return;
    const choices=build?[all('text')[2]]:all('.compare > div > div');
    choices.forEach((choice,i)=>{
      let index=0;
      choice.innerHTML=choice.innerHTML.replace(/☐/g,()=>index++===(build?0:i)?(build?
        '<tspan fill="'+ink+'">☒</tspan>':'<span style="color:'+ink+'">☒</span>'):'☐');
    });
    return;
  }
  if(type==='draw')return draw();
  if(type==='triangleSort'){
    const group=one('.triangle-sort-figures svg g');
    // Plaats de zes figuren in hetzelfde raster, met meetkundig exacte hoeken en zijden.
    const points=['50,125 110,21.076951546 170,125','215,105 315,35 350,85',
      '420,105 480,45 540,105','60,160 175,225 235,205',
      '270,225 335,143 400,225','440,213 485,174 530,213'];
    all('polygon',group).forEach((p,i)=>p.setAttribute('points',points[i]));
    const cells=all('.triangle-sort-tables td');
    const numbers=all('text',group).map((text,i)=>{
      const [x,y]=[[110,93],[294,80],[480,90],[157,202],[335,207],[485,202]][i];
      text.setAttribute('x',x);text.setAttribute('y',y);text.style.stroke='none';
      return text.textContent;
    });
    if(sleutel)[[0,4],[1,2],[3,5],[1,3],[2,4,5],[0]].forEach((ids,i)=>{
      const cell=cells[i];cell.style.position='relative';
      const span=row.ownerDocument.createElement('span');
      span.style.cssText='position:absolute;inset:0;display:grid;place-items:center;font-size:13px;color:'+ink+';font-weight:bold';
      span.textContent=ids.map(j=>numbers[j]).join(', ');cell.append(span);
    });
    return;
  }
  if(type==='perpendicularFind'){
    // Twee loodrechte vlaggenstokken, met het snijpunt op (60,45).
    all('.parallel-scene:nth-child(2) line').forEach((n,i)=>{
      n.setAttribute('x1',i?97:23);n.setAttribute('x2',i?23:97);
    });
  }
  // Houd de letters vrij van de constructielijnen, ook in de sleutel.
  if(type==='parallelThroughPoint')all('text').find(n=>n.textContent==='A').setAttribute('y',110);
  if(type==='perpendicularThroughPoint'){
    for(const n of all('text')){
      const x={A:48,B:100,T:119}[n.textContent];
      if(x)n.setAttribute('x',x);
    }
  }
  if(type==='parallelStatements'){
    const path=one('.parallel-diagram path');
    path.setAttribute('d',path.getAttribute('d').replace('M95 190','M38 190'));
  }
  if(type==='perpendicularStatements'){
    const path=one('.parallel-diagram path');
    path.setAttribute('d',path.getAttribute('d').replace('140H205','140H305'));
    // De onbenoemde horizontale rechte krijgt de letter e.
    const e=all('text').find(n=>n.textContent==='e');
    e.setAttribute('x',12);e.setAttribute('y',140);
  }
  if(!sleutel)return;
  switch(type){
    case 'parallelJudge':
    case 'perpendicularJudge':
      all('.yes-no').forEach((pair,i)=>mark(all('span',pair)[i===0?0:1].querySelector('i')));
      break;
    case 'parallelStatements':
    case 'perpendicularStatements':
      for(const i of type==='parallelStatements'?[1,3]:[2,3])mark(all('.property-box .box')[i]);
      break;
    case 'parallelDrawName':
    case 'perpendicularDraw':
      all('.cm-grid').forEach((grid,i)=>{
        const layer=overlay(grid,160,100);
        const kind=type==='parallelDrawName'?(i?'cross':'parallel'):(i?'parallel':'right');
        const [d,x,y]=kind==='right'?['M14 66H146M80 10V90M80 56H90V66',86,19]:
          kind==='cross'?['M14 27L146 77M14 77L146 27',146,20]:['M14 38L146 22M14 80L146 64',6,78];
        line(layer,d);
        [[6,kind==='right'?69:kind==='cross'?22:38],[x,y]].forEach(([x,y],j)=>
          add(layer,'text',{x,y,style:'fill:'+ink+';font:bold 12px Arial'},'abcd'[2*i+j]));
      });
      break;
    case 'parallelThroughLine':
    case 'parallelThroughPoint':
      for(const [x,y] of type==='parallelThroughLine'?[[45,107],[45,150]]:[[180,120],[430,125]]){
        line(svg,'M45 '+(y+(x-45)*30/515)+'l515 -30');
      }
      if(type==='parallelThroughLine')line(svg,'M270 9L380 168');
      break;
    case 'perpendicularThroughPoint':
      all('.parallel-card svg').forEach((s,i)=>{
        const p=s.querySelector('circle'),x=+p.getAttribute('cx'),y=+p.getAttribute('cy');
        const slope=i===1?55/135:0;
        const t=((i===1?20+slope*(x-20):i===0?75:70)-y)/(1+slope*slope);
        const g=add(s,'g',{transform:'translate('+(x-t*slope)+' '+(y+t)+') rotate('+(Math.atan(slope)*180/Math.PI)+')'});
        line(g,i===1?'M0 -43V46M0 -9H9V0':'M0 -62V20M0 -9H9V0');
      });
      break;
    case 'perpendicularFind':
      all('.parallel-scene svg').forEach((s,i)=>line(s,[
        'M60 8V82M8 45H112M60 35H70V45',
        'M23 82L97 8M97 82L23 8M53 38L60 31L67 38',
        'M55 8V82M8 25H112M55 15H65V25',
        'M60 10V80M12 45H108M60 35H70V45'][i],ink,3));
      break;
    case 'oppositeMark':
      for(const x of [10,110]){
        const w=x===10?50:30;
        const g=add(svg,'g',{transform:'translate('+x+' 10)'});
        line(g,'M0 0h'+w+'M0 30h'+w,'#0071ba',1.2);
        line(g,'M0 0V30M'+w+' 0V30','#c03161',1.2);
        line(g,'M0 6A6 6 0 0 0 6 0M'+w+' 24a6 6 0 0 0 -6 6',ink,1.3);
        line(g,'M0 24a6 6 0 0 1 6 6M'+w+' 6a6 6 0 0 1 -6 -6','#a35400',1.3);
      }
      break;
    case 'angleRightMark':
      for(const s of all('.corner-figures svg')){
        // Lees de hoekpunten uit de M/L/H/V-paden van de bronfiguren.
        const tokens=s.querySelector('path').getAttribute('d').match(/[MLHV]|\d+(?:\.\d+)?/g);
        const pts=[];
        let x=0,y=0;
        for(let i=0;i<tokens.length;){
          const cmd=tokens[i++];
          if(cmd!=='V')x=Number(tokens[i++]);
          if(cmd!=='H')y=Number(tokens[i++]);
          pts.push([x,y]);
        }
        pts.forEach(([x,y],i)=>{
          const unit=j=>{
            const [px,py]=pts[(j+pts.length)%pts.length],len=Math.hypot(px-x,py-y);
            return [(px-x)/len,(py-y)/len];
          };
          const [a,b]=unit(i-1),[c,d]=unit(i+1);
          const right=Math.abs(a*c+b*d)<1e-8,r=right?10:14;
          const start='M'+(x+r*a)+' '+(y+r*b);
          const mid=right?'L'+(x+r*(a+c))+' '+(y+r*(b+d))+'L':'A14 14 0 0 '+(a*d>b*c?1:0)+' ';
          line(s,start+mid+(x+r*c)+' '+(y+r*d),ink,2.4);
        });
      }
      break;
    case 'tetrisLine':{
      const rects=all('rect',svg);
      const gaps=rects.slice(48,56).filter(r=>r.getAttribute('fill')==='#fff').length;
      // Elke kandidaat bestaat uit vier vakjes. Controleer alle rotaties
      // zonder dat het blok een reeds ingevuld vakje overlapt.
      for(let j=56;j<rects.length;j+=4){
        const piece=rects.slice(j,j+4);
        let points=piece.map(r=>[+r.getAttribute('x'),+r.getAttribute('y')]);
        for(let turn=0;turn<4;turn++){
          const bottom=Math.max(...points.map(p=>p[1]));
          const xs=points.filter(p=>p[1]===bottom).map(p=>p[0]);
          if(xs.length===gaps&&Math.max(...xs)-Math.min(...xs)===18*(gaps-1)){
            piece.forEach(r=>r.setAttribute('fill','#74cd97'));
            break;
          }
          points=points.map(([x,y])=>[-y,x]);
        }
      }
      break;
    }
  }
}
