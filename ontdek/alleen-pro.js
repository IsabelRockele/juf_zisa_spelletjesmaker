// Alleen ingeladen door de Ontdek-werkbladen met een aparte oplossing.
(() => {
  const ids = [
    'oplossingen-btn','download-opl-btn','btnDownloadSolutions','btnToggleSolutions',
    'downloadSolutionPdfBtn','solveMazeBtn','hideSolutionBtn','download-oplossing-pdf-knop',
    'toon-oplossing-knop','antwoordDownloadBtn','downloadAntwoordBtn','answers','answerPdf',
    'downloadOplossingenBtn','maatMetSleutel','vwGenereerOplossingBtn','downloadSolutions',
    'showSolutions','downloadSolutionsPdfBtn','toggleSolutionsBtn','printSolutions','solutions',
    'solutionPdfBtn','toggleSolutionBtn','showSolution','show-ans','btn-sleutel',
    'btn-toggle-oplossingen','downloadOplossingPdfBtn','downloadPdfOplBtn','toonOplossing',
    'oplossingBtn','library-solution','download-oplossingen-alles','hb-download-oplossingen',
    'preview-oplossingen-toggle','wd-paneel-download-opl','wd-download-opl','toonOplossingBtn'
  ];
  const controls = ids.map(id=>'#'+id).join(',')+', .rs-switch button, #chip-maatMetSleutel';
  const menu = '.zt-menu button, .zt-output-menu button';
  const selector = controls+', '+menu;
  const isAnswer = el => el.matches(controls) ||
    (el.matches(menu) && /oplossing|antwoordblad|antwoordsleutel|\bsleutel\b/i.test(el.textContent));
  const style = document.createElement('style');
  style.textContent = `
    html body [data-antwoord-pro][data-antwoord-pro]::after {content:none!important}
    html body button[data-antwoord-pro] {cursor:not-allowed;white-space:normal}
    html body .zt-menu button[data-antwoord-pro] {color:#553582}
  `;
  document.head.append(style);

  function mark(el) {
    if (!isAnswer(el)) return;
    let label = el;
    if (el.matches('input,select')) {
      el.disabled = true;
      if (el.type==='checkbox') el.checked = false;
      if (el.id==='show-ans') el.value='hidden';
      label = el.closest('label, #chip-maatMetSleutel') || el.parentElement.querySelector('label');
      if (!label) return;
    }
    label.dataset.antwoordPro = '';
    el.setAttribute('aria-disabled','true');
    const text=label.textContent.trim();
    if (!text || /Alleen PRO$/i.test(text)) return;
    if (label.matches('button') && /[·–-]\s*pro$/i.test(text)) {
      label.textContent=text.replace(/[·–-]\s*pro$/i,'· Alleen PRO');
    } else {
      label.append(' · Alleen PRO');
    }
  }

  // Blokkeer ook de keuzemenu's die na het laden worden opgebouwd.
  // Vang de klik vóór de PDF-teller en vóór de oorspronkelijke actie op.
  window.addEventListener('click', event=>{
    const button=event.target.closest?.(selector);
    if (!button || !isAnswer(button)) return;
    event.preventDefault();
    event.stopImmediatePropagation();
    button.closest('dialog[open]')?.close();
    const message='Oplossingen en antwoordsleutels zijn alleen beschikbaar in PRO. Je kunt het werkblad zonder oplossingen downloaden of afdrukken met je gratis tegoed.';
    (window.openOntdekProInfo || alert)(message);
  },true);

  function update(node){
    if(node.nodeType!==1)return;
    if(node.matches(selector))mark(node);
    node.querySelectorAll(selector).forEach(mark);
  }
  document.addEventListener('DOMContentLoaded',()=>{
    update(document.body);
    new MutationObserver(records=>{
      for(const record of records){
        if(record.target.matches(selector))mark(record.target);
        for(const node of record.addedNodes)update(node);
      }
    }).observe(document.body,{subtree:true,childList:true});
  });
})();