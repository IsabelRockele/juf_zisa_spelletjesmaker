document.addEventListener('DOMContentLoaded',()=>{
  const one=s=>document.querySelector(s),all=s=>[...document.querySelectorAll(s)];
  const tabs=one('.sidebar-tabs');
  const lijst={
    optellen:['Optellen','123'],aftrekken:['Aftrekken','123'],gemengd:['Gemengd + en −','123'],
    maal:['Vermenigvuldigen','23'],deel:['Delen','23'],cijferen:['Cijferen','123'],
    splits:['Splitsen','1'],brug:['Herken brug','1'],halveren:['Halveren en verdubbelen','1'],
    tafels:['Tafels oefenen','12'],'tafels-inzicht':['Tafels begrijpen','12'],
    komma:['Kommagetallen','23'],breuken:['Breuken','23'],percentages:['Percentages','3'],
    schatten:['Schatten','23'],rekentaal:['Rekentaal','12'],rekenrelaties:['Rekenrelaties','123'],
    vraagstukken:['Vraagstukken','123']
  };
  let graad=1,huidig='optellen';
  const namen=['Alle graden','1ste graad','2de graad','3de graad'];
  const onthouden=['optellen','optellen','optellen','optellen'];
  const niveaus={optellen:[20,20,1000,100000],aftrekken:[20,20,1000,100000],gemengd:[100,100,1000,100000]};
  const menu=document.createElement('div');
  menu.id='g-keuze';
  const jaren=['Leerjaar 1 tot 6','Leerjaar 1 en 2','Leerjaar 3 en 4','Leerjaar 5 en 6'];
  menu.innerHTML='<div class="g-rij" role="group" aria-label="Kies een graad">'+[1,2,3,0].map(g=>'<button type="button" data-g="'+g+'"><span>'+namen[g]+'</span><small>'+jaren[g]+'</small></button>').join('')+'</div><p></p>';
  tabs.before(menu);
  const extra=document.createElement('div');
  extra.className='sidebar-content';extra.id='g-rekenen';extra.style.display='none';
  one('#tab-hoofdrekenen').before(extra);
  const verberg=(el,ja)=>el.classList.toggle('g-weg',!!ja);
  const [links,rechts]=all('.tabs-scroll-btn');
  links.setAttribute('aria-label','Scroll naar links');
  rechts.setAttribute('aria-label','Scroll naar rechts');
  function pijlen(){
    links.disabled=tabs.scrollLeft<=1;
    rechts.disabled=tabs.scrollLeft+tabs.clientWidth>=tabs.scrollWidth-1;
  }
  tabs.addEventListener('scroll',pijlen);
  window.addEventListener('resize',pijlen);
  menu.querySelector('p').innerHTML='<span>Weergave</span><span class="g-stand" role="group" aria-label="Weergave van de onderwerpen"><button type="button" data-stand="rij">Scrollen</button><button type="button" data-stand="rooster">Alle knoppen</button></span>';
  function weergave(stand){
    tabs.classList.toggle('g-rooster',stand==='rooster');
    for(const knop of menu.querySelectorAll('[data-stand]'))knop.setAttribute('aria-pressed',String(knop.dataset.stand===stand));
    if(stand==='rij')window.scrollNaarActieveTab(one('.sidebar-tab.active'));
    else tabs.scrollLeft=0;
    requestAnimationFrame(pijlen);
  }
  for(const knop of menu.querySelectorAll('[data-stand]'))knop.onclick=()=>{
    weergave(knop.dataset.stand);
    try{localStorage.setItem('zisa.bewerkingen.tabweergave',knop.dataset.stand);}catch{}
  };
  let stand='rij';
  try{if(localStorage.getItem('zisa.bewerkingen.tabweergave')==='rooster')stand='rooster';}catch{}
  weergave(stand);
  function kiesRadio(naam,waarde){
    const radio=one('input[name="'+naam+'"][value="'+waarde+'"]');
    if(radio&&!radio.checked)radio.click();
  }
  function begrens(naam,ok,standaard){
    const velden=all('input[name="'+naam+'"]');
    for(const input of velden)verberg(input.closest('label'),graad&&!ok(input.value));
    if(graad&&velden.some(r=>r.checked&&!ok(r.value)))kiesRadio(naam,standaard);
  }
  function filters(){
    for(const naam of ['niveau','gem-niveau']){
      for(const r of all('input[name="'+naam+'"]')){
        const groep=+r.value<=100?1:+r.value<=10000?2:3;
        verberg(r.closest('label').parentElement,graad&&groep!==graad);
      }
    }
    for(const naam of ['rr-niveau','rt-niveau','rt-dhk-max']){
      begrens(naam,v=>graad===1?+v<=100:+v===1000,graad===1?100:1000);
    }
    begrens('cijfer-bereik',v=>graad===1?+v===100:graad===2?+v>=100:+v===10000,graad===1?100:graad===2?1000:10000);
    begrens('cijfer-bewerking',v=>graad!==1||['optellen','aftrekken','gemengd'].includes(v),'optellen');
    if(window.VraagstukkenModule)begrens('vs-leerjaar',v=>Math.ceil(Number(v)/2)===graad,graad*2-1);
    for(const d of all('.dg-meer')){
      d.open=false;
      verberg(d,graad&&graad!==3);
      d.querySelector('summary').textContent='Meer oefeningen';
    }
  }
  function hoofdrekenen(k){
    all('.sidebar-content').forEach(p=>p.style.display='none');
    all('.sidebar-tab').forEach(t=>t.classList.remove('active'));
    one('.tab-'+k).classList.add('active');
    extra.replaceChildren();
    extra.style.display='block';
    const titel=document.createElement('div');titel.className='sectie-titel';titel.textContent=lijst[k][0]+' · hoofdrekenen';
    extra.append(titel);
    const indices=DerdeGraad.lessen.flatMap((l,i)=>l.verhuis===k&&(!graad||(l.graad||3)===graad)?[i]:[]);
    const box=DerdeGraad.paneel(indices);
    const opties=box.querySelector('[data-veld="les"]');
    for(const o of opties.options){
      const les=DerdeGraad.lessen[o.value];
      o.textContent=(graad?'':(les.graad||3)+'e graad · ')+les.naam.replace(/^× tot/,'Vermenigvuldigen tot').replace(/^: tot/,'Delen tot');
    }
    extra.append(box);
  }
  function toon(k){
    document.querySelector('.g-methode')?.remove();
    document.querySelectorAll('.g-variant').forEach(el=>{el.classList.remove('g-variant');el.open=false;});
    huidig=k;onthouden[graad]=k;
    if(k==='maal'||k==='deel')hoofdrekenen(k);
    else{
      extra.style.display='none';
      const naam=k==='gemengd'?'gem-niveau':'niveau';
      if(niveaus[k])kiesRadio(naam,niveaus[k][graad]);
      if(k==='rekenrelaties'&&graad===3)one('#tab-rekenrelaties .dg-meer').open=true;
    }
    const panel=all('.sidebar-content').find(p=>p.getClientRects().length);
    if(panel)panel.scrollTop=0;
    for(const el of all('.sidebar-tab'))el.setAttribute('aria-pressed',String(el.classList.contains('active')));
    if(k==='maal'||k==='deel')window.scrollNaarActieveTab(one('.tab-'+k));
    KeuzeKaarten.schoon();
    window.EersteGraad?.toon(k,graad);
    KeuzeKaarten.toon(k,graad);
    if(k==='cijferen'){
      one('#tab-cijferen .dg-meer').open=false;
      one('[name=cijfer-bewerking]').closest('.config-kaart').classList.remove('g-weg');
      one('#tab-cijferen [data-veld=les]').closest('label').classList.remove('g-weg');
    }
    Tweede.toon(k,graad,panel);
    Bovenbouw.toon(k,graad,panel);
    CijferKeuze.toon(graad,k);
    if(panel&&(graad===1&&!['rekenrelaties','halveren','splits'].includes(k))){
      const extraKeuze=panel.querySelector(graad===3?':scope > .dg-meer':':scope > .e-keuze');
      if(extraKeuze){
        extraKeuze.classList.add('g-variant');
        if(graad===3&&k==='rekenrelaties')extraKeuze.open=true;
        else{
          const bar=document.createElement('div');bar.className='config-kaart g-methode';
          const basis=({optellen:'Gewone sommen',aftrekken:'Gewone sommen',gemengd:'Gewone sommen',tafels:'Tafels oefenen',vraagstukken:'Vraagstukken per leerjaar'})[k]||lijst[k][0];
          const anders=graad===3?'Meer oefeningen':extraKeuze.querySelector('summary').textContent;
          bar.innerHTML='<div class="kaart-titel">Wat wil je oefenen?</div><div class="k-rij"><button>'+basis+'</button><button>'+anders+'</button></div>';
          panel.prepend(bar);
          const knoppen=bar.querySelectorAll('button');
          function kies(actief){
            extraKeuze.open=actief;
            knoppen.forEach((b,j)=>b.setAttribute('aria-pressed',String(!!j===actief)));
            panel.scrollTop=0;
          }
          knoppen.forEach((b,j)=>b.onclick=()=>kies(!!j));
          kies(false);
        }
      }
    }
    one('#brug-prenten').classList.toggle('g-weg',k!=='brug');
    requestAnimationFrame(pijlen);
  }
  for(const [k,[label]] of Object.entries(lijst)){
    let knop=one('.tab-'+k);
    if(!knop){
      knop=document.createElement('div');
      knop.className='sidebar-tab tab-'+k;
    }
    knop.textContent=k==='vraagstukken'?'Vraagstukken · Pro':label;
    if(k==='vraagstukken')knop.addEventListener('click',event=>{
      event.stopImmediatePropagation();
      App.toonToast('Vraagstukken zijn beschikbaar in Pro.');
    },true);
    knop.setAttribute('role','button');knop.tabIndex=0;
    knop.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();knop.click();}};
    knop.addEventListener('click',()=>toon(k));
    tabs.append(knop);
  }
  document.addEventListener('change',e=>{
    if(!niveaus[huidig]||!['niveau','gem-niveau'].includes(e.target.name))return;
    niveaus[huidig][graad]=Number(e.target.value);
  });
  function wissel(g){
    graad=g;
    document.body.dataset.graad=g;
    const tafel=one('.tab-tafels'),inzicht=one('.tab-tafels-inzicht');
    one(g===2?'.tab-maal':'.tab-komma').before(tafel,inzicht);
    for(const k of ['maal','deel']){
      const knop=one('.tab-'+k);
      knop.textContent=lijst[k][0];
      if(g===2){
        const uitleg=document.createElement('small');uitleg.textContent='met grotere getallen';knop.append(uitleg);
      }
    }
    one('.tab-gemengd').textContent=g===2||g===3?'Gemengd + − × :':'Gemengd + en −';
    for(const b of menu.querySelectorAll('[data-g]'))b.setAttribute('aria-pressed',String(Number(b.dataset.g)===g));
    for(const [k,[,zichtbaar]] of Object.entries(lijst))verberg(one('.tab-'+k),g&&!zichtbaar.includes(String(g)));
    filters();
    one('.tab-'+onthouden[g]).click();
    tabs.scrollTop=0;
  }
  menu.querySelectorAll('[data-g]').forEach(b=>b.onclick=()=>wissel(Number(b.dataset.g)));
  const query=new URLSearchParams(location.search);
  if(['brug','halveren'].includes(query.get('oefen')))onthouden[1]=query.get('oefen');
  if(query.get('oefen')==='vier')onthouden[2]='gemengd';
  for(const g of [1,2,3])if(query.get('graad')===String(g)&&query.get('oefen')!=='vraagstukken'&&lijst[query.get('oefen')]?.[1].includes(String(g)))onthouden[g]=query.get('oefen');
  if(query.get('blad')==='cijferen')onthouden.fill('cijferen');
  wissel(query.get('graad')==='3'?3:query.get('graad')==='2'?2:1);
  if(query.get('oefen')==='vier'&&graad===2)one('.t-menu [data-route="1"]')?.click();
});
