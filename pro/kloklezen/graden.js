document.addEventListener('DOMContentLoaded',()=>{
 const $=q=>document.querySelector(q), all=q=>[...document.querySelectorAll(q)];
 const tabs=$('#sidebarTabs'),hint=$('.tabs-scroll-hint');
 const names=['Alle graden','1ste graad','2de graad','3de graad'];
 const startToon=KlokStart.init(); const duurToon=TijdEnDuur.init(); const parts={duurplus:'Tijd en duur',start:'Klok ontdekken',klok:'Klok lezen',tijdsduur:'Kort of lang',tijdverschil:'Tijdsverschil',verbinden:'Verbinden',ordenen:'Dagdelen',rangschikken:'Rangschikken',maateenheden:'Maateenheden',schrijven:'Schrijven',begrippen:'Begrippen'};
 const menu=document.createElement('div');menu.id='g-keuze';
 menu.innerHTML='<div class="g-rij" role="group" aria-label="Graad">'+[1,2,3,0].map(g=>'<button data-g="'+g+'">'+names[g]+'<small>Leerjaar '+(g?(2*g-1)+' en '+2*g:'1 tot 6')+'</small></button>').join('')+'</div><p>Weergave <span class="g-stand"><button>Scrollen</button><button>Alle knoppen</button></span></p>';
 tabs.before(menu);
 const groep=naam=>all('input[name="'+naam+'"]');
 const veld=(naam,v)=>groep(naam).find(e=>e.value===v);
 const kaart=naam=>groep(naam)[0].closest('.config-kaart');
 const weg=(e,on)=>e.classList.toggle('kg-weg',on);
 const event=e=>e.dispatchEvent(new Event('change',{bubbles:true}));
 function mark(e,on){
   e.checked=on;e.closest('.checkbox-chip,.radio-chip')?.classList.toggle('geselecteerd',on);
 }
 function radio(naam,v){
   for(const e of groep(naam))mark(e,e.value===v);
   event(veld(naam,v));
 }
 function benoem(naam,titel,labels){
   const el=kaart(naam);el.querySelector('.kaart-titel').textContent=titel;
   el.classList.add('kg-opties');
   groep(naam).forEach((input,i)=>{
     const chip=input.closest('.radio-chip');chip.lastChild.textContent=labels[i][0];
     let klein=document.createElement('small');klein.textContent=labels[i][1];chip.append(klein);
   });
 }
 weg(kaart('klokLeerjaar'),true);
 const invul=$('#kaart-invulmethode'), tijd=$('#kaart-tijdnotatie'), hulp=$('#kaart-hulpmiddelen');
 const schrijf=document.createElement('label');
 schrijf.className='ks-schrijf';
 schrijf.innerHTML='Hoe schrijven ze de tijd in de zin?<select id="ks-manier"><option value="taal">Half 4 · kwart over 3</option><option value="recht">3 uur 30 · 3 uur 15</option></select>';
 invul.append(schrijf);
 invul.querySelector('.kaart-titel').textContent='Hoe noteren de kinderen het uur onder de klok?';
 invul.after(tijd);
 tijd.querySelector('.kaart-titel').textContent='Hoeveel wekkers vullen ze in?';
 hulp.querySelector('.kaart-titel').textContent='Hulpmiddelen';
 const voorbeelden=hulp.querySelector('.voorbeeld-keuzes');
 const extra=document.createElement('div');
 extra.className='kaart-titel kg-extra';
 extra.textContent='Welke extra hulp wil je geven?';
 voorbeelden.children[1].after(extra);
 hulp.querySelector('.voorbeeld-uitleg').textContent='Kies de rand en de kleuren bovenaan bij Klokstijl. Bij de kleurbogen vervallen de extra cijfers en de voor/over-hulp.';
 const toonWekkers=()=>weg(tijd,veld('invulmethode','analoog').checked);
 groep('invulmethode').forEach(e=>e.addEventListener('change',toonWekkers));
 benoem('tvLeerjaar','Hoe wil je de tijdsduur oefenen?',[
 ['Uren en minuten','Met wijzers of digitale wekkers'],
 ['Minuten op de wijzerklok','Met of zonder uurbrug • 09:48 tot 10:13'],
 ['Met seconden','Bijvoorbeeld 10:58:42 tot 11:02:15']]);
 benoem('schrijfLeerjaar','Hoe schrijf je de tijd?',[
 ['In cijfers en woorden','08:15 = 8 uur 15 minuten = 8u15'],
 ['Met het dagdeel','17:30 = half 6 ’s avonds']]);
 veld('digitaalNotatie','stopwatch').parentElement.lastChild.textContent='Digitale klok met seconden (04:35:47)';
 $('#numKlokken').closest('.config-kaart').querySelector('.kaart-titel').textContent='Aantal klokken';
 $('label[for="numKlokken"]').textContent='3 klokken per rij';
 $('#voegToeBtn').textContent='＋ Voeg toe aan bundel';
 const digitaal=veld('klokType','digitaal'), stopwatch=veld('digitaalNotatie','stopwatch');
 const chrono=document.createElement('button');chrono.type='button';chrono.className='kg-chrono';chrono.textContent='Stopwatch';
 digitaal.parentElement.after(chrono);

 function toonKlok(){
   const aan=digitaal.checked&&stopwatch.checked;
   chrono.setAttribute('aria-pressed','false');
   digitaal.parentElement.classList.toggle('geselecteerd',digitaal.checked);
   weg(stopwatch.parentElement,g===1||g===2);
 }
 chrono.onclick=()=>{
   $('.tab-duurplus').click();
   $('#td-groep').value=g===2?'Seconden en meten':'Rekenen met seconden';$('#td-groep').onchange();
   all('#td-keuze button').find(b=>b.textContent===TijdEnDuur.types[g===2?'timer':'minsec'][0]).click()
 };
 groep('klokType').forEach(e=>e.addEventListener('change',()=>{
   if(!digitaal.checked&&stopwatch.checked)radio('digitaalNotatie','24u');
   toonKlok();
 }));
 for(const i of [1,2,3])$('#maatNiveau'+i).closest('.config-kaart').querySelector('.kaart-titel').textContent=['','Basisomzettingen','Halfuren en kwartieren','Seconden'][i];
 const staat=new Map(),eerste=$('.tab-klok');
 let g=null;
 const prev=hint.querySelector('button'),next=hint.querySelector('button:last-child');
 prev.setAttribute('aria-label','Vorige onderdelen');next.setAttribute('aria-label','Volgende onderdelen');
 function pijlen(){prev.disabled=tabs.scrollLeft<2;next.disabled=tabs.scrollLeft+tabs.clientWidth>=tabs.scrollWidth-2}
 function focusTab(el){
  if(tabs.classList.contains('g-rooster')){tabs.scrollTo(0,0);return}
  const a=el.getBoundingClientRect(),b=tabs.getBoundingClientRect();
  if(a.left<b.left||a.right>b.right)tabs.scrollLeft+=a.left-b.left-(b.width-a.width)/2;
  pijlen();
 }
 function mode(rooster){
   tabs.classList.toggle('g-rooster',rooster);
   all('#g-keuze .g-stand button').forEach((b,i)=>b.setAttribute('aria-pressed',String(!!i===rooster)));
   try{localStorage.setItem('zisa.kloklezen.weergave',rooster?'rooster':'rij')}catch{}
   focusTab(tabs.querySelector('.active')||eerste);
 }
 all('#g-keuze .g-stand button').forEach((b,i)=>b.onclick=()=>mode(!!i));
 tabs.addEventListener('scroll',pijlen);new ResizeObserver(pijlen).observe(tabs);
 const toon=window.toonTab;
 window.toonTab=(k,b)=>{
  toon(k,b);
  for(const el of tabs.children)el.setAttribute('aria-pressed',String(b===el));
  $('#tab-'+k).scrollTop=0;
  if(tabs.classList.contains('g-rooster'))tabs.scrollTo({left:0,top:0,behavior:'instant'});
 };
 for(const [k,naam] of Object.entries(parts)){
   const t=$('.tab-'+k);t.textContent=naam;t.tabIndex=0;t.setAttribute('role','button');
   t.setAttribute('aria-controls','tab-'+k);
   if(k==='tijdverschil'||k==='schrijven')t.title=kaart(k==='schrijven'?'schrijfLeerjaar':'tvLeerjaar').querySelector('.kaart-titel').textContent;
   t.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();t.click()}};
 }
 KlokKleuren.kaarten('klok',voorbeelden,$('#gekleurdeHulpklok'));
 KlokKleuren.kaarten('verb',$('#verbStijlKeuzes'),$('#verbGekleurdeHulpklok'));
 const hulpUpdate=KlokHulp.init();
 const velden=all('.sidebar-content input,.sidebar-content select,.sidebar-content textarea');
 const bewaar=()=>velden.map(e=>[e,e.value,e.checked,e._aangepast]);
 const basis=bewaar();
 function wissel(n){
   if(g===n)return;
   if(g!==null)staat.set(g,{waarden:bewaar(),verb:$('#verbSectie2').style.display==='none'?1:2,tab:tabs.querySelector('.active')});
   g=n;document.body.dataset.graad=g;
   const oud=staat.get(g);
   const maat=$('#tab-maateenheden');
   for(const i of (g===3?[1,2,3]:g===2?[3,1,2]:[3,2,1]))maat.prepend($('#maatNiveau'+i).closest('.config-kaart'));
   for(const b of all('#g-keuze [data-g]'))b.setAttribute('aria-pressed',String(+b.dataset.g===g));
   weg($('.tab-tijdsduur'),g===2||g===3);
   for(const e of groep('tvLeerjaar'))weg(e.parentElement,g===1&&e.value!=='23'||g===2&&e.value==='56');
   weg(kaart('tvLeerjaar'),g===1);weg(kaart('schrijfLeerjaar'),g===1);
   weg($('.tab-duurplus'),g===1);weg($('.tab-start'),g===2||g===3);weg(chrono,g===1);
   weg(veld('rangNauwkeurigheid','1min').parentElement,g===1);
   weg($('#maatNiveau3').closest('.config-kaart'),g===1);weg($('#chip-begripSeconden'),g===1);
   const waarden=oud?.waarden||basis;
   const herstel=()=>{for(const [e,v,c,a] of waarden){
     if(['radio','checkbox'].includes(e.type))mark(e,c);else e.value=v;
     e._aangepast=a;
   }};
   herstel();
   if(!oud){
     mark($('#verbGekleurdeHulpklok'),g===1);
     radio('klokLeerjaar',['1','1','3','5'][g]);
     if(g>=2){
       for(const el of groep('moeilijkheid'))mark(el,el.value===(g===2?'5minuten':'minuut'));
       radio('rangNauwkeurigheid',g===2?'5min':'1min');
       for(const el of groep('maatzin'))mark(el,!!el.closest('#maatNiveau'+g));
       for(const el of groep('verbMoeilijkheid'))mark(el,el.value==='5minuten');
       if(g===3)mark($('#begripMetSeconden'),true);
       radio('digitaalNotatie','24u');
     }
     radio('tvLeerjaar',['23','23','4','56'][g]);
     radio('schrijfLeerjaar',g>=2?'3':'2');
   }
   for(const naam of ['tvLeerjaar','schrijfLeerjaar','begripOefening','verbWerkwijze','verbIndeling','invulmethode']){
     const el=$('[name="'+naam+'"]:checked')||$('#'+naam);if(el)event(el);
   }
   for(const id of ['gekleurdeHulpklok','verbGekleurdeHulpklok'])if($('#'+id))event($('#'+id));
   if(oud)herstel();
   event($('[name=digitaalNotatie]:checked'));
   if(oud)herstel();
   window.toonVerbSubTab(oud?.verb||1);
   for(const q of ['[name=verbMoeilijkheid]:checked','#duurStijl','#ordPer5min','#maatKolommen','#verb24aantalParen','[name=schrijfDagdeel]:checked','[name=rangNauwkeurigheid]:checked']){
    const el=$(q);if(el)event(el);
   }
   toonKlok();
   beperking();
   hulpUpdate();startToon();duurToon(g,!oud);(oud?.tab||eerste).click();
   requestAnimationFrame(pijlen);
 }
 function beperking(){
   const zin=digitaal.checked||!veld('invulmethode','digitaal').checked;
   const nabij=groep('moeilijkheid').some(e=>e.checked&&['bijna','netover'].includes(e.value));
   schrijf.hidden=!zin||nabij||digitaal.checked&&stopwatch.checked;
   if(digitaal.checked)$('#kaart-digitaalNotatie').append(schrijf);
   else invul.append(schrijf);
   const minuut=veld('moeilijkheid','minuut');
   minuut.disabled=g===1;weg(minuut.parentElement,g===1);
   if(g===1)mark(minuut,false);
   const opties=groep('moeilijkheid').filter(e=>!e.disabled);
   mark($('#selecteerAlles'),opties.every(e=>e.checked));
 }
 $('#tab-klok').addEventListener('change',beperking);
 all('#g-keuze [data-g]').forEach(b=>b.onclick=()=>wissel(+b.dataset.g));
 let rooster=false;try{rooster=localStorage.getItem('zisa.kloklezen.weergave')==='rooster'}catch{}
 mode(rooster);
 KlokStijl.init(menu,()=>{
   hulpUpdate();startToon();duurToon(g,false);
   for(const selector of ['#verbHulpminuten','[name=rangWeergave]:checked','#tvHulplijn'])event($(selector));
 });
 const direct=new URLSearchParams(location.search).get('oefen');
 wissel(['bovenbouw','stopwatch3'].includes(direct)?3:['tijd-en-duur','stopwatch2','analoog2','meten2'].includes(direct)?2:1);
 if(['stopwatch2','stopwatch3','analoog2','meten2'].includes(direct))chrono.click();
 if(direct==='meten2')all('#td-keuze button').find(b=>b.textContent===TijdEnDuur.types.meten[0]).click();
 if(direct==='analoog2')all('#td-keuze button').find(b=>b.textContent===TijdEnDuur.types.seconde[0]).click();
 if(['bovenbouw','tijd-en-duur'].includes(direct))$('.tab-duurplus').click();
});
