// Alleen de bestaande uitleg. De tool bepaalt zelf welke uitleg wordt geopend.
(() => {
  const name = 'Hoe werkt dit?';
  const one = selector => document.querySelector(selector);
  const tool = document.documentElement.dataset.zisaTool;
  const header = one('.zt-head');
  const controls = 'button.info-knop,button.help-btn,#infoBtn,#helpButton,#helpBtn,#openHelpBtn,#uitlegBtn,#modus-uitleg-knop,#uitleg-knop,button#help,#tab-vraagstukken button[onclick*="vs-uitleg-modal"]';
  for (const button of document.querySelectorAll(controls)) {
    button.textContent = name;
    button.classList.add('zu-open');
    button.setAttribute('aria-label', name);
    button.title = name;
    if(button.closest('#tab-vraagstukken'))button.setAttribute('aria-label','Hoe werkt dit? Uitleg bij vraagstukken');
    if (header && !header.contains(button) && ['zoekverschillen','rekenvierkanten','rekencirkels'].includes(tool))
      header.insertBefore(button,header.querySelector(':scope > .zt-actions'));
  }

  // Gebruik de bestaande samenvatting als bediening voor het leesvenster.
  for (const link of document.querySelectorAll('details.help-card > summary,details.help > summary')) {
    const details=link.parentElement;
    const dialog=document.createElement('dialog');
    const title=document.createElement('h2');
    const close=document.createElement('button');
    title.textContent=link.textContent.trim();
    dialog.setAttribute('aria-label',title.textContent);
    close.type='button';
    close.textContent='×';
    dialog.append(title,close);
    for(const node of [...details.childNodes])if(node!==link)dialog.append(node);
    dialog.classList.add('no-print');
    document.body.append(dialog);
    decorate(dialog);
    link.classList.add('zu-open');
    details.classList.add('zu-inline');
    link.textContent = name;
    link.setAttribute('aria-haspopup','dialog');
    if(header && tool==='coderen')header.insertBefore(details,header.querySelector(':scope > .zt-actions'));
    details.addEventListener('toggle',()=>{
      if(details.open && !dialog.open)dialog.showModal();
      if(!details.open && dialog.open)dialog.close();
    });
    close.onclick=()=>dialog.close();
    dialog.addEventListener('close',()=>{details.open=false;});
  }

  function decorate(layer) {
    if (!layer || layer.classList.contains('zu-layer')) return;
    const native = layer.matches('dialog');
    const card = native ? layer : layer.firstElementChild;
    if (!card) return;
    const title = card.querySelector('h2,.mtitle,.help-modal-header > span');
    const close = card.querySelector('.help-sluit,#helpClose,#closeHelp,#infoModalClose,#uitlegModalSluit,#closeHelpBtn,.modal-close,#uitleg-modal-sluit,.uitleg-sluit') ||
      [...card.querySelectorAll('button')].find(b => /^(×|✕|✖|Sluiten|✓ Begrepen)/.test(b.textContent.trim()));
    if (!close) return;
    layer.classList.add('zu-layer');
    card.classList.add('zu-card');
    const head = card.querySelector(':scope > .modal-header,:scope > .help-modal-header,:scope > .dialog-header,:scope > .modal-head,:scope > header,:scope > div:has(> #uitleg-modal-sluit)') || document.createElement('div');
    head.classList.add('zu-head');
    if (!head.parentElement) card.prepend(head);
    if (layer.id==='uitleg-overlay') {
      const label=document.createElement('strong');
      label.textContent='Tempotoetsen';
      head.append(label);
    } else if (title) {
      head.append(title);
    }
    head.append(close);
    close.classList.add('zu-close');
    close.setAttribute('aria-label','Uitleg sluiten');
    close.title='Sluiten';
    close.textContent='×';
    if (!native) {
      card.setAttribute('role','dialog');
      card.setAttribute('aria-modal','true');
      if(!card.hasAttribute('aria-labelledby'))card.setAttribute('aria-label',title?.textContent.trim() || name);
    }
    // Maak van de bestaande tekst één scrolbaar deel. Navigatie blijft zichtbaar.
    const content=document.createElement('div');
    content.className='zu-text';
    content.tabIndex=0;
    for(const node of [...card.childNodes]){
      if(node===head || node.nodeType===1 && node.matches('.uitleg-voet')) continue;
      content.append(node);
    }
    head.after(content);
    const blocks = {
      infoModal: ':scope > div[style*="flex-direction:column"] > div:has(> strong)',
      infoModaal: ':scope > div[style*="display:flex"]:has(> div > p)',
      helpModal: ':scope > p:has(> b)',
      'vs-uitleg-modal': ':scope > div:has(> div)',
      'uitleg-modal-overlay': ':scope > div > ol'
    };
    if(blocks[layer.id])content.querySelectorAll(blocks[layer.id]).forEach(el=>el.classList.add('zu-section'));
    for(const button of content.querySelectorAll('button')){
      if(button.matches('#infoModalClose2,#helpDoneBtn') || /^(Sluiten|Begrepen|✓ Begrepen)/i.test(button.textContent.trim()) && /display\s*=\s*['"]none/.test(button.getAttribute('onclick')||'')){
        button.classList.add('zu-repeated');
      }
    }
  }

  const layers='#infoModal,#infoModaal,#helpModal,#help-modal,#vs-uitleg-modal,#helpDialog,#uitlegModal,#boardHelpModal,#worksheetHelpModal,#help-modal-overlay,#uitleg-overlay,#uitleg-modal-overlay';
  document.querySelectorAll(layers).forEach(decorate);
  if(tool==='spelling'||tool==='tempotoetsen'){
    new MutationObserver(records=>{
      for(const record of records)for(const node of record.addedNodes)
        if(node.nodeType===1 && node.matches(layers))decorate(node);
    }).observe(document.body,{childList:true});
  }
  // Het winkeltje hergebruikt één dialog voor uitleg én andere vragen.
  const shop = one('#modalContent');
  if(shop && one('button#help')){
    const update=()=>shop.closest('dialog')?.classList.toggle('zu-shop',/^Welkom in het Zisa-winkeltje/i.test(shop.querySelector('h2')?.textContent||''));
    new MutationObserver(update).observe(shop,{childList:true});
    update();
  }
})();
