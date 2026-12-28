const Meten=(()=>{
  const topics={temp:'Temperatuur',length:'Lengte',volume:'Inhoud',mass:'Gewicht'};
  const temperature={
    read:'Thermometers aflezen',color:'Thermometers inkleuren',difference:'Temperatuurverschil',
    extreme:'Warmst en koudst',order:'Van koud naar warm',change:'Stijgen en dalen',day:'Een dag op de speelplaats'
  };
  const measure={measure:'Lijnstukken meten',convert:'Maten omzetten',compare:'Maten vergelijken',unit:'Kies de passende eenheid'};
  const instructions={
    read:'Lees de temperatuur af. Vul in.',color:'Kleur de thermometer tot de gevraagde temperatuur.',
    difference:'Lees beide thermometers af. Bereken het temperatuurverschil.',
    extreme:'Waar is het het warmst? Waar is het het koudst?',
    order:'Zet de temperaturen van koud naar warm.',
    change:'Lees de begintemperatuur af. Hoe warm wordt het?',
    day:'Lees de thermometers van de speelplaats af. Beantwoord de vragen.',
    measure:'Meet de lijnstukken met je lat. Noteer de lengte.',
    compare:'Vergelijk de maten. Vul <, > of = in.',convert:'Zet om naar de gevraagde eenheid.',
    unit:'Welke maateenheid past het best? Vul in.'
  };
  const units={length:[['m','cm',100],['dm','cm',10],['m','dm',10],['cm','mm',10],['km','m',1000]],
    volume:[['l','cl',100],['l','dl',10],['l','ml',1000],['cl','ml',10]],mass:[['kg','g',1000],['ton','kg',1000]]};
  const examples={
    length:[['Een potlood is 16','cm'],['De deur is 2','m'],['De speelplaats is 30','m'],['Een gum is 4','cm'],['Een lat is 30','cm'],['De klas is 7','m'],['Een schrift is 21','cm'],['Een bus is 12','m']],
    volume:[['Een drinkbus bevat 50','cl'],['Een emmer bevat 10','l'],['Een blikje bevat 33','cl'],['In een bad past 120','l'],['Een klein glas bevat 20','cl'],['In een grote gieter past 8','l']],
    mass:[['Een appel weegt 150','g'],['Een fiets weegt 12','kg'],['Een pak boter weegt 250','g'],['Een kat weegt 4','kg'],['Een paperclip weegt 1','g'],['Een kind weegt 25','kg']]
  };
  const towns=['Gent','Brugge','Antwerpen','Leuven','Hasselt','Oostende','Namen','Aarlen','Kortrijk','Brussel'];
  const times=['8 uur','12 uur','16 uur','20 uur'];
  const pick=a=>a[Math.floor(Math.random()*a.length)];
  const n=(lo,hi)=>lo+Math.floor(Math.random()*(hi-lo+1));
  const take=(list,count)=>Array.from({length:count},()=>list.splice(n(0,list.length-1),1)[0]);
  const fmt=v=>String(v).replace('-','−').replace('.',',');
  const degree=v=>fmt(v)+' °C';
  function limits(c){
    return c.sign==='plus'?[0,c.scale]:c.sign==='minus'?[-c.scale,0]:[-Math.floor(c.scale/20)*10,Math.ceil(c.scale/20)*10];
  }
  function temperatures(c){
    const [min,max]=limits(c),pool=[];
    for(let t=min;t<=max;t+=c.step)if(c.sign==='mix'||t!==0)pool.push(t);
    const count=({difference:2,extreme:4,order:4,day:4,change:2})[c.mode]||1;
    let values;
    if(c.sign==='mix'&&count>1){
      const neg=pick(pool.filter(v=>v<0)),pos=pick(pool.filter(v=>v>0));
      values=take([neg,pos,...take(pool.filter(v=>v!==neg&&v!==pos),count-2)],count);
    }else values=take(pool,count);
    if(c.mode==='day'){
      const sorted=values.sort((a,b)=>a-b);
      values=pick([[0,2,3,1],[1,3,2,0],[0,3,2,1]]).map(i=>sorted[i]);
    }
    return {values,labels:c.mode==='day'?times:['extreme','order'].includes(c.mode)?take([...towns],4):[]};
  }
  function make(c){
    if(c.topic==='temp')return temperatures(c);
    if(c.mode==='unit')return {pair:pick(examples[c.topic])};
    if(c.mode==='measure')return {length:c.precision==='mm'?n(21,135):10*n(2,13)};
    const [big,small,factor]=units[c.topic][c.pair];
    const x=n(1,c.limit),reverse=c.direction==='up'||c.direction==='both'&&n(0,1)===1;
    const y=c.mode==='convert'?x*factor:Math.max(1,x*factor+pick([0,-1,1,-1,1])*n(1,factor-1));
    return {left:reverse?y:x,right:reverse?x:y,from:reverse?small:big,to:reverse?big:small,
      comparison:x*factor===y?'=':(x*factor<y)!==!!reverse?'&lt;':'&gt;'};
  }
  function append(c,items){
    let data;
    for(let i=0;i<60;i++){
      data=make(c);
      if(!items.some(x=>JSON.stringify(x)===JSON.stringify(data)))break;
    }
    if(c.topic==='temp'&&c.sign==='mix'&&['read','color'].includes(c.mode)&&!items.length&&data.values[0]===0)data.values[0]=c.step;
    if(c.topic==='temp'&&c.sign==='mix'&&['read','color'].includes(c.mode)&&items.length===1&&items[0].values[0]*data.values[0]>=0){
      data.values[0]=items[0].values[0]<0?c.step:-c.step;
    }
    items.push(data);
  }
  // De vloeistof en de streepjes gebruiken dezelfde schaal, ook onder nul.
  function thermometer(c,value,empty=false){
    const [min,max]=limits(c),y=t=>36+(max-t)*216/(max-min);
    const level=empty&&!answers?266:y(value);
    let ticks='';
    for(let t=min;t<=max;t++){
      if(c.step===5&&t%5!==0)continue;
      const major=t%5===0,zero=t===0;
      ticks+='<path d="M56 '+y(t)+'h'+(major?19:8)+'" stroke="'+(zero?'#007584':'#395c73')+'" stroke-width="'+(zero?2.3:major?1.65:1)+'"/>';
      if(major)ticks+='<text x="81" y="'+(y(t)+5)+'" font-size="15" font-weight="'+(zero?900:700)+'" fill="'+(zero?'#006a74':'#183953')+'">'+fmt(t)+'</text>';
    }
    return `<svg class="meetThermo" viewBox="0 0 124 308" role="img" aria-label="Thermometer in graden Celsius">
      <rect x="7" y="3" width="110" height="302" rx="26" fill="#e1f4f6" stroke="#468a9a" stroke-width="2"/>
      <rect x="12" y="8" width="100" height="292" rx="22" fill="#f3fbfc" stroke="white" stroke-width="2"/>
      <text x="91" y="24" font-size="17" font-weight="900" text-anchor="middle" fill="#135574">°C</text>
      <path d="M31 262V31a10 10 0 0 1 20 0v231a19 19 0 1 1-20 0Z" fill="white" stroke="#204860" stroke-width="2"/>
      <rect class="kwik" x="33" y="${level}" width="16" height="${277-level}" fill="#db3444"/>
      <circle cx="41" cy="278" r="16.5" fill="#db3444"/>
      <path d="M36 34V260" stroke="white" stroke-width="2.5" opacity=".42"/>
      <ellipse cx="35" cy="272" rx="4" ry="3" fill="white" opacity=".65"/>
      ${ticks}
    </svg>`;
  }
  const blank=(v,width=54)=>'<b class="meetInvul" style="min-width:'+width+'px">'+(answers?fmt(v):'')+'</b>';
  const reading=v=>blank(v)+' °C';
  function tempCard(c,item){
    const {values:v,labels}=item;
    const high=Math.max(...v),low=Math.min(...v);
    const gauges=(c.mode==='change'?v.slice(0,1):v).map((value,j)=>
      '<div class="meetMeter">'+(labels[j]?'<strong>'+labels[j]+'</strong>':'')+thermometer(c,value,c.mode==='color')+
      '<div>'+(c.mode==='color'?degree(value):reading(value))+'</div></div>').join('');
    let questions='';
    if(c.mode==='difference')questions='Het verschil is '+reading(high-low)+'.';
    if(c.mode==='extreme')questions='Het warmst in '+blank(labels[v.indexOf(high)],105)+'. Het koudst in '+blank(labels[v.indexOf(low)],105)+'.';
    if(c.mode==='order')questions=[...v].sort((a,b)=>a-b).map(reading).join(' &lt; ');
    if(c.mode==='change')questions='De temperatuur '+(v[1]>v[0]?'stijgt':'daalt')+' met '+degree(high-low)+'.<br>Nu is het '+reading(v[1])+'.';
    if(c.mode==='day')questions='Het was het warmst om '+blank(times[v.indexOf(high)],85)+'. Het koudst om '+blank(times[v.indexOf(low)],85)+'.<br>Van 8 tot 12 uur steeg de temperatuur met '+reading(v[1]-v[0])+'.<br>Het verschil tussen de hoogste en de laagste temperatuur is '+reading(high-low)+'.';
    return '<div class="meetMeters">'+gauges+'</div>'+(questions?'<div class="meetVraag">'+questions+'</div>':'');
  }
  function card(c,item){
    if(c.topic==='temp')return tempCard(c,item);
    if(c.mode==='measure')return '<div class="meetStreep" style="width:'+item.length+'mm"></div>'+blank(c.precision==='mm'?item.length:item.length/10)+' '+c.precision;
    if(c.mode==='unit')return item.pair[0]+' '+blank(item.pair[1])+'.';
    const a=item.left+' '+item.from,b=item.right+' '+item.to;
    return a+(c.mode==='convert'?' = '+blank(item.right,75)+' '+item.to:' '+blank(item.comparison,40)+' '+b);
  }


  function open(b,i,refresh){
    const old=b.source?.cfg||{},form=$('settings');
    if(refresh){
      const items=[];
      for(let j=0;j<b.count;j++)append(old,items);
      return change(()=>state.blocks[i]={...b,source:{cfg:old,items}},i);
    }
    $('library').hidden=true;document.querySelector('.intro').hidden=true;form.hidden=false;
    form.innerHTML=`<button id="back" type="button">${icon('back')} Alle onderdelen</button>
      <h2>Meten</h2><div id="werkKeuze"></div><div id="werkDetail"></div>
      <label>Aantal oefeningen<input id="meetAantal" type="number" min="1" max="24" required></label>
      <label>Opdrachtzin<input id="task" maxlength="118" required></label>
      <label><input id="break" type="checkbox" style="display:inline;width:auto"> Begin op een nieuwe pagina</label>
      <div class="apply"><small id="error" role="alert"></small><button class="primary">${icon(i<0?'plus':'check')}${i<0?'Voeg toe aan werkblad':'Wijzigingen toepassen'}</button></div>`;
    $('back').onclick=library;$('break').checked=!!b.newPage;
    const details=$('werkDetail'),amount=$('meetAantal');
    function choice(parent,key,label,options,def){
      const wrap=document.createElement('label'),select=document.createElement('select');
      wrap.textContent=label;select.name=key;
      for(const [v,name] of Object.entries(options))select.add(new Option(name,v));
      const value=old[key]??def;
      if(Object.hasOwn(options,value))select.value=value;
      wrap.append(select);parent.append(wrap);return select;
    }
    const topic=choice($('werkKeuze'),'topic','Onderdeel',topics);
    topic.onchange=()=>{
      $('werkKeuze').querySelector('[name=mode]')?.parentElement.remove();
      const t=topic.value,temp=t==='temp';
      const options=temp?temperature:{...measure};
      if(!temp&&t!=='length')delete options.measure;
      const mode=choice($('werkKeuze'),'mode','Oefenvorm',options);
      mode.onchange=()=>{
        details.replaceChildren();
        const k=mode.value,same=t===old.topic&&k===old.mode;
        $('task').value=same?b.task:instructions[k];
        amount.value=same?b.count:({read:4,color:4,difference:2,extreme:1,order:1,day:1,change:2,measure:4})[k]||6;
        if(temp){
          const sign=choice(details,'sign','Temperaturen',{plus:'Alleen boven nul',mix:'Boven en onder nul',minus:'Alleen onder nul'});
          const scale=choice(details,'scale','Schaal op de thermometer',{20:'',30:'',40:''},30);
          const step=choice(details,'step','Eén streepje is',{1:'1 °C',5:'5 °C'});
          const hint=document.createElement('div');hint.className='meetVoorbeeld';details.append(hint);
          const preview=()=>{
            for(const opt of scale.options){
              const [min,max]=limits({sign:sign.value,scale:+opt.value});
              opt.textContent=degree(min)+' tot '+degree(max);
            }
            const c={sign:sign.value,scale:+scale.value,step:+step.value};
            const value=(c.sign==='plus'?1:-1)*(c.step===5?5:7);
            hint.innerHTML=thermometer(c,value)+'<div><strong>Voorbeeld</strong><br>'+degree(value)+'<br><small>Elk streepje telt voor '+degree(c.step)+'.</small></div>';
          };
          sign.onchange=scale.onchange=step.onchange=preview;preview();
        }else if(k==='measure'){
          choice(details,'precision','Meet in',{cm:'Centimeter',mm:'Millimeter'});
          details.insertAdjacentHTML('beforeend','<small>Druk af op ware grootte en controleer de lijn van 5 cm onderaan.</small>');
        }else if(k==='unit'){
          const [big,small]=units[t][0];
          if(!same)$('task').value='Vul aan met '+big+' of '+small+'.';
        }else{
          choice(details,'pair','Maateenheden',units[t].map(([a,b])=>a+' en '+b));
          choice(details,'direction','Volgorde',{down:'Grote naar kleine maat',up:'Kleine naar grote maat',both:'Gemengd'},'both');
          choice(details,'limit','Grootste aantal grote eenheden',{5:5,10:10,20:20,100:100},10);
        }
      };
      mode.onchange();
    };
    topic.onchange();form.parentElement.scrollTop=0;
    form.onsubmit=e=>{
      e.preventDefault();
      const cfg=Object.fromEntries([...new FormData(form)].map(([key,v])=>[key,/^\d+$/.test(v)?Number(v):v]));
      const count=Number(amount.value);
      const items=i>=0&&JSON.stringify(cfg)===JSON.stringify(old)?b.source.items.slice(0,count):[];
      while(items.length<count)append(cfg,items);
      bewaarFormulier({...b,source:{cfg,items},task:$('task').value.trim()||instructions[cfg.mode],newPage:$('break').checked,count},i);
      i=-1;
    };
  }
  function place(b,i,page){
    const {cfg:c,items}=b.source;
    const cols=({read:4,color:4,difference:2,change:2,convert:2,compare:2})[c.mode]||1;

        let capacity;
        if(c.mode==='unit')capacity=examples[c.topic].length;
        if(c.mode==='measure')capacity=c.precision==='mm'?115:12;
        if(c.mode==='convert')capacity=c.limit*(c.direction==='both'?2:1);
        if(c.topic==='temp'&&['read','color'].includes(c.mode)){
          const [lo,hi]=limits(c);
          capacity=0;
          for(let t=lo;t<=hi;t+=c.step)if(c.sign==='mix'||t!==0)capacity++;
        }
        if(capacity&&new Set(items.map(item=>JSON.stringify(item))).size>=capacity)DagVoorraad.exhausted(b);
        function update(j,renew){
      const next=items.slice();
      if(j==null)append(c,next);
      else if(renew){append(c,next);next[j]=next.pop()}
      else next.splice(j,1);
      change(()=>{
        if(!next.length)state.blocks.splice(i,1);
        else state.blocks[i]={...b,count:next.length,source:{cfg:c,items:next}};
      },i);
    }
    function button(label,html,fn){
      const btn=document.createElement('button');btn.type='button';btn.title=label;btn.setAttribute('aria-label',label);
      btn.innerHTML=html;btn.onclick=e=>{e.stopPropagation();fn()};return btn;
    }
    function start(off){
      const block=makeBlock(b,i),host=block.querySelector('.native'),h=block.querySelector('h3');
      if(off)h.lastElementChild.textContent+=' (vervolg)';
      const add=button('Oefening toevoegen','+ Oefening',()=>update());add.className='extraOef';add.disabled=items.length>=24;
      h.append(add);host.style.pointerEvents='auto';page.append(block);
      return {block,host};
    }
    if(b.newPage&&page.querySelector('.block'))page=makePage();
    let part=start(0);
    for(let j=0;j<items.length;j+=cols){
      const row=document.createElement('div');row.className='meetRij meet-'+c.mode;
      row.style.gridTemplateColumns='repeat('+cols+',minmax(0,1fr))';
      items.slice(j,j+cols).forEach((item,k)=>{
        const cell=document.createElement('div');cell.className='meetCel';cell.innerHTML=card(c,item);
        const tools=document.createElement('div');tools.className='meetActies';
        tools.append(button('Vernieuw oefening '+(j+k+1),'↻',()=>update(j+k,true)),button('Verwijder oefening '+(j+k+1),'×',()=>update(j+k)));
        cell.append(tools);row.append(cell);
      });
      part.host.append(row);
      if(volgensBlad(part.block.offsetTop+part.block.offsetHeight>1058&&(part.host.childElementCount>1||page.querySelector('.block')!==part.block))){
        row.remove();if(!part.host.children.length)part.block.remove();
        page=makePage();part=start(j);part.host.append(row);
      }
      if(c.mode==='measure')Meetkunde.lijn(page);
    }
    return page;
  }
  function tile(){
    return '<div class="tempTegel">'+thermometer({sign:'plus',scale:20,step:5},15)+'<svg viewBox="0 0 42 100" aria-hidden="true"><rect x="7" y="6" width="31" height="88" rx="4" fill="#ffda87" stroke="#ad712b" stroke-width="2"/>'+Array.from({length:15},(_,j)=>'<path d="M7 '+(11+j*5.5)+'h'+(j%2?8:17)+'" stroke="#654321" stroke-width="2"/>').join('')+'</svg></div>';
  }
  return {open,place,icon:tile};
})();
