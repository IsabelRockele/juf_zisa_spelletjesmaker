const Rekenspellen=(()=>{
  const panels={maze:'doolhof',machine:'inuit',pad:'rekenpad',rooster:'rooster',spring:'springpad'};
  const titles={maze:'Doolhof',machine:'IN-UIT Machine',pad:'Rekenpad',rooster:'Rekenrooster',spring:'Springpad'};
  const prefixes={maze:'d',machine:'iu',pad:'rp',rooster:'ro',spring:'sp'};
  const fail=msg=>{throw Error(msg)};
  function uniqueMaze(rows,cols,pool,build){
    for(let i=0;i<60;i++){
      const m=build(rows,cols,pool.slice(0,rows*cols));
      if(m.path.slice(0,-1).every(n=>m.conns.filter(edge=>(edge.from===n||edge.to===n)&&edge.label===m.nodes[n].sum.ans).length===1))return m;
      WerkBron.shuffle(pool);
    }
    fail('Geen eenduidig doolhof gevonden. Kies meer soorten sommen.');
  }
  function rooster(api,c){
    if(['div','mul'].includes(c.op)&&!c.tafels.length)fail('Kies minstens één tafel per rooster.');
    const g=api.getRoosterConfigData(c.id);
    const {rowBlanks,colBlanks,cellBlanks,op,nRows,nCols}=g;
    if(op==='sub'||op==='add'){
      // De bron kan terugvallen op willekeurige rijen. Behoud bereik en brug.
      const range=+c.range, pool=Array.from({length:range},(_,i)=>i+1);
      const valid=(r,k)=>{
        const bridge=op==='sub'?r%10<k%10:r%10+k%10>=10;
        return (op==='sub'?r>k:r+k<=range)&&(c.brug==='mix'||bridge===(c.brug==='yes'));
      };
      if(!g.rowNums.every(r=>g.colNums.every(k=>valid(r,k)))){
        let best=[];
        for(let attempt=0;attempt<80;attempt++){
          const cols=attempt===79?pool.slice(0,nCols):WerkBron.shuffle([...pool]).slice(0,nCols);
          const rows=pool.filter(r=>cols.every(k=>valid(r,k)));
          if(rows.length>best.length){best=rows;g.colNums=cols}
          if(rows.length>=nRows)break;
        }
        if(!best.length)fail('Geen rooster mogelijk met deze brugkeuze. Kies een groter bereik of minder kolommen.');
        WerkBron.shuffle(best);
        g.rowNums=Array.from({length:nRows},(_,i)=>best[i%best.length]);
        g.cells=g.rowNums.map(r=>g.colNums.map(k=>op==='sub'?r-k:r+k));
      }
    }
    if(op==='div'){
      // Elke verborgen kop heeft een zichtbare, deelbare som nodig.
      for(let r=0;r<nRows;r++){
        const allowed=g.colNums.filter((k,j)=>!rowBlanks[r]||!colBlanks[j]);
        if(!allowed.some(k=>g.rowNums[r]%k===0)){
          const k=Math.min(...allowed);
          g.rowNums[r]=k*WerkBron.rnd(1,+c.upto);
        }
      }
      const known=g.rowNums.map((_,r)=>r).filter(r=>!rowBlanks[r]);
      const missing=[...new Set(g.colNums.filter(k=>!known.some(r=>g.rowNums[r]%k===0)))];
      if(missing.length){
        // Eén gemeenschappelijk gegeven veelvoud waar mogelijk.
        const common=Array.from({length:+c.upto},(_,i)=>(i+1)*Math.min(...g.colNums))
          .find(v=>g.colNums.every(k=>v%k===0));
        if(common)g.rowNums[known[0]]=common;
        else g.colNums.forEach((k,j)=>{
          if(colBlanks[j])g.rowNums[known[colBlanks.slice(0,j).filter(Boolean).length]]=k;
        });
      }
      g.cells=g.rowNums.map(r=>g.colNums.map(k=>r%k?null:r/k));
      cellBlanks.forEach(row=>row.fill(true));
      rowBlanks.forEach((hide,r)=>{
        if(hide)cellBlanks[r][g.cells[r].findIndex((v,j)=>v!==null&&!colBlanks[j])]=false;
      });
      colBlanks.forEach((hide,j)=>{
        if(hide)cellBlanks[known.find(r=>g.cells[r][j]!==null)][j]=false;
      });
    }
    return g;
  }
  // Elke editor heeft zijn eigen keuzepanelen. Vernieuwen in de preview
  // gebruikt een losse kopie zodat de geopende keuzes behouden blijven.
  function editor(root,cfg={}){
    root.className='spelKeuzes';
    root.innerHTML=SpelBron.panels;
    const one=q=>root.querySelector(q),all=q=>[...root.querySelectorAll(q)];
    one('#rp-f-range').insertAdjacentHTML('beforeend','<label for="rp-brug">Brug</label><select id="rp-brug"><option value="mix">Gemengd</option><option value="no">Zonder brug</option><option value="yes">Met brug</option></select>');
    const output=document.createElement('div'),err=document.createElement('div');
    const el=id=>id==='preview-area'?output:id==='d-err'?err:one('#'+id);
    const val=id=>el(id).value;
    const api=SpelBron.init({getElementById:el,querySelector:one,querySelectorAll:all,
      createElement:t=>document.createElement(t),createTextNode:t=>document.createTextNode(t)},fail,uniqueMaze);
    all('[data-change]').forEach(x=>x.onchange=api[x.dataset.change]);
    all('[data-click]').forEach(x=>{
      x.type='button';x.onclick=api[x.dataset.click];
    });
    let mode=cfg.mode||'maze';
    function show(key){
      mode=key;
      all('.panel').forEach(p=>p.hidden=p.id!=='panel-'+panels[mode]);
    }
    show(mode);
    const controls=()=>all('#panel-'+panels[mode]+' :is(input,select)');
    function snapshot(){
      const values=controls().map(x=>x.matches('[type=checkbox],[type=radio]')?x.checked:x.value);
      const setup=Object.fromEntries(controls().filter(x=>x.id).map(x=>[x.id,x.value]));
      const configs=api.config();
      if(mode!=='rooster')configs.roosterConfigs=[];
      if(mode!=='spring')configs.spConfigs=[];
      return {mode,setup,values,configs};
    }
    if(cfg.values){
      for(const [id,value] of Object.entries(cfg.setup))if(el(id))el(id).value=value;
      api.updateUI();api.updateIUType();api.buildMachineConfig();api.updateRPUI();api.updateRPHint();
      const defaults=api.config();
      if(mode==='spring')defaults.spConfigs=cfg.configs.spConfigs;
      if(mode==='rooster')defaults.roosterConfigs=cfg.configs.roosterConfigs;
      api.restore(defaults);
      controls().forEach((x,i)=>{
        const v=cfg.values[i];
        if(typeof v==='boolean')x.checked=v;else x.value=v;
      });
      el('d-opdracht').dispatchEvent(new Event('change'));
    }
    function generate(){
      const cfg=snapshot(),pre=prefixes[mode];
      const task=mode==='spring'?'':val(pre+'-opdracht')==='custom'?val('d-opdracht-custom').trim():val(pre+'-opdracht');
      const name=val(pre+'-naam').trim(),date=val(pre+'-datum').trim();
      const escape=s=>{const span=document.createElement('span');span.textContent=s;return span.innerHTML};
      const header=api.renderWorksheetHeader(escape(name),escape(date),titles[mode],escape(task),!!(name||date));
      const parts=[];
      function add(sheet,solution,heading=header){
        parts.push({sheet:heading+sheet,solution:heading+solution});
      }
      if(mode==='maze'){
        if(!['mul','div'].includes(val('op'))&&+val('range')>=50&&!one('.soort-cb:checked'))fail('Kies minstens één soort som.');
        api.mazes.length=0;
        api.generateDoolhof();
        if(err.style.display==='block')fail(err.textContent);
        [...output.children].forEach((div,n)=>{
          const maze=api.mazes[n];
          if(n)div.querySelector('.ws-header')?.remove();
          const sheet=div.innerHTML,roads=div.querySelectorAll('line');
          maze.conns.forEach((edge,j)=>{if(edge.isCorrect)roads[2*j+1].setAttribute('stroke','#8ae1ae')});
          const h=api.mazes.length===1?header:header.replace('>Doolhof<','>Doolhof '+(n+1)+'<');
          add(sheet,div.innerHTML,h);
        });
      }
      if(mode==='machine'){
        const tables=[1,2].map(n=>all('#iu-m'+n+'-grid select').map(x=>+x.value));
        const data=api.buildGetallenRijMetUitkomsten(...tables,2+tables[0].length*2);
        const sheet=api.renderInUitSVG(...tables,data);
        let labels='';
        const text=(x,y,n)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-weight="800" font-size="18" fill="#087553">'+n+'</text>';
        tables.forEach((row,i)=>{
          const start=16+400*i;
          labels+=text(start+190,137,data['in'+(i+1)]);
          row.forEach((t,j)=>labels+=text(start+380*(j+.5)/row.length,355,data['uits'+(i+1)][j]));
        });
        add(sheet,sheet.replace('</svg>',labels+'</svg>'));
      }
      if(mode==='pad'){
        if(['mul','all'].includes(val('rp-op'))&&!one('.rp-tafel-cb:checked'))fail('Kies minstens één tafel.');
        const rows=Array.from({length:+val('rp-count')},()=>api.buildRekenpad(+val('rp-len'),val('rp-op'),+val('rp-range'),one('[name=rp-mode]:checked').value));
        if(rows.includes(null))fail('Geen geldig pad gevonden. Kies minder stappen of een ander bereik.');
        add(api.renderRekenpadSVG(rows),api.renderRekenpadSVG(rows.map(r=>({...r,vBlanks:[],oBlanks:[]}))));
      }
      if(mode==='rooster'){
        const configs=cfg.configs.roosterConfigs;
        if(!configs.length)fail('Voeg eerst een rooster toe.');
        const grids=configs.map(c=>rooster(api,c));
        const draw=sol=>'<div class="spelRoosters">'+grids.map(g=>api.renderRoosterSVG(sol?{...g,rowBlanks:[],colBlanks:[],cellBlanks:g.cells.map(()=>[])}:g)).join('')+'</div>';
        add(draw(false),draw(true));
      }
      if(mode==='spring'){
        const configs=cfg.configs.spConfigs;
        if(!configs.length)fail('Voeg eerst een springpad toe.');
        let previous=-1;
        const cards=configs.map(c=>{
          const theme=api.getThemaInfo(c.thema);
          const ex=c.type==='maze'?api.buildMazeOefening(theme,5,previous):api.buildSprongenOefening(theme,+c.sprong,+c.bereik,5,previous,c.startmode);
          if(!ex.route)fail('Kies bij een bereik tot 20 sprongen van 2. Voor grotere sprongen kies je tot 100.');
          previous=ex.padIndex;
          const card=document.createElement('div');
          card.className='spelKaart';
          card.innerHTML='<div class="spelZin">'+escape(c.opdracht)+'</div>'+ex.blockHTML;
          const cell=([r,k])=>card.querySelector('[data-r="'+r+'"][data-c="'+k+'"]');
          for(const [pos,cls,icon,label] of [[ex.startCell,'mazeEntry',ex.startIcon,'start'],[ex.endCell,'mazeExit',ex.endIcon,'einde']]){
            const node=cell(pos);
            node.classList.add(cls);
            node.insertAdjacentHTML('beforeend','<span class="spelIcoon">'+icon+'<small>'+label+'</small></span>');
          }
          const sheet=card.outerHTML;
          ex.route.forEach(pos=>cell(pos)?.classList.add('spelRoute'));
          return {sheet,solution:card.outerHTML};
        });
        const draw=k=>'<div class="sp-worksheet">'+cards.map(c=>c[k]).join('')+'</div>';
        add(draw('sheet'),draw('solution'));
      }
      return {cfg,parts,task:titles[mode]};
    }
    function single(){
      if(mode==='maze')el('d-aantal').value='1';
      if(mode==='pad')el('rp-count').value='1';
      if(mode==='rooster'||mode==='spring'){
        const data=api.config();
        const key=mode==='spring'?'spConfigs':'roosterConfigs';
        data[key]=data[key].slice(-1);
        api.restore(data);
      }
      return generate();
    }
    return {snapshot,show,generate,single};
  }

  function create(cfg){return editor(document.createElement('div'),cfg).generate()}
  function extra(cfg){return editor(document.createElement('div'),cfg).single()}
  function options(b,i,form,mode){
    const ui=editor($('werkDetail'),b.source?.cfg);
    const task=$('task');
    task.parentElement.firstChild.textContent='Extra opdrachtzin (optioneel)';
    task.placeholder='Naast de gekozen opdracht';
    mode.onchange=()=>{ui.show(mode.value);$('error').textContent=''};
    form.parentElement.scrollTop=0;
    form.onsubmit=e=>{
      e.preventDefault();
      try{
        const same=i>=0&&JSON.stringify(ui.snapshot())===JSON.stringify(b.source.cfg);
        const source=same?b.source:ui.generate();
        bewaarFormulier({...b,source,task:task.value.trim()||source.task,newPage:$('break').checked},i);
        i=-1;
      }catch(err){$('error').textContent=err.message}
    };
  }
  function place(b,i,page,plus){
    b.source.parts.forEach((part,n)=>{
      const block=makeBlock(b,i),host=block.querySelector('.native');
      block.classList.add('spelBlok');
      const heading=block.querySelector('h3');
      if(!n){
        plus.title='Voeg één nieuw spel toe met de instellingen van het laatste spel in deze opdracht';
        heading.append(plus);
      }
      host.classList.add('spelBlad','spel-'+b.source.cfg.mode);
      host.innerHTML=answers?part.solution:part.sheet;
      // Eén titelbalk met de originele titel en de bediening van Rekenmix.
      const title=host.querySelector('.ws-header > div:not(.ws-naam-datum) span');
      if(b.task===b.source.task)heading.children[1].textContent=title.textContent;
      title.parentElement.remove();
      host.querySelectorAll('svg [id]').forEach(node=>{
        const old=node.id;
        node.id='spel-'+i+'-'+n+'-'+old;
        host.querySelectorAll('[marker-end="url(#'+old+')"]').forEach(x=>x.setAttribute('marker-end','url(#'+node.id+')'));
      });
      page.append(block);
      if(volgensBlad(page.querySelector('.block')!==block&&(b.newPage||block.offsetTop+block.offsetHeight>1058))){
        page=makePage();page.append(block);
      }
      if(block.offsetTop+block.offsetHeight>1058){
        host.style.zoom=Math.min(1,(1054-block.offsetTop-block.offsetHeight+host.offsetHeight)/host.offsetHeight);
      }
    });
    return page;
  }
  return {create,extra,options,place,titles};
})();
