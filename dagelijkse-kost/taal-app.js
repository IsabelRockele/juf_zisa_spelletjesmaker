'use strict';
function hintContent(model,text){const h=model.hintStructure;if(!h)return TaalGenerator.esc(text);const e=TaalGenerator.esc;return '<ol class="hint-steps">'+h.steps.map(step=>'<li>'+e(step)+'</li>').join('')+'</ol><div class="hint-example"><b>Voorbeeld</b>'+h.example.map(([label,value])=>'<div><strong>'+e(label)+':</strong> <span>'+e(value)+'</span></div>').join('')+'</div><p class="hint-note">'+e(h.note)+'</p>'}
(() => {
const ontdek=location.pathname.includes('/ontdek/taalsystematiek/');
const D=TaalData,G=TaalGenerator,$=id=>document.getElementById(id),storage='zisa-taalsystematiek-v1';
const taskLevels={'punct-period-question':'support','punct-interrogative-word':'support','punct-interrogative-link':'basic','punct-interrogative-complete':'basic','punct-interrogative-picture':'challenge','punct-question-match':'support','punct-question-kind':'support','punct-question-picture':'basic','punct-question-write':'challenge','punct-kind':'support','punct-rewrite':'support','punct-sort':'basic','punct-picture':'basic','punct-transform':'challenge','article-word':'basic','rhyme-match':'support','rhyme-color':'support','rhyme-find':'basic','rhyme-fill':'basic','rhyme-write':'challenge','punct-find':'support','tell-recognize':'support','punct-fill':'basic','punct-complete':'basic','tell-complete':'basic','tell-words':'basic','punct-write':'challenge','tell-picture':'challenge'};
Object.assign(taskLevels,Object.fromEntries(D.types.filter(t=>t.level).map(t=>[t.id,t.level])));
const availableType=t=>t.id!=='article-find';
const choiceKey=(type,level)=>type+':'+level;
const hasType=type=>[...selected].some(key=>key.split(':')[0]===type);
const defaults={title:'Mijn taalbundel',font:'arial',fontSize:14,lineType:'type3',lineHeight:'klein',hints:true,symbols:true,newPage:false};let state={settings:{...defaults},items:[]},selected=new Set(['article-word:basic']),renderToken=0,renderPromise=Promise.resolve(),busy=false;
const limit=(type,item)=>['punct-picture','punct-question-picture'].includes(type)?TaalPunctuation.picturePool(item?.articleTheme).length:type.startsWith('dimin-')?TaalGrammar.diminPool(item?.diminEndings,item?.articleTheme).length:TaalGrammar.limits[type]||TaalWordClasses.limits[type]||({ 'tell-recognize':12,'tell-complete':8,'tell-words':8,'tell-picture':12,'rhyme-match':12,'rhyme-color':12,'rhyme-find':8,'rhyme-fill':8,'rhyme-write':12,'punct-kind':18,'punct-rewrite':18,'punct-sort':6,'punct-transform':8,'punct-interrogative-word':6,'punct-interrogative-link':6,'punct-interrogative-complete':6,'punct-interrogative-picture':1,'punct-question-match':4,'punct-question-kind':4,'punct-question-write':4,'punct-period-question':12,'punct-find':18,'punct-fill':18,'punct-complete':18,'punct-write':12,'article-text':8,'scene':10,'write':4,'capital-choice':8,'noun-pictures':TaalData.nouns.filter(n=>n.image).length,'article-find':12,'noun-find':12,'capital-find':12,'capital-fix':12,'noun-sort':9}[type]||24);
const fonts={nunito:'Nunito',arial:'Arial',comic:'"Comic Sans MS"',georgia:'Georgia'};
function helpOverride(value){
 return typeof value==='string'?value.trim().slice(0,800):null;
}
function validate(v){if(!v||!Array.isArray(v.items)||v.items.length>60)throw Error('Dit is geen geldige taalbundel (maximaal 60 opdrachten).');const s=v.settings||{};return{settings:{title:String(s.title||defaults.title).slice(0,70),font:Object.hasOwn(fonts,s.font)?s.font:'arial',fontSize:[14,16,18,20,22].includes(+s.fontSize)?+s.fontSize:14,lineType:/^type[1-7]$/.test(s.lineType)?s.lineType:'type3',lineHeight:s.lineHeight==='middel'?'middel':'klein',hints:s.hints!==false,symbols:s.symbols!==false,newPage:s.newPage===true},items:v.items.map((x,i)=>{if(!D.types.some(t=>t.id===x.type)||!Object.hasOwn(D.levels,x.level))throw Error('Onbekende opdracht in dit bestand.');return{id:'item-'+i+'-'+Date.now(),type:x.type,level:taskLevels[x.type]||x.level,count:x.type==='scene'&&!x.sceneMode?6:Math.max(1,Math.min(limit(x.type,x),Math.floor(+x.count)||6)),diminEndings:TaalGrammar.normalizeEndings(x.diminEndings),hintOverride:helpOverride(x.hintOverride),exampleOverride:helpOverride(x.exampleOverride),alphabetErrorMode:['distinct','same'].includes(x.alphabetErrorMode)?x.alphabetErrorMode:'mixed',alphabetHelp:x.alphabetHelp==='write'?'write':'show',sentenceKind:['statement','question','exclamation'].includes(x.sentenceKind)?x.sentenceKind:'all',articleTheme:['all',...Object.keys(TaalArticleTexts.themes)].includes(x.articleTheme)?x.articleTheme:'neutral',textIds:Array.isArray(x.textIds)?[...new Set(x.textIds)].filter(id=>TaalArticleTexts.entries.some(t=>t.id===id)).slice(0,8):[],sceneId:G.scenePool(x.articleTheme).some(scene=>scene.id===x.sceneId)?x.sceneId:'schooltuin',sceneMode:['words','both','sentences'].includes(x.sceneMode)?x.sceneMode:x.level==='challenge'?'sentences':'words',removed:Array.isArray(x.removed)?x.removed.filter(k=>typeof k==='string'&&/^(row-\d+|word-[a-z]+)$/.test(k)).slice(0,100):[],seed:Number.isInteger(x.seed)?x.seed>>>0:12345+i}})}}
function persist(){return;try{localStorage.setItem(storage,JSON.stringify(state))}catch{$('message').textContent='Automatisch bewaren lukt niet. Gebruik Bewaar samenstelling.'}}
function fillSettings(){for(const key of ['title','font','fontSize','lineHeight'])$(key).value=state.settings[key];$('hints').checked=state.settings.hints;$('symbols').checked=state.settings.symbols;$('newPage').checked=state.settings.newPage;renderLines()}
function renderLines(){const labels=['Klassieke hulplijnen','Vier lijnen','Kleurlijnen','Grijs-blauw','Sterke kleuren','Enkele lijn','Dubbele lijn'];$('lineTypes').replaceChildren();labels.forEach((label,i)=>{const b=document.createElement('button');b.className='line-choice';b.setAttribute('aria-pressed',state.settings.lineType==='type'+(i+1));b.innerHTML=`<canvas width="180" height="66" aria-hidden="true"></canvas>${label}`;SpellingSchrijflijnen.tekenCanvas(b.firstChild,'type'+(i+1),'klein');b.onclick=()=>{state.settings.lineType='type'+(i+1);renderLines();changed()};$('lineTypes').append(b)})}
function taskName(type,kind){
 return type.id==='punct-picture'&&kind&&kind!=='all'?'Schrijf een zin bij een prent':type.name;
}
function matchesSentenceKind(type,kind){
 if(kind==='all'||['punct-write','punct-picture'].includes(type))return true;
 if(type.startsWith('tell-'))return kind==='statement';
 return (type.startsWith('punct-interrogative-')||type==='punct-transform')&&kind==='question';
}
$('sentenceKind').onchange=()=>{
 for(const key of selected){
  if(!matchesSentenceKind(key.split(':')[0],$('sentenceKind').value))selected.delete(key);
 }
 $('add').textContent='＋ Voeg '+(selected.size||'')+' opdrachten toe';
 catalog();
};
function catalogChoices(topic){
 const levels=Object.keys(D.levels);
 const types=D.types.filter(t=>availableType(t)&&(topic==='Alle onderwerpen'||t.topic===topic)&&(topic!=='Soorten zinnen'||matchesSentenceKind(t.id,$('sentenceKind').value)));
 const topics=[...new Set(types.map(t=>t.topic))];
 return topics.flatMap(name=>levels.flatMap(level=>types
  .filter(t=>t.topic===name&&(!taskLevels[t.id]||taskLevels[t.id]===level))
  .map(t=>({t,level}))));
}
const catalogLevels=new Map();
$('catalogLevel').onchange=()=>{
 catalogLevels.set($('topic').value,$('catalogLevel').value);
 catalog();
};
$('articleTheme').onchange=updateSceneOptions;
function catalog(){
 let topic='';
 $('catalog').replaceChildren();
 const activeTopic=$('topic').value;
 $('sentenceKindOptions').hidden=activeTopic!=='Soorten zinnen';
 $('alphabetHelpOptions').hidden=activeTopic!=='Alfabetiseren';
 const activeLevel=catalogLevels.get(activeTopic)||'all';
 $('catalogLevel').value=activeLevel;
 const choices=catalogChoices(activeTopic).filter(({level})=>activeLevel==='all'||level===activeLevel);
 if(!choices.length)$('catalog').textContent='Bij dit niveau zijn er geen oefeningen in dit tabblad.';
 for(const {t,level} of choices){
  if(t.topic!==topic){
   topic=t.topic;
   const h=document.createElement('h3');
   h.className='topic-label';
   h.textContent=topic;
   $('catalog').append(h);
  }
  const key=choiceKey(t.id,level),label=document.createElement('label');label.className='choice';const check=document.createElement('input');check.type='checkbox';check.dataset.dailyChoice=key;check.checked=selected.has(key);check.onchange=()=>{check.checked?selected.add(key):selected.delete(key);$('add').textContent='＋ Voeg '+(selected.size||'')+' opdrachten toe';updateSceneOptions()};const text=document.createElement('span');const description=G.model({type:t.id,level,count:2,seed:123,sentenceKind:activeTopic==='Soorten zinnen'?$('sentenceKind').value:'all'},defaults,false).instruction;text.innerHTML=G.esc(taskName(t,activeTopic==='Soorten zinnen'?$('sentenceKind').value:'all'))+'<span class="task-level">'+G.esc(D.levels[level].symbol+' '+D.levels[level].name)+'</span><small>'+G.esc(description)+'</small>';label.append(check,text);$('catalog').append(label)}updateSceneOptions()}
function updateSceneOptions(){$('alphabetErrorOptions').hidden=!hasType('alphabet-error');$('diminOptions').hidden=![...selected].some(key=>key.startsWith('dimin-'));$('sceneOptions').hidden=!hasType('scene');const theme=$('articleTheme').value,select=$('sceneSelect'),scenes=G.scenePool(theme);
if(select.dataset.theme!==theme){
 select.replaceChildren(...scenes.map(scene=>new Option(scene.name,scene.id)));
 select.dataset.theme=theme;
}
const scene=scenes.find(x=>x.id===select.value)||scenes[0];
$('sceneThumb').src=scene.image;
$('sceneThumb').alt=scene.name}
$('sceneSelect').onchange=updateSceneOptions;

function bundle(){const root=$('bundle');root.replaceChildren();state.items.forEach((item,i)=>{const t=D.types.find(t=>t.id===item.type),l=D.levels[item.level],row=document.createElement('div');row.className='bundle-item';row.innerHTML=`<span class="badge">${i+1}</span><div class="item-text"><b>${G.esc(taskName(t,item.sentenceKind))}</b><small>${l.symbol} ${l.name}${item.type.startsWith('dimin-')?' · '+TaalGrammar.normalizeEndings(item.diminEndings).map(e=>'-'+e).join(', '):''} · ${item.count} ${item.type==='noun-sort'?'woorden':'vragen'}${item.removed?.length?' · '+item.removed.length+' verwijderd':''}</small></div>`;for(const [label,title,action,disabled]of [['↑','Verplaats omhoog',()=>move(i,-1),i===0],['↓','Verplaats omlaag',()=>move(i,1),i===state.items.length-1],['+','Voeg een vraag toe',()=>addQuestion(item),false],['↻','Andere woorden',()=>{item.seed=seed();item.removed=[];if(item.type==='article-text')pickTexts(item);changed()},false],['×','Verwijder opdracht',()=>{state.items.splice(i,1);changed()},false]]){const b=document.createElement('button');b.textContent=label;b.setAttribute('aria-label',title+' '+(i+1));b.title=title;b.disabled=disabled;b.onclick=action;row.append(b)}if(item.type==='scene'){const options=document.createElement('div');options.className='bundle-scene-options';for(const field of ['sceneId','sceneMode']){const label=document.createElement('label');label.textContent=field==='sceneId'?'Zoekprent':'Opdracht';const select=document.createElement('select');const choices=field==='sceneId'?G.scenePool(item.articleTheme).map(x=>[x.id,x.name]):[['words','Woorden met lidwoord'],['both','Woorden + één uitdagingszin'],['sentences','Zinnen schrijven']];for(const [value,text]of choices){const option=document.createElement('option');option.value=value;option.textContent=text;select.append(option)}select.value=item[field]||choices[0][0];select.onchange=()=>{item[field]=select.value;item.removed=[];changed()};label.append(select);options.append(label)}row.append(options)}root.append(row)});$('summary').textContent=state.items.length?`${state.items.length} opdracht${state.items.length===1?'':'en'} in jouw bundel.`:'Nog geen opdrachten toegevoegd.';for(const id of ['pdf','answerPdf','print','save','clear'])$(id).disabled=!state.items.length||busy}
function pickTexts(item){const used=new Set(state.items.filter(x=>x.type==='article-text').flatMap(x=>x.textIds||[]));const pool=G.shuffle(TaalArticleTexts.pool(item.articleTheme),G.rng(item.seed));item.textIds=[...pool.filter(t=>!used.has(t.id)),...pool.filter(t=>used.has(t.id))].slice(0,item.count).map(t=>t.id)}
function questionCount(item){
 const blocks=G.model(item,state.settings,false).blocks;
 const keys=new Set(blocks.flatMap(block=>[...block.matchAll(/data-question-key="([^"]+)"/g)].map(match=>match[1])));
 return keys.size||blocks.length;
}
function addQuestion(item){
 if(item.removed?.length){
  item.removed.pop();
  changed();
  return;
 }
 const current=questionCount(item);
 for(let count=item.count+1;count<=limit(item.type,item);count++){
  const candidate={...item,count};
  if(item.type==='article-text'){
   const pool=TaalArticleTexts.pool(item.articleTheme);
   const selected=item.textIds?.length?item.textIds:G.shuffle(pool,G.rng(item.seed)).slice(0,item.count).map(text=>text.id);
   const available=G.shuffle(pool.filter(text=>!selected.includes(text.id)),G.rng(item.seed+count));
   candidate.textIds=[...selected,...available.slice(0,count-selected.length).map(text=>text.id)];
  }
  if(questionCount(candidate)<=current)continue;
  Object.assign(item,candidate);
  changed();
  return;
 }
 const message='Alle beschikbare vragen voor deze opdracht staan al in de bundel. Voeg eventueel een nieuwe opdracht toe.';
 $('exportStatus').textContent=message;
 $('message').textContent=message;
}
function seed(){return crypto.getRandomValues(new Uint32Array(1))[0]}
function move(i,d){[state.items[i],state.items[i+d]]=[state.items[i+d],state.items[i]];changed()}
function changed(){persist();bundle();renderPromise=renderPreview()}
async function waitImages(root){await Promise.all([...root.querySelectorAll('img')].map(img=>img.complete?(img.naturalWidth?Promise.resolve():Promise.reject(Error('Een afbeelding ontbreekt: '+img.getAttribute('src')))):new Promise((ok,no)=>{img.onload=ok;img.onerror=()=>no(Error('Een afbeelding ontbreekt: '+img.getAttribute('src')))})))}
function selectedItems(){return state.items.filter(x=>$('filter').value==='all'||x.level===$('filter').value)}
function styleSupportTips(root,item){if(item.level!=='support')return;for(const tip of root.querySelectorAll('.support-note,.example')){tip.classList.add('lesson-tip');const label=document.createElement('strong');const emphasis=document.createElement('em');emphasis.textContent=item.type.startsWith('punct-')&&tip.classList.contains('example')?'Voorbeeld: ':'Tip: ';label.append(emphasis);tip.prepend(label);if(['capital-find','capital-choice'].includes(item.type)&&tip.classList.contains('support-note')&&tip.parentElement===root){const sentence=root.querySelector('p');if(sentence){tip.classList.add('inline-tip');sentence.append(document.createTextNode(' '),tip)}}}}
function drawMatchSolutions(root){const ns='http://www.w3.org/2000/svg';for(const group of root.querySelectorAll('.match-solved')){const box=group.getBoundingClientRect();const svg=document.createElementNS(ns,'svg');svg.classList.add('match-lines');svg.setAttribute('viewBox','0 0 '+box.width+' '+box.height);svg.setAttribute('aria-label','Verbindingen tussen de juiste woordparen');for(const left of group.querySelectorAll('[data-match-left]')){const right=[...group.querySelectorAll('[data-match-right]')].find(el=>el.dataset.matchRight===left.dataset.matchLeft);if(!right)continue;const a=left.getBoundingClientRect(),b=right.getBoundingClientRect(),line=document.createElementNS(ns,'line');for(const [key,value]of Object.entries({x1:a.left+a.width/2-box.left,y1:a.top+a.height/2-box.top,x2:b.left+b.width/2-box.left,y2:b.top+b.height/2-box.top}))line.setAttribute(key,value);svg.append(line)}group.append(svg)}}

          window.DagelijkseTaalBron = {
            async generate(){
              state.items=[];
              $('add').click();
              await renderPromise;
              return state.items.length;
            },
            config: id => {
              const item = state.items.find(entry => entry.id === id);
              return item ? structuredClone({item, settings: state.settings}) : null;
            },
            render: (host, config) => pages(host, [config.item], false, config.settings)
          };
          async function pages(host,items,solutions,settings){
await document.fonts.ready;const s={...settings};host.style.setProperty('--worksheet-font',fonts[s.font]);host.style.setProperty('--worksheet-size',s.fontSize+'pt');let pageNo=0,page,body;const all=[],shownHints=new Set();
function newPage(){page=document.createElement('article');page.className='page';page.innerHTML='<header><span class="sheet-brand">JUF ZISA · TAALSYSTEMATIEK'+(solutions?' · OPLOSSINGEN':'')+'</span><h2>'+G.esc(s.title)+'</h2>'+(solutions?'':'<div class="identity"><span>Naam: __________________________</span><span>Datum: ______________</span></div>')+'</header><div class="page-body"></div><footer><span>Taalsystematiek'+(solutions?' · Antwoorden en beoordelingshulp':'')+'</span><span>Blad '+(++pageNo)+'</span></footer>';host.append(page);all.push(page);body=page.querySelector('.page-body')}
for(const item of items){const type=D.types.find(t=>t.id===item.type),m=G.model(item,s,solutions);if(!m.blocks.length)continue;const hintKey=item.type==='scene'?'noun':item.type.startsWith('punct-interrogative-')?'interrogative':item.type.startsWith('punct-question-')?'question':item.type.split('-')[0];const lessonHints={article:'De, het en een zijn lidwoorden. Ze staan bij een zelfstandig naamwoord: de bal, het boek, een kat. Als je iets voor het eerst noemt, kun je een gebruiken. Daarna kun je er met de of het naar verwijzen.',noun:'Een zelfstandig naamwoord noemt een persoon, dier of ding. Je kunt er meestal de, het of een voor zetten: de juf, de hond, het boek.',capital:'Een zin begint met een hoofdletter. Namen van mensen, dieren en plaatsen krijgen ook een hoofdletter. Dagen schrijf je met een kleine letter.'};const showHint=s.hints&&!shownHints.has(hintKey)&&!!m.hint;const lessonHint=lessonHints[hintKey]||m.hint;if(showHint)shownHints.add(hintKey);const intro=continuation=>{const el=document.createElement('div');el.className='exercise-intro';if(!continuation&&showHint)el.dataset.editableHint='';if(!continuation&&m.example)el.dataset.editableExample='';el.innerHTML=(!continuation&&showHint&&item.hintOverride!==''?'<div class="hint" data-lesson="'+G.esc(hintKey)+'"><b>Onthoud</b><br>'+(typeof item.hintOverride==='string'?G.esc(item.hintOverride):hintContent(m,lessonHint))+'</div>':'')+'<p class="exercise-heading">'+(s.symbols?'<span class="level-mark">'+D.levels[item.level].symbol+'</span>':'')+(state.items.indexOf(item)+1)+'. '+G.esc(taskName(type,item.sentenceKind))+(continuation?' · vervolg':'')+'</p><p class="instruction">'+G.esc(m.instruction)+'</p>'+(!continuation&&m.example&&item.exampleOverride!==''?'<div class="example">'+(typeof item.exampleOverride==='string'?G.esc(item.exampleOverride):m.exampleHtml||G.esc(m.example))+'</div>':'');styleSupportTips(el,item);return el};
if(!body||s.newPage)newPage();let heading=intro(false);heading.dataset.itemId=item.id;body.append(heading);let first=true;
for(const html of m.blocks){const holder=document.createElement('div');holder.innerHTML=html;const block=holder.firstElementChild;styleSupportTips(block,item);block.dataset.itemId=item.id;body.append(block);await waitImages(block);if(block.getBoundingClientRect().bottom>body.getBoundingClientRect().bottom-4){block.remove();if(first)heading.remove();newPage();if(first){heading=intro(false);heading.dataset.itemId=item.id;body.append(heading)}body.append(block);if(block.getBoundingClientRect().bottom>body.getBoundingClientRect().bottom-4)throw Error('Deze opdracht past niet. Kies een kleinere letter of minder schrijfruimte.')}SpellingSchrijflijnen.tekenAlle(block);drawMatchSolutions(block);first=false}
}for(const intro of host.querySelectorAll('.exercise-intro'))SpellingSchrijflijnen.tekenAlle(intro);return all}
function addHelpControls(head,item){
 for(const [kind,label,selector] of [['Hint','Onthoudkader','.hint'],['Example','Tip of voorbeeld','.example']]){
  if(!Object.hasOwn(head.dataset,'editable'+kind))continue;
  const property=kind.toLowerCase()+'Override';
  const box=head.querySelector(selector);
  const toolbar=document.createElement('span');
  toolbar.className='help-controls no-print';
  const button=(symbol,title,action)=>{
   const b=document.createElement('button');
   b.type='button';
   b.textContent=symbol;
   b.title=title;
   b.setAttribute('aria-label',title);
   b.onclick=action;
   toolbar.append(b);
  };
  if(box&&kind==='Example'&&item.type.startsWith('alphabet-')){
   const select=$('alphabetHelp').cloneNode(true);
   select.removeAttribute('id');
   select.className='preview-alphabet-help';
   select.setAttribute('aria-label','Hulp bij alfabetiseren');
   select.value=item.alphabetHelp||'show';
   select.hidden=true;
   select.onchange=()=>{
    item.alphabetHelp=select.value;
    item.exampleOverride=null;
    changed();
   };
   button('✎','Hulp bij alfabetiseren kiezen',()=>{
    select.hidden=!select.hidden;
    if(!select.hidden)select.focus();
   });
   toolbar.append(select);
   button('−',label+' verwijderen',()=>{item[property]='';changed()});
  }else if(box){
   const originalText=box.innerText.replace(/^(?:Onthoud|Tip:|Voorbeeld:)\s*/,'').trim();
   button('✎',label+' bewerken',()=>{
    const text=prompt(label+' aanpassen',item[property]??originalText);
    if(text===null)return;
    item[property]=helpOverride(text);
    changed();
   });
   button('−',label+' verwijderen',()=>{item[property]='';changed()});
  }
  if(typeof item[property]==='string')button('↺',label+' herstellen',()=>{item[property]=null;changed()});
  (box||head.querySelector('.exercise-heading')).append(toolbar);
 }
}
function addPreviewControls(preview){for(const head of preview.querySelectorAll('.exercise-intro')){const item=state.items.find(x=>x.id===head.dataset.itemId);if(!item)continue;addHelpControls(head,item);const b=document.createElement('button');b.className='question-add no-print';b.textContent='＋';b.title='Voeg één vraag toe aan deze opdracht';b.setAttribute('aria-label',b.title);b.onclick=()=>addQuestion(item);head.append(b)}for(const unit of preview.querySelectorAll('[data-question-key]')){if(unit.querySelector('[data-question-key]'))continue;const item=state.items.find(x=>x.id===unit.closest('[data-item-id]').dataset.itemId);if(!item)continue;const b=document.createElement('button');b.className='question-remove no-print';b.textContent='−';b.title='Verwijder deze vraag';b.setAttribute('aria-label',b.title);b.onclick=()=>{item.removed||=[];item.removed.push(unit.dataset.questionKey);changed()};unit.append(b)}}
async function renderPreview(){const token=++renderToken,host=document.createElement('div');host.className='export-host';document.body.append(host);$('exportStatus').textContent='Voorbeeld wordt opgebouwd…';try{const items=selectedItems();await pages(host,items,$('answers').checked,state.settings);if(token!==renderToken)return;const preview=$('preview');preview.replaceChildren();preview.style.setProperty('--worksheet-font',fonts[state.settings.font]);preview.style.setProperty('--worksheet-size',state.settings.fontSize+'pt');if(!items.length)preview.innerHTML='<div class="empty">Nog geen opdrachten voor deze selectie. Voeg links opdrachten toe.</div>';else while(host.firstChild)preview.append(host.firstChild);if(ontdek)preview.querySelectorAll('.page').forEach(p=>p.classList.add('ontdek-watermarked'));addPreviewControls(preview);$('exportStatus').textContent=items.length?`${preview.querySelectorAll('.page').length} pagina’s in dit voorbeeld.`:''}catch(e){if(token===renderToken)$('exportStatus').textContent=e.message}finally{host.remove()}}
if (!location.pathname.includes("/ontdek/")) window.zisaBladPdf = antwoord => pdf(antwoord,true);
  async function pdf(solutions, alsBestand = false){if(busy)return;await renderPromise;if(busy)return;const items=selectedItems();if(!items.length){$('exportStatus').textContent='Kies eerst een selectie met opdrachten.';return}busy=true;bundle();document.querySelector('.builder').inert=true;const host=document.createElement('div');host.className='export-host';document.body.append(host);try{if(ontdek){if(!window.OntdekTrial)throw Error('De accountcontrole is nog niet klaar. Probeer het zo opnieuw.');window.OntdekTrial.requireAccount()}const list=await pages(host,items,solutions,state.settings);const doc=new jspdf.jsPDF({unit:'mm',format:'a4',orientation:'portrait'});for(let i=0;i<list.length;i++){$('exportStatus').textContent=`PDF maken: blad ${i+1} van ${list.length}…`;const canvas=await html2canvas(list[i],{scale:2,useCORS:true,backgroundColor:'#fff',logging:false});if(i)doc.addPage();doc.addImage(canvas.toDataURL('image/jpeg',.96),'JPEG',0,0,210,297)}if(ontdek)await window.OntdekTrial.authorizeDownload(list.length);if (alsBestand) { $('exportStatus').textContent=''; return doc.output('blob'); }
    doc.save('taalsystematiek-'+(solutions?'oplossingen':'werkbladen')+'.pdf');$('exportStatus').textContent=`${list.length} pagina’s gedownload.`}catch(e){$('exportStatus').textContent='Download mislukt. '+e.message}finally{host.remove();busy=false;document.querySelector('.builder').inert=false;bundle()}}
$('add').onclick=()=>{if(!selected.size){$('message').textContent='Kies eerst minstens één opdracht.';return}if(state.items.length+selected.size>60){$('message').textContent='Een bundel kan maximaal 60 opdrachten bevatten.';return}const theme=$('articleTheme').value;const diminEndings=[...document.querySelectorAll('input[name="diminEnding"]:checked')].map(e=>e.value);if([...selected].some(key=>key.startsWith('dimin-'))&&!TaalGrammar.diminPool(diminEndings,theme).length){$('message').textContent='Kies een aangeleerde uitgang waarvoor dit thema verkleinwoorden heeft.';return}for(const key of selected){const [type,level]=key.split(':');state.items.push({id:crypto.randomUUID(),type,level,diminEndings:[...diminEndings],count:Math.min(limit(type,{diminEndings,articleTheme:$('articleTheme').value}),+$('count').value),alphabetErrorMode:$('alphabetErrorMode').value,alphabetHelp:$('alphabetHelp').value,sentenceKind:$('topic').value==='Soorten zinnen'?$('sentenceKind').value:'all',articleTheme:$('articleTheme').value,sceneId:$('sceneSelect').value,sceneMode:$('sceneMode').value,removed:[],seed:seed()})}for(const item of state.items.slice(-selected.size))if(item.type==='article-text')pickTexts(item);$('message').textContent=`${selected.size} opdracht${selected.size===1?'':'en'} toegevoegd.`;changed()};const tabs=[...document.querySelectorAll('[role="tab"]')];function chooseTab(tab){$('topic').value=tab.dataset.topic;selected.clear();const level=catalogLevels.get(tab.dataset.topic)||'all';const first=catalogChoices(tab.dataset.topic).find(choice=>level==='all'||choice.level===level);if(first)selected.add(choiceKey(first.t.id,first.level));tabs.forEach(t=>{const active=t===tab;t.setAttribute('aria-selected',active);t.tabIndex=active?0:-1});$('catalog').setAttribute('aria-labelledby',tab.id);const strip=tab.parentElement;const left=tab.offsetLeft-strip.offsetLeft;if(left<strip.scrollLeft)strip.scrollLeft=left;else if(left+tab.offsetWidth>strip.scrollLeft+strip.clientWidth)strip.scrollLeft=left+tab.offsetWidth-strip.clientWidth;catalog();$('add').textContent='＋ Voeg toe aan mijn bundel'}for(const [i,tab]of tabs.entries()){tab.onclick=()=>chooseTab(tab);tab.onkeydown=e=>{let next;if(e.key==='ArrowRight'||e.key==='ArrowDown')next=(i+1)%tabs.length;else if(e.key==='ArrowLeft'||e.key==='ArrowUp')next=(i+tabs.length-1)%tabs.length;else if(e.key==='Home')next=0;else if(e.key==='End')next=tabs.length-1;else return;e.preventDefault();chooseTab(tabs[next]);tabs[next].focus()}}for(const id of ['title','font','fontSize','lineHeight','hints','symbols','newPage'])$(id).onchange=()=>{state.settings[id]=['hints','symbols','newPage'].includes(id)?$(id).checked:id==='fontSize'?+$(id).value:$(id).value;changed()};$('answers').onchange=$('filter').onchange=()=>{renderPromise=renderPreview()};$('clear').onclick=()=>{if(confirm('Alle opdrachten uit deze bundel verwijderen?')){state.items=[];changed()}};$('pdf').onclick=()=>pdf(false);$('answerPdf').onclick=()=>pdf(true);$('print').onclick=async()=>{if(ontdek)return pdf(false);await renderPromise;if(selectedItems().length)window.print()};$('save').onclick=()=>{const url=URL.createObjectURL(new Blob([JSON.stringify({version:1,...state},null,2)],{type:'application/json'}));const a=document.createElement('a');a.href=url;a.download='taalbundel-samenstelling.json';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000)};$('load').onchange=async e=>{const file=e.target.files[0];if(!file)return;try{if(file.size>200000)throw Error('Dit bestand is te groot.');const incoming=validate(JSON.parse(await file.text()));if(state.items.length&&!confirm('De huidige samenstelling vervangen door dit bestand?'))return;state=incoming;fillSettings();changed();$('message').textContent='Samenstelling geopend.'}catch(err){$('message').textContent='Openen lukt niet. '+err.message}finally{e.target.value=''}};
try{const saved=null;if(saved)state=validate(JSON.parse(saved))}catch{$('message').textContent='De vorige samenstelling kon niet worden geopend.'}try{if(localStorage.getItem(storage+'-layout')!=='3'){state.settings.fontSize=14;state.settings.font='arial';localStorage.setItem(storage+'-layout','3');persist()}}catch{}catalog();fillSettings();bundle();renderPromise=renderPreview();window.TaalApp={getState:()=>structuredClone(state),validate,ready:()=>renderPromise,load:v=>{state=validate(v);fillSettings();changed();return renderPromise},pages};
})();
