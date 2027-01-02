'use strict';

(()=>{
const mix=!document.getElementById('grades') && !!document.getElementById('settings');
const trial=document.body.hasAttribute('data-ontdek');
const root=mix?document.createElement('div').attachShadow({mode:'open'}):document;
if(mix)root.innerHTML=`<link rel="stylesheet" href="/rekenmix/meten-stijl.css?v=meten1">
<style>:host{display:block;min-width:0}#choices{padding:0;overflow:visible}#grades button{font-size:13px;padding:8px 1px}#grades span{font-size:11px}</style>
<div id="choices"><h2>Kies je graad</h2><div id="grades"></div><nav id="topics"></nav><div id="modes"></div></div>
<dialog><form method="dialog"><div id="contents"></div><footer><button value="close">Sluiten</button><button value="ok">Toepassen</button></footer></form></dialog>`;
const $=id=>root.getElementById(id), M=Meten, blocks=[], dialog=root.querySelector('dialog:has(#contents)');
const labels={length:'Lengte',mass:'Massa',volume:'Inhoud',temp:'Temperatuur'};
const esc=s=>String(s).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;');
let grade=1,topic='length',mode='measure',cfg,amount=4,sample=false,key=false,title='Meten',identity=true,repeat=false,action,timeout;
function toast(t){clearTimeout(timeout);document.querySelector('body > [role=status]').textContent=t;timeout=setTimeout(()=>document.querySelector('body > [role=status]').textContent='',2400)}
function modal(name,body,ok,label='Toepassen'){
 $('contents').innerHTML='<h3>'+esc(name)+'</h3>'+body;
 const btn=dialog.querySelector('[value=ok]');btn.hidden=!ok;btn.textContent=label;dialog.returnValue='';action=ok;dialog.showModal()
}
dialog.onclose=()=>{if(dialog.returnValue==='ok')action?.()};
function choices(parent,obj,selected,fn){
 $(parent).replaceChildren();
 for(const [k,v] of Object.entries(obj)){const b=document.createElement('button');b.innerHTML=v;b.setAttribute('aria-pressed',String(k===String(selected)));b.onclick=()=>fn(k);$(parent).append(b)}
}
const tasks={draw:['Zelf een lijnstuk tekenen','Teken met je meetlat een lijnstuk van de gevraagde lengte.'],
 estimate:['Schatten en meten','Schat eerst. Meet daarna. Schrijf telkens de maateenheid erbij. Vergelijk met je schatting.'],
 split:['Met twee maten schrijven','Splits de maat. Vul beide getallen in.'],
 decimal:['Omzetten met een komma','Zet om. Schrijf het antwoord als kommagetal.'],
 pack:['Bruto, netto en tarra','Bereken de ontbrekende massa in gram.'],
 wording:['Boven of onder nul','Lees de thermometer af. Schrijf hoeveel graden het boven of onder nul is.']};
const groups={length:['de breedte van je boek','de lengte van je potlood','de lengte van je gom','de breedte van je bank','de lengte van je schoen','de lengte van je schrift'],mass:['je boekentas','je brooddoos','je pennenzak','je leesboek'],volume:['je drinkbus','een beker','een kan','een glas']};
M.units.length.push(['km','hm',10],['hm','dam',10],['dam','m',10],['hm','m',100],['km','dam',100],['dm','mm',100],['m','mm',1000]);
M.units.mass.push(['kg','hg',10],['kg','dag',100],['hg','dag',10],['hg','g',100],['dag','g',10]);
M.units.volume.push(['dl','cl',10],['dl','ml',100]);
const basicPairs=Object.fromEntries(Object.entries(M.units).map(([k,v])=>[k,v.length]));
M.units.mass.push(['g','dg',10],['g','cg',100],['g','mg',1000],['dg','cg',10],['dg','mg',100],['cg','mg',10]);
M.units.volume.push(['kl','hl',10],['hl','dal',10],['dal','l',10],['kl','l',1000],['hl','l',100],['kl','dal',100]);
const junior=eersteGraad(picture);
const juniorMode=c=>junior.sets[c.mode];
function modes(){
 return [...new Set([...existing(),...((grade===1||grade===0)?junior.ids[topic]||[]:[]),...((grade===2||grade===0)?junior.second[topic]||[]:[]),...((grade===3||grade===0)?junior.third[topic]||[]:[])])];
}
function existing(){
 if(['area','time','solid'].includes(topic))return [];
 const first=grade===1,high=grade===3||grade===0;
 if(topic==='temp')return Object.keys(M.temperature).filter(k=>!first||['read','color','extreme','order'].includes(k)).concat('wording');
 return [...(topic==='length'?['measure','draw']:[]),'estimate','unit',...(!first?['convert','compare','split']:[]),...(high?['decimal']:[]),...(high&&topic==='mass'?['pack']:[])];
}
const label=k=>junior.sets[k]?.name||(k==='estimate'&&topic==='mass'?'Schatten en wegen':tasks[k]?.[0]||M.temperature[k]||M.measure[k]);
function choose(saved){
 choices('grades',{1:'1ste graad<span>Leerjaar 1 en 2</span>',2:'2de graad<span>Leerjaar 3 en 4</span>',3:'3de graad<span>Leerjaar 5 en 6</span>',all:'Alle graden<span>Leerjaar 1 tot 6</span>'},grade||'all',v=>{grade=+v||0;choose()});
 const menu={...labels,...(grade===3||grade===0?{solid:'Volume en ruimtefiguren'}:{}),area:grade===1?'Oppervlakte en blokken':'Omtrek en oppervlakte',...(grade===3||grade===0?{time:'Snelheid, afstand en reistijd'}:{})};
 if(!menu[topic])topic='length';
 choices('topics',menu,topic,v=>{topic=v;mode=modes()[0];choose()});
 const list=modes();if(!list.includes(mode))mode=list[0];
 $('modes').replaceChildren();
 for(const k of list){
  const btn=document.createElement('button'),active=k===mode;btn.textContent=(active?'✓  ':'＋  ')+label(k);btn.setAttribute('aria-expanded',active);btn.onclick=()=>{mode=k;choose();const a=$('details').previousElementSibling;a.scrollIntoView({block:'nearest'});if($('details').getBoundingClientRect().bottom>$('choices').getBoundingClientRect().bottom)$('choices').scrollTop+=a.getBoundingClientRect().top-$('choices').getBoundingClientRect().top-6};$('modes').append(btn);
  if(active){btn.className='active';const box=document.createElement('div');box.id='details';$('modes').append(box)}
 }
 cfg={grade,topic,mode,precision:'cm',step:grade===1?5:1,scale:grade===1?20:30,sign:mode==='wording'?'mix':'plus',pair:0,limit:10,direction:'both'};
 amount=mode==='scaleChoice'?4:juniorMode(cfg)?2:({difference:2,extreme:1,order:1,day:1,change:2,estimate:2,pack:2,draw:2,wording:2})[mode]||4;
 if(saved){Object.assign(cfg,saved.cfg);amount=saved.items.length;sample=!!saved.sample}
 const box=$('details');box.innerHTML='<div id="example"><p id="description"></p><div id="mini"></div><button id="enlarge">Vergroot voorbeeld</button></div>';
 function select(k,t,options){
  const l=document.createElement('label');l.textContent=t;const s=document.createElement('select');s.id=k;
  for(const [v,name] of Object.entries(options))s.add(new Option(name,v));
  s.value=cfg[k];if(s.selectedIndex<0)s.selectedIndex=0;
  const sync=()=>{cfg[k]=typeof cfg[k]==='number'?+s.value:s.value};sync();s.onchange=()=>{sync();preview()};l.append(s);box.append(l)
 }
 if(mode.startsWith('metric_'))select('heads','Koppen van de maattabel',{some:'Enkele zelf invullen',all:'Alle koppen gegeven',none:'Alle zelf invullen'});
 if(mode==='speedTable')select('speed','Snelheid',{km:'Kilometer per uur',ms:'Meter per seconde'});
 if(mode==='dial')select('capacity','Weegschaal',{200:'Tot 200 g',400:'Tot 400 g',1000:'Tot 1 kg'});
 if(['readJug','fillJug'].includes(mode))select('jug','Bovenste maatstreep',{'500 ml':'500 ml','250 ml':'250 ml','1000 ml':'1000 ml','50 cl':'50 cl','100 cl':'100 cl'});
 if(['dial','fillJug','readJug'].includes(mode)){
  cfg.mark=saved?.cfg.mark??(mode!=='dial');
  const hint=document.createElement('label');
  hint.innerHTML='<input type="checkbox" checked> Ook de waarde tussen twee streepjes vragen';
  hint.firstChild.checked=cfg.mark;
  hint.firstChild.onchange=e=>{cfg.mark=e.target.checked;preview()};box.append(hint)
 }
 if(mode==='unit'&&topic==='mass'&&grade===1)select('kind','Maateenheden',{mixed:'kg, l en m',grams:'kg en g'});
 if(topic==='temp'&&!juniorMode(cfg)){
  select('sign','Temperaturen',{plus:'Boven nul',minus:'Onder nul',mix:'Boven en onder nul'});
  select('scale','Schaal van de thermometer',{20:20,30:30,40:40});select('step','Eén streepje is',{1:'1 °C',5:'5 °C'})
 }else if(['measure','draw'].includes(mode)&&grade!==1)select('precision','Meeteenheid',{cm:'Centimeter',mm:'Millimeter'});
 else if(['convert','compare','split','decimal'].includes(mode)){
  select('pair','Maateenheden',Object.fromEntries(M.units[topic].map(([a,b],i)=>[i,a+' en '+b]).filter(([i])=>grade!==2||(i<basicPairs[topic]&&(topic!=='mass'||i!==1)))));
  if(['convert','compare'].includes(mode))select('direction','Volgorde',{down:'Grote maat eerst',up:'Kleine maat eerst',both:'Gemengd'});
  select('limit','Grootste aantal hele eenheden',{5:5,10:10,20:20,100:100})
 }
 box.insertAdjacentHTML('beforeend','<label>Aantal oefeningen<input id="amount" type="number" min="1" max="24" value="'+amount+'"></label><label><input id="sample" type="checkbox" '+(sample?'checked':'')+'> Eerste oefening als ingevuld voorbeeld</label>');
 $('amount').required=true;
 $('amount').oninput=e=>{amount=+e.target.value};$('sample').onchange=e=>{sample=e.target.checked;validate()};
 if(mode==='estimate')$('amount').max=groups[topic].length;
 if(juniorMode(cfg))$('amount').max=juniorMode(cfg).pool.length;
 validate();
 preview()
}
function validate(){
 $('amount').min=sample?2:1;
 if(sample&&amount===1){amount=2;$('amount').value=2}
}
function task(c){
 if(juniorMode(c)){
  if(c.mode.startsWith('metric_'))return (c.heads==='all'?'':'Vul de ontbrekende maateenheden in. ')+juniorMode(c).task;
  const unit=c.mode==='dial'?'gram':c.jug?.split(' ')[1];
  if(c.mode==='dial'&&c.mark)return juniorMode(c).task+' Kijk daarna naar de vergrote schaal. Hoeveel gram is het verschil tussen de twee pijlen?';
  return (c.mark?'Hoeveel '+unit+' zit er tussen de pijltjes? ':'')+juniorMode(c).task;
 }
 if(c.mode==='estimate'&&c.topic==='mass')return 'Schat eerst. Weeg daarna. Schrijf telkens de maateenheid erbij. Vergelijk met je schatting.';
 if(c.mode==='unit'&&c.grade===1&&c.topic==='mass'&&c.kind!=='grams')return 'Welke maat past? Kies uit kg, l en m.';
 if(c.mode==='unit')return 'Vul aan met '+M.units[c.topic][0].slice(0,2).join(' of ')+'.';
 return tasks[c.mode]?.[1]||M.instructions[c.mode]
}
const rand=n=>Math.floor(Math.random()*n);
function item(c,prev){
 if(juniorMode(c))return junior.make(c,prev);
 const a=groups[c.topic];
 if(c.mode==='estimate')return {name:a.find(n=>!prev.some(x=>x.name===n))||a[rand(a.length)]};
 if(c.mode==='pack'){const net=100+rand(16)*50,tare=10+rand(10)*5;return {values:[net+tare,net,tare],missing:prev.length%3}}
 if(['split','decimal'].includes(c.mode)){
  const [big,small,f]=M.units[c.topic][c.pair],x=rand(c.limit)+1,y=1+rand(f-1);return {big,small,x,y,total:x*f+y,f}
 }
 if(c.mode==='unit'&&c.grade===1&&c.topic==='mass'&&c.kind!=='grams'){
  const pairs=[['Een volle boekentas weegt 3','kg'],['In de emmer past 8','l'],['Een fiets weegt 12','kg'],['De tuinslang is 5','m']];
  return {pair:pairs.filter(p=>!prev.some(x=>x.pair[0]===p[0])).sort(()=>Math.random()-.5)[0]||pairs[rand(4)]}
 }
 const list=prev.slice();M.append({...c,mode:c.mode==='wording'?'read':c.mode==='draw'?'measure':c.mode},list);return list.at(-1)
}
function generate(c,n){
 const items=[];
 if(c.mode==='scaleChoice'&&n>=2){
  const pool=juniorMode(c).pool;
  for(const column of [0,1]){
   const choices=pool.filter(x=>x[2]===column);
   items.push({value:choices[rand(choices.length)]});
  }
 }
 while(items.length<n)items.push(item(c,items));
 if(c.mode==='scaleChoice')for(let i=n-1;i>0;i--){const j=rand(i+1);[items[i],items[j]]=[items[j],items[i]]}
 return items}
function picture(id,size){
 if(id==null)return '';
 const [file,n,i]=id>=45?['kids',4,id-45]:id>=29?['meetset',4,id-29]:id<16?['units',4,id]:id<25?['more',3,id-16]:['weeg',2,id-25];
 const x=i%n,y=Math.floor(i/n);
 const dx=id===12?3:id===13?2:0;
 const dy=file==='weeg'?2:0;
 return '<span class="objectPic" style="width:'+size+'px;height:'+size+'px"><img crossorigin="anonymous" alt="" src="https://zisa-meten.pages.dev/'+file+'.png" style="width:'+n*100+'%;left:'+(-100*x+dx)+'%;top:'+(-100*y+dy)+'%"></span>';
}
function content(c,it,sol){
 const previous=answers;try{answers=sol;
 if(juniorMode(c))return '<div class="junior">'+juniorMode(c).draw(it.value,sol,c)+'</div>';
 const blank=(v,w=78)=>'<b class="meetInvul" style="min-width:'+w+'px">'+(sol?v:'')+'</b>';
 if(c.mode==='unit'&&[1,2].includes(c.grade)){
 const ids={potlood:0,deur:1,speelplaats:2,gum:3,lat:4,klas:5,schrift:6,bus:7,drinkbus:8,emmer:9,blikje:10,bad:11,glas:12,gieter:13,fiets:14,tuinslang:15,appel:16,boter:17,paperclip:18,kat:19,kind:20,boekentas:45};
 const word=it.pair[0].split(' ').find(w=>Object.hasOwn(ids,w));
 return picture(ids[word],77)+M.card(c,it);
 }
 if(c.mode==='wording'){const v=it.values[0];return M.card({...c,mode:'read'},it)+'<div>'+blank(v?Math.abs(v)+(Math.abs(v)===1?' graad ':' graden ')+(v>0?'boven':'onder')+' nul':'nul graden',205)+'</div>'}
 if(c.mode==='draw'){return (c.grade===1?'<div class="objects">'+picture(4,54)+picture(0,54)+'</div>':'')+'Teken '+(c.precision==='cm'?it.length/10:it.length)+' '+c.precision+'.<div style="height:16mm;padding-top:6mm">'+(sol?'<div style="width:'+it.length+'mm;margin:auto;border-top:2px solid #10703c"></div>':'')+'</div>'}
 if(c.mode==='estimate'){
 const demo={length:[[20,21,'cm'],[15,16,'cm'],[5,4,'cm'],[60,60,'cm'],[22,20,'cm'],[24,25,'cm']],volume:[[50,45,'cl'],[25,22,'cl'],[100,100,'cl'],[20,18,'cl']],mass:[[3,3,'kg'],[250,220,'g'],[100,140,'g'],[400,350,'g']]}[c.topic][groups[c.topic].indexOf(it.name)];
 const [a,b,u]=demo;
 const idx=groups[c.topic].indexOf(it.name),mass=c.topic==='mass';
 const img=mass?25+idx:[1,2].includes(c.grade)?(c.topic==='length'?[6,0,3,21,22,6]:[8,23,24,12])[idx]:null;
 const verb=mass?'Weeg ':c.topic==='length'?'Meet ':'Meet de inhoud van ';
 return '<strong>'+verb+it.name+'.</strong>'+picture(img,mass?105:78)+
 '<div class="responses"><span>Ik schat</span>'+blank(a+' '+u,130)+'<span>Ik '+(mass?'weeg':'meet')+'</span>'+blank(b+' '+u,130)+'</div>'+
 '<div>Mijn schatting was<br>'+(sol?'<b style="color:#10703c">'+(a>b?'te hoog':a<b?'te laag':'juist')+'.</b>':'te hoog / te laag / juist.')+'</div>'+
 (sol?'<div class="note">Mogelijk antwoord. Jouw resultaat kan anders zijn.</div>':'<div class="note"></div>');}
 if(c.mode==='pack')return ['Bruto','Netto','Tarra'].map((l,i)=>'<div>'+l+' '+(it.missing===i?blank(it.values[i]):it.values[i])+' g</div>').join('')+'<div style="line-height:2.4">Berekening<br>'+blank([it.values[1]+' + '+it.values[2],it.values[0]+' − '+it.values[2],it.values[0]+' − '+it.values[1]][it.missing]+' = '+it.values[it.missing]+' g',280)+'</div>';
 if(c.mode==='split')return it.total+' '+it.small+' = '+blank(it.x,65)+' '+it.big+' '+blank(it.y,65)+' '+it.small;
 if(c.mode==='decimal')return it.total+' '+it.small+' = '+blank(String(it.total/it.f).replace(".",","),112)+' '+it.big;
 if(c.mode==='measure'){
  const value=c.precision==='mm'?it.length:it.length/10;
  return '<div class="meetLengte" style="display:flex;align-items:center;justify-content:center;gap:'+((it.length>45&&it.length<=54)?4:9)+'mm;min-height:12mm;white-space:nowrap">'+
   '<span style="display:block;flex:none;width:'+it.length+'mm;height:0;border-top:2px solid #193850"></span>'+
   '<span style="display:flex;align-items:center;gap:5px"><b style="display:block;width:16mm;height:10mm;line-height:10mm;border:1px solid #829fb9;border-radius:4px;text-align:center;color:#087553">'+(sol?value:'')+'</b>'+c.precision+'</span></div>';
 }
 return M.card(c,it)
}
finally{answers=previous}
}
function cell(c,it,sol,ex=false){
 const el=document.createElement('div');el.dataset.mode=c.mode;el.className='cell'+(ex?' sample':'');
 el.innerHTML=(ex?'<span class="tag">Voorbeeld</span>':'')+'<div>'+content(c,it,sol||ex)+'</div>';return el
}
function preview(){
 if(mix)document.getElementById('task').value=task(cfg);
 if(topic==='temp'&&!juniorMode(cfg))for(const o of $('scale').options)o.textContent=M.limits({...cfg,scale:+o.value}).join(' tot ')+' °C';
 const it=item(cfg,[]);$('description').textContent=task(cfg);
 const mini=$('mini'),el=cell(cfg,it,true);
 if(cfg.mode==='scaleChoice'){
  const pair=generate(cfg,2);
  el.querySelector('tbody').innerHTML=pair.map(x=>cell(cfg,x,true).querySelector('tbody').innerHTML).join('');
 }mini.replaceChildren(el);
 fitExample();
 $('enlarge').onclick=()=>modal(label(mode),'<p>'+esc(task(cfg))+'</p>'+(cfg.mode==='scaleChoice'?el.firstElementChild.outerHTML:elWithoutScale(cfg,it)))
}
function fitExample(){
 const mini=$('mini'),el=mini?.firstElementChild;
 if(!el)return;
 const w=cols(cfg)===1?690:cols(cfg)===2?340:174;
 el.style.width=w+'px';const scale=Math.min(1,(mini.clientWidth-2)/w);el.style.transform='scale('+scale+')';mini.style.height=Math.ceil(el.offsetHeight*scale)+'px';

}
function elWithoutScale(c,it){return cell(c,it,true).outerHTML}
function cols(c){return juniorMode(c)?.columns||({read:4,color:4,difference:2,change:2,estimate:2,pack:2,unit:2,split:2,convert:2,compare:2,wording:2,decimal:2})[c.mode]||1}

function buttons(data){
 const span=document.createElement('span');span.className='actions';
 for(const [text,name,fn] of data){if(!fn)continue;const b=document.createElement('button');b.textContent=text;b.title=name;b.setAttribute('aria-label',name);b.onclick=fn;span.append(b)}
 return span
}
function page(host,index){
 const p=document.createElement('article');p.className='page';host.append(p);
 p.innerHTML=(identity?'<div class="identity"><span>Naam</span><span>Datum</span></div>':'')+(!index||repeat?'<h2 class="heading">'+esc(title)+(key?' · Oplossingen':'')+'</h2>':'')+'<div class="bottom"><span>Controlelijn 5 cm<i></i></span><span>Gemaakt met Zisa Tools · www.jufzisa.be · '+(index+1)+'</span></div>';
 return p
}
function render(){
 const host=$('pages');host.replaceChildren();let p=page(host,0);
 function refresh(fn){return ()=>{fn();render()}}
 if(!blocks.length){
  p.innerHTML='<div class="empty"><img src="/pro/zisa-welkom-modern.png" alt="">Kies links een meetoefening en voeg ze toe aan je bundel.</div>';
 }
 blocks.forEach((b,i)=>{
  const c=b.cfg;
  const move=d=>refresh(()=>{blocks.splice(i,1);blocks.splice(i+d,0,b)});
  const head=document.createElement('div');head.className='task';head.dataset.block=i;head.textContent=b.task;
  head.append(buttons([['↑','Omhoog',i>0&&move(-1)],['↓','Omlaag',i<blocks.length-1&&move(1)],['✎','Opdrachtzin aanpassen',()=>modal('Opdrachtzin aanpassen','<label>Opdrachtzin<input maxlength="300" id="newTask" value="'+esc(b.task)+'"></label>',refresh(()=>b.task=$('newTask').value.trim()||task(c)))],['↻','Blok vernieuwen',refresh(()=>b.items=generate(c,b.items.length))],['＋ Oefening','Oefening toevoegen',b.items.length<(c.mode==="estimate"?groups[c.topic].length:(juniorMode(c)?.pool.length||24))&&refresh(()=>b.items.push(item(c,b.items)))],['×','Blok verwijderen',refresh(()=>blocks.splice(i,1))]]));
  p.append(head);let count=cols(c);
  for(let k=0;k<b.items.length;k+=count){
   if(['measure','draw'].includes(c.mode)){
    const max=c.mode==='measure'?54:76;
    count=b.items.slice(k,k+2).every(t=>t.length<=max)?2:1;
   }
   const row=document.createElement('div');row.className=c.mode==='scaleChoice'?'row scaleRow':'row';row.style.gridTemplateColumns='repeat('+count+',minmax(0,1fr))';
   b.items.slice(k,k+count).forEach((it,j)=>{
    const idx=k+j,el=cell(c,it,key,b.sample&&idx===0);
    el.append(buttons([['↻','Oefening vernieuwen',refresh(()=>{b.items[idx]=c.mode==='estimate'?{name:groups[c.topic].find(n=>!b.items.some(x=>x.name===n))||groups[c.topic][(groups[c.topic].indexOf(it.name)+1)%groups[c.topic].length]}:item(c,b.items)})],['×','Oefening verwijderen',refresh(()=>{if(!idx)b.sample=false;b.items.splice(idx,1);if(b.items.length<2)b.sample=false;if(!b.items.length)blocks.splice(i,1)})]]));row.append(el)
   });
   p.append(row);
   if(row.offsetTop+row.offsetHeight>p.clientHeight-62){
    p=page(host,host.children.length);
    if(k===0)p.append(head);else{const h=document.createElement('div');h.className='task';h.textContent=b.task+' (vervolg)';p.append(h)}
    p.append(row)
   }
  }
 });
 $('count').textContent=!blocks.length?'0 blokken':blocks.length+' '+(blocks.length===1?'blok':'blokken')+' · '+host.children.length+' '+(host.children.length===1?'pagina':'pagina’s');
 $('key').textContent=key?'Toon werkblad':'Toon oplossingen';
 for(const id of ['save','print','key'])$(id).disabled=!blocks.length;
 scale()
}
function scale(){const d=$('desk');$('pages').style.zoom=Math.min(document.body.classList.contains('large')?1.25:1,Math.max(.2,(d.clientWidth-30)/794))}
if(mix){
 window.MetenMix={
  mount(host,source){
   host.replaceChildren(root.host);
   root.querySelector('link').onload=()=>{if(root.host.isConnected)fitExample()};
   grade=source?(source.cfg.grade??0):1;topic=source?.cfg.topic||'length';mode=source?.cfg.mode||'measure';
   sample=!!source?.sample;choose(source);
  },
  read(){
   if(!$('amount').reportValidity())return;
   return {cfg:{...cfg},sample,count:+$('amount').value,task:task(cfg)}
  },
  capacity:c=>juniorMode(c)?.pool.length||(c.mode==='estimate'?groups[c.topic].length:24),
  generate,cell,cols,item
 };
 return
}
new ResizeObserver(scale).observe($('desk'));
$('add').onclick=()=>{
 if(!$('amount').reportValidity())return;
 blocks.push({cfg:{...cfg},items:generate(cfg,amount),sample,task:task(cfg)});render();const d=$('desk'),h=d.querySelector('[data-block="'+(blocks.length-1)+'"]');
 const y=h.getBoundingClientRect().top-d.getBoundingClientRect().top;
 if(blocks.length===1)d.scrollTop=0;else if(y<16||y+h.offsetHeight+h.nextElementSibling.getBoundingClientRect().height>d.clientHeight-12)d.scrollTop+=y-25;
 toast('Toegevoegd · '+label(mode))
};
$('key').onclick=()=>{if(!trial){key=!key;render()}};
$('zoom').onclick=()=>{const big=document.body.classList.toggle('large');$('zoom').textContent=big?'← Terug naar keuzes':'⛶ Vergroot preview';$('zoom').setAttribute('aria-pressed',big);scale()};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!dialog.open&&document.body.classList.contains('large'))$('zoom').click()});
$('title').onclick=$('edit').onclick=()=>modal('Titel en bladindeling','<label>Titel<input id="newTitle" maxlength="64" value="'+esc(title)+'"></label><label><input id="names" type="checkbox" '+(identity?'checked':'')+'> Naam en datum tonen</label><label><input id="repeat" type="checkbox" '+(repeat?'checked':'')+'> Titel op elke pagina</label>',()=>{title=$('newTitle').value.trim()||'Meten';identity=$('names').checked;repeat=$('repeat').checked;render()});
$('help').onclick=()=>modal('Zo maak je een meetbundel','<p>Kies een graad en een onderwerp. Klik op een oefenvorm om een ingevuld voorbeeld te zien. Op het werkblad blijven de antwoorden leeg, tenzij je het eerste voorbeeld aanvinkt.</p><p>Kies het aantal en voeg het blok toe. Je kunt nu een andere graad kiezen. Met de pijlen verplaats je een blok en met het potlood wijzig je de opdrachtzin.</p><p>Bij de maattabellen van de derde graad kun je de koppen laten invullen. Bij afstand, tijd en snelheid kies je km/u of m/s. Voor cirkels en cilinders gebruik je een passer en reken je met 3,14 voor π.</p><p>Kies bij het afdrukken A4, ware grootte of 100%. Zet kop- en voetteksten uit. Meet de controlelijn onderaan. Is die geen 5 cm? Pas dan de afdrukinstellingen aan.</p>');
async function output(print){
 const old=key;key=!trial&&$('version').value==='key';render();
 document.querySelector('main').inert=true;document.querySelector('header').inert=true;
 try{
  const pages=$('pages').children.length;
  if(trial&&pages>3)throw Error('Kies in Ontdek maximaal 3 pagina’s per bundel.');
  await Promise.all([...$('pages').querySelectorAll('img')].map(img=>img.decode()));
  if(trial){
   if(!window.OntdekTrial)throw Error('De accountverbinding is nog niet klaar.');
   await window.OntdekTrial.authorizeDownload(pages);
   document.body.classList.add('ontdek-clean-output')
  }
  if(print){window.print();return}
  if(!window.jspdf||!window.html2canvas)throw Error('De pdf-functie is nog aan het laden.');
  document.body.classList.add('export');$('pages').style.zoom=1;
  $('save').disabled=true;
  const pdf=new jspdf.jsPDF({unit:'mm',format:'a4',compress:true});
  for(const [i,p] of [...$('pages').children].entries()){
   const canvas=await html2canvas(p,{useCORS:true,scale:2.5,backgroundColor:'#fff',logging:false,onclone:doc=>{doc.getElementById('pages').style.zoom=1}});
   if(i)pdf.addPage();pdf.addImage(canvas,'PNG',0,0,210,297,undefined,'FAST')
  }
  pdf.save(title+(key?' - oplossingen':'')+'.pdf')
 }catch(e){toast(e.message)}finally{document.querySelector('main').inert=false;document.querySelector('header').inert=false;document.body.classList.remove('export','ontdek-clean-output');key=old;render()}
}
for(const id of ['print','save'])$(id).onclick=()=>modal($(id).textContent,trial?'<p>Werkblad zonder oplossingen · maximaal 3 pagina’s.</p>':'<label>Kies je document<select id="version"><option value="sheet">Werkblad</option><option value="key" '+(key?'selected':'')+'>Oplossingssleutel</option></select></label><p>Druk af op A4 op ware grootte (100%). Controleer of de lijn onderaan 5 cm meet.</p>',()=>output(id==='print'),$(id).textContent);
choose();render();
})();
