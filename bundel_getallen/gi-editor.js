function giMatchingColor(cell, table) {
  const valueOf = node => {
    const parts = [...node.textContent.matchAll(/(\d+)\s*([HTE])/g)];
    return parts.length ? parts.reduce((sum, [,n,unit]) => sum + n * {H:100,T:10,E:1}[unit], 0) : Number(node.textContent);
  };
  const colors = ['#a8d8ff','#f7c58d','#a7dcba','#dfc8ef','#f5b9c5','#e7df89','#b6e4e3','#e2c8b4','#bac3f3','#d5d9ae'];
  const previous = [...table.children].find(node => valueOf(node) === valueOf(cell));
  cell.dataset.basisColor = previous?.dataset.basisColor || colors[table.children.length];
}
const giConnectionGroups = new WeakMap();
function giConnect(host, from, to, key, fromEdge = 'center', toEdge = 'center') {
  host.dataset.giConnections = '';
  let group = giConnectionGroups.get(host);
  if (!group) {
    if (!host.style.position) host.style.position = 'relative';
    const svg = document.createElementNS('http://www.w3.org/2000/svg', 'svg');
    svg.style.cssText = 'position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:2;display:none;overflow:visible';
    host.append(svg);
    group = {svg, from: new Map(), to: new Map(), lines: []};
    giConnectionGroups.set(host, group);
  }
  if (from) group.from.set(key, [from, fromEdge]);
  if (to) group.to.set(key, [to, toEdge]);
  if (group.from.has(key) && group.to.has(key)) {
    const line = document.createElementNS(group.svg.namespaceURI, 'line');
    line.style.setProperty('stroke', '#006ca8', 'important');
    line.setAttribute('stroke-width', '2');
    line.setAttribute('stroke-linecap', 'round');
    group.svg.append(line);
    group.lines.push([line, group.from.get(key), group.to.get(key)]);
    group.from.delete(key);
    group.to.delete(key);
  }
}
window.GI4DrawSolutionLines = () => {
  const sheet = document.getElementById('sheet');
  const show = sheet.classList.contains('solutions-mode');
  sheet.querySelectorAll('[data-gi-connections]').forEach(host => {
    const group = giConnectionGroups.get(host);
    if (!group) return;
    group.svg.style.display = show ? 'block' : 'none';
    if (!show) return;
    const bounds = group.svg.getBoundingClientRect();
    const scaleX = bounds.width / group.svg.clientWidth || 1;
    const scaleY = bounds.height / group.svg.clientHeight || 1;
    const point = ([node, edge]) => {
      const rect = node.getBoundingClientRect();
      const x = edge === 'left' ? rect.left : edge === 'right' ? rect.right : rect.left + rect.width / 2;
      return [(x - bounds.left) / scaleX, (rect.top + rect.height / 2 - bounds.top) / scaleY];
    };
    group.lines.forEach(([line, from, to]) => {
      const [x1,y1] = point(from);
      const [x2,y2] = point(to);
      Object.entries({x1,y1,x2,y2}).forEach(([name,value]) => line.setAttribute(name, value));
    });
  });
};

function giMixedAnswers(item, type) {
  const order = item.querySelector('.mix-order-top');
  if (order) {
    const values = [...order.children].map(node => Number(node.textContent));
    giAnswers(item, ...values.sort((a,b) => type === 'orderDesc' ? b-a : a-b));
    return;
  }
  const terms = [...item.querySelectorAll('.mix-num,.mix-label')].map(node => {
    const parts = [...node.textContent.matchAll(/(\d+)\s*([HTE])/g)];
    return parts.length ? parts.reduce((sum, [,n,unit]) => sum + n * {H:100,T:10,E:1}[unit], 0) : Number(node.textContent);
  });
  if (!terms.length) return;
  const [left,right] = terms;
  if (type.startsWith('compare')) giAnswers(item, left === right ? '=' : left < right ? '<' : '>');
  else if (type.startsWith('compose')) giAnswers(item, left);
  else if (type === 'neighborHundreds') giAnswers(item, Math.floor(left/100)*100, Math.floor(left/100)*100+100);
  else if (type === 'neighborTens') giAnswers(item, Math.floor(left/10)*10, Math.floor(left/10)*10+10);
  else if (type === 'neighbors') giAnswers(item, left-1, left+1);
}

function giAnswers(container, ...answers) {
  container.querySelectorAll('input').forEach((input, index) => {
    if (answers[index] !== undefined) input.dataset.giAnswer = answers[index];
  });
}
function giPlaceAnswers(container, number, includeHundreds, includeNumber = false) {
  const digits = [Math.floor(number / 10) % 10, number % 10];
  if (includeHundreds) digits.unshift(Math.floor(number / 100));
  if (includeNumber) digits.push(number);
  giAnswers(container, ...digits);
}
// @ts-nocheck
/* ══════════════════════════════════════════════════════════════
   getalinzicht.js  —  oefening-renderers + UI-koppeling
   Preview : gi-preview.js  (getallenlijn preview)
   PDF     : gi-pdf.js      (exporteren)
   ══════════════════════════════════════════════════════════════ */
(function(){
  if (window.__GI_BOUND__) return;
  window.__GI_BOUND__ = true;

  /* ══ MODUS & PUNTENSYSTEEM ══════════════════════════════════ */
  window._giModus = 'werkbundel';   // 'werkbundel' | 'toets'

  // Tel invulvakken per leerdoel. Eén schema kan meer dan één beoordeelbaar antwoord bevatten.
  const plaatsSchema='.gi4-g6-material-card,.gi4-material-grid .gi4-value-card';
  const vrij='.example,.j-example,[data-example="true"],.gi4-g5-info-card,.gi4-roman-memo-card,.gi4-fraction-common-explain,.gi4-mixed-explain,.grid-write-example';
  const stappen={
    paar:['beide aantallen','verbindingen en grootste groep'],
    beeld:['beide aantallen','teken'],beeldvgl:['beide aantallen','teken'],
    bundel:['groepjes van tien','T en E','getal'],beschrijf:['groepjes van tien','schema en zin','getal'],
    soort:['turven per soort','aantal per soort'],kou:['eerste temperatuur','tweede temperatuur','vergelijking'],
    deel:['grote verzameling','deelverzameling'],zelfde:['zin 1','zin 2','zin 3','zin 4'],
    groep:['groepjes en selectie','uitkomst'],deelgetal:['verdeelschema','berekening','uitkomst'],
    simpel:['deler','vereenvoudigde breuk'],gelijkmaak:['eerste omzetting','tweede omzetting'],
    heel:['verdeelschema','berekening','geheel'],verhouding:['verhoudingstabel','aantal','verhouding als breuk'],
    koppel:['lift','thermometer'],tabel:['tabel','totaal'],staaf:['tabel','diagram'],aflees:['afgelezen aantallen','totaal'],aanvul:['staaf','verschil'],
    waardeG:['rangsymbool met cijfer','waarde in cijfers'],asG:['eerste pijl','tweede pijl'],
    schatG:['afgeronde termen','geschatte uitkomst'],somD:['cijfersom','veelvoud','rest'],
    asB:['schaalverdeling','waarde bij de pijl','breuk op 100 en procent','eenvoudigste breuk'],
    omzet:['breuk op 100','eerste omzetting','tweede omzetting'],
    verhoudG:['schema met benamingen','aantallen in de tabel','antwoordzin','verhouding in eenvoudigste vorm'],
    kansB:['kaarten met ster en alle kaarten samen','kans als breuk'],kansP:['kaarten met ster en alle kaarten samen','kans als breuk','omzetting naar procent'],
    stijg:['procenten','bedragen','antwoord en controle'],daal:['procenten','bedragen','antwoord en controle'],
    afstand:['beide posities','afstand via nul'],snede:['indeling','gemeenschappelijk kenmerk'],
    gemid:['som','gemiddelde'],mediaan:['ordenen','mediaan'],keuzeG:['gemiddelde','mediaan','keuze'],
    fractionQuestions:['geheel','aantal delen','waarde van één deel','gekozen delen','breuk'],
    halfamount:['inkleuren','aantal'],doubleamount:['tekenen','aantal'],halfshape:['verdelen','kleuren'],quartershape:['verdelen','kleuren'],
    pairs:['groeperen','even of oneven'],fractionDivide:['verdeling en kleur','breuk'],fractionAmount:['groepjes','uitkomst'],
    fractionTwoWays:['eerste verdeling','tweede verdeling'],quarteramount:['aanduiden','aantal'],
    fractionAmountFinish:['aanvullen','verdelen en omringen'],fractionStem:['verdelen','kleuren']
  };
  const perKaart=[
    [plaatsSchema,['plaatswaarden samen','getal bij ‘Dit is’']],
    ['.gb1000-card:has(.honderdveld-te-table),.honderdveld-exercise-block:has(input.honderdveld-num-box)',['plaatswaarden samen','getal']],
    ['.gi4-complete-card,.gi4-next-thousand-card',['doelgetal','aanvulling']],
    ['.gi4-g5-simplify-card,.gi4-g5-equivalent-card,.gi4-fraction-equiv-card',['bewerking','breuk']],
    ['.gi4-g5-common-compare-card,.gi4-g5-common-short-card,.gi4-fraction-compare-card.arrows',['gelijknamig maken','vergelijken']],
    ['.gi4-g5-gcd-card',['delers','gemeenschappelijke delers','ggd']],
    ['.gi4-g5-lcm-card',['veelvouden','gemeenschappelijk veelvoud en kgv']],
    ['.gi4-g5-operator-card,.gi4-quantity-operator-card,.gi4-quantity-part-card',['voorstelling','berekening en resultaat']],
    ['.gi4-decimal-thousand-card',['voorstelling','getallenas','plaatswaarde']],
    ['.gi4-percent-relation-mistake-card,.gi4-roman-mistake-card',['fout vinden','verbetering']]
  ];
  function _telPunten(el){
    const type=el.querySelector('.j-grid')?.dataset.vormtype;
    const leerling=r=>!r.closest(vrij);
    const aantal=(r,sel)=>[...r.querySelectorAll(sel)].filter(leerling).length;
    const velden='input[type=text]:not(.punten-input,.score-titel-input),input:not([type])';
    const kaarten='.basis-card,.row-delete-wrap,.rang-card';
    let uitleg='Elk afzonderlijk antwoord telt één keer.';
    let onderdelen=null,oefeningen=0;
    function tel(r){
      if(!leerling(r))return 0;
      const soort=type||r.dataset.type;
      oefeningen++;
      let groep=stappen[soort]||perKaart.find(([sel])=>r.matches(sel))?.[1];
      const hulp=Number(r.dataset.hulp||0);
      if(soort==='verhoudG'&&hulp>=3||soort==='asB'&&hulp||['bundel','beschrijf'].includes(soort)&&(hulp===2||hulp===1&&r.querySelectorAll('.hulp-ring').length===1))groep=groep.slice(1);
      if(['deelgetal','heel'].includes(soort)&&hulp===2)groep=['schema invullen','berekening','uitkomst'];
      if(soort==='verhoudG'&&hulp===2)groep=['benamingen','aantallen in de tabel','antwoordzin','verhouding in eenvoudigste vorm'];
      if(groep){
        onderdelen=groep;
        uitleg='Per oefening tellen '+groep.length+' onderdelen mee. '+groep.join(' · ')+'.';
        return groep.length;
      }
      if(/^fraction(Amount)?Match/.test(soort))return 3;
      if(r.matches('.gi4-value-card:has(.gi4-svg-solution-answer)'))return Math.max(1,Math.floor(aantal(r,'.gi4-svg-solution-answer')/2));
      if(r.matches('.gi4-jump-row'))return aantal(r,'.gi4-jump-cell .gi4-solution-answer')||1;
      if(soort==='terug'||soort==='terugG')return aantal(r,'.j-box');
      if(soort==='axis')return aantal(r,'[data-basis-model]')||1;
      if(soort==='numbers')return aantal(r,'.basis-number-grid span');
      if(type){uitleg='Eén volledige oefening telt als één antwoord.';return 1}
      if(r.matches('.pv-item,.pv3-item'))return aantal(r,'.pv-row,.pv3-row')||1;
      if(r.matches('.mab-tellen-container,.gi4-row,.gi4-order-row,.gi4-g5-order-line,.gi4-negative-order-card,.gi4-value-card,.gi4-build-number-card,.gi4-g6-build,.gi4-g5-riddle-card')){
        uitleg='De volledige voorstelling of uitwerking telt als één antwoord.';return 1;
      }
      const losse=aantal(r,'.percent-read-item,.percent-color-item,.percent-key-item,.percent-complete-item,.percent-mixed-item,.percent-mistake-row,.roman-calc-row,.gi4-decimal-compare-row,.gi4-decimal-mixed-compare-row,.gi4-decimal-strip-color-row,.gi4-decimal-thousand-write-row,.gi4-quantity-color-question-row,.gi4-mixed-solve-row,.gi4-estimate-compare-row,.gi4-estimate-strip-row,.gi4-decimal-thousand-zoom-exercise,.grid-write-item,.grid-write-mixed-item,.gi4-g5-place-compare-row,.hvp-cell.blank,.drag-cards-rij .kaartje');
      if(losse)return losse;
      if(r.matches('[class*="axis"],[class*="jump"],.gi4-g5-plain-compare-row,.gi4-negative-true-card,.gi4-negative-thermo-card,.gi4-short-value-card,.gi4-g5-fraction-series')){
        const antwoorden=aantal(r,'.gi4-line,.gi4-tick-box:not(:has(.gi4-line)),.gi4-fraction-axis-answer:has(.gi4-solution-answer),.jump-answer-line');
        if(antwoorden)return antwoorden;
      }
      if(r.matches('.gi4-g5-divisibility-rules,.gi4-percent-score-card,.gi4-decimal-mixed-table-card,.gi4-mixed-table-card,.gi4-fraction-common-table')){
        return aantal(r,'tr:has(.gi4-solution-answer)')||1;
      }
      return aantal(r,velden)||1;
    }
    const items=[...el.querySelectorAll(kaarten)].filter(r=>!r.querySelector(kaarten));
    const aantalPunten=items.length?items.reduce((sum,r)=>sum+tel(r),0)+(el.matches('.jump-exercise-block')?aantal(el,'.jump-box:not(.jump-row .jump-box)'):0):tel(el);
    return {aantalPunten,uitleg,onderdelen,oefeningen};
  }
  function _fmtP(n) { return String(n).replace('.', ','); }
  function _parseP(s) { return parseFloat(String(s).replace(',', '.')); }

  // Herbereken totaal = som van alle .score-max waarden (automatisch berekend, niet ingevoerd)
  function _herbereken() {
    const sheet2 = document.getElementById('sheet');
    if (!sheet2) return;
    let totaal = 0;
    sheet2.querySelectorAll('.score-vak .score-max').forEach(el => {
      const v = _parseP(el.textContent.trim());
      if (!isNaN(v)) totaal += v;
    });
    totaal = Math.round(totaal * 2) / 2;
    const totaalEl = document.getElementById('gi-totaal-getal');
    if (totaalEl) totaalEl.textContent = _fmtP(totaal);
  }

  // Maak de totaalbalk bovenaan het werkblad (eenvoudig: ___/totaal)
  function _ensureTotaalBalk() {
    const sheet2 = document.getElementById('sheet');
    if (!sheet2 || sheet2.querySelector('.toets-totaal-wrap')) return;
    const balk = document.createElement('div');
    balk.className = 'toets-totaal-wrap';
    // Score: [invulvak behaalde punten] / [totaal max punten]
    balk.innerHTML =
      '<span class="totaal-label">Score</span>' +
      '<span class="totaal-score-wrap">' +
        '<input type="text" class="score-titel-input" id="gi-score-in" placeholder="___">' +
        '<span class="totaal-slash">/</span>' +
        '<span class="totaal-getal" id="gi-totaal-getal">0</span>' +
      '</span>';
    const header = sheet2.querySelector('.sheetHeader');
    if (header && header.nextSibling) sheet2.insertBefore(balk, header.nextSibling);
    else sheet2.appendChild(balk);
  }

  // Voeg score-vak toe rechts in een bestaande titelbalk (per opdracht)
  function _voegScoreVakToe(titleRow, key) {
    if (!titleRow || titleRow.querySelector('.score-vak')) return;
    const vak = document.createElement('div');
    vak.className = 'score-vak';
    vak.dataset.scoreKey = key;
    vak.innerHTML =
      '<input type="text" class="punten-input" value="" placeholder=" ">' +
      '<span class="score-slash">/</span>' +
      '<span class="score-max">0</span>';
    const tarief=document.createElement('select');
    tarief.className='toets-tarief';
    tarief.setAttribute('aria-label','Punten voor deze opdracht');
    tarief.setAttribute('data-html2canvas-ignore','true');
    tarief.innerHTML='<option value="1">1 punt per oefening</option><option value="0.5">0,5 punt per oefening</option>';
    tarief.value=titleRow.dataset.tarief||'1';
    tarief.addEventListener('change',()=>{
      titleRow.dataset.tarief=tarief.value;
      _updateScoreVakken();
    });
    const info=document.createElement('button');
    info.type='button';info.textContent='i';info.className='punt-info';
    info.setAttribute('aria-label','Hoe worden de punten geteld?');
    info.setAttribute('data-html2canvas-ignore','true');
    info.setAttribute('aria-label','Puntenverdeling bekijken en aanpassen');
    info.onclick=()=>{
      const {basis,oefeningen,delen}=vak._plan;
      const dlg=document.createElement('dialog');dlg.className='j-dialog punten-keuze';
      dlg.innerHTML='<form><strong>Puntenverdeling</strong><p></p><label><input type="radio" name="wijze" value="auto"> Voorgestelde verdeling</label><div class="punt-delen"></div><label><input type="radio" name="wijze" value="zelf"> Zelf bepalen</label><label class="eigen-aantal">Onderdelen per oefening <input type="number" min="1" step="1" required></label><small>Uitgewerkte voorbeelden tellen niet mee.</small><output></output><footer><button type="button">Annuleren</button><button type="submit">Toepassen</button></footer></form>';
      const form=dlg.querySelector('form'),aantal=form.querySelector('input[type=number]'),out=form.querySelector('output');
      const opties=form.querySelector('.punt-delen');
      dlg.querySelector('p').textContent=titleRow.querySelector('.exercise-title').textContent;
      const bewaard=JSON.parse(titleRow.dataset.delen||'[]');
      const telStap='kaarten met ster en alle kaarten samen';
      const kanSplitsen=delen?.includes(telStap);
      const splits=document.createElement('select');
      splits.setAttribute('aria-label','Aantallen beoordelen');
      splits.innerHTML='<option value="samen">Beide aantallen samen tellen</option><option value="apart">Elk aantal apart tellen</option>';
      splits.value=titleRow.dataset.telling||'samen';
      if(kanSplitsen)opties.before(splits);
      function toonDelen(gekozen){
       opties.replaceChildren();
       const lijst=kanSplitsen&&splits.value==='apart'?['kaarten met ster','alle kaarten',...delen.slice(1)]:delen;
       lijst.forEach(naam=>{
        const label=document.createElement('label'),check=document.createElement('input');
        check.type='checkbox';check.checked=!gekozen.length||gekozen.includes(naam);check.value=naam;
        label.append(check,' '+naam);opties.append(label);
       });
      }
      if(delen)toonDelen(bewaard);
      else opties.textContent=info.title;
      splits.onchange=()=>{toonDelen([]);toon()};
      form.elements.wijze.value=titleRow.dataset.aantalDelen&&!bewaard.length?'zelf':'auto';
      aantal.value=titleRow.dataset.aantalDelen||Math.max(1,Math.round(basis/(oefeningen||1)));
      const selectie=()=>[...opties.querySelectorAll('input:checked')].map(b=>b.value);
      function toon(){
        const zelf=form.elements.wijze.value==='zelf';
        aantal.disabled=!zelf;splits.disabled=zelf;
        opties.querySelectorAll('input').forEach(b=>b.disabled=zelf);
        const n=zelf?Number(aantal.value)*oefeningen:delen?selectie().length*oefeningen:basis;
        out.textContent=n+' × '+_fmtP(tarief.value)+' = '+_fmtP(n*Number(tarief.value))+' punten';
        form.querySelector('[type=submit]').disabled=!n;
      }
      form.oninput=toon;
      form.onsubmit=e=>{
        e.preventDefault();
        delete titleRow.dataset.telling;
        delete titleRow.dataset.delen;delete titleRow.dataset.aantalDelen;
        if(!aantal.disabled)titleRow.dataset.aantalDelen=aantal.value;
        else if(delen&&(selectie().length!==delen.length||kanSplitsen&&splits.value==='apart')){
          if(kanSplitsen)titleRow.dataset.telling=splits.value;
          titleRow.dataset.delen=JSON.stringify(selectie());
          titleRow.dataset.aantalDelen=selectie().length;
        }
        _updateScoreVakken();dlg.close();
      };
      form.querySelector('button').onclick=()=>dlg.close();
      document.body.append(dlg);dlg.onclose=()=>dlg.remove();toon();dlg.showModal();
    };
    vak.prepend(info,tarief);
    const inner = titleRow.querySelector('.title-row-inner');
    if (inner) inner.appendChild(vak);
  }

  // Bereken en toon de max-punten per opdracht (som van alle blokken met die key)
  function _updateScoreVakken() {
    const sheet2 = document.getElementById('sheet');
    if (!sheet2) return;
    // Per titleKey: tel alle invulvakken van bijhorende oefening-blokken
    const keyTotalen = {};
    const eenheden = {},schema={};
    const selectors = [
      '.exercise', '.jump-exercise-block', '.mixed-exercise-block',
      '.rekentaal-exercise-block', '.basis-block', '.gi4-block',
      '.sequence-exercise-block', '.honderdveld-exercise-block',
      '.mab-exercise-block', '.placevalue-exercise-block',
      '.hvp-block', '.hvicons-block', '.gb1000-exercise-block',
    ];
    sheet2.querySelectorAll(selectors.join(',')).forEach(blok => {
      const key = blok.dataset.titleKey;
      if (!key) return;
      if(blok.parentElement.closest(selectors.join(','))?.dataset.titleKey===key)return;
      const {aantalPunten,uitleg,onderdelen,oefeningen}=_telPunten(blok);
      const groep=schema[key]??={oefeningen:0,onderdelen};
      groep.oefeningen+=oefeningen;
      if(JSON.stringify(onderdelen)!==JSON.stringify(groep.onderdelen))groep.onderdelen=null;
      eenheden[key]=uitleg;
      keyTotalen[key]=(keyTotalen[key]||0)+aantalPunten;
    });
    // Update score-max per score-vak
    sheet2.querySelectorAll('.score-vak').forEach(vak => {
      const key = vak.dataset.scoreKey;
      const rij=vak.closest('.title-row');
      const basis=keyTotalen[key]||0;
      const {oefeningen,onderdelen}=schema[key]||{oefeningen:0};
      const delen=onderdelen&&onderdelen.length*oefeningen===basis?onderdelen:null;
      const keuzeAantal=Number(rij.dataset.aantalDelen);
      const max=keuzeAantal?keuzeAantal*oefeningen:basis;
      vak._plan={basis,oefeningen,delen};
      const keuze=vak.querySelector('.toets-tarief'),uitleg=eenheden[key]||'';
      const eenheid=keuzeAantal||uitleg.includes('onderdelen')?'onderdeel':'antwoord';
      if(keuze.dataset.eenheid!==eenheid){
        keuze.dataset.eenheid=eenheid;
        keuze.options[0].textContent='1 punt per '+eenheid;
        keuze.options[1].textContent='0,5 punt per '+eenheid;
        keuze.setAttribute('aria-label','Punten per '+eenheid);
      }
      const tekst=keuzeAantal?'Aangepast':'Verdeling';
      if(vak.querySelector('.punt-info').textContent!==tekst)vak.querySelector('.punt-info').textContent=tekst;
      keuze.title=uitleg;
      vak.querySelector('.punt-info').title=uitleg;
      const maxEl = vak.querySelector('.score-max');
      const waarde=_fmtP(max*Number(vak.querySelector('.toets-tarief').value));
      if(maxEl&&document.activeElement!==maxEl&&maxEl.textContent!==waarde)maxEl.textContent=waarde;
    });
    // Herbereken totaal
    _herbereken();
  }

  // Scan titelbalk-rijen en voeg score-vakken toe waar ze ontbreken
  function _scanEnVoegPuntenToe() {
    const sheet2 = document.getElementById('sheet');
    if (!sheet2 || window._giModus !== 'toets') return;
    _ensureTotaalBalk();
    sheet2.querySelectorAll('.title-row').forEach(row => {
      const keyEl = row.querySelector('.exercise-title[data-title-key]');
      if (!keyEl || /_(info|intro|explain|memo)$/.test(keyEl.dataset.titleKey)||/kijk en leer/i.test(keyEl.textContent)) return;
      _voegScoreVakToe(row, keyEl.dataset.titleKey);
    });
    // Dubbele rAF: wacht tot alle oefening-DOM zeker gesettled is
    requestAnimationFrame(() => requestAnimationFrame(() => _updateScoreVakken()));
  }

  document.addEventListener('DOMContentLoaded',()=>{
    const sheet=document.getElementById('sheet');
    if(!sheet)return;
    new MutationObserver(changes=>{
      if(window._giModus!=='toets')return;
      if(changes.some(c=>[...c.addedNodes,...c.removedNodes].some(n=>n.nodeType===1&&n.matches('.title-row,.gi4-block,.row-delete-wrap,.basis-block,.exercise,[data-title-key],.jump-box,.seq-box,.kaartje,input')))){
        _scanEnVoegPuntenToe();
      }
    }).observe(sheet,{childList:true,subtree:true});
  });
  // Lees bij elke download de actuele opdrachtvolgorde en hetzelfde rekenplan als de toets.
  function correctieblad(){
    if(window._giModus!=='toets')return;
    _scanEnVoegPuntenToe();
    _updateScoreVakken();
    const sheet=document.getElementById('sheet');
    const pdf=new window.jspdf.jsPDF({unit:'mm',format:'a4'});
    const schoon=t=>t.replace(/\s+/g,' ').replace(/≤/g,'<=').replace(/≥/g,'>=').replace(/≠/g,'<>').replace(/−/g,'-').replace(/→/g,'->').replace(/[^ -~À-ÿ‘’“”–…]/gu,'').trim();
    const titel=schoon(sheet.querySelector('.sheetHeader h2')?.textContent||'Toets getalinzicht');
    const totaal=document.getElementById('gi-totaal-getal').textContent;
    const font=(size,bold=false)=>{pdf.setFont('helvetica',bold?'bold':'normal');pdf.setFontSize(size)};
    const rechts=(str,y)=>pdf.text(str,193,y,{align:'right'});
    let y;
    function kop(){
      pdf.setTextColor(14,108,98);font(10,true);pdf.text('GETALINZICHT   /   CORRECTIEBLAD',17,18);
      pdf.setTextColor(25,55,80);font(19,true);pdf.text('Puntenverdeling',17,29);rechts('_____ / '+totaal,29);
      font(11);const regels=pdf.splitTextToSize(titel,175);
      pdf.text(regels,17,38);y=38+regels.length*5;
      pdf.text('Naam   ____________________________________       Datum   _________________',17,y+5);
      y+=13;
    }
    kop();
    let nummer=0;
    for(const vak of sheet.querySelectorAll('.score-vak')){
      const rij=vak.closest('.title-row'),data=rij.dataset;
      const {basis,oefeningen,delen}=vak._plan;
      const tarief=vak.querySelector('.toets-tarief');
      const max=vak.querySelector('.score-max').textContent;
      if(!Number(_parseP(max)))continue;
      const gekozen=Number(data.aantalDelen);
      const onderdelen=data.delen?JSON.parse(data.delen):gekozen?null:delen;
      const aantal=gekozen?gekozen*oefeningen:basis;
      const per=gekozen||onderdelen?.length;
      const som=(per?oefeningen+' × '+per+' × ':aantal+' × ')+_fmtP(tarief.value)+' = '+max;
      const tekst=gekozen?'Eigen verdeling van de leerkracht. '+gekozen+' '+(gekozen===1?'onderdeel':'onderdelen')+' per oefening.':
        tarief.title.includes('onderdelen')?'Alleen de onderdelen die de leerling zelf invult, tellen mee.':tarief.title;
      font(11,true);
      const titelregels=pdf.splitTextToSize(++nummer+'. '+schoon(rij.querySelector('.exercise-title').textContent),139);
      font(10);
      const regels=pdf.splitTextToSize(onderdelen?'Per onderdeel '+_fmtP(tarief.value)+' punt   |   '+onderdelen.join('   •   '):tekst,169);
      const hoogte=18+titelregels.length*5+regels.length*4.6;
      if(y+hoogte>276){pdf.addPage();kop()}
      pdf.setFillColor(232,245,245);pdf.roundedRect(16,y,178,6+titelregels.length*5,2,2,'F');
      font(11,true);pdf.text(titelregels,19,y+6.6);rechts('____ / '+max,y+6.6);
      y+=12+titelregels.length*5;
      font(10);pdf.text(regels,19,y,{lineHeightFactor:1.28});
      y+=regels.length*4.6;
      font(10,true);rechts(som,y);y+=6;
    }
    if(!nummer)throw Error('Voeg eerst een opdracht met punten toe aan de toets.');
    const n=pdf.getNumberOfPages();
    for(let i=1;i<=n;i++){
      pdf.setPage(i);font(9);pdf.setTextColor(72,98,118);
      pdf.text('Uitgewerkte voorbeelden tellen niet mee.',17,284);rechts(i+' / '+n,284);
    }
    return pdf.output('blob');
  }
  // Publieke API
  window.GI_Toets = {
    correctieblad,
    setModus(m) {
      window._giModus = m;
      document.body.classList.toggle('modus-toets', m === 'toets');
      document.body.classList.toggle('modus-werkbundel', m === 'werkbundel');
      const sheet2 = document.getElementById('sheet');
      if (m === 'toets') {
        _ensureTotaalBalk();
        _scanEnVoegPuntenToe();
      } else {
        sheet2?.querySelectorAll('.score-vak, .toets-totaal-wrap').forEach(el => el.remove());
      }
    },
    herbereken: _herbereken,
    scanEnVoeg: _scanEnVoegPuntenToe,
    updateScoreVakken: _updateScoreVakken,
  };
  /* ══ EINDE PUNTENSYSTEEM ══════════════════════════════════ */

  const $  = s => document.querySelector(s);
  const $$ = s => Array.from(document.querySelectorAll(s));
  const sheet = $('#sheet');
  const NS    = 'http://www.w3.org/2000/svg';
  const PAD_L = 40, PAD_R = 30;

  // Hulpfunctie voor getallenlijn blanks-modus (ook gebruikt door gi-preview.js intern)
  function wantLabel(val, o) {
    if (o.showOnly && o.showOnly.length > 0) return o.showOnly.includes(val);
    return o.showOnes ||
      (o.showTens  && val % 10 === 0) ||
      (o.showFives && val % 5  === 0) ||
      (o.showZero  && val === 0) ||
      (o.showEnds  && (val === o.start || val === o.end));
  }

  function bindThrottled(el, fn, delay=350){
    if (!el) return;
    let lock = false, previousGrade;
    el.addEventListener('click', () => {
      const currentGrade=document.querySelector('.sidebar').dataset.graad;
      if (lock && previousGrade===currentGrade) return;
      previousGrade=currentGrade;
      lock = true;
      try { fn(); } finally { setTimeout(()=>lock=false, delay); }
    });
  }


  /* =====================  HULPJES  ===================== */
  function clamp(v, lo, hi){ return Math.max(lo, Math.min(hi, v)); }
// ===== 100-veld met pictogrammen (keuze 10) =====

// === 11. 100-veld – Puzzelstukken =========================================

// sjablonen (x = vakje van het puzzelstuk)
const HVP_TEMPLATES = {
  small: [
    ["xxx","..x","..x"],            // 5
    ["xxxx","x..."],                // 5
    ["xxx",".x.",".x."]            // 5
  ],
  medium: [
    ["xxxx","xx.."],                // 6
    ["xxx.",".xx.","..x."],         // 6
    ["xxxx",".xx."]                 // 6
  ],
  large: [
    ["xxxx","xxx."],                // 7
    ["xxx.","xxx.",".x.."],         // 7
    ["xxxxx",".xxx."]               // 8
  ]
};

// helpers
const hvpRand   = n   => Math.floor(Math.random() * n);
const hvpChoice = arr => arr[hvpRand(arr.length)];

// roteer/spiegel sjabloon
function hvpTransform(shape){
  let m = shape.map(r => r.split(''));
  const k = hvpRand(4);                         // 0–3 rotaties
  for (let r = 0; r < k; r++){
    const R = m[0].length, C = m.length;
    const rot = Array.from({length:R}, () => Array(C).fill('.'));
    for (let i=0;i<C;i++) for (let j=0;j<R;j++) rot[j][C-1-i] = m[i][j];
    m = rot;
  }
  if (Math.random() < .5) m = m.map(row => row.slice().reverse()); // 50% flip
  return m.map(r => r.join(''));
}

// cellenlijst opbouwen
function hvpBuildPieceRowsCols(transformed){
  const rows = transformed.length;
  const cols = transformed[0].length;
  const cells = [];
  for (let r=0;r<rows;r++){
    for (let c=0;c<cols;c++){
      if (transformed[r][c] === 'x') cells.push([r,c]);
    }
  }
  return {rows, cols, cells};
}

// één puzzelkaart maken
// één puzzelkaart maken — respecteert exact het gekozen # gegeven getallen
// Toon exact 'revealExact' gegeven cijfers; de rest blanco
function createHvPuzzleCard(revealExact, sizeKey){
  const shape = hvpChoice(HVP_TEMPLATES[sizeKey]);
  const sh = hvpTransform(shape);
  const {rows, cols, cells} = hvpBuildPieceRowsCols(sh);

  // anker binnen 10x10
  const r0 = hvpRand(10 - rows + 1);
  const c0 = hvpRand(10 - cols + 1);

  // getallen van het 100-veld
  const numbers = cells.map(([dr,dc]) => r0*10 + c0 + 1 + dr*10 + dc);

  // exact aantal zichtbare vakjes (= gegeven cijfers)
const total  = numbers.length;
const reveal = Math.max(1, Math.min(Number.isFinite(revealExact) ? revealExact : 3, total - 1));

// Kies exact 'reveal' indices via shuffle (robuust tegen “dubbele picks”)
const allIdx = Array.from({length: total}, (_, i) => i);
for (let i = allIdx.length - 1; i > 0; i--) {
  const j = Math.floor(Math.random() * (i + 1));
  [allIdx[i], allIdx[j]] = [allIdx[j], allIdx[i]];
}
const revealIdx = new Set(allIdx.slice(0, reveal));

// DOM
const card = document.createElement('div');
card.className = 'hvp-card';
card.dataset.reveal = String(reveal);
card.dataset.total  = String(total);

const piece = document.createElement('div');
piece.className = 'hvp-piece';
piece.style.gridTemplateColumns = `repeat(${cols}, 34px)`;
piece.style.gridAutoRows = '34px';

// (vul de cellen zoals u al deed…)

  for (let r=0;r<rows;r++){
    for (let c=0;c<cols;c++){
      if (sh[r][c] !== 'x'){
        const hole = document.createElement('div');
        hole.style.width = '34px'; hole.style.height = '34px';
        piece.appendChild(hole);
        continue;
      }
      const idx = cells.findIndex(([rr,cc]) => rr===r && cc===c);
      const n   = numbers[idx];

      const cell = document.createElement('div');
      const isGiven = revealIdx.has(idx);
      cell.className   = 'hvp-cell ' + (isGiven ? 'given' : 'blank');
      cell.textContent = isGiven ? n : '';
      if (!isGiven) cell.dataset.giAnswer = n;
      piece.appendChild(cell);
    }
  }

  card.appendChild(piece);
  card.classList.add('row-delete-wrap');
  card.appendChild(createRowDeleteButton(card));
  return card;
}

// max #vakjes voor gekozen grootte
function hvpMaxCellsForSize(sizeKey){
  const shapes = HVP_TEMPLATES[sizeKey] || [];
  return Math.max(1, ...shapes.map(s => s.join('').split('').filter(ch => ch === 'x').length));
}

// generator
function addHvPuzzleExercises(){
  const nCards  = parseInt(document.getElementById('hvpCount').value, 10) || 4;
  const sizeKey = (document.getElementById('hvpSize').value || 'medium');

  // Zorg dat #hvpGiven altijd een geldig getal is binnen 1..(max - 1)
const field = document.getElementById('hvpGiven');
const maxAllowed = Math.max(1, hvpMaxCellsForSize(sizeKey) - 1);
if (field) {
  field.setAttribute('type','number');
  field.setAttribute('min','1');
  field.setAttribute('max', String(maxAllowed));
}

  // UI-waarde begrenzen: min 1, max (vakjes-1)
  const rawGiven = parseInt(document.getElementById('hvpGiven').value, 10);
  const maxGiven = Math.max(1, hvpMaxCellsForSize(sizeKey) - 1);
  const given    = Math.max(1, Math.min(Number.isFinite(rawGiven) ? rawGiven : 3, maxGiven));
  document.getElementById('hvpGiven').value = String(given);  // toon effectieve waarde

  const key = 'hvpuzzle';
  ensureTitleOnce(sheet, key, 'Vul de ontbrekende getallen in.');
  _registerAddFn(key, () => _voegHvpItemToe(key));

  const block = document.createElement('div');
  block.className = 'hvp-block';
  block.dataset.titleKey = key;
  block.appendChild(createDeleteButton(block));

  const grid = document.createElement('div');
  grid.className = 'hvp-grid';

  for (let i=0; i<nCards; i++){
    grid.appendChild(createHvPuzzleCard(given, sizeKey));
  }

  // eerste rij (3 kaarten) aan de titel vast
  const head = document.createElement('div');
  head.className = 'hvp-first keep-with-title';
  head.style.display = 'grid';
  head.style.gridTemplateColumns = 'repeat(3, minmax(0,1fr))';
  head.style.gap = getComputedStyle(grid).gap || '18px';
  for (let i=0; i<3 && grid.firstChild; i++) head.appendChild(grid.firstChild);

  block.appendChild(head);
  block.appendChild(grid);
  placeAfterLastOfKey(block, key);
}

// knop
(function(){
  const btn = document.getElementById('btnAddHvPuzzle');
  if (btn) btn.addEventListener('click', addHvPuzzleExercises);
})();

function buildHundredGrid(){
  // maakt een DOM-100-veld (10x10) met nummers 1..100 en returnt {wrap, grid}
  const wrap = document.createElement('div');
  wrap.className = 'hvicons-board';

  const grid = document.createElement('div');
  grid.className = 'honderdveld-grid';    // gebruikt uw bestaande cell-stijl

  for (let n = 1; n <= 100; n++){
    const cell = document.createElement('div');
    cell.className = 'honderdveld-cell';
    cell.textContent = n;
    cell.dataset.n = n;
    grid.appendChild(cell);
  }
  wrap.appendChild(grid);
  return { wrap, grid };
}

function iconPool(theme){
  if (theme === 'letters'){
    return ['A','B','C','D','E','F','G','H'];
  }

  if (theme === 'vrij'){
    // vrije pictogrammen
    return ['😊','❤️','☁️','⭐','🌈','🌻','🎈','🎵'];
  }

  // default: herfst-emoji’s (veilig, geen assets nodig)
  return ['🍁','🍄','🐿️','🦔','🌰','🎃','🍂','👨‍🌾'];
}


// Zet pictogrammen ín de juiste cellen (geen absolute positie meer)
function placeIcons(boardEl, count, theme, showNumbers){
  const icons = iconPool(theme).slice(0, Math.max(2, Math.min(count, 8)));
  const grid  = boardEl.querySelector('.honderdveld-grid');
  const chosen = new Set();
  const used = [];

  // Eerst: vul (of wis) de nummers in alle cellen
  Array.from(grid.children).forEach((cell, idx) => {
    cell.classList.remove('no-number');
    cell.textContent = showNumbers ? (idx+1) : '';  // overige getallen tonen of niet
  });

  // Daarna: zet pictogrammen in enkele cellen
  while (used.length < icons.length){
    const pos = 1 + Math.floor(Math.random() * 100);   // 1..100
    if (chosen.has(pos)) continue;
    chosen.add(pos);

    const cell = grid.children[pos-1];
    if (!cell) continue;

    // In pictogram-cellen verbergen we het getal
    cell.classList.add('no-number');
    cell.textContent = '';

    const span = document.createElement('span');
    span.className = 'hv-icon-in-cell';
    span.textContent = icons[used.length];
    cell.appendChild(span);

    used.push({ icon: icons[used.length], n: pos });
  }
  return used; // voor de legenda
}

function buildLegend(items){
  const legend = document.createElement('div');
  legend.className = 'hvicons-legend';

  items.forEach(({icon,n}) => {
    const row = document.createElement('div');
    row.className = 'hvicons-legend-item';

    const ico = document.createElement('div');
    ico.className = 'hvicons-legend-icon';
    ico.textContent = icon;

    const input = document.createElement('input');
    input.dataset.giAnswer = n;
    row.append(ico, input);
    legend.appendChild(row);
  });
  return legend;
}

function addHvIconsExercises(){
  const nCards   = parseInt(document.getElementById('hvIconsCount').value, 10) || 2;
  const perCard  = parseInt(document.getElementById('hvIconsPerCard').value, 10) || 6;
  const theme    = document.getElementById('hvIconsTheme').value || 'herfst';
  const showNumbers = !!document.getElementById('hvIconsShowNumbers')?.checked;   // ← NIEUW

  const key = 'hvicons';
  ensureTitleOnce(sheet, key, 'Schrijf de getallen op bij elk pictogram.');
  _registerAddFn(key, () => _voegHvIconsItemToe(key));

 const block = document.createElement('div');
block.className = 'hvicons-block';                 // niet alles samen vastzetten

block.dataset.titleKey = key;

  const grid = document.createElement('div');
  grid.className = 'hvicons-grid';

  for (let i = 0; i < nCards; i++){
    const card = document.createElement('div');
    card.className = 'hvicons-card row-delete-wrap';
    card.appendChild(createRowDeleteButton(card));

    // 100-veld
    const { wrap } = buildHundredGrid();
    card.appendChild(wrap);

    // pictogrammen plaatsen (na append zodat posities kloppen)
    const items = placeIcons(wrap, perCard, theme, showNumbers);

    // legenda met invulvakjes
    card.appendChild(buildLegend(items));

    grid.appendChild(card);
  }

  // eerste rij (1 kaart) bij de titel houden
const head = document.createElement('div');
head.className = 'hvicons-first keep-with-title';
head.style.display = 'grid';
head.style.gridTemplateColumns = '1fr';            // 1 kaart per rij
head.style.gap = getComputedStyle(grid).gap || '20px';
for (let i=0; i<1 && grid.firstChild; i++) head.appendChild(grid.firstChild);


  block.appendChild(head);
  block.appendChild(grid);
  placeAfterLastOfKey(block, key);
}

// knop
(function(){
  const btn = document.getElementById('btnAddHvIcons');
  if (btn) btn.addEventListener('click', addHvIconsExercises);
})();

// --- Getalbeelden tot 1000 ---
// Bouw het visuele H/T/E-beeld in één vlak (zoals in de voorbeelden)
// vervanging: compacte honderdvelden-weergave
function createGetalbeeld1000Visual(num){
  const h = Math.floor(num / 100);       // volle honderden
  const rest = num % 100;                // remainder 0..99
  const tens = Math.floor(rest / 10);
  const ones = rest % 10;

  const wrap = document.createElement('div');
  wrap.className = 'gb1000-visual';      // gebruikt het NIEUWE CSS-blok

  // 1) Volle honderdvakken, volledig blauw
  for (let i = 0; i < h; i++) {
    wrap.appendChild(createHundredSquareSVG(false));
  }

  // 2) Eén resterend honderdveld met groene tientallen + gele eenheden
  if (rest > 0) {
    const hv = document.createElement('div');
    hv.className = 'gb1000-hvwrap';

    const grid = document.createElement('div');
    grid.className = 'honderdveld-grid';

    for (let j = 1; j <= 100; j++) {
      const cell = document.createElement('div');
      cell.className = 'honderdveld-cell';
      if (j <= tens * 10) cell.classList.add('filled-ten');
      else if (j <= rest) cell.classList.add('filled-unit');
      grid.appendChild(cell);
    }
    hv.appendChild(grid);
    wrap.appendChild(hv);
  }

  return wrap;
}

function addGetalbeelden1000(){
  const count  = parseInt(document.getElementById('gb1000Count').value, 10) || 4;
  const maxVal = parseInt((document.getElementById('gb1000Max') || {value:'999'}).value, 10) || 999;
  const key   = 'gb1000';
  ensureTitleOnce(sheet, key, 'Hoeveel tel je? Vul in.');
  _registerAddFn(key, () => _voegGb1000ItemToe(key));

  const block = document.createElement('div');
  block.className = 'gb1000-exercise-block';
  block.dataset.titleKey = key;

  const grid = document.createElement('div');
  grid.className = 'gb1000-grid';

  for(let i=0;i<count;i++){
    const num  = Math.floor(Math.random() * Math.min(maxVal, 999)) + 1;
    const card = document.createElement('div');
    card.className = 'gb1000-card row-delete-wrap';
    card.appendChild(createRowDeleteButton(card));

    const visual = createGetalbeeld1000Visual(num);
    // Bij tot 100: grote hvwrap + enkelvoudige visual (geen grid van 100px)
    if (maxVal <= 100) {
      visual.querySelectorAll('.gb1000-hvwrap').forEach(el => {
        el.classList.add('gb1000-hvwrap-groot');
      });
      visual.classList.add('gb1000-visual-enkel');
    }
    card.appendChild(visual);

    // invulschema: T/E tabel + numBox
    const table = document.createElement('table');
    table.className = 'honderdveld-te-table';
    table.innerHTML = `
  <tr>
    <td class="te-label t">T</td>
    <td class="te-label e">E</td>
  </tr>
  <tr>
    <td><input type="text"></td>
    <td><input type="text"></td>
  </tr>`;
    const numBox = document.createElement('input');
    numBox.type = 'text';
    numBox.className = 'honderdveld-num-box';

    if (maxVal <= 100) {
      // Tot 100: visual boven, tabel + numBox eronder gecentreerd
      // Gebruik block layout op card zodat visual en task echt onder elkaar staan
      card.style.display = 'flex';
      card.style.flexDirection = 'column';
      card.style.alignItems = 'center';
      card.style.gap = '8px';
      const task = document.createElement('div');
      task.className = 'gb1000-task-onder';
      task.append(table, numBox);
      giPlaceAnswers(task, num, maxVal > 100, true);
      card.appendChild(task);
    } else {
      // Tot 1000: TE-tabel uitbreiden met H-kolom
      table.innerHTML = `
  <tr>
    <td class="te-label h" style="background:#42a5f5;color:#fff">H</td>
    <td class="te-label t">T</td>
    <td class="te-label e">E</td>
  </tr>
  <tr>
    <td><input type="text"></td>
    <td><input type="text"></td>
    <td><input type="text"></td>
  </tr>`;
      const task = document.createElement('div');
      task.className = 'honderdveld-task';
      task.append(table, numBox);
      giPlaceAnswers(task, num, maxVal > 100, true);
      card.appendChild(task);
    }

    grid.appendChild(card);
  }

  // Eerste rij (2 kaarten) bij de titel houden
  const head = document.createElement('div');
  head.className = 'gb1000-first keep-with-title';
  head.style.display = 'grid';
  head.style.gridTemplateColumns = 'repeat(2, minmax(0,1fr))';
  head.style.gap = getComputedStyle(grid).gap || '16px';
  for(let i=0;i<2 && grid.firstChild;i++){ head.appendChild(grid.firstChild); }

  block.appendChild(head);
  block.appendChild(grid);
  placeAfterLastOfKey(block, key);
}

// knop activeren
(function(){
  const btn = document.getElementById('btnAddGB1000');
  if(!btn) return;
  btn.addEventListener('click', addGetalbeelden1000);
})();


  function _mkArrowMarker(defs, color='#333'){
    const m=document.createElementNS(NS,'marker');
    m.setAttribute('id','pvArrowDyn');
    m.setAttribute('viewBox','0 0 8 8');
    m.setAttribute('refX','7'); m.setAttribute('refY','4');
    m.setAttribute('markerWidth','6'); m.setAttribute('markerHeight','6');
    m.setAttribute('orient','auto-start-reverse');
    const tip=document.createElementNS(NS,'path');
    tip.setAttribute('d','M0 0 L8 4 L0 8 Z');
    tip.setAttribute('fill',color);
    m.appendChild(tip); defs.appendChild(m);
  }
  function _drawElbow(svg, x0, y0, yMid, xEnd){
    const p=document.createElementNS(NS,'path');
    p.setAttribute('d',`M ${x0} ${y0} V ${yMid} H ${xEnd}`);
    p.setAttribute('fill','none'); p.setAttribute('stroke','#333'); p.setAttribute('stroke-width','1.6');
    p.setAttribute('marker-end','url(#pvArrowDyn)');
    svg.appendChild(p);
    return p;
  }

  let addedTitles = new Set();

  // Map van titleKey → addFunctie (voor de "+ oefening"-knop)
  const _addFnForKey = {};
  function _registerAddFn(key, fn) { _addFnForKey[key] = fn; }
  window._registerAddFn = _registerAddFn;

  // Hulp: roep een addFn aan maar forceer count=1 via de count-input
  function _eenToevoegen(fn, countSelector) {
    if (!countSelector) { fn(); return; }
    const el = typeof countSelector === 'string' ? $(countSelector) : countSelector;
    if (!el) { fn(); return; }
    const orig = el.value;
    el.value = '1';
    try { fn(); } finally { el.value = orig; }
  }

  function ensureTitleOnce(container, key, text){
    if (!addedTitles.has(key)) {
      const row = document.createElement('div');
      row.className = 'title-row';

      // Blauwe titelbalk met lijn
      const inner = document.createElement('div');
      inner.className = 'title-row-inner';

      // Opdrachtzin als titel in blauwe balk
      const h = document.createElement('div');
      h.className = 'exercise-title';
      h.dataset.titleKey = key;
      h.textContent = text;

      // "+ oefening"-knop
      const addBtn = document.createElement('button');
      addBtn.type = 'button';
      addBtn.className = 'title-add-btn';
      addBtn.innerHTML = '+ oefening';
      addBtn.addEventListener('click', () => {
        const fn = _addFnForKey[key];
        if (fn) fn();
      });

      // Verwijder-knop
      const delBtn = document.createElement('button');
      delBtn.type = 'button';
      delBtn.className = 'title-delete-btn';
      delBtn.innerHTML = '\u00D7';
      delBtn.addEventListener('click', () => {
        document.querySelectorAll(`[data-title-key="${key}"]:not(.exercise-title)`).forEach(el => el.remove());
        // honderdveld-rows worden opgeruimd via bubble-up
        row.remove();
        addedTitles.delete(key);
      });

      inner.appendChild(h);
      inner.appendChild(addBtn);
      inner.appendChild(delBtn);

      row.appendChild(inner);
      container.appendChild(row);
      addedTitles.add(key);
    }
  }

  window.GI_BasisBridge = { title: ensureTitleOnce, register: _registerAddFn };

  // Bevries de renderbreedte van een blok en bijbehorend SVG
function freezeBlockWidth(block, svg){
  const w = Math.round(svg.getBoundingClientRect().width || block.getBoundingClientRect().width);
  block.style.width = w + 'px';
  svg.style.width = w + 'px';
  svg.style.maxWidth = 'none';
}

  // Zet een nieuw blok direct na de laatste oefening met dezelfde titleKey.
// Bestaat er nog geen? Plaats het blok dan direct na de titelrij (of anders onderaan).
function placeAfterLastOfKey(el, key){
  const _sheet = document.getElementById('sheet');
  if (!_sheet) return;
  const list = _sheet.querySelectorAll(`[data-title-key="${key}"]:not(.exercise-title)`);
  if (list.length) { list[list.length - 1].after(el); }
  else {
    const titleRow = document.querySelector(`.exercise-title[data-title-key="${key}"]`)?.closest('.title-row');
    if (titleRow) { titleRow.after(el); }
    else { _sheet.appendChild(el); }
  }
  // Score-vakken updaten na plaatsing (toets-modus) — dubbele rAF voor DOM-settling
  requestAnimationFrame(() => requestAnimationFrame(() => {
    if (window.GI_Toets) { window.GI_Toets.scanEnVoeg(); window.GI_Toets.updateScoreVakken(); }
  }));
}

  const createDeleteButton = (target) => {
    const btn = document.createElement('button');
    btn.className = 'delete-btn'; btn.innerHTML = '&times;'; btn.type='button';
    btn.addEventListener('click', () => {
      const titleKey = target.dataset.titleKey;
      const parent = target.parentElement;
      target.remove();
      const remainingBlock = document.querySelector(`[data-title-key="${titleKey}"]:not(.exercise-title)`);
      if (!remainingBlock) {
        const titleRow = document.querySelector(`.exercise-title[data-title-key="${titleKey}"]`)?.closest('.title-row');
        if (titleRow) titleRow.remove();
        addedTitles.delete(titleKey);
      }
      // honderdveld-row wordt opgeruimd via de bubble-up lus
    }, {once:true});
    return btn;
  };
  const group = p => { const g=document.createElementNS(NS,'g'); p.appendChild(g); return g; };
  const line  = (p,x1,y1,x2,y2,str,w) => { const l=document.createElementNS(NS,'line'); l.setAttribute('x1',x1); l.setAttribute('y1',y1); l.setAttribute('x2',x2); l.setAttribute('y2',y2); l.setAttribute('stroke',str||'#6b879a'); l.setAttribute('stroke-width',w||'2'); p.appendChild(l); return l; };
  const label = (p,x,y,txt) => { const g=group(p); const r=document.createElementNS(NS,'rect'); r.setAttribute('x',x-16); r.setAttribute('y',y-24); r.setAttribute('width',32); r.setAttribute('height',22); r.setAttribute('fill','#fff'); r.setAttribute('stroke','#6b879a'); r.setAttribute('stroke-width','2'); r.setAttribute('rx',6); g.appendChild(r); const t=document.createElementNS(NS,'text'); t.setAttribute('x',x); t.setAttribute('y',y-8); t.setAttribute('text-anchor','middle'); t.setAttribute('font-size','13'); t.setAttribute('font-weight','700'); t.textContent=String(txt); g.appendChild(t); };
// Per-rij delete
// Per-rij delete (robuust)
function createRowDeleteButton(target){
  const btn = document.createElement('button');
  btn.type = 'button';
  btn.className = 'row-delete-btn';
  btn.textContent = '×';

  btn.addEventListener('click', (ev) => {
    ev.preventDefault();
    ev.stopPropagation();

    // Verwijder de rij/kaart zelf
    const parentBefore = target.parentElement;
    const titleKey = target.dataset.titleKey; // meestal niet gezet op rij, wel op blok

    target.remove();

    // Als de directe container leeg is, verwijder die ook
    // En als diens parent dan ook leeg is, verwijder die ook (bv. lege blok-wrapper)
    let p = parentBefore;
    while (p && !p.id && p !== document.body) {
      // Controleer of er echte inhoud over is (niet enkel delete-knoppen)
      const echteKinderen = Array.from(p.children || []).filter(el => {
        const cl = el.classList;
        // Sla knoppen over
        if (cl.contains('delete-btn') || cl.contains('row-delete-btn') ||
            cl.contains('title-add-btn') || cl.contains('title-delete-btn')) return false;
        // Sla lege container-divs over (mixed-grid, mixed-first, fillnext-grid, etc.)
        const isLegeContainer = (
          cl.contains('mixed-grid') || cl.contains('mixed-first') ||
          cl.contains('fillnext-grid') || cl.contains('fillnext-first') ||
          cl.contains('mab-grid-layout') || cl.contains('mab-first') ||
          cl.contains('hvp-grid') || cl.contains('hvp-first') ||
          cl.contains('gb1000-grid') || cl.contains('gb1000-first') ||
          cl.contains('pv-grid') || cl.contains('pv-first') ||
          cl.contains('pv3-grid') ||
          cl.contains('honderdveld-row')
        ) && el.children.length === 0;
        if (isLegeContainer) return false;
        // Ook lege containers met enkel knoppen tellen niet mee
        if (el.children.length > 0) {
          const echteSubKinderen = Array.from(el.children).filter(sub =>
            !sub.classList.contains('delete-btn') && !sub.classList.contains('row-delete-btn')
          );
          if (echteSubKinderen.length === 0) return false;
        }
        return true;
      });
      if (echteKinderen.length === 0) {
        const ouder = p.parentElement;
        p.remove();
        p = ouder;
      } else {
        break;
      }
    }

    // Als er helemaal geen blokken meer zijn met dit titleKey, verwijder de titel
    if (titleKey){
      const remaining = document.querySelector(`[data-title-key="${titleKey}"]:not(.exercise-title)`);
      if (!remaining){
        const titleRow = document.querySelector(`.exercise-title[data-title-key="${titleKey}"]`)?.closest('.title-row');
        if (titleRow) titleRow.remove();
      }
    }
  });

  return btn;
}

  /* ── Getallenlijn naar sheet ───────────────────────────── */
  function addExerciseToSheet(){
    const o = window.GI_Preview ? window.GI_Preview.getRulerOpts() : {}; if(o.end<=o.start){alert('Tot en met moet groter zijn dan Van.');return;}
    let titleKey=null, titleText=null;
    if (o.mode==='drag'){ titleKey='ruler_drag'; titleText='Verbind de getallen met de getallenlijn.'; }
    if (o.mode==='blanks'){ titleKey='ruler_blanks'; titleText='Vul de ontbrekende getallen in.'; }
    if (titleKey) { ensureTitleOnce(sheet, titleKey, titleText); _registerAddFn(titleKey, addExerciseToSheet); }

    const ex=document.createElement('div'); ex.className='exercise';
    if(titleKey) ex.dataset.titleKey = titleKey;
    ex.appendChild(createDeleteButton(ex));
    if(o.mode==='drag') ex.classList.add('drag'); if(o.mode==='blanks') ex.classList.add('blanks');
    const svg=document.createElementNS(NS,'svg'); ex.appendChild(svg); if (titleKey) placeAfterLastOfKey(ex, titleKey);
    else { sheet.appendChild(ex); requestAnimationFrame(()=>requestAnimationFrame(()=>{ if(window.GI_Toets){ window.GI_Toets.scanEnVoeg(); window.GI_Toets.updateScoreVakken(); } })); }
    const {ticks, baseY, g, width, height}=window.GI_Preview ? window.GI_Preview.drawRuler(svg, o) : {ticks:[],baseY:100,g:null,width:700,height:240};

    // Bevries eerst de breedte, dán pas overlays plaatsen
requestAnimationFrame(() => {
  freezeBlockWidth(ex, svg);

  if (o.mode==='drag') {
    // Clip de SVG tot net onder de lijn (geen lege ruimte boven labels)
    // Gebruik viewBox om alleen het relevante deel te tonen
    const svgHeight = svg.getBoundingClientRect().height || 240;
    const svgWidth2 = svg.getBoundingClientRect().width || 700;
    const vbH = Math.round(baseY + 22);  // lijn + wat ruimte onder
    const vbY = 0;
    svg.setAttribute('viewBox', `0 ${vbY} ${svgWidth2} ${vbH}`);
    svg.style.height = Math.round(svgHeight * vbH / 240) + 'px';
    if ((o.end - o.start) > 100) {
      const warn = document.createElement('div');
      warn.className = 'ruler-warning';
      warn.textContent = '⚠️ Bereik groter dan 100: de getallenlijn past mogelijk niet volledig in de PDF. Verklein het bereik (Van / Tot).';
      ex.appendChild(warn);
    }
    let values = (o.dragValues && o.dragValues.length)
      ? o.dragValues.filter(Number.isFinite)
      : [];
    if (!values.length) values = ticks.filter(t=>t.isMajor).map(t=>t.v).slice(0,6);
    // Kaarten in een flex-container die automatisch centreert
    // Dit werkt correct op elke breedte (scherm én PDF-export)
    const kaartRij = document.createElement('div');
    kaartRij.className = 'drag-cards-rij';
    kaartRij.style.cssText = 'display:flex;justify-content:center;gap:16px;margin-top:12px;flex-wrap:wrap;';
    values.forEach(val=>{
      // Wrapper met bolletje + kaartje onder elkaar
      const wrap = document.createElement('div');
      wrap.style.cssText = 'display:flex;flex-direction:column;align-items:center;gap:4px;';

      // Bolletje (SVG-stip bovenaan)
      // Klein bolletje als gewone div
      const dot = document.createElement('div');
      dot.style.cssText = 'width:8px;height:8px;border-radius:50%;background:#111;flex-shrink:0;';
      wrap.appendChild(dot);

      // Het getal-kaartje
      const c = document.createElement('div');
      c.className = 'kaartje';
      c.textContent = val;
      const tick = ticks.find(t => t.v === val);
      if (tick) {
        const mark = document.createElementNS(NS, 'circle');
        mark.setAttribute('cx', tick.x);
        mark.setAttribute('cy', baseY);
        mark.setAttribute('r', 4);
        mark.setAttribute('fill', 'transparent');
        g.appendChild(mark);
        giConnect(ex, dot, mark, val);
      }
      wrap.appendChild(c);

      kaartRij.appendChild(wrap);
    });
    ex.appendChild(kaartRij);
  }

  if (o.mode==='blanks'){
    // Kies punten verspreid over de lijn via zones
    const svgBreedte = svg.getBoundingClientRect().width || 700;
    const nZones = o.blankCount;
    const zoneB  = (svgBreedte - PAD_L - PAD_R) / nZones;
    const picked = [];
    for (let z = 0; z < nZones; z++) {
      const xMin = PAD_L + z * zoneB + 4;
      const xMax = PAD_L + (z + 1) * zoneB - 4;
      const kand = ticks.filter(t => !wantLabel(t.v, o) && t.x >= xMin && t.x < xMax);
      if (kand.length) picked.push(kand[Math.floor(Math.random() * kand.length)]);
    }
    picked.sort((a, b) => a.x - b.x);

    const bw = 52, bh = 36;
    const pijlL = 40;  // pijllengte boven én onder gelijk
    const svgRect = svg.getBoundingClientRect();
    const exRect  = ex.getBoundingClientRect();

    // Hokje BOVEN: vast bovenaan SVG (y=4), ver boven de labels
    // Labels staan op baseY-20..baseY (28px hoog) → hokje eindigt op 40px, label start op baseY-48
    const yBovenTop = 4;
    // Hokje ONDER: baseY + pijlL
    const yOnderTop = baseY + pijlL;

    let above = true;
    picked.forEach(t => {
      const xC = t.x;
      const boxTop = above ? yBovenTop : yOnderTop;

      // Pijl eerst: eindigt EXACT op de hokje-rand
      // arrowhead-marker heeft refY=4, markerHeight=8 → pijlpunt steekt 4px voorbij y2
      // Compenseer: y2 = hokjerand + 4 (voor boven) zodat punt op rand valt
      const pijlY1 = above ? baseY - 2 : baseY + 2;
      const pijlY2 = above ? boxTop + bh + 4 : boxTop - 4;
      const conn = line(g, xC, pijlY1, xC, pijlY2, '#1e88e5', '1.8');
      conn.setAttribute('marker-end', 'url(#arrowhead)');

      // Rect DAARNA: staat op boxTop zodat de pijlsteel zichtbaar is maar punt achter rect
      const rect = document.createElementNS(NS, 'rect');
      rect.setAttribute('x', xC - bw/2);
      rect.setAttribute('y', boxTop);
      rect.setAttribute('width', bw);
      rect.setAttribute('height', bh);
      rect.setAttribute('rx', 9);
      rect.setAttribute('fill', '#fff');
      rect.setAttribute('stroke', '#6b879a');
      rect.setAttribute('stroke-width', '2');
      g.appendChild(rect);

      // HTML input (voor invullen op scherm)
      const pxLeft = (svgRect.left - exRect.left) + xC - bw/2;
      const pxTop  = (svgRect.top  - exRect.top)  + boxTop;
      const inp = document.createElement('input');
      inp.type = 'text';
      inp.className = 'print-overlay-input';
      inp.dataset.giAnswer = t.v;
      inp.style.cssText = `position:absolute;left:${pxLeft}px;top:${pxTop}px;width:${bw}px;height:${bh}px;font-size:16px;font-weight:700;text-align:center;background:transparent;border:0;outline:none;z-index:3;box-sizing:border-box;`;
      ex.appendChild(inp);

      above = !above;
    });
  }
});

}  // ← NIEUW: sluit function addExerciseToSheet()

  /* =====================  SPRONGEN  ===================== */
  function drawJumpArcsInline(row, labels){
  // Tekent kleine bogen tussen opeenvolgende hokjes met het label (+…)
  // Vereist: row bevat de hokjes (divs) voor de sprongen.

  if (!row) return;

 // Neem expliciet het startvak én de invulvakjes
let items = Array.from(row.querySelectorAll('.jump-start, .jump-given, .jump-box'));
if (items.length < 2) return;

  // 2) Maak ruimte en verwijder oude overlay
  row.style.position = row.style.position || 'relative';
  const old = row.querySelector('.jump-arcs-svg');
  if (old) old.remove();

  // 3) Bepaal de X-centers van elk hokje
  const rowRect = row.getBoundingClientRect();
  const centers = items.map(el => {
    const r = el.getBoundingClientRect();
    return (r.left - rowRect.left) + r.width / 2;
  });

  // 4) Bouw de SVG-overlay (kleine bogen + labels)
  const svgH = 44; // hoogte voor de bogen + labels
  const svg  = document.createElementNS(NS, 'svg');
  svg.setAttribute('class','jump-arcs-svg');
  svg.setAttribute('width', Math.ceil(row.clientWidth));
  svg.setAttribute('height', svgH);
  svg.style.position = 'absolute';
  svg.style.left = '0';
  svg.style.top  =  '0px';   // boven de hokjes
  svg.style.overflow = 'visible';
  svg.style.pointerEvents = 'none';

  const makePath = (x1, x2) => {
    // Kleine, lage boog tussen x1 en x2
    const h = svgH - 6;         // onderlijn van de boog
    const yCtrl = 12;       // hoogte van de boog (klein!)
    const p = document.createElementNS(NS,'path');
    p.setAttribute('d', `M ${x1},${h} C ${x1},${yCtrl} ${x2},${yCtrl} ${x2},${h}`);
    p.setAttribute('class','jump-path');
    return p;
  };

  const makeLabel = (xMid, txt) => {
    const t = document.createElementNS(NS,'text');
    t.setAttribute('x', xMid);
t.setAttribute('y', -2);                 // POSITIEF (binnen de viewbox)
t.removeAttribute('dy');                // GEEN negatieve dy
t.setAttribute('text-anchor','middle');
t.setAttribute('dominant-baseline','text-before-edge'); // stabieler in PDF
    t.setAttribute('class','jump-label');
    t.textContent = txt;
    return t;
  };

  // 5) Teken per sprong een boog + label (labels.length = aantal sprongen)
  const n = Math.min(labels.length, centers.length - 1);
  for (let i = 0; i < n; i++){
    const x1 = centers[i];
    const x2 = centers[i+1];
    const xMid = (x1 + x2) / 2;

    svg.appendChild(makePath(x1, x2));
    svg.appendChild(makeLabel(xMid, labels[i])); // bv. "+10"
  }

  row.appendChild(svg);
}

  function addJumpExercise() {
    const start=parseInt($('#jumpStart').value,10);
    const step=parseInt($('#jumpStep').value,10);
    const count=Math.max(1, parseInt($('#jumpCount').value,10));
    const discover=$('#jumpDiscover').checked;
    const key = discover ? 'jump_discover' : `jump_fixed_${step}`;
    const jumpTitle=step<0
      ? `Tel terug met sprongen van ${Math.abs(step)}.`
      : `Tel verder met sprongen van ${Math.abs(step)}.`;
    ensureTitleOnce(sheet, key, discover?'Welke sprong wordt er gemaakt? Vul de rij verder aan.':jumpTitle);
    _registerAddFn(key, () => _voegJumpItemToe(key));
    const block=document.createElement('div'); block.className='jump-exercise-block'; block.appendChild(createDeleteButton(block)); block.dataset.titleKey = key;
    if (discover) {
      const p=document.createElement('div'); p.className='discover-jump-prompt';
      p.innerHTML='De sprong is <input type="text" class="jump-box" style="width:46px;height:34px;display:inline-block;vertical-align:middle;">';
      giAnswers(p, step);
      block.appendChild(p);
    }
    const ex=document.createElement('div'); ex.className='jump-exercise';
    const row = document.createElement('div');
row.className = 'jump-row row-delete-wrap';
row.appendChild(createRowDeleteButton(row));
    const seq=Array.from({length:count},(_,i)=>start+i*step);
    if (discover) {
      const givenPosText=($('#jumpGivenPositions').value||'').trim();
      const includeStart=$('#jumpIncludeStart').checked;
      const includeEnd=$('#jumpIncludeEnd').checked;
      const wantCount=Math.max(0, parseInt($('#jumpGivenCount').value,10)||0);
      let indices=new Set();
      if (givenPosText.length){
        givenPosText.split(/[ ,;]+/).forEach(s=>{ const k=parseInt(s,10); if(Number.isFinite(k)&&k>=1&&k<=count) indices.add(k-1); });
      } else {
        while(indices.size<Math.min(wantCount,count)){ indices.add(Math.floor(Math.random()*count)); }
      }
      if (includeStart) indices.add(0);
      if (includeEnd)   indices.add(count-1);
      const startEl=document.createElement('div'); startEl.className='jump-start'; startEl.textContent=seq[0]; row.appendChild(startEl);
      for(let i=1;i<count;i++){
        if (indices.has(i)){ const g=document.createElement('div'); g.className='jump-given'; g.textContent=seq[i]; row.appendChild(g); }
        else { const b=document.createElement('input'); b.className='jump-box'; b.dataset.giAnswer=seq[i];row.appendChild(b); }
      }
      ex.appendChild(row); block.appendChild(ex);
    } else {
      const startEl=document.createElement('div'); startEl.className='jump-start'; startEl.textContent=start; row.appendChild(startEl);
      for(let i=0;i<count-1;i++){ const box=document.createElement('input'); box.className='jump-box'; box.dataset.giAnswer=seq[i+1]; row.appendChild(box); }
      ex.appendChild(row); block.appendChild(ex);
    }
    placeAfterLastOfKey(block, key);
    requestAnimationFrame(()=>drawJumpArcsInline(row, Array(count-1).fill(discover? '?': ('+'+step))));
  }

  /* =====================  GEMENGDE / HTE  ===================== */
  function rnd(max){return Math.floor(Math.random()*(max+1))}
  function uniqueRandoms(count, max, min=0){
  const set = new Set();
  while (set.size < count){
    const v = min + Math.floor(Math.random()*(max - min + 1));
    set.add(v);
  }
  return Array.from(set);
}

function exprForValue(v, range){
  const h = Math.floor(v/100), t = Math.floor((v%100)/10), e = v%10;
  if (Math.random() < 0.35) return String(v); // soms als getal

  if (range === '20'){
    const t2 = Math.floor(v/10), e2 = v%10;
    const parts = [];
    if (t2) parts.push(`${t2} T`);
    if (e2) parts.push(`${e2} E`);
    if (parts.length >= 2 && Math.random()<0.6) return parts.join(' ');
    return parts.length ? parts[0] : String(v);
  }
  if (range === '100'){
    if (v === 100 && Math.random()<0.5) return (Math.random()<0.5 ? '1 H' : '10 T');
    const forms = [];
    const H = Math.floor(v/100), T = Math.floor((v%100)/10), E = v%10;
    if (H) forms.push(`${H} H`);
    if (T) forms.push(`${T} T`);
    if (E) forms.push(`${E} E`);
    if (forms.length >= 2 && Math.random()<0.6) return forms.sort(()=>Math.random()-0.5).slice(0,2).join(' ');
    return forms.length ? forms.join(' ') : String(v);
  }
  // range === '1000'
  const forms = [];
  if (h) forms.push(`${h} H`);
  if (t) forms.push(`${t} T`);
  if (e) forms.push(`${e} E`);
  if (forms.length >= 2 && Math.random()<0.7){
    return forms.sort(()=>Math.random()-0.5).join(' ');
  }
  return forms.length ? forms.join(' ') : String(v);
}

  // Unieke waarden
function uniqueRandoms(count, max, min=0){
  const set = new Set();
  while (set.size < count){
    const v = min + Math.floor(Math.random()*(max - min + 1));
    set.add(v);
  }
  return Array.from(set);
}

// Maak een expressie die dezelfde waarde voorstelt (voor 20/100/1000)
function exprForValue(v, range){
  const h = Math.floor(v/100), t = Math.floor((v%100)/10), e = v%10;
  const pieces = [];
  // kans op “als getal”
  if (Math.random() < 0.35) return String(v);

  // H/T/E-onderdelen maken (niet-lege componenten)
  if (range === '20'){
    // 0..20 → T/E varianten
    const t2 = Math.floor(v/10), e2 = v%10;
    const forms = [];
    if (t2) forms.push(`${t2} T`);
    if (e2) forms.push(`${e2} E`);
    // soms twee stukjes, soms één
    if (forms.length >= 2 && Math.random()<0.6) return `${forms[0]} ${forms[1]}`;
    return forms.length ? forms[0] : String(v);
  }

  if (range === '100'){
    // “1 H” of “10 T” ook toestaan als v==100
    const forms = [];
    if (h) forms.push(`${h} H`);
    if (t) forms.push(`${t} T`);
    if (e) forms.push(`${e} E`);
    if (v===100 && Math.random()<0.5) return Math.random()<0.5 ? '1 H' : '10 T';
    if (forms.length >= 2 && Math.random()<0.6){
      // willekeurige volgorde van 2 delen
      return forms.sort(()=>Math.random()-0.5).slice(0,2).join(' ');
    }
    return forms.length ? forms.join(' ') : String(v);
  }

  // range === '1000' → H/T/E
  const forms = [];
  if (h) forms.push(`${h} H`);
  if (t) forms.push(`${t} T`);
  if (e) forms.push(`${e} E`);
  if (forms.length >= 2 && Math.random()<0.7){
    return forms.sort(()=>Math.random()-0.5).slice(0, Math.random()<0.6?2:3).join(' ');
  }
  return forms.length ? forms.join(' ') : String(v);
}

  function uniqueRandoms(count, max, min=0){
  const set = new Set();
  while(set.size < count){
    const v = min + Math.floor(Math.random()*(max - min + 1));
    set.add(v);
  }
  return Array.from(set);
}
function neighborHundredsFor(x){
  // [lager honderd, getal, hoger honderd]
  const base = Math.floor(x/100)*100;
  const lower = base;
  const upper = Math.min(1000, base+100);
  return [lower, x, upper];
}
function nextTen(n){ return Math.floor(n/10)*10 + 10; }
function nextHundred(n){ return Math.floor(n/100)*100 + 100; }
function isCleanTen(n){ return n % 10 === 0; }

  function makeTE(max){
  // Meer variatie: T, E, TE, ET + grotere E-waarden mogelijk (zoals 12E of 51E)
  const patterns = ['T', 'E', 'TE', 'ET', 'TE', 'ET']; // evenveel kans op TE als ET
  const p = patterns[Math.floor(Math.random() * patterns.length)];
  let t = 0, e = 0, text = '';

  if (p === 'T') {
    t = 1 + Math.floor(Math.random() * 9);
    text = `${t}T`;
    return { text, value: t * 10 };
  }

  if (p === 'E') {
    // ook eens waarden boven 9E, bv. 12E of 18E
    e = 1 + Math.floor(Math.random() * Math.min(20, max));
    text = `${e}E`;
    return { text, value: e };
  }

  // gecombineerde vormen (TE of ET)
  t = 1 + Math.floor(Math.random() * 9);
  e = Math.floor(Math.random() * 10);
  const value = t * 10 + e;

  if (p === 'TE') {
    // klassieke volgorde
    text = Math.random() < 0.5
      ? `${t}T en ${e}E`
      : `${t}T ${e}E`;
    return { text, value };
  }

  if (p === 'ET') {
    // omgekeerde volgorde om te verwarren (E voor T)
    text = Math.random() < 0.5
      ? `${e}E en ${t}T`
      : `${e}E ${t}T`;
    return { text, value };
  }

  // fallback
  return { text: String(value), value };
}

  function makeSideTEorNumber(max){
    if (Math.random() < 0.5) {
      const te = makeTE(max);
      return { isTE: true, text: te.text, value: te.value };
    } else {
      const v = rnd(max);
      return { isTE: false, text: String(v), value: v };
    }
  }

  function makeHTE(max) {
    // Genereer een HTE-notatie voor getallen tot max (min 100)
    const effectief = Math.max(100, Math.min(max, 999));
    const patterns = ['H', 'T', 'E', 'HT', 'HE', 'TE', 'HTE'];
    const p = patterns[Math.floor(Math.random() * patterns.length)];
    let h = 0, t = 0, e = 0, parts = [];

    if (p === 'H') {
      h = 1 + Math.floor(Math.random() * Math.floor(effectief / 100));
      parts.push(`${h}H`);
      return { text: parts.join(' '), value: h * 100 };
    }
    if (p === 'T') {
      t = 1 + Math.floor(Math.random() * 9);
      parts.push(`${t}T`);
      return { text: parts.join(' '), value: t * 10 };
    }
    if (p === 'E') {
      e = 1 + Math.floor(Math.random() * 9);
      parts.push(`${e}E`);
      return { text: parts.join(' '), value: e };
    }
    // gecombineerde vormen
    const maxH = Math.max(1, Math.floor(effectief / 100));
    if (p.includes('H')) h = 1 + Math.floor(Math.random() * maxH);
    if (p.includes('T')) t = Math.floor(Math.random() * 10);
    if (p.includes('E')) e = Math.floor(Math.random() * 10);
    const value = h * 100 + t * 10 + e;
    const sep = Math.random() < 0.5 ? ' en ' : ' ';
    if (p === 'HT')  parts = [`${h}H`, `${t}T`];
    if (p === 'HE')  parts = [`${h}H`, `${e}E`];
    if (p === 'TE')  parts = [`${t}T`, `${e}E`];
    if (p === 'HTE') parts = [`${h}H`, `${t}T`, `${e}E`];
    return { text: parts.join(sep), value };
  }

  function makeSideHTEorNumber(max) {
    if (Math.random() < 0.5) {
      const hte = makeHTE(max);
      return { isHTE: true, text: hte.text, value: hte.value };
    } else {
      const v = Math.max(100, rnd(Math.min(max, 999)));
      return { isHTE: false, text: String(v), value: v };
    }
  }


  /* ── Voeg 1 mix-item toe aan bestaand blok ─────────────── */
  function _voegMixItemToe(key, type, max) {
    // Zoek het laatste blok van dit type
    const blokken = Array.from(sheet.querySelectorAll(`.mixed-exercise-block[data-title-key="${key}"]`));
    if (!blokken.length) { addMixedExercises(); return; }
    const blok = blokken[blokken.length - 1];
    const grid = blok.querySelector('.mixed-grid');
    if (!grid) { addMixedExercises(); return; }

    // Maak één nieuw mix-item (zelfde logica als in de loop van addMixedExercises)
    const n = parseInt($('#mixedMax')?.value, 10) || max || 100;
    const item = document.createElement('div');
    item.className = 'mix-item row-delete-wrap';
    item.appendChild(createRowDeleteButton(item));

    function box(cls=''){const i=document.createElement('input');i.type='text';i.className='mix-box'+(cls?' '+cls:'');return i;}
    function makeNum(v){const d=document.createElement('div');d.className='mix-num';d.textContent=v;return d;}
    function makeLabel(t){const s=document.createElement('span');s.className='mix-label';s.textContent=t;return s;}

    // Genereer een willekeurige nieuwe oefening (vermijd herhaling van de laatste)
    let tries = 0;
    const bestaandeGetallen = new Set(Array.from(blok.querySelectorAll('.mix-num')).map(el=>parseInt(el.textContent)));
    let x;
    do { x = rnd(n); tries++; } while (bestaandeGetallen.has(x) && tries < 20);

    if (type==='neighbors'||type==='neighborTens'||type==='neighborHundreds'){
      item.append(box(), makeNum(x), box());
    } else if (type==='compare'){
      const b=rnd(n); item.append(makeNum(x), box('small'), makeNum(b));
    } else if (type==='composeTE'){
      const te=makeTE(n); const eq=document.createElement('span'); eq.className='mix-eq'; eq.textContent='=';
      item.append(makeLabel(te.text), eq, box());
    } else if (type==='compareTE'){
      const l=makeSideTEorNumber(n), r=makeSideTEorNumber(n);
      item.append(l.isTE?makeLabel(l.text):makeNum(l.value), box('small'), r.isTE?makeLabel(r.text):makeNum(r.value));
    } else if (type==='composeHTE'){
      const hte=makeHTE(n); const eq=document.createElement('span'); eq.className='mix-eq'; eq.textContent='=';
      item.append(makeLabel(hte.text), eq, box());
    } else if (type==='compareHTE'){
      const l=makeSideHTEorNumber(n), r=makeSideHTEorNumber(n);
      item.append(l.isHTE?makeLabel(l.text):makeNum(l.value), box('small'), r.isHTE?makeLabel(r.text):makeNum(r.value));
    } else if (type==='orderAsc' || type==='orderDesc') {
      // Rangschikken: mix-order-wrap met getallen boven en vakjes onder
      const values = uniqueRandoms(5, Math.min(1000, n));
      const wrap = document.createElement('div'); wrap.className = 'mix-order-wrap';
      const top2 = document.createElement('div'); top2.className = 'mix-order-top';
      values.forEach(v => { const d = document.createElement('div'); d.textContent = v; top2.appendChild(d); });
      const bottom2 = document.createElement('div'); bottom2.className = 'mix-order-bottom';
      for (let k=0; k<5; k++) {
        bottom2.appendChild(box());
        if (k<4) {
          const s = document.createElement('span'); s.className = 'mix-order-symbol';
          s.textContent = (type==='orderAsc') ? '<' : '>';
          bottom2.appendChild(s);
        }
      }
      wrap.appendChild(top2); wrap.appendChild(bottom2);
      item.appendChild(wrap);
    } else {
      // fallback: neighbors
      item.append(box(), makeNum(x), box());
    }

    giMixedAnswers(item, type);
    // Vul eerst mixed-first aan als die nog niet vol is
    const first = blok.querySelector('.mixed-first');
    const isHTE  = grid.classList.contains('hte-2col');
    const isFill = grid.classList.contains('fillnext-grid');
    const cols   = isHTE ? 2 : (isFill ? 2 : 3);
    const firstCount = first ? first.querySelectorAll('.mix-item').length : cols;

    if (first && firstCount < cols) {
      first.appendChild(item);
    } else {
      grid.appendChild(item);
    }
  }

  function addMixedExercises(){
    const type=$('#mixedType').value;
    const max=parseInt($('#mixedMax').value,10)||100;
    const n=parseInt($('#mixedCount').value,10)||9;
    const titles = {
  neighbors: 'Vul de buurgetallen in.',
  neighborTens: 'Vul de buurtientallen in.',
  neighborHundreds: 'Vul de buurhonderdtallen in.',
  orderAsc: 'Rangschik van klein naar groot.',
  orderDesc: 'Rangschik van groot naar klein.',
  composeTE: 'Vul het getal in.',
  compare: 'Vergelijk de getallen (vul <, = of > in).',
  compareTE: 'Vergelijk de getallen (vul <, = of > in).',
  composeHTE: 'Vul het getal in.',
  compareHTE: 'Vergelijk de getallen (vul <, = of > in).',
  nextTen: 'Vul aan tot het eerstvolgende tiental.',
  nextHundred: 'Vul aan tot het eerstvolgende honderdtal.'
};

    const keyMap = {
  neighbors: 'mixed_neighbors',
  neighborTens: 'mixed_neighborTens',
  neighborHundreds: 'mixed_neighborHundreds',
  orderAsc: 'mixed_order_asc',
  orderDesc: 'mixed_order_desc',
  composeTE: 'mixed_compose_te',
  compare: 'mixed_compare_any',
  compareTE: 'mixed_compare_any',
  composeHTE: 'mixed_compose_hte',
  compareHTE: 'mixed_compare_hte',
  nextTen: 'mixed_next_ten',
  nextHundred: 'mixed_next_hundred'
};

    const key=keyMap[type]; ensureTitleOnce(sheet, key, titles[type]);
    // + oefening: voegt 1 item toe aan het bestaande grid, niet een heel nieuw blok
    _registerAddFn(key, (type==='nextTen'||type==='nextHundred') ? () => _voegFillNextItemToe(key, type) : () => _voegMixItemToe(key, type, max));
    const block=document.createElement('div'); block.className='mixed-exercise-block'; block.appendChild(createDeleteButton(block)); block.dataset.titleKey=key;
    let grid = document.createElement('div');
if (type==='nextTen' || type==='nextHundred') {
  grid.className = 'fillnext-grid';
} else {
  grid.className = 'mixed-grid';
  if (type==='composeHTE' || type==='compareHTE') grid.classList.add('hte-2col');
  if (type==='orderAsc' || type==='orderDesc') grid.classList.add('one-col');
}
// neighborHundreds blijft standaard 3 per rij
    function box(cls=''){const i=document.createElement('input');i.type='text';i.className='mix-box'+(cls?(' '+cls):'');return i}
    function makeNum(n){const d=document.createElement('div');d.className='mix-num';d.textContent=n;return d}
    function makeLabel(txt){const s=document.createElement('span');s.className='mix-label';s.textContent=txt;return s}

    // Alleen voor 'nextHundred': hoogstens één startgetal onder 100
const limitUnder100 = (type === 'nextHundred');
let under100Used = false;

    for(let i=0;i<n;i++){
        const item = document.createElement('div');
  item.className = 'mix-item row-delete-wrap';
  item.appendChild(createRowDeleteButton(item));
      if(type==='neighborHundreds'){
  const x = Math.max(1, Math.min(999, rnd(Math.min(1000, max))));
  const [low, num, high] = neighborHundredsFor(x);
  // We tonen het middengetal en laten de leerling de buurhonderdtallen invullen:
  // [  __ ]  num  [  __ ]
  item.append(box(), makeNum(num), box());
}
else if(type==='orderAsc' || type==='orderDesc'){
  // Eén oefening per rij:
  // bovenaan 5 getallen, onderaan 5 invulvakjes met vaste symbolen ertussen
  const values = uniqueRandoms(5, Math.min(1000, max));
  const wrap = document.createElement('div'); wrap.className = 'mix-order-wrap';
  const top = document.createElement('div'); top.className = 'mix-order-top';
  values.forEach(v => { const d = document.createElement('div'); d.textContent = v; top.appendChild(d); });
  const bottom = document.createElement('div'); bottom.className = 'mix-order-bottom';
  for(let k=0;k<5;k++){
    bottom.appendChild(box());
    if(k<4){
      const s = document.createElement('span'); s.className='mix-order-symbol';
      s.textContent = (type==='orderAsc') ? '<' : '>';
      bottom.appendChild(s);
    }
  }
  wrap.appendChild(top);
  wrap.appendChild(bottom);
  item.appendChild(wrap);
}
else if (type==='nextTen'){
  const showExample = document.getElementById('fillNextExample')?.checked;
  const metSchema   = document.getElementById('fillNextSchema')?.checked !== false;
  // Kies een getal dat GEEN veelvoud van 10 is, onder 100
  let x;
  do { x = Math.floor(Math.random() * 99) + 1; } while (x % 10 === 0);
  const target = nextTen(x);
  const diff = target - x;
  const tens = Math.floor(x / 10);

  const card = document.createElement('div');
  card.className = (metSchema ? 'fillnext-card fillnext-card-met-schema' : 'fillnext-card')
                 + ((showExample && i===0) ? ' example' : '');

  if (metSchema) {
    // Mini honderdveld-schema
    const schema = document.createElement('div');
    schema.className = 'fillnext-schema';
    const schemaGrid = document.createElement('div');
    schemaGrid.className = 'honderdveld-grid';
    for (let j = 1; j <= 100; j++) {
      const cel = document.createElement('div');
      cel.className = 'honderdveld-cell';
      if (j <= tens * 10) cel.classList.add('filled-ten');
      else if (j <= x)    cel.classList.add('filled-unit');
      schemaGrid.appendChild(cel);
    }
    schema.appendChild(schemaGrid);
    card.appendChild(schema);
  }

  // Invulvragen
  const vragen = document.createElement('div');
  vragen.className = 'fillnext-vragen';
  vragen.innerHTML = `
    <div class="fillnext-num-groot">${x}</div>
    <div class="fillnext-line">Het volgende <strong>T</strong> is
      ${(showExample && i===0) ? `<span style="font-weight:700;">${target}</span>` : `<input type="text" class="fillnext-box" data-gi-answer="${target}">`}.
    </div>
    <div class="fillnext-line">Dat is
      ${(showExample && i===0) ? `<span style="font-weight:700;">${diff}</span>` : `<input type="text" class="fillnext-box" data-gi-answer="${diff}">`} erbij.
    </div>`;

  card.appendChild(vragen);
  item.appendChild(card);
  grid.appendChild(item);
}
else if (type==='nextHundred'){
  const showExample = document.getElementById('fillNextExample')?.checked;

  // Kies vooral tientallen boven 100; hoogstens één onder 100
  const cap = Math.min(990, max);
  let x, tries = 0;

  // Bepaal of we deze oefening <100 mogen/ willen nemen
  const canUseUnder100 = (cap >= 10) && (!limitUnder100 || !under100Used);
  const wantUnder100   = (cap < 110) ? true                   // als >100 niet kan
                                     : (canUseUnder100 && Math.random() < 0.20); // 20% kans

  if (!wantUnder100 && cap >= 110) {
    // Kies boven 100 → 110..cap per 10 (geen zuiver honderdtal)
    do {
      const tensCount = Math.floor((cap - 110) / 10) + 1;     // 110,120,...,cap
      x = 110 + 10 * Math.floor(Math.random() * tensCount);
      tries++;
      if (tries > 200) break;
    } while (x % 100 === 0);
  } else {
    // Kies onder 100 → 10..90 (geen 100)
    do {
      x = 10 + 10 * Math.floor(Math.random() * 9);            // 10,20,...,90
      tries++;
      if (tries > 200) break;
    } while (x % 100 === 0);
    if (limitUnder100) under100Used = true;                   // markeer dat we <100 al gebruikt hebben
  }

  const target = nextHundred(x);
  const diff = target - x;

  const card = document.createElement('div');
  card.className = 'fillnext-card' + ((showExample && i===0) ? ' example' : '');
  card.innerHTML = `
    <div class="fillnext-top"><div class="fillnext-num">${x}</div></div>
    <div class="fillnext-line">Het volgende <strong>H</strong> is
      ${(showExample && i===0) ? `<span style="font-weight:700;">${target}</span>` : `<input type="text" class="fillnext-box" data-gi-answer="${target}">`} .
    </div>
    <div class="fillnext-line">Dat is
      ${(showExample && i===0) ? `<span style="font-weight:700;">${diff}</span>` : `<input type="text" class="fillnext-box" data-gi-answer="${diff}">`} erbij.
    </div>`;
  item.appendChild(card);
  grid.appendChild(item);
}

else

      if(type==='neighbors'){const x=rnd(max);item.append(box(),makeNum(x),box());}
      else if(type==='neighborTens'){const x=rnd(max);item.append(box(),makeNum(x),box());}
      else if(type==='composeTE'){const te=makeTE(max);const eq=document.createElement('span');eq.className='mix-eq';eq.textContent='=';item.append(makeLabel(te.text),eq,box());}
      else if(type==='compare'){const a=rnd(max),b=rnd(max);const mid=box('small');item.append(makeNum(a),mid,makeNum(b));}
      else if(type==='compareTE'){const left=makeSideTEorNumber(max);const right=makeSideTEorNumber(max);const mid=box('small');const leftEl=left.isTE?makeLabel(left.text):makeNum(left.value);const rightEl=right.isTE?makeLabel(right.text):makeNum(right.value);item.append(leftEl,mid,rightEl);}
      else if(type==='composeHTE'){const hte=makeHTE(max);const eq=document.createElement('span');eq.className='mix-eq';eq.textContent='=';item.append(makeLabel(hte.text),eq,box());}
      else if(type==='compareHTE'){const left=makeSideHTEorNumber(max);const right=makeSideHTEorNumber(max);const mid=box('small');const leftEl=left.isHTE?makeLabel(left.text):makeNum(left.value);const rightEl=right.isHTE?makeLabel(right.text):makeNum(right.value);item.append(leftEl,mid,rightEl);}
      giMixedAnswers(item, type);
      grid.appendChild(item);
    }

// --- Eerste rij bij de titel houden ---
// --- Eerste rij bij de titel houden ---
const isHTE    = grid.classList.contains('hte-2col');
const isOneCol = grid.classList.contains('one-col');
const isFill   = grid.classList.contains('fillnext-grid');
const cols     = isOneCol ? 1 : (isHTE ? 2 : (isFill ? 2 : 3));

const head = document.createElement('div');
head.className = (isFill ? 'fillnext-first' : 'mixed-first') + ' keep-with-title';
head.style.display = 'grid';
head.style.gridTemplateColumns = isOneCol
  ? 'repeat(1, minmax(0,1fr))'
  : (isHTE ? 'repeat(2, minmax(0,1fr))'
           : (isFill ? 'repeat(2, minmax(0,1fr))' : 'repeat(3, minmax(0,1fr))'));
head.style.gap = getComputedStyle(grid).gap || '8px 10px';

for (let i = 0; i < cols && grid.firstChild; i++) {
  head.appendChild(grid.firstChild);
}

/* ▼▼ NIEUW: bij 'Vul aan' de overige kaarten per 2 in .fillnext-row steken ▼▼ */
if (isFill && grid.children.length){
  const cards = Array.from(grid.children);
  grid.innerHTML = '';
  for (let i = 0; i < cards.length; i += 2){
    const row = document.createElement('div');
    row.className = 'fillnext-row';
    row.appendChild(cards[i]);
    if (cards[i+1]) row.appendChild(cards[i+1]);
    grid.appendChild(row);
  }
}
/* ▲▲ EINDE NIEUW ▲▲ */

block.appendChild(head);
block.appendChild(grid);
placeAfterLastOfKey(block, key);
  }

  (function(){
  const btn = document.getElementById('btnAddFillNext');
  if (!btn) return;

  btn.addEventListener('click', () => {
    const range = document.getElementById('fillNextRange').value;
    const count = parseInt(document.getElementById('fillNextCount').value,10) || 1;
    const type  = document.getElementById('fillNextType').value;
    const showExample = document.getElementById('fillNextExample').checked;

    const max = range === '100' ? 100 : 1000;
    $('#mixedMax').value = max;
    $('#mixedCount').value = count;
    // ▼▼ NIEUW: zorg dat de optie in #mixedType bestaat, anders blijft .value leeg ▼▼
    const mixedSel = document.querySelector('#mixedType');
    if (mixedSel && !mixedSel.querySelector(`option[value="${type}"]`)) {
      const opt = document.createElement('option');
      opt.value = type;
      opt.textContent = '(intern: Vul aan)';
      opt.hidden = true;                // niet zichtbaar voor de gebruiker
      mixedSel.appendChild(opt);
    }
    $('#mixedType').value = type;
    $('#fillNextExample').checked = showExample;

    // hergebruik de bestaande gemengde generator
    addMixedExercises();
  });
})();

  /* =====================  GETALLENRIJ  ===================== */
  function addSequenceExercise(){
    const start=parseInt($('#seqStart').value,10);
    const end=parseInt($('#seqEnd').value,10);
    if(!Number.isFinite(start)||!Number.isFinite(end)||start===end){ alert('Start en eind moeten verschillend zijn.'); return; }
    const lockEnds=$('#seqLockEnds').checked;
    const blanksWanted=Math.max(0, parseInt($('#seqBlankCount').value,10)||0);
    const step=start<end?1:-1;
    const seq=[]; for(let v=start; (step>0? v<=end : v>=end); v+=step) seq.push(v);
    const length=seq.length;
    const maxBlanks=lockEnds?Math.max(0,length-2):length;
    const blanks=Math.min(blanksWanted, maxBlanks);
    const allIdx=[...seq.keys()]; if(lockEnds){ allIdx.shift(); allIdx.pop(); }
    const blankSet=new Set(); while(blankSet.size<blanks && allIdx.length){ const k=Math.floor(Math.random()*allIdx.length); blankSet.add(allIdx.splice(k,1)[0]); }
    const key='seq_fill'; ensureTitleOnce(sheet,key,'Vul de getallenrij verder aan.');
    _registerAddFn(key, () => _voegSequenceItemToe(key));
    const block=document.createElement('div'); block.className='sequence-exercise-block'; block.appendChild(createDeleteButton(block)); block.dataset.titleKey=key;
    const row = document.createElement('div');
row.className = 'seq-row row-delete-wrap';
row.appendChild(createRowDeleteButton(row));
    seq.forEach((n,i)=>{ if(blankSet.has(i)){ const inp=document.createElement('input'); inp.type='text'; inp.className='seq-box';inp.dataset.giAnswer=n; row.appendChild(inp);} else { const d=document.createElement('div'); d.className='seq-num'; d.textContent=n; row.appendChild(d);} });
    block.appendChild(row); placeAfterLastOfKey(block, key);
  }

  /* =====================  Honderdveld / MAB  ===================== */
  function createHundredSquareSVG(isWhite){
    const svg=document.createElementNS(NS,'svg');
    svg.setAttribute('viewBox','0 0 100 100');
    svg.classList.add('hundred');
    const rect=document.createElementNS(NS,'rect');
    rect.setAttribute('width','100'); rect.setAttribute('height','100');
    rect.setAttribute('fill',isWhite?'#fff':'#42a5f5'); rect.setAttribute('stroke',isWhite?'#888':'#1e88e5'); rect.setAttribute('stroke-width','1.2');
    svg.appendChild(rect);
    for(let i=1;i<10;i++){
      const h=document.createElementNS(NS,'line'); h.setAttribute('x1','0'); h.setAttribute('y1',i*10); h.setAttribute('x2','100'); h.setAttribute('y2',i*10); h.setAttribute('stroke',isWhite?'#ddd':'#1976d2'); h.setAttribute('stroke-width','0.5'); svg.appendChild(h);
      const v=document.createElementNS(NS,'line'); v.setAttribute('x1',i*10); v.setAttribute('y1','0'); v.setAttribute('x2',i*10); v.setAttribute('y2','100'); v.setAttribute('stroke',isWhite?'#ddd':'#1976d2'); v.setAttribute('stroke-width','0.5'); svg.appendChild(v);
    }
    return svg;
  }
  function createTenRodSVG(isWhite){
    const svg=document.createElementNS(NS,'svg'); svg.setAttribute('viewBox','0 0 20 100');
    const rect=document.createElementNS(NS,'rect');
    rect.setAttribute('width','20'); rect.setAttribute('height','100'); rect.setAttribute('fill',isWhite?'#fff':'#4caf50'); rect.setAttribute('stroke',isWhite?'#888':'#2e7d32'); rect.setAttribute('stroke-width','1'); svg.appendChild(rect);
    for(let i=1;i<10;i++){const line=document.createElementNS(NS,'line'); line.setAttribute('x1','0'); line.setAttribute('y1',i*10); line.setAttribute('x2','20'); line.setAttribute('y2',i*10); line.setAttribute('stroke',isWhite?'#ccc':'#2e7d32'); line.setAttribute('stroke-width','0.5'); svg.appendChild(line);}
    return svg;
  }
  function createUnitCubeSVG(isWhite){
    const svg=document.createElementNS(NS,'svg'); svg.setAttribute('viewBox','0 0 20 20'); svg.classList.add('unit');
    const rect=document.createElementNS(NS,'rect');
    rect.setAttribute('width','20'); rect.setAttribute('height','20'); rect.setAttribute('fill',isWhite?'#fff':'#ffeb3b'); rect.setAttribute('stroke',isWhite?'#888':'#fbc404'); rect.setAttribute('stroke-width','1'); svg.appendChild(rect);
    return svg;
  }
  function createMabRepresentationHTE(h,t,u,isWhite,includeHundreds){
    const c=document.createElement('div'); c.className='mab-labeled-container';
    if (includeHundreds){
      const colH=document.createElement('div'); colH.className='mab-column mab-column-hundreds'; colH.style.borderRight='1.5px solid #334';
      colH.innerHTML=`<div class="mab-header">H</div>`;
      const wrapH=document.createElement('div'); wrapH.className='mab-blocks-wrapper mab-hundreds-wrapper';
      const countH = isWhite ? 9 : h;
      for(let i=0;i<countH;i++) wrapH.appendChild(createHundredSquareSVG(isWhite));
      colH.appendChild(wrapH); c.appendChild(colH);
    }
    const colT=document.createElement('div'); colT.className='mab-column mab-column-tens'; colT.innerHTML=`<div class="mab-header">T</div>`;
    const wrapT=document.createElement('div'); wrapT.className='mab-blocks-wrapper mab-tens-wrapper';
    const countT = isWhite ? 9 : t; for(let i=0;i<countT;i++) wrapT.appendChild(createTenRodSVG(isWhite));
    colT.appendChild(wrapT); c.appendChild(colT);
    const colE=document.createElement('div'); colE.className='mab-column'; colE.innerHTML=`<div class="mab-header">E</div>`;
    const wrapE=document.createElement('div'); wrapE.className='mab-blocks-wrapper mab-units-wrapper';
    const countE = isWhite ? 9 : u; for(let i=0;i<countE;i++) wrapE.appendChild(createUnitCubeSVG(isWhite));
    colE.appendChild(wrapE); c.appendChild(colE);
    return c;
  }

function addHonderdveldExercise() {
  // UI-waarden (pas de ID's aan als uw HTML anders heet)
  const type  = $('#honderdveldType')?.value || 'veld-naar-getal';   // 'veld-naar-getal' | 'getal-naar-veld' | 'aanvullen-tiental'
  let   max   = parseInt($('#honderdveldMax')?.value, 10) || 100;     // honderveld blijft 1..100
  if (max > 100) max = 100;
  const count = parseInt($('#honderdveldCount')?.value, 10) || 2;
  const twoColumns = !!$('#honderdveldTwoColumns')?.checked;

  const titles = {
    'veld-naar-getal': 'Hoeveel is het? Vul in.',
    'getal-naar-veld': 'Kleur het juiste aantal vakjes.',
    'aanvullen-tiental': 'Vul aan tot het volgend tiental.'
  };
  const key = `honderdveld_${type}`;
  ensureTitleOnce(sheet, key, titles[type] || 'Honderdveld');
  _registerAddFn(key, () => { const _el=document.getElementById('honderdveldCount'); const _orig=_el?.value; if(_el)_el.value='1'; try{addHonderdveldExercise();}finally{if(_el&&_orig!==undefined)_el.value=_orig;} });

  let rowContainer = null;

  for (let i = 0; i < count; i++) {
    // Blok + verwijderknop
    const block = document.createElement('div');
    block.className = 'honderdveld-exercise-block row-delete-wrap';
    block.dataset.titleKey = key;
    block.appendChild(createRowDeleteButton(block));
    // Container
    const container = document.createElement('div');
    container.className = 'honderdveld-container';

    // Kies een getal
    let num;
    if (type === 'aanvullen-tiental') {
      // geen veelvoud van 10
      do { num = Math.floor(Math.random() * (max - 1)) + 1; } while (num % 10 === 0);
    } else {
      num = Math.floor(Math.random() * max) + 1;
    }
    const tens = Math.floor(num / 10);

    // 10×10 raster
    const grid = document.createElement('div');
    grid.className = 'honderdveld-grid';
    // vul kleur voor voorbeeld/controle (leerling kleurt bij "getal-naar-veld")
    for (let j = 1; j <= 100; j++) {
      const cell = document.createElement('div');
      cell.className = 'honderdveld-cell';
      if (type === "aanvullen-tiental" && j > num && j <= (tens + 1) * 10) cell.dataset.giFill = "";
      if (type === 'veld-naar-getal' || type === 'aanvullen-tiental') {
        if (j <= tens * 10) cell.classList.add('filled-ten');   // hele tientallen
        else if (j <= num)  cell.classList.add('filled-unit');  // losse eenheden
      }
      grid.appendChild(cell);
    }

    // Layout: grid BOVEN, task ONDER (verticaal)
    container.style.flexDirection = 'column';
    container.style.alignItems    = 'center';
    container.style.gap           = '6px';

    if (type === 'veld-naar-getal') {
      container.appendChild(grid);
      // TE-tabel + numBox onder het grid
      const task = document.createElement('div');
      task.className = 'honderdveld-task-onder';
      const table = document.createElement('table');
      table.className = 'honderdveld-te-table';
      table.innerHTML = `
  <tr>
    <td class="te-label t">T</td>
    <td class="te-label e">E</td>
  </tr>
  <tr>
    <td><input type="text"></td>
    <td><input type="text"></td>
  </tr>`;
      const numBox = document.createElement('input');
      numBox.type = 'text';
      numBox.className = 'honderdveld-num-box';
      task.append(table, numBox);
      giPlaceAnswers(task, num, false, true);
      container.appendChild(task);

    } else if (type === 'getal-naar-veld') {
      // Getal BOVEN het grid
      const givenNum = document.createElement('div');
      givenNum.className = 'honderdveld-given-num';
      givenNum.textContent = num;
      grid.querySelectorAll('.honderdveld-cell').forEach((cell, index) => { if (index < num) cell.dataset.giFill = index < tens * 10 ? '#4caf50' : '#ffeb3b'; });
      container.appendChild(givenNum);
      container.appendChild(grid);

    } else if (type === 'aanvullen-tiental') {
      container.appendChild(grid);
      const task = document.createElement('div');
      task.className = 'aanvul-vragen aanvul-vragen-onder';
      task.innerHTML =
        `<div class="aanvul-rij">
           Dit is <input type="text" class="aanvul-input"> T en
           <input type="text" class="aanvul-input"> E =
           <input type="text" class="aanvul-input">
         </div>
         <div class="aanvul-rij">
           Ik vul aan tot <input type="text" class="aanvul-input"> T =
           <input type="text" class="aanvul-input">
         </div>
         <div class="aanvul-rij">
           Dat zijn <input type="text" class="aanvul-input"> E erbij.
         </div>`;
      giAnswers(task, tens, num % 10, num, tens + 1, (tens + 1) * 10, 10 - num % 10);
      container.appendChild(task);
    }

    block.appendChild(container);

    // Altijd 3 per rij (via honderdveld-row met max 3)
    const perRij = 3;
    const rows = Array.from(sheet.querySelectorAll('.honderdveld-row'))
      .filter(r => r.querySelector(`.honderdveld-exercise-block[data-title-key="${key}"]`));
    let lastRow = rows[rows.length - 1];
    const countIn = row =>
      row ? row.querySelectorAll(`.honderdveld-exercise-block[data-title-key="${key}"]`).length : 0;

    if (!lastRow || countIn(lastRow) >= perRij) {
      const newRow = document.createElement('div');
      newRow.className = 'honderdveld-row';
      if (!lastRow) {
        const titleRow = document.querySelector(`.exercise-title[data-title-key="${key}"]`)?.closest('.title-row');
        newRow.classList.add('keep-with-title');
        if (titleRow) titleRow.after(newRow);
        else sheet.appendChild(newRow);
      } else {
        lastRow.after(newRow);
      }
      lastRow = newRow;
    }
    lastRow.appendChild(block);
    requestAnimationFrame(() => requestAnimationFrame(() => { if (window.GI_Toets) { window.GI_Toets.scanEnVoeg(); window.GI_Toets.updateScoreVakken(); } }));
  }
}

  function addMabExercise(){
    const type=$('#mabType').value;
    const max=parseInt($('#mabMax').value,10)||99;
    const count=parseInt($('#mabCount').value,10)||3;  // 3 zoals gevraagd
    const key=`mab_${type}`;
    // registerAddFn happens after ensureTitleOnce below
    const titles={'tellen':'Hoeveel tel je? Vul in.','verbinden':'Wat is evenveel? Verbind.','kleuren':'Kleur de hoeveelheid.'};
    ensureTitleOnce(sheet,key,titles[type]);
    _registerAddFn(key, () => {
      // Voeg 1 container toe aan het bestaande mab-blok
      const blokken = Array.from(sheet.querySelectorAll(`.mab-exercise-block[data-title-key="${key}"]`));
      if (!blokken.length) { _eenToevoegen(addMabExercise, '#mabCount'); return; }
      const blok = blokken[blokken.length - 1];
      const mabHead = blok.querySelector('.mab-first');
      const mabGrid = blok.querySelector('.mab-grid-layout');
      if (!mabGrid) { _eenToevoegen(addMabExercise, '#mabCount'); return; }

      // Maak 1 nieuwe container
      const num = Math.floor(Math.random() * max) + 1;
      const h = Math.floor(num/100), t = Math.floor((num%100)/10), u = num%10;
      const isWhite = (type==='kleuren');
      const container = document.createElement('div');
      container.className = 'mab-tellen-container row-delete-wrap';
      container.appendChild(createRowDeleteButton(container));
      const visual = createMabRepresentationHTE(isWhite?(includeHundreds?9:0):h, isWhite?9:t, isWhite?9:u, isWhite, includeHundreds);
      if (isWhite) {
        const numDiv = document.createElement('div'); numDiv.className='mab-connect-num'; numDiv.textContent=num;
        container.append(numDiv, visual);
        [h,t,u].forEach((count,index) => {
          const group = visual.querySelector(['.mab-hundreds-wrapper','.mab-tens-wrapper','.mab-units-wrapper'][index]);
          [...(group?.children || [])].slice(0,count).forEach(block => {
            block.querySelector('rect').dataset.giSvgFill = ['#42a5f5', '#4caf50', '#ffeb3b'][index];
          });
        });
      } else {
        const table = document.createElement('table'); table.className='mab-te-table';
        if (includeHundreds) {
          table.innerHTML=`<tr><td class="te-label h">H</td><td class="te-label">T</td><td class="te-label e">E</td></tr><tr><td><input type="text"></td><td><input type="text"></td><td><input type="text"></td></tr>`;
        } else {
          table.innerHTML=`<tr><td class="te-label">T</td><td class="te-label e">E</td></tr><tr><td><input type="text"></td><td><input type="text"></td></tr>`;
        }
        container.append(visual, table);
          giPlaceAnswers(table, num, includeHundreds);
      }

      // Vul mab-first aan als niet vol, anders naar grid
      const perRij2 = max <= 100 ? 3 : 2;
      const headCount = mabHead ? mabHead.querySelectorAll('.mab-tellen-container').length : perRij2;
      if (mabHead && headCount < perRij2) {
        mabHead.appendChild(container);
      } else {
        mabGrid.appendChild(container);
      }
    });

    const block=document.createElement('div'); block.className='mab-exercise-block'; block.dataset.titleKey=key;
    const includeHundreds = max > 100;

    if (type==='tellen' || type==='kleuren'){
      const grid=document.createElement('div'); grid.className='mab-grid-layout';
      grid.style.rowGap='24px';
      for (let i=0;i<count;i++){
        const num=Math.floor(Math.random()*max)+1;
        const h=Math.floor(num/100), t=Math.floor((num%100)/10), u=num%10;
        const isWhite=(type==='kleuren');

        const container = document.createElement('div');
container.className = 'mab-tellen-container row-delete-wrap';
// verwijdering via blok-niveau delete-knop

        const visual=createMabRepresentationHTE(isWhite?(includeHundreds?9:0):h, isWhite?9:t, isWhite?9:u, isWhite, includeHundreds);

        if(isWhite){
          const numDiv=document.createElement('div'); numDiv.className='mab-connect-num'; numDiv.textContent=num;
          container.append(numDiv, visual);
        [h,t,u].forEach((count,index) => {
          const group = visual.querySelector(['.mab-hundreds-wrapper','.mab-tens-wrapper','.mab-units-wrapper'][index]);
          [...(group?.children || [])].slice(0,count).forEach(block => {
            block.querySelector('rect').dataset.giSvgFill = ['#42a5f5', '#4caf50', '#ffeb3b'][index];
          });
        });
        }else{
          const table=document.createElement('table'); table.className='mab-te-table';
          if (includeHundreds){
            table.innerHTML=`<tr><td class="te-label h">H</td><td class="te-label">T</td><td class="te-label e">E</td></tr><tr><td><input type="text"></td><td><input type="text"></td><td><input type="text"></td></tr>`;
          } else {
            table.innerHTML=`<tr><td class="te-label">T</td><td class="te-label e">E</td></tr><tr><td><input type="text"></td><td><input type="text"></td></tr>`;
          }
          container.append(visual, table);
          giPlaceAnswers(table, num, includeHundreds);
        }
        grid.appendChild(container);
      }
      // Tot 100: 3 per rij. Tot 1000: 2 per rij (MAB-blokken zijn breed)
      const perRij = max <= 100 ? 3 : 2;
      const mabHead = document.createElement('div');
      mabHead.className = 'mab-first keep-with-title';
      mabHead.style.display = 'grid';
      mabHead.style.gridTemplateColumns = `repeat(${perRij}, minmax(0, 1fr))`;
      mabHead.style.gap = getComputedStyle(grid).gap || '16px';

      // verplaats de eerste N kinderen naar de head
      for (let i = 0; i < perRij && grid.firstChild; i++) {
        mabHead.appendChild(grid.firstChild);
      }

      // grid (rest): ook perRij kolommen
      grid.style.gridTemplateColumns = `repeat(${perRij}, minmax(0, 1fr))`;

      block.appendChild(mabHead);
      block.appendChild(grid);
      placeAfterLastOfKey(block, key);
      return;
    }

    if (type==='verbinden'){
      // TOT 100: 3 op 1 rij + daaronder 3 getallen op 1 rij
      if (max <= 100){
        const verbindCount = 4;  // altijd 4 paren bij tot 100
        let numbers=new Set(); while(numbers.size<verbindCount) numbers.add(Math.floor(Math.random()*max)+1);
        const arr=Array.from(numbers);

        const wrap=document.createElement('div');
        wrap.classList.add('keep-together');
wrap.style.display='grid';
        wrap.style.gridTemplateRows='auto 80px auto';
        wrap.style.rowGap='16px';

        // bovenste rij: schema's met bolletjes ONDERAAN (midden)
        const topRow=document.createElement('div'); topRow.style.display='grid';
        topRow.style.gridTemplateColumns=`repeat(${verbindCount}, 1fr)`; topRow.style.columnGap='18px';

        arr.forEach(n=>{
          const h=Math.floor(n/100), t=Math.floor((n%100)/10), u=n%10;
          const card=document.createElement('div'); card.style.position='relative';
          const vis=createMabRepresentationHTE(0,t,u,false,false); // geen H bij tot 100
          const dot=document.createElement('div');
          dot.style.position='absolute'; dot.style.left='50%'; dot.style.transform='translate(-50%, 0)'; dot.style.bottom='-14px';
          dot.style.width='10px'; dot.style.height='10px'; dot.style.background='#000'; dot.style.borderRadius='50%';
          giConnect(wrap, dot, null, n);
          card.append(vis,dot); topRow.appendChild(card);
        });

        // onder: getallen met bolletje BOVENAAN (midden) — in willekeurige volgorde
        const botRow=document.createElement('div'); botRow.style.display='grid';
        botRow.style.gridTemplateColumns=`repeat(${verbindCount}, 1fr)`; botRow.style.columnGap='20px';

        const shuffled=[...arr].sort(()=>Math.random()-0.5);
        shuffled.forEach(n=>{
          const card=document.createElement('div'); card.style.position='relative'; card.style.textAlign='center';
          const dot=document.createElement('div'); dot.style.position='absolute'; dot.style.left='50%'; dot.style.transform='translate(-50%, 0)'; dot.style.top='-14px';
          dot.style.width='10px'; dot.style.height='10px'; dot.style.background='#000'; dot.style.borderRadius='50%';
          const num=document.createElement('div'); num.className='mab-connect-num'; num.textContent=n;
          num.style.display='inline-block'; num.style.minWidth='72px';
          card.append(dot, num); botRow.appendChild(card);
          giConnect(wrap, null, dot, n);
        });

        wrap.append(topRow, document.createElement('div'), botRow);
        block.appendChild(wrap); placeAfterLastOfKey(block, key);
        return;
      }

      // TOT 1000: links 3 onder elkaar, rechts 3 onder elkaar — RUIME witruimte
      {
        const verbindCount = 3;  // altijd 3 paren bij tot 1000
        let numbers=new Set(); while(numbers.size<verbindCount) numbers.add(Math.floor(Math.random()*max)+1);
        const arr=Array.from(numbers);

        const wrap = document.createElement('div');
        wrap.classList.add('keep-together');
        wrap.style.position='relative';
        wrap.style.display='grid';
        wrap.style.gridTemplateColumns='1fr 100px 1fr'; // extra ruimte
        wrap.style.alignItems='start';
        wrap.style.columnGap='40px';
        wrap.style.rowGap='28px';

        const leftCol  = document.createElement('div'); leftCol.style.display='flex'; leftCol.style.flexDirection='column'; leftCol.style.gap='28px';
        const rightCol = document.createElement('div'); rightCol.style.display='flex'; rightCol.style.flexDirection='column'; rightCol.style.marginTop='150px'; rightCol.style.gap='150px';

        // Lege middenkolom — geen lijnen (leerlingen verbinden zelf)
        wrap.append(leftCol, document.createElement('div'), rightCol);

        // Links: schema's, verbindingsbolletje BUITEN (rechts)
        arr.forEach(n=>{
          const h=Math.floor(n/100), t=Math.floor((n%100)/10), u=n%10;
          const card=document.createElement('div'); card.className='mab-connect-card'; card.style.position='relative';
          // includeHundreds=true; toon echte H/T/E
          const vis=createMabRepresentationHTE(h,t,u,false,true);
          const dot=document.createElement('div');
          dot.style.position='absolute';
          dot.style.right='-26px';            // duidelijk buiten het schema
          dot.style.top='50%';
          dot.style.transform='translateY(-50%)';
          dot.style.width='10px'; dot.style.height='10px'; dot.style.background='#000'; dot.style.borderRadius='50%';
          giConnect(wrap, dot, null, n);
          card.append(vis, dot); leftCol.appendChild(card);
        });

        // Rechts: getallen met bolletje links (buiten), in willekeurige volgorde
        const shuffled=[...arr].sort(()=>Math.random()-0.5);
        shuffled.forEach(n=>{
          const card=document.createElement('div'); card.style.position='relative'; card.style.display='flex'; card.style.alignItems='center';
          const dot=document.createElement('div');
          dot.style.position='absolute';
          dot.style.left='-26px';            // duidelijk buiten
          dot.style.top='50%';
          dot.style.transform='translateY(-50%)';
          dot.style.width='10px'; dot.style.height='10px'; dot.style.background='#000'; dot.style.borderRadius='50%';
          const num=document.createElement('div'); num.className='mab-connect-num'; num.textContent = n;
          num.style.minWidth='80px'; num.style.textAlign='center';
          card.append(dot, num); rightCol.appendChild(card);
          giConnect(wrap, null, dot, n);
        });

        block.appendChild(wrap); placeAfterLastOfKey(block, key);
        return;
      }
    }

    // fallback
    placeAfterLastOfKey(block, key);
  }

  /* =====================  WAARDE PER CIJFER  ===================== */
  function alignPlaceValueTE(item){
  const svg=item.querySelector('svg.pv-arrows'); if(!svg) return;
  while(svg.firstChild) svg.removeChild(svg.firstChild);
  const defs=document.createElementNS(NS,'defs'); svg.appendChild(defs);
  _mkArrowMarker(defs);

  const host=item.getBoundingClientRect();
  const dT=item.querySelector('.pv-digit.tens').getBoundingClientRect();
  const dU=item.querySelector('.pv-digit.units').getBoundingClientRect();
  const rowE=item.querySelector('.pv-answers .pv-row:nth-child(1)').getBoundingClientRect();
  const rowT=item.querySelector('.pv-answers .pv-row:nth-child(2)').getBoundingClientRect();

  // pijlen stoppen vóór de antwoordkolom
  const answersRect = item.querySelector('.pv-answers').getBoundingClientRect();
  const STOP_GAP = 8;
  const xEnd = Math.max(0, answersRect.left - host.left - STOP_GAP);

  const xE=dU.left-host.left + dU.width/2, yE=dU.bottom-host.top;
  const xT=dT.left-host.left + dT.width/2, yT=dT.bottom-host.top;

  // verschillende maxima → pijlen overlappen niet
  const MAX_E = 50, MAX_T = 70;
  const yME = Math.min(rowE.top-host.top + rowE.height/2, yE + MAX_E);
  const yMT = Math.min(rowT.top-host.top + rowT.height/2, yT + MAX_T);

  const w=item.clientWidth||300, h=Math.max(item.clientHeight,150);
  svg.setAttribute('viewBox',`0 0 ${w} ${h}`);

  _drawElbow(svg, xE, yE, Math.max(yE+8, yME), xEnd);
  _drawElbow(svg, xT, yT, Math.max(yT+8, yMT), xEnd);
}

function alignPlaceValueHTE(item){
  const svg = item.querySelector('svg.pv-arrows');
  if (!svg) return;
  while (svg.firstChild) svg.removeChild(svg.firstChild);

  // marker
  const defs = document.createElementNS(NS,'defs');
  const m = document.createElementNS(NS,'marker');
  m.setAttribute('id','pvArrowDyn');
  m.setAttribute('viewBox','0 0 8 8');
  m.setAttribute('refX','4.5'); m.setAttribute('refY','4');
  m.setAttribute('markerWidth','6'); m.setAttribute('markerHeight','6');
  m.setAttribute('orient','auto');
  const tip = document.createElementNS(NS,'path');
  tip.setAttribute('d','M0 0 L8 4 L0 8 Z');
  tip.setAttribute('fill','#333');
  m.appendChild(tip); defs.appendChild(m); svg.appendChild(defs);

  const host = item.getBoundingClientRect();
  const answersRect = item.querySelector('.pv3-answers').getBoundingClientRect();
  const contX = answersRect.left - host.left;
  const contY = answersRect.top  - host.top;

  const dH = item.querySelector('.pv3-digit.hundreds')?.getBoundingClientRect();
  const dT = item.querySelector('.pv3-digit.tens')?.getBoundingClientRect();
  const dE = item.querySelector('.pv3-digit.units')?.getBoundingClientRect();
  const rows = item.querySelectorAll('.pv3-answers .pv3-row');
  if (!dH || !dT || !dE || rows.length < 3) return;

  const rowE = rows[0], rowT = rows[1], rowH = rows[2];

  const xH = dH.left - host.left + dH.width/2;
  const xT = dT.left - host.left + dT.width/2;
  const xE = dE.left - host.left + dE.width/2;

  const yStartH = dH.bottom - host.top;
  const yStartT = dT.bottom - host.top;
  const yStartE = dE.bottom - host.top;

  // ★ KORTE pijlen
  const LAND_E = yStartE + 50;   // E-rij
  const LAND_T = yStartT + 110;  // T-rij
  const LAND_H = yStartH + 170;  // H-rij

  function placeRowByFirstBox(row, xArrow, yLand){
    const firstBox = row.querySelector('.pv3-small, .pv3-box');
    const rowRect  = row.getBoundingClientRect();
    const boxRect  = firstBox?.getBoundingClientRect() || rowRect;
    const boxCenterOffset = (boxRect.left - rowRect.left) + boxRect.width/2;

    let left = xArrow - contX - boxCenterOffset;           // mag negatief → niet uitlijnen in kolom
    const rowW = rowRect.width, contW = answersRect.width; // alleen rechts begrenzen
    if (left > contW - rowW) left = contW - rowW;

    row.style.left = left + 'px';
    row.style.top  = (yLand - contY - rowRect.height/2) + 'px';
  }

  placeRowByFirstBox(rowE, xE, LAND_E);
  placeRowByFirstBox(rowT, xT, LAND_T);
  placeRowByFirstBox(rowH, xH, LAND_H);

  function vline(x, y1, y2){
    const p = document.createElementNS(NS,'path');
    p.setAttribute('d', `M ${x} ${y1} V ${y2}`);
    p.setAttribute('stroke','#333');
    p.setAttribute('stroke-width','1.8');
    p.setAttribute('fill','none');
    p.setAttribute('marker-end','url(#pvArrowDyn)');
    svg.appendChild(p);
  }
  // --- pijlen tekenen: stop exact tegen de bovenrand van het eerste vakje
function endYForRow(row){
  const firstBox = row.querySelector('.pv3-small, .pv3-box');
  if (!firstBox) return null;
  const br  = firstBox.getBoundingClientRect();
  const GAP = 2; // raak de rand, niet erin
  return br.top - host.top - GAP;
}

const yEndE = endYForRow(rowE);
const yEndT = endYForRow(rowT);
const yEndH = endYForRow(rowH);

function vline(x, y1, y2){
  if (y2 == null) return;
  const p = document.createElementNS(NS,'path');
  p.setAttribute('d', `M ${x} ${y1} V ${y2}`);
  p.setAttribute('stroke','#333');
  p.setAttribute('stroke-width','1.8');
  p.setAttribute('fill','none');
  p.setAttribute('marker-end','url(#pvArrowDyn)');
  svg.appendChild(p);
}

vline(xE, yStartE, yEndE);
vline(xT, yStartT, yEndT);
vline(xH, yStartH, yEndH);

const w = item.clientWidth || 360;
const h = Math.max(item.clientHeight, Math.max(yEndE,yEndT,yEndH) + 20);
svg.setAttribute('viewBox', `0 0 ${w} ${h}`);
svg.style.width  = w + 'px';
svg.style.height = h + 'px';
}


 function addPlaceValueExercise() {
    const range = $('#pvRange').value; // '20' | '100' | '1000'
    const count = parseInt($('#pvCount').value, 10) || 6;
    const mode  = ($('#pvMode')?.value || 'standard');

    // NIEUW: alternatieve soorten
    if (mode === 'connect' || mode === 'color') {
      const key   = (mode === 'connect') ? 'pv_match_connect' : 'pv_match_color';
      const title = (mode === 'connect')
        ? 'Verbind wat evenveel is.'
        : 'Geef de vakjes met dezelfde waarde dezelfde kleur.';

      ensureTitleOnce(sheet, key, title);
      _registerAddFn(key, () => _voegPvConnectItemToe(key, mode));

      const block = document.createElement('div');
      block.className = 'placevalue-exercise-block';
      block.dataset.titleKey = key;
      block.appendChild(createDeleteButton(block));

      const grid = document.createElement('div');
      grid.className = 'pv-match-grid';

      // voor elke rij: 5 paren genereren
      for (let r = 0; r < count; r++){
        // kies 5 basiswaarden binnen bereik
        const maxV = (range==='20') ? 20 : (range==='100' ? 100 : 999);
        const baseVals = uniqueRandoms(5, maxV, 2).map(v => Math.max(2, Math.min(maxV, v)));

      if (mode === 'connect'){
  // 3-banden oefening: boven → midden → onder
    const row = document.createElement('div');
  row.className = 'pv-connect3-row row-delete-wrap';
  row.appendChild(createRowDeleteButton(row));

  const wrap = document.createElement('div');
  wrap.className = 'pv-connect3';

  const bandTop = document.createElement('div'); bandTop.className = 'pv-band';
  const bandMid = document.createElement('div'); bandMid.className = 'pv-band';
  const bandBot = document.createElement('div'); bandBot.className = 'pv-band';

  // 5 basiswaarden binnen bereik
  const maxV = (range==='20') ? 20 : (range==='100' ? 100 : 999);
  const baseVals = uniqueRandoms(5, maxV, 2).map(v => Math.max(2, Math.min(maxV, v)));

  // Maak voor elke waarde twee verschillende representaties (A en B) + het getal als midden
  const topCards = [];
  const midCards = [];
  const botCards = [];

  baseVals.forEach(v => {
    let a = exprForValue(v, range), b;
    do { b = exprForValue(v, range); } while (b === a);
    topCards.push({v, txt:a});
    midCards.push({v, txt:String(v)});     // midden altijd het getal zelf
    botCards.push({v, txt:b});
  });

  // Schud boven- en onderband onafhankelijk voor verbind-werk
  topCards.sort(()=>Math.random()-0.5);
  botCards.sort(()=>Math.random()-0.5);
  // Middenband ook schudden voor meer variatie
  midCards.sort(()=>Math.random()-0.5);

  function addCells(list, band, pos){  // pos: 'top' | 'mid' | 'bot'
  list.forEach(it => {
    const cell = document.createElement('div'); cell.className = 'pv-cell';

    if (pos === 'mid' || pos === 'bot') {
      const dotTop = document.createElement('div'); dotTop.className = 'pv-dot top';
      cell.appendChild(dotTop);
      giConnect(wrap, null, dotTop, (pos === 'mid' ? 'top:' : 'bottom:') + it.v);
    }

    const card = document.createElement('div'); card.className = 'pv-card'; card.textContent = it.txt;

    cell.appendChild(card);

    if (pos === 'top' || pos === 'mid') {
      const dotBottom = document.createElement('div'); dotBottom.className = 'pv-dot bottom';
      cell.appendChild(dotBottom);
      giConnect(wrap, dotBottom, null, (pos === 'top' ? 'top:' : 'bottom:') + it.v);
    }

    band.appendChild(cell);
  });
}


  addCells(topCards, bandTop, 'top');   // punt onderaan
addCells(midCards, bandMid, 'mid');   // punt boven én onder
addCells(botCards, bandBot, 'bot');   // punt bovenaan


  wrap.append(bandTop, bandMid, bandBot);
  row.appendChild(wrap);
  grid.appendChild(row);
} else {
  // === KLEUR (zelfde waarde): één rij met 2×5 vakjes ===
  const row = document.createElement('div');
  row.className = 'pv-color-row row-delete-wrap';
  row.appendChild(createRowDeleteButton(row));

  const tbl = document.createElement('div');
  tbl.className = 'pv-color-grid';

  // Voor elke van de 5 basiswaarden: 2 verschillende representaties maken
  const items = [];
  baseVals.forEach(v => {
    let a = exprForValue(v, range), b, guard = 0;
    do { b = exprForValue(v, range); guard++; } while (b === a && guard < 10);
    items.push(a, b);
  });

  // Schudden zodat paren niet vanzelf naast elkaar staan
  items.sort(() => Math.random() - 0.5);

  // 10 cellen toevoegen
  items.forEach(txt => {
    const cell = document.createElement('div');
    cell.className = 'pv-color-cell';
    cell.textContent = String(txt);
    giMatchingColor(cell, tbl);
    tbl.appendChild(cell);
  });

  row.appendChild(tbl);
  grid.appendChild(row);
}
      }

      // titel aan 1e rij vastmaken; overige rijen mogen pagineren
      const head = document.createElement('div');
      head.className = 'pv-first keep-with-title';
      if (grid.firstChild) head.appendChild(grid.firstChild);
      block.appendChild(head);
      block.appendChild(grid);

      placeAfterLastOfKey(block, key);
      return; // klaar voor “connect/color”; niet doorlopen naar standaard
    }


    if (range === '1000') {
      const key = 'place_value_hte';
      ensureTitleOnce(sheet, key, 'Schrijf de waarde van elk cijfer (H/T/E).');
      _registerAddFn(key, () => _voegPvHteItemToe(key));

      const block = document.createElement('div');
      block.className = 'placevalue-exercise-block';
      block.dataset.titleKey = key;
      block.appendChild(createDeleteButton(block));

      const grid = document.createElement('div');
      grid.className = 'pv3-grid';

      for (let i = 0; i < count; i++) {
        const h = 1 + Math.floor(Math.random() * 9);
        const t = Math.floor(Math.random() * 10);
        const u = Math.floor(Math.random() * 10);

        const item = document.createElement('div');
item.className = 'pv3-item row-delete-wrap';
item.style.position = 'relative';
item.appendChild(createRowDeleteButton(item));

        const num = document.createElement('div'); num.className = 'pv3-number';
        const dh = document.createElement('div'); dh.className = 'pv3-digit hundreds'; dh.textContent = h;
        const dt = document.createElement('div'); dt.className = 'pv3-digit tens'; dt.textContent = t;
        const du = document.createElement('div'); du.className = 'pv3-digit units'; du.textContent = u;
        num.append(dh, dt, du);

        // NIEUW – laat positie over aan CSS, container beslaat het hele item
const ans = document.createElement('div'); ans.className = 'pv3-answers';
ans.style.position = 'absolute';
ans.style.left = '0';
ans.style.right = '0';
ans.style.top = '0';
ans.style.height = '240px';


        const rowE = document.createElement('div'); rowE.className = 'pv3-row';
rowE.innerHTML = `<input type="text" class="pv3-small"> <span class="pv3-label">E =</span> <input type="text" class="pv3-box">`;

const rowT = document.createElement('div'); rowT.className = 'pv3-row';
// E weggelaten om compacter te zijn
rowT.innerHTML = `<input type="text" class="pv3-small"> <span class="pv3-label">T =</span> <input type="text" class="pv3-box pv3-box-wide">`;

const rowH = document.createElement('div'); rowH.className = 'pv3-row';
// E weggelaten om compacter te zijn
rowH.innerHTML = `<input type="text" class="pv3-small"> <span class="pv3-label">H =</span> <input type="text" class="pv3-box"> <span class="pv3-label">T =</span> <input type="text" class="pv3-box pv3-box-wide">`;
        giAnswers(rowE, u, u);
        giAnswers(rowT, t, t*10);
        giAnswers(rowH, h, h*100, h*10, h*100);
        ans.append(rowE,rowT,rowH);

        const svg = document.createElementNS(NS, 'svg'); svg.classList.add('pv-arrows');
        svg.style.position='absolute'; svg.style.inset='0'; svg.style.zIndex='0';

        item.append(num, ans, svg);
        grid.appendChild(item);
        requestAnimationFrame(()=>alignPlaceValueHTE(item));
      }
// --- Eerste rij bij de titel houden (2 per rij) ---
const head = document.createElement('div');
head.className = 'pv-first keep-with-title';
head.style.display = 'grid';
head.style.gridTemplateColumns = 'repeat(2, minmax(0,1fr))';
head.style.gap = getComputedStyle(grid).gap || '24px';
head.style.marginBottom = getComputedStyle(grid).rowGap || '24px';

for (let i = 0; i < 2 && grid.firstChild; i++) {
  head.appendChild(grid.firstChild);
}
block.appendChild(head);

      block.appendChild(grid);
      placeAfterLastOfKey(block, key);
      return;
    }

    // TE-versie (tot 100) – vaste coördinaten zoals in uw oude werkende versie
const key = 'place_value';
ensureTitleOnce(sheet, key, 'Schrijf de waarde van elk cijfer.');
_registerAddFn(key, () => _voegPvTeItemToe(key));
const block = document.createElement('div');
block.className = 'placevalue-exercise-block';
block.dataset.titleKey = key;
block.appendChild(createDeleteButton(block));

const grid = document.createElement('div');
grid.className = 'pv-grid';

for (let i = 0; i < count; i++) {
  let t, u;
if (range === '20') {
  const n = Math.floor(Math.random() * 21); // 0..20
  t = Math.floor(n / 10);                   // 0,1,2
  u = n % 10;                               // 0..9
} else { // '100'
  t = 1 + Math.floor(Math.random() * 9);    // 1..9  (→ 10..90)
  u = Math.floor(Math.random() * 10);       // 0..9
}

  const item = document.createElement('div');
  item.className = 'pv-item row-delete-wrap';
  item.appendChild(createRowDeleteButton(item));

  const num = document.createElement('div');
  num.className = 'pv-number';
  const dt = document.createElement('div'); dt.className = 'pv-digit tens';  dt.textContent = t;
  const du = document.createElement('div'); du.className = 'pv-digit units'; du.textContent = u;
  num.append(dt, du);

  const ans = document.createElement('div');
ans.className = 'pv-answers';
const SHIFT_TE_LEFT = -44;                 // probeer -12 of -16 voor finetuning
ans.style.transform = `translateX(${SHIFT_TE_LEFT}px)`;


  const rowE = document.createElement('div'); rowE.className = 'pv-row';
  const eSmall = document.createElement('input'); eSmall.type = 'text'; eSmall.className = 'pv-small';
  const eLab = document.createElement('span');  eLab.className = 'pv-label'; eLab.textContent = 'E =';
  const eBox = document.createElement('input'); eBox.type = 'text'; eBox.className = 'pv-box';
  rowE.append(eSmall, eLab, eBox);

  const rowT = document.createElement('div'); rowT.className = 'pv-row';
  const tSmall = document.createElement('input'); tSmall.type = 'text'; tSmall.className = 'pv-small';
  const tLab = document.createElement('span');  tLab.className = 'pv-label';  tLab.textContent = 'T =';
  const tBox = document.createElement('input'); tBox.type = 'text'; tBox.className = 'pv-box';
  const tLabE = document.createElement('span');  tLabE.className = 'pv-label'; tLabE.textContent = 'E =';
  const tBoxE = document.createElement('input'); tBoxE.type = 'text'; tBoxE.className = 'pv-box';
  rowT.append(tSmall, tLab, tBox, tLabE, tBoxE);
  giAnswers(rowE, u, u);
  giAnswers(rowT, t, t*10, t*10);

  ans.append(rowE, rowT);

  // pijlen (vaste coördinaten — altijd zichtbaar)
  const svg = document.createElementNS(NS, 'svg');
  svg.classList.add('pv-arrows');

  const defs = document.createElementNS(NS, 'defs');
  const marker = document.createElementNS(NS, 'marker');
  marker.setAttribute('id', 'pvArrowL');
  marker.setAttribute('viewBox', '0 0 8 8');
  marker.setAttribute('refX', '7');
  marker.setAttribute('refY', '4');
  marker.setAttribute('markerWidth', '6');
  marker.setAttribute('markerHeight', '6');
  marker.setAttribute('orient', 'auto-start-reverse');

  const tip = document.createElementNS(NS, 'path');
  tip.setAttribute('d', 'M 0 0 L 8 4 L 0 8 Z');
  tip.setAttribute('fill', '#333');
  marker.appendChild(tip);
  defs.appendChild(marker);
  svg.appendChild(defs);

  const T_START_X = 26, U_START_X = 62;
  const START_Y = 44;
  const ANS_X = 80;
  const E_ROW_Y = 70, T_ROW_Y = 120;

  const ePath = document.createElementNS(NS, 'path');
  ePath.setAttribute('d', `M ${U_START_X} ${START_Y} V ${E_ROW_Y} H ${ANS_X}`);
  ePath.setAttribute('fill', 'none');
  ePath.setAttribute('stroke', '#333');
  ePath.setAttribute('stroke-width', '1.5');
  ePath.setAttribute('marker-end', 'url(#pvArrowL)');

  const tPath = document.createElementNS(NS, 'path');
  tPath.setAttribute('d', `M ${T_START_X} ${START_Y} V ${T_ROW_Y} H ${ANS_X}`);
  tPath.setAttribute('fill', 'none');
  tPath.setAttribute('stroke', '#333');
  tPath.setAttribute('stroke-width', '1.5');
  tPath.setAttribute('marker-end', 'url(#pvArrowL)');

  svg.append(ePath, tPath);

  item.append(num, ans, svg);
  grid.appendChild(item);
}
// --- Eerste rij bij de titel houden (2 per rij) ---
const head = document.createElement('div');
head.className = 'pv-first keep-with-title';
head.style.display = 'grid';
head.style.gridTemplateColumns = 'repeat(2, minmax(0,1fr))';
head.style.gap = getComputedStyle(grid).gap || '24px';
head.style.marginBottom = getComputedStyle(grid).rowGap || '24px';

for (let i = 0; i < 2 && grid.firstChild; i++) {
  head.appendChild(grid.firstChild);
}
block.appendChild(head);

block.appendChild(grid);
placeAfterLastOfKey(block, key);
}

  /* ══ "+ oefening" helpers — altijd exact 1 item ══ */

  function _voegJumpItemToe(key){
    const blokken=Array.from(sheet.querySelectorAll(`.jump-exercise-block[data-title-key="${key}"]`));
    if(!blokken.length){addJumpExercise();return;}
    const blok=blokken[blokken.length-1];
    const ex=blok.querySelector('.jump-exercise')||blok;
    const start=parseInt($('#jumpStart').value,10),step=parseInt($('#jumpStep').value,10);
    const count=Math.max(1,parseInt($('#jumpCount').value,10));
    const discover=$('#jumpDiscover').checked;
    const row=document.createElement('div');row.className='jump-row row-delete-wrap';row.appendChild(createRowDeleteButton(row));
    const seq=Array.from({length:count},(_,i)=>start+i*step);
    if(discover){
      const gpt=($('#jumpGivenPositions').value||'').trim();
      const iS=$('#jumpIncludeStart').checked,iE=$('#jumpIncludeEnd').checked;
      const wc=Math.max(0,parseInt($('#jumpGivenCount').value,10)||0);
      let idx=new Set();
      if(gpt.length){gpt.split(/[ ,;]+/).forEach(s=>{const k=parseInt(s,10);if(Number.isFinite(k)&&k>=1&&k<=count)idx.add(k-1);});}
      else{while(idx.size<Math.min(wc,count))idx.add(Math.floor(Math.random()*count));}
      if(iS)idx.add(0);if(iE)idx.add(count-1);
      const sEl=document.createElement('div');sEl.className='jump-start';sEl.textContent=seq[0];row.appendChild(sEl);
      for(let i=1;i<count;i++){if(idx.has(i)){const g=document.createElement('div');g.className='jump-given';g.textContent=seq[i];row.appendChild(g);}else{const b=document.createElement('input');b.className='jump-box';b.dataset.giAnswer=seq[i];row.appendChild(b);}}
    }else{
      const sEl=document.createElement('div');sEl.className='jump-start';sEl.textContent=start;row.appendChild(sEl);
      for(let i=0;i<count-1;i++){const b=document.createElement('input');b.className='jump-box';b.dataset.giAnswer=seq[i+1];row.appendChild(b);}
    }
    ex.appendChild(row);
    requestAnimationFrame(()=>drawJumpArcsInline(row,Array(count-1).fill(discover?'?':('+'+step))));
    requestAnimationFrame(()=>requestAnimationFrame(()=>{if(window.GI_Toets){window.GI_Toets.scanEnVoeg();window.GI_Toets.updateScoreVakken();}}));
  }

  function _voegHvpItemToe(key){
    const blokken=Array.from(sheet.querySelectorAll(`.hvp-block[data-title-key="${key}"]`));
    if(!blokken.length){addHvPuzzleExercises();return;}
    const blok=blokken[blokken.length-1];
    const grid=blok.querySelector('.hvp-grid'),head=blok.querySelector('.hvp-first');
    const sk=(document.getElementById('hvpSize').value||'medium');
    const rg=parseInt(document.getElementById('hvpGiven').value,10);
    const mg=Math.max(1,hvpMaxCellsForSize(sk)-1);
    const given=Math.max(1,Math.min(Number.isFinite(rg)?rg:3,mg));
    const card=createHvPuzzleCard(given,sk);
    const hc=head?head.querySelectorAll('.hvp-card').length:3;
    if(head&&hc<3)head.appendChild(card);else if(grid)grid.appendChild(card);
  }

  function _voegHvIconsItemToe(key){
    const blokken=Array.from(sheet.querySelectorAll(`.hvicons-block[data-title-key="${key}"]`));
    if(!blokken.length){addHvIconsExercises();return;}
    const blok=blokken[blokken.length-1];
    const grid=blok.querySelector('.hvicons-grid'),head=blok.querySelector('.hvicons-first');
    const pc=parseInt(document.getElementById('hvIconsPerCard').value,10)||6;
    const th=document.getElementById('hvIconsTheme').value||'herfst';
    const sn=!!document.getElementById('hvIconsShowNumbers')?.checked;
    const card=document.createElement('div');card.className='hvicons-card row-delete-wrap';card.appendChild(createRowDeleteButton(card));
    const {wrap}=buildHundredGrid();card.appendChild(wrap);
    const items=placeIcons(wrap,pc,th,sn);card.appendChild(buildLegend(items));
    const hc=head?head.querySelectorAll('.hvicons-card').length:1;
    if(head&&hc<1)head.appendChild(card);else if(grid)grid.appendChild(card);
  }

  function _voegGb1000ItemToe(key){
    const blokken=Array.from(sheet.querySelectorAll(`.gb1000-exercise-block[data-title-key="${key}"]`));
    if(!blokken.length){addGetalbeelden1000();return;}
    const blok=blokken[blokken.length-1];
    const grid=blok.querySelector('.gb1000-grid'),head=blok.querySelector('.gb1000-first');
    const mv=parseInt((document.getElementById('gb1000Max')||{value:'999'}).value,10)||999;
    const num=Math.floor(Math.random()*Math.min(mv,999))+1;
    const card=document.createElement('div');card.className='gb1000-card row-delete-wrap';card.appendChild(createRowDeleteButton(card));
    const vis=createGetalbeeld1000Visual(num);
    if(mv<=100){vis.querySelectorAll('.gb1000-hvwrap').forEach(e=>e.classList.add('gb1000-hvwrap-groot'));vis.classList.add('gb1000-visual-enkel');}
    card.appendChild(vis);
    const tbl=document.createElement('table');tbl.className='honderdveld-te-table';
    const nb=document.createElement('input');nb.type='text';nb.className='honderdveld-num-box';
    if(mv<=100){tbl.innerHTML='<tr><td class="te-label t">T</td><td class="te-label e">E</td></tr><tr><td><input type="text"></td><td><input type="text"></td></tr>';card.style.cssText='display:flex;flex-direction:column;align-items:center;gap:8px;';const t=document.createElement('div');t.className='gb1000-task-onder';t.append(tbl,nb);card.appendChild(t);}
    else{tbl.innerHTML='<tr><td class="te-label h" style="background:#42a5f5;color:#fff">H</td><td class="te-label t">T</td><td class="te-label e">E</td></tr><tr><td><input type="text"></td><td><input type="text"></td><td><input type="text"></td></tr>';const t=document.createElement('div');t.className='honderdveld-task';t.append(tbl,nb);card.appendChild(t);}
    giPlaceAnswers(card, num, mv > 100, true);
    const hc=head?head.querySelectorAll('.gb1000-card').length:2;
    if(head&&hc<2)head.appendChild(card);else if(grid)grid.appendChild(card);
  }

  function _voegSequenceItemToe(key){
    const blokken=Array.from(sheet.querySelectorAll(`.sequence-exercise-block[data-title-key="${key}"]`));
    if(!blokken.length){addSequenceExercise();return;}
    const blok=blokken[blokken.length-1];
    const st=parseInt($('#seqStart').value,10),en=parseInt($('#seqEnd').value,10);
    const lk=$('#seqLockEnds').checked,bw=Math.max(0,parseInt($('#seqBlankCount').value,10)||0);
    const step=st<en?1:-1;
    const seq=[];for(let v=st;(step>0?v<=en:v>=en);v+=step)seq.push(v);
    const ai=[...seq.keys()];if(lk){ai.shift();ai.pop();}
    const mb=lk?Math.max(0,seq.length-2):seq.length,bl=Math.min(bw,mb);
    const bs=new Set();while(bs.size<bl&&ai.length){const k=Math.floor(Math.random()*ai.length);bs.add(ai.splice(k,1)[0]);}
    const row=document.createElement('div');row.className='seq-row row-delete-wrap';row.appendChild(createRowDeleteButton(row));
    seq.forEach((n,i)=>{if(bs.has(i)){const inp=document.createElement('input');inp.type='text';inp.className='seq-box';inp.dataset.giAnswer=n;row.appendChild(inp);}else{const d=document.createElement('div');d.className='seq-num';d.textContent=n;row.appendChild(d);}});
    blok.appendChild(row);
    requestAnimationFrame(()=>requestAnimationFrame(()=>{if(window.GI_Toets){window.GI_Toets.scanEnVoeg();window.GI_Toets.updateScoreVakken();}}));
  }

  function _voegPvConnectItemToe(key,mode){
    const blokken=Array.from(sheet.querySelectorAll(`.placevalue-exercise-block[data-title-key="${key}"]`));
    if(!blokken.length){
      const _c=document.getElementById('pvCount');const _o=_c?.value;if(_c)_c.value='1';
      try{addPlaceValueExercise();}finally{if(_c&&_o!==undefined)_c.value=_o;}
      return;
    }
    const blok=blokken[blokken.length-1];
    const grid=blok.querySelector('.pv-grid');
    if(!grid){
      const _c=document.getElementById('pvCount');const _o=_c?.value;if(_c)_c.value='1';
      try{addPlaceValueExercise();}finally{if(_c&&_o!==undefined)_c.value=_o;}
      return;
    }
    const range=$('#pvRange').value||'100';
    const row=document.createElement('div');
    row.className=(mode==='connect'?'pv-connect3-row':'pv-color-row')+' row-delete-wrap';
    row.appendChild(createRowDeleteButton(row));
    const vals = uniqueRandoms(3, range === '20' ? 20 : 99, range === '20' ? 0 : 10);
    if(mode==='connect'){
      const lc=document.createElement('div');lc.className='pv-connect-col';
      const rc=document.createElement('div');rc.className='pv-connect-col pv-connect-right';
      const sh=[...vals].sort(()=>Math.random()-.5);
      vals.forEach(v=>{const c=document.createElement('div');c.className='pv-connect-cell';c.textContent=exprForValue(v,range);lc.appendChild(c);giConnect(row,c,null,v,"right");});
      sh.forEach(v=>{const c=document.createElement('div');c.className='pv-connect-cell pv-connect-num';c.textContent=String(v);rc.appendChild(c);giConnect(row,null,c,v,"center","left");});
      row.append(lc,rc);
    }else{
      const tbl=document.createElement('div');tbl.className='pv-color-grid';
      const its=[];vals.forEach(v=>{let a=exprForValue(v,range),b,g=0;do{b=exprForValue(v,range);g++;}while(b===a&&g<10);its.push(a,b);});
      its.sort(()=>Math.random()-.5);
      its.forEach(t=>{const c=document.createElement('div');c.className='pv-color-cell';c.textContent=String(t);giMatchingColor(c, tbl);tbl.appendChild(c);});
      row.appendChild(tbl);
    }
    grid.appendChild(row);
  }

  function _voegPvHteItemToe(key){
    const blokken=Array.from(sheet.querySelectorAll(`.placevalue-exercise-block[data-title-key="${key}"]`));
    if(!blokken.length){
      const _c=document.getElementById('pvCount');const _o=_c?.value;if(_c)_c.value='1';
      try{addPlaceValueExercise();}finally{if(_c&&_o!==undefined)_c.value=_o;}
      return;
    }
    const blok=blokken[blokken.length-1];
    const grid=blok.querySelector('.pv3-grid'),head=blok.querySelector('.pv-first');
    if(!grid){
      const _c=document.getElementById('pvCount');const _o=_c?.value;if(_c)_c.value='1';
      try{addPlaceValueExercise();}finally{if(_c&&_o!==undefined)_c.value=_o;}
      return;
    }
    const N='http://www.w3.org/2000/svg';
    const h2=1+Math.floor(Math.random()*9),t2=Math.floor(Math.random()*10),u2=Math.floor(Math.random()*10);
    const item=document.createElement('div');item.className='pv3-item row-delete-wrap';item.style.position='relative';item.appendChild(createRowDeleteButton(item));
    const nm=document.createElement('div');nm.className='pv3-number';
    const dh=document.createElement('div');dh.className='pv3-digit hundreds';dh.textContent=h2;
    const dt=document.createElement('div');dt.className='pv3-digit tens';dt.textContent=t2;
    const du=document.createElement('div');du.className='pv3-digit units';du.textContent=u2;
    nm.append(dh,dt,du);
    const ans=document.createElement('div');ans.className='pv3-answers';ans.style.cssText='position:absolute;left:0;right:0;top:0;height:240px;';
    const rE=document.createElement('div');rE.className='pv3-row';rE.innerHTML='<input type="text" class="pv3-small"> <span class="pv3-label">E =</span> <input type="text" class="pv3-box">';
    const rT=document.createElement('div');rT.className='pv3-row';rT.innerHTML='<input type="text" class="pv3-small"> <span class="pv3-label">T =</span> <input type="text" class="pv3-box pv3-box-wide">';
    const rH=document.createElement('div');rH.className='pv3-row';rH.innerHTML='<input type="text" class="pv3-small"> <span class="pv3-label">H =</span> <input type="text" class="pv3-box"> <span class="pv3-label">T =</span> <input type="text" class="pv3-box pv3-box-wide">';
    ans.append(rE,rT,rH);
    const sv=document.createElementNS(N,'svg');sv.classList.add('pv-arrows');sv.style.cssText='position:absolute;inset:0;z-index:0;';
    giAnswers(ans, u2, u2, t2, t2*10, h2, h2*100, h2*10, h2*100);
    item.append(nm,ans,sv);
    const hc=head?head.querySelectorAll('.pv3-item').length:2;
    if(head&&hc<2)head.appendChild(item);else grid.appendChild(item);
    requestAnimationFrame(()=>alignPlaceValueHTE(item));
  }

  function _voegPvTeItemToe(key){
    const blokken=Array.from(sheet.querySelectorAll(`.placevalue-exercise-block[data-title-key="${key}"]`));
    if(!blokken.length){
      const _c=document.getElementById('pvCount');const _o=_c?.value;if(_c)_c.value='1';
      try{addPlaceValueExercise();}finally{if(_c&&_o!==undefined)_c.value=_o;}
      return;
    }
    const blok=blokken[blokken.length-1];
    const grid=blok.querySelector('.pv-grid'),head=blok.querySelector('.pv-first');
    if(!grid){
      const _c=document.getElementById('pvCount');const _o=_c?.value;if(_c)_c.value='1';
      try{addPlaceValueExercise();}finally{if(_c&&_o!==undefined)_c.value=_o;}
      return;
    }
    const N='http://www.w3.org/2000/svg';
    const r2=$('#pvRange').value||'100';let t3,u3;
    if(r2==='20'){const n2=Math.floor(Math.random()*21);t3=Math.floor(n2/10);u3=n2%10;}else{t3=1+Math.floor(Math.random()*9);u3=Math.floor(Math.random()*10);}
    const it=document.createElement('div');it.className='pv-item row-delete-wrap';it.appendChild(createRowDeleteButton(it));
    const nm=document.createElement('div');nm.className='pv-number';
    const dt=document.createElement('div');dt.className='pv-digit tens';dt.textContent=t3;
    const du=document.createElement('div');du.className='pv-digit units';du.textContent=u3;
    nm.append(dt,du);
    const ans=document.createElement('div');ans.className='pv-answers';ans.style.transform='translateX(-44px)';
    const rE=document.createElement('div');rE.className='pv-row';
    const eS=document.createElement('input');eS.type='text';eS.className='pv-small';
    const eL=document.createElement('span');eL.className='pv-label';eL.textContent='E =';
    const eB=document.createElement('input');eB.type='text';eB.className='pv-box';
    rE.append(eS,eL,eB);
    const rT=document.createElement('div');rT.className='pv-row';
    const tS=document.createElement('input');tS.type='text';tS.className='pv-small';
    const tL=document.createElement('span');tL.className='pv-label';tL.textContent='T =';
    const tB=document.createElement('input');tB.type='text';tB.className='pv-box';
    const tLE=document.createElement('span');tLE.className='pv-label';tLE.textContent='E =';
    const tBE=document.createElement('input');tBE.type='text';tBE.className='pv-box';
    rT.append(tS,tL,tB,tLE,tBE);ans.append(rE,rT);
    const mid='pvArrow_'+Math.random().toString(36).slice(2);
    const sv=document.createElementNS(N,'svg');sv.classList.add('pv-arrows');
    const df=document.createElementNS(N,'defs');
    const mk=document.createElementNS(N,'marker');mk.setAttribute('id',mid);mk.setAttribute('viewBox','0 0 8 8');mk.setAttribute('refX','7');mk.setAttribute('refY','4');mk.setAttribute('markerWidth','6');mk.setAttribute('markerHeight','6');mk.setAttribute('orient','auto-start-reverse');
    const tp=document.createElementNS(N,'path');tp.setAttribute('d','M 0 0 L 8 4 L 0 8 Z');tp.setAttribute('fill','#333');
    mk.appendChild(tp);df.appendChild(mk);sv.appendChild(df);
    const ep=document.createElementNS(N,'path');ep.setAttribute('d','M 62 44 V 70 H 80');ep.setAttribute('fill','none');ep.setAttribute('stroke','#333');ep.setAttribute('stroke-width','1.5');ep.setAttribute('marker-end','url(#'+mid+')');
    const tp2=document.createElementNS(N,'path');tp2.setAttribute('d','M 26 44 V 120 H 80');tp2.setAttribute('fill','none');tp2.setAttribute('stroke','#333');tp2.setAttribute('stroke-width','1.5');tp2.setAttribute('marker-end','url(#'+mid+')');
    giAnswers(ans, u3, u3, t3, t3*10, t3*10);
    sv.append(ep,tp2);it.append(nm,ans,sv);
    const hc=head?head.querySelectorAll('.pv-item').length:2;
    if(head&&hc<2)head.appendChild(it);else grid.appendChild(it);
  }

  function _voegFillNextItemToe(key,type){
    const blokken=Array.from(sheet.querySelectorAll(`.mixed-exercise-block[data-title-key="${key}"]`));
    if(!blokken.length){addMixedExercises();return;}
    const blok=blokken[blokken.length-1];
    const grid=blok.querySelector('.fillnext-grid');if(!grid){addMixedExercises();return;}
    const item=document.createElement('div');item.className='mix-item row-delete-wrap';item.appendChild(createRowDeleteButton(item));
    const card=document.createElement('div');
    if(type==='nextTen'){
      const ms=document.getElementById('fillNextSchema')?.checked!==false;
      let x;do{x=Math.floor(Math.random()*99)+1;}while(x%10===0);
      const target=nextTen(x),diff=target-x,tens=Math.floor(x/10);
      card.className=(ms?'fillnext-card fillnext-card-met-schema':'fillnext-card');
      if(ms){const sc=document.createElement('div');sc.className='fillnext-schema';const sg=document.createElement('div');sg.className='honderdveld-grid';for(let j=1;j<=100;j++){const cl=document.createElement('div');cl.className='honderdveld-cell';if(j<=tens*10)cl.classList.add('filled-ten');else if(j<=x)cl.classList.add('filled-unit');sg.appendChild(cl);}sc.appendChild(sg);card.appendChild(sc);}
      const vr=document.createElement('div');vr.className='fillnext-vragen';
      vr.innerHTML=`<div class="fillnext-num-groot">${x}</div><div class="fillnext-line">Het volgende <strong>T</strong> is <input type="text" class="fillnext-box" data-gi-answer="${target}">.</div><div class="fillnext-line">Dat is <input type="text" class="fillnext-box" data-gi-answer="${diff}"> erbij.</div>`;
      card.appendChild(vr);
    }else{
      let x,tries=0;const n2=parseInt($('#mixedMax')?.value,10)||100;const cap=Math.min(990,n2);
      if(cap>=110){do{const tc=Math.floor((cap-110)/10)+1;x=110+10*Math.floor(Math.random()*tc);tries++;if(tries>200)break;}while(x%100===0);}
      else{do{x=10+10*Math.floor(Math.random()*9);tries++;if(tries>200)break;}while(x%100===0);}
      const target=nextHundred(x),diff=target-x;
      card.className='fillnext-card';
      card.innerHTML=`<div class="fillnext-top"><div class="fillnext-num">${x}</div></div><div class="fillnext-line">Het volgende <strong>H</strong> is <input type="text" class="fillnext-box" data-gi-answer="${target}"> .</div><div class="fillnext-line">Dat is <input type="text" class="fillnext-box" data-gi-answer="${diff}"> erbij.</div>`;
    }
    item.appendChild(card);
    const first=blok.querySelector('.fillnext-first');
    const fc=first?first.querySelectorAll('.mix-item').length:2;
    if(first&&fc<2){first.appendChild(item);}
    else{const rows=Array.from(grid.querySelectorAll('.fillnext-row'));const lr=rows[rows.length-1];if(lr&&lr.querySelectorAll('.mix-item').length<2)lr.appendChild(item);else{const r2=document.createElement('div');r2.className='fillnext-row';r2.appendChild(item);grid.appendChild(r2);}}
    requestAnimationFrame(()=>requestAnimationFrame(()=>{if(window.GI_Toets){window.GI_Toets.scanEnVoeg();window.GI_Toets.updateScoreVakken();}}));
  }

  /* ══ Rekentaal: voor en na ════════════════════════════════ */
  function _rekentaalOpgave(vorm, afstand, max) {
    if (vorm.startsWith('zin-')) {
      const rand = (min, bovengrens) => min + Math.floor(Math.random() * (bovengrens - min + 1));
      let tekst, antwoord;
      const basis = rand(11, 98);
      if (vorm === 'zin-alle') {
        const onder = rand(1, 8) * 10;
        const even = rand(0, 1) === 0;
        tekst = `Schrijf alle ${even ? 'even' : 'oneven'} getallen tussen ${onder} en ${onder + 10}.`;
        antwoord = Array.from({ length: 9 }, (_, i) => onder + i + 1).filter(n => n % 2 === (even ? 0 : 1)).join(', ');
      } else if (vorm === 'zin-te') {
        const t = rand(1, 9), e = rand(1, 9);
        tekst = `Schrijf een getal met ${t} ${t === 1 ? 'tiental' : 'tientallen'} en ${e} ${e === 1 ? 'eenheid' : 'eenheden'}.`;
        antwoord = t * 10 + e;
      } else if (vorm === 'zin-tussen') {
        const onder = rand(10, 94), boven = onder + rand(3, 5);
        const even = rand(0, 1) === 0;
        tekst = `Schrijf een ${even ? 'even' : 'oneven'} getal dat meer is dan ${onder}, maar minder dan ${boven}.`;
        antwoord = Array.from({ length: boven - onder - 1 }, (_, i) => onder + i + 1).filter(n => n % 2 === (even ? 0 : 1)).join(' of ');
      } else if (vorm === 'zin-voorna') {
        const voor = rand(0, 1) === 0;
        tekst = `Welk getal komt ${afstand === 1 ? 'juist' : 'twee plaatsen'} ${voor ? 'voor' : 'na'} ${basis}?`;
        antwoord = basis + (voor ? -afstand : afstand);
      } else if (vorm === 'zin-tiental') {
        const n = rand(1, 9) * 10 + rand(1, 9);
        const voor = rand(0, 1) === 0;
        tekst = `Welk tiental komt juist ${voor ? 'voor' : 'na'} ${n}?`;
        antwoord = Math.floor(n / 10) * 10 + (voor ? 0 : 10);
      } else if (vorm === 'zin-tientallen') {
        const onder = rand(1, 6) * 10, boven = onder + rand(2, 4) * 10;
        tekst = `Welke tientallen staan tussen ${onder} en ${boven}?`;
        antwoord = Array.from({ length: (boven - onder) / 10 - 1 }, (_, i) => onder + (i + 1) * 10).join(', ');
      } else if (vorm === 'zin-tussen-tientallen') {
        const n = rand(1, 9) * 10 + rand(1, 9);
        tekst = `Tussen welke tientallen ligt ${n}?`;
        antwoord = `${Math.floor(n / 10) * 10} en ${Math.ceil(n / 10) * 10}`;
      } else {
        tekst = `Welk getal komt voor ${basis + 1} en na ${basis - 1}?`;
        antwoord = basis;
      }
      return { vorm, tekst, antwoord, schrijflijn: true };
    }
    const stapTekst = afstand === 1 ? 'net' : '2 plaatsen';
    let basis, antwoord, tekst;
    if (vorm === 'beforeAfter') {
      basis = Math.floor(Math.random() * (max - afstand + 1));
      antwoord = basis + afstand; tekst = `${basis} komt ${stapTekst} voor`;
    } else if (vorm === 'blankBefore') {
      basis = afstand + Math.floor(Math.random() * (max - afstand + 1));
      antwoord = basis - afstand; tekst = `komt ${stapTekst} voor ${basis}`;
    } else if (vorm === 'afterBlank') {
      basis = afstand + Math.floor(Math.random() * (max - afstand + 1));
      antwoord = basis - afstand; tekst = `${basis} komt ${stapTekst} na`;
    } else {
      basis = Math.floor(Math.random() * (max - afstand + 1));
      antwoord = basis + afstand; tekst = `komt ${stapTekst} na ${basis}`;
    }
    return { vorm, tekst, antwoord };
  }

  function _maakRekentaalItem(vorm, afstand, max) {
    const opgave = _rekentaalOpgave(vorm, afstand, max);
    const item = document.createElement('div');
    item.className = 'rekentaal-item row-delete-wrap';
    item.dataset.antwoord = String(opgave.antwoord);
    item.appendChild(createRowDeleteButton(item));
    const input = document.createElement('input');
    input.type = 'text'; input.className = 'rekentaal-box';
    if (opgave.schrijflijn) {
      item.classList.add('rekentaal-zin');
      const vraag = document.createElement('span');
      vraag.textContent = opgave.tekst;
      input.className = 'rekentaal-box rekentaal-schrijflijn';
      if (['zin-alle', 'zin-tientallen', 'zin-tussen-tientallen'].includes(vorm)) input.classList.add('rekentaal-meerdere');
      input.setAttribute('aria-label', opgave.tekst);
      item.append(vraag, input);
      return item;
    }
    if (vorm === 'blankBefore' || vorm === 'blankAfter') item.append(input, document.createTextNode(` ${opgave.tekst}.`));
    else item.append(document.createTextNode(`${opgave.tekst} `), input, document.createTextNode('.'));
    return item;
  }

  function _voegRekentaalItemToe(key, vormen, afstandKeuze, max) {
    const blokken = Array.from(sheet.querySelectorAll(`.rekentaal-exercise-block[data-title-key="${key}"]`));
    if (!blokken.length) { addRekentaalExercises(); return; }
    const grid = blokken.at(-1).querySelector('.rekentaal-grid');
    const vorm = vormen[Math.floor(Math.random() * vormen.length)];
    const afstand = afstandKeuze === 'mix' ? (Math.random() < .5 ? 1 : 2) : Number(afstandKeuze);
    const item = _maakRekentaalItem(vorm, afstand, max);
    if (grid.children.length < 2) item.classList.add('rekentaal-eerste-rij');
    grid.appendChild(item);
    requestAnimationFrame(() => window.GI_Toets?.updateScoreVakken());
  }

  function addRekentaalExercises(metZinnen = false) {
    const max = parseInt($('#rekentaalMax')?.value, 10) || 20;
    const count = clamp(parseInt($('#rekentaalCount')?.value, 10) || 8, 2, 30);
    const afstandKeuze = metZinnen ? ($('#rekentaalZinnenStap')?.value || '1')
      : document.querySelector('input[name="rekentaalAfstand"]:checked')?.value || '1';
    const vormen = $$(metZinnen ? '.rekentaal-zinsvorm:checked' : '.rekentaal-vorm:checked').map(el => el.value);
    if (metZinnen && max !== 100) return;
    if (!vormen.length) { alert('Kies minstens één zinsvorm.'); return; }
    const key = `rekentaal_${max}_${afstandKeuze}_${vormen.join('_')}`;
    const titel = metZinnen ? 'Lees de zinnen en vul de antwoorden in de vakjes in.' : afstandKeuze === '2' ? 'Vul het getal 2 plaatsen voor of na in.'
      : afstandKeuze === 'mix' ? 'Vul het juiste getal voor of na in.' : 'Vul het getal net voor of net na in.';
    ensureTitleOnce(sheet, key, titel);
    _registerAddFn(key, () => _voegRekentaalItemToe(key, vormen, afstandKeuze, max));
    const block = document.createElement('div');
    block.className = 'rekentaal-exercise-block'; block.dataset.titleKey = key;
    block.appendChild(createDeleteButton(block));
    const grid = document.createElement('div'); grid.className = 'rekentaal-grid';
    if (metZinnen) grid.classList.add('rekentaal-zinnen-grid');
    for (let i = 0; i < count; i++) {
      const vorm = vormen[i % vormen.length];
      const afstand = afstandKeuze === 'mix' ? (i % 2) + 1 : Number(afstandKeuze);
      grid.appendChild(_maakRekentaalItem(vorm, afstand, max));
    }
    // De eerste twee oefeningen vormen samen de rij die bij de opdrachtzin hoort.
    Array.from(grid.children).slice(0, 2).forEach(item => item.classList.add('rekentaal-eerste-rij'));
    block.appendChild(grid); sheet.appendChild(block);
    requestAnimationFrame(() => window.GI_Toets?.scanEnVoeg());
  }

  /* ── Header & events ───────────────────────────────────── */
  function renderSheetHeader(){ if (sheet.querySelector('.sheetHeader')) return;
    const h=document.createElement('div'); h.className='sheetHeader';
    h.style.cssText='text-align:center;margin:18px 0 12px 0;position:relative;';
    const titleEl=document.createElement('h2');
    titleEl.contentEditable='true'; titleEl.spellcheck=false;
    titleEl.textContent='Extra oefenen op getalinzicht';
    titleEl.style.cssText='display:inline-block;font-size:26px;font-weight:700;color:#1A3A5C;'
      +'min-width:200px;outline:none;border-bottom:2px dashed transparent;cursor:text;'
      +'transition:border-color .2s;padding:2px 6px;border-radius:4px;';
    titleEl.title='Klik om de titel aan te passen';
    titleEl.addEventListener('focus',()=>{ titleEl.style.borderBottomColor='#4A90D9'; titleEl.style.background='#f0f8ff'; });
    titleEl.addEventListener('blur', ()=>{ titleEl.style.borderBottomColor='transparent'; titleEl.style.background=''; });
    titleEl.addEventListener('keydown',e=>{ if(e.key==='Enter'){ e.preventDefault(); titleEl.blur(); } });
    const editHint=document.createElement('span');
    editHint.textContent=' ✏️'; editHint.title='Klik op de titel om te bewerken';
    editHint.style.cssText='font-size:14px;opacity:.5;cursor:text;vertical-align:middle;'; editHint.className='edit-hint-btn';
    editHint.addEventListener('click',()=>titleEl.focus());
    h.appendChild(titleEl); h.appendChild(editHint);
    sheet.insertBefore(h, sheet.firstChild);
  }

  $('#jumpDiscover').addEventListener('change',e=>{ $('#jumpDiscoverOptions').style.display = e.target.checked ? 'block' : 'none'; });

bindThrottled($('#btnAddToSheet'),      addExerciseToSheet);
bindThrottled($('#btnAddJumpExercise'), addJumpExercise);
bindThrottled($('#btnAddMixed'),        addMixedExercises);
bindThrottled($('#btnAddRekentaal'),     () => addRekentaalExercises());
bindThrottled($('#btnAddRekentaalZinnen'), () => addRekentaalExercises(true));
bindThrottled($('#btnAddSequence'),     addSequenceExercise);
bindThrottled($('#btnAddHonderdveld'),  addHonderdveldExercise);
bindThrottled($('#btnAddMab'),          addMabExercise);
bindThrottled($('#btnAddPlaceValue'),   addPlaceValueExercise);

  $('#btnClearSheet').addEventListener('click',()=>{
    sheet.innerHTML=''; addedTitles.clear(); renderSheetHeader();
    if (window._giModus === 'toets') window.GI_Toets.setModus('toets');
  });

  document.addEventListener('DOMContentLoaded', () => {
    renderSheetHeader();
    if (window.GI_Preview) {
      GI_Preview.renderPreview();
      GI_Preview.updateDragSuggestions();
    }
  });

})();
