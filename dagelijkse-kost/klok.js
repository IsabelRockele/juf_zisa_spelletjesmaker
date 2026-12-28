// Dezelfde tekenopdrachten als in de afdruk van Kloklezen, in mm op een SVG-werkblad.
const Klok=(()=>{
  const el=id=>document.getElementById(id);
  const frame=el('klokEditor'),menu=el('klokOnderdeel'),ok=el('klokKlaar'),tip=el('klokTip');
  const tabs={klok:'Kloklezen',tijdsduur:'Tijdsduur',tijdverschil:'Tijdverschil',verbinden:'Verbinden',ordenen:'Ordenen',rangschikken:'Rangschikken',maateenheden:'Maateenheden',schrijven:'Schrijven',begrippen:'Begrippen'};
  for(const [key,name] of Object.entries(tabs))menu.add(new Option(name,key));
  const canvas=document.createElement('canvas'),meet=document.createElement('canvas').getContext('2d');
  const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
  function papier(){
    let lo=Infinity,hi=-Infinity,svg='',font=4,bold=false,line=.25,fill='white',stroke='black',ink='black';
    const stack=[],images=[];
    function extent(y,h){lo=Math.min(lo,y);hi=Math.max(hi,y+h)}
    const rgb=(r,g=r,b=r)=>'rgb('+[r,g,b].join(',')+')';
    const paint=(style='S')=>' fill="'+(style.includes('F')?fill:'none')+'" stroke="'+(style==='F'?'none':stroke)+'" stroke-width="'+line+'"';
    return {
      internal:{pageSize:{getWidth:()=>210,getHeight:()=>10000}},
      saveGraphicsState(){stack.push([font,bold,line,fill,stroke,ink])},
      restoreGraphicsState(){[font,bold,line,fill,stroke,ink]=stack.pop()},
      setLineWidth(n){line=n;return this},
      setFillColor(...v){fill=rgb(...v);return this},
      setDrawColor(...v){stroke=rgb(...v);return this},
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
          q('#numKlokken').value='2';
          q('label[for=numKlokken]').textContent='Aantal klokken';
        m.Bundel.voegToe=(data,task)=>{captured={data,task}};
        const data=m.KlokLezen.leesInstellingen();
        data.numClocks=2;data.tijden=data.tijden.slice(0,2);
        const values=snapshot('klok');
        values[fields('klok').indexOf(q('#numKlokken'))][0]='2';
        voorbeeld={tab:'klok',second:false,fields:values,data};
        resolve();
      };
      frame.srcdoc=klokSjabloon.replace('</head>',`<style>
        header,.content,.sidebar-tabs,.tabs-scroll-hint,#genereerBtn,.voeg-toe-knop,#duurToevoegen{display:none!important}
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
  const fields=key=>[...q('#tab-'+key).querySelectorAll('input,select,textarea')];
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
  function read(tab,second){
    captured=null;
    const btn=tab==='verbinden'?q(second?'#voegVerb24ToeBtn':'#voegVerbToeBtn'):q('#tab-'+tab+' :is(.voeg-toe-knop,#duurToevoegen)');
    btn.click();
    return captured;
  }
  function close(){current=null;el('klokPaneel').hidden=true}
  async function open(b,index,refresh){
    const session=current={b,index};
    el('library').hidden=true;document.querySelector('.intro').hidden=true;
    el('klokPaneel').hidden=false;document.body.classList.add('editing');fit();
    ok.disabled=true;ok.textContent=index<0?'＋ Voeg toe aan werkblad':'✓ Wijzigingen toepassen';
    el('klokPagina').checked=!!b.newPage;
    await init();if(session!==current)return;
    const s=b.source;
    selectTab(s?.tab||'klok');DagKeuzes.clear(d,'klok');
    if(s){
      if(s.tab==='verbinden')frame.contentWindow.toonVerbSubTab(s.second?2:1);
      restoreFields(s.tab,s.fields,true);restoreFields(s.tab,s.fields,false);
    }
    ok.disabled=false;
    if(refresh)apply(true);
  }
  async function apply(refresh){
    const session=current,{b,index}=session,tab=menu.value;
    const second=tab==='verbinden'&&q('#verbSectie2').style.display!=='none';
    ok.disabled=true;
    try{
      if(tab==='tijdsduur')await m.Tijdsduur.laad();
      if(session!==current)return;
      const values=snapshot(tab);
      read(tab,second);
      await Promise.resolve();
      if(!captured)throw Error('Controleer je keuzes bij dit onderdeel.');
      const {task,data}=captured;
      const controls=fields(tab);
      const same=b.source?.tab===tab&&second===b.source.second&&values.every(([v,c],i)=>
        controls[i].tagName==='TEXTAREA'||(b.source.fields[i]?.[0]===v&&b.source.fields[i]?.[1]===c));
      const source={tab,second,fields:values,data:same&&!refresh?b.source.data:structuredClone(data)};
      if(same&&refresh)resize(source,b.count);
      save({...b,task,source,newPage:el('klokPagina').checked},index,!refresh);
      if(!refresh)volgendeOpdracht('klok',session);
    }catch(err){tip.textContent=err.message;console.error(err)}
    finally{ok.disabled=false}
  }
  menu.onchange=()=>selectTab(menu.value);
  ok.onclick=()=>apply(false);el('klokTerug').onclick=()=>library();


  function layout(a){
    return ({
      kloklezen:['tijden',3],tijdverschil:['oefeningen',2],tijdsduur:['vragen',2],
      maateenheden:['vragen',a.kolommen],rangschikken:['groepjes',1],
      verbinden:['rijen',1],schrijven:['tijden',12],ordenen:['wekkers',16],
      begrippen:a.vragen?['vragen',2]:a.kaartjes?['kaartjes',a.kaartjes.length]:[null,1]
    })[a.type]||[null,1];
  }
  function fresh(s){
    const a=s.data;
    if(a.type==='kloklezen'){
          const levels=a.moeilijkheden;
          const mixed=levels.length>1 && levels.every(v=>['uur','halfuur','kwartier','bijna','netover'].includes(v));
          const settings=mixed?{...a,moeilijkheden:[levels[Math.floor(Math.random()*levels.length)]]}:a;
          return {...a,tijden:m.KlokLezen.vernieuwTijden(settings,1)};
        }
    if(a.type==='tijdsduur')return m.Tijdsduur.maak(4);
    const prev=snapshot(s.tab);
    try{
      restoreFields(s.tab,s.fields,false);
      return ({tijdverschil:m.KlokTijdverschil,verbinden:m.KlokVerbinden,rangschikken:m.KlokRangschikken,
        ordenen:m.KlokOrdenen,maateenheden:m.Maateenheden,schrijven:m.KlokSchrijven,begrippen:m.KlokBegrippen})[a.type].leesInstellingen();
    }finally{restoreFields(s.tab,prev,false)}
  }
  function resize(s,n){
    const [key]=layout(s.data);
    if(!key)return;
    const items=s.data[key];
    if(items.length>n)items.length=n;
    const used=new Set(items.map(x=>JSON.stringify(x)));
    while(items.length<n){
      let next;
      for(let j=0;j<20;j++){
        const pool=fresh(s)?.[key];
        if(!pool?.length)throw Error('Geen nieuwe oefening gevonden.');
        next=DagKeuzes.pick(pool,x=>!used.has(JSON.stringify(x)));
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
        resize(s,b.count+1);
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
    if(a.type==='kloklezen')b.source.fields[fields('klok').indexOf(q('#numKlokken'))][0]=String(b.count);
    if(i<0)i=state.blocks.length;
    change(()=>state.blocks[i]=b,i,stay);
  }
  const pad=n=>String(n).padStart(2,'0');
  function difference(t){
    if(t.type==='uren')return (t.uur2-t.uur1)+' uur';
    if(t.type!=='stopwatch')return t.verschil+' min';
    const sec=(t.uurEind-t.uur)*3600+(t.minEind-t.minBegin)*60+t.secEind-t.secBegin;
    return Math.floor(sec/3600)+' u '+Math.floor(sec%3600/60)+' min '+sec%60+' sec';
  }
  function links(order){return order.map((_,i)=>(i+1)+' → '+(order.indexOf(i)+1)).join('     ')}
  function solution(a){
    switch(a.type){
      case 'kloklezen':return a.klokType==='digitaal'?a.tijden.map(t=>t.isStopwatch?t.uur+' u '+t.min+' min '+t.sec+' sec':m.HulpKlok.zin(t)):[];
      case 'tijdverschil':return a.oefeningen.map(difference);
      case 'verbinden':return [links(a.rijen[0].volgorde)];
      case 'verbinden24u':return [links(a.volgordeRechts)];
      case 'ordenen':return a.wekkers.map(w=>w.dagdeel.label);
      case 'rangschikken':return a.groepjes[0].map(t=>t.rang);
      case 'begrippen':return a.kaartjes?.filter(k=>k.juist).map(k=>k.tekst)||[];
      case 'schrijven':return a.tijden.map((t,i)=>(i+1)+'. '+(a.leerjaar==='2'?t.uur12+' uur '+t.minuut+' minuten = '+t.uur12+'u'+pad(t.minuut):t.uur24+'u'+pad(t.minuut)+' = '+m.KlokSchrijven.naar12uSpreektaal(t.uur24,t.minuut)));
      default:return [];
    }
  }
  function draw(a){
    const doc=papier(),y=10,margin=10,next=()=>y;
    a.oplossingen=answers;
    switch(a.type){
      case 'kloklezen':
        a.numClocks=a.tijden.length;
        if(a.klokType==='digitaal')m.tekenDigitaleWekkersPdf(doc,a.tijden,a,y,margin,210,10000,next);
        else if(!answers&&!m.HulpKlok.gebruikt(a))m.KlokLezen.tekenInPdf(doc,a,canvas,y,margin,next);
        else m.HulpKlok.pdf(doc,a,canvas,y,margin,next);
        break;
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
    const key=answers?solution(a):[];
    const box=document.createElement('div');box.append(doc.finish());
    box.insertAdjacentHTML('beforeend',key.length?'<div class="klokAntwoord">'+key.map(t=>'<span>'+esc(t)+'</span>').join('')+'</div>':'');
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

        if(a.type==='tijdsduur'){
          const cards=document.createElement('div');
          cards.className='daily-clock-cards daily-duration';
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
        }else if(a.type==='kloklezen' && a.klokType==='digitaal' && !sub.tijden.some(t=>t.isStopwatch)){
          const cards=document.createElement('div');cards.className='daily-clock-cards';
          for(const time of sub.tijden){
            const card=draw({...sub,tijden:[time]});
            const svg=card.querySelector('svg');
            svg.setAttribute('viewBox','8 8 62 60');
            svg.style.maxWidth='220px';svg.style.margin='auto';
            const answer=card.querySelector('.klokAntwoord');
            if(answer)answer.style.display='block';
            cards.append(card);
          }
          row.append(cards);
        }else if(a.type==='kloklezen' && a.klokType!=='digitaal'){
          const cards=document.createElement('div');cards.className='daily-clock-cards';
          for(const time of sub.tijden){
            const card=document.createElement('div');
            const face=document.createElement('canvas');
            const color=a.gekleurdeHulpklok, guide=!color&&a.voorOverHulpType&&a.voorOverHulpType!=='geen';
            const extra=color?0:guide?(a.toon24Uur?64:32):a.toon24Uur?16:0;
            const radius=a.toon24Uur?88:100;
            const h=color?196:214+extra;
            face.width=660;face.height=h*3;
            face.style.width='min(100%,'+(color?202:174)+'px)';
            const ctx=face.getContext('2d');ctx.scale(3,3);
            face.style.width='min(100%,220px)';
            window.dagCanvas(ctx,()=>{
            if(color)m.HulpKlok.tekenKlok(ctx,110,h/2,70,time,true);
            else m.KlokLezen.tekenEnkeleKlok(ctx,110,h/2,radius,time,a);
            });
            card.append(face);
            const add=(cls,text)=>{
              const el=document.createElement('div');el.className=cls;el.textContent=text;card.append(el);
            };
            const near=time.soort==='bijna'||time.soort==='netover';
            if(near||a.invulmethode==='analoog'||a.invulmethode==='beide'){
              const hint=a.toonHulpAnaloog&&!color&&!near;
              const prefix=near?(time.soort==='bijna'?'bijna ':'net over '):
                !hint?'':time.minuut===30?'half ':[15,45].includes(time.minuut)?'kwart ':'';
              add('daily-clock-start',('Het is '+prefix).trim());
              const phrase=m.HulpKlok.zin(time);
              const blank=hint&&time.minuut===0?'___ uur':prefix==='kwart '?'voor / over ___':'';
              add('daily-clock-line',answers?(prefix&&phrase.startsWith(prefix)?phrase.slice(prefix.length):phrase):blank);
            }
            if(!near&&a.invulmethode!=='analoog'){
              const wake=hour=>add('daily-clock-answer',answers?String(hour).padStart(2,'0')+':'+String(time.minuut).padStart(2,'0'):':');
              const hour=time.uur%12;
              if(a.tijdnotatie==='24uur'){
                add('daily-clock-period','ochtend / voormiddag');wake(hour);
                add('daily-clock-period','namiddag / avond');wake(hour+12);
              }else wake(hour||12);
            }
            cards.append(card);
          }
          row.append(cards);
        }else row.append(draw(sub));
      const cols=a.wekkers||a.kaartjes?4:a.type==='schrijven'?1:size;
      if(key)sub[key].forEach((_,j)=>{
        const id=off+j,del=document.createElement('button');
        del.className='quickDel';del.title='Verwijder oefening '+(id+1);del.textContent='×';del.setAttribute('aria-label',del.title);
        del.style.right='calc('+(100*(cols-1-j%cols)/cols)+'% - 6px)';
        if(a.kaartjes){del.style.top=(100*(14+22*Math.floor(j/4))/(14+22*Math.ceil(sub.kaartjes.length/4)))+'%'}else if(a.wekkers||a.type==='schrijven'){
          const rows=Math.ceil(sub[key].length/cols);
          del.style.top=100*(1+Math.floor(j/cols))/(rows+1)+'%';
        }
        if(a.type==='kloklezen'){
          const renew=del.cloneNode();renew.textContent='↻';renew.title='Vernieuw klok '+(id+1);
          renew.setAttribute('aria-label',renew.title);renew.style.transform='translateX(-26px)';renew.style.color='var(--teal)';renew.style.background='white';
          renew.onclick=e=>{e.stopPropagation();adjust(b,i,id,true)};row.append(renew);
        }
        del.onclick=e=>{e.stopPropagation();adjust(b,i,id)};row.append(del);
      });

        // Laat de knoppen bij hun klok als het vak van breedte wisselt.
        const groep=row.querySelector('.daily-clock-cards');
        if(groep){
          const buttons=row.querySelectorAll('.quickDel');
          buttons.forEach((button,j)=>{
            button.style.right='0';
            groep.children[a.type==='tijdsduur'?j:Math.floor(j/2)].append(button);
          });
        }
        host.append(row);
      if(volgensBlad(tall()&&(off&&host.childElementCount>1||page.querySelector('.block')!==part))){
        row.remove();if(!host.childElementCount)part.remove();
        page=makePage();start(off);host.append(row);
      }
      if(tall())row.style.zoom=Math.max(.1,1-(part.offsetTop+part.offsetHeight-1050)/row.offsetHeight);
    }
    return page;
  }
  async function example(){
    await init();
    return {...block(5,1,3),source:structuredClone(voorbeeld),task:'Schrijf de tijd op zoals op een digitale klok.'};
  }
  return {open,close,place,example};
})();
