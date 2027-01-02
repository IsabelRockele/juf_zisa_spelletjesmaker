const Kalender=(()=>{
  const el=id=>document.getElementById(id);
  const frame=el('kalEditor'),menu=el('kalOnderdeel'),ok=el('kalKlaar'),tip=el('kalTip');
  const tabs={kalender:'Maandkalender',dagen:'Dagen',tijdsbesef:'Tijdsbesef',maanden:'Maanden',tellen:'Tellen',algemeen:'Algemene tijdskennis'};
  for(const [key,name] of Object.entries(tabs))menu.add(new Option(name,key));
  const sidebar=`
    #dagenPreview,#maandenPreview,#tellenPreview,#algemeenPreview,header,.content,.sidebar-tabs,.tabs-scroll-hint,.voeg-toe-knop,#tijdToevoegen{display:none!important}
    html,body,.main,.sidebar{height:100%!important;width:100%!important;min-width:0!important;margin:0!important}
    .sidebar{max-height:none!important;border:none!important;max-width:none!important}
    .sidebar-content{overflow:auto;min-height:0;padding:12px}
    #tellenEventsList input,textarea,select{min-width:0}
    #kalOpdrachtenLijst>input{width:calc(100% - 46px);margin:0 0 12px 20px;border:1px solid #bdd5e4;border-radius:6px;padding:7px;font-size:12px;font-family:inherit}
    #eventPopup{animation:none;position:fixed;max-height:95vh;overflow:auto;top:50%!important;left:50%!important;transform:translate(-50%,-50%)}
    .extraMaand{margin-top:8px}.extraMaand .kal-dag{min-height:36px;padding:2px}.extraMaand .kal-event-chip,.extraMaand .kal-dag-vakantie{font-size:7px}
    .kal-grid{grid-template-columns:repeat(7,minmax(0,1fr))}.kal-dag{overflow-wrap:anywhere}
  `;
  let ready,m,d,current;
  const defaults={};
  function init(){
    return ready??=new Promise((resolve,reject)=>{
      frame.onload=()=>{
        d=frame.contentDocument;m=frame.contentWindow.kalMix;
        if(!m)return reject(Error('Kalender kon niet laden.'));
        for(const key in tabs)defaults[key]=m.save(key);
        resolve();
      };
      frame.srcdoc=kalenderSjabloon.html.replace('</head>','<style>'+sidebar+'</style></head>');
    });
  }
  function show(){
    tip.textContent='';
    frame.contentWindow.sluitPopup();
    frame.contentWindow.toonTab(menu.value);
  }
  menu.onchange=show;
  el('kalTerug').onclick=()=>library();
  function close(){
    current=null;el('kalPaneel').hidden=true;document.body.classList.remove('editing');
  }
  async function open(b,index,refresh){
    const session=current={b,index};
    el('library').hidden=true;document.querySelector('.intro').hidden=true;
    el('kalPaneel').hidden=false;document.body.classList.add('editing');fit();
    ok.disabled=true;ok.textContent=index<0?'＋ Voeg toe aan werkblad':'✓ Wijzigingen toepassen';
    el('kalPagina').checked=!!b.newPage;
    try{
      await init();if(session!==current)return;
      menu.value=b.source?.data.type||'kalender';
      show();
      for(const key in tabs)m.restore(key,key===menu.value&&b.source?b.source.form:defaults[key]);
      ok.disabled=false;
      if(refresh)apply(true);
    }catch(e){tip.textContent=e.message;console.error(e)}
  }
  ok.onclick=()=>apply(false);
  async function apply(refresh){
    const session=current,{b,index}=session,key=menu.value;
    ok.disabled=true;tip.textContent='';
    try{
      const source=await m.read(key);
      if(session!==current||key!==menu.value)return;
      const {task,form}=source;
      const settings=f=>Object.entries(f).filter(([k])=>!k.startsWith('opdrachtzin')&&k!=='tijdOpdracht');
      if(!refresh&&b.source?.data.type===key&&JSON.stringify(settings(form))===JSON.stringify(settings(b.source.form)))source.data=b.source.data;
      else if(key==='dagen'){
        const data=source.data,seen=new Set();
        data.oefeningen=data.oefeningen.map(row=>{
          // Houd het gevraagde aantal ook bij een kleine keuzepool.
          for(let n=0;seen.has(row.vraag)&&n<40;n++){
            row=m.modules.dagen.genereerOefeningen({...data,aantal:1})[0]||row;
          }
          seen.add(row.vraag);
          return row;
        });
      }
      const item={...b,task,source,newPage:el('kalPagina').checked,count:list(source.data).length||1};
      change(()=>{if(index<0)state.blocks.push(item);else state.blocks[index]=item},index<0?state.blocks.length:index,!refresh);
      if(!refresh)volgendeOpdracht('kal',session);
    }catch(e){if(session===current)tip.textContent=e.message}
    finally{if(session===current)ok.disabled=false}
  }
  function list(data){return data.oefeningen||data.vragen||data.opdrachten||data.events}
  const style=new CSSStyleSheet();
  style.replaceSync(kalenderSjabloon.css.replaceAll(':root',':host')+`
    :host{display:block;color:#1a3a5c;font:400 16px "Segoe UI",system-ui,sans-serif;overflow-wrap:anywhere}
    .kal-grid{grid-template-columns:repeat(7,minmax(0,1fr))}
    .kal-twee-naast-elkaar .kal-dag{padding:4px 2px}
    .kal-twee-naast-elkaar .kal-event-chip,.kal-twee-naast-elkaar .kal-dag-vakantie{font-size:9px;padding:1px}
    .mini{display:flex;gap:12px;justify-content:center;margin-top:8px}
    .mini>div{width:46%}.mini .kal-dag{min-height:21px;padding:2px;text-align:center;cursor:default}
    .mini .kal-dag-nr,.mini .kal-dag-header{font-size:11px;padding:1px}
    .mini .kal-maand-naam{font-size:13px;margin:3px}
    .mini .markering{background:#ffedab;border-color:#de9b28}
    .tijdsbesef-oefening:has(.verhaal){display:flex;align-items:center;gap:14px;padding:8px 26px 8px 8px;border:1px solid #b8cfdd}
    .tijdsbesef-oefening:has(.verhaal) canvas{width:135px}
    .verhaal{flex:1;font-size:14pt}
    .verhaal .antwoord{border-bottom:1px solid #333;min-height:32px;margin-top:12px}
    .tijdsbesef-raster+.tijdsbesef-raster{margin-top:10px}
    .wis{background:white;border:1px solid #fcc;color:#b11;border-radius:50%;width:20px;height:20px;cursor:pointer;font-size:13px;padding:0;flex-shrink:0;line-height:1}
    .antwoord{color:#087755;font-weight:700}
    .eigen{display:flex;align-items:baseline;gap:8px;font-size:14px;font-weight:600;margin-top:14px;white-space:pre-line}
    .eigen .antwoord{flex:1;min-width:130px;border-bottom:1px solid #333}
    @media print{.wis{display:none!important}}
  `);
  function div(cls){const node=document.createElement('div');node.className=cls;return node}
  function month(year,month,regio,events,click){
    const box=div('kal-blok-kader');
    m.tekenKalenderGrid(box,year,month,regio,events,click);
    return box;
  }
  function countdown(row,data,ev){
    const a=data.startDatum,b=ev.datum,days=Math.round((b-a)/86400000),weeks=Math.floor(days/7);
    const unit=(n,u)=>n+' '+u+(n===1?'':'en');
    if(data.eenheid==='weken')row.querySelector('span').textContent='Nog hoeveel volledige weken? ';
    const line=row.lastElementChild;
    line.className='antwoord';
    if(answers)line.textContent=data.eenheid==='dagen'?unit(days,'dag'):unit(weeks,'week')+(data.eenheid==='gemengd'?' en '+unit(days%7,'dag'):'');
    if(a.getFullYear()!==b.getFullYear())row.querySelectorAll('strong').forEach((node,i)=>node.nextSibling.appendData(' '+(i?b:a).getFullYear()));
    if(!data.metKalender)return;
    const mini=div('mini');
    for(const date of [a,b]){
      const y=date.getFullYear(),mo=date.getMonth();
      if(mini.children.length&&y===a.getFullYear()&&mo===a.getMonth())break;
      const box=month(y,mo,'geen',{},()=>{});
      box.querySelector('.vandaag')?.classList.remove('vandaag');
      for(const x of [a,b])if(x.getFullYear()===y&&x.getMonth()===mo)box.querySelectorAll('.kal-dag:not(.leeg)')[x.getDate()-1].classList.add('markering');
      mini.append(box);
    }
    row.append(mini);
  }
  function place(b,i,page){
    const {data}=b.source,key=data.type,items=list(data);
    const kal=key==='kalender',tel=key==='tellen',tijd=key==='tijdsbesef';
    const limit={dagen:12,maanden:20,algemeen:20,tijdsbesef:8}[key];
    async function edit(){
      if(current?.index!==i||menu.value!==key)await configure(b,i);
    }
    function update(j,renew=false){
      if(j==null&&(kal||tel)){
        edit().then(()=>{
          d.getElementById(kal?'kalAddOpdracht':'tellenAddEventBtn').click();
          [...d.querySelectorAll(kal?'#kalOpdrachtenLijst textarea':'#tellenEventsList input[type=text]')].at(-1)?.focus();
        });
        return;
      }
      const source=structuredClone(b.source),{form,data:next}=source,rows=list(next);
      if(j!=null&&!renew){
        rows.splice(j,1);
        if(kal){next.antwoorden.splice(j,1);form.kalOpdrachten=rows;form.mixAntwoorden=next.antwoorden}
        if(tel)form.tellenEvents.splice(j,1);
      }else{
        let extra;
        if(key==='algemeen'||key==='maanden'){
          extra=m.modules[key].genereer(data.typen,Infinity).find(v=>!items.some(x=>x.vraag===v.vraag));
          if(!extra)return Bundel.notice('Alle vragen voor deze keuze staan al op je blad.');
        }else for(let n=0;n<24;n++){
          extra=tijd?m.Tijdsbesef.maak(data.variant,1,items).vragen[0]:m.modules.dagen.genereerOefeningen({...data,aantal:1})[0];
          if(!items.some(x=>JSON.stringify(x)===JSON.stringify(extra)))break;
        }
        if(!extra||items.some(x=>JSON.stringify(x)===JSON.stringify(extra)))return Bundel.notice('Geen andere oefening gevonden met deze keuzes.');
        if(renew)rows[j]=extra;
        else rows.push(extra);
      }
      if(!kal&&!tel){
        if(!tijd)next.aantal=rows.length;
        form[(tijd?'tijd':key)+'Aantal']=String(rows.length);
      }
      change(()=>{
        if(!rows.length&&!kal)state.blocks.splice(i,1);
        else state.blocks[i]={...b,source,count:rows.length||1};
      },i);
    }
    function remove(row,j){
      const btn=document.createElement('button');btn.className='wis';btn.title='Verwijder oefening '+(j+1);btn.textContent='×';
      btn.onclick=e=>{e.stopPropagation();update(j)};row.append(btn);
      if(!kal&&!tel)mixVernieuw(btn,()=>update(j,true));
    }
    const rows=[];
    let strip;
    if(kal){
      const click=async(day,y,mo,cell)=>{
        await edit();
        frame.contentWindow.openPopup(day,y,mo,cell);
      };
      const grid=div(data.heeft2de?'kal-twee-naast-elkaar':'');
      grid.onclick=e=>{if(e.target.closest('.kal-dag'))e.stopPropagation()};
      grid.append(month(data.jaar,data.maand,data.regio,data.events,click));
      if(data.heeft2de)grid.append(month(data.jaar2,data.maand2,data.regio,data.events,click));
      rows.push(grid);
      items.forEach((v,j)=>{
        const row=div('eigen'),line=div('antwoord');
        row.textContent=(j+1)+'.  '+v;
        if(answers)line.textContent=data.antwoorden[j];
        row.append(line);remove(row,j);rows.push(row);
      });
    }else if(tijd){
      // Bij twee kolommen wordt ook de tekst in de afbeelding gehalveerd.
      const cols=1;
      items.forEach((v,j)=>{
        if(j%cols===0)rows.push(div('tijdsbesef-raster'+(cols===1?' breed':'')));
        const cell=div('tijdsbesef-oefening');
        const canvas=m.Tijdsbesef.canvas(data,v,answers);
        if(data.variant==='verhalen'){
          const picture=document.createElement('canvas');
          picture.width=188;picture.height=180;
          picture.getContext('2d').drawImage(canvas,8,8,188,180,0,0,188,180);
          const story=div('verhaal'),line=div('antwoord');
          story.textContent=v.vraag;
          if(answers)line.textContent=v.antwoord;
          story.append(line);cell.append(picture,story);
        }else cell.append(canvas);
        remove(cell,j);rows.at(-1).append(cell);
      });
    }else{
      const holder=d.createElement('div');
      m.modules[key].tekenPreviewHtml(holder,structuredClone(data));
      if(data.metWeekstrip)strip=holder.firstElementChild;
      Array.from(tel?holder.children:holder.querySelectorAll('.oef-rij')).forEach((row,j)=>{
        if(tel){
          countdown(row,data,items[j]);
          remove(row,j);row.lastChild.style.float='right';row.prepend(row.lastChild);
        }else{
          row.querySelector('button').remove();
          if(answers){row.lastElementChild.className='antwoord';row.lastElementChild.textContent=items[j].antwoord}
          remove(row,j);
        }
        rows.push(row);
      });
    }
    function start(off){
      const block=makeBlock(b,i),host=block.querySelector('.native'),h=block.querySelector('h3');
      if(off)h.lastElementChild.textContent+=' (vervolg)';
      const add=document.createElement('button');add.className='extraOef';add.disabled=items.length>=limit;
      add.textContent=kal?'+ Vraag':tel?'+ Event':'+ Oefening';
      add.onclick=e=>{e.stopPropagation();update()};h.append(add);
      host.style.pointerEvents='auto';
      const root=host.attachShadow({mode:'open'});root.adoptedStyleSheets=[style];
      if(strip)root.append(strip.cloneNode(true));
      page.append(block);
      if(strip)MixTekst.pasAan(root);
      return {block,root,off};
    }
    if(b.newPage&&page.querySelector('.block'))page=makePage();
    let part=start(0);
    rows.forEach((row,j)=>{
      part.root.append(row);
      if(row.matches('.oef-rij')&&!tel){
        const answer=row.querySelector('span:nth-child(3)');
        row.style.minHeight='14mm';
        if(answer){
          answer.style.minWidth='45mm';
          answer.style.minHeight='9mm';
          answer.style.display='flex';
          answer.style.alignItems='flex-end';
        }
      }
      MixTekst.pasAan(row);
      if(volgensBlad(part.block.offsetTop+part.block.offsetHeight>1058&&(j>part.off||page.querySelector('.block')!==part.block))){
        row.remove();if(j===part.off)part.block.remove();
        page=makePage();part=start(j);part.root.append(row);
      }
    });
    return page;
  }
  return {open,close,place};
})();
