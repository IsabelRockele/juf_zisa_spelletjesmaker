(()=>{
 const aside=document.querySelector('aside.panel');
 const pickers=[...aside.querySelectorAll('.exercise-picker')];
 const tip=aside.querySelector('.mg-tip');
 if(tip)tip.textContent='Klik op een titel om de oefening te kiezen en het voorbeeld te zien. Klik opnieuw om ze weg te laten. Je kunt verschillende graden combineren.';
 const qty=g=>g.querySelector('input[id^="count-"]');
 const garden=['garden','paddock','playground','schoolyard','terrace','market'];
 function example(key,changed){
   const variant=garden.indexOf(key.replace(/^perimeter-/,''));
   if(variant>=0)return make(variant<3?'perimeterHedge':'perimeterCourtyard',{gridVariant:variant%3});
   const type=key.replace(/-([a-z])/g,(_,x)=>x.toUpperCase());
   if(type==='properties'&&(!selectedShapes('propertyShapes').length||!selectedPropertyConcepts().length))return;
   if(type==='perimeter'&&!selectedShapes('perimeterShapes').length)return;
   if(type==='area'&&!selectedShapes('areaShapes').length&&!$('#compositeArea').checked)return;
   if(type==='mirrorColor'&&!selectedMirrorPatterns().length)return;

   const opts={linesRecognize:'lineRecognizeOptions',linesDraw:'lineDrawOptions',anglesRecognize:'angleRecognizeOptions'};
   const choice=changed?.checked?changed.value:null;
   if(opts[type]&&choice)return make(type,{pool:[choice]});
   if(type==='draw'&&choice)return {...make(type),mode:choice};
   if(type==='mirrorColor'&&choice)return make(type,{pattern:choice});
   return make(type,type==='spacePlace'?{spaceVariant:12}:{});
 }
 function enlarge(title,caption,art){
   const dialog=document.createElement('dialog');
   dialog.className='mg-example-dialog';
   dialog.innerHTML='<form method="dialog"><strong></strong><button>Sluiten</button></form><p></p><div></div>';
   dialog.querySelector('strong').textContent=title;
   dialog.querySelector('p').textContent=caption;
   const copy=art.cloneNode(true);
   dialog.lastElementChild.append(copy);
   document.body.append(dialog);
   dialog.showModal();
   const resize=new ResizeObserver(()=>fit(copy));
   resize.observe(copy.parentElement);
   dialog.onclose=()=>{resize.disconnect();dialog.remove()};
   fit(copy);
 }
 function fit(art){
   const width=art.parentElement.clientWidth;
   if(width)art.style.zoom=Math.min(1,width/(178*96/25.4));
 }
 const sizing=new ResizeObserver(entries=>entries.forEach(({target})=>fit(target.firstElementChild)));
 function setup(group){
   const input=qty(group),key=input.id.slice(6);
   const count=input.closest('.type-count');
   const demo=document.createElement('div');
   demo.className='mg-example';
   demo.innerHTML='<strong></strong><p></p><div><div class="mg-paper" inert></div></div><button type="button">Vergroot voorbeeld</button>';
   group.append(demo);
   if(count)group.append(count);
   const [label,caption,frame,button]=demo.children;
   const art=frame.firstElementChild;
   const title=group.querySelector('.group-title').textContent;
   const multi=['draw','lines-recognize','lines-draw','angles-recognize'].includes(key);
   if(multi)group.querySelector('.group-title').insertAdjacentHTML('afterend','<div class="mg-select-hint">Kies één of meer mogelijkheden.</div>');
   button.onclick=()=>enlarge(title,caption.textContent||group.querySelector(':scope > div.mini')?.textContent||'',art);
   sizing.observe(frame);
   if(!input.getAttribute('aria-label'))input.setAttribute('aria-label','Aantal voor '+title);
   function refresh(changed){
     if(!group.classList.contains('selected')||group.hidden)return;
     const ex=example(key,changed);
     const unchosen=multi&&!group.querySelector('input[type=checkbox]:checked');
     frame.hidden=button.hidden=!ex;
     if(!ex){
       label.textContent='Maak eerst je keuze';
       caption.textContent=key==='properties'?'Kies minstens één figuur en één eigenschap.':'Duid hierboven minstens één mogelijkheid aan.';
       art.replaceChildren();return;
     }
     const saved=state.solutionMode;
     const solved=!key.startsWith('space')&&!key.endsWith('Help')&&!key.endsWith('-help');
     try{
       state.solutionMode=solved;
       art.innerHTML=renderEx(ex,0);
     }finally{state.solutionMode=saved}
     art.querySelectorAll('.editbar,.no-print,h3').forEach(el=>el.remove());
     art.querySelectorAll('[contenteditable]').forEach(el=>el.removeAttribute('contenteditable'));
     const prompt=art.querySelector('.prompt');
     const hint=group.querySelector(':scope > div.mini');
     const text=prompt?.textContent.trim()||'';
     if(key==='spacePlace'&&hint)hint.textContent=text;
     caption.textContent=hint?.textContent.trim()===text?'':text;
     if(prompt&&!prompt.querySelector('img,svg,input,br,b,strong,span'))prompt.remove();
     else if(prompt)caption.textContent='';
     label.textContent=unchosen?'Voorbeeld · maak nog je keuze':solved?'Voorbeeld met oplossing':'Voorbeeld op het werkblad';
     fit(art);
   }
   new MutationObserver(refresh).observe(group,{attributes:true,attributeFilter:['class','hidden']});
   group.addEventListener('change',e=>{if(e.target!==input)refresh(e.target)});
   group.querySelector('.mg-directions')?.addEventListener('click',refresh);
   if(group.classList.contains('selected'))refresh();
 }
 for(const group of pickers){
   if(!group.matches('.junior-picker'))setup(group);
   else{
     const modes=group.querySelector('.jr-modes');
     if(modes.children.length>1)modes.insertAdjacentHTML('beforebegin','<strong class="mg-mode-label">Wat wil je oefenen?</strong>');


   }
 }
 // Eén uitlegkader per reeks. Laat de instelling bij de eerste open keuze staan.
 function sharedHelp(id,types,description){
   const label=document.getElementById(id).closest('label');
   const groups=types.map(t=>document.getElementById('count-'+t).closest('.exercise-picker'));
   label.lastChild.textContent=description;
   const update=()=>{
     const first=groups.find(g=>!g.hidden&&g.classList.contains('selected'));
     label.hidden=!first;
     if(first&&label.parentElement!==first)first.querySelector('.mg-example').before(label);
   };
   const observer=new MutationObserver(update);
   groups.forEach(g=>observer.observe(g,{attributes:true,attributeFilter:['class','hidden']}));
   update();
 }
 sharedHelp('spaceHelp',SpaceExercises.types,' Uitleg over plaats en richting toevoegen (één keer per leerjaar)');
 sharedHelp('viewpointHelp',['viewpointMatch','viewpointNumber'],' Uitleg over kijkplaatsen toevoegen (één keer per bundel)');

 // Koppel elke tip aan een concrete keuze die zichtbaar is in deze graad.
 const topics={
   sort:['Plat of ruimtelijk?', 'Juist of fout over groepen','Ruimtefiguren indelen'],
   flat:['Tangram met zeven stukken','Driehoeken indelen','Vierhoeken in verzamelingen'],
   perimeter:[null,'Zijden meten en de omtrek berekenen'],
   area:[null,'Oppervlakte in hokjes','Oppervlakte van een regelmatige veelhoek'],
   lines:['Overtrekken en zelf tekenen','Lijnstukken tot op de millimeter','Meetkundige notatie'],
   angles:['Hoeken ontdekken','Hoekgrootte vergelijken en meten','Hoeken noteren'],
   solids:['Vormen en ruimtefiguren benoemen','Onderdelen van een balk','Ontvouwingen herkennen'],
   views:['Plattegrond van de klas','Waar staat de kijker?','Kijklijnen en zichtbaarheid'],
   motion:['Wat is er veranderd?','Een figuur verschuiven'],
   circles:[null,'Cirkels tekenen met de passer','Regelmatige veelhoeken']
 };
 for(const panel of aside.querySelectorAll('.tab-panel')){
   const sources=[...panel.querySelectorAll('.junior-options[data-tip]')].reverse();
   if(!sources.length)continue;
   const details=document.createElement('details');
   details.className='mg-teaching';
   details.innerHTML='<summary>Tips voor in de klas</summary><div></div>';
   panel.append(details);
   const update=()=>{
     const seen=new Set(),body=details.lastElementChild;
     body.replaceChildren();
     for(const source of sources){
       const text=source.dataset.tip;
       const topic=topics[panel.dataset.panel]?.[Number(source.dataset.level)-1];
       const group=[...source.querySelectorAll('.exercise-picker:not([hidden])')].find(g=>!topic||g.querySelector('.group-title').textContent===topic);
       if(!group||seen.has(text))continue;
       seen.add(text);
       const title=document.createElement('strong'),p=document.createElement('p');
       title.textContent=group.querySelector('.group-title').textContent;
       p.textContent=text;
       body.append(title,p);
     }
     details.hidden=!seen.size;
     details.firstElementChild.textContent=seen.size===1?'Tip voor in de klas':'Tips voor in de klas';
   };
   const observer=new MutationObserver(update);
   for(const source of sources)observer.observe(source,{subtree:true,attributes:true,attributeFilter:['hidden']});
   update();
 }
 const add=document.querySelector('#generate');
 function summary(){
   const selected=pickers.filter(g=>!g.hidden&&g.closest('.tab-panel.active')&&+qty(g).value>0);
   add.textContent=selected.length>1?'Voeg '+selected.length+' oefensoorten toe aan bundel':'Voeg toe aan bundel';
 }
 new MutationObserver(summary).observe(aside,{subtree:true,attributes:true,attributeFilter:['class','hidden']});
 aside.addEventListener('input',summary);
 summary();
})();
