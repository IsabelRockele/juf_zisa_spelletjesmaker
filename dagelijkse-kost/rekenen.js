// Dezelfde rekenmodules als in Bundel bewerkingen. Bewaar de gegenereerde
// opgaven in het blok, zodat de correctiesleutel en herstelacties stabiel zijn.
const engines={
  20:[OptellenTot20,AftrekkenTot20],
  100:[OptellenTot100,AftrekkenTot100],
  1000:[OptellenTot1000,AftrekkenTot1000],
  10000:[OptellenTot10000,AftrekkenTot10000]
};
function defaults(b){
  if(b.type===2)return {tables:[],position:'achteraan',max:10,forms:[]};
  const limit=[20,100,1000,10000,10000,10000][b.grade-1]||100;
  return {limit,operation:'mix',bridge:limit===10000?'zonder':'gemengd',types:[[],[]]};
}
function operators(settings){
  return settings.operation==='mix'?[0,1]:[Number(settings.operation)];
}
function typesFor(settings,op){
  const module=engines[Math.max(20,settings.limit)][op];
  return module.getTypes(settings.limit,settings.bridge).filter(t=>t!=='Gemengd');
}
function numberOptions(id,label,choices,current){
  return `<label>${label}<select id="${id}">${choices.map(([value,name])=>`<option value="${value}" ${String(current)===String(value)?'selected':''}>${name}</option>`).join('')}</select></label>`;
}
function chips(id,label,choices,selected){
  return `<fieldset id="${id}"><legend>${label}</legend>${choices.map(v=>`<label><input type="checkbox" value="${v}" ${selected.includes(v)?'checked':''}><span>${v}</span></label>`).join('')}</fieldset>`;
}
function configureMath(b){
  const s=structuredClone(b.math||defaults(b));
  const panel=$('math');
  const chosen=id=>Array.from($(id).querySelectorAll('input:checked'),el=>el.value);
  if(b.type===2){
    panel.innerHTML=chips('tables','Welke tafels?',Array.from({length:12},(_,i)=>i+1),s.tables)
      +chips('forms','Oefenvormen',Tafels.getTypes().filter(t=>t!=='Gemengd'),s.forms)
      +numberOptions('position','Plaats van de tafel bij ×',[['vooraan','Vooraan'],['achteraan','Achteraan'],['beide','Afwisselend']],s.position)
      +numberOptions('max','Vermenigvuldiger tot en met',[5,10,12,20].map(v=>[v,v]),s.max);
    return ()=>{
      s.tables=chosen('tables').map(Number);s.forms=chosen('forms');
      s.max=Number($('max').value);s.position=$('position').value;
      if(!s.tables.length||!s.forms.length)throw Error('Kies minstens één tafel en één oefenvorm.');
      return s;
    };
  }
  panel.innerHTML=numberOptions('operation','Bewerking',[['mix','Optellen en aftrekken'],[0,'Optellen'],[1,'Aftrekken']],s.operation)
    +numberOptions('limit','Rekenen tot',[5,6,7,8,9,10,20,100,1000,10000].map(v=>[v,v.toLocaleString('nl-BE')]),s.limit)
    +'<div id="bridges"></div><div id="types"></div>';
  function showTypes(){
    $('types').innerHTML=operators(s).map(op=>{
      const choices=typesFor(s,op);
      const picked=s.types[op].filter(v=>choices.includes(v));
      const special=op===1&&s.limit===100&&s.bridge==='zonder';
      const standard=choices.filter(v=>v!=='Maak eerst 10'&&!(special&&['T-E','T-TE'].includes(v)));
      return chips('types'+op,op?'Aftrekken':'Optellen',choices,picked)
        +(special?'<small>Voor sommen zoals 30 − 4 of 50 − 23 kun je T-E of T-TE apart aanvinken.</small>':'');
    }).join('');
    for(const field of $('types').querySelectorAll('fieldset')){
      const button=document.createElement('button');
      button.type='button';button.className='allTypes';
      const sync=()=>button.textContent=field.querySelector('input:checked')?'Keuze wissen':'Alles kiezen';
      button.onclick=()=>{
        const on=!field.querySelector('input:checked');
        field.querySelectorAll('input').forEach(el=>el.checked=on);sync();
      };
      field.onchange=sync;field.append(button);sync();
    }
  }
  function showBridges(){
    const choices=[['zonder','Zonder brug']];
    if([20,100].includes(s.limit))choices.push(['met','Met brug'],['gemengd','Met en zonder brug']);
    if(s.limit===1000)choices.push(['naar-tiental','Naar het tiental'],['naar-honderdtal','Naar het honderdtal'],['beide','Beide bruggen'],['gemengd','Gemengd']);
    if(!choices.some(([v])=>v===s.bridge))s.bridge='zonder';
    $('bridges').innerHTML=numberOptions('bridge','Brug',choices,s.bridge);
    $('bridge').onchange=()=>{s.bridge=$('bridge').value;s.types=[[],[]];showTypes()};
    showTypes();
  }
  $('limit').onchange=()=>{s.limit=Number($('limit').value);s.types=[[],[]];showBridges()};
  $('operation').onchange=()=>{
    for(const op of operators(s))s.types[op]=chosen('types'+op);
    s.operation=$('operation').value;showTypes();
  };
  showBridges();
  return ()=>{
    for(const op of operators(s)){
      s.types[op]=chosen('types'+op);
      if(!s.types[op].length)throw Error('Kies minstens één somtype voor elke bewerking.');
    }
    const gekozen={...s};
    s.types=[[],[]];
    return gekozen;
  };
}
function generateMath(b){
  const s=b.math;
  const pools=b.type===2?s.forms.map(form=>Tafels.genereer({
    tafels:s.tables,tafelPositie:s.position,tafelMax:s.max,
    oefeningstypes:[form],aantalOefeningen:b.count
  })):operators(s).map(op=>engines[Math.max(s.limit,20)][op].genereer({
    niveau:s.limit,brug:s.bridge,oefeningstypes:s.types[op],aantalOefeningen:b.count
  }));
  const items=[];
  while(items.length<b.count&&pools.some(pool=>pool.length)){
    for(const pool of pools)if(pool.length&&items.length<b.count)items.push(pool.shift());
  }
  if(items.length!==b.count)throw Error('Met deze keuzes vond ik '+items.length+' verschillende oefeningen. Kies een kleiner aantal of meer types.');
  b.items=items;
}
function mathText(o,line){
  if(o.vraag)return o.vraag.replaceAll('-', '−')+' '+line(o.antwoord);
  switch(o.type){
    case 'ontbrekende-factor':return (o.a??line(o.antwoord))+' × '+(o.b??line(o.antwoord))+' = '+o.product;
    case 'redeneren':return o.deeltal+' : '+o.deler+' = '+line(o.quotient)+', want '+line(o.quotient)+' × '+o.deler+' = '+o.deeltal;
    case 'koppel':return o.factor1+' × '+o.factor2+' = '+line(o.product)+', dus '+line(o.product)+' : '+o.factor2+' = '+line(o.factor1);
    default:return o.a+(o.type==='gedeeld'?' : ':' × ')+o.b+' = '+line(o.antwoord);
  }
}
function mathColumns(b){
  if(!b.math)return topics[b.type][3];
  if(b.math.forms?.some(v=>['Koppel','Redeneren'].includes(v)))return 1;
  return b.math.limit>=1000||b.items.some(o=>o.vraag?.length>10)?2:3;
}
