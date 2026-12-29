import {sentencesFor} from './sentences.mjs?v=5';
import {DAYS,OPTIONS,KEY,iso,parseDate,monday,datesOf,niceDate,temperature,cleanDay,readStore,summary,degree,durationMinutes,duration} from './model.mjs?v=3';
import {picture,gradeOf,LEVELS,MEASURES,numeric,periodRange,records,prompts,evidence} from './learning.mjs?v=3';
import {WeekSync} from './sync.mjs?v=5';
import {watchAccount,remoteFor} from './account.mjs?v=5';
const $=id=>document.getElementById(id);
const thunderControl=$('thunder').parentElement;
let store={weeks:{}}, sync=null, accountUid=null, accountUser=null, view='today', comparisonQuestion=0;
const query=new URLSearchParams(location.search);
let grade=2;
$('grade').value=grade;

let week=monday(query.get('week'))||monday(iso(new Date())), selected=query.has('day')?Math.max(0,Math.min(4,Number(query.get('day'))||0)):Math.min((new Date().getDay()+6)%7,4);
const current=()=>store.weeks[week]||(store.weeks[week]={place:'',days:{}});
const day=()=>current().days[datesOf(week)[selected]]||(current().days[datesOf(week)[selected]]=cleanDay());
function save(){if(sync)sync.edit(week,current());}
function status(){}
function showView(name){view=name;for(const key of ['today','week','compare'])$('view-'+key).hidden=key!==name;for(const b of document.querySelectorAll('[data-view]'))b.setAttribute('aria-pressed',String(b.dataset.view===name));}
for(const b of document.querySelectorAll('[data-view]'))b.addEventListener('click',()=>showView(b.dataset.view));
function startAccount(user){
  sync?.close();sync=null;store={weeks:{}};accountUser=user;accountUid=user?.uid||null;
  try{sessionStorage.removeItem('zisa-weerbord-print-v1');}catch{}$('workspace').inert=true;$('open-print').disabled=true;$('legacy-notice').hidden=true;
  if(!user){$('account-status').textContent='Log in met je gratis account om je eigen weerweken te openen.';$('save-status').textContent='';render();return;}
  $('account-status').textContent='Je eigen weerweken laden…';
  try{grade=gradeOf(localStorage.getItem('zisa-weerbord-grade:'+user.uid));}catch{grade=2;}
  $('grade').value=grade;configureGrade();
  sync=new WeekSync({uid:user.uid,storage:localStorage,remote:remoteFor(user.uid),
    onStatus:text=>{$('save-status').textContent=text;if(sync&&!sync.ready)$('workspace').inert=true;},
    onChange:(value,source)=>{
      store=value;
      if(source==='remote'){
        const storedWeek=Object.keys(value.weeks)[0];
        if(!storedWeek){$('workspace').inert=true;queueMicrotask(()=>{if(sync&&!sync.week&&!sync.replacing)sync.replaceWeek(week);});return;}
        week=storedWeek;$('workspace').inert=false;$('open-print').disabled=false;$('account-status').textContent='Ingelogd: '+(user.email||'je eigen account');showLegacy();
      }
      if(source!=='ack'){
        const active=document.activeElement,id=active?.id,start=active?.selectionStart,end=active?.selectionEnd;
        render();if(id&&$(id)){ $(id).focus({preventScroll:true});if(typeof start==='number')try{$(id).setSelectionRange(start,end);}catch{} }
      }
    }
  });sync.start();
}
watchAccount(startAccount);
function showLegacy(){try{const old=readStore(localStorage.getItem(KEY));$('legacy-notice').hidden=!old.weeks[week]||localStorage.getItem('zisa-weerbord-imported:'+accountUid+':'+week)==='yes';}catch{$('legacy-notice').hidden=true;}}
$('import-legacy').addEventListener('click',()=>{
  if(!sync?.ready||!confirm('Zijn de oude gegevens van deze week op dit toestel van jou? Alleen lege velden van je bewaarde week worden aangevuld.'))return;
  try{const old=readStore(localStorage.getItem(KEY)).weeks[week];if(!old)return;const value=current();if(!value.place)value.place=old.place;for(const date of datesOf(week)){const target=cleanDay(value.days[date]),source=cleanDay(old.days[date]);for(const[k,v]of Object.entries(source))if(target[k]==null||target[k]===''||target[k]===false)target[k]=v;value.days[date]=target;}save();localStorage.setItem('zisa-weerbord-imported:'+accountUid+':'+week,'yes');$('legacy-notice').hidden=true;render();}catch{$('save-status').textContent='Overnemen is niet gelukt. De oude gegevens blijven op dit toestel bewaard.';}
});
$('retry-sync').addEventListener('click',()=>{if(accountUser)startAccount(accountUser);});
window.addEventListener('beforeunload',event=>{if(sync?.hasPending){event.preventDefault();event.returnValue='';}});
window.addEventListener('online',()=>sync?.flush());
function element(tag,text,className){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el;}
let requestedWeek=null;
function setWeek(value){const next=monday(value);$('week').value=week;if(!next||next===week||!sync?.ready)return;requestedWeek=next;$('replace-description').textContent='Je bewaart één week. De week van '+niceDate(week)+' wordt vervangen door die van '+niceDate(next)+'. Wil je de vorige week bewaren? Druk ze eerst af of sla ze op als PDF. Na vervangen kun je ze hier niet meer terughalen.';$('replace-week').showModal();}
$('replace-week').addEventListener('close',async()=>{const result=$('replace-week').returnValue,next=requestedWeek;requestedWeek=null;if(result==='print'){$('open-print').click();return;}if(result!=='replace'||!next)return;$('workspace').inert=true;$('open-print').disabled=true;const owner=sync;await owner.replaceWeek(next);if(owner!==sync)return;store=owner.view();week=owner.week||week;$('workspace').inert=!owner.ready;$('open-print').disabled=!owner.ready;render();});
function render(){
  $('week').value=week;$('place').value=current().place;
  $('day-tabs').replaceChildren();datesOf(week).forEach((date,i)=>{const b=element('button',DAYS[i]);b.type='button';b.setAttribute('aria-pressed',String(i===selected));b.append(element('small',niceDate(date,true)));b.addEventListener('click',()=>{selected=i;render();});$('day-tabs').append(b);});
  $('day-title').textContent=DAYS[selected];$('day-date').textContent=niceDate(datesOf(week)[selected]);
  $('time').value=day().time;$('temp').value=day().temp??'';$('note').value=day().note;$('temp-error').textContent='';$('temp').removeAttribute('aria-invalid');
  $('choices').replaceChildren();
  for(const [key,title] of [['sky','Hoe ziet de lucht eruit?'],['rain','Valt er neerslag?'],['wind','Hoeveel wind merken we?']]){
    const group=element('fieldset',undefined,'choices');group.append(element('legend',title));const options=element('div',undefined,'options');
    OPTIONS[key].forEach(([label,symbol])=>{const b=element('button',undefined,'option');b.type='button';b.setAttribute('aria-pressed',String(day()[key]===label));const icon=element('img',undefined,'weather-icon');icon.src=picture(label);icon.alt='';icon.width=72;icon.height=72;b.append(icon,element('span',label));b.addEventListener('click',()=>{if(day()[key]===label)delete day()[key];else day()[key]=label;save();for(const other of options.children)other.setAttribute('aria-pressed',String(other.textContent.endsWith(day()[key]||'\0')));renderResults();});options.append(b);});group.append(options);$('choices').append(group);
  }
  $('choices').children[1].append(thunderControl);
  renderMeasurements();renderResults();status();
}
function renderResults(){
  const d=day();$('today-sky').textContent=d.sky||'Kijk en kies';$('today-temp').textContent=d.temp===null?'— °C':degree(d.temp);
  $('scene-symbol').hidden=!!d.sky;$('scene-picture').hidden=!d.sky;if(d.sky)$('scene-picture').src=picture(d.sky);
  $('thunder').checked=d.thunder;
  $('today-rain').textContent='Neerslag: '+(d.rain||'nog niet ingevuld');$('today-wind').textContent='Wind: '+(d.wind||'nog niet ingevuld');
  $('question').textContent=['Waaraan zie je of er wind is?','Welke wolken zie je? Beschrijf hun kleur en vorm.','Is het warmer of kouder dan bij onze vorige meting?','Waaraan kun je buiten zien dat het heeft geregend?','Wat veranderde er deze week? Hoe weet je dat?'][selected];
  const dates=datesOf(week);$('week-range').textContent=niceDate(dates[0],true)+' – '+niceDate(dates[4]);$('week-grid').replaceChildren();
  const days=dates.map(date=>cleanDay(current().days[date]));
  const table=element('table',undefined,'category-calendar'),thead=element('thead'),header=element('tr');header.append(element('th','Wij kijken naar…'));
  days.forEach((value,i)=>{const th=element('th'),b=element('button',DAYS[i]);th.scope='col';b.type='button';b.setAttribute('aria-label',`${DAYS[i]} bekijken en invullen`);b.append(element('small',niceDate(dates[i],true)));b.addEventListener('click',()=>{selected=i;render();showView('today');});th.append(b);header.append(th);});thead.append(header);table.append(thead);
  const tbody=element('tbody');for(const[key,label]of [['sky','Lucht'],['rain','Neerslag'],['wind','Wind'],['temp','Temperatuur']]){const tr=element('tr',undefined,'category-'+key),th=element('th',label);th.scope='row';tr.append(th);for(const d of days){const td=element('td');if(key==='temp')td.append(element('strong',degree(d.temp)));else if(d[key]){const image=element('img');image.src=picture(d[key]);image.alt='';td.append(image,element('span',d[key]));}else td.append(element('span','Nog niet ingevuld','empty'));tr.append(td);}tbody.append(tr);}table.append(tbody);$('week-grid').append(table);
  renderComparison();
}
$('week').addEventListener('change',e=>setWeek(e.target.value));
for(const [id,offset] of [['previous',-7],['next',7]])$(id).addEventListener('click',()=>{const d=parseDate(week);d.setDate(d.getDate()+offset);setWeek(iso(d));});
$('this-week').addEventListener('click',()=>{selected=Math.min((new Date().getDay()+6)%7,4);setWeek(iso(new Date()));});
$('place').addEventListener('input',e=>{current().place=e.target.value;save();});
$('time').addEventListener('input',e=>{day().time=e.target.value;save();});
$('note').addEventListener('input',e=>{day().note=e.target.value;save();});
$('temp').addEventListener('input',e=>{const value=e.target.value, n=temperature(value);const valid=!e.target.validity.badInput&&(value===''||n!==null);$('temp-error').textContent=valid?'':'Vul een temperatuur in van −40 tot 50 °C, of laat dit leeg.';e.target.setAttribute('aria-invalid',String(!valid));if(valid){day().temp=n;save();renderResults();}});
$('clear-temp').addEventListener('click',()=>{day().temp=null;$('temp').value='';$('temp-error').textContent='';$('temp').removeAttribute('aria-invalid');save();renderResults();});
$('clear-day').addEventListener('click',()=>{if(confirm(`Wil je de waarneming van ${DAYS[selected].toLowerCase()} ${niceDate(datesOf(week)[selected])} wissen?`)){current().days[datesOf(week)[selected]]=cleanDay();save();render();}});
$('fullscreen').addEventListener('click',async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{$('save-status').textContent='Volledig scherm is hier niet beschikbaar. Gebruik eventueel F11.';}});
document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'Verlaat volledig scherm':'Volledig scherm';});
$('open-print').addEventListener('click',()=>{$('print-selection').textContent=`Week van ${niceDate(week)} · gekozen dag: ${DAYS[selected]}`;$('print-dialog').showModal();});
$('print-preview').addEventListener('click',()=>{const scope=document.querySelector('[name=scope]:checked').value,content=document.querySelector('[name=content]:checked').value;const payload={uid:accountUid,grade,week,selected,scope,content,place:current().place,answers:current().answers,days:datesOf(week).map(date=>cleanDay(current().days[date]))};try{sessionStorage.setItem('zisa-weerbord-print-v1',JSON.stringify(payload));location.href='afdruk.html?actie='+($('print-dialog').dataset.uitvoer==='pdf'?'pdf':'print');}catch{$('print-selection').textContent='De afdruk kon niet worden voorbereid. Sta opslag voor deze website toe en probeer opnieuw.';}});
function renderMeasurements(){
  const box=$('measurements');box.replaceChildren();$('measure-error').textContent='';
  for(const field of MEASURES.filter(f=>grade>=f.grade)){
    const label=element('label',field.key==='octa'?'Hoeveel van de lucht is bedekt met wolken? (van 8)':field.label+' ('+field.unit+')');const input=element('input');Object.assign(input,{id:field.key,type:'number',min:field.min,max:field.max,step:field.step,value:day()[field.key]??'',placeholder:'Niet gemeten'});label.append(input,element('small',field.help));
    input.addEventListener('input',()=>{const n=numeric(input.value,field.min,field.max,field.step),valid=!input.validity.badInput&&(input.value===''||n!==null);input.setAttribute('aria-invalid',String(!valid));$('measure-error').textContent=valid?'':`Controleer ${field.label.toLowerCase()}: ${field.min} tot ${field.max} ${field.unit}.`;if(valid){day()[field.key]=n;save();renderComparison();}});box.append(label);
    if(field.key==='octa'){const help=element('div',undefined,'octa-help');for(const n of [0,4,8]){const sample=element('div'),grid=element('div',undefined,'octa-grid');grid.setAttribute('aria-hidden','true');for(let i=0;i<8;i++){const cell=element('span');if(i<n)cell.className='covered';grid.append(cell);}sample.append(grid,element('small',n+' van 8'));help.append(sample);}label.append(help);}
  }
  if(grade>=3){const label=element('label','Wind komt uit het…');const select=element('select');for(const [v,t] of [['','Niet bepaald'],['N','Noorden'],['NO','Noordoosten'],['O','Oosten'],['ZO','Zuidoosten'],['Z','Zuiden'],['ZW','Zuidwesten'],['W','Westen'],['NW','Noordwesten']]){const opt=element('option',t);opt.value=v;select.append(opt);}select.value=day().direction;select.addEventListener('change',()=>{day().direction=select.value;save();});label.append(select,element('small','De windrichting zegt waar de wind vandaan komt. Gebruik een windvaan en een kompas.'));box.append(label);}
  if(grade>=4){
    const group=element('fieldset',undefined,'duration-fields');group.append(element('legend','Duur van de neerslagmeting'));
    const saved=day().rainMinutes;
    const make=(id,title,max,value)=>{const label=element('label',title),input=element('input');Object.assign(input,{id,type:'number',min:0,max,step:1,value,placeholder:id==='rain-hours'?'Bijvoorbeeld 24':'0'});label.append(input);group.append(label);return input;};
    const hours=make('rain-hours','Uren',744,saved===null?'':Math.floor(saved/60)),minutes=make('rain-minutes','Minuten',59,saved===null?'':saved%60);
    const changed=()=>{const n=durationMinutes(hours.value,minutes.value),valid=!hours.validity.badInput&&!minutes.validity.badInput&&!Number.isNaN(n);for(const input of [hours,minutes])input.setAttribute('aria-invalid',String(!valid));$('measure-error').textContent=valid?'':'Vul hele uren en 0 tot 59 minuten in, samen maximaal 744 uur. Laat beide vakken leeg als de duur onbekend is.';if(valid){day().rainMinutes=n;day().rainHours=n===null?null:n/60;save();renderComparison();}};
    hours.addEventListener('input',changed);minutes.addEventListener('input',changed);group.append(element('small','Bijvoorbeeld: van gisteren 9 uur tot vandaag 9 uur = 24 uur en 0 minuten.'));box.append(group);
  }
}
function chart(rows,key,title,unit,bars=false){
  const points=rows.map((r,i)=>({i,n:r[key]})).filter(p=>p.n!==null&&p.n!==undefined);if(!points.length)return;
  const figure=element('figure',undefined,'chart');figure.append(element('figcaption',title+' · '+unit));
  const ns='http://www.w3.org/2000/svg',svg=document.createElementNS(ns,'svg');svg.setAttribute('viewBox','0 0 760 220');svg.setAttribute('role','img');svg.setAttribute('aria-label',title+'. Ontbrekende metingen zijn leeg. Exacte waarden staan in de tabel.');
  const add=(tag,attrs,text)=>{const n=document.createElementNS(ns,tag);for(const [k,v]of Object.entries(attrs))n.setAttribute(k,v);if(text)n.textContent=text;svg.append(n);return n;};
  const lo=bars?0:Math.min(...points.map(p=>p.n))-1,hi=Math.max(...points.map(p=>p.n))+1,x=i=>55+i*680/Math.max(1,rows.length-1),y=n=>175-(n-lo)*150/(hi-lo);
  for(let j=0;j<4;j++){const v=lo+(hi-lo)*j/3;add('line',{x1:50,x2:740,y1:y(v),y2:y(v),stroke:'#d3dfdc'});add('text',{x:45,y:y(v)+4,'text-anchor':'end','font-size':12,fill:'#173c48'},String(Math.round(v*10)/10));}
  let prev=null;for(const p of points){const tooltip=`${niceDate(rows[p.i].date)}: ${p.n} ${unit}`;if(bars){const r=add('rect',{x:x(p.i)-Math.min(14,500/rows.length)/2,y:y(p.n),width:Math.min(14,500/rows.length),height:Math.max(1,y(0)-y(p.n)),fill:'#357da0'});const t=document.createElementNS(ns,'title');t.textContent=tooltip;r.append(t);}else{if(prev&&p.i===prev.i+1)add('line',{x1:x(prev.i),y1:y(prev.n),x2:x(p.i),y2:y(p.n),stroke:'#176d78','stroke-width':2});const c=add('circle',{cx:x(p.i),cy:y(p.n),r:3,fill:'#176d78'});const t=document.createElementNS(ns,'title');t.textContent=tooltip;c.append(t);}prev=p;}
  for(const i of [...new Set([0,Math.floor((rows.length-1)/2),rows.length-1])])add('text',{x:x(i),y:203,'text-anchor':'middle','font-size':12,fill:'#173c48'},niceDate(rows[i].date,true));
  figure.append(svg);$('charts').append(figure);
}
function renderComparison(){
  const period=$('period').value;const dates=periodRange(period,datesOf(week)[selected],$('range-start').value,$('range-end').value),rows=records(store,dates);
  $('range-controls').hidden=period!=='range';$('period-caption').textContent=dates.length?`${LEVELS[grade]} · ${niceDate(dates[0])} tot ${niceDate(dates.at(-1))}. Lege dagen tellen niet als meting.`:'Kies een geldige periode van maximaal 366 dagen.';
  const box=$('comparison');box.replaceChildren();
  const reference=element('div',undefined,'comparison-calendar');const table=$('week-grid').querySelector('table')?.cloneNode(true);if(table){for(const b of table.querySelectorAll('button')){const label=element('span',b.firstChild.textContent);b.replaceWith(label);}reference.append(table);box.append(reference);}
  if(!dates.length){$('charts').replaceChildren();return;}
  const sentences=sentencesFor(grade);comparisonQuestion=Math.min(comparisonQuestion,sentences.length-1);
  if(grade<=2){const tabs=element('nav',undefined,'comparison-tabs');tabs.setAttribute('aria-label','Kies een vergelijkingsvraag');const names=['Anders','Hetzelfde','Neerslag','Temperatuur'];sentences.forEach((s,i)=>{const b=element('button',(i+1)+'. '+names[i]);b.type='button';b.setAttribute('aria-pressed',String(i===comparisonQuestion));b.addEventListener('click',()=>{comparisonQuestion=i;renderComparison();});tabs.append(b);});box.append(tabs);}
  if(grade<=2)for(const sentence of [sentences[comparisonQuestion]]){
    const item=element('div',undefined,'talk-prompt junior-comparison');item.append(element('strong',sentence.question));if(sentence.help)item.append(element('p',sentence.help,'sentence-help'));const line=element('p',undefined,'fill-sentence');
    for(const part of sentence.parts){if(typeof part==='string'){line.append(document.createTextNode(part));continue;}const [key,kind]=part,input=element(kind==='dag'?'select':'input');if(kind==='dag'){const empty=element('option','Kies een dag');empty.value='';input.append(empty);DAYS.forEach((name,i)=>{const option=element('option',name+' '+niceDate(datesOf(week)[i],true));option.value=name.toLowerCase();input.append(option);});}else{input.type='text';input.maxLength=80;input.placeholder=kind==='weer'?'weer':'…';}input.id='answer-'+key;input.className='answer-'+kind;input.setAttribute('aria-label',sentence.question+' — '+kind);input.value=kind==='dag'?(current().answers?.[key]||'').toLowerCase():current().answers?.[key]||'';input.addEventListener(kind==='dag'?'change':'input',()=>{(current().answers??={})[key]=input.value;save();});line.append(input);}
    item.append(line);box.append(item);
  }
  else for(const [question,frame]of prompts(grade,period)){const item=element('div',undefined,'talk-prompt');item.append(element('strong',question),element('p',frame));box.append(item);}
  const details=element('details');details.append(element('summary','Bekijk wat onze gegevens vertellen'));for(const line of evidence(rows))details.append(element('p',line));box.append(details);
  $('charts').replaceChildren();if(grade>=3)chart(rows,'temp','Temperatuur','°C');if(grade>=4)chart(rows,'rainMm','Neerslag per meetperiode','mm',true);
  {const details=element('details',undefined,'data-table');details.open=period!=='week';details.append(element('summary','Alle ingevulde waarnemingen in deze periode'));const table=element('table'),head=element('tr');const columns=[['date','Datum'],['sky','Lucht'],['rain','Neerslag'],['wind','Wind'],['temp','°C'],['octa','Bewolking /8'],...(grade>=3?[['direction','Wind uit']]:[]),...(grade>=4?[['rainMm','mm'],['rainMinutes','Meetduur'],['windSpeed','km/u']]:[]),...(grade>=5?[['pressure','hPa']]:[])];for(const[,label]of columns)head.append(element('th',label));table.append(head);for(const r of rows.filter(r=>r.sky||r.rain||r.wind||r.temp!==null||MEASURES.some(f=>r[f.key]!==null))){const tr=element('tr');for(const[key]of columns)tr.append(element('td',key==='date'?niceDate(r.date,true):key==='rainMinutes'?duration(r[key]):r[key]??'—'));table.append(tr);}details.append(table);$('charts').append(details);}
}
$('range-start').value=week;$('range-end').value=datesOf(week)[4];
for(const id of ['period','range-start','range-end'])$(id).addEventListener('change',renderComparison);
$('grade').addEventListener('change',()=>{grade=gradeOf($('grade').value);try{localStorage.setItem('zisa-weerbord-grade:'+accountUid,String(grade));}catch{}configureGrade();render();});
function configureGrade(){$('grade-help').textContent=grade+'e leerjaar · '+LEVELS[grade]+'. Extra metingen vind je bij Meer meten en onderzoeken.';$('period').value='week';}
$('thunder').addEventListener('change',()=>{day().thunder=$('thunder').checked;save();});
configureGrade();render();
