// Alleen op de afzonderlijke toolpagina's. De editie is een visueel label, geen toegangscontrole.
(() => {
  const script = document.currentScript;
  const tool = script.dataset.tool;
  const root = document.documentElement;
  const query = new URLSearchParams(location.search);
  const shared = ['wereldbol','zon-en-planeten','bordklok','tekenwereld','Zisa-Muziekatelier',
    'pentomino_studio_volledige_tool','zisa-lezen-m3-compleet'].includes(tool);
  const requested = (['rad','QR'].includes(tool) && query.get('mode') === 'ontdek' && 'ontdek') || location.pathname.match(/\/(pro|ontdek)\//)?.[1] ||
    (shared && (query.get('edition') || query.get('editie') ||
      (query.get('ontdek') === '1' ? 'ontdek' : query.get('pro') === '1' ? 'pro' : ''))) || 'gratis';
  const edition = ['ontdek','pro'].includes(requested) ? requested : 'gratis';
  const $ = sel => document.querySelector(sel);
  root.dataset.zisaTool = tool;
  // De grote bundeltitel staat los van de namen van de oefeningen.
  const pageTitles = (() => {
    const defaults = {
      spelling:false, rekenbundel:false, bundel_getallen:false, blokkenbouwsels:false,
      geldrekenen:false, taalsystematiek:true, leesbooster:true, leesbundels:true,
      schrijfgenerator:true, tempotoetsen:true, 'reken-doolhof-generator':true,
      rekendriehoek:true, rekenpiramide:true, rekenvierkanten:true, rekencirkels:true,
      sudoku:true, pijlenpuzzel:true
    };
    if (!Object.hasOwn(defaults,tool)) return;
    if(window.parent!==window){
      try{if(/dagelijkse[-_]?kost|klasmanagement/i.test(parent.location.pathname))return}catch{}
    }
    const style=document.createElement('style');
    style.textContent=`
      .zt-page-rule {display:flex;align-items:center;justify-content:space-between;gap:12px;margin:12px 0;font:700 15px Nunito,Arial;color:#23394e}
      .zt-page-rule select {font:inherit;color:#223a52;background:white;border:1px solid #cddbe7;border-radius:9px;padding:8px;max-width:65%}
      html[data-zisa-tool=spelling] .werkblad .zt-bundeltitel {
        color:#23394e;font:800 21px/1.23 Nunito,Arial,sans-serif;overflow-wrap:anywhere;
        text-align:center;border-bottom:2px solid #264563;padding:2px 0 7px;margin:7px 0 10px;
      }
      html[data-zisa-tool=spelling] body .werkblad .zt-opdrachttitel {
        font:800 17px/1.25 Nunito,Arial,sans-serif!important;color:#23394e!important;
        background:transparent!important;text-align:left!important;border:0!important;
        margin:7px 0 5px!important;padding:0!important;overflow-wrap:anywhere;
      }
      html[data-zisa-tool=spelling] #preview .zt-bundeltitel {cursor:pointer}
      html[data-zisa-tool=spelling] .werkblad .ov01-header:has(.zt-opdrachttitel){margin-bottom:7px}
      html[data-zt-herhaal=nee][data-zisa-tool=taalsystematiek] .page ~ .page > header h2,
      html[data-zt-herhaal=nee][data-zisa-tool=leesbooster] .paper ~ .paper .zt-reading-title,
      html[data-zt-herhaal=nee][data-zisa-tool=leesbundels] .paper ~ .paper .page-head > b,
      html[data-zt-herhaal=nee][data-zisa-tool=tempotoetsen] .tp-papier ~ .tp-papier header h2,
      html[data-zt-herhaal=nee][data-zisa-tool=reken-doolhof-generator] .worksheet ~ .worksheet .ws-header > div:has(>span:only-child){display:none!important}
      @media print{.zt-page-rule{display:none!important}}
    `;
    document.head.append(style);
    let repeat=defaults[tool];
    function set(value){
      repeat=value;
      root.dataset.ztHerhaal=value?'ja':'nee';
    }
    set(repeat);
    function options(dialog,before){
      const label=document.createElement('label');
      label.className='zt-page-rule no-print';
      label.innerHTML='Grote titel<select aria-label="Grote titel tonen"><option value="first">Alleen op de eerste pagina</option><option value="all">Op elke pagina</option></select>';
      label.querySelector('select').value=repeat?'all':'first';
      before.before(label);
    }
    function save(dialog){
      const field=dialog.querySelector('.zt-page-rule select');
      if(!field)return;
      set(field.value==='all');
      if(tool==='spelling'){
        const preview=$('#preview'),week=$('#wd-paneel-preview');
        if(preview)window.zisaSpellingKop(preview);
        if(week)window.zisaSpellingKop(week,'wd-paneel-preview');
      }
    }
    function repeatPdf(doc,t,x,y,width){
      if(!repeat||!t)return 0;
      const font=doc.getFont(),size=doc.getFontSize(),color=doc.getTextColor(),line=doc.getLineWidth(),stroke=doc.getDrawColor();
      doc.setFont('helvetica','bold');doc.setFontSize(18);
      const points=Math.min(18,18*width/Math.max(1,doc.getTextWidth(t)));
      doc.setFontSize(points);doc.setTextColor(35,57,78);
      doc.text(t,x+width/2,y+6,{align:'center'});
      doc.setDrawColor(38,69,99);doc.setLineWidth(.45);doc.line(x,y+9,x+width,y+9);
      doc.setFont(font.fontName,font.fontStyle);doc.setFontSize(size);doc.setTextColor(color);doc.setDrawColor(stroke);doc.setLineWidth(line);
      return 14;
    }
    return {options,save,repeatPdf,get all(){return repeat}};
  })();
  if(pageTitles)window.ZisaTitels=pageTitles;
  // Eén instelling voor opdrachtzinnen. Alleen de vormgeving wordt bewaard.
  const eigenOpmaak = (() => {
    const apart = /dagelijkse[-_]?kost|klasmanagement/i;
    if (apart.test(location.pathname)) return true;
    try { return window.parent!==window && apart.test(parent.location.pathname); } catch { return false; }
  })();
  function opdrachtStijlen() {
    // De geldbundel heeft eigen instellingen voor titel, naam, datum en hulpkaders.
    if(tool==='geldrekenen' && $('#bladopties') && $('#opmaak'))return;
    const targets = {
      bundel_getallen:['.title-row-inner','.exercise-title'],
      rekenmix:['.page .block > h3','.page .block > h3 > span:nth-child(2)'],
      rekenbundel:['.opdrachtzin-wrapper','.opdrachtzin-tekst'],
      kalender:['.preview-opdracht'],kloklezen:['.preview-opdracht'],
      geldrekenen:['.oefening-sectie > .sectie-titel'],
      blokkenbouwsels:['.opdrachtkader','.opdracht-zin,.opdracht-zin-deel'],
      taalsystematiek:['.exercise-intro .instruction'], meetkundebundelmaker:['.exercise .prompt'],
      spelling:['.ov01-stappen,.ov01-zin-vraag,.opdracht-instructie,.ov29-opdracht','.ov01-stap-rij > span:last-child,.spelling-opdracht-doel:not(.ov01-stappen-label),.ov01-zin-vraag,.opdracht-instructie,.ov29-opdracht'],
      leesbooster:['.block .level-note'],leesbundels:['.paper .instruction'],
      tempotoetsen:['.tp-opdracht'], lettertetris:['.worksheet-subtitle'],
      woordzoeker:['#previewOpdracht','#opdrachtzin'], zoekverschillen:['#worksheetInstruction'],
      lettercode:['.lettercode-sheet-header p'],doolhof:['#worksheetInstruction'],
      coderen:['.code-opdrachtzin'],'reken-doolhof-generator':['.ws-header > div:last-child:not(:has(span)),.zt-padzin'],
      rekenrooster:[],rekencirkels:[],pijlenpuzzel:[],sudoku:[],slangendoolhof:[],
      reken_en_kleur:['#worksheet-preview-instruction','#worksheetInstructionInput'],
      rekenpiramide:['.zo-zin'],rekendriehoek:['.zo-zin'],rekenvierkanten:['.zo-zin'],rekenweg:['.zo-zin'],
      schrijfgenerator:[],punttekening:[],schaduw:[],kruiswoordpuzzel:['.zt-kruiszin']
    };
    if (!Object.hasOwn(targets,tool)) return;
    if(window.parent!==window){
      try{if(/dagelijkse[-_]?kost|klasmanagement/i.test(parent.location.pathname))return}catch{}
    }
    const [box,field=box]=targets[tool];
    const names={A:'Zachtblauw kader',B:'Lijntje links',C:'Zachtlila kader',D:'Enkel een onderlijn',E:'Wit kader met fijne rand'};
    const styleColors={A:'blauw',B:'wit',C:'lila',D:'wit',E:'wit'};
    const outlineColor='#526b80';
    const key='zisa.opdrachtstijl.v1', edits=new Map(), drawn=new Set(), sources=new WeakMap();
    let choice='A';
    function read(){try{const v=localStorage.getItem(key);return Object.hasOwn(names,v)?v:'A'}catch{return 'A'}}
    const clean=t=>t.trim().replace(/\s+/g,' ');
    const text=t=>edits.get(clean(t))??t;
    const helpTargets={
      spelling:'.ov01-zin-blok,.ov11-zin-extra,.ov12-zin-extra,.g2-ov01-modelleer,.ov05-verlengsteun,.ov06-woordbank,.ov11-woordbank,.ov15-woordbank,.ov16-regelkaart,.ov22-uitleg,.ov22-woordbank,.ov29-uitleg,.ov32-uitleg,.ov32-woordbank,.ov35-uitleg,.wd-leerlingenblad-tip',
      taalsystematiek:'.exercise-intro .hint,.exercise-intro .example,.lesson-tip',
      meetkundebundelmaker:'.perimeter-help',
      bundel_getallen:'.gi4-g5-info-card',
      leesbundels:'.paper .hint,.paper .win-examples',
      rekenbundel:'.hv-uitleg'
    };
    const colors={
      blauw:['Zachtblauw','#eff6fc','#afcde5'],lila:['Zachtlila','#f5f0fb','#cfc0e2'],
      mint:['Mintgroen','#e8f7f1','#a5d2c1'],geel:['Zachtgeel','#fff8dd','#eacb76'],wit:['Wit met stippelrand','#ffffff',outlineColor]
    };
    const separateHelp=tool==='taalsystematiek';
    const helpKey=separateHelp?'zisa.taalsystematiek.hulpkleur.v1':'zisa.hulpkleur.v1';
    function helpChoice(){
      try{const v=localStorage.getItem(helpKey);if(Object.hasOwn(colors,v))return v}catch{}
      return separateHelp?'blauw':'auto';
    }
    function palette(){
      const value=helpChoice();
      const [,fill,stroke]=colors[value==='auto'?styleColors[choice]:value];
      return {fill,stroke,dotted:fill===colors.wit[1]};
    }
    function tint(){
      if(!helpTargets[tool])return;
      const {fill,stroke,dotted}=palette();
      root.toggleAttribute('data-zo-wit',dotted);
      root.style.setProperty('--zo-hulp',fill);
      root.style.setProperty('--zo-rand',stroke);
    }
    function colorMenu(){
      if(!helpTargets[tool])return;
      const select=document.createElement('select');
      select.id='zo-hulp';
      if(!separateHelp)select.add(new Option('Volg de opdrachtstijl','auto'));
      for(const [k,[name]] of Object.entries(colors))select.add(new Option(name,k));
      select.value=helpChoice();
      const label=document.createElement('label');
      label.textContent=separateHelp?'Kleur Onthoud en tips':'Kleur hulpkaders';label.htmlFor=select.id;
      label.append(select);
      const sample=()=>{
        const [,fill,stroke]=colors[select.value==='auto'?styleColors[modal.querySelector('input:checked').value]:select.value];
        select.style.setProperty('background-color',fill,'important');
        select.style.setProperty('border',fill===colors.wit[1]?'2px dotted '+stroke:'1px solid '+stroke,'important');
      };
      modal.querySelector('p').after(label);
      modal.onchange=sample;sample();
    }
    const style=document.createElement('style');
    const rules={
      A:'background:#eff6fc!important;border:1px solid #afcde5!important;border-radius:10px!important',
      B:'border-left:4px solid #7e9fbd!important',
      C:'background:#f5f0fb!important;border:1px solid #cfc0e2!important;border-radius:10px!important',
      D:'border-bottom:1px solid #95aaba!important',
      E:'background:#fff!important;border:1px solid '+outlineColor+'!important;border-radius:10px!important'
    };
    const selector=box?'html[data-zisa-tool="'+tool+'"] body :is('+box+'):not(:empty)':'.zo-unused';
    style.textContent=`
      .zo-control, .zo-dialog {font:600 15px/1.4 Nunito,Arial,sans-serif;color:#203b52}
      html body button.zo-control {flex:0 0 auto;background:#f4efff!important;border:1px solid #ded0f4!important;border-radius:12px!important;color:#583b77!important;padding:8px 12px!important;font:800 14px Nunito,Arial!important;cursor:pointer;min-height:38px;white-space:nowrap}
      @media screen {aside>.zo-control,.zt-options>.zo-control,#left-panel>.zo-control {display:block!important;width:calc(100% - 24px)!important;margin:8px 12px!important;align-self:center;grid-column:1/-1}}
      .zo-dialog {width:min(485px,94vw);max-height:88dvh;box-sizing:border-box;padding:22px;border:1px solid #eadfe6;border-radius:20px;margin:auto;background:white;overflow:auto}
      .zo-dialog:not([open]){display:none!important}
      .zo-dialog::backdrop{background:#19364c52}
      .zo-dialog h2{margin:0 0 12px;font:800 21px Nunito,Arial;color:#203b52}
      .zo-dialog label {display:flex;align-items:center;gap:8px;margin:9px 0;cursor:pointer}
      .zo-dialog input[type=radio]{appearance:auto;display:inline-block;width:17px;height:17px;accent-color:#62408b;margin:0}
      .zo-dialog label span {flex:1}
      .zo-dialog input:checked+span::after {content:'✓';float:right}
      .zo-dialog textarea {font:inherit;color:inherit;display:block;width:100%;padding:8px;box-sizing:border-box;border:1px solid #b6c8d6;border-radius:9px;background:white;resize:vertical}
      .zo-dialog footer {position:sticky;bottom:-22px;background:white;display:flex;justify-content:flex-end;gap:10px;padding:14px 0}
      .zo-dialog button {cursor:pointer;padding:9px 16px;background:#fff;color:#254561;border:1px solid #d5e0e6;border-radius:10px;font:inherit}
      .zo-dialog button:last-child{background:#ffdf98;color:#644319;border-color:#efc36b}
      @media print{html body button.zo-control,html body dialog.zo-dialog{display:none!important}}
      ${selector},.zo-dialog label span {color:#1c3c58!important;font:700 11.5pt/1.3 Nunito,Arial,sans-serif!important;box-sizing:border-box!important;white-space:normal!important;overflow-wrap:anywhere;box-shadow:none!important;text-align:left!important;padding:6px 10px!important;background:white!important;border:0!important;border-radius:0!important;print-color-adjust:exact!important;-webkit-print-color-adjust:exact!important}
      ${selector} :is(.exercise-title,.opdrachtzin-tekst,.opdracht-zin,.opdracht-zin-deel,.ov01-stap-rij,.ov01-stappen-label,.ov01-stap-rij span:not(.ov01-vakje)) {color:inherit!important;font:inherit!important;background:transparent!important}
      ${selector} :is(.title-delete-btn,.title-add-btn){color:#264967!important;background:white!important}
      ${Object.keys(names).map(k=>selector.replace('html','html[data-opmaak="'+k+'"]')+',.zo-dialog label span[data-k="'+k+'"]{'+rules[k]+'}').join('\n')}
    `;
    // Behoud de rand van het blad en van de invulvakken. De oefening zelf heeft al een opdrachtkader.
    if(!eigenOpmaak && ['rekenbundel','kalender','kloklezen'].includes(tool))
      style.textContent+='.preview-blok:has(.preview-opdracht,.opdrachtzin-wrapper){border:none!important;box-shadow:none!important;border-radius:0!important}';
    if(!eigenOpmaak && tool==='leesbooster')
      style.textContent+='.paper .block:has(.level-note){border-color:transparent!important;background:white!important}';
    if(tool==='geldrekenen')style.textContent+='html[data-zisa-tool="geldrekenen"] .oefening-sectie > .sectie-titel{text-decoration:none!important}';
    if(helpTargets[tool]){
      const whiteHelp='html[data-zo-wit][data-zisa-tool="'+tool+'"] body :is('+helpTargets[tool]+')';
      style.textContent+=whiteHelp+':not(.hv-uitleg){border:2px dotted '+outlineColor+'!important}'+
        whiteHelp+' > :is(b,strong,h3,h4,.ov06-bank-titel,.gi4-g5-info-title),'+whiteHelp+' > strong > em{font-weight:800!important;color:#1c3c58!important}'+
        'html[data-zo-wit] .hv-uitleg svg>rect:first-child{stroke-width:2;stroke-dasharray:0.1 4;stroke-linecap:round}'+
        'html:not([data-zo-wit]) .hv-uitleg svg>rect:first-child{stroke-width:1;stroke-dasharray:none}';
      style.textContent+='html[data-zisa-tool="'+tool+'"] body :is('+helpTargets[tool]+'){background-color:var(--zo-hulp)!important;border-color:var(--zo-rand)!important;color:#1c3c58!important;print-color-adjust:exact!important;-webkit-print-color-adjust:exact!important}'+
        '.zo-dialog #zo-hulp{font:inherit;color:#1c3c58;max-width:60%;margin-left:auto;border:1px solid;padding:7px;border-radius:8px}'+
        'html body :is(.ov22-uitleg,.ov29-uitleg,.ov32-uitleg,.ov35-uitleg,.ov16-regelkaart,.ov06-woordbank)>:is(b,.ov06-bank-titel){color:#1c3c58!important}.hv-uitleg svg>rect:first-child{fill:var(--zo-hulp)!important;stroke:var(--zo-rand)!important}';
    }
    document.head.append(style);
    const control=document.createElement('button'),modal=document.createElement('dialog');
    control.type='button';control.className='zo-control no-print';control.title=pageTitles?'Kies waar de grote titel verschijnt en pas de opdrachtzinnen aan':'Opmaak en tekst van de opdrachtzinnen aanpassen';
    modal.className='zo-dialog no-print';modal.setAttribute('aria-label',pageTitles?'Titel en opdrachtzinnen':'Opdrachtzinnen');
    for(const el of [control,modal])el.dataset.html2canvasIgnore='true';
    function prepare(host=document,collect=false) {
      const entries=new Map();
      if(field)for(const el of host.querySelectorAll(field)){
        if(el.closest('.zo-dialog')||el.querySelector('button,input,canvas,svg,select'))continue;
        const input=el.matches('input,textarea');
        const raw=input?el.value:el.textContent;
        if(!raw?.trim())continue;
        const old=sources.get(el);
        if(old&&old.shown!==raw)sources.delete(el);
        const original=old?.shown===raw?old.original:raw;
        if(!input&&text(original)!==raw&&document.activeElement!==el){
          if(!sources.has(el)) sources.set(el,{original,shown:text(original),nodes:[...el.childNodes]});
          const saved=sources.get(el);
          saved.shown=text(original);
          if(saved.shown===original)el.replaceChildren(...saved.nodes);
          else el.textContent=saved.shown;
        }
        if(collect&&(el.getClientRects().length||input||tool==='kloklezen'||tool==='leesbundels'||tool==='tempotoetsen'))entries.set(clean(original),input?el:null);
      }
      return entries;
    }
    function apply(v){
      choice=root.dataset.opmaak=v;tint();
      control.textContent=(pageTitles?'Titel en opdrachtzinnen · ':'Opdrachtzinnen · ')+v;
      prepare();
      window.dispatchEvent(new Event('zisa-opdracht'));
    }
    control.onclick=()=>{
      modal.innerHTML='<h2>Opmaak opdrachtzinnen</h2>'+Object.entries(names).map(([k,n])=>'<label><input type="radio" name="zo-style" value="'+k+'" '+(choice===k?'checked':'')+'><span data-k="'+k+'">'+k+' · '+n+'</span></label>').join('')+'<p>Je keuze geldt voor alle werkbladen op dit toestel.</p><h2>Tekst aanpassen</h2>';
      colorMenu();pageTitles?.options(modal,modal.querySelectorAll("h2")[1]);
      const entries=prepare(document,true),inputs=[];
      for(const t of drawn)if(!entries.has(t))entries.set(t,null);
      if(entries.size)modal.insertAdjacentHTML('beforeend','<p>Dezelfde zin wijzigt overal op dit werkblad.</p>');
      if(!entries.size)modal.insertAdjacentHTML('beforeend','<p>Maak eerst een oefening met een opdrachtzin.</p>');
      for(const [t,el] of entries){
        const a=document.createElement('textarea');
        a.rows=2;a.value=el?el.value:text(t);a.setAttribute('aria-label','Opdrachtzin '+(inputs.length+1));
        a.maxLength=el?.maxLength>0?el.maxLength:Math.max(180,t.length);
        modal.append(a);inputs.push({t,el,a});
      }
      modal.insertAdjacentHTML('beforeend','<footer><button type="button">Annuleren</button><button type="button">Toepassen</button></footer>');
      modal.querySelector('button').onclick=()=>modal.close();
      modal.querySelector('button:last-child').onclick=()=>{
        for(const {t,el,a} of inputs){
          if(a.value===(el?el.value:text(t)))continue;
          const value=clean(a.value)||t;
          if(el){if(el.value!==value){el.value=value;el.dispatchEvent(new Event('input',{bubbles:true}))}}
          else if(value===t)edits.delete(t);else edits.set(t,value);
        }
        const v=modal.querySelector('input:checked').value;
        try{
          if(helpTargets[tool])localStorage.setItem(helpKey,modal.querySelector('#zo-hulp').value);
          localStorage.setItem(key,v);
        }catch{}
        pageTitles?.save(modal);modal.close();apply(v);
      };
      modal.showModal();modal.scrollTop=0;
    };
    window.addEventListener('storage',e=>{if(e.key===key||e.key===helpKey)apply(read())});
    function frame(doc,x,y,w,h){
      doc.setLineWidth(choice==='B'?1:.27);
      if(choice==='B'||choice==='D'){
        if(choice==='B'){doc.setDrawColor('#7e9fbd');doc.line(x,y,x,y+h)}
        else{doc.setDrawColor('#95aaba');doc.line(x,y+h,x+w,y+h)}
      }else{
        const [,fill,stroke]=colors[styleColors[choice]];
        doc.setFillColor(fill);doc.setDrawColor(choice==='E'?outlineColor:stroke);
        doc.roundedRect(x,y,w,h,2,2,'FD');
      }
      doc.setTextColor('#1c3c58');
    }
    function pdf(doc,t,x,y,w,h=10){
      if(!t)return;
      const font=doc.getFont(),size=doc.getFontSize(),color=doc.getTextColor(),line=doc.getLineWidth(),fill=doc.getFillColor(),stroke=doc.getDrawColor();
      doc.setFont('helvetica','bold');
      let fs=11.5,rows;
      do{doc.setFontSize(fs);rows=doc.splitTextToSize(text(t),w-6);if(rows.length*fs*.41<h-1)break;fs-=.5}while(fs>=5);
      frame(doc,x,y,w,h);
      doc.text(rows,x+3,y+h/2+fs*.12-(rows.length-1)*fs*.203);
      doc.setFont(font.fontName,font.fontStyle);doc.setFontSize(size);doc.setTextColor(color);doc.setDrawColor(stroke);doc.setFillColor(fill);doc.setLineWidth(line);
    }
    function canvas(ctx,t,x,y,w,h){
      drawn.add(clean(t));ctx.save();ctx.beginPath();
      if(choice==='B'||choice==='D'){
        ctx.strokeStyle=choice==='B'?'#7e9fbd':'#95aaba';ctx.lineWidth=choice==='B'?4:1;
        ctx.moveTo(x,y+h);ctx.lineTo(choice==='B'?x:x+w,choice==='B'?y:y+h);
      }else{
        const [,fill,stroke]=colors[styleColors[choice]];
        ctx.fillStyle=fill;ctx.strokeStyle=choice==='E'?outlineColor:stroke;ctx.lineWidth=1;
        ctx.roundRect(x,y,w,h,8);ctx.fill();
      }
      ctx.stroke();ctx.fillStyle='#1c3c58';const two=tool==='pijlenpuzzel';ctx.font='700 '+Math.round(h*(two ? .29 : .51))+'px Nunito,Arial';ctx.textAlign='left';ctx.textBaseline='middle';
      if(two){
        const words=text(t).split(' ');let first='';
        while(words.length&&ctx.measureText(first+' '+words[0]).width<w-20)first+=(first?' ':'')+words.shift();
        ctx.fillText(first,x+10,y+h*.29,w-20);
        ctx.fillText(words.join(' '),x+10,y+h*.71,w-20);
      }else ctx.fillText(text(t),x+10,y+h/2,w-20);ctx.restore();
    }
    function preview(before,t){
      if(!before)return;
      const line=document.querySelector('.zo-zin')||document.createElement('p');
      line.className='zo-zin';line.textContent=t;
      if(!line.isConnected)before.before(line);
    }
    window.ZisaOpdracht={palette,preview,frame,pdf,canvas,text,prepare,drawn};
    choice=root.dataset.opmaak=read();tint();
    control.textContent=(pageTitles?'Titel en opdrachtzinnen · ':'Opdrachtzinnen · ')+choice;
    function mount(changes){
      const bar=document.querySelector('.zt-head .zt-actions')||document.querySelector('.zt-head');
      if(!bar)return;
      if(tool==='spelling'){
        const side=[...document.querySelectorAll('#modus-werkblad aside.sidebar,#hb-sidebar,aside.wd-paneel-zijbalk')].find(el=>el.getClientRects().length);
        if(side&&control.parentNode!==side)side.prepend(control);
      }
      if(!control.isConnected){
        const left=tool==='rekenweg'?null:$('aside.zt-split > .zt-options,aside.settings-panel,aside.tp-zijbalk,aside.sidebar:has(.sidebar-content),aside#left-panel,div#left-panel,aside.panel.controls,aside.zt-play-options,aside.settings')||
          (tool==='rekenmix'?$('aside'):['leesbooster','schrijfgenerator'].includes(tool)?$('.sidebar'):null);
        if(left)left.prepend(control);
        else if(bar.classList.contains('zt-actions'))bar.before(control);
        else bar.append(control);
      }
      if(!modal.isConnected)document.body.append(modal);
      if(edits.size&&(!changes||changes.some(c=>c.addedNodes.length)))prepare();
    }

    setTimeout(()=>{
      if(tool==='rekenweg')preview($('#drawingCanvasContainer'),'Los op.');
      if(tool==='rekenvierkanten')preview($('.canvas-frame'),'Vul de ontbrekende getallen in. Elke rij en elke kolom moet kloppen.');
      mount();const observer=new MutationObserver(mount);
      observer.observe(document.body,{childList:true,subtree:true});
      if(tool==='spelling')for(const el of document.querySelectorAll('#modus-werkblad,#modus-herhaling,#modus-weekdictee'))observer.observe(el,{attributes:true,attributeFilter:['style','hidden']})},0);
  }
  opdrachtStijlen();
  // Naam, datum en titel delen één bron met de bestaande werkbladmakers.
  const titleFields = {
    Leeskaartjes:'#titelInput', rekenrooster:'#werkbladTitel', reken_en_kleur:'#worksheetTitleInput',
    rekenmix:'#title', rekenbundel:'#bundel-titel', meetkundebundelmaker:'#title',
    taalsystematiek:'#title', woordzoeker:'#werkbladTitel', zoekverschillen:'#worksheetTitle',
    schrijfgenerator:'#worksheetTitleDisplay', punttekening:'#titleInput',
    lettercode:'#worksheetTitleInput', spelling:'#hb-boekje-titel'
  };
  const previews = {
    rekenbundel:'#preview-inhoud > .leeg-state, #preview-inhoud:has(> .preview-blok)',
    kalender:'#bundelOefeningen', kloklezen:'#bundelPreview > .preview-leeg, #bundelPreview:has(> .preview-blok)',
    taalsystematiek:'#preview', meetkundebundelmaker:'#empty',
    leesbooster:'#pages > .empty-state', spelling:'#hb-pages > .hb-leeg, #preview > .preview-leeg, #wd-paneel-preview > .preview-leeg',
    schrijfgenerator:'#worksheetPreviewPages',
    'reken-doolhof-generator':'.zt-play-pages #preview-area', lettercode:'#center-panel',
    kruiswoordpuzzel:'#center-panel, #vwWerkbladContainer', woordzoeker:'#worksheet-preview',
    schaduw:'#werkbladWeergave', punttekening:'.preview-panel', coderen:'#output-container',
    zoekverschillen:'#puzzel-container'
  };
  const nativeHeadings = {
    bundel_getallen:'#sheet .sheetHeader', blokkenbouwsels:'#werkblad', geldrekenen:'#werkblad',
    rekenmix:'#pages .page', taalsystematiek:'#preview .page header', meetkundebundelmaker:'#pages .page-header'
  };
  const ownTitles = new Map();
  function headingKey(el) {
    if (tool === 'spelling') return el.closest('#preview,#wd-paneel-preview,#hb-pages')?.id;
    if (tool === 'kruiswoordpuzzel') return el.id;
    return tool;
  }
  window.zisaWerkbladtitel = (fallback, key) => ownTitles.get(key || headingKey(root)) || fallback;
  if (tool === 'spelling') {
    window.zisaSpellingKop = (scope,key = 'preview',start=0) => {
      const week=key==='wd-paneel-preview';
      const title=ownTitles.get(key)||(week?'Weekdictee':'Spellingbundel');
      const sheets=[...scope.querySelectorAll('.werkblad')];
      const firstWeekTitle=scope.querySelector('.weekdictee-titel');
      sheets.forEach((sheet,index)=>{
        const show=start+index===0||pageTitles?.all;
        if(week){
          const heading=sheet.querySelector('.weekdictee-titel');
          if(heading&&ownTitles.has(key)){
            const badge=heading.querySelector('.oplossingen-badge');
            heading.textContent=title;
            if(badge)heading.append(badge);
          }
          let copy=sheet.querySelector('.zt-week-copy');
          if(index&&!heading&&show&&firstWeekTitle){
            if(!copy){copy=document.createElement('div');copy.className='zt-week-copy zt-bundeltitel';sheet.prepend(copy)}
            copy.textContent=ownTitles.get(key)||firstWeekTitle.textContent;
          }else copy?.remove();
          return;
        }
        const task=sheet.querySelector('h2[data-bewerk-id^="titel"],.ov01-titel,.g2-ov01-titel');
        if(task)task.classList.add('zt-opdrachttitel');
        let main=sheet.querySelector('.zt-bundeltitel');
        if(!show){main?.remove();return}
        if(!main){
          main=document.createElement('div');
          main.className='zt-bundeltitel';
          main.setAttribute('role','heading');main.setAttribute('aria-level','1');
          if(task)task.before(main);
          else sheet.prepend(main);
        }
        if(main.textContent!==title)main.textContent=title;
      });
      if(scope.id==='preview' && scope.isConnected){
        for(const sheet of sheets){
          const paper=sheet.closest('.bundel-papier');
          if(!paper?.clientWidth||!paper.clientHeight)continue;
          const footer=paper.querySelector('.ov01-voettekst,.g2-ov01-voettekst');
          const space=paper.clientHeight-(footer?footer.offsetHeight+10:0);
          const scale=Math.min(1,space/Math.max(1,sheet.scrollHeight),paper.clientWidth/Math.max(1,sheet.scrollWidth));
          sheet.style.transform='scale('+scale+')';
          paper.dataset.schaal=scale;
        }
      }
    };
  }
  function identity() {
    const row = document.createElement('div');
    row.className = 'zt-identity';
    row.innerHTML = '<span>Naam:</span><span>Datum:</span>';
    return row;
  }
  function titleSource(host) {
    if (tool === 'spelling' && !host.closest('#hb-pages')) return null;
    return titleFields[tool] && $(titleFields[tool]);
  }
  function editTitle(button, host) {
    const source = button.isContentEditable ? button : titleSource(host);
    const dialog = document.createElement('dialog');
    dialog.className = 'zt-edit-heading';
    dialog.innerHTML = '<form method="dialog"><label>Titel van het werkblad<input required></label><div><button value="cancel" formnovalidate>Annuleren</button><button value="save" type="submit">Bewaren</button></div></form>';
    const input = dialog.querySelector('input');
    if(tool==='spelling')dialog.querySelector('label').firstChild.textContent='Grote titel van de bundel';
    pageTitles?.options(dialog,dialog.querySelector('form > div'));
    input.maxLength = source?.maxLength > 0 ? source.maxLength : 60;
    input.value = source?.value ?? (eigenOpmaak ? null : source?.textContent) ?? (button.classList.contains('zt-change-title')
      ? window.zisaWerkbladtitel(getComputedStyle(root).getPropertyValue('--zt-titel').trim().slice(1,-1))
      : button.textContent);
    dialog.querySelector('[value=cancel]').type = 'button';
    dialog.querySelector('[value=cancel]').onclick = () => dialog.close();
    dialog.onclose = () => {
      const value = input.value.trim();
      dialog.remove();
      if (dialog.returnValue !== 'save' || !value) return;
      pageTitles?.save(dialog);
      if (tool === 'schrijfgenerator') {
        $('#worksheetTitleInput').value = value;
        window.saveWorksheetTitleEdit();
      } else if (source) {
        if ('value' in source) source.value = value;
        else source.textContent = value;
        for (const type of ['input','change']) source.dispatchEvent(new Event(type,{bubbles:true}));
      } else {
        ownTitles.set(headingKey(host),value);
        if (tool === 'spelling') {
          const scope = host.closest('#preview,#wd-paneel-preview');
          if (scope) window.zisaSpellingKop(scope,headingKey(host));
        }
        if (tool === 'kruiswoordpuzzel' && host.id === 'vwWerkbladContainer' && host.querySelector('h2')) host.querySelector('h2').textContent = value;
        if (tool === 'kloklezen') $('#previewWeergave')?.dispatchEvent(new Event('change'));
        window.dispatchEvent(new Event('zisa-titel'));
      }
      updateHeadings();
    };
    document.body.append(dialog);
    dialog.showModal();
    input.select();
  }
  // Houd de bewerkknop buiten het blad. Ook exports die de schermopmaak
  // kopiëren of de titel als tekst uitlezen, krijgen zo alleen de titel.
  const pencil = '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 16 17 3a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1zM14 6l4 4M4 16l4 4"/></svg>Titel aanpassen';
  function labelPencil(button) {
    button.classList.add('zt-pencil','no-print');
    button.dataset.html2canvasIgnore = 'true';
    button.innerHTML = pencil;
  }
  function titleHint(schedule) {
    const writer = $('#worksheetTitleView .worksheet-title-edit-btn');
    if (writer) {
      labelPencil(writer);
      return () => {};
    }
    const hint = document.createElement('button');
    hint.type = 'button';
    hint.hidden = true;
    labelPencil(hint);
    const extra = {
      lettercode:'.lettercode-sheet-header h2', woordzoeker:'#previewTitel',
      spelling:'#hb-pages .hb-boekje-titel'
    };
    const selector = '.zt-sheet-top > button:not(.zt-pencil),[data-zt-editable]' + (extra[tool] ? ',' + extra[tool] : '');
    const watcher = new ResizeObserver(schedule);
    let anchor;
    function follow(title) {
      if (anchor === title) return;
      watcher.disconnect();
      anchor = title;
      if (title) watcher.observe(title);
    }
    function dock(slot) {
      hint.hidden = !slot;
      if (!slot) return;
      if (hint.classList.contains('zt-pencil-side')) hint.classList.remove('zt-pencil-side');
      if (hint.parentElement !== slot) slot.prepend(hint);
    }
    function position() {
      if (!anchor?.isConnected) return;
      const rect = anchor.getBoundingClientRect();
      const bounds = anchor.closest('.zt-reading-head,.ws-header')?.getBoundingClientRect() || rect;
      const range = document.createRange();
      range.selectNodeContents(anchor);
      const text = range.getBoundingClientRect();
      const x = Math.round(bounds.right - 124);
      const y = Math.round((text.top + text.bottom) / 2 - 14);
      if (text.right + 8 > x || !text.width) {
        dock(anchor.closest('.zt-sheet-top,#sheet > .sheetHeader:only-child') || $('.zt-head:not(.zt-duplicate)') || $('.zt-banner'));
        return;
      }
      if (hint.parentElement !== document.body) document.body.append(hint);
      if (!hint.classList.contains('zt-pencil-side')) hint.classList.add('zt-pencil-side');
      // Volg de scrollende pagina zonder over een werkbalk of dialoog te zweven.
      const under = document.elementFromPoint(x + 62, y + 14);
      const area = anchor.closest('.zt-reading-head,.ws-header') || anchor;
      hint.hidden = !area.contains(under) || x < 0 || x + 124 > innerWidth;
      hint.style.left = x + 'px';
      hint.style.top = y + 'px';
    }
    function reposition() {
      hint.style.pointerEvents = 'none';
      position();
      hint.style.pointerEvents = '';
    }
    document.addEventListener('scroll', () => {
      if (hint.classList.contains('zt-pencil-side')) reposition();
    },true);
    window.addEventListener('resize',schedule);
    document.fonts.ready.then(schedule);
    return () => {
      const title = Array.from(document.querySelectorAll(selector)).find(el => el.getClientRects().length);
      // Bij een gestapelde indeling kan het blad achter de keuzes staan.
      if (tool === 'meetkundebundelmaker' && innerWidth <= 1100 && title) {
        follow(null);
        dock($('#previewTitle')?.parentElement);
        hint.onclick = () => title.click();
        return;
      }
      if (tool === 'coderen' && !title && $('#output-container .zt-sheet-top')) {
        follow(null);
        dock($('.canvas-heading'));
        hint.onclick = () => $('#output-container .zt-sheet-top > button:not(.zt-pencil)')?.click();
        return;
      }
      if(tool==='reken-doolhof-generator' && title?.matches('.rs-title span') && $('.rs-switch')){
        follow(null);
        dock($('.rs-switch'));
        hint.onclick=()=>title.click();
        return;
      }
      if(tool==='spelling' && title?.matches('#preview .zt-bundeltitel') && $('#wb-preview-acties')?.getClientRects().length){
        follow(null);
        dock($('#wb-preview-acties'));
        hint.onclick=()=>title.click();
        return;
      }
      follow(title);
      if (!title) {
        const slot = tool === 'punttekening' && $('#downloadPdf:not(:disabled)') ? $('.preview-panel .panel-heading') :
          tool === 'zoekverschillen' && $('#downloadPdfBtn:not(:disabled)') ? $('label[for="worksheetTitle"]') : null;
        dock(slot);
        if (slot) hint.onclick = () => editTitle(hint,slot);
        return;
      }
      if (extra[tool] && title.matches(extra[tool]) && !title.dataset.ztPencil) {
        title.dataset.ztPencil = 'true';
        title.addEventListener('click', () => { if (!title.isContentEditable) editTitle(title,title); });
      }
      hint.onclick = () => {
        if (title.isContentEditable) {
          editTitle(title,title);
        } else title.click();
      };
      reposition();
    };
  }
  function toolbarTitleHint() {
    // De knop hoort bij de werkbalk en wordt nooit in een werkblad gekopieerd.
    const hint = document.createElement('button');
    hint.type = 'button';
    hint.hidden = true;
    labelPencil(hint);

    if(tool==='coderen'){
      const style=document.createElement('style');
      style.textContent='@media screen and (max-width:1280px){html[data-zisa-tool="coderen"] .zt-editor .zt-head{flex-wrap:wrap!important;padding-inline:12px!important}}';
      document.head.append(style);
    }
    if(tool==='rekenmix'){
      const name=$('header .name:has(#title)');
      if(name)name.style.display='none';
    }
    const extra = {
      lettercode:'.lettercode-sheet-header h2', woordzoeker:'#previewTitel',
      spelling:'#hb-pages .hb-boekje-titel', Leeskaartjes:'#previewTitel',
      reken_en_kleur:'#worksheet-preview-title'
    };
    const selector = '.zt-sheet-top > button:not(.zt-pencil),[data-zt-editable]' + (extra[tool] ? ',' + extra[tool] : '');
    const visible = el => el && el.getClientRects().length && getComputedStyle(el).visibility!=='hidden';
    return () => {
      const title=Array.from(document.querySelectorAll(selector)).find(visible);
      const writer=$('#worksheetTitleView .worksheet-title-edit-btn');
      if(writer)writer.style.display='none';
      const source=titleSource(document.body);
      let action;
      if(tool==='schrijfgenerator'){
        if(visible($('#worksheetTitleView')))action=()=>editTitle(hint,$('#worksheetTitleView'));
      }else if(title){
        if(extra[tool] && title.matches(extra[tool]) && !title.dataset.ztPencil){
          title.dataset.ztPencil='true';
          title.addEventListener('click',()=>{if(!title.isContentEditable)editTitle(title,title);});
        }
        action=()=>title.isContentEditable ? editTitle(title,title) : title.click();
      }else if(tool==='kloklezen' || tool==='schaduw'){
        const host=tool==='kloklezen'?$('#bundelPreview'):$('#werkbladWeergave');
        if(visible(host) && host.querySelector('.bundel-pdf-paginas,canvas,.kolom')){
          if(!hint.classList.contains('zt-change-title'))hint.classList.add('zt-change-title');
          action=()=>editTitle(hint,host);
        }
      }else if(source && (visible(source) || (tool==='punttekening' && $('#downloadPdf:not(:disabled)')) || (tool==='zoekverschillen' && $('#downloadPdfBtn:not(:disabled)')))){
        action=()=>editTitle(hint,source);
      }
      const bar=Array.from(document.querySelectorAll('.zt-head:not(.zt-duplicate)')).find(visible) || Array.from(document.querySelectorAll('.zt-banner:not(.zt-duplicate)')).find(visible);
      hint.hidden=!action || !bar;
      if(!hint.hidden){
        const download=Array.from(bar.querySelectorAll('button')).find(el=>visible(el) && !el.classList.contains('zt-relay') && /downloaden/i.test(el.textContent));
        if(download){
          if(hint.nextElementSibling!==download)download.before(hint);
          hint.style.order=getComputedStyle(download).order;
        }else if(hint.parentNode!==bar){
          bar.append(hint);
          hint.style.order='8';
        }
        hint.onclick=action;
      }
    };
  }
  function updateHeadings() {
    const editable = {
      leesbooster:'.zt-reading-title',
      spelling:'#preview .zt-bundeltitel, #wd-paneel-preview .weekdictee-titel',
      kruiswoordpuzzel:'#vwWerkbladContainer > h2',
      'reken-doolhof-generator':'#print-output .rs-title span'
    };
    if (editable[tool]) {
      for (const title of document.querySelectorAll(editable[tool])) {
        if (title.dataset.ztEditable) continue;
        title.dataset.ztEditable = 'true';
        title.title = 'Klik om de titel aan te passen';
        title.tabIndex = 0;
        title.onclick = () => {
          if (!title.isContentEditable) editTitle(title,title.closest('#vwWerkbladContainer') || title);
        };
        title.onkeydown = e => { if (e.key === 'Enter') title.click(); };
      }
    }
    if (nativeHeadings[tool]) for (const host of document.querySelectorAll(nativeHeadings[tool])) {
      if (tool === 'bundel_getallen' && !host.querySelector('.zt-identity')) {
        const row = identity();
        row.dataset.html2canvasIgnore = 'true'; // De pdf tekent de invullijnen zelf.
        host.prepend(row);
      }
      const title = host.querySelector(':scope > h2, :scope > h1');
      if (!title || title.dataset.ztEditable) continue;
      title.dataset.ztEditable = 'true';
      title.title = 'Klik om de titel aan te passen';
      if (title.isContentEditable || !titleFields[tool]) continue;
      title.tabIndex = 0;
      title.onclick = () => editTitle(title,host);
      title.onkeydown = e => { if (e.key === 'Enter') title.click(); };
    }
    if (!previews[tool]) return;
    if (eigenOpmaak && (tool === 'kloklezen' || tool === 'schaduw')) {
      const slot = tool === 'kloklezen' ? $('#previewWeergave') : $('#library-solution');
      const host = tool === 'kloklezen' ? $('#bundelPreview') : $('#werkbladWeergave');
      if (slot && host) {
        let control = $('.zt-change-title');
        if (!control) {
          control = document.createElement('button');
          control.type = 'button';
          control.className = 'zt-change-title no-print';
          labelPencil(control);
          control.onclick = () => editTitle(control,host);
          slot.after(control);
        }
        control.hidden = !host.querySelector('.bundel-pdf-paginas,canvas,.kolom');
      }
    }
    for (const host of document.querySelectorAll(previews[tool])) {
      const css = getComputedStyle(host);
      const empty = css.getPropertyValue('--zt-leeg').trim();
      const filled = (host.matches('#bundelOefeningen,#bundelPreview,#preview-inhoud') && host.querySelector(':scope > .preview-blok')) ||
        (tool === 'coderen' && $('#instructions-output:not(:empty)')) ||
        (tool === 'kruiswoordpuzzel' && host.id === 'center-panel' && host.querySelector('#clues-container li'));
      let top = host.querySelector(':scope > .zt-sheet-top');
      if ((!empty && !filled) || css.getPropertyValue('--zt-kop').trim() === 'none') {
        top?.remove();
        continue;
      }
      if (!top) {
        top = document.createElement('div');
        top.className = 'zt-sheet-top';
        const button = document.createElement('button');
        button.type = 'button';
        button.title = 'Klik om de titel aan te passen';
        button.onclick = () => editTitle(button,host);
        top.append(identity(),button);
        host.prepend(top);
      }
      const button = top.lastElementChild;
      const field = titleSource(host);
      let value = (field?.value ?? field?.textContent ?? '').trim();
      if (tool === 'lettercode' && value) value = 'Lettercode — ' + value;
      const label = value || window.zisaWerkbladtitel(tool==='spelling'&&headingKey(host)==='preview'?'Spellingbundel':css.getPropertyValue('--zt-titel').trim().slice(1,-1),headingKey(host));
      if (button.textContent !== label) button.textContent = label;
    }
  }
  if (previews[tool] || nativeHeadings[tool] || titleFields[tool]) {
    let queued = false;
    let showHint;
    function schedule() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; updateHeadings(); showHint(); });
    }
    function start() {
      showHint = eigenOpmaak ? titleHint(schedule) : toolbarTitleHint();
      new MutationObserver(schedule).observe(document.body,{subtree:true, childList:true,
        attributes:true,attributeFilter:['class','disabled']});
      document.addEventListener('input',schedule);
      document.addEventListener('click',schedule);
      window.addEventListener('resize',schedule);
      window.addEventListener('load',schedule);
      window.addEventListener('beforeprint', () => { root.dataset.ztPrinting = 'true'; });
      window.addEventListener('afterprint', () => { delete root.dataset.ztPrinting; schedule(); });
      schedule();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
    else start();
  }

  const visual = ['wereldbol','zon-en-planeten','weerbord','kompas','drakeneiland','galgje','loopspel',
    'tekenwereld','Zisa-Muziekatelier','timer','bordklok','digitale-missies','zisa-lezen-m3-compleet',
    'pentomino_studio_volledige_tool','lees','bingo','vieropeenrij','rad','wiskanjers-2','zisa-spelen','zisa-lezen',
    'keuze-hulpschema','min100','plus100','min_versie2','min_versie3','plus_versie2','plus_versie3','Tot_1000','handelend-tot20'].includes(tool);
  let header = $('body > header:not(.pro-header), #pro-inhoud > header.topbar, .app-shell > .app-header, .app > .hero, body > .topbar, body > .hero, .geld-nav, .shell > header, .studio-nav, #radTopbar, .topbar-inner, .app-header');
  let banner = $('body > .pro-header, body > .pro-banner, .pro-shell > .pro-header');
  const backSelector = '.leesbooster-back,header>button[onclick*="window.location.href"],body>a[href="index.html"],a[href="/index.html#digitaal"],.keuzemenu-btn-pro,#start-screen .btn-terug,#sidebar .terug,#menuLink,.geld-nav a:first-child,.menu-knop,.menu-btn,.back-btn,.keuzemenu-knop,.keuzemenu-btn,.terug-link,.edition-back,.back-button,#menuBtn,#naarTools,#qrMenuLink,#radMenuLink,.overview-link,.back-home,.back-link,.home-button,.topbar .terug,nav[aria-label="Wereldoriëntatie"] a:first-child';
  // Geef de categorie ook door bij een nieuw venster of een ontbrekende referrer.
  const groepen = {
    reken: 'rekenmix rekenbundel tempotoetsen bundel_getallen geldrekenen meetkundebundelmaker reken_en_kleur rekenweg rekenvierkanten rekenpiramide rekendriehoek rekencirkels rekenrooster reken-doolhof-generator loopspel drakeneiland harten keuze-hulpschema wiskanjers-2 handelend-tot20 min100 plus100 min_versie2 min_versie3 plus_versie2 plus_versie3 Tot_1000',
    taal: 'spelling taalsystematiek leesbooster leesbundels zisa-lezen Leeskaartjes lees schrijfgenerator woordzoeker kruiswoordpuzzel geheimeboodschap lettercode lettertetris galgje zisa-lezen-m3-compleet',
    puzzels: 'sudoku doolhof zoekverschillen slangendoolhof pijlenpuzzel hexagon schaduw',
    creatief: 'pixelart coderen punttekening blokkenbouwsels pentomino_studio_volledige_tool bouwplaat plattegrond tekenwereld Zisa-Muziekatelier',
    spel: 'bingo vieropeenrij rad QR zisa-spelen',
    wereld: 'wereldbol zon-en-planeten weerbord kompas',
    tijd: 'bordklok kloklezen kalender timer',
    digitaal: 'digitale-missies'
  };
  const categorie = Object.keys(groepen).find(k=>groepen[k].split(' ').includes(tool));
  const menuPad = edition==='gratis'?'/index.html':'/'+edition+'/app.html';
  if (categorie) {
    if (tool==='bordklok' || (tool==='zisa-lezen-m3-compleet' && query.get('ontdek')==='1')) {
      const bar = $('body > header');
      if (bar) {
        const terug = document.createElement('a');
        terug.className='zt-back back-link no-print';
        terug.href=menuPad+'#'+categorie;
        terug.textContent='← Terug naar overzicht';
        bar.prepend(terug);
      }
    }
    function routeer(link) {
      if (!link || link.origin!==location.origin || link.pathname!==menuPad || link.search) return;
      if (!link.matches('.zt-back,.back-link,.menu-knop') && !/terug|keuzemenu|reken-oefeningen|alle tools/i.test(link.textContent)) return;
      if (!link.hash) link.hash=categorie;
    }
    // Behoud bestaande knoppen, doelvensters en interne terugstappen.
    function koppelTerugknoppen() {
      if (self===top) document.querySelectorAll('a[href]').forEach(routeer);
      for (const btn of document.querySelectorAll('button[onclick]')) {
        const actie=btn.getAttribute('onclick');
        const match=actie.match(/^\s*(?:window\.)?location\.href\s*=\s*['"]([^'"]+\.html)['"];?\s*$/);
        if (!match) continue;
        const url=new URL(match[1],document.baseURI);
        if (url.origin===location.origin && url.pathname===menuPad)
          btn.setAttribute('onclick',actie.replace(match[1],match[1]+'#'+categorie));
      }
    }
    document.addEventListener('DOMContentLoaded',koppelTerugknoppen,{once:true});
    window.addEventListener('load',koppelTerugknoppen,{once:true});
    document.addEventListener('click',e=>routeer(e.target.closest('a[href]')),true);
    document.addEventListener('auxclick',e=>routeer(e.target.closest('a[href]')),true);
  }
  function navigation() {
    const ownBack = [...document.querySelectorAll(backSelector)].find(b => !banner?.contains(b) && b.getClientRects().length);
    if (banner && ownBack && (banner.querySelector('a')?.href === ownBack.href ||
        (['Leeskaartjes','kruiswoordpuzzel'].includes(tool) && ownBack.getAttribute('onclick')?.includes(banner.querySelector('a')?.getAttribute('href'))) ||
        ['rekendriehoek','rekenvierkanten','rekenpiramide','rekenweg','tempotoetsen','blokkenbouwsels'].includes(tool))
        && !banner.querySelector('button,input,select,[role=status]') && banner.querySelectorAll('a').length===1) {
      banner.classList.add('zt-duplicate');
      banner=null;
    }
    const back = ownBack || banner?.querySelector('a') || $(backSelector) ||
      $('a[href$="/app.html"],a[href$="../index.html"],#menuLink,.topbar .back');
    if (back && !back.matches('#kies-avi-knop,#kies-getal-knop,#kies-tafel-knop')) {
      back.classList.add('zt-back');
      if (!back.children.length && /pro-menu|keuzemenu|terug naar (het )?(menu|overzicht|de tools)|rekenoefeningen/i.test(back.textContent))
        back.textContent = '← Terug naar overzicht';
    }
    const host = (banner?.getClientRects().length ? banner : null) || (tool==='blokkenbouwsels' ? $('#dashboard .brand') : null) || (back?.parentElement===document.body ? header : back?.parentElement) || header || $('#instellingen-scherm,#dashboard .brand,.setup,.hoofd-menu,#setup-screen .panel,.topbar,.brand,#choice-screen,.panel,.top');
    if (!host) return false;
    const existing = [...host.querySelectorAll('span,.badge')].find(e => !e.children.length && /^(⭐\s*)?(pro|ontdek|gratis)$/i.test(e.textContent.trim()));
    let badge = existing || host.querySelector('.pro-badge') || document.createElement('span');
    badge.classList.add('zt-edition');
    badge.dataset.edition = edition;
    badge.textContent = edition.toUpperCase();
    if (header && header!==host) {
      for (const other of header.querySelectorAll(':scope>.badge,:scope>.pro-badge')) {
        if (/^(⭐\s*)?(pro|ontdek|gratis)$/i.test(other.textContent.trim())) other.classList.add('zt-duplicate');
      }
    }
    if (!badge.parentElement) {
      if (back?.parentElement === host && host !== document.body) back.after(badge);
      else if (host !== document.body) host.prepend(badge);
      else (header || host).prepend(badge);
    }
    return true;
  }
  // Geef alleen de links naar de categorietegels dezelfde naam.
  function overviewLinks(){
    for(const a of document.querySelectorAll('a[href]')){
      if(a.origin!==location.origin || !/^\/(?:index\.html|(?:ontdek|pro)\/app\.html)$/.test(a.pathname))continue;
      if(!/^(?:[←⬅⟵↩★\s️]*)(?:terug|alle (?:pro-|ontdek-)?tools|keuzemenu|pro-menu|reken-oefeningen)/i.test(a.textContent.trim()))continue;
      if(a.querySelector('img,svg,button') || a.textContent.length>64)continue;
      a.classList.add('zt-back');
      if(!a.children.length)a.textContent='← Terug naar overzicht';
    }
    for(const a of document.querySelectorAll('a[href$="getalkeuze.html"]')){
      if(a.matches('.menu-knop,.zt-back'))a.textContent='← Terug naar leerjaarkeuze';
    }
  }
  overviewLinks();
  window.addEventListener('load',overviewLinks,{once:true});
  if (tool === 'hexagon' && edition === 'ontdek' && !$('#menuBtn') && !window.ONTDEK_TAAL) {
    const link=document.createElement('a');
    link.href='app.html#puzzels';
    link.className='menu-knop';
    link.textContent='← Terug naar overzicht';
    $('#left-panel')?.prepend(link);
  }
  if (!navigation() && $('#root')) {
    const observer = new MutationObserver(() => { if (navigation()) observer.disconnect(); });
    observer.observe($('#root'), {childList:true,subtree:true});
    setTimeout(() => observer.disconnect(), 15000);
  }
  if (banner) banner.classList.add('zt-banner');
  if (edition === 'ontdek') {
    const trialNavigation = () => {
      const bar = $('.ontdek-trial-bar,.ontdek-tijd-bar');
      if (!bar) return;
      const link=Array.from(bar.querySelectorAll('a[href]')).find(a=>a.origin===location.origin && a.pathname==='/ontdek/app.html');
      if(link){
        for(const previous of document.querySelectorAll('.zt-back'))if(!bar.contains(previous) && (previous.pathname==='/ontdek/app.html' || previous.getAttribute('onclick')?.includes('app.html')))previous.classList.add('zt-duplicate');
        link.classList.add('zt-back');
        link.textContent='← Terug naar overzicht';
      }
      const badge = bar.querySelector('strong');
      if (badge) {
        badge.classList.add('zt-edition');
        badge.dataset.edition = 'ontdek';
        badge.textContent = 'ONTDEK';
        document.querySelectorAll('.zt-edition').forEach(el => { if(el!==badge)el.classList.add('zt-duplicate'); });
      }
    };
    document.addEventListener('DOMContentLoaded',()=>setTimeout(trialNavigation,0),{once:true});
  }
  if (tool === 'rekenmix') {
    const link = $('#naarTools');
    if (link) {
      const text = [...link.childNodes].find(n=>n.nodeType===3 && n.textContent.trim());
      if(text) text.textContent='Terug naar overzicht';
    }
  }
  const moduleURL = new URL(tool==='bundel_getallen'?'zisa-bestanden.js?v=gi-graden1':tool==='reken-doolhof-generator' ? 'zisa-bestanden.js?v=10' : 'zisa-bestanden.js?v=9',script.src);
  if (!visual || ['tekenwereld','weerbord','pentomino_studio_volledige_tool','zisa-lezen','zisa-spelen','keuze-hulpschema'].includes(tool)) {
    import(moduleURL).then(m=>m.special(tool,edition,header)).catch(console.error);
    // Bereken de ruimte onder de knoppen ook bij een omgeslagen kopregel.
    document.addEventListener('click',event=>{
      const target=event.target.closest('button');
      if(!target || !target.closest('.zt-actions,.zt-head,.zt-banner,.header-actions,#bundel-bar,header,.topbar'))return;
      const bottom=Math.ceil(target.getBoundingClientRect().bottom)+10;
      root.style.setProperty('--zt-menu-y',Math.max(12,Math.min(bottom,innerHeight*.35))+'px');
    },true);
  }
  if (visual) return;
  if (header) header.classList.add('zt-head');
  if (tool === 'taalsystematiek' || tool === 'meetkundebundelmaker') {
    const panel = $('.builder>.config, .layout>.panel');
    const parent = panel?.parentElement;
    if (parent) {
      const resize = () => {
        const y = Math.max(0, parent.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(parent).paddingTop));
        root.style.setProperty('--zt-top',Math.min(y,innerHeight * .42)+'px');
      };
      new ResizeObserver(resize).observe(document.body);
      addEventListener('resize',resize);
      resize();
    }
  }
  document.body.classList.add('zt-editor');

  // Scrol alleen de instellingen. Dezelfde knop behoudt zijn id, status en listeners.
  // Houd de bestaande knoppen en hun toegangscontrole intact.
  if(header){
    for(const pill of header.querySelectorAll('.pro-pill,.pro-badge,.badge,h1 small'))if(!pill.matches('.zt-edition') && /^[★⭐ ]*(pro|gratis|ontdek)$/i.test(pill.textContent.trim()) && $('.zt-edition'))pill.classList.add('zt-duplicate');
    for(const badge of header.querySelectorAll('.badge'))if(/^b[eè]ta$/i.test(badge.textContent.trim()))badge.classList.add('zt-duplicate');
  }
  if(tool==='schrijfgenerator'){
    const board=$('#tabBtnBoard');
    for(const button of document.querySelectorAll('button.btn-ghost[onclick]')){
      if(board && button.getAttribute('onclick')===board.getAttribute('onclick'))button.classList.add('zt-duplicate');
    }
  }
  const dashboard = $('#dashboard:has(#addSectieBtn)');
  if (dashboard && ['geldrekenen','blokkenbouwsels'].includes(tool)) {
    const top = document.createElement('header');
    top.className='zt-head zt-maker no-print';
    document.body.classList.add('zt-dashboard');
    const nav = dashboard.querySelector('.geld-nav');
    const back = nav?.querySelector('a') || dashboard.querySelector('.keuzemenu-btn,.keuzemenu-btn-pro,.terug-geld');
    const title = document.createElement('h1');
    title.textContent = tool === 'geldrekenen' ? 'Geldrekenen' : 'Blokkenbouwsels';
    const badge = $('.zt-edition') || document.createElement('span');
    badge.className='zt-edition';
    badge.dataset.edition=edition;
    badge.textContent=edition.toUpperCase();
    if (back) {
      back.className='zt-back';
      back.textContent='← Terug naar overzicht';
      top.append(back);
    }
    top.append(badge,title);
    if(nav)top.append(nav);
    const help=dashboard.querySelector('.help-btn');
    if(help){help.textContent='Hoe werkt dit?';top.append(help);}
    const actions=document.createElement('div');
    actions.className='zt-actions';
    top.append(actions);
    document.body.insertBefore(top,dashboard);
    const pdf=$('.download-btn'), print=$('.print-btn');
    function placeExports(){
      if(pdf){pdf.textContent='Downloaden';actions.append(pdf);}
      if(print){print.textContent='Afdrukken';print.classList.add('zt-print');actions.append(print);}
      const answers=$('#download-opl-btn');
      if(answers)actions.append(answers);
    }
    placeExports();
    // Ontdek voegt bij het starten de limieten en vergrendeling toe.
    if(edition==='ontdek'){
      document.addEventListener('DOMContentLoaded',()=>setTimeout(placeExports,0),{once:true});
      window.addEventListener('load',placeExports,{once:true});
    }
    const group=dashboard.querySelector('.action-group');
    if(group) group.closest('.dash-card')?.classList.add('zt-secondary');
  }

  if(tool==='reken-doolhof-generator'){
    const top=document.createElement('header');
    top.className='zt-head zt-maker no-print';
    const title=$('body>h1');
    const back=$('.zt-back'), badge=$('.zt-edition');
    for(const node of [back,badge,title])if(node)top.append(node);
    const bar=$('#bundel-bar');
    if(bar)top.append(bar);
    document.body.prepend(top);
    banner?.classList.add('zt-duplicate');
    document.body.classList.add('zt-games');
    header=top;
    const tabs=$('body>.tabs'), preview=$('#preview-area'), output=$('#print-output');
    if(tabs && preview && output){
      const workspace=document.createElement('div'), options=document.createElement('aside'), pages=document.createElement('section');
      workspace.className='zt-play-layout';
      options.className='zt-play-options no-print';
      pages.className='zt-play-pages';
      tabs.after(workspace);
      workspace.append(options,pages);
      tabs.classList.add('sidebar-tabs');
      tabs.setAttribute('role','group');
      tabs.setAttribute('aria-label','Kies een rekenspel');
      const hint=document.createElement('div');
      hint.className='tab-scroll-hint';
      function arrow(direction,label){
        const button=document.createElement('button');
        button.type='button';
        button.textContent=direction<0?'←':'→';
        button.setAttribute('aria-label',label);
        button.onclick=()=>tabs.scrollBy({left:direction*tabs.clientWidth*.7});
        return button;
      }
      const prev=arrow(-1,'Vorige spellen'), next=arrow(1,'Meer spellen');
      hint.append(prev,'Scroll voor meer',next);
      options.append(tabs,hint);
      function updateArrows(){
        const end=tabs.scrollWidth-tabs.clientWidth;
        hint.hidden=end<=1;
        prev.disabled=tabs.scrollLeft<=1;
        next.disabled=tabs.scrollLeft>=end-1;
      }
      tabs.addEventListener('scroll',updateArrows);
      new ResizeObserver(updateArrows).observe(tabs);
      for(const tab of tabs.querySelectorAll('.tab')){
        tab.classList.add('sidebar-tab');
        tab.setAttribute('aria-pressed',String(tab.classList.contains('active')));
        tab.addEventListener('click',()=>{
          for(const item of tabs.children)item.setAttribute('aria-pressed',String(item===tab));
          const left=tab.getBoundingClientRect().left-tabs.getBoundingClientRect().left;
          tabs.scrollLeft+=left+(tab.offsetWidth-tabs.clientWidth)/2;
        });
      }
      updateArrows();
      for(const panel of document.querySelectorAll('body>.panel')){
        const add=panel.querySelector('[id^="btn-voeg-"]');
        const fields=document.createElement('div');
        fields.className='zt-play-fields';
        fields.append(...panel.childNodes);
        panel.append(fields);
        if(add)panel.append(add);
        options.append(panel);
      }
      pages.append(preview,output);
      const size=()=>workspace.style.setProperty("--zt-panel-top",Math.ceil(workspace.getBoundingClientRect().top+scrollY+16)+"px");
      new ResizeObserver(size).observe(top);
      window.addEventListener("resize",size);
      size();
    }
  }
  if(tool==='bouwplaat'){
    header=$('#generator-screen header');
    if(header){
      header.classList.add('zt-head','zt-maker');
      const original=$('.zt-back');
      if(original && !header.contains(original) && !original.closest('.zt-banner')){
        const link=original.cloneNode(true);
        link.removeAttribute('id');
        header.prepend(link);
        const badge=$('.zt-edition');
        if(badge)link.after(badge.cloneNode(true));
      }
    }
  }
  if(tool==='taalsystematiek' && edition==='ontdek' && $('#pdf') && $('#print')){
    // In de proefversie verwijzen beide controles naar dezelfde leerling-PDF.
    $('#print').classList.add('zt-duplicate');
  }
  if(tool==='leesbundels' && header){
    const link=$('.leesbooster-back');
    if(link){
      const overview=document.createElement('a');
      overview.href=edition==='gratis'?'/index.html':'/'+edition+'/app.html';
      overview.className='zt-back';
      overview.textContent='← Terug naar overzicht';
      header.prepend(overview,link);
    }

  }
  if(tool==='leesbooster'){
    $('#homeButton')?.classList.add('zt-mode-back');
    const add=$('.sidebar-scroll #voegToe');
    if(add && add.closest('.sidebar-scroll').parentElement.matches('.sidebar'))
      add.closest('.sidebar-scroll').after(add);
  }
  if(tool==='harten' && $('#download-pdf-btn') && $('#preview-modal .modal-header')){
    $('#preview-modal .modal-header').insertBefore($('#download-pdf-btn'),$('#close-preview-btn'));
  }
  if(tool==='hexagon' && !header && !banner && $('#main-content')){
    header=document.createElement('header');
    header.className='zt-head zt-maker no-print';
    const link=$('.zt-back') || document.createElement('a');
    if(!link.getAttribute('href'))link.href='app.html#puzzels';
    link.className='zt-back';
    link.textContent='← Terug naar overzicht';
    const badge=$('.zt-edition')||document.createElement('span');
    badge.className='zt-edition';badge.dataset.edition=edition;badge.textContent=edition.toUpperCase();
    const title=document.createElement('h1');title.textContent='Hexagonaal raster';
    header.append(link,badge,title);
    document.body.prepend(header);
  }
  if(tool!=='bouwplaat' && !dashboard && banner && (!header || !header.getClientRects().length) && banner.getClientRects().length){
    header=banner;
    header.classList.add('zt-head');
  }
  if(tool==='rekencirkels' && $('.pro-shell > .pro-header')){
    banner=$('.pro-shell > .pro-header');
    const link=$('.pro-brand .zt-back'), badge=$('.zt-edition');
    if(link && badge){
      link.className='zt-back';
      banner.classList.remove('zt-duplicate');
      banner.classList.add('zt-head','zt-maker');
      const title=document.createElement('h1');title.textContent='Rekencirkels';
      banner.replaceChildren(link,badge,title);
      header=banner;
    }
  }
  // Behoud de context van een tabblad: een verborgen opdracht krijgt geen uitvoerknop.
  function relay(button){
    // Houd de bron in de DOM voor de oorspronkelijke handlers en zichtbaarheid per modus.
    button.classList.add('zt-relay');
    button.setAttribute('aria-hidden','true');
    button.tabIndex=-1;
  }
  function followButton(source,button){
    const sync=()=>{
      button.hidden=!source.getClientRects().length || getComputedStyle(source).visibility==='hidden';
      button.disabled=source.disabled;
    };
    button.onclick=()=>source.click();
    const observer=new MutationObserver(sync);
    for(let node=source;node;node=node.parentElement)
      observer.observe(node,{attributeFilter:['disabled','hidden','style','class']});
    new ResizeObserver(sync).observe(source);
    observer.observe(document.head,{childList:true});
    window.addEventListener('load',sync,{once:true});
    sync();
  }
  const printSource=({kruiswoordpuzzel:$('#vwPrintBtn'),geheimeboodschap:$('#print-knop')})[tool];
  // De woordenkeuze hangt af van het doel en blijft in de betreffende stap.
  if(tool==='spelling'){
    for(const source of document.querySelectorAll('#open-woordenkiezer,#wd-paneel-open-kiezer')){
      source.textContent='Woordenbibliotheek';
      source.title='Bekijk de woorden voor je gekozen doel en pas je selectie aan';
    }
  }
  function choiceHint(el, text, insertBefore=false){
    if(!el)return;
    const hint=document.createElement('p');
    hint.className='zt-choice-hint no-print';
    const [first,rest]=text.split('Bibliotheek');
    hint.append(first);
    if(rest!==undefined){
      const name=document.createElement('strong');
      name.textContent='Bibliotheek';
      hint.append(name,rest);
    }
    if(insertBefore)el.before(hint);
    else el.replaceWith(hint);
  }
  if(tool==='sudoku')choiceHint($('#themeSelect'),'Kies een thema met prenten uit de bibliotheek of upload je eigen afbeeldingen.',true);
  if(tool==='doolhof')choiceHint($('#vorm-kiezer'),'Kies een vorm of gebruik je eigen afbeelding.',true);
  const library=$('#catalogBtn,#openCatalogBtn');
  const inlineLibrary=$('#pixelCatalogus,#puntCatalogus');
  if(tool==='schaduw' && header && $('#library-tab')){
    const tabs=$('#library-tab').closest('[role=tablist]') || $('#library-tab').parentElement;
    if(tabs && tabs.children.length===2){
      tabs.classList.add('zt-library-tabs');
      header.append(tabs);
    }
  }
  if(header && (library || inlineLibrary)){
    const open=document.createElement('button');
    open.type='button';open.className='zt-library';open.textContent='Bibliotheek';
    header.append(open);
    if(tool==='reken_en_kleur'){
      choiceHint($('.drawing-start-help'),'Teken zelf in het raster of kies een kant-en-klare tekening uit de Bibliotheek bovenaan.');
    }
    if(tool==='coderen')choiceHint($('#left-panel .section-title p'),'Teken zelf of kies een voorbeeld uit de Bibliotheek bovenaan.');
    if(tool==='hexagon')choiceHint($('#gridControlsGroup .group-help'),'Teken zelf op de zeshoeken of kies een voorbeeld uit de Bibliotheek bovenaan.');
    if(tool==='pixelart')choiceHint(inlineLibrary,'Maak zelf een patroon of kies een voorbeeld uit de Bibliotheek bovenaan.',true);
    if(tool==='punttekening'){
      choiceHint($('#imageInput'),'Upload je eigen afbeelding of kies een kleurplaat uit de Bibliotheek bovenaan.',true);
      const status=$('#status');
      if(status && /catalogus/i.test(status.textContent))status.textContent='Gebruik bij voorkeur een duidelijke kleurplaat.';
    }
    if(tool==='zoekverschillen'){
      choiceHint($('#uploadImageBtn')?.parentElement.querySelector('.group-help'),'Upload je eigen afbeelding of kies een kleurplaat uit de Bibliotheek bovenaan.');
      const info=$('.catalog-choice p');
      if(info)info.textContent='Kies in de Bibliotheek een kleurplaat met een groen label. De tool maakt 5 tot 10 verschillen en een oplossing.';
    }

    const title=$('#catalogModal #modal-title,#modal-header #modal-title,#catalogTitle');
    if(title){
      const updateTitle=()=>{
        if(title.textContent.trim()==='Catalogus')title.textContent='Bibliotheek';
        if(title.textContent.trim()==='Kleurplaten kiezen')title.textContent='Bibliotheek met kleurplaten';
      };
      updateTitle();
      new MutationObserver(updateTitle).observe(title,{childList:true});
    }
    if(inlineLibrary)open.addEventListener('click',()=>{
      const heading=inlineLibrary.querySelector('.catalog-head strong,.catalogus-kop strong');
      if(heading)heading.textContent='Bibliotheek';
    });
    if(library){
      followButton(library,open);
      relay(library);
    }
    else {
      const dialog=document.createElement('dialog');
      dialog.className='zt-catalog no-print';
      dialog.setAttribute('aria-label','Bibliotheek');
      const close=document.createElement('button');
      close.type='button';close.className='zt-library';close.textContent='Sluiten';
      close.onclick=()=>dialog.close();
      dialog.append(close);
      inlineLibrary.before(dialog);
      dialog.append(inlineLibrary);
      open.onclick=()=>dialog.showModal();
      inlineLibrary.addEventListener('click',e=>{
        if(e.target.closest('.catalog-card:not(.locked),.catalogus-kaart:not(.locked)'))dialog.close();
      });
    }
  }



  const panel = $('.builder > .config, .layout > aside.panel:has(#generate), #dashboard:has(#addSectieBtn)');
  if (panel) {
    const action = panel.querySelector('#add,.add-selection,#addSectieBtn');
    if (action) {
      const area = document.createElement('div');
      area.className = 'zt-options';
      area.append(...panel.childNodes);
      panel.classList.add('zt-split');
      panel.append(area, action);
    }
  }

  // In deze tabbladen horen soms meerdere knoppen bij verschillende oefeningen.
  // Laat die bij hun eigen instellingen staan en bied onderaan een vaste keuze.
  const sidebar = $('.main > .sidebar:has(.sidebar-content)');
  if (sidebar && ['bundel_getallen','rekenbundel','kloklezen','kalender'].includes(tool)) {
    const dock = document.createElement('button');
    dock.className = 'zt-dock';
    dock.type = 'button';
    const footer = sidebar.querySelector(':scope>.sidebar-footer');
    sidebar.insertBefore(dock,footer);
    const candidates = () => [...sidebar.querySelectorAll('.sidebar-content :is(.btn-toevoegen,.voeg-toe-knop,#tijdToevoegen,#duurToevoegen)')]
      .filter(b => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden');
    function refresh() {
      const buttons = candidates();
      const text = tool==='bundel_getallen'&&buttons.length===1 ? (window._giModus==='toets'?'＋ Voeg toe aan de toets':'＋ Voeg toe aan de bundel') : buttons.length === 1 ? buttons[0].textContent.trim() : '＋ Toevoegen aan bundel…';
      for(const button of buttons)if(!button.classList.contains('zt-relay'))relay(button);
      if (dock.textContent !== text) dock.textContent = text;
      dock.hidden = !buttons.length;
      dock.disabled = buttons.every(b=>b.disabled);
    }
    dock.onclick = () => {
      const choices = candidates();
      if (choices.length === 1) return choices[0].click();
      const menu = document.createElement('dialog');
      menu.className='zt-menu';
      menu.setAttribute('aria-label','Wat wil je toevoegen?');
      menu.innerHTML='<h2>Wat wil je toevoegen?</h2>';
      for (const source of [...choices,null]) {
        const option = document.createElement('button');
        option.type='button';
        option.textContent = source?.textContent.trim() || 'Sluiten';
        option.disabled = !!source?.disabled;
        option.onclick = () => { menu.close(); source?.click(); };
        menu.append(option);
      }
      document.body.append(menu);
      menu.onclose = () => menu.remove();
      menu.showModal();
    };
    let frame = 0;
    const watch = new MutationObserver(records => {
      if (!frame && records.some(record=>!dock.contains(record.target)))
        frame = requestAnimationFrame(() => { frame = 0; refresh(); });
    });
    watch.observe(document.head,{childList:true});
    watch.observe(sidebar,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden','disabled']});
    refresh();
  }

  // Bestaande knoppen en validatie blijven de bron voor losse downloads.
  const pairs = {
    rekenbundel:['btn-pdf','btn-sleutel'], taalsystematiek:['pdf','answerPdf'],
    bundel_getallen:['btnDownloadPdf','btnDownloadSolutions'], kloklezen:['downloadPdfBtn','downloadOplossingenBtn'],
    rekencirkels:['downloadPdfBtn','downloadOplossingPdfBtn'], sudoku:['downloadPdfBtn','downloadSolutionsPdfBtn'],
    pijlenpuzzel:['downloadPdfBtn','solutionPdfBtn'], lettercode:['downloadPdfBtn','downloadSolutionsPdfBtn']
  };
  const ids = pairs[tool] || ['downloadPdfBtn', $('#downloadPdfOplBtn') ? 'downloadPdfOplBtn' : 'downloadSolutionPdfBtn'];
  const [sheet, key] = ids.map(id => document.getElementById(id));

  if (tool === 'rekenmix' && edition !== 'ontdek' && $('#print')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'zt-print';
    button.textContent = 'Afdrukken';
    const source = $('#print');
    const sync = () => {button.disabled=source.disabled;};
    new MutationObserver(sync).observe(source,{attributeFilter:['disabled']});
    sync();
    button.onclick = () => window.print();
    $('#print').after(button);
  }
  if (tool==='tempotoetsen' && header && $('#preview')) {
    // De editor bouwt zijn knoppen bij elke wijziging opnieuw op.
    const group = document.createElement('div');
    group.className='zt-actions';
    const preview = $('#preview');
    const actions = ['download','afdrukken'];
    for (const action of actions) {
      const button = document.createElement('button');
      button.type='button';
      button.textContent = action==='download' ? 'Downloaden' : 'Afdrukken';
      if (action==='afdrukken') button.className='zt-print';
      button.onclick=()=>preview.querySelector('[data-actie="'+action+'"]')?.click();
      group.append(button);
    }
    const sync = () => {
      const sources = actions.map(action=>preview.querySelector('[data-actie="'+action+'"]'));
      group.hidden=sources.some(el=>!el);
      sources.forEach((source,index)=>{group.children[index].disabled=!source || source.disabled;});
    };
    sync();
    header.append(group);
    new MutationObserver(sync).observe(preview,{childList:true,subtree:true,attributeFilter:['disabled']});
  }
  if (dashboard || ['leesbundels','rekenweg','harten','meetkundebundelmaker','reken-doolhof-generator'].includes(tool)) return;
  const locationBar = header || banner || $('.pro-preview .preview-card-header,#generator-screen header,#dashboard .brand,.app-layout .controls-header');
  const nativeActions = {
    schrijfgenerator:'button[onclick="downloadPDF()"]',
    kalender:'#downloadPdfBtn,#downloadAntwoordBtn', spelling:'#download-alles,#download-oplossingen-alles,#download-basis,#download-kern,#download-verdieping,#download-uitbreiding,#hb-download,#hb-download-oplossingen,#wd-paneel-download,#wd-paneel-download-opl',
    geheimeboodschap:'#download-pdf-knop,#download-oplossing-pdf-knop',
    blokkenbouwsels:'.download-btn,#download-opl-btn',geldrekenen:'.download-btn,#download-opl-btn',
    plattegrond:'#downloadPdfPlattegrondKnop,#downloadPdfNamenKnop,#downloadPdfLegendeKnop',
    QR:'#download-png,#download-svg',punttekening:'#downloadPng,#downloadPdf',
    kruiswoordpuzzel:'#downloadPngBtn,#downloadPdfBtn,#vwDownloadPngBtn,#vwDownloadPdfBtn',
    rekenbundel:'#btn-pdf,#btn-sleutel',taalsystematiek:'#pdf,#answerPdf',
    bundel_getallen:'#btnDownloadPdf,#btnDownloadSolutions',kloklezen:'#downloadPdfBtn,#downloadOplossingenBtn'
  };
  if (sheet && locationBar && ['rekenbundel','taalsystematiek','bundel_getallen','kloklezen','rekencirkels','rekendriehoek',
    'rekenpiramide','rekenvierkanten','rekenrooster','woordzoeker','pijlenpuzzel','coderen','sudoku','zoekverschillen'].includes(tool)) {
    import(moduleURL).then(m => {
      if (!m.setup(locationBar,sheet,key,edition,tool))
        m.shortcuts(locationBar,nativeActions[tool]);
    }).catch(console.error);
  } else if (locationBar && (nativeActions[tool] || sheet || $('#downloadPdfBtn'))) {
    import(moduleURL).then(m=>m.shortcuts(locationBar,nativeActions[tool],{print:printSource,lock:edition==='ontdek' && !!printSource})).catch(console.error);
  }
})();
