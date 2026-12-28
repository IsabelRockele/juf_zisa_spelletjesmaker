// Alleen op de afzonderlijke toolpagina's. De editie is een visueel label, geen toegangscontrole.
(() => {
  const script = document.currentScript;
  const tool = script.dataset.tool;
  const root = document.documentElement;
  const query = new URLSearchParams(location.search);
  const shared = ['wereldbol','zon-en-planeten','bordklok','tekenwereld','Zisa-Muziekatelier',
    'pentomino_studio_volledige_tool','zisa-lezen-m3-compleet'].includes(tool);
  const requested = (tool === 'rad' && query.get('mode') === 'ontdek' && 'ontdek') || location.pathname.match(/\/(pro|ontdek)\//)?.[1] ||
    (shared && (query.get('edition') || query.get('editie') ||
      (query.get('ontdek') === '1' ? 'ontdek' : query.get('pro') === '1' ? 'pro' : ''))) || 'gratis';
  const edition = ['ontdek','pro'].includes(requested) ? requested : 'gratis';
  const $ = sel => document.querySelector(sel);
  root.dataset.zisaTool = tool;
  const visual = ['wereldbol','zon-en-planeten','weerbord','kompas','drakeneiland','galgje','loopspel',
    'tekenwereld','Zisa-Muziekatelier','timer','bordklok','digitale-missies','zisa-lezen-m3-compleet',
    'pentomino_studio_volledige_tool','lees','bingo','vieropeenrij','rad','wiskanjers-2','zisa-spelen','zisa-lezen',
    'keuze-hulpschema','min100','plus100','min_versie2','min_versie3','plus_versie2','plus_versie3','Tot_1000','handelend-tot20'].includes(tool);
  const header = $('body > header:not(.pro-header), .app-shell > .app-header, .app > .hero, body > .topbar, body > .hero, .geld-nav, .shell > header, .studio-nav, #radTopbar, .topbar-inner, .app-header');
  let banner = $('body > .pro-header, body > .pro-banner, .pro-shell > .pro-header');
  const backSelector = 'body>a[href="index.html"],a[href="/index.html#digitaal"],.keuzemenu-btn-pro,#start-screen .btn-terug,#sidebar .terug,#menuLink,.geld-nav a:first-child,.menu-knop,.menu-btn,.back-btn,.keuzemenu-knop,.keuzemenu-btn,.terug-link,.edition-back,.back-button,#menuBtn,#naarTools,#qrMenuLink,#radMenuLink,.overview-link,.back-home,.back-link,.home-button,.topbar .terug,nav[aria-label="Wereldoriëntatie"] a:first-child';
  function navigation() {
    const ownBack = [...document.querySelectorAll(backSelector)].find(b => !banner?.contains(b) && b.getClientRects().length);
    if (banner && ownBack && (banner.querySelector('a')?.href === ownBack.href ||
        ['rekendriehoek','rekenvierkanten','rekenpiramide','rekenweg','tempotoetsen','blokkenbouwsels'].includes(tool))
        && !banner.querySelector('button,input,select,[role=status]') && banner.querySelectorAll('a').length===1) {
      banner.classList.add('zt-duplicate');
      banner=null;
    }
    const back = ownBack || banner?.querySelector('a') || $(backSelector) ||
      $('a[href$="/app.html"],a[href$="../index.html"],#menuLink,.topbar .back');
    if (back) {
      back.classList.add('zt-back');
      if (!window.ONTDEK_TAAL && !back.children.length && /keuzemenu|terug naar (het )?(menu|overzicht|de tools)|rekenoefeningen/i.test(back.textContent))
        back.textContent = '← Terug naar overzicht';
    }
    const host = (banner?.getClientRects().length ? banner : null) || (tool==='blokkenbouwsels' ? $('#dashboard .brand') : null) || (back?.parentElement===document.body ? header : back?.parentElement) || header || $('#instellingen-scherm,#dashboard .brand,.setup,.hoofd-menu,#setup-screen .panel,.topbar,.brand,#choice-screen,.panel,.top');
    if (!host) return false;
    const existing = [...host.querySelectorAll('span,.badge')].find(e => !e.children.length && /^(⭐\s*)?(pro|ontdek|gratis)$/i.test(e.textContent.trim()));
    let badge = existing || host.querySelector('.pro-badge') || document.createElement('span');
    badge.classList.add('zt-edition');
    badge.dataset.edition = edition;
    badge.textContent = edition.toUpperCase();
    if (header && header!==host) {
      for (const other of header.querySelectorAll(':scope>.badge,:scope>.pro-badge')) {
        if (/^(⭐\s*)?(pro|ontdek|gratis)$/i.test(other.textContent.trim())) other.classList.add('zt-duplicate');
      }
    }
    if (!badge.parentElement) {
      if (back?.parentElement === host && host !== document.body) back.after(badge);
      else if (host !== document.body) host.prepend(badge);
      else (header || host).prepend(badge);
    }
    return true;
  }
  if (tool === 'hexagon' && edition === 'ontdek' && !$('#menuBtn') && !window.ONTDEK_TAAL) {
    const link=document.createElement('a');
    link.href='app.html#puzzels';
    link.className='menu-knop';
    link.textContent='← Terug naar overzicht';
    $('#left-panel')?.prepend(link);
  }
  if (!navigation() && $('#root')) {
    const observer = new MutationObserver(() => { if (navigation()) observer.disconnect(); });
    observer.observe($('#root'), {childList:true,subtree:true});
    setTimeout(() => observer.disconnect(), 15000);
  }
  if (banner) banner.classList.add('zt-banner');
  if (edition === 'ontdek') {
    document.addEventListener('DOMContentLoaded', () => {
      const bar = $('.ontdek-trial-bar');
      if (!bar) return;
      bar.querySelector('a')?.classList.add('zt-back');
      const badge = bar.querySelector('strong');
      if (badge) {
        badge.classList.add('zt-edition');
        badge.dataset.edition = 'ontdek';
        badge.textContent = 'ONTDEK';
        document.querySelectorAll('.zt-edition').forEach(el => { if(el!==badge)el.classList.add('zt-duplicate'); });
      }
    });
  }
  if (tool === 'rekenmix') {
    const link = $('#naarTools');
    if (link) {
      const text = [...link.childNodes].find(n=>n.nodeType===3 && n.textContent.trim());
      if(text) text.textContent='Terug naar overzicht';
    }
  }
  if (visual) return;
  if (header) header.classList.add('zt-head');
  if (tool === 'taalsystematiek' || tool === 'meetkundebundelmaker') {
    const panel = $('.builder>.config, .layout>.panel');
    const parent = panel?.parentElement;
    if (parent) {
      const resize = () => {
        const y = Math.max(0, parent.getBoundingClientRect().top + scrollY + parseFloat(getComputedStyle(parent).paddingTop));
        root.style.setProperty('--zt-top',Math.min(y,innerHeight * .42)+'px');
      };
      new ResizeObserver(resize).observe(document.body);
      addEventListener('resize',resize);
      resize();
    }
  }
  document.body.classList.add('zt-editor');

  // Scrol alleen de instellingen. Dezelfde knop behoudt zijn id, status en listeners.
  const panel = $('.builder > .config, .layout > aside.panel:has(#generate), #dashboard:has(#addSectieBtn)');
  if (panel) {
    const action = panel.querySelector('#add,.add-selection,#addSectieBtn');
    if (action) {
      const area = document.createElement('div');
      area.className = 'zt-options';
      area.append(...panel.childNodes);
      panel.classList.add('zt-split');
      panel.append(area, action);
    }
  }

  // In deze tabbladen horen soms meerdere knoppen bij verschillende oefeningen.
  // Laat die bij hun eigen instellingen staan en bied onderaan een vaste keuze.
  const sidebar = $('.main > .sidebar:has(.sidebar-content)');
  if (sidebar && ['bundel_getallen','rekenbundel','kloklezen','kalender'].includes(tool)) {
    const dock = document.createElement('button');
    dock.className = 'zt-dock';
    dock.type = 'button';
    const footer = sidebar.querySelector(':scope>.sidebar-footer');
    sidebar.insertBefore(dock,footer);
    const candidates = () => [...sidebar.querySelectorAll('.sidebar-content :is(.btn-toevoegen,.voeg-toe-knop,#vs-btn-genereer,#tijdToevoegen,#duurToevoegen)')]
      .filter(b => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden');
    function refresh() {
      const buttons = candidates();
      const text = buttons.length === 1 ? buttons[0].textContent.trim() : '＋ Toevoegen aan bundel…';
      if (dock.textContent !== text) dock.textContent = text;
      dock.hidden = !buttons.length;
      dock.disabled = buttons.every(b=>b.disabled);
    }
    dock.onclick = () => {
      const choices = candidates();
      if (choices.length === 1) return choices[0].click();
      const menu = document.createElement('dialog');
      menu.className='zt-menu';
      menu.setAttribute('aria-label','Wat wil je toevoegen?');
      menu.innerHTML='<h2>Wat wil je toevoegen?</h2>';
      for (const source of [...choices,null]) {
        const option = document.createElement('button');
        option.type='button';
        option.textContent = source?.textContent.trim() || 'Sluiten';
        option.disabled = !!source?.disabled;
        option.onclick = () => { menu.close(); source?.click(); };
        menu.append(option);
      }
      document.body.append(menu);
      menu.onclose = () => menu.remove();
      menu.showModal();
    };
    let frame = 0;
    const watch = new MutationObserver(records => {
      if (!frame && records.some(record=>!dock.contains(record.target)))
        frame = requestAnimationFrame(() => { frame = 0; refresh(); });
    });
    watch.observe(sidebar,{subtree:true,childList:true,attributes:true,attributeFilter:['class','style','hidden','disabled']});
    refresh();
  }

  // Bestaande knoppen en validatie blijven de bron voor losse downloads.
  const pairs = {
    rekenbundel:['btn-pdf','btn-sleutel'], taalsystematiek:['pdf','answerPdf'],
    bundel_getallen:['btnDownloadPdf','btnDownloadSolutions'], kloklezen:['downloadPdfBtn','downloadOplossingenBtn'],
    rekencirkels:['downloadPdfBtn','downloadOplossingPdfBtn'], sudoku:['downloadPdfBtn','downloadSolutionsPdfBtn'],
    pijlenpuzzel:['downloadPdfBtn','solutionPdfBtn'], lettercode:['downloadPdfBtn','downloadSolutionsPdfBtn']
  };
  const ids = pairs[tool] || ['downloadPdfBtn', $('#downloadPdfOplBtn') ? 'downloadPdfOplBtn' : 'downloadSolutionPdfBtn'];
  const [sheet, key] = ids.map(id => document.getElementById(id));
  const moduleURL = new URL('zisa-bestanden.js?v=1',script.src);
  if (tool === 'rekenmix' && edition !== 'ontdek' && $('#print')) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'zt-print';
    button.textContent = 'Afdrukken';
    const source = $('#print');
    const sync = () => {button.disabled=source.disabled;};
    new MutationObserver(sync).observe(source,{attributeFilter:['disabled']});
    sync();
    button.onclick = () => window.print();
    $('#print').after(button);
  }
  if (tool==='tempotoetsen' && header && $('#preview')) {
    // De editor bouwt zijn knoppen bij elke wijziging opnieuw op.
    const group = document.createElement('div');
    group.className='zt-actions';
    const preview = $('#preview');
    const actions = ['download','afdrukken'];
    for (const action of actions) {
      const button = document.createElement('button');
      button.type='button';
      button.textContent = action==='download' ? 'Downloaden' : 'Afdrukken';
      if (action==='afdrukken') button.className='zt-print';
      button.onclick=()=>preview.querySelector('[data-actie="'+action+'"]')?.click();
      group.append(button);
    }
    const sync = () => {
      const sources = actions.map(action=>preview.querySelector('[data-actie="'+action+'"]'));
      group.hidden=sources.some(el=>!el);
      sources.forEach((source,index)=>{group.children[index].disabled=!source || source.disabled;});
    };
    sync();
    header.append(group);
    new MutationObserver(sync).observe(preview,{childList:true,subtree:true,attributeFilter:['disabled']});
  }
  const locationBar = header || banner || $('.pro-preview .preview-card-header,#generator-screen header,#dashboard .brand,.app-layout .controls-header');
  const nativeActions = {
    schrijfgenerator:'button[onclick="downloadPDF()"]',
    kalender:'#downloadPdfBtn,#downloadAntwoordBtn', spelling:'#download-alles,#download-oplossingen-alles,#download-basis,#download-kern,#download-verdieping,#download-uitbreiding,#hb-download,#hb-download-oplossingen,#wd-paneel-download,#wd-paneel-download-opl',
    geheimeboodschap:'#download-pdf-knop,#download-oplossing-pdf-knop',
    blokkenbouwsels:'.download-btn,#download-opl-btn',geldrekenen:'.download-btn,#download-opl-btn',
    plattegrond:'#downloadPdfPlattegrondKnop,#downloadPdfNamenKnop,#downloadPdfLegendeKnop',
    QR:'#download-png,#download-svg',punttekening:'#downloadPng,#downloadPdf',
    kruiswoordpuzzel:'#downloadPngBtn,#downloadPdfBtn,#vwDownloadPngBtn,#vwDownloadPdfBtn',
    rekenbundel:'#btn-pdf,#btn-sleutel',taalsystematiek:'#pdf,#answerPdf',
    bundel_getallen:'#btnDownloadPdf,#btnDownloadSolutions',kloklezen:'#downloadPdfBtn,#downloadOplossingenBtn'
  };
  if (sheet && locationBar && ['rekenbundel','taalsystematiek','bundel_getallen','kloklezen','rekencirkels','rekendriehoek',
    'rekenpiramide','rekenvierkanten','rekenrooster','woordzoeker','pijlenpuzzel','coderen','sudoku','zoekverschillen'].includes(tool)) {
    import(moduleURL).then(m => {
      if (!m.setup(locationBar,sheet,key,edition,tool))
        m.shortcuts(locationBar,nativeActions[tool]);
    }).catch(console.error);
  } else if (locationBar && (nativeActions[tool] || sheet || $('#downloadPdfBtn'))) {
    import(moduleURL).then(m=>m.shortcuts(locationBar,nativeActions[tool])).catch(console.error);
  }
})();
