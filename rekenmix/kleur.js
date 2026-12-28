const RekenKleur=(()=>{
  const {catalog,drawings,colors,texts,problem}=KleurBron;
  const {shuffle}=WerkBron;
  const modes={oefeningen:'Reken en kleur',natekenen:'Natekenen in een raster',pixeltekening:'Pixeltekening',spiegelen:'Spiegelen',platen:'Rekenkleurplaten'};
  const themes={halloween:'Halloween',herfst:'Herfst',sint:'Sinterklaas',kerst:'Kerstmis',winter:'Winter',pasen:'Pasen',lente:'Lente',zomer:'Zomer'};
  const ink=Object.fromEntries(colors.map(c=>[c.name,c.hex]));
  const blank='Achtergrond';
  const fail=msg=>{throw Error(msg)};
  function escape(value){const el=document.createElement('span');el.textContent=value;return el.innerHTML}
  function artwork(c){
    // Laat de originele generator zijn eigen kleurcode en vakken plaatsen.
    const doc=document.implementation.createHTMLDocument();
    const local={kleurplaatCatalogus:window.kleurplaatCatalogus};
    for(const [id,value] of Object.entries({theme:c.theme,picture:c.picture,range:c.range,bridge:c.bridge})){
      const input=doc.createElement('input');input.id=id;input.value=value;doc.body.append(input);
    }
    for(const [name,values] of [['table',c.tables],['op',c.operations]]){
      for(const value of values){
        const x=doc.createElement('input');x.type='checkbox';x.name=name;x.value=value;x.checked=true;doc.body.append(x);
      }
    }
    for(const id of ['preview','status','answers','bridgeSetting']){
      const el=doc.createElement('div');el.id=id;doc.body.append(el);
    }
    const api=KleurBron.illustration({
      createElement:tag=>document.createElement(tag),
      querySelectorAll:selector=>doc.querySelectorAll(selector),
      getElementById:id=>doc.getElementById(id)
    },local),preview=doc.getElementById('preview');
    if(!local.worksheet)fail(doc.getElementById('status').textContent);
    function result(){
      preview.querySelectorAll('h2,.name,.solution').forEach(x=>x.remove());
      return preview.innerHTML;
    }
    const sheet=result();
    api.renderIllustration(local.worksheet.values,true);
    return {cfg:c,task:local.kleurplaatCatalogus[c.picture].title,sheet,solution:result()};
  }
  // Zet de tekenopdrachten van het originele canvas om naar schaalbare vectoren.
  function vector(){
    const shapes=[],size={};
    const rect=(x,y,w,h,style)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" '+style+'/>';
    const ctx={
      lineWidth:1,strokeStyle:'#000',clearRect(){shapes.length=0},
      beginPath(){this.path=''},moveTo(x,y){this.path+='M'+x+' '+y},lineTo(x,y){this.path+='L'+x+' '+y},
      stroke(){shapes.push('<path d="'+this.path+'" stroke="'+this.strokeStyle+'" stroke-width="'+this.lineWidth+'"/>')},
      fillRect(x,y,w,h){shapes.push(rect(x,y,w,h,'fill="'+this.fillStyle+'"'))},
      strokeRect(x,y,w,h){shapes.push(rect(x,y,w,h,'stroke="'+this.strokeStyle+'" fill="none" stroke-width="'+this.lineWidth+'"'))},
      fillText(n,x,y){
        const dark=['#333333','#9932CC','#A0522D'].includes(this.previous);
        shapes.push('<text x="'+x+'" y="'+y+'" text-anchor="middle" dominant-baseline="central" fill="'+(dark?'white':'black')+'" font-size="'+parseFloat(this.font)+'">'+n+'</text>');
      },
      set fillStyle(v){this.previous=this.fill;this.fill=v},get fillStyle(){return this.fill}
    };
    return {ctx,size,svg:(extra='')=>'<svg xmlns="http://www.w3.org/2000/svg" width="'+size.width+'" height="'+size.height+'" viewBox="0 0 '+size.width+' '+size.height+'">'+shapes.join('')+extra+'</svg>'};
  }
  function raster(d,mode){
    const {ctx,size,svg}=vector();
    KleurBron.draw(d,mode,ctx,size);
    const sheet=svg(),{gridHeight:h,gridWidth:w,mirrorAxisColumn:axis}=d;
    const cell=(size.height-(mode==='natekenen'?15:0))/h/(mode==='natekenen'?2:1);
    const left=mode==='pixeltekening'?size.width*.4:0,top=mode==='natekenen'?cell*h+15:0;
    for(let r=0;r<h;r++)for(let k=0;k<w;k++){
      if(mode==='spiegelen'&&k<axis)continue;
      const name=d.drawingMatrix[r][mode==='spiegelen'?2*axis-k-1:k];
      if(!name||name===blank)continue;
      ctx.fillStyle=ink[name];
      ctx.fillRect(left+k*cell+.7,top+r*cell+.7,cell-1.4,cell-1.4);
    }
    return {sheet,solution:svg()};
  }
  function exercises(d,c){
    const cells=new Map();
    d.drawingMatrix.flat().forEach((name,i)=>{
      if(name===blank)return;
      if(!cells.has(name))cells.set(name,[]);
      cells.get(name).push(i);
    });
    const table=['vermenigvuldigen','delen','beide_verm_del'].includes(c.op);
    if(table&&!c.tables.length)fail('Kies minstens één tafel.');
    const max=table?(c.op==='delen'?10:100):+c.range;
    const types=({beide_verm_del:['vermenigvuldigen','delen'],beide_opt_aft:['optellen','aftrekken']})[c.op]||[c.op];
    const pools=types.map(type=>{
      const pool=[];
      for(let n=0;n<=max;n++){
        for(let i=0;i<60;i++){
          const text=problem(n,type,{numberRange:c.range,selectedTables:c.tables});
          if(!text)break;
          if(!table&&max>10&&c.bridge!=='gemengd'){
            const [a,b]=text.split(/ [+-] /).map(Number);
            const bridge=type==='optellen'?a%10+b%10>10:a%10<b%10;
            if(bridge!==(c.bridge==='met'))continue;
          }
          pool.push({text,n});break;
        }
      }
      return shuffle(pool);
    });
    const count=table?(c.tables.length>3?15:c.tables.length>=2?10:6):max===10?6:max===20?10:15;
    const used=new Set(),legend=[],values=[],entries=[...cells].map(([name,list])=>({name,list:shuffle(list),assigned:[]}));
    // Eerst één unieke uitkomst per kleur, daarna extra sommen naar rato van het aantal vakjes.
    while(legend.length<Math.max(count,cells.size)){
      const entry=entries.filter(e=>e.assigned.length<e.list.length).sort((a,b)=>a.assigned.length/a.list.length-b.assigned.length/b.list.length)[0];
      if(!entry)break;
      const next=pools[legend.length%pools.length].find(e=>!used.has(e.n))||pools.flat().find(e=>!used.has(e.n));
      if(!next)break;
      used.add(next.n);entry.assigned.push(next.n);legend.push({...next,name:entry.name});
    }
    if(legend.length<cells.size)fail('Te weinig verschillende uitkomsten voor deze kleuren. Kies meer tafels, een groter bereik of minder kleuren.');
    for(const e of entries)e.list.forEach((index,j)=>values[index]=e.assigned[j%e.assigned.length]);
    const distractors=Array.from({length:max+1},(_,i)=>i).filter(i=>!used.has(i)&&(!table||c.op==='delen'||c.tables.some(t=>i%t===0&&i/t<=10)));
    const {ctx,size,svg}=vector(),w=d.gridWidth,h=d.gridHeight;
    const cell=Math.min(684/w,(715-24*Math.ceil(legend.length/2))/h);
    size.width=w*cell;size.height=h*cell;
    const digits=String(max).length;
    ctx.font=cell*Math.min(.7,1.58/digits)+'px Arial';
    for(let k=0;k<=w;k++){ctx.beginPath();ctx.moveTo(k*cell,0);ctx.lineTo(k*cell,h*cell);ctx.stroke()}
    for(let r=0;r<=h;r++){ctx.beginPath();ctx.moveTo(0,r*cell);ctx.lineTo(w*cell,r*cell);ctx.stroke()}
    const grid=svg();
    let fills='';
    d.drawingMatrix.flat().forEach((name,i)=>{
      const x=i%w*cell,y=Math.floor(i/w)*cell;
      const n=values[i]??distractors[Math.floor(Math.random()*distractors.length)];
      if(n!=null)ctx.fillText(n,x+cell/2,y+cell/2);
      if(name!==blank)fills+='<rect x="'+(x+.5)+'" y="'+(y+.5)+'" width="'+(cell-1)+'" height="'+(cell-1)+'" fill="'+ink[name]+'"/>';
    });
    const key=answer=>'<div class="rkLegenda"><b>Kleurcode:</b>'+legend.map(e=>'<span><i style="background:'+ink[e.name]+'"></i>'+e.text+' = '+(answer?e.n:'')+'</span>').join('')+'</div>';
    return {sheet:svg()+key(false),solution:grid.replace('</svg>',fills+'</svg>')+key(true)};
  }
  function create(c){
    if(c.mode==='platen')return artwork(c);
    const d=c.drawing;
    KleurBron.validate(d);
    if(!d.drawingMatrix.some(row=>row.some(v=>v!==blank)))fail('Kies een tekening uit de bibliotheek of teken zelf in het raster.');
    if(c.mode==='spiegelen'){
      if(!d.mirrorAxisColumn||d.mirrorAxisColumn>=d.gridWidth)fail('Kies eerst een spiegelas binnen het raster.');
      if(d.drawingMatrix.some(row=>row.slice(0,Math.max(0,2*d.mirrorAxisColumn-d.gridWidth)).some(v=>v!==blank)))fail('Het spiegelbeeld past niet rechts van de as. Schuif de spiegelas naar links.');
      if(!d.drawingMatrix.some(row=>row.slice(0,d.mirrorAxisColumn).some(v=>v!==blank)))fail('Er staat geen tekening links van de spiegelas.');
    }
    const result=c.mode==='oefeningen'?exercises(d,c):raster(d,c.mode);
    return {cfg:c,task:c.title,...result};
  }

  function editDrawing(d,save){
    const modal=document.createElement('dialog');
    modal.className='rkDialog';
    modal.innerHTML='<header><b>Tekening bewerken</b><button type="button">Annuleer</button><button type="button" class="primary" disabled>Gebruik tekening</button></header><iframe title="Tekeneditor"></iframe>';
    document.body.append(modal);
    modal.onclose=()=>modal.remove();
    const frame=modal.querySelector('iframe'),apply=modal.querySelector('.primary');
    modal.querySelector('button').onclick=()=>modal.close();
    apply.onclick=()=>{
      const next=structuredClone(frame.contentWindow.tekenMix.read());
      save(next);modal.close();
    };
    const css='<style>.settings-tabs,.tool-guide,.workflow-actions,.design-stage-heading{display:none!important}#main-content{min-height:100vh}#center-panel{position:sticky;top:8px;align-self:start}#drawingCanvas{max-height:76vh!important;max-width:100%;object-fit:contain}#catalog-modal{z-index:500}</style>';
    frame.onload=()=>{
      const w=frame.contentWindow;
      function ready(){
        if(d)w.tekenMix.load(d);
        apply.disabled=false;
      }
      if(w.tekenMix)ready();else w.addEventListener('tekenklaar',ready,{once:true});
    };
    frame.srcdoc=KleurBron.html.replace('</head>',css+'</head>').replace('</body>',()=>'<script>'+KleurBron.editor+'</script></body>');
    modal.showModal();
  }
  function options(b,i,form,mode){
    const c=b.source?.cfg||{},details=$('werkDetail');
    $('task').parentElement.hidden=true;
    details.className='rkOpties';
    details.innerHTML=`
      <div id="rkRaster"><p class="zt-choice-hint no-print">Teken zelf via ‘Tekenen, bewerken of laden’ of kies een tekening uit de bibliotheek.</p>
        <label>Tekening<select id="rkFiguur"></select></label>
        <canvas id="rkMini" aria-label="Voorbeeld van de tekening"></canvas>
        <button type="button" id="rkEdit">Tekenen, bewerken of laden</button>
        <label id="rkAsBox">Spiegelas na kolom <output id="rkKolom"></output><input id="rkAs" type="range" min="1"></label>
        <label>Titel<input id="rkTitle" maxlength="90"></label>
        <label>Opdrachtzin<textarea id="rkText" rows="3" maxlength="220"></textarea></label>
      </div>
      <div id="rkThema"><label>Thema<select id="rkTheme"></select></label><label>Kleurplaat<select id="rkPicture"></select></label>
      <fieldset><legend>Oefeningen combineren</legend>${Object.entries({'+':'Optellen','−':'Aftrekken',split:'Splitsingen (ontbrekend deel)','×':'Maaltafels','÷':'Deeltafels'}).map(([v,n])=>'<label><input type="checkbox" name="rkOps" value="'+v+'">'+n+'</label>').join('')}</fieldset></div>
      <label id="rkOperation">Soort oefeningen<select id="rkOp"></select></label>
      <label id="rkBereik">Getalbereik<select id="rkRange"></select></label>
      <label id="rkBrug">Brug<select id="rkBridge"></select></label>
      <fieldset id="rkTafels"><legend>Tafels</legend><div>${Array.from({length:10},(_,i)=>'<label><input type="checkbox" name="rkTable" value="'+(i+1)+'">'+(i+1)+'</label>').join('')}</div>
      <label><input type="checkbox" id="rkAll">Alle tafels</label></fieldset>`;
    const list=(id,options,value)=>{
      const select=$(id);
      select.replaceChildren(...Object.entries(options).map(([v,n])=>new Option(n,v)));
      if(Object.hasOwn(options,value))select.value=value;
    };
    const figures=$('rkFiguur');
    for(const [name,items] of Object.entries(catalog)){
      const group=document.createElement('optgroup');group.label=name;
      items.forEach(item=>group.append(new Option(item.naam,item.bestandsnaam)));
      figures.append(group);
    }
    figures.add(new Option('Eigen tekening','eigen'));
    if(c.figure)figures.value=c.figure;
    let drawing=structuredClone(c.drawing||drawings[figures.value]);
    const axis=$('rkAs'),mini=$('rkMini');
    function preview(reset=false){
      const w=drawing.gridWidth,h=drawing.gridHeight;
      axis.max=w-1;
      if(reset)axis.value=drawing.mirrorAxisColumn||Math.floor(w/2);
      $('rkKolom').value=axis.value;
      const mirror=mode.value==='spiegelen';
      mini.width=w*20;mini.height=h*20;
      const ctx=mini.getContext('2d');
      drawing.drawingMatrix.forEach((row,r)=>row.forEach((name,k)=>{
        ctx.fillStyle=mirror&&k>=+axis.value?'white':ink[name];ctx.fillRect(20*k,20*r,20,20);
        ctx.strokeStyle='#0004';ctx.strokeRect(20*k,20*r,20,20);
      }));
      if(mirror){ctx.fillStyle='black';ctx.fillRect(+axis.value*20-2,0,4,h*20)}
      mini.style.cursor=mirror?'col-resize':'pointer';
    }
    let currentFigure=figures.value,custom=currentFigure==='eigen'?drawing:null;
    figures.onchange=()=>{
      if(figures.value==='eigen'){
        figures.value=currentFigure;
        if(custom)acceptDrawing(custom);
        else editDrawing(null,acceptDrawing);
        return;
      }
      currentFigure=figures.value;
      drawing=structuredClone(drawings[currentFigure]);
      preview(true);
    };
    function acceptDrawing(next){
      drawing=custom=next;currentFigure=figures.value='eigen';preview(true);
    }
    $('rkEdit').onclick=()=>editDrawing(drawing,acceptDrawing);
    axis.oninput=()=>preview();
    mini.onclick=e=>{
      if(mode.value!=='spiegelen')return $('rkEdit').click();
      axis.value=Math.round(e.offsetX/mini.clientWidth*drawing.gridWidth);preview();
    };
    list('rkTheme',themes,c.theme);
    function pictures(){
      list('rkPicture',Object.fromEntries(Object.entries(window.kleurplaatCatalogus).filter(([,p])=>p.theme===$('rkTheme').value).map(([k,p])=>[k,p.title])),c.picture);
    }
    $('rkTheme').onchange=pictures;pictures();
    list('rkOp',{optellen:'Optellen',aftrekken:'Aftrekken',beide_opt_aft:'Optellen en aftrekken',vermenigvuldigen:'Vermenigvuldigen',delen:'Delen',beide_verm_del:'Vermenigvuldigen en delen'},c.op);
    list('rkBridge',{gemengd:'Gemengd',zonder:'Zonder brug',met:'Met brug'},c.bridge);
    const fields=name=>[...details.querySelectorAll('[name='+name+']')];
    const checked=name=>fields(name).filter(x=>x.checked).map(x=>x.value);
    fields('rkOps').forEach(x=>x.checked=(c.operations||['+']).includes(x.value));
    fields('rkTable').forEach(x=>x.checked=(c.tables||['2','5','10']).includes(x.value));
    $('rkAll').onchange=()=>fields('rkTable').forEach(x=>x.checked=$('rkAll').checked);
    function visibility(){
      const plate=mode.value==='platen',sums=mode.value==='oefeningen',ops=checked('rkOps');
      const table=['vermenigvuldigen','delen','beide_verm_del'].includes($('rkOp').value);
      const range=plate?ops.some(k=>['+','−','split'].includes(k)):sums&&!table;
      $('rkRaster').hidden=plate;$('rkThema').hidden=!plate;
      $('rkAsBox').hidden=mode.value!=='spiegelen';
      $('rkOperation').hidden=!sums;$('rkBereik').hidden=!range;
      $('rkTafels').hidden=!(plate?ops.some(k=>['×','÷'].includes(k)):sums&&table);
      $('rkBrug').hidden=!range||$('rkRange').value==='10';
      $('rkAll').checked=checked('rkTable').length===10;
      $('error').textContent='';
    }
    function sync(first){
      const defaults=texts[mode.value]||{};
      $('rkTitle').value=first&&c.title||defaults.title||'';
      $('rkText').value=first&&c.instruction||defaults.instruction||'';
      list('rkRange',{10:'Tot 10',20:'Tot 20',100:'Tot 100',...mode.value==='platen'?{}:{1000:'Tot 1000'}},first?c.range:$('rkRange').value);
      visibility();preview(first);
    }
    mode.onchange=()=>sync(false);details.onchange=visibility;
    sync(true);form.parentElement.scrollTop=0;
    form.onsubmit=e=>{
      e.preventDefault();
      try{
        const cfg={mode:mode.value,range:$('rkRange').value,bridge:$('rkBridge').value,tables:checked('rkTable')};
        if(cfg.mode==='platen')Object.assign(cfg,{theme:$('rkTheme').value,picture:$('rkPicture').value,operations:checked('rkOps')});
        else Object.assign(cfg,{op:$('rkOp').value,figure:figures.value,drawing:{...drawing,mirrorAxisColumn:cfg.mode==='spiegelen'?+axis.value:null},title:$('rkTitle').value.trim()||texts[cfg.mode].title,instruction:$('rkText').value.trim()||texts[cfg.mode].instruction});
        const source=i>=0&&JSON.stringify(cfg)===JSON.stringify(c)?b.source:create(cfg);
        bewaarFormulier({...b,source,task:source.task,newPage:$('break').checked},i);
        i=-1;
      }catch(err){$('error').textContent=err.message}
    };
  }
  async function saveRaster(svg){
    const copy=svg.cloneNode(true);
    copy.style.removeProperty('max-height');
    copy.setAttribute('font-family','Arial,sans-serif');
    const url=URL.createObjectURL(new Blob([copy.outerHTML],{type:'image/svg+xml;charset=utf-8'}));
    try{
      const image=new Image();image.src=url;await image.decode();
      const canvas=document.createElement('canvas');
      canvas.width=Math.ceil(copy.viewBox.baseVal.width*3);
      canvas.height=Math.ceil(copy.viewBox.baseVal.height*3);
      const ctx=canvas.getContext('2d');
      ctx.fillStyle='white';ctx.fillRect(0,0,canvas.width,canvas.height);
      ctx.drawImage(image,0,0,canvas.width,canvas.height);
      const link=document.createElement('a');
      link.download='werkblad.png';link.href=canvas.toDataURL();link.click();
    }finally{URL.revokeObjectURL(url)}
  }
  function place(b,i,page,plus){
    const block=makeBlock(b,i),host=block.querySelector('.native'),s=b.source;
    block.classList.add('rkBlok');
    block.querySelector('h3').append(plus);
    const plate=s.cfg.mode==='platen';
    host.classList.add('rkBlad');
    if(plate)block.classList.add('rkPlaat');
    host.innerHTML=(plate?'':'<p>'+escape(s.cfg.instruction)+'</p>')+(answers?s.solution:s.sheet).replaceAll('tekenkader','tekenkader'+i);
    if(!plate){
      const png=document.createElement('button');
      png.className='rkPng';png.type='button';png.textContent='Raster als PNG';
      png.onclick=e=>{e.stopPropagation();saveRaster(host.querySelector('svg')).catch(()=>Bundel.notice('Het raster kon niet worden opgeslagen.'))};
      plus.before(png);
    }
    page.append(block);
      MixTekst.pasAan(block);
    if(volgensBlad(page.querySelector('.block')!==block&&(b.newPage||block.offsetTop+block.offsetHeight>1058))){
      page=makePage();page.append(block);
    }
    const svg=host.querySelector('svg');
    const space=1054-block.offsetTop-block.offsetHeight+svg.getBoundingClientRect().height/(block.getBoundingClientRect().width/block.offsetWidth);
    svg.style.maxHeight=Math.max(100,space)+'px';
    MixTekst.pasAan(host);
    return page;
  }
  return {options,create,place,modes};
})();
