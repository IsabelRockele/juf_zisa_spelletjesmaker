// Dezelfde tekenopdrachten als in de afdruk van Kloklezen, in mm op een SVG-werkblad.
const Klok=(()=>{
  const el=id=>document.getElementById(id);
  const frame=el('klokEditor'),menu=el('klokOnderdeel'),ok=el('klokKlaar'),tip=el('klokTip');
  menu.parentElement.style.setProperty('display','none','important');
  const tabs={start:'Klok ontdekken',duurplus:'Tijd en duur',klok:'Kloklezen',tijdsduur:'Tijdsduur',tijdverschil:'Tijdverschil',verbinden:'Verbinden',ordenen:'Ordenen',rangschikken:'Rangschikken',maateenheden:'Maateenheden',schrijven:'Schrijven',begrippen:'Begrippen'};
  for(const [key,name] of Object.entries(tabs))menu.add(new Option(name,key));
  const canvas=document.createElement('canvas'),meet=document.createElement('canvas').getContext('2d');
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  function papier(){
    let lo=Infinity,hi=-Infinity,svg='',font=4,bold=false,line=.25,fill='white',stroke='black',ink='black';
    const stack=[],images=[];
    function extent(y,h){lo=Math.min(lo,y);hi=Math.max(hi,y+h)}
    const rgb=(r,g=r,b=r)=>typeof r==='string'?r:'rgb('+[r,g,b].join(',')+')';
    const paint=(style='S')=>' fill="'+(style.includes('F')?fill:'none')+'" stroke="'+(style==='F'?'none':stroke)+'" stroke-width="'+line+'"';
    return {
      internal:{pageSize:{getWidth:()=>210,getHeight:()=>10000}},
      saveGraphicsState(){stack.push([font,bold,line,fill,stroke,ink])},
      restoreGraphicsState(){[font,bold,line,fill,stroke,ink]=stack.pop()},
      setLineWidth(n){line=n;return this},
      setFillColor(...v){fill=rgb(...v);return this},
      setDrawColor(...v){stroke=rgb(...v);return this},
      getTextColor(){return ink},
      setTextColor(...v){ink=rgb(...v);return this},
      setFontSize(n){font=n*25.4/72;return this},
      setFont(name,style){bold=style==='bold';return this},
      getTextWidth(s){meet.font=(bold?'bold ':'')+font*10+'px Arial';return meet.measureText(s).width/10},
      splitTextToSize(s,w){
        const lines=[''];
        for(const word of String(s).split(' ')){
          const t=(lines.at(-1)+' '+word).trim();
          if(lines.at(-1)&&this.getTextWidth(t)>w)lines.push(word);else lines[lines.length-1]=t;
        }
        return lines;
      },
      text(s,x,y,opt={}){
        const lines=Array.isArray(s)?s:opt.maxWidth?this.splitTextToSize(s,opt.maxWidth):[s];
        for(const t of lines){
          extent(y-font,font*1.3);
          svg+='<text x="'+x+'" y="'+y+'" font-size="'+font+'" font-weight="'+(bold?700:400)+'" text-anchor="'+({center:'middle',right:'end'}[opt.align]||'start')+'" fill="'+ink+'" xml:space="preserve">'+esc(t)+'</text>';
          y+=font*1.15;
        }
      },
      rect(x,y,w,h,style){this.roundedRect(x,y,w,h,0,0,style)},
      roundedRect(x,y,w,h,rx,ry,style){extent(y,h);svg+='<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+rx+'" ry="'+ry+'"'+paint(style)+'/>'},
      circle(x,y,r,style){extent(y-r,r*2);svg+='<circle cx="'+x+'" cy="'+y+'" r="'+r+'"'+paint(style)+'/> '},
      line(x,y,u,v){extent(Math.min(y,v),Math.abs(y-v));svg+='<line x1="'+x+'" y1="'+y+'" x2="'+u+'" y2="'+v+'"'+paint()+'/>'},
      addImage(src,fmt,x,y,w,h){extent(y,h);
        if(typeof src!=='string'){
          const copy=document.createElement('canvas');copy.width=src.width;copy.height=src.height;
          copy.getContext('2d').drawImage(src,0,0);
          images.push({copy,x,y,w,h});return;
        }
        svg+='<image x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" href="'+esc(src)+'"/>'},
      finish(){
        if(!Number.isFinite(hi-lo))throw Error('Geen klokopgaven gevonden.');
        const box=document.createElement('div');box.style.position='relative';
        box.innerHTML='<svg style="display:block;width:100%" xmlns="http://www.w3.org/2000/svg" font-family="Arial" viewBox="9 '+(lo-1)+' 192 '+(hi-lo+2)+'">'+svg+'</svg>';
        for(const {copy,x,y,w,h} of images){
          Object.assign(copy.style,{position:'absolute',left:(x-9)*100/192+'%',top:(y-lo+1)*100/(hi-lo+2)+'%',width:w*100/192+'%',height:h*100/(hi-lo+2)+'%'});
          box.append(copy);
        }
        return box;
      }
    };
  }
  let m,d,ready,current,captured,voorbeeld;
  const q=s=>d.querySelector(s);
  function init(){
    if(!ready)ready=new Promise(resolve=>{
      frame.onload=()=>{
        d=frame.contentDocument;m=frame.contentWindow.klokMix;
        d.addEventListener('click',()=>{menu.value=q('#sidebarTabs .active')?.getAttribute('aria-controls')?.slice(4)||menu.value;tip.textContent=''});
        const proef=document.documentElement.hasAttribute('data-ontdek');
        if(proef)q('#chip-maatMetSleutel').style.setProperty('display','none','important');
        m.Bundel.voegToe=(data,task)=>{
          if(proef&&data.type==='maateenheden')data.metSleutel=false;
          captured={data,task};
        };
        const data=m.KlokLezen.leesInstellingen();
        data.numClocks=3;data.tijden=data.tijden.slice(0,3);
        const values=snapshot('klok');
        values[fields('klok').indexOf(q('#numKlokken'))][0]='3';
        voorbeeld={tab:'klok',second:false,fields:values,data};
        resolve();
      };
      frame.srcdoc=klokSjabloon
        .replace(/((?:src|href)=")([\w-]+\.(?:js|css)\?)/g,'$1/kloklezen/$2')
        .replace('</head>',`<style>
        header,.content,#genereerBtn,.voeg-toe-knop,#duurToevoegen,.btn-toevoegen{display:none!important}
        html body.zt-editor .sidebar{width:100%!important;max-width:none!important;min-width:0!important;flex:1 1 100%!important;display:flex!important;flex-direction:column!important}
        html body.zt-editor .sidebar .sidebar-content{overflow-y:auto!important;flex:1 1 auto!important}
        #g-keuze{padding:5px 6px}#g-keuze p{margin:4px 0}
        html,body,.main,.sidebar{height:100%!important;width:100%!important;min-width:0!important;margin:0!important}
        .sidebar{max-height:none!important;border:none!important;max-width:none!important}
        .sidebar-content{overflow:auto;min-height:0;padding:12px}
      </style></head>`);
    });
    return ready;
  }
  function selectTab(key){
    menu.value=key;q('.tab-'+key).click();tip.textContent='';
    q('#tab-'+key).scrollTop=0;
  }
  const fields=key=>[...q('#tab-'+key).querySelectorAll('input:not(#kleuren-samen input),select,textarea')];
  const snapshot=key=>fields(key).map(e=>[e.value,e.checked??null]);
  function restoreFields(key,saved,notify){
    fields(key).forEach((e,i)=>{
      if(!saved[i])return;
      const [v,c]=saved[i],changed=e.value!==v||(c!==null&&e.checked!==c);
      e.value=v;
      if(c!==null)e.checked=c;
      e.closest('.radio-chip,.checkbox-chip')?.classList.toggle('geselecteerd',!!c);
      if(notify&&changed&&(e.type!=='radio'||c))e.dispatchEvent(new frame.contentWindow.Event('change',{bubbles:true}));
    });
  }
  async function read(tab,second){
    captured=null;
    const btn=['start','duurplus'].includes(tab)?q('#tab-'+tab+' .btn-toevoegen'):tab==='verbinden'?q(second?'#voegVerb24ToeBtn':'#voegVerbToeBtn'):q('#tab-'+tab+' :is(.voeg-toe-knop,#duurToevoegen)');
    if(btn.disabled)throw Error('Wacht tot de afbeeldingen geladen zijn.');
    if(tab==='tijdsduur'||tab==='start')await btn.onclick();
    else btn.click();
    return captured;
  }
  function close(){current=null;el('klokPaneel').hidden=true}
  async function open(b,index,refresh){
    const session=current={b,index};
    el('library').hidden=true;document.querySelector('.intro').hidden=true;
    el('klokPaneel').hidden=false;document.body.classList.add('editing');fit();
    frame.style.visibility='hidden';ok.disabled=true;ok.textContent=index<0?'＋ Voeg toe aan werkblad':'✓ Wijzigingen toepassen';
    el('klokPagina').checked=!!b.newPage;
    await init();if(session!==current)return;
    frame.style.visibility='visible';
    const s=b.source;
    if(s){
      q('[data-g="'+(s.graad??0)+'"]').click();
      if(s.stijl){
        const {stijl,uur,minuut}=s.stijl;
        if(uur){const kleuren=d.querySelectorAll('#kleuren-samen input');kleuren[0].value=uur;kleuren[1].value=minuut}
        q('[data-stijl="'+stijl+'"]').click();
      }
    }
    if(s)selectTab(s.tab);
    if(s){
      if(s.tab==='verbinden')frame.contentWindow.toonVerbSubTab(s.second?2:1);
      restoreFields(s.tab,s.fields,true);restoreFields(s.tab,s.fields,false);
      if(s.data.start){
        const id=s.tab==='start'?'ks':'td';
        q('#'+id+'-op').dispatchEvent(new frame.contentWindow.Event('change'));
        q('#'+id+'-zin').value=b.task;
      }
    }
    ok.disabled=false;
    if(refresh)apply(true);
  }
  async function apply(refresh){
    const session=current,{b,index}=session,tab=q('#sidebarTabs .active')?.getAttribute('aria-controls')?.slice(4)||menu.value;
    const second=tab==='verbinden'&&q('#verbSectie2').style.display!=='none';
    ok.disabled=true;
    try{

      if(session!==current)return;
      const values=snapshot(tab);
      await read(tab,second);
      if(session!==current)return;
      if(!captured){
        const msg=q('#tab-'+tab+' [id^="melding"]:not(:empty), #tab-'+tab+' [role="status"]:not(:empty)');
        throw Error(msg?.textContent||'Controleer je keuzes bij dit onderdeel.');
      }
      const {task,data}=captured;
      const controls=fields(tab);
      const graad=Number(d.body.dataset.graad),stijl=m.KlokStijl.lees();
      const same=b.source?.tab===tab&&graad===b.source.graad&&JSON.stringify(stijl)===JSON.stringify(b.source.stijl)&&second===b.source.second&&values.every(([v,c],i)=>
        controls[i].tagName==='TEXTAREA'||(b.source.fields[i]?.[0]===v&&b.source.fields[i]?.[1]===c));
      const source={tab,second,graad,stijl,fields:values,data:same&&!refresh?b.source.data:structuredClone(data)};
      if(same&&refresh)resize(source,b.count);
      save({...b,task,source,newPage:el('klokPagina').checked},index,!refresh);
      if(!refresh)volgendeOpdracht('klok',session);
    }catch(err){tip.textContent=err.message;console.error(err)}
    finally{ok.disabled=false}
  }
  menu.onchange=()=>selectTab(menu.value);
  ok.onclick=()=>apply(false);el('klokTerug').onclick=()=>library();


  function layout(a){
    if(a.start)return ['tijden',m.KlokStart.kol(a.start)];
    return ({
      kloklezen:['tijden',3],tijdverschil:['oefeningen',2],tijdsduur:['vragen',2],
      maateenheden:['vragen',a.kolommen],rangschikken:['groepjes',1],
      verbinden:['rijen',1],schrijven:['tijden',12],ordenen:['wekkers',16],
      begrippen:a.vragen?['vragen',2]:[null,1]
    })[a.type]||[null,1];
  }
  function fresh(s,oud){
    const a=s.data;
    if(a.start)return {tijden:m.KlokStart.maak(a,1,oud?[oud]:[])};
    if(a.type==='kloklezen')return {...a,tijden:m.KlokLezen.vernieuwTijden(a,1)};
    if(a.type==='tijdsduur')return m.Tijdsduur.maak(4,[],a.vragen[0]?.foto);
    const prev=snapshot(s.tab);
    try{
      restoreFields(s.tab,s.fields,false);
      return ({tijdverschil:m.KlokTijdverschil,verbinden:m.KlokVerbinden,rangschikken:m.KlokRangschikken,
        ordenen:m.KlokOrdenen,maateenheden:m.Maateenheden,schrijven:m.KlokSchrijven,begrippen:m.KlokBegrippen})[a.type].leesInstellingen();
    }finally{restoreFields(s.tab,prev,false)}
  }
  function resize(s,n,oud){
    const [key]=layout(s.data);
    if(!key)return;
    const items=s.data[key];
    if(items.length>n)items.length=n;
    const used=new Set(items.map(x=>JSON.stringify(x)));
    while(items.length<n){
      let next;
      for(let j=0;j<20;j++){
        const pool=fresh(s,oud)?.[key];
        if(!pool?.length)throw Error('Geen nieuwe oefening gevonden.');
        next=pool.find(x=>!used.has(JSON.stringify(x)));
        if(next)break;
        next=pool[0];
      }
      items.push(structuredClone(next));used.add(JSON.stringify(next));
    }
  }
  function adjust(b,i,id,renew=false){
    const copy=structuredClone(b),s=copy.source,[key]=layout(s.data);
    try{
      if(id==null)resize(s,b.count+1);
      else if(renew){
        resize(s,b.count+1,s.data[key][id]);
        s.data[key][id]=s.data[key].pop();
      }
      else if(b.count===1)return change(()=>state.blocks.splice(i,1));
      else s.data[key].splice(id,1);
      save(copy,i);
    }catch(err){Bundel.notice(err.message)}
  }
  function save(b,i,stay){
    const a=b.source.data,[key]=layout(a);
    b.count=key?a[key].length:1;
    const countField={kloklezen:'numClocks',tijdverschil:'aantalOef',ordenen:'aantalWekkers',rangschikken:'aantalRijen',verbinden:'aantalRijen'}[a.type];
    if(countField)a[countField]=b.count;
    if(a.start){
      const idx=fields(b.source.tab).indexOf(q(a.type==='kloklezen'&&b.source.tab==='start'?'#ks-n':'#td-n'));
      if(b.source.fields[idx])b.source.fields[idx][0]=String(b.count);
    }else if(a.type==='kloklezen')b.source.fields[fields('klok').indexOf(q('#numKlokken'))][0]=String(b.count);
    if(i<0)i=state.blocks.length;
    change(()=>state.blocks[i]=b,i,stay);
  }
  function draw(a){
    const doc=papier(),y=10,margin=10,next=()=>y;
    a.oplossingen=answers;a.volgende=next;
    switch(a.type){
      case 'kleurparen':m.HulpKlok.pdf(doc,a,canvas,y,margin,next);break;
      case 'tijdsduur':m.Tijdsduur.pdf(doc,a,y,margin,next,answers);break;
      case 'tijdverschil':m.KlokTijdverschil.tekenInPdf(doc,a,y,margin,canvas);break;
      case 'verbinden':m.KlokVerbinden.tekenInPdf(doc,a,y,margin,next);break;
      case 'verbinden24u':m.KlokVerbinden.tekenInPdf24u(doc,a,y,margin);break;
      case 'ordenen':m.KlokOrdenen.tekenInPdf(doc,a,y,margin);break;
      case 'rangschikken':m.KlokRangschikken.tekenInPdf(doc,a,y,margin,canvas);break;
      case 'maateenheden':m.Maateenheden.tekenInPdf(doc,{...a,metSleutel:answers||a.metSleutel},y,margin);break;
      case 'schrijven':m.KlokSchrijven.tekenInPdf(doc,a,y,margin);break;
      case 'begrippen':m.KlokBegrippen.tekenInPdf(doc,a,y,margin,next);break;
    }
    const box=document.createElement("div");box.append(doc.finish());
    return box;
  }
  function place(b,i,page){
    const a=b.source.data,[key,size]=layout(a);
    if(b.newPage&&page.querySelector('.block'))page=makePage();
    let part,host;
    const tall=()=>part.offsetTop+part.offsetHeight>1058;
    function start(off){
      part=makeBlock(b,i);page.append(part);
      const h=part.querySelector('h3');
      if(off)h.lastElementChild.textContent+=' (vervolg)';
      if(key){
        const plus=document.createElement('button');plus.className='extraOef';plus.textContent='+ Oefening';
        plus.disabled=b.count>=(a.type==='kloklezen'?60:80);
        plus.onclick=e=>{e.stopPropagation();adjust(b,i)};h.append(plus);
      }
      host=part.querySelector('.native');host.style.pointerEvents='auto';
    }
    start(0);
    for(let off=0;off<b.count;off+=size){
      const row=document.createElement('div');row.className='klokRij';
      const sub=key?{...a,[key]:a[key].slice(off,off+size)}:{...a};
      if(a.start||a.type==='kloklezen'&&a.klokType==='digitaal'){
          const cards=document.createElement('div');
          cards.className='mix-clock-cards';
          if(a.start){
            cards.style.cssText='display:grid;grid-template-columns:repeat('+size+',minmax(0,1fr));gap:2px;width:100%';
          }
          for(const t of sub.tijden){
            const card=document.createElement('div');card.style.cssText='min-width:0;position:relative;padding:0;background:white';
            if(a.start){
              const image=m.KlokStart.beeld(a.start,t,answers,el('somkaders')?.checked!==false);
              image.style.cssText='display:block;width:100%;height:auto;max-width:100%';
              card.append(image);
            }else{
              const tijd=[t.uur,t.minuut??t.min,...(t.isStopwatch?[t.sec]:[])].map(v=>String(v).padStart(2,'0')).join(':');
              card.append(m.Toestel.beeld(tijd,a.klokHulp));
              const label=document.createElement('div');label.textContent='Het is';card.append(label);
              const regels=t.isStopwatch?[t.uur+' uur, '+t.min+(t.min===1?' minuut':' minuten'),'en '+t.sec+(t.sec===1?' seconde':' seconden')]:
                [a.rechtstreeks?t.uur+' uur'+(t.minuut?' '+t.minuut:''):m.HulpKlok.zin(t)];
              for(const tekst of regels){
                const lijn=document.createElement('div');lijn.style.cssText='min-height:1.55em;border-bottom:1px solid #536a7c;color:#0066a8;text-align:center';
                if(answers)lijn.textContent=tekst;
                card.append(lijn);
              }
            }
            cards.append(card);
          }
          row.append(cards);
        }else if(a.type==='tijdsduur'){
          const cards=document.createElement('div');
          cards.className='mix-clock-cards mix-duration';
          for(const v of sub.vragen){
            const card=document.createElement('div');
            const image=document.createElement('canvas');
            image.width=800;image.height=360;
            image.getContext('2d').drawImage(m.Tijdsduur.canvas(v,false),6,6,788,354,6,6,788,354);
            const description=document.createElement('div');
            description.textContent=v.vraag;
            const choices=document.createElement('div');
            for(const word of ['kort','lang']){
              const label=document.createElement('span'),box=document.createElement('b');
              if(answers&&word===v.antwoord)box.textContent='×';
              label.append(box,word);choices.append(label);
            }
            card.append(image,description,choices);cards.append(card);
          }
          row.append(cards);
        }else if(a.type==='kloklezen'&&a.klokType!=='digitaal'){
        const cards=document.createElement('div');cards.className='mix-clock-cards';
          for(const time of sub.tijden){
            const card=document.createElement('div');
            const face=document.createElement('canvas');
            const color=a.gekleurdeHulpklok, guide=!color&&a.voorOverHulpType&&a.voorOverHulpType!=='geen';
            const extra=color?0:guide?(a.toon24Uur?64:32):a.toon24Uur?16:0;
            const radius=a.toon24Uur?88:100;
            const h=color?196:214+extra;
            face.width=660;face.height=h*3;
            const ctx=face.getContext('2d');ctx.scale(3,3);
            face.style.width='min(100%,220px)';
            if(color)m.HulpKlok.tekenKlok(ctx,110,h/2,70,time,color);
            else m.KlokLezen.tekenEnkeleKlok(ctx,110,h/2,radius,time,a);

            card.append(face);
            const add=(cls,text)=>{
              const el=document.createElement('div');el.className=cls;el.textContent=text;card.append(el);
            };
            const near=time.soort==='bijna'||time.soort==='netover';
            if(near||a.invulmethode==='analoog'||a.invulmethode==='beide'){
              const hint=a.toonHulpAnaloog&&!color&&!near;
              const prefix=near?(time.soort==='bijna'?'bijna ':'net over '):
                !hint?'':time.minuut===30?'half ':[15,45].includes(time.minuut)?'kwart ':'';
              add('mix-clock-start',('Het is '+prefix).trim());
              const phrase=a.rechtstreeks?time.uur+' uur'+(time.minuut?' '+time.minuut:''):m.HulpKlok.zin(time);
              const blank=hint&&time.minuut===0?'___ uur':prefix==='kwart '?'voor / over ___':'';
              add('mix-clock-line',answers?(prefix&&phrase.startsWith(prefix)?phrase.slice(prefix.length):phrase):blank);
            }
            if(!near&&a.invulmethode!=='analoog'){
              const wake=hour=>add('mix-clock-answer',answers?String(hour).padStart(2,'0')+':'+String(time.minuut).padStart(2,'0'):':');
              const hour=time.uur%12;
              if(a.tijdnotatie==='24uur'){
                add('mix-clock-period','ochtend / voormiddag');wake(hour);
                add('mix-clock-period','namiddag / avond');wake(hour+12);
              }else wake(hour||12);
            }
            cards.append(card);
          }
          row.append(cards);
        }else row.append(draw(sub));
      const cols=a.wekkers?4:a.type==='schrijven'?1:size;
      if(key)sub[key].forEach((_,j)=>{
        const id=off+j,del=document.createElement('button');
        del.className='quickDel';del.title='Verwijder oefening '+(id+1);del.textContent='×';del.setAttribute('aria-label',del.title);
        del.style.right='calc('+(100*(cols-1-j%cols)/cols)+'% - 6px)';
        if(a.wekkers||a.type==='schrijven'){
          const rows=Math.ceil(sub[key].length/cols);
          del.style.top=100*(1+Math.floor(j/cols))/(rows+1)+'%';
        }
        {
          const renew=del.cloneNode();renew.textContent='↻';renew.title='Vernieuw oefening '+(id+1);
          renew.setAttribute('aria-label',renew.title);renew.style.transform='translateX(-26px)';renew.style.color='var(--teal)';renew.style.background='white';
          renew.onclick=e=>{e.stopPropagation();adjust(b,i,id,true)};row.append(renew);
        }
        del.onclick=e=>{e.stopPropagation();adjust(b,i,id)};row.append(del);
      });
      host.append(row);
      MixTekst.pasAan(row);
      // Lange begripsvragen passen op twee regels binnen hun eigen kolom.
      if(a.type==='begrippen')for(const text of row.querySelectorAll('svg text')){
        const x=+text.getAttribute('x'), ruimte=(x<104?104:200)-x;
        if(text.getAttribute('text-anchor')!=='start'||text.getComputedTextLength()<=ruimte||ruimte<40)continue;
        const woorden=text.textContent.split(' ');
        text.textContent='';
        let line;
        for(const woord of woorden){
          const vorige=line?.textContent;
          if(line)line.textContent+=' '+woord;
          if(!line||line.getComputedTextLength()>ruimte){
            if(line)line.textContent=vorige;
            const span=document.createElementNS(text.namespaceURI,'tspan');
            span.setAttribute('x',x);
            if(line)span.setAttribute('dy','1.15em');
            span.textContent=woord;text.append(span);line=span;
          }
        }
      }
      if(volgensBlad(tall()&&(off&&host.childElementCount>1||page.querySelector('.block')!==part))){
        row.remove();if(!host.childElementCount)part.remove();
        page=makePage();start(off);host.append(row);
      }
      if(tall())MixTekst.illustratie(row,part);
    }
    return page;
  }
  async function example(){
    await init();
    return {...block(5,1,3),source:structuredClone(voorbeeld),task:'Schrijf de tijd op zoals op een digitale klok.'};
  }
  return {open,close,place,example};
})();
