(() => {
  const $ = s => document.querySelector(s);
  const tool = document.documentElement.dataset.zisaTool;
  const bingo = tool === 'bingo';
  const rad = tool === 'rad';
  const body = document.body;
  const make = (tag, cls, text) => {
    const el = document.createElement(tag);
    el.className = cls;
    if (text) el.textContent = text;
    return el;
  };
  const top = $('body > header,.ontdek-bingo-balk') || make('header','');
  const back = $('a.zt-back') || top.querySelector('a');
  const edition = $('.zt-edition');
  if (!back || !edition) return;
  body.classList.add('zs');
  top.classList.add('zs-top');
  top.querySelector('span:not([class]):not([id])')?.remove();
  back.setAttribute('aria-label','Terug naar overzicht');
  top.prepend(back,edition,make('h1','zs-title',rad ? 'Rad van Fortuin' : bingo ? 'Bingo' : 'Vier op een rij'));
  if (!top.isConnected) body.prepend(top);

  if (rad) {
    document.addEventListener('DOMContentLoaded',()=>{ back.textContent='← Terug naar overzicht'; },{once:true});
    const panels = [...document.querySelectorAll('.controls-columns > .column')];
    const tabs = make('div','zs-tabs');
    const names = ['Eigen lijst','Rekenen','Executieve functies','Beweging','Taal en lezen','Mix & match'];
    const help = $('.choice-help');
    help.innerHTML = '<strong>Hoe werkt dit?</strong> Kies een tabblad, vul je rad en klik op ‘Toon mijn rad’.';
    help.after(tabs);
    panels.forEach((panel,i) => {
      const button = make('button','',names[i]);
      panel.id ||= 'zs-rad-' + i;
      button.setAttribute('aria-controls',panel.id);
      button.onclick = () => panels.forEach((p,j) => {
        tabs.children[j].setAttribute('aria-pressed',String(i===j));
        p.hidden = i!==j;
      });
      tabs.append(button);
    });
    tabs.firstChild.click();
    $('.controls-columns').append($('#selectionStatus'));
    return;
  }

  const left = bingo ? $('.hoofd-menu') : $('.main-content');
  const right = bingo ? $('.hoofd-content') : make('section','');
  if (!bingo) $('.hoofd-menu').remove();
  const layout = make('div','zs-layout');
  left.classList.add('zs-left');
  right.classList.add('zs-right');
  layout.append(left,right);
  top.after(layout);
  if (bingo) {
    left.prepend($('#herstel-melding'),make('h2','','Kies je bingo'));
    $('#instructie-paneel').hidden = true;
    const actions = $('#actie-paneel');
    actions.querySelector('h3').textContent = 'Je spel';
    actions.querySelector('p:nth-of-type(2)')?.remove();
    left.insertBefore(actions,$('#import-spel-knop'));
    left.querySelectorAll('.menu-knop').forEach(btn => btn.textContent = btn.textContent.replace(/^Start /,''));
  } else {
    $('.container').prepend(make('h2','zs-label','Kies je spelbord'));
    const button = $('#genereer-bord-knop');
    button.textContent = 'Maak spelbord';
    document.addEventListener('DOMContentLoaded',()=>left.append(button),{once:true});
  }
  const pdf = make('button','zs-pdf','Downloaden');
  const print = make('button','zs-print','Afdrukken');
  pdf.title = 'Download als PDF';
  top.append(pdf,print);
  const prompt = make('div','zs-prompt');
  const example = make('div','zs-example');
  example.setAttribute('aria-hidden','true');
  for (let i=0;i<(bingo?9:42);i++) example.append(make('span','',bingo ? '4 12 7 15 3 19 9 2 11'.split(' ')[i] : ''));
  prompt.append(example,make('h3','',bingo?'Je bingokaarten':'Je spelbord'),
    make('p','',bingo?'Kies een spel of importeer een spelbestand. Klik daarna op ‘Maak bingokaarten’ om je kaarten hier te bekijken.':'Kies woorden, getallen of tafels. Klik daarna op ‘Maak spelbord’ om je bord en de spelregels hier te bekijken.'));
  const stage = make('div','zs-stage');
  const label = make('h2','','Voorbeeld');
  right.append(label,prompt,stage);
  let frame;
  function fit() {
    if (!frame?.contentDocument?.body) return;
    const scale = Math.min(1,stage.clientWidth/1120);
    frame.style.transform = 'scale('+scale+')';
    frame.style.height = '800px';
    const height = Math.max(800,frame.contentDocument.body.scrollHeight);
    frame.style.height = height + 'px';
    stage.style.height = Math.ceil(height*scale)+'px';
  }
  new ResizeObserver(fit).observe(right);
  window.zisaSpelVoorbeeld = html => {
    pdf.textContent = 'Downloaden';
    pdf.disabled = print.disabled = true;
    stage.replaceChildren();
    frame = null;
    prompt.hidden = !!html;
    stage.hidden = !html;
    if (!html) return;
    const current = frame = make('iframe','');
    current.title = bingo?'Bingokaarten':'Spelbord en spelregels';
    current.onload = () => {
      if (frame !== current) return;
      const doc = current.contentDocument;
      const save = doc.getElementById('download-pdf-knop');
      const paper = doc.querySelector('#print-knop,[onclick*="print"]');
      if (!save || !paper) return;
      fit();
      right.scrollTop = 0;
      if (matchMedia('(max-width: 800px)').matches) label.scrollIntoView();
      pdf.disabled = print.disabled = false;
      pdf.onclick = () => save.click();
      print.onclick = () => paper.click();
      new MutationObserver(() => {
        if (current !== frame) return;
        pdf.disabled = save.disabled;
        pdf.textContent = save.disabled ? 'Even geduld…' : 'Downloaden';
      }).observe(save,{attributes:true,attributeFilter:['disabled']});
    };
    // Dezelfde afdrukpagina, met een vaste schermbreedte voor de PDF-renderer.
    const screen = '<style media="screen">.actie-balk{display:none!important} body{padding:0!important;margin:0;background:white} .bord-container{height:740px} .vier-op-rij-bord{height:700px} .spelregels-blad{margin:18px auto}</style>';
    current.srcdoc = html.replace('</head>',screen+'</head>');
    stage.append(current);
  };
  window.zisaSpelVoorbeeld(null);
  if (!bingo) {
    left.addEventListener('change',()=>window.zisaSpelVoorbeeld(null));
    left.addEventListener('click',e=>{
      if(e.target.closest('.type-knop,.getal-knop')) window.zisaSpelVoorbeeld(null);
    });
  }
})();
