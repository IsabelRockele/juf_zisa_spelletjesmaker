// Alleen in Ontdek. De spelpagina maakt voor elk nieuw voorbeeld een nieuw iframe.
(() => {
  document.addEventListener('load', event => {
    const frame = event.target;
    if (!(frame instanceof HTMLIFrameElement) || frame.title !== 'Bingokaarten') return;
    const doc = frame.contentDocument;
    const print = doc?.querySelector('.actie-balk button[onclick*="print"]');
    if (!print || !doc.querySelector('.bingokaart')) return;

    const style = doc.createElement('style');
    style.textContent = `
      @media screen {
        .bingokaart { position:relative }
        .ontdek-merk { position:absolute; inset:0; overflow:hidden; pointer-events:none;
          display:grid; grid-template-columns:repeat(2,1fr); align-items:center;
          color:rgba(150,25,95,.24); font:bold 30px Arial; z-index:5; }
        .ontdek-merk span { transform:rotate(-25deg); text-align:center; }
      }
      @media print {
        .ontdek-merk, body:not(.ontdek-toegestaan) .bingokaart { display:none!important }
      }`;
    doc.head.append(style);
    for (const card of doc.querySelectorAll('.bingokaart')) {
      const mark = doc.createElement('div');
      mark.className = 'ontdek-merk';
      mark.setAttribute('aria-hidden', 'true');
      mark.setAttribute('data-html2canvas-ignore', 'true');
      mark.innerHTML = '<span>ONTDEK</span>'.repeat(6);
      card.append(mark);
    }

    print.onclick = async () => {
      if (print.disabled) return;
      print.disabled = true;
      try {
        if (!await window.BingoDownloadPolicy.authorize('print') || !frame.isConnected) return;
        doc.body.classList.add('ontdek-toegestaan');
        frame.contentWindow.print();
      } finally {
        doc.body.classList.remove('ontdek-toegestaan');
        print.disabled = false;
      }
    };
  }, true);
})();
