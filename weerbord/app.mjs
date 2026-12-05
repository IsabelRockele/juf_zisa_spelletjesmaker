import {DAYS,OPTIONS,KEY,iso,parseDate,monday,datesOf,niceDate,temperature,cleanDay,readStore,summary,degree} from './model.mjs';
const $=id=>document.getElementById(id);
let store={weeks:{}}, canSave=true;
try{store=readStore(localStorage.getItem(KEY));}catch{canSave=false;}
const query=new URLSearchParams(location.search);
let week=monday(query.get('week'))||monday(iso(new Date())), selected=query.has('day')?Math.max(0,Math.min(4,Number(query.get('day'))||0)):Math.min((new Date().getDay()+6)%7,4);
const current=()=>store.weeks[week]||(store.weeks[week]={place:'',days:{}});
const day=()=>current().days[datesOf(week)[selected]]||(current().days[datesOf(week)[selected]]=cleanDay());
function save(){try{localStorage.setItem(KEY,JSON.stringify(store));canSave=true;}catch{canSave=false;}status();}
function status(){ $('save-status').textContent=canSave?'Bewaard in deze browser op dit toestel · elke week blijft apart staan.':'Bewaren lukt niet in deze browser. Je kunt verder werken en een afdruk of PDF bewaren.';$('save-status').classList.toggle('error',!canSave);}
function element(tag,text,className){const el=document.createElement(tag);if(text!==undefined)el.textContent=text;if(className)el.className=className;return el;}
function setWeek(value){const next=monday(value);if(!next){$('week').value=week;return;}week=next;render();}
function render(){
  $('week').value=week;$('place').value=current().place;
  $('day-tabs').replaceChildren();datesOf(week).forEach((date,i)=>{const b=element('button',DAYS[i]);b.type='button';b.setAttribute('aria-pressed',String(i===selected));b.append(element('small',niceDate(date,true)));b.addEventListener('click',()=>{selected=i;render();});$('day-tabs').append(b);});
  $('day-title').textContent=DAYS[selected];$('day-date').textContent=niceDate(datesOf(week)[selected]);
  $('time').value=day().time;$('temp').value=day().temp??'';$('note').value=day().note;$('temp-error').textContent='';$('temp').removeAttribute('aria-invalid');
  $('choices').replaceChildren();
  for(const [key,title] of [['sky','Hoe ziet de lucht eruit?'],['rain','Valt er neerslag?'],['wind','Hoeveel wind merken we?']]){
    const group=element('fieldset',undefined,'choices');group.append(element('legend',title));const options=element('div',undefined,'options');
    OPTIONS[key].forEach(([label,symbol])=>{const b=element('button',undefined,'option');b.type='button';b.setAttribute('aria-pressed',String(day()[key]===label));const icon=element('span',symbol,'symbol');icon.setAttribute('aria-hidden','true');b.append(icon,element('span',label));b.addEventListener('click',()=>{if(day()[key]===label)delete day()[key];else day()[key]=label;save();for(const other of options.children)other.setAttribute('aria-pressed',String(other.textContent.endsWith(day()[key]||'\0')));renderResults();});options.append(b);});group.append(options);$('choices').append(group);
  }
  renderResults();status();
}
function renderResults(){
  const d=day();$('today-sky').textContent=d.sky||'Kijk en kies';$('today-temp').textContent=d.temp===null?'— °C':degree(d.temp);
  $('scene-symbol').textContent=OPTIONS.sky.find(([label])=>label===d.sky)?.[1]||'🔎';document.querySelector('.weather-scene').dataset.sky=d.sky||'';
  $('today-rain').textContent='Neerslag: '+(d.rain||'nog niet ingevuld');$('today-wind').textContent='Wind: '+(d.wind||'nog niet ingevuld');
  $('question').textContent=['Waaraan zie je of er wind is?','Welke wolken zie je? Beschrijf hun kleur en vorm.','Is het warmer of kouder dan bij onze vorige meting?','Waaraan kun je buiten zien dat het heeft geregend?','Wat veranderde er deze week? Hoe weet je dat?'][selected];
  const dates=datesOf(week);$('week-range').textContent=niceDate(dates[0],true)+' – '+niceDate(dates[4]);$('week-grid').replaceChildren();
  const days=dates.map(date=>cleanDay(current().days[date]));
  days.forEach((value,i)=>{const b=element('button',undefined,'week-day');b.type='button';b.setAttribute('aria-label',`${DAYS[i]} bekijken en invullen`);b.append(element('strong',DAYS[i]),element('span',niceDate(dates[i],true),'date'),element('div',value.sky||'Lucht: nog leeg','sky'),element('div',degree(value.temp),'degree'),element('div',value.rain||'Neerslag: nog leeg','row'),element('div',value.wind||'Wind: nog leeg','row'));b.addEventListener('click',()=>{selected=i;render();$('day-title').scrollIntoView({block:'start',behavior:'smooth'});});$('week-grid').append(b);});
  const s=summary(days);$('comparison').replaceChildren(element('strong','Wat ontdekken we?'));
  if(s.measured<2)$('comparison').append(element('p','Meet op minstens twee dagen de temperatuur. Dan kunnen we vergelijken.'));
  else if(s.min===s.max)$('comparison').append(element('p',`Bij alle ${s.measured} ingevulde temperatuurmetingen was het ${degree(s.max)}.`));
  else $('comparison').append(element('p',`Van de ${s.measured} ingevulde temperatuurmetingen: het warmst op ${s.warmest.join(' en ').toLowerCase()} (${degree(s.max)}), het koudst op ${s.coldest.join(' en ').toLowerCase()} (${degree(s.min)}).`));
  $('comparison').append(element('p',s.rainKnown?`We zagen neerslag bij ${s.wet} van de ${s.rainKnown} ingevulde neerslagwaarnemingen.`:'Vul de neerslag in om de waarnemingen te vergelijken.'));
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
$('print-preview').addEventListener('click',()=>{const scope=document.querySelector('[name=scope]:checked').value,content=document.querySelector('[name=content]:checked').value;const payload={week,selected,scope,content,place:current().place,days:datesOf(week).map(date=>cleanDay(current().days[date]))};try{sessionStorage.setItem('zisa-weerbord-print-v1',JSON.stringify(payload));location.href='afdruk.html';}catch{$('print-selection').textContent='De afdruk kon niet worden voorbereid. Sta opslag voor deze website toe en probeer opnieuw.';}});
render();
