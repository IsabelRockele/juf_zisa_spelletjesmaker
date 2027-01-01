// Eén geldsectie per blok. De originele Geld Maker levert zowel de bediening
// als het werkblad. Het document blijft lokaal bereikbaar via file://.
const Geld=(()=>{
  const base=new URL('../geldrekenen/',document.baseURI);
  const css=new CSSStyleSheet();
  css.replaceSync(geldSjabloon.css.replaceAll(':root',':host')
    .replaceAll("url('assets/","url('"+base.href+"assets/").replace(/@page\s*\{[^}]*\}/g,'')+`
    .basisblok .kaders-grid{display:block!important}
    .basisblok .oefening-kader{width:100%;box-sizing:border-box}
    .basisblok .geldbord .gb-text{font-size:2.86cqw!important}
    :host{display:block;color:black;font:400 16px Nunito,sans-serif;print-color-adjust:exact}
    .oefening-sectie{margin:0;display:flow-root}
    .kaders-grid>.oefening-kader:last-child{margin-bottom:0}
    .mix-antwoord{font:800 15px/1.4 Nunito,sans-serif;color:#116443;margin-top:8px;overflow-wrap:anywhere}
    .mix-keuze{outline:2px solid #16884a;outline-offset:1px;border-radius:12px}
    .btn-x-kader{pointer-events:auto;z-index:2;right:2px;top:2px}
    @media (hover:hover){.btn-x-kader{opacity:0}:host(:hover) .btn-x-kader,.btn-x-kader:focus{opacity:1}}
  `);
  const frameHTML=`<!doctype html><html lang="nl"><head><meta charset="utf-8">
    <base href="${base.href}"><style>${geldSjabloon.css}
    @font-face{font-family:Nunito;src:url('../assets/fonts/Nunito-Variable.ttf');font-weight:200 1000}
    #opmaak{display:none!important} #dashboard{width:100%!important;height:100vh;box-shadow:none;border:0}
    .brand,#instellingen-banner,#addSectieBtn,#preview{display:none!important}
    .dashboard-body{padding:10px 14px}
    #productEditor label{display:grid;grid-template-columns:90px 1fr;align-items:center;margin:8px 0}
    #productEditor input{min-width:0;width:100%}
    #geldBedragen:not([hidden]){display:grid;grid-template-columns:1fr 1fr;gap:8px}
    #geldBedragen label{min-width:0}
    #geldBedragen input,#geldTitel{font:inherit;width:100%;box-sizing:border-box;padding:8px;border:1px solid var(--border-strong);border-radius:8px}
    </style></head><body>${geldSjabloon.html}
    <main id="preview"><div class="a4-page"><div id="secties-container"></div></div></main>
    <script src="script.js?v=g36"></script><script src="geld-extra.js?v=g36"></script><script src="derde-graad.js?v=g36"></script><script src="tweede-graad.js?v=g36"></script><script src="eerste-graad.js?v=g37"></script><script src="graden.js?v=g36"></script><script>window.geldKeuze=GeldBasis;window.geldTab=()=>activeTab;</script>
    <script>window.winkels=winkelData;window.geldEenheden=moneyConfig;window.resetBedragen=()=>gebruikteBedragen.clear()</script></body></html>`;
  let current,ready,doc,win,container;
  const get=id=>doc.getElementById(id);
  const all=(root,sel)=>Array.from(root.querySelectorAll(sel));
  const cards=section=>all(section,'.oefening-kader');
  const message=(text,err=false)=>{
    $('geldTip').textContent=text;$('geldTip').classList.toggle('fout',err);
  };

  function settings(){
    const shop=get('tab-winkel').classList.contains('active');
    const basis=win.geldTab()==='basis';
    return {graad:doc.querySelector('[data-graad][aria-pressed=true]').dataset.graad,
      hulp:get('ingevuldVoorbeeld').checked,basis:basis?win.geldKeuze.state():null,
      type:basis?'basis-'+win.geldKeuze.state().task:get(shop?'type-winkel':'type-vaardigheden').value,winkel:get('winkelSelect').value,
      max:Number(get('maxBedrag').value),centen:get('checkCenten').checked,klein:get('checkKleineCenten').checked,
      count:Number(get('aantalOefeningen').value),items:Number(get('aantalItems').value),schat:get('checkSchatten').checked,
      subtype:get('kortingSubtype').value,percent:all(doc,'.kortingPercentCheck:checked').map(el=>Number(el.value))};
  }
  function apply(cfg){
    all(doc,'button[data-graad]').find(b=>b.dataset.graad===(cfg.graad||'0'))?.click();
    get('ingevuldVoorbeeld').checked=!!cfg.hulp;
    get('aantalOefeningen').value=cfg.count;
    if(cfg.basis){
      doc.querySelectorAll('.tab-btn')[0].click();
      win.geldKeuze.restore(cfg.basis);
      return;
    }
    const tab=cfg.type.startsWith('winkel')?'winkel':'vaardigheden';
    doc.querySelectorAll('.tab-btn')[tab==='winkel'?2:1].click();
    get('type-'+tab).value=cfg.type;
    get('winkelSelect').value=cfg.winkel;
    get('maxBedrag').value=cfg.max;
    get('aantalOefeningen').value=cfg.count;
    get('aantalItems').value=cfg.items;
    get('checkCenten').checked=cfg.centen;
    get('checkKleineCenten').checked=cfg.klein;
    get('checkSchatten').checked=cfg.schat;
    get('kortingSubtype').value=cfg.subtype;
    all(doc,'.kortingPercentCheck').forEach(el=>el.checked=cfg.percent.includes(Number(el.value)));
    win.toggleKortingOpties();
    get('type-'+tab).dispatchEvent(new win.Event('change',{bubbles:true}));
  }
  function validate(c){
    const shop=c.type.startsWith('winkel');
    if(!Number.isSafeInteger(c.count)||c.count<1)throw Error('Kies minstens één kader.');
    if(c.basis)return;
    if(shop&&(!Number.isInteger(c.items)||c.items<1||c.items>4))throw Error('Kies 1 tot 4 artikelen.');
    if(!Number.isSafeInteger(Math.round(c.max*100))||Math.abs(c.max*100-Math.round(c.max*100))>1e-6||c.max<=0||(!c.centen&&!Number.isInteger(c.max)))throw Error('Kies een geldig maximumbedrag. Vink centen aan voor bedragen met een komma.');
    const step=c.centen?(c.klein?1:5):100;
    const maximum=Math.round(c.max*100);
    if(maximum%step!==0)throw Error('Vink 1ct / 2ct aan of kies een veelvoud van 5 cent.');
    if(shop&&maximum<(c.centen?40:200))throw Error('Kies voor het winkeltje minstens € 2 of gebruik centen vanaf € 0,40.');
    if(c.type==='winkel_terug'&&maximum<step*(c.items+1))throw Error('Verhoog het bedrag of kies minder artikelen zodat er wisselgeld overblijft.');
    if(c.type==='winkel_korting'&&c.percent.some(p=>maximum<(100/p)*(c.centen?5:100)))
      throw Error('Verhoog het bedrag of vink centen aan zodat alle gekozen kortingen exact uitkomen.');
    if(c.type==='winkel_korting'&&!c.percent.length)throw Error('Vink minstens één kortingspercentage aan.');
    if(!c.centen&&c.type==='twee_manieren'&&c.max<2)throw Error('Kies minstens € 2 of gebruik centen om op twee manieren te betalen.');
  }
  // Geldberekeningen in hele centen, op basis van de werkelijk getoonde kaartjes.
  const amount=el=>Math.round(Number(el.textContent.replace(/[^\d.,]/g,'').replace(',','.'))*100);
  const euro=n=>'€ '+(n/100).toFixed(n%100?2:0).replace('.',',');
  const sum=values=>values.reduce((a,b)=>a+b,0);
  const moneyTotal=root=>sum(all(root,'.money-group').map(g=>Math.round(g.dataset.value*100)*Number(g.dataset.count)));
  const items=section=>all(section,'.prijskaartje').map((el,i)=>({n:i+1,v:amount(el)}));
  function baskets(section,max){
    const prices=items(section),out=[];
    function add(start,list,total){
      for(let i=start;i<prices.length;i++){
        const cost=total+prices[i].v;
        if(cost>max)continue;
        const next=[...list,prices[i]];
        out.push({list:next,cost});add(i+1,next,cost);
      }
    }
    add(0,[],0);
    return out;
  }
  // Vind de kortste betalingen met de beschikbare aantallen per munt of biljet.
  function payments(vak,target,number){
    const groups=all(vak,'.money-group').map(g=>({v:Math.round(g.dataset.value*100),coins:all(g,'img')}));
    const found=[];
    function visit(i,left,used){
      if(!left){found.push(used);return}
      if(i===groups.length||found.length>=number)return;
      const {v,coins}=groups[i];
      for(let n=Math.min(coins.length,Math.floor(left/v));n>=0&&found.length<number;n--)
        visit(i+1,left-v*n,used.concat(coins.slice(0,n)));
    }
    visit(0,target,[]);
    return found;
  }
  function repair(section,c,onlyLast=false){
    const list=cards(section);
    const targetCards=onlyLast?list.slice(-1):list;
    if(c.type==='winkel_totaal'&&targetCards.some(card=>all(card,'.mandje-item-wrap').length!==c.items)){
      // Bij een te duur eerste artikel kan de originele generator te vroeg stoppen.
      const options=baskets(section,Math.round(c.max*100)).filter(x=>x.list.length===c.items);
      if(!options.length)throw Error('Kies minder artikelen of verhoog het maximumbedrag voor deze winkel.');
      const products=all(section,'.poster-item');
      for(const card of targetCards){
        const row=card.querySelector('.mandje-rij');
        if(row.children.length===c.items)continue;
        const template=row.firstElementChild;
        row.replaceChildren(...options[Math.floor(Math.random()*options.length)].list.map(({n})=>{
          const item=template.cloneNode(true),img=item.querySelector('img'),product=products[n-1];
          img.src=product.querySelector('img').src;
          img.style.transform=product.querySelector('img').style.transform;
          item.querySelector('.mandje-prijs-tag').textContent=product.querySelector('.prijskaartje').textContent;
          return item;
        }));
      }
    }
    if(c.type==='winkel_vergelijk'&&c.schat)for(const card of targetCards){
      card.insertAdjacentHTML('afterbegin','<div class="korting-schatting-rij">Ik schat: <span class="korting-schatting-lijn"></span></div>');
    }
    if(c.type==='winkel_exact'){
      const available=baskets(section,Math.round(c.max*100));
      const preferred=available.filter(x=>x.list.length===c.items);
      const choices=preferred.length?preferred:available.filter(x=>x.list.length<=3);
      const used=new Set();
      for(const [i,card] of list.entries()){
        const el=card.querySelector('.exact-bedrag-groot'),value=amount(el);
        if(onlyLast&&i<list.length-1){used.add(value);continue}
        const fresh=choices.filter(x=>!used.has(x.cost));
        const pool=fresh.length?fresh:choices;
        const match=pool.find(x=>x.cost===value)||pool[Math.floor(Math.random()*pool.length)];
        if(!match)throw Error('Vergroot het maximumbedrag voor deze winkel.');
        used.add(match.cost);
        el.textContent=card.querySelector('.exact-bedrag-header').textContent=euro(match.cost);
      }
    }
    if(c.type==='twee_manieren'||c.type==='weinig_mogelijk'){
      for(const card of onlyLast?list.slice(-1):list){
        const el=card.querySelector('strong'),vak=card.querySelector('.geld-vak');
        const n=c.type==='twee_manieren'?2:1;
        if(payments(vak,amount(el),n).length===n)continue;
        const candidates=all(vak,'.money-group').map(g=>Math.round(g.dataset.value*100))
          .filter(v=>v<=c.max*100&&payments(vak,v,n).length===n);
        if(!candidates.length)throw Error('Verhoog het bedrag om met deze munten te kunnen betalen.');
        el.textContent=euro(candidates[Math.floor(Math.random()*candidates.length)]);
      }
    }
  }
  function answer(card,c,section){
    const q=s=>card.querySelector(s),prices=all(card,'.mandje-prijs-tag').map(amount);
    const total=sum(prices);
    const calc=prices.map(euro).join(' + ')+' = '+euro(total);
    const mark=coins=>coins.forEach(img=>img.classList.add('mix-keuze'));
    switch(c.type){
      case 'tellen':return 'Totaal '+euro(moneyTotal(card));
      case 'weinig_mogelijk':
      case 'twee_manieren':{
        const target=amount(q('strong')),vakken=all(card,'.geld-vak');
        const ways=payments(vakken[0],target,vakken.length);
        if(ways.length!==vakken.length)throw Error('Dit bedrag kan niet met het getoonde geld worden gelegd.');
        ways.forEach((way,i)=>{
          const first=all(vakken[0],'img'),coins=all(vakken[i],'img');
          mark(way.map(img=>coins[first.indexOf(img)]));
        });
        return vakken.length===2?'Twee voorbeelden voor '+euro(target):'Minimaal '+ways[0].length+(ways[0].length===1?' munt of biljet':' munten of biljetten')+' voor '+euro(target);
      }
      case 'winkel_totaal':{
        const way=payments(q('.geld-vak'),total,1)[0];
        if(!way)throw Error('Deze betaling is niet mogelijk met de getoonde munten en biljetten. Maak een nieuw voorbeeld.');
        mark(way);
        return calc;
      }
      case 'winkel_terug':{
        const paid=sum(all(card,'.betaal-biljet-img').map(el=>Math.round(100*win.geldEenheden.find(u=>el.src.endsWith('/'+u.img)||el.src.endsWith('/'+u.img.replace('.png','.jpg'))).value)));
        return calc+' · Terug '+euro(paid)+' − '+euro(total)+' = '+euro(paid-total);
      }
      case 'winkel_exact':
      case 'winkel_kiezen':{
        const exact=c.type==='winkel_exact',budget=exact?amount(q('.exact-bedrag-groot')):moneyTotal(card);
        const choices=baskets(section,budget).filter(x=>!exact||x.cost===budget);
        const match=choices.find(x=>x.list.length===c.items)||choices.find(x=>x.list.length===2)||choices[0];
        if(!match)throw Error('Geen combinatie op de poster past bij '+euro(budget)+'. Pas het bedrag aan.');
        return 'Voorbeeld met nr. '+match.list.map(x=>x.n).join(', ')+' · '+match.list.map(x=>euro(x.v)).join(' + ')+' = '+euro(match.cost)+(exact?'':' · Over '+euro(budget-match.cost));
      }
      case 'winkel_vergelijk':{
        const [a,b]=all(card,'.vergelijk-prijs').map(amount);
        return (a===b?'Even duur':(a<b?'A':'B')+' is goedkoper')+' · '+euro(Math.max(a,b))+' − '+euro(Math.min(a,b))+' = '+euro(Math.abs(a-b));
      }
      case 'winkel_korting':{
        const orig=q('.korting-orig-prijs,.korting-gewone-prijs'),now=q('.korting-nieuw-prijs'),badge=q('.korting-percent-badge');
        if(!badge)return Math.round((1-amount(now)/amount(orig))*100)+'% korting';
        const pct=parseInt(badge.textContent);
        return orig?'Nieuwe prijs '+euro(Math.round(amount(orig)*(100-pct)/100)):'Oorspronkelijke prijs '+euro(Math.round(amount(now)*100/(100-pct)));
      }
    }
  }
  function init(){
    if(ready)return ready;
    const frame=$('geldEditor');
    ready=new Promise((resolve,reject)=>{
      frame.onload=()=>{
        doc=frame.contentDocument;win=frame.contentWindow;container=get('secties-container');
        if(!win.geldEenheden||!win.winkels)return reject(Error('Geld kon niet worden geladen.'));
        const body=doc.querySelector('.dashboard-body');
        body.insertAdjacentHTML('afterbegin',`
          <div class="dash-card" id="productEditor" hidden><div class="dash-card-body">
            <strong>Product op de poster</strong>
            <label>Grootte<input type="range" min="0.4" max="2" step="0.05" id="geldGrootte"></label>
            <label>Hoogte<input type="range" min="-30" max="30" step="1" id="geldHoogte"></label>
          </div></div>`);
        body.insertAdjacentHTML('beforeend',`
          <div class="dash-card"><div class="dash-card-body">
            <label for="geldTitel" class="dash-card-title">Opdrachtzin</label>
            <input id="geldTitel" maxlength="120" placeholder="Automatisch volgens je keuze">
            <div id="geldBedragen"></div>
          </div></div>`);
        get('dashboard').addEventListener('change',()=>{
          message('');
          if(current?.cfg)get('geldBedragen').hidden=settings().type!=='winkel_exact';
        });
        get('checkKleineCenten').addEventListener('change',()=>{
          if(get('checkKleineCenten').checked)get('checkCenten').checked=true;
        });
        get('checkCenten').addEventListener('change',()=>{
          if(!get('checkCenten').checked)get('checkKleineCenten').checked=false;
        });
        resolve(settings());
      };
      frame.srcdoc=frameHTML;
    });
    return ready;
  }
  function prepare(section){
    const prenten={'1cent.png':'1cent.jpg','2cent.png':'2cent.jpg','gum.png':'eraser.png','pyjama.png':'pyjamas.png'};
    all(section,'img').forEach(img=>{
      img.removeAttribute('onerror');
      const vervanger=prenten[img.src.split('/').pop()];
      if(vervanger&&!img.src.includes('oefenmunten-g35.'))img.src='https://rekenmix.zisa-startprenten.pages.dev/'+vervanger;
    });
  }
  function generate(cfg){
    validate(cfg);apply(cfg);win.resetBedragen();
    const before=container.firstElementChild;
    get('addSectieBtn').click();
    const section=container.lastElementChild;
    if(!section||section===before)throw Error('Kies andere instellingen om een geldopdracht te maken.');
    try{
      prepare(section);if(!cfg.basis)repair(section,cfg);
      if(cards(section).length!==cfg.count)throw Error('Niet alle kaders konden worden gemaakt.');
    }catch(error){section.remove();throw error}
    before?.remove();
    return section;
  }
  function restore(b){
    const c=structuredClone(b.source.cfg);apply(c);
    container.innerHTML=b.source.raw;
    const section=container.firstElementChild;
    prepare(section);
    section._gebruikteProducten=new win.Set(all(section,'.korting-product-img,.vergelijk-img').map(el=>el.src.split('/').pop()));
    return section;
  }
  function appendCard(section,cfg){
    const draft=settings(),size=cards(section).length;
    apply(cfg);
    try{
      if(cfg.basis){
        get('aantalOefeningen').value=1;
        win.geldKeuze.add(cfg.graad,1);
        const temp=container.lastElementChild;
        section.querySelector('.kaders-grid').append(cards(temp)[0]);temp.remove();return;
      }
      win.voegKaderToe(section);
      prepare(section);repair(section,cfg,true);
    }catch(error){cards(section).slice(size).forEach(n=>n.remove());throw error}
    finally{apply(draft)}
  }
  async function snapshot(section,cfg){
    if(!cards(section).length)throw Error('Voeg eerst een oefening toe.');
    const images=all(section,'img');
    await Promise.all(images.map(img=>img.decode().catch(()=>{})));
    const missing=images.find(img=>!img.naturalWidth);
    if(missing)throw Error('Prent ontbreekt in de geldtool. Controleer '+missing.getAttribute('src'));
    const raw=section.cloneNode(true);
    all(raw,'.aanpas-panel').forEach(el=>el.remove());
    all(raw,'[contenteditable]').forEach(n=>n.textContent=n.textContent.trim());
    const task=raw.querySelector('.sectie-titel').textContent||'Geld oefenen';
    const copy=raw.cloneNode(true);
    all(copy,'.no-print,.sectie-titel,button,script').forEach(el=>el.remove());
    all(copy,'*').forEach(el=>{
      for(const a of [...el.attributes])if(a.name.startsWith('on')||a.name==='contenteditable')el.removeAttribute(a.name);
    });
    all(copy,'img').forEach((img,i)=>{
      img.src=images[i].src;
      img.style.aspectRatio=images[i].naturalWidth+' / '+images[i].naturalHeight;
    });
    const sheet=copy.outerHTML;
    if(cfg.basis)copy.classList.add('met-sleutel');
    else for(const card of cards(copy)){
      const line=document.createElement('div');
      line.className='mix-antwoord';line.textContent=answer(card,cfg,copy);
      card.append(line);
    }
    const count=cards(copy).length;
    return {type:4,count,task,source:{cfg:{...cfg,count},raw:raw.outerHTML,sheet,solution:copy.outerHTML}};
  }
  function close(){
    if(current)for(const [el,transform] of current.originals)el.style.transform=transform;
    current=null;
    $('geldPaneel').hidden=true;
  }
  function showProduct(s,i){
    const img=all(container,'.poster-img')[i];
    if(!img)return;
    const size=get('geldGrootte'),height=get('geldHoogte');
    size.value=img.dataset.scale;height.value=img.dataset.movey;
    get('productEditor').hidden=false;
    get('dashboard').scrollTop=0;
    size.oninput=height.oninput=()=>{
      const transform='scale('+size.value+') translateY('+height.value+'px)';
      Object.assign(img.dataset,{scale:size.value,movey:height.value});
      img.style.transform=transform;
      // Werk de poster meteen bij.
      for(const host of document.querySelectorAll('[data-block="'+s.index+'"] .native')){
        const target=all(host.shadowRoot,'.poster-img')[i];
        if(!target)continue;
        if(!s.originals.has(target))s.originals.set(target,target.style.transform);
        target.style.transform=transform;
      }
    };
  }
  function showAmounts(section){
    for(const [i,el] of all(section,'.exact-bedrag-groot').entries()){
      const label=doc.createElement('label'),input=doc.createElement('input');
      input.value=el.textContent;input.inputMode='decimal';input.maxLength=14;
      label.textContent='Bedrag '+(i+1);label.append(input);
      get('geldBedragen').append(label);
    }
  }
  async function save(s){
    if(!s||s.busy)return;
    $('geldKlaar').disabled=s.busy=true;
    try{
      const cfg=settings();
      const same=JSON.stringify(cfg)===JSON.stringify(s.cfg);
      const section=same?container.firstElementChild:generate(cfg);
      const title=get('geldTitel').value.trim();
      if(title&&(same||title!==s.title||cfg.type===s.cfg?.type&&cfg.winkel===s.cfg?.winkel))
        section.querySelector('.sectie-titel').textContent=title;
      if(same)all(get('geldBedragen'),'input').forEach((input,i)=>{
        const card=cards(section)[i],value=input.value.trim();
        if(!/^€?\s*\d+([.,]\d{1,2})?$/.test(value))throw Error('Controleer bedrag '+(i+1)+'.');
        const cents=amount({textContent:value});
        if(cents>Math.round(cfg.max*100))throw Error('Bedrag '+(i+1)+' is hoger dan het maximumbedrag.');
        card.querySelector('.exact-bedrag-header').textContent=card.querySelector('.exact-bedrag-groot').textContent=euro(cents);
      });
      const item=await snapshot(section,cfg);
      if(current!==s)return;
      item.newPage=$('geldPagina').checked;
      const index=s.index<0?state.blocks.length:s.index;
      change(()=>state.blocks[index]=item,index,!s.refresh);
      if(!s.refresh){
        volgendeOpdracht('geld',s);
        s.originals.clear();s.cfg=null;
        if(get('geldTitel').value===s.title)get('geldTitel').value='';
        s.title='';
        get('productEditor').hidden=true;
        get('geldBedragen').replaceChildren();message('');
      }
    }catch(err){if(s===current)message(err.message,true)}
    finally{s.busy=false;if(current===s)$('geldKlaar').disabled=false}
  }
  async function open(b,index,refresh=false){
    const s=current={index,refresh,originals:new Map(),title:b.source?b.task:''};
    $('library').hidden=true;
    document.querySelector('.intro').hidden=true;
    $('geldPaneel').hidden=false;document.body.classList.add('editing');
    $('geldPaneel').parentElement.scrollTop=0;fit();
    $('geldPagina').checked=!!b.newPage;
    $('geldKlaar').disabled=true;
    $('geldKlaar').textContent=index<0?'＋ Voeg toe aan werkblad':'✓ Wijzigingen toepassen';
    $('geldTerug').onclick=library;
    $('geldKlaar').onclick=()=>save(s);
    message('');
    try{
      const defaults=await init();
      if(current!==s)return;
      container.replaceChildren();get('dashboard').scrollTop=0;
      get('productEditor').hidden=true;
      get('geldBedragen').replaceChildren();get('geldBedragen').hidden=false;
      get('geldTitel').value=s.title;
      get('type-winkel').value='winkel_totaal';get('type-vaardigheden').value='tellen';
      if(b.source&&!refresh){
        const section=restore(b);
        s.cfg=structuredClone(b.source.cfg);showAmounts(section);
      }else apply(b.source?.cfg||defaults);if(!b.source)DagKeuzes.clear(doc,'geld');
      $('geldKlaar').disabled=false;
      if(refresh)await save(s);
    }catch(err){message(err.message,true)}
  }
  async function adjust(b,index,remove,renew=false){
    if(current?.index>=0)library();
    if(!renew&&remove!=null&&b.count===1)return change(()=>state.blocks.splice(index,1));
    try{
      await init();
      if(current?.index>=0||current?.busy||state.blocks[index]!==b)return;
      const session=current,draft=session&&settings();
      let section;
      try{section=restore(b)}finally{if(draft)apply(draft)}

        if(renew){
          const before=cards(section);
          appendCard(section,b.source.cfg);
          const after=cards(section);
          if(after.length!==before.length+1)throw Error('Geen nieuwe geldoefening gevonden.');
          const unit=n=>n.closest('.voorbeeld-paar')||n;
          unit(before[remove]).replaceWith(unit(after.at(-1)));
        }
        else if(remove==null)appendCard(section,b.source.cfg);
      else {const card=cards(section)[remove];(card.closest('.voorbeeld-paar')||card).remove();}
      const next=await snapshot(section,b.source.cfg);
      if(state.blocks[index]!==b||session!==current)return;
      next.newPage=b.newPage;
      change(()=>state.blocks[index]={...b,...next});
      const hosts=all($('pages'),'[data-block="'+index+'"] .native');
      const visible=hosts.flatMap(host=>cards(host.shadowRoot));
      visible[Math.min(remove??next.count-1,next.count-1)]?.scrollIntoView({block:'nearest'});
    }catch(err){Bundel.notice(err.message)}
  }
  function place(b,index,page){
    let offset=0;
    while(offset<b.count){
      if((offset||b.newPage)&&page.querySelector('.block'))page=makePage();
      const block=makeBlock(b,index),title=block.querySelector('h3');
      if(offset)title.lastElementChild.textContent+=' (vervolg)';
      const plus=document.createElement('button');
      plus.className='extraOef';plus.textContent='+ Oefening';
      plus.onclick=e=>{e.stopPropagation();adjust(b,index)};
      title.append(plus);page.append(block);
      const host=block.querySelector('.native'),root=host.attachShadow({mode:'open'});
      host.style.pointerEvents='auto';root.adoptedStyleSheets=[css];
      root.innerHTML=answers?b.source.solution:b.source.sheet;
      const section=root.firstElementChild;
      // De prijsposter hoort bij de hele opdracht, ook als de kaders over meerdere pagina's lopen.
      if(offset){section.querySelector('.winkel-poster')?.remove();section.querySelector(':scope > .geld-hulp')?.remove()}
      const removeUnit=card=>(card.closest('.voorbeeld-paar')||card).remove();
      all(section,'.poster-item').forEach((item,i)=>{
        item.onclick=async e=>{
          e.stopPropagation();
          if(current?.index!==index)configure(b,index);
          await init();
          if(current?.index===index)showProduct(current,i);
        };
      });
      const list=cards(section);
      list.splice(0,offset).forEach(removeUnit);
      const grid=section.querySelector('.kaders-grid');
      const cols=b.source.cfg.basis?1:getComputedStyle(grid).display==='grid'?2:1;
      const tooTall=()=>block.offsetTop+block.offsetHeight>1058;
      if(section.scrollWidth>host.clientWidth)section.style.zoom=host.clientWidth/section.scrollWidth;
      const winkel=b.source.cfg?.type?.startsWith('winkel')||!!root.querySelector('.mandje-item-wrap,.winkel-poster');
      // Op een lege pagina mogen twee winkelkaders iets kleiner naast de voettekst passen.
      const pastSamen=()=>winkel&&list.length>cols&&page.querySelector('.block')===block&&
        block.offsetTop+block.offsetHeight-host.offsetHeight*.115<=1050;
      while(volgensBlad(tooTall()&&list.length>cols&&!pastSamen())){
        const n=list.length%cols||cols;
        list.splice(-n).forEach(removeUnit);
      }
      if(volgensBlad(tooTall()&&page.querySelector('.block')!==block)){
        block.remove();page=makePage();continue;
      }
      if(tooTall()){
        const room=1050-block.offsetTop-block.offsetHeight+host.offsetHeight;
        section.style.zoom=(Number(section.style.zoom)||1)*room/host.offsetHeight;
      }
      list.forEach((card,j)=>{
        const id=offset+j,del=document.createElement('button');
        del.className='btn-x-kader';del.textContent='×';del.title='Verwijder oefening '+(id+1);
        del.setAttribute('aria-label',del.title);
        del.onclick=e=>{e.stopPropagation();adjust(b,index,id)};

          card.append(del);
          if(!answers){
            const button=del.cloneNode();
            button.textContent='↻';
            button.title='Vernieuw oefening '+(id+1);
            button.setAttribute('aria-label',button.title);
            button.style.right='28px';
            button.onclick=e=>{e.stopPropagation();adjust(b,index,id,true)};
            card.append(button);
          }
      });
      offset+=list.length;
    }
    return page;
  }
  return {open,close,place};
})();
