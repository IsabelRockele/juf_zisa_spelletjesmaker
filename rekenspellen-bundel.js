// Bewaar de keuzes per werkblad. Het origineel blijft staan tot de wijziging lukt.
const games = {
  doolhof: generateDoolhof, inuit: generateInUit, rekenpad: () => generateRekenpad(false),
  rooster: generateRooster, springpad: generateSpringpad
};
const outputArea = document.getElementById('print-output');
const previewArea = document.getElementById('preview-area');
const gamePanel = name => document.getElementById('panel-' + name);
const gameFields = name => [...gamePanel(name).querySelectorAll('input,select,textarea')];
const addButton = name => gamePanel(name).querySelector('[id^="btn-voeg-"]');
let editingSheet = null;

function readGame(name) {
  const values = gameFields(name).map(field => ({
    id:field.id, value:field.value, checked:field.checked
  }));
  let configs;
  if (name === 'rooster') {
    saveRoosterConfigsFromDOM();
    configs = structuredClone(roosterConfigs);
  } else if (name === 'springpad') {
    saveSpConfigsFromDOM();
    configs = structuredClone(spConfigs);
  }
  return {name, values, configs};
}

function restoreGame({name, values, configs}) {
  function setField(field, saved) {
    if (!field) return;
    if (field.type === 'checkbox' || field.type === 'radio') field.checked = saved.checked;
    else field.value = saved.value;
  }
  // Eerst de velden die bepalen welke keuzelijsten aangemaakt worden.
  for (const saved of values) if (saved.id) setField(document.getElementById(saved.id), saved);
  if (name === 'doolhof') {
    document.getElementById('soort-grid').replaceChildren();
    updateUI();
    document.getElementById('d-opdracht').dispatchEvent(new Event('change'));
  } else if (name === 'inuit') {
    updateIUType();
    buildMachineConfig();
  } else if (name === 'rekenpad') {
    updateRPUI();
    updateRPHint();
  } else if (name === 'rooster') {
    document.getElementById('ro-configs').replaceChildren();
    roosterConfigs = structuredClone(configs);
    renderRoosterConfigs();
  } else if (name === 'springpad') {
    document.getElementById('sp-configs').replaceChildren();
    spConfigs = structuredClone(configs);
    renderSpringpadConfigs();
  }
  const fields = gameFields(name);
  values.forEach((saved,i) => setField(saved.id ? document.getElementById(saved.id) : fields[i], saved));
}

function switchTab(name, btn) {
  if (editingSheet && name !== editingSheet.name) finishEdit();
  document.querySelectorAll('.tabs .tab').forEach(t => t.classList.toggle('active', t === btn));
  document.querySelectorAll('.panel').forEach(p => p.classList.toggle('active', p === gamePanel(name)));
}

function finishEdit() {
  if (!editingSheet) return;
  const {name, sheet, previous, cancel} = editingSheet;
  editingSheet = null;
  sheet.classList.remove('rs-editing');
  cancel.remove();
  addButton(name).textContent = '＋ Voeg toe aan bundel';
  if (name === 'doolhof') document.getElementById('d-aantal').disabled = false;
  restoreGame(previous);
}

function editGame(sheet, settings) {
  finishEdit();
  const {name} = settings;
  const panel = gamePanel(name);
  document.querySelectorAll('.tabs .tab')[Object.keys(games).indexOf(name)].click();
  const previous = readGame(name);
  restoreGame(settings);
  if (name === 'doolhof') {
    const count = document.getElementById('d-aantal');
    count.value = '1';
    count.disabled = true;
  }
  const cancel = document.createElement('button');
  cancel.type = 'button';
  cancel.className = 'rs-cancel';
  cancel.textContent = 'Annuleren';
  cancel.onclick = finishEdit;
  editingSheet = {name, sheet, previous, cancel};
  sheet.classList.add('rs-editing');
  const save = addButton(name);
  save.before(cancel);
  save.textContent = 'Wijzigingen toepassen';
  const fields = panel.querySelector('.zt-play-fields');
  if (fields) fields.scrollTop = 0;
  panel.scrollIntoView({block:'nearest'});
}

function prepareGame(sheet, settings) {
  const tools = document.createElement('div');
  tools.className = 'rs-tools no-print';
  for (const label of ['Aanpassen','Verwijderen']) {
    const button = document.createElement('button');
    button.type = 'button';
    button.textContent = label;
    button.onclick = label === 'Aanpassen' ? () => editGame(sheet, settings) : () => {
      if (editingSheet?.sheet === sheet) finishEdit();
      sheet.remove();
      updatePageCounter();
    };
    tools.append(button);
  }
  sheet.prepend(tools);
}

function addPreviewToBundel() {
  const name = document.querySelector('.panel.active').id.slice(6);
  const settings = readGame(name);
  previewArea.replaceChildren();
  games[name]();
  const sheets = [...previewArea.querySelectorAll('.worksheet')];
  const error = gamePanel(name).querySelector('.err');
  if (!sheets.length || error?.offsetHeight) {
    previewArea.replaceChildren();
    if (error?.offsetHeight) error.scrollIntoView({block:'nearest'});
    return;
  }
  for (const sheet of sheets) prepareGame(sheet,settings);
  if (editingSheet) {
    const original = editingSheet.sheet;
    original.replaceWith(...sheets);
    finishEdit();
  } else outputArea.append(...sheets);
  updatePageCounter();
  const pane = outputArea.closest('.zt-play-pages');
  if (pane) pane.scrollTop += sheets[0].getBoundingClientRect().top - pane.getBoundingClientRect().top - 70;
}

function rsSolution(wrap,svg) {
  wrap.firstElementChild.classList.add('rs-question');
  wrap.insertAdjacentHTML('beforeend',svg);
  wrap.lastElementChild.classList.add('rs-solution');
}

const rsStyle=document.createElement('style');
rsStyle.textContent=`
html[data-zisa-tool=reken-doolhof-generator]:root {--zt-titel:"Rekenspellen"!important}
body.zt-games:has(#print-output .rs-paper) #preview-area {display:none!important}
.rs-paper,.rs-content {box-sizing:border-box;background:white;position:relative}
.rs-paper {width:840px;height:1188px;padding:40px;margin:0 auto 22px;box-shadow:0 3px 15px #1f324014}
.rs-content {width:760px;height:1076px;display:flow-root}
.rs-footer {position:absolute;bottom:15px;left:0;right:0;text-align:center;color:#777;font:11px Arial}
.rs-content .worksheet {box-shadow:none!important;border-radius:0;margin:0;position:relative}
.zt-games:has(.rs-paper) .zt-pencil,.rs-content .sp-worksheet .ws-header > div:last-child:empty {display:none!important}
.rs-content .rs-tools {position:absolute;right:12px;top:2px;z-index:3;padding:0}
.rs-sub {font:bold 20px/32px Arial;color:#243953;margin-bottom:6px}
.rs-content .rs-heading {padding:0 20px 6px;font:18px Arial;color:#213951}
.rs-title {text-align:center;border-bottom:2px solid #264563;padding:8px 0;font:bold 24px/1.3 Arial;overflow-wrap:anywhere}
.rs-title span {cursor:pointer}
.rs-title span::after {content:none!important}
.rs-switch {display:flex;align-items:center;justify-content:space-between;gap:8px;position:sticky;top:-14px;z-index:6;background:#f4f2f5;padding:10px 0;margin:-12px auto 12px;max-width:840px;color:#243953}
.rs-switch[hidden],.rs-solution {display:none!important}
.rs-switch button {font:inherit;font-weight:700;color:#254362;border-radius:12px;background:white;border:1px solid #ccdbe6;padding:8px 12px;cursor:pointer}
.rs-switch button[aria-pressed=true] {background:#e2f5ed;color:#10584a;border-color:#76b9a2}
@media screen {
 #print-output.rs-show .rs-question {display:none!important}
 #print-output.rs-show svg.rs-solution {display:inline!important}
 #print-output.rs-show text.rs-solution {display:block!important}
 #print-output.rs-show .rs-route {background:#aae4ce!important;stroke:#48b18a!important}
}
@media print {
 @page {size:A4;margin:0;@bottom-center{content:none}}
 html,body.zt-games {padding:0!important;margin:0!important}
 body.zt-games .pro-header,body.zt-games .zt-banner {display:none!important}
 body.zt-games #print-output {zoom:1!important}
 body.zt-games #print-output .worksheet {break-before:auto!important;page-break-before:auto!important}
 body.zt-games #print-output .rs-paper {zoom:0.944;box-shadow:none;margin:0;break-inside:avoid}
 .rs-paper + .rs-paper {break-before:page}
 .rs-tools,.rs-switch {display:none!important}
}`;
document.head.append(rsStyle);
const rsSwitch=document.createElement('div');
rsSwitch.className='rs-switch no-print';
rsSwitch.innerHTML='<button type="button">✎ Titel aanpassen</button><button type="button" aria-pressed="false">Toon oplossingen</button>';
rsSwitch.hidden=true;
const rsToggle=rsSwitch.lastElementChild;
if(location.pathname.startsWith('/ontdek/')){
  rsToggle.textContent='Oplossingen · PRO';
  rsToggle.disabled=true;
  rsToggle.title='Oplossingen bekijken kan in PRO';
}
rsToggle.onclick=()=>{
  if(rsToggle.disabled)return;
  const show=outputArea.classList.toggle('rs-show');
  rsToggle.setAttribute('aria-pressed',String(show));
  rsToggle.textContent=show?'Toon werkblad':'Toon oplossingen';
};
rsSwitch.firstElementChild.onclick=()=>outputArea.querySelector('.rs-title span')?.click();
let rsTitle='',rsEditingTitle;
function updatePageCounter() {
  const pane=outputArea.closest('.zt-play-pages');
  const scroll=pane?.scrollTop;
  const sheets = [...outputArea.querySelectorAll('.worksheet')];
  rsSwitch.hidden=!sheets.length;
  if(!sheets.length && outputArea.classList.contains('rs-show')) rsToggle.click();
  const first=sheets[0]?.querySelector('.ws-naam-datum');
  if(!sheets.length)rsTitle='';
  let page,used=0,count=0;
  if(sheets.length)rsTitle ||= window.zisaWerkbladtitel?.('Rekenspellen') || 'Rekenspellen';
  function newPage(){
    const paper=document.createElement('div');
    paper.className='rs-paper';
    paper.innerHTML='<div class="rs-content"></div><div class="rs-footer">Gemaakt met Zisa Tools · www.jufzisa.be</div>';
    outputArea.append(paper);
    page=paper.firstElementChild;
    used=0;
    count++;
    if(count===1 || document.documentElement.dataset.ztHerhaal!=='nee'){
      const head=document.createElement('div');
      head.className='rs-heading';
      const row=first.cloneNode(true);
      row.style.display=count===1?'flex':'none';
      head.append(row);
      head.insertAdjacentHTML('beforeend','<div class="rs-title"><span></span></div>');
      const title=head.querySelector('.rs-title span');
      title.textContent=rsTitle;
      title.addEventListener('click',()=>{rsEditingTitle=title;});
      page.append(head);
      used=head.offsetHeight;
    }
  }
  for(const sheet of sheets){
    const row=sheet.querySelector('.ws-naam-datum');
    row.style.display='none';
    if(sheet.classList.contains('sp-worksheet'))row.parentElement.lastElementChild.style.setProperty('display','none','important');
    const old=row.nextElementSibling;
    if(!old.classList.contains('rs-sub')){
      const sub=document.createElement('div');
      sub.className='rs-sub';
      sub.textContent=old.textContent.trim();
      old.replaceWith(sub);
    }
    if(!page)newPage();
    const item=document.createElement('div');
    page.append(item);
    item.append(sheet);
    sheet.style.transform='';
    const h=sheet.offsetHeight;
    if(page.querySelectorAll('.worksheet').length>1 && used+16+h>1075){
      newPage();
      page.append(item);
    }
    const gap=page.querySelectorAll('.worksheet').length>1?16:0;
    item.style.paddingTop=gap+'px';
    const scale=Math.min(1,(1075-used-gap)/Math.max(1,h),760/Math.max(760,sheet.scrollWidth));
    if(scale<1){
      sheet.style.transformOrigin='top center';
      sheet.style.transform='scale('+scale+')';
      item.style.height=(gap+Math.ceil(h*scale))+'px';
    }
    used+=gap+Math.ceil(h*scale);
  }
  for(const paper of outputArea.querySelectorAll('.rs-paper'))if(!paper.querySelector('.worksheet'))paper.remove();
  if(pane)pane.scrollTop=scroll;
  document.getElementById('page-counter').textContent=count+(count===1?' pagina':' pagina’s');
}
window.addEventListener('zisa-titel',()=>{
  rsTitle=rsEditingTitle?.textContent || window.zisaWerkbladtitel('Rekenspellen');
  rsEditingTitle=null;
  updatePageCounter();
});
new MutationObserver(()=>updatePageCounter()).observe(document.documentElement,{attributes:true,attributeFilter:['data-zt-herhaal']});
document.addEventListener('DOMContentLoaded',()=>{
  outputArea.before(rsSwitch);
  const pane=outputArea.closest('.zt-play-pages');
  if(pane)new ResizeObserver(()=>{
    outputArea.style.zoom=Math.min(1,(pane.clientWidth-30)/840);
  }).observe(pane);
  const lastSizes=new WeakMap();
  const observer=new ResizeObserver(entries=>{
    let changed=false;
    for(const {target} of entries){
      if(!target.isConnected) continue;
      const height=target.offsetHeight;
      if(lastSizes.get(target)!==height) changed=true;
      lastSizes.set(target,height);
    }
    if(changed) updatePageCounter();
  });
  new MutationObserver(()=>{
    for(const el of outputArea.querySelectorAll('.worksheet'))if(!lastSizes.has(el)){
      lastSizes.set(el,0);
      observer.observe(el);
    }
  }).observe(outputArea,{childList:true,subtree:true});
  document.fonts.ready.then(()=>{if(outputArea.querySelector('.worksheet'))updatePageCounter()});
});

function clearAll() {
  finishEdit();
  outputArea.replaceChildren();
  previewArea.replaceChildren();
  updatePageCounter();
}
