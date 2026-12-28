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
  // Naam, datum en titel delen één bron met de bestaande werkbladmakers.
  const titleFields = {
    rekenmix:'#title', rekenbundel:'#bundel-titel', meetkundebundelmaker:'#title',
    taalsystematiek:'#title', woordzoeker:'#werkbladTitel', zoekverschillen:'#worksheetTitle',
    schrijfgenerator:'#worksheetTitleDisplay', punttekening:'#titleInput',
    lettercode:'#worksheetTitleInput', spelling:'#hb-boekje-titel'
  };
  const previews = {
    rekenbundel:'#preview-inhoud > .leeg-state, #preview-inhoud:has(> .preview-blok)',
    kalender:'#bundelOefeningen', kloklezen:'#bundelPreview > .preview-leeg, #bundelPreview:has(> .preview-blok)',
    taalsystematiek:'#preview', meetkundebundelmaker:'#empty',
    leesbooster:'#pages > .empty-state', spelling:'#hb-pages > .hb-leeg, #preview > .preview-leeg, #wd-paneel-preview > .preview-leeg',
    schrijfgenerator:'#worksheetPreviewPages',
    'reken-doolhof-generator':'.zt-play-pages #preview-area', lettercode:'#center-panel',
    kruiswoordpuzzel:'#center-panel, #vwWerkbladContainer', woordzoeker:'#worksheet-preview',
    schaduw:'#werkbladWeergave', punttekening:'.preview-panel', coderen:'#output-container',
    zoekverschillen:'#puzzel-container'
  };
  const nativeHeadings = {
    bundel_getallen:'#sheet .sheetHeader', blokkenbouwsels:'#werkblad', geldrekenen:'#werkblad',
    rekenmix:'#pages .page', taalsystematiek:'#preview .page header', meetkundebundelmaker:'#pages .page-header'
  };
  const ownTitles = new Map();
  function headingKey(el) {
    if (tool === 'spelling') return el.closest('#preview,#wd-paneel-preview,#hb-pages')?.id;
    if (tool === 'kruiswoordpuzzel') return el.id;
    if (tool === 'reken-doolhof-generator') return getComputedStyle(root).getPropertyValue('--zt-titel').trim();
    return tool;
  }
  window.zisaWerkbladtitel = (fallback, key) => ownTitles.get(key || headingKey(root)) || fallback;
  if (tool === 'spelling') {
    window.zisaSpellingKop = (scope,key = 'preview') => {
      const title = ownTitles.get(key);
      if (!title) return;
      for (const el of scope.querySelectorAll('h2[data-bewerk-id^="titel"], .ov01-titel, .weekdictee-titel')) {
        const badge = el.querySelector('.oplossingen-badge');
        el.textContent = title;
        if (badge) el.append(badge);
      }
    };
  }
  function identity() {
    const row = document.createElement('div');
    row.className = 'zt-identity';
    row.innerHTML = '<span>Naam:</span><span>Datum:</span>';
    return row;
  }
  function titleSource(host) {
    if (tool === 'spelling' && !host.closest('#hb-pages')) return null;
    return titleFields[tool] && $(titleFields[tool]);
  }
  function editTitle(button, host) {
    const source = titleSource(host);
    const dialog = document.createElement('dialog');
    dialog.className = 'zt-edit-heading';
    dialog.innerHTML = '<form method="dialog"><label>Titel van het werkblad<input required></label><div><button value="cancel" formnovalidate>Annuleren</button><button value="save" type="submit">Bewaren</button></div></form>';
    const input = dialog.querySelector('input');
    input.maxLength = source?.maxLength > 0 ? source.maxLength : 60;
    input.value = source?.value ?? (button.classList.contains('zt-change-title')
      ? window.zisaWerkbladtitel(getComputedStyle(root).getPropertyValue('--zt-titel').trim().slice(1,-1))
      : button.textContent);
    dialog.querySelector('[value=cancel]').type = 'button';
    dialog.querySelector('[value=cancel]').onclick = () => dialog.close();
    dialog.onclose = () => {
      const value = input.value.trim();
      dialog.remove();
      if (dialog.returnValue !== 'save' || !value) return;
      if (tool === 'schrijfgenerator') {
        $('#worksheetTitleInput').value = value;
        window.saveWorksheetTitleEdit();
      } else if (source) {
        if ('value' in source) source.value = value;
        else source.textContent = value;
        for (const type of ['input','change']) source.dispatchEvent(new Event(type,{bubbles:true}));
      } else {
        if (!button.closest('#print-output')) ownTitles.set(headingKey(host),value);
        if (tool === 'spelling') {
          const scope = host.closest('#preview,#wd-paneel-preview');
          if (scope) window.zisaSpellingKop(scope,headingKey(host));
        }
        if (tool === 'kruiswoordpuzzel' && host.id === 'vwWerkbladContainer' && host.querySelector('h2')) host.querySelector('h2').textContent = value;
        if (tool === 'reken-doolhof-generator') {
          if (button.closest('#print-output')) button.textContent = value;
          else for (const title of document.querySelectorAll('#preview-area .ws-naam-datum + div > span')) title.textContent = value;
        }
        if (tool === 'kloklezen') $('#previewWeergave')?.dispatchEvent(new Event('change'));
        window.dispatchEvent(new Event('zisa-titel'));
      }
      updateHeadings();
    };
    document.body.append(dialog);
    dialog.showModal();
    input.select();
  }
  // Houd de bewerkknop buiten het blad. Ook exports die de schermopmaak
  // kopiëren of de titel als tekst uitlezen, krijgen zo alleen de titel.
  const pencil = '<svg aria-hidden="true" width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><path d="M4 16 17 3a2 2 0 0 1 3 0l1 1a2 2 0 0 1 0 3L8 20l-5 1zM14 6l4 4M4 16l4 4"/></svg>Titel aanpassen';
  function labelPencil(button) {
    button.classList.add('zt-pencil','no-print');
    button.dataset.html2canvasIgnore = 'true';
    button.innerHTML = pencil;
  }
  function titleHint(schedule) {
    const writer = $('#worksheetTitleView .worksheet-title-edit-btn');
    if (writer) {
      labelPencil(writer);
      return () => {};
    }
    const hint = document.createElement('button');
    hint.type = 'button';
    hint.hidden = true;
    labelPencil(hint);
    const extra = {
      lettercode:'.lettercode-sheet-header h2', woordzoeker:'#previewTitel',
      spelling:'#hb-pages .hb-boekje-titel'
    };
    const selector = '.zt-sheet-top > button:not(.zt-pencil),[data-zt-editable]' + (extra[tool] ? ',' + extra[tool] : '');
    const watcher = new ResizeObserver(schedule);
    let anchor;
    function follow(title) {
      if (anchor === title) return;
      watcher.disconnect();
      anchor = title;
      if (title) watcher.observe(title);
    }
    function dock(slot) {
      hint.hidden = !slot;
      if (!slot) return;
      if (hint.classList.contains('zt-pencil-side')) hint.classList.remove('zt-pencil-side');
      if (hint.parentElement !== slot) slot.prepend(hint);
    }
    function position() {
      if (!anchor?.isConnected) return;
      const rect = anchor.getBoundingClientRect();
      const bounds = anchor.closest('.zt-reading-head,.ws-header')?.getBoundingClientRect() || rect;
      const range = document.createRange();
      range.selectNodeContents(anchor);
      const text = range.getBoundingClientRect();
      const x = Math.round(bounds.right - 124);
      const y = Math.round((text.top + text.bottom) / 2 - 14);
      if (text.right + 8 > x || !text.width) {
        dock(anchor.closest('.zt-sheet-top,#sheet > .sheetHeader:only-child') || $('.zt-head:not(.zt-duplicate)') || $('.zt-banner'));
        return;
      }
      if (hint.parentElement !== document.body) document.body.append(hint);
      if (!hint.classList.contains('zt-pencil-side')) hint.classList.add('zt-pencil-side');
      // Volg de scrollende pagina zonder over een werkbalk of dialoog te zweven.
      const under = document.elementFromPoint(x + 62, y + 14);
      const area = anchor.closest('.zt-reading-head,.ws-header') || anchor;
      hint.hidden = !area.contains(under) || x < 0 || x + 124 > innerWidth;
      hint.style.left = x + 'px';
      hint.style.top = y + 'px';
    }
    function reposition() {
      hint.style.pointerEvents = 'none';
      position();
      hint.style.pointerEvents = '';
    }
    document.addEventListener('scroll', () => {
      if (hint.classList.contains('zt-pencil-side')) reposition();
    },true);
    window.addEventListener('resize',schedule);
    document.fonts.ready.then(schedule);
    return () => {
      const title = Array.from(document.querySelectorAll(selector)).find(el => el.getClientRects().length);
      // Bij een gestapelde indeling kan het blad achter de keuzes staan.
      if (tool === 'meetkundebundelmaker' && innerWidth <= 1100 && title) {
        follow(null);
        dock($('#previewTitle')?.parentElement);
        hint.onclick = () => title.click();
        return;
      }
      if (tool === 'coderen' && !title && $('#output-container .zt-sheet-top')) {
        follow(null);
        dock($('.canvas-heading'));
        hint.onclick = () => $('#output-container .zt-sheet-top > button:not(.zt-pencil)')?.click();
        return;
      }
      follow(title);
      if (!title) {
        const slot = tool === 'punttekening' && $('#downloadPdf:not(:disabled)') ? $('.preview-panel .panel-heading') :
          tool === 'zoekverschillen' && $('#downloadPdfBtn:not(:disabled)') ? $('label[for="worksheetTitle"]') : null;
        dock(slot);
        if (slot) hint.onclick = () => editTitle(hint,slot);
        return;
      }
      if (extra[tool] && title.matches(extra[tool]) && !title.dataset.ztPencil) {
        title.dataset.ztPencil = 'true';
        title.addEventListener('click', () => { if (!title.isContentEditable) editTitle(title,title); });
      }
      hint.onclick = () => {
        if (title.isContentEditable) {
          title.focus();
          const selection = window.getSelection();
          selection.selectAllChildren(title);
        } else title.click();
      };
      reposition();
    };
  }
  function updateHeadings() {
    const editable = {
      leesbooster:'.zt-reading-title',
      spelling:'#preview .ov01-titel, #preview h2[data-bewerk-id^="titel"], #wd-paneel-preview .weekdictee-titel',
      kruiswoordpuzzel:'#vwWerkbladContainer > h2',
      'reken-doolhof-generator':'.ws-naam-datum + div > span'
    };
    if (editable[tool]) {
      for (const title of document.querySelectorAll(editable[tool])) {
        if (title.dataset.ztEditable) continue;
        title.dataset.ztEditable = 'true';
        title.title = 'Klik om de titel aan te passen';
        title.tabIndex = 0;
        title.onclick = () => {
          if (!title.isContentEditable) editTitle(title,title.closest('#vwWerkbladContainer') || title);
        };
        title.onkeydown = e => { if (e.key === 'Enter') title.click(); };
      }
    }
    if (nativeHeadings[tool]) for (const host of document.querySelectorAll(nativeHeadings[tool])) {
      if (tool === 'bundel_getallen' && !host.querySelector('.zt-identity')) {
        const row = identity();
        row.dataset.html2canvasIgnore = 'true'; // De pdf tekent de invullijnen zelf.
        host.prepend(row);
      }
      const title = host.querySelector(':scope > h2, :scope > h1');
      if (!title || title.dataset.ztEditable) continue;
      title.dataset.ztEditable = 'true';
      title.title = 'Klik om de titel aan te passen';
      if (title.isContentEditable || !titleFields[tool]) continue;
      title.tabIndex = 0;
      title.onclick = () => editTitle(title,host);
      title.onkeydown = e => { if (e.key === 'Enter') title.click(); };
    }
    if (!previews[tool]) return;
    if (tool === 'kloklezen' || tool === 'schaduw') {
      const slot = tool === 'kloklezen' ? $('#previewWeergave') : $('#library-solution');
      const host = tool === 'kloklezen' ? $('#bundelPreview') : $('#werkbladWeergave');
      if (slot && host) {
        let control = $('.zt-change-title');
        if (!control) {
          control = document.createElement('button');
          control.type = 'button';
          control.className = 'zt-change-title no-print';
          labelPencil(control);
          control.onclick = () => editTitle(control,host);
          slot.after(control);
        }
        control.hidden = !host.querySelector('.bundel-pdf-paginas,canvas,.kolom');
      }
    }
    for (const host of document.querySelectorAll(previews[tool])) {
      const css = getComputedStyle(host);
      const empty = css.getPropertyValue('--zt-leeg').trim();
      const filled = (host.matches('#bundelOefeningen,#bundelPreview,#preview-inhoud') && host.querySelector(':scope > .preview-blok')) ||
        (tool === 'coderen' && $('#instructions-output:not(:empty)')) ||
        (tool === 'kruiswoordpuzzel' && host.id === 'center-panel' && host.querySelector('#clues-container li'));
      let top = host.querySelector(':scope > .zt-sheet-top');
      if ((!empty && !filled) || css.getPropertyValue('--zt-kop').trim() === 'none') {
        top?.remove();
        continue;
      }
      if (!top) {
        top = document.createElement('div');
        top.className = 'zt-sheet-top';
        const button = document.createElement('button');
        button.type = 'button';
        button.title = 'Klik om de titel aan te passen';
        button.onclick = () => editTitle(button,host);
        top.append(identity(),button);
        host.prepend(top);
      }
      const button = top.lastElementChild;
      const field = titleSource(host);
      let value = (field?.value ?? field?.textContent ?? '').trim();
      if (tool === 'lettercode' && value) value = 'Lettercode — ' + value;
      const label = value || window.zisaWerkbladtitel(css.getPropertyValue('--zt-titel').trim().slice(1,-1),headingKey(host));
      if (button.textContent !== label) button.textContent = label;
    }
  }
  if (previews[tool] || nativeHeadings[tool]) {
    let queued = false;
    let showHint;
    function schedule() {
      if (queued) return;
      queued = true;
      requestAnimationFrame(() => { queued = false; updateHeadings(); showHint(); });
    }
    function start() {
      showHint = titleHint(schedule);
      new MutationObserver(schedule).observe(document.body,{subtree:true, childList:true,
        attributes:true,attributeFilter:['class','disabled']});
      document.addEventListener('input',schedule);
      window.addEventListener('load',schedule);
      window.addEventListener('beforeprint', () => { root.dataset.ztPrinting = 'true'; });
      window.addEventListener('afterprint', () => { delete root.dataset.ztPrinting; schedule(); });
      schedule();
    }
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',start,{once:true});
    else start();
  }

  const visual = ['wereldbol','zon-en-planeten','weerbord','kompas','drakeneiland','galgje','loopspel',
    'tekenwereld','Zisa-Muziekatelier','timer','bordklok','digitale-missies','zisa-lezen-m3-compleet',
    'pentomino_studio_volledige_tool','lees','bingo','vieropeenrij','rad','wiskanjers-2','zisa-spelen','zisa-lezen',
    'keuze-hulpschema','min100','plus100','min_versie2','min_versie3','plus_versie2','plus_versie3','Tot_1000','handelend-tot20'].includes(tool);
  let header = $('body > header:not(.pro-header), #pro-inhoud > header.topbar, .app-shell > .app-header, .app > .hero, body > .topbar, body > .hero, .geld-nav, .shell > header, .studio-nav, #radTopbar, .topbar-inner, .app-header');
  let banner = $('body > .pro-header, body > .pro-banner, .pro-shell > .pro-header');
  const backSelector = '.leesbooster-back,header>button[onclick*="window.location.href"],body>a[href="index.html"],a[href="/index.html#digitaal"],.keuzemenu-btn-pro,#start-screen .btn-terug,#sidebar .terug,#menuLink,.geld-nav a:first-child,.menu-knop,.menu-btn,.back-btn,.keuzemenu-knop,.keuzemenu-btn,.terug-link,.edition-back,.back-button,#menuBtn,#naarTools,#qrMenuLink,#radMenuLink,.overview-link,.back-home,.back-link,.home-button,.topbar .terug,nav[aria-label="Wereldoriëntatie"] a:first-child';
  function navigation() {
    const ownBack = [...document.querySelectorAll(backSelector)].find(b => !banner?.contains(b) && b.getClientRects().length);
    if (banner && ownBack && (banner.querySelector('a')?.href === ownBack.href ||
        (['Leeskaartjes','kruiswoordpuzzel'].includes(tool) && ownBack.getAttribute('onclick')?.includes(banner.querySelector('a')?.getAttribute('href'))) ||
        ['rekendriehoek','rekenvierkanten','rekenpiramide','rekenweg','tempotoetsen','blokkenbouwsels'].includes(tool))
        && !banner.querySelector('button,input,select,[role=status]') && banner.querySelectorAll('a').length===1) {
      banner.classList.add('zt-duplicate');
      banner=null;
    }
    const back = ownBack || banner?.querySelector('a') || $(backSelector) ||
      $('a[href$="/app.html"],a[href$="../index.html"],#menuLink,.topbar .back');
    if (back && !back.matches('#kies-avi-knop,#kies-getal-knop,#kies-tafel-knop')) {
      back.classList.add('zt-back');
      if (!back.children.length && /pro-menu|keuzemenu|terug naar (het )?(menu|overzicht|de tools)|rekenoefeningen/i.test(back.textContent))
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
  // Geef alleen de links naar de categorietegels dezelfde naam.
  function overviewLinks(){
    for(const a of document.querySelectorAll('a[href]')){
      if(a.origin!==location.origin || !/^\/(?:index\.html|(?:ontdek|pro)\/app\.html)$/.test(a.pathname))continue;
      if(!/^(?:[←⬅⟵↩★\s️]*)(?:terug|alle (?:pro-|ontdek-)?tools|keuzemenu|pro-menu)/i.test(a.textContent.trim()))continue;
      if(a.querySelector('img,svg,button') || a.textContent.length>64)continue;
      a.classList.add('zt-back');
      if(!a.children.length)a.textContent='← Terug naar overzicht';
    }
    for(const a of document.querySelectorAll('a[href$="getalkeuze.html"]')){
      if(a.matches('.menu-knop,.zt-back'))a.textContent='← Terug naar leerjaarkeuze';
    }
  }
  overviewLinks();
  window.addEventListener('load',overviewLinks,{once:true});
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
    const trialNavigation = () => {
      const bar = $('.ontdek-trial-bar');
      if (!bar) return;
      for(const previous of document.querySelectorAll('.zt-back'))if(!bar.contains(previous) && (previous.pathname==='/ontdek/app.html' || previous.getAttribute('onclick')?.includes('app.html')))previous.classList.add('zt-duplicate');
      const link=bar.querySelector('a');
      if(link){
        link.classList.add('zt-back');
        link.textContent='← Terug naar overzicht';
      }
      const badge = bar.querySelector('strong');
      if (badge) {
        badge.classList.add('zt-edition');
        badge.dataset.edition = 'ontdek';
        badge.textContent = 'ONTDEK';
        document.querySelectorAll('.zt-edition').forEach(el => { if(el!==badge)el.classList.add('zt-duplicate'); });
      }
    };
    document.addEventListener('DOMContentLoaded',()=>setTimeout(trialNavigation,0),{once:true});
  }
  if (tool === 'rekenmix') {
    const link = $('#naarTools');
    if (link) {
      const text = [...link.childNodes].find(n=>n.nodeType===3 && n.textContent.trim());
      if(text) text.textContent='Terug naar overzicht';
    }
  }
  const moduleURL = new URL('zisa-bestanden.js?v=8',script.src);
  if (!visual || ['tekenwereld','weerbord','pentomino_studio_volledige_tool','zisa-lezen','zisa-spelen','keuze-hulpschema'].includes(tool)) {
    import(moduleURL).then(m=>m.special(tool,edition,header)).catch(console.error);
    // Bereken de ruimte onder de knoppen ook bij een omgeslagen kopregel.
    document.addEventListener('click',event=>{
      const target=event.target.closest('button');
      if(!target || !target.closest('.zt-actions,.zt-head,.zt-banner,.header-actions,#bundel-bar,header,.topbar'))return;
      const bottom=Math.ceil(target.getBoundingClientRect().bottom)+10;
      root.style.setProperty('--zt-menu-y',Math.max(12,Math.min(bottom,innerHeight*.35))+'px');
    },true);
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
  // Houd de bestaande knoppen en hun toegangscontrole intact.
  if(header){
    for(const pill of header.querySelectorAll('.pro-pill,.pro-badge,.badge,h1 small'))if(!pill.matches('.zt-edition') && /^[★⭐ ]*(pro|gratis|ontdek)$/i.test(pill.textContent.trim()) && $('.zt-edition'))pill.classList.add('zt-duplicate');
    for(const badge of header.querySelectorAll('.badge'))if(/^b[eè]ta$/i.test(badge.textContent.trim()))badge.classList.add('zt-duplicate');
  }
  if(tool==='schrijfgenerator'){
    const board=$('#tabBtnBoard');
    for(const button of document.querySelectorAll('button.btn-ghost[onclick]')){
      if(board && button.getAttribute('onclick')===board.getAttribute('onclick'))button.classList.add('zt-duplicate');
    }
  }
  const dashboard = $('#dashboard:has(#addSectieBtn)');
  if (dashboard && ['geldrekenen','blokkenbouwsels'].includes(tool)) {
    const top = document.createElement('header');
    top.className='zt-head zt-maker no-print';
    document.body.classList.add('zt-dashboard');
    const nav = dashboard.querySelector('.geld-nav');
    const back = nav?.querySelector('a') || dashboard.querySelector('.keuzemenu-btn,.keuzemenu-btn-pro');
    const title = document.createElement('h1');
    title.textContent = nav ? 'Geldbundel' : 'Blokkenbouwsels';
    const badge = $('.zt-edition') || document.createElement('span');
    badge.className='zt-edition';
    badge.dataset.edition=edition;
    badge.textContent=edition.toUpperCase();
    if (back) {
      back.className='zt-back';
      back.textContent='← Terug naar overzicht';
      top.append(back);
    }
    top.append(badge,title);
    if(nav)top.append(nav);
    const help=dashboard.querySelector('.help-btn');
    if(help){help.textContent='Hoe werkt dit?';top.append(help);}
    const actions=document.createElement('div');
    actions.className='zt-actions';
    top.append(actions);
    document.body.insertBefore(top,dashboard);
    const pdf=$('.download-btn'), print=$('.print-btn');
    function placeExports(){
      if(pdf){pdf.textContent='Downloaden';actions.append(pdf);}
      if(print){print.textContent='Afdrukken';print.classList.add('zt-print');actions.append(print);}
      const answers=$('#download-opl-btn');
      if(answers)actions.append(answers);
    }
    placeExports();
    // Ontdek voegt bij het starten de limieten en vergrendeling toe.
    if(edition==='ontdek'){
      document.addEventListener('DOMContentLoaded',()=>setTimeout(placeExports,0),{once:true});
      window.addEventListener('load',placeExports,{once:true});
    }
    const group=dashboard.querySelector('.action-group');
    if(group) group.closest('.dash-card')?.classList.add('zt-secondary');
  }

  if(tool==='reken-doolhof-generator'){
    const top=document.createElement('header');
    top.className='zt-head zt-maker no-print';
    const title=$('body>h1');
    const back=$('.zt-back'), badge=$('.zt-edition');
    for(const node of [back,badge,title])if(node)top.append(node);
    const bar=$('#bundel-bar');
    if(bar)top.append(bar);
    document.body.prepend(top);
    banner?.classList.add('zt-duplicate');
    document.body.classList.add('zt-games');
    header=top;
    const tabs=$('body>.tabs'), preview=$('#preview-area'), output=$('#print-output');
    if(tabs && preview && output){
      const workspace=document.createElement('div'), options=document.createElement('aside'), pages=document.createElement('section');
      workspace.className='zt-play-layout';
      options.className='zt-play-options no-print';
      pages.className='zt-play-pages';
      tabs.after(workspace);
      workspace.append(options,pages);
      for(const panel of document.querySelectorAll('body>.panel')){
        const add=panel.querySelector('[id^="btn-voeg-"]');
        const make=panel.querySelector('.btn-gen');
        const alternate=panel.querySelector('.btn-sec');
        if(make && alternate && make.getAttribute('onclick')===alternate.getAttribute('onclick')){
          alternate.classList.add('zt-duplicate');
          make.textContent='Nieuw voorbeeld maken';
        }
        const fields=document.createElement('div');
        fields.className='zt-play-fields';
        fields.append(...panel.childNodes);
        panel.append(fields);
        if(add)panel.append(add);
        options.append(panel);
      }
      pages.append(preview,output);
      const size=()=>workspace.style.setProperty("--zt-panel-top",Math.ceil(workspace.getBoundingClientRect().top+scrollY+16)+"px");
      new ResizeObserver(size).observe(top);
      window.addEventListener("resize",size);
      size();
    }
  }
  if(tool==='bouwplaat'){
    header=$('#generator-screen header');
    if(header){
      header.classList.add('zt-head','zt-maker');
      const original=$('.zt-back');
      if(original && !header.contains(original) && !original.closest('.zt-banner')){
        const link=original.cloneNode(true);
        link.removeAttribute('id');
        header.prepend(link);
        const badge=$('.zt-edition');
        if(badge)link.after(badge.cloneNode(true));
      }
    }
  }
  if(tool==='taalsystematiek' && edition==='ontdek' && $('#pdf') && $('#print')){
    // In de proefversie verwijzen beide controles naar dezelfde leerling-PDF.
    $('#print').classList.add('zt-duplicate');
  }
  if(tool==='leesbundels' && header){
    const link=$('.leesbooster-back');
    if(link){
      const overview=document.createElement('a');
      overview.href=edition==='gratis'?'/index.html':'/'+edition+'/app.html';
      overview.className='zt-back';
      overview.textContent='← Terug naar overzicht';
      header.prepend(overview,link);
    }

  }
  if(tool==='leesbooster'){
    $('#homeButton')?.classList.add('zt-mode-back');
    const add=$('.sidebar-scroll #voegToe');
    if(add && add.closest('.sidebar-scroll').parentElement.matches('.sidebar'))
      add.closest('.sidebar-scroll').after(add);
  }
  if(tool==='harten' && $('#download-pdf-btn') && $('#preview-modal .modal-header')){
    $('#preview-modal .modal-header').insertBefore($('#download-pdf-btn'),$('#close-preview-btn'));
  }
  if(tool==='hexagon' && !header && !banner && $('#main-content')){
    header=document.createElement('header');
    header.className='zt-head zt-maker no-print';
    const link=$('.zt-back') || document.createElement('a');
    if(!link.getAttribute('href'))link.href='app.html#puzzels';
    link.className='zt-back';
    link.textContent='← Terug naar overzicht';
    const badge=$('.zt-edition')||document.createElement('span');
    badge.className='zt-edition';badge.dataset.edition=edition;badge.textContent=edition.toUpperCase();
    const title=document.createElement('h1');title.textContent='Hexagonaal raster';
    header.append(link,badge,title);
    document.body.prepend(header);
  }
  if(tool!=='bouwplaat' && !dashboard && banner && (!header || !header.getClientRects().length) && banner.getClientRects().length){
    header=banner;
    header.classList.add('zt-head');
  }
  if(tool==='rekencirkels' && $('.pro-shell > .pro-header')){
    banner=$('.pro-shell > .pro-header');
    const link=$('.pro-brand .zt-back'), badge=$('.zt-edition');
    if(link && badge){
      link.className='zt-back';
      banner.classList.remove('zt-duplicate');
      banner.classList.add('zt-head','zt-maker');
      const title=document.createElement('h1');title.textContent='Rekencirkels';
      banner.replaceChildren(link,badge,title);
      header=banner;
    }
  }
  // Behoud de context van een tabblad: een verborgen opdracht krijgt geen uitvoerknop.
  function relay(button){
    // Houd de bron in de DOM voor de oorspronkelijke handlers en zichtbaarheid per modus.
    button.classList.add('zt-relay');
    button.setAttribute('aria-hidden','true');
    button.tabIndex=-1;
  }
  function followButton(source,button){
    const sync=()=>{
      button.hidden=!source.getClientRects().length || getComputedStyle(source).visibility==='hidden';
      button.disabled=source.disabled;
    };
    button.onclick=()=>source.click();
    const observer=new MutationObserver(sync);
    for(let node=source;node;node=node.parentElement)
      observer.observe(node,{attributeFilter:['disabled','hidden','style','class']});
    new ResizeObserver(sync).observe(source);
    observer.observe(document.head,{childList:true});
    window.addEventListener('load',sync,{once:true});
    sync();
  }
  const printSource=({kruiswoordpuzzel:$('#vwPrintBtn'),geheimeboodschap:$('#print-knop')})[tool];
  // De woordenkeuze hangt af van het doel en blijft in de betreffende stap.
  if(tool==='spelling'){
    for(const source of document.querySelectorAll('#open-woordenkiezer,#wd-paneel-open-kiezer')){
      source.textContent='Woordenbibliotheek';
      source.title='Bekijk de woorden voor je gekozen doel en pas je selectie aan';
    }
  }
  function choiceHint(el, text, insertBefore=false){
    if(!el)return;
    const hint=document.createElement('p');
    hint.className='zt-choice-hint no-print';
    const [first,rest]=text.split('Bibliotheek');
    hint.append(first);
    if(rest!==undefined){
      const name=document.createElement('strong');
      name.textContent='Bibliotheek';
      hint.append(name,rest);
    }
    if(insertBefore)el.before(hint);
    else el.replaceWith(hint);
  }
  if(tool==='sudoku')choiceHint($('#themeSelect'),'Kies een thema met prenten uit de bibliotheek of upload je eigen afbeeldingen.',true);
  if(tool==='doolhof')choiceHint($('#vorm-kiezer'),'Kies een vorm of gebruik je eigen afbeelding.',true);
  const library=$('#catalogBtn,#openCatalogBtn');
  const inlineLibrary=$('#pixelCatalogus,#puntCatalogus');
  if(tool==='schaduw' && header && $('#library-tab')){
    const tabs=$('#library-tab').closest('[role=tablist]') || $('#library-tab').parentElement;
    if(tabs && tabs.children.length===2){
      tabs.classList.add('zt-library-tabs');
      header.append(tabs);
    }
  }
  if(header && (library || inlineLibrary)){
    const open=document.createElement('button');
    open.type='button';open.className='zt-library';open.textContent='Bibliotheek';
    header.append(open);
    if(tool==='reken_en_kleur'){
      choiceHint($('.drawing-start-help'),'Teken zelf in het raster of kies een kant-en-klare tekening uit de Bibliotheek bovenaan.');
    }
    if(tool==='coderen')choiceHint($('#left-panel .section-title p'),'Teken zelf of kies een voorbeeld uit de Bibliotheek bovenaan.');
    if(tool==='hexagon')choiceHint($('#gridControlsGroup .group-help'),'Teken zelf op de zeshoeken of kies een voorbeeld uit de Bibliotheek bovenaan.');
    if(tool==='pixelart')choiceHint(inlineLibrary,'Maak zelf een patroon of kies een voorbeeld uit de Bibliotheek bovenaan.',true);
    if(tool==='punttekening'){
      choiceHint($('#imageInput'),'Upload je eigen afbeelding of kies een kleurplaat uit de Bibliotheek bovenaan.',true);
      const status=$('#status');
      if(status && /catalogus/i.test(status.textContent))status.textContent='Gebruik bij voorkeur een duidelijke kleurplaat.';
    }
    if(tool==='zoekverschillen'){
      choiceHint($('#uploadImageBtn')?.parentElement.querySelector('.group-help'),'Upload je eigen afbeelding of kies een kleurplaat uit de Bibliotheek bovenaan.');
      const info=$('.catalog-choice p');
      if(info)info.textContent='Kies in de Bibliotheek een kleurplaat met een groen label. De tool maakt 5 tot 10 verschillen en een oplossing.';
    }

    const title=$('#catalogModal #modal-title,#modal-header #modal-title,#catalogTitle');
    if(title){
      const updateTitle=()=>{
        if(title.textContent.trim()==='Catalogus')title.textContent='Bibliotheek';
        if(title.textContent.trim()==='Kleurplaten kiezen')title.textContent='Bibliotheek met kleurplaten';
      };
      updateTitle();
      new MutationObserver(updateTitle).observe(title,{childList:true});
    }
    if(inlineLibrary)open.addEventListener('click',()=>{
      const heading=inlineLibrary.querySelector('.catalog-head strong,.catalogus-kop strong');
      if(heading)heading.textContent='Bibliotheek';
    });
    if(library){
      followButton(library,open);
      relay(library);
    }
    else {
      const dialog=document.createElement('dialog');
      dialog.className='zt-catalog no-print';
      dialog.setAttribute('aria-label','Bibliotheek');
      const close=document.createElement('button');
      close.type='button';close.className='zt-library';close.textContent='Sluiten';
      close.onclick=()=>dialog.close();
      dialog.append(close);
      inlineLibrary.before(dialog);
      dialog.append(inlineLibrary);
      open.onclick=()=>dialog.showModal();
      inlineLibrary.addEventListener('click',e=>{
        if(e.target.closest('.catalog-card:not(.locked),.catalogus-kaart:not(.locked)'))dialog.close();
      });
    }
  }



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
    const candidates = () => [...sidebar.querySelectorAll('.sidebar-content :is(.btn-toevoegen,.voeg-toe-knop,#tijdToevoegen,#duurToevoegen)')]
      .filter(b => b.getClientRects().length && getComputedStyle(b).visibility !== 'hidden');
    function refresh() {
      const buttons = candidates();
      const text = buttons.length === 1 ? buttons[0].textContent.trim() : '＋ Toevoegen aan bundel…';
      for(const button of buttons)if(!button.classList.contains('zt-relay'))relay(button);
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
    watch.observe(document.head,{childList:true});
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
  if (dashboard || ['leesbundels','rekenweg','harten','meetkundebundelmaker','reken-doolhof-generator'].includes(tool)) return;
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
    import(moduleURL).then(m=>m.shortcuts(locationBar,nativeActions[tool],{print:printSource,lock:edition==='ontdek' && !!printSource})).catch(console.error);
  }
})();
