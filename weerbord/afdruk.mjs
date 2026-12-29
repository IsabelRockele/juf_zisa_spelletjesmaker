import {sentencesFor,cleanAnswers} from './sentences.mjs?v=5';
import {DAYS,OPTIONS,monday,datesOf,niceDate,cleanDay,degree,duration} from './model.mjs?v=3';
import {picture,gradeOf,MEASURES,prompts} from './learning.mjs?v=3';
const el=(tag,text,cls)=>{const n=document.createElement(tag);if(text!==undefined)n.textContent=text;if(cls)n.className=cls;return n;};
const img=label=>{const n=el('img');n.src=picture(label);n.alt='';return n;};
import {watchAccount} from './account.mjs?v=5';
let printOwner=null,accountChanged=false;
const signedIn=await new Promise(resolve=>{let first=true;watchAccount(user=>{if(first){first=false;printOwner=user?.uid;resolve(user);}else if(user?.uid!==printOwner){accountChanged=true;document.getElementById('pages').replaceChildren();document.getElementById('print').disabled=true;document.getElementById('back').textContent='Account gewijzigd — terug naar het weerbord';}});});
let data;try{data=JSON.parse(sessionStorage.getItem('zisa-weerbord-print-v1'));if(!signedIn||data?.uid!==signedIn.uid||!data||monday(data.week)!==data.week||!['day','week','days'].includes(data.scope)||!['blank','filled'].includes(data.content)||!Number.isInteger(data.selected)||data.selected<0||data.selected>4)throw Error();data.days=datesOf(data.week).map((_,i)=>cleanDay(data.days?.[i]));data.place=typeof data.place==='string'?data.place.slice(0,80):'';data.grade=gradeOf(data.grade);}catch{data=null;}
const pages=document.getElementById('pages'),print=document.getElementById('print');
if(!data){pages.append(el('p','Open het afdrukmenu in het weerbord om je bladen te kiezen.','error'));print.disabled=true;}
else{
 const filled=data.content==='filled',dates=datesOf(data.week),grade=data.grade;
 document.getElementById('back').href='index.html?week='+data.week+'&day='+data.selected;
 const check=selected=>{const n=el('span',selected?'✓':'','check');n.setAttribute('aria-label',selected?'Aangekruist':'Leeg vakje');return n;};
 function sheet(title,subtitle){const p=el('article',undefined,'sheet '+(data.scope==='week'?'weekly':'daily'));const h=el('header',undefined,'sheet-header');h.append(el('p','JUF ZISA · '+grade+'e LEERJAAR','brand'),el('h1',title),el('p',subtitle));p.append(h,el('div','Naam: ....................................................  Klas: ...............','identity'),el('p','Plaats: '+(data.place||'................................................................................')));return p;}
 function finish(p){p.append(el('footer','Juf Zisa · We kijken op één tijdstip. Het weer kan later veranderen.','sheet-footer'));pages.append(p);}
 function reflection(p,weekly){if(weekly&&grade<=2)return;const section=el('section',undefined,'reflection');section.append(el('h2',weekly?'Samen vergelijken':'Ik vertel wat ik zie'));const questions=weekly?[prompts(grade)[0],prompts(grade)[grade>=4?5:2]]:[['Waaraan merk je de wind?','Ik zie … bewegen. Daarom kies ik … .']];for(const q of questions){section.append(el('strong',q[0]),el('p',q[1],'sentence'),el('p','........................................................................................................'));}p.append(section);}
 const fields=()=>[['temp','Temperatuur','°C'],...MEASURES.filter(f=>grade>=f.grade).map(f=>[f.key,f.label,f.unit]),...(grade>=3?[['direction','Wind komt uit','']]:[]),...(grade>=4?[['rainMinutes','Duur neerslagmeting','']]:[])];
 function daily(i){const d=data.days[i],p=sheet('Mijn weeronderzoek',DAYS[i]+' '+niceDate(dates[i]));p.append(el('p','Tijdstip: '+(filled&&d.time?d.time:'................')),el('p',filled?'Dit zijn onze waarnemingen. Een leeg onderdeel is nog niet ingevuld.':'Kruis aan wat je waarneemt. Kies bij elke rij één vakje.','instructions'));
 for(const[key,title]of [['sky','De lucht'],['rain','De neerslag'],['wind','De wind']]){const group=el('section',undefined,'picture-group');group.append(el('h2',title));const choices=el('div',undefined,'picture-choices');for(const[label]of OPTIONS[key]){const tile=el('div',undefined,'picture-choice');tile.append(img(label),check(filled&&d[key]===label),el('span',label));choices.append(tile);}group.append(choices);p.append(group);}
 const thunder=el('div',undefined,'print-thunder');thunder.append(img('Onweer'),check(filled&&d.thunder),el('span','Ook onweer waargenomen'));p.insertBefore(thunder,p.querySelectorAll('.picture-group')[2]);
 const measures=el('div',undefined,'print-measures');for(const[key,label,unit]of fields()){const cell=el('div');cell.append(el('strong',label),el('span',filled?(key==='temp'?degree(d.temp):key==='rainMinutes'?duration(d[key]):d[key]!==null&&d[key]!==''?d[key]+' '+unit:'Niet gemeten'):key==='rainMinutes'?'...... u ...... min':'................ '+unit));measures.append(cell);}p.append(measures,el('p','Bewolking: 0 = geen wolken, 8 = helemaal bedekt. Onbekend? Laat het meetvak leeg.','small'));if(grade>=4)p.append(el('p','Noteer bij de regenmeter hoeveel uur en minuten de meetperiode duurde.','small'));
 p.append(el('h2','Wat valt mij nog op?'),el('p',filled?d.note||'Nog niet ingevuld':'........................................................................................................','observation-note'));reflection(p,false);finish(p);}
 function weekly(){const p=sheet('Mijn weerweek',niceDate(dates[0])+' tot '+niceDate(dates[4]));p.append(el('p',filled?'Onze ingevulde waarnemingen. Lege onderdelen zijn niet waargenomen of niet ingevuld.':'Kruis per dag aan: één keuze voor lucht, neerslag en wind. Vul de metingen in.','instructions'));const table=el('table',undefined,'check-table');const head=el('thead'),hr=el('tr');hr.append(el('th','Wij kijken naar…'));dates.forEach((date,i)=>{const th=el('th',DAYS[i]);th.scope='col';th.append(el('small',niceDate(date,true)));hr.append(th);});head.append(hr);table.append(head);const body=el('tbody');
 for(const[key,title]of [['sky','LUCHT'],['rain','NEERSLAG'],['wind','WIND']]){const band=el('tr',undefined,'category-band '+key),heading=el('th',title+' · één keuze per dag');heading.colSpan=6;band.append(heading);body.append(band);for(const[label]of OPTIONS[key]){const tr=el('tr',undefined,'print-'+key);const th=el('th');th.scope='row';th.append(img(label),el('span',label));tr.append(th);for(const d of data.days){const td=el('td');td.append(check(filled&&d[key]===label));tr.append(td);}body.append(tr);}}
 const thunder=el('tr',undefined,'extra-weather'),th=el('th');th.append(img('Onweer'),el('span','Extra: onweer'));thunder.append(th);for(const d of data.days){const td=el('td');td.append(check(filled&&d.thunder));thunder.append(td);}body.insertBefore(thunder,body.querySelector('.category-band.wind'));
 for(const[key,label,unit]of [['time','Tijdstip',''],...fields()]){const tr=el('tr',undefined,'measure-row');tr.append(el('th',label+(unit?' ('+unit+')':'')));for(const d of data.days)tr.append(el('td',filled?(d[key]===null||d[key]===''?'—':key==='rainMinutes'?duration(d[key]):String(d[key])):''));body.append(tr);}table.append(body);p.append(table);reflection(p,true);finish(p);}
 if(data.scope==='week'){weekly();if(grade<=2){const p=sheet('Samen vergelijken',niceDate(dates[0])+' tot '+niceDate(dates[4]));p.classList.add('comparison-sheet');p.append(el('p','Kijk naar je weekoverzicht. Vul de zinnen aan. Niet waargenomen of niet gemeten? Laat dat antwoord leeg.','instructions'));const answers=cleanAnswers(data.answers);for(const sentence of sentencesFor(grade)){const section=el('section',undefined,'junior-comparison');section.append(el('h2',sentence.question));if(sentence.help)section.append(el('p',sentence.help,'sentence-help'));const line=el('p',undefined,'fill-sentence');for(const part of sentence.parts){if(typeof part==='string')line.append(document.createTextNode(part));else{const [key,kind]=part;line.append(el('span',filled?answers[key]:'','written-answer answer-'+kind));}}section.append(line);p.append(section);}finish(p);}}else if(data.scope==='days')DAYS.forEach((_,i)=>daily(i));else daily(data.selected);
 document.title=(data.scope==='week'?'Mijn weerweek':'Mijn weeronderzoek')+' · '+data.week;
 print.disabled=true;print.textContent='Afbeeldingen laden…';
 Promise.all([...pages.querySelectorAll('img')].map(n=>n.decode().then(()=>true,()=>false))).then(results=>{if(accountChanged)return;const failed=results.some(v=>!v);print.disabled=failed;print.textContent=failed?'Afbeeldingen ontbreken — laad opnieuw':'Afdrukken';if(failed)pages.before(el('p','Nog niet alle afbeeldingen zijn geladen. Controleer je verbinding en laad deze pagina opnieuw voordat je afdrukt.','error'));});
}
print.addEventListener('click',()=>window.print());

const savePdf=document.getElementById('save-pdf');
if(savePdf){
  const sync=()=>{savePdf.disabled=print.disabled;};
  new MutationObserver(sync).observe(print,{attributeFilter:['disabled']});
  sync();
  savePdf.onclick=async()=>{
    if(accountChanged||print.disabled)return;
    savePdf.disabled=true;
    try{
      const {downloadPages}=await import('/zisa-pagina-pdf.js');
      await downloadPages(pages.querySelectorAll('.sheet'),document.title,0,()=>!accountChanged);
    }catch(error){alert(error.message);}
    finally{sync();}
  };
  const action=new URLSearchParams(location.search).get('actie');
  if(action){
    history.replaceState(null,'',location.pathname);
    const ready=()=>{
      if(print.disabled||accountChanged)return;
      observer.disconnect();
      (action==='pdf'?savePdf:print).click();
    };
    const observer=new MutationObserver(ready);
    observer.observe(print,{attributeFilter:['disabled']});
    ready();
  }
}
