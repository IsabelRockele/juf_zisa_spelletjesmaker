(() => {
  function install() {
    const find = selector => document.querySelector(selector);
    const main = find('.main');
    const bar = find('.overview-toolbar');
    const sidebar = find('.sidebar');
    const free = !!find('#toolSearch');
    const demo = !!find('script[src*="ontdek-menu.js"]');
    const search = find('.tool-search');
    const start = find('.cat-overview');
    const updates = find('#updatesKnop');
    const make = (name, cls, label) => {
      const node = document.createElement(name);
      node.className = cls;
      if (label) node.textContent = label;
      return node;
    };
    // Gebruik dezelfde houten letters als op de plank. Laat de leesbare
    // tekst staan als een van de afbeeldingen niet kan laden.
    const brand = find('.sidebar-logo .brand-main, .logo-wrap .brand-main');
    if (brand) {
      const letters = Array.from('ZisaTools',(letter,index)=>{
        const image = new Image();
        image.alt='';
        image.src='https://zisa-startprenten.pages.dev/'+(index+1)+'-'+letter+'-voor.webp';
        return image;
      });
      Promise.all(letters.map(image=>image.decode())).then(()=>{
        const word = make('span','merk-letters');
        word.setAttribute('aria-hidden','true');
        word.append(...letters);
        brand.replaceChildren(make('span','merk-tekst',brand.textContent),word);
      }).catch(()=>{});
    }

    if (!bar || !main || !sidebar) return;
    const shortcuts = make('div','boven-keuze');
    const actions = make('div','boven-acties');
    bar.setAttribute('role','navigation');
    bar.setAttribute('aria-label','Hoofdmenu');
    bar.append(shortcuts, actions);
    if (updates) actions.append(updates);
    const action = (label, fn) => {
      const button = make('button','boven-knop',label);
      button.type = 'button';
      button.addEventListener('click',fn);
      shortcuts.append(button);
      return button;
    };
    // Verplaats de bestaande panelen tijdelijk. Zo blijven ook de aanmeldcontrole,
    // pop-upvensters, tellers en sterknoppen aan dezelfde elementen gekoppeld.
    const directory = make('div','verkenner');
    const slots = new Map();
    function showDirectory() {
      const columns = Array.from({length:4},()=>make('div','verken-kolom'));
      const layout = {reken:0,taal:1,tijd:1,puzzels:2,creatief:2,spel:3,wereld:3,klas:3,klasmanagement:3,digitaal:3};
      for (const nav of sidebar.querySelectorAll('.nav-btn[data-target]')) {
        const key = nav.dataset.target;
        const panel = document.getElementById('panel-'+key);
        if (!panel) continue;
        const slot = document.createComment(key);
        panel.before(slot);
        slots.set(panel,slot);
        const title = panel.querySelector('h2').textContent.trim().replace('Reken-oefeningen','Rekenoefeningen');
        const count = panel.querySelectorAll('a.img-link').length;
        const head = make('button','verken-kop cat-'+key);
        head.type='button';
        const label = make('span','verken-naam',title);
        label.append(make('small','',count+(count===1?' tool':' tools')));
        head.append(nav.querySelector('.nav-icon').cloneNode(true),label,make('span','verken-pijl','›'));
        head.addEventListener('click',()=>{
          nav.click();
          const back = find('#categoryBack');
          (back?.offsetWidth ? back : nav).focus({preventScroll:true});
        });
        panel.prepend(head);
        columns[layout[key] ?? 3].append(panel);
      }
      directory.replaceChildren(...columns);
      main.append(directory);
      main.classList.add('toon-alle');
      top();
    }
    function hideDirectory() {
      for (const [panel,slot] of slots) {
        panel.querySelector('.verken-kop').remove();
        slot.replaceWith(panel);
      }
      slots.clear();
      directory.remove();
    }
    const favorites = find('#favoritesGrid');
    if (favorites && !demo) {
      function styleFavorites() {
        for (const button of favorites.querySelectorAll('.favorite-shortcut')) {
          const link = find('a.img-link[data-tool-id="'+CSS.escape(button.dataset.openTool)+'"]');
          if (!link) continue;
          button.style.setProperty('--tint',getComputedStyle(link).getPropertyValue('--tint'));
          const description = link.querySelector('.tool-description,.wo-description');
          if (description) button.append(make('small','',description.textContent));
        }
      }
      new MutationObserver(styleFavorites).observe(favorites,{childList:true});
      styleFavorites();
    }

    const clear = () => {
      keuzes.hidden = true;
      hideDirectory();
      main.classList.remove('toon-alle','toon-favorieten');
      shortcuts.querySelectorAll('[aria-pressed]').forEach(b=>b.setAttribute('aria-pressed','false'));
    };
    const top = () => { main.scrollTop=0; window.scrollTo(0,0); };
    const home = () => {
      clear();
      if (start) start.click();
      else {
        search.value = '';
        search.dispatchEvent(new Event('input'));
        top();
      }
    };
    if (start) {
      start.textContent='Overzicht';
      shortcuts.append(start);
    } else action('Start',()=>{
      home();
      sidebar.querySelectorAll('.nav-btn.active').forEach(b=>b.classList.remove('active'));
      main.querySelectorAll('.section-panel.active').forEach(p=>p.classList.remove('active'));
      localStorage.removeItem('zisa-collegas-laatste-categorie');
      if (location.hash && document.getElementById('panel-'+location.hash.slice(1))) {
        history.replaceState(history.state,'',location.pathname+location.search);
      }
    });
    const all = action('Alle tools', () => {
      home();
      showDirectory();
      all.setAttribute('aria-pressed','true');
    });
    all.classList.add('alle-knop');
    if (!free && !demo) {
      const fav = action('Favorieten', () => {
        home();
        main.classList.add('toon-favorieten');
        fav.setAttribute('aria-pressed','true');
      });
    }
    function menu(label, cls) {
      const item = make('details','boven-menu '+cls);
      const box = make('div','boven-lijst');
      item.append(make('summary','',label),box);
      actions.append(item);
      return box;
    }
    const help = menu('Hulp','boven-hulp');
    const account = menu('Account','boven-account');
    // Gebruik de aanwezige knoppen, zodat rechten en acties behouden blijven.
    for(const [selector,label,d] of [
     ['.boven-keuze button:first-child',null,'M3 10 12 3l9 7v11h-7v-7h-4v7H3z'],
     ['.alle-knop',null,'M8 5h13M8 12h13M8 19h13M3 5h.2M3 12h.2M3 19h.2'],
     ['.boven-keuze button:nth-child(3)',null,'M12 2l3 6.5 7 1-5 5 1 7-6-3.5L6 21.5l1-7-5-5 7-1z'],
     ['#updatesKnop','Updates','M6 9a6 6 0 0 1 12 0c0 6 3 6 3 8H3c0-2 3-2 3-8M10 20q2 3 4 0M12 2v1'],
     ['.boven-hulp summary',null,'M22 12a10 10 0 1 1-20 0 10 10 0 1 1 20 0M9 9a3 3 0 1 1 4 3q-1 .4-1 2M12 17v.1'],
     ['.boven-account summary',null,'M16 7a4 4 0 1 1-8 0 4 4 0 1 1 8 0M4 21v-2a5 5 0 0 1 5-5h6a5 5 0 0 1 5 5v2z']
    ]){
     const el=bar.querySelector(selector);
     if(!el)continue;
     if(label)el.textContent=label;
     el.insertAdjacentHTML('afterbegin','<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="'+d+'"/></svg>');
    }
    const menus = Array.from(actions.querySelectorAll('details'));
    function close(except) {
      for (const menu of menus) if (except!==menu) menu.open=false;
    }
    document.addEventListener('click', e => {
      const summary = e.target.closest('.boven-menu summary');
      close(summary?.parentElement);
    });
    document.addEventListener('keydown', e => {
      if(e.key==='Escape') {
        const open = menus.find(m=>m.open);
        if(open) { close(); open.firstElementChild.focus(); }
      }
    });
    document.addEventListener('focusin', e => close(e.target.closest('.boven-menu')));
    const move = (box, selector) => {
      const item = find(selector);
      if (item) box.append(item);
    };
    move(help,'.sidebar a[download]');
    if (free) {
      move(help,'#freeFeedbackOpen');
      const sync = () => {
        move(account,'.sidebar #zisa-mijn-statistieken');
        move(account,'.sidebar-help > div');
        account.parentElement.hidden = !account.childElementCount;
      };
      new MutationObserver(sync).observe(sidebar,{childList:true,subtree:true});
      sync();
    } else if (demo) {
      // De bestaande aanmeldmodule blijft de inhoud van #status beheren.
      const sync = () => {
        const status = find('#status.ontdek-status');
        if (!status || !status.querySelector('.ontdek-account-zone')) return;
        move(help,'.ontdek-feedback-top');
        if (!account.contains(status)) account.prepend(status);

        observer.disconnect();
      };
      const observer = new MutationObserver(sync);
      observer.observe(find('#status'),{childList:true});
      sync();
    } else {
      move(help,'.sidebar .suggest-btn');
      for (const selector of ['#user-pill','#admin-link','a[href="./facturen.html"]','a[href="./privacy.html"]','#logout']) move(account,selector);
    }
    for (const b of document.querySelectorAll('.nav-btn,.category-back')) {
      b.addEventListener('click',()=>{
        clear();
        if (free && search.value) {
          search.value='';
          search.dispatchEvent(new Event('input'));
        }
        top();
      });
    }
    // Zoek op lesdoelen en op de woorden die leerkrachten gebruiken.
    const woorden = [
      [/bewerkingen/, 'tafels maaltafels deeltafels tafel van keer delen maal vermenigvuldigen optellen aftrekken plus min splitsen splitsingen sommen hoofdrekenen brug werkblad rekenen'],
      [/tempotoets/, 'tafels maaltafels deeltafels vermenigvuldigen delen optellen aftrekken automatiseren tempo toets hoofdrekenen rekenen op tijd'],
      [/zisa spelen/, 'tafels maaltafels deeltafels bellen prikken splitsen splitsingen rekenbrug memory geld winkel spel spelen spelletjes'],
      [/getalinzicht|getallen/, 'getallen getalbegrip getallenlijn ordenen getalas'],
      [/mab/, 'tientallen eenheden honderdtallen plaatswaarde blokjes'],
      [/verliefde harten/, 'splitsen splitsingen aanvullen tot 10'],
      [/geld/, 'euro cent betalen munten biljetten geldrekenen'],
      [/vlakke figuren|meetkunde/, 'vormen meetkunde driehoek vierkant cirkel'],
      [/taalsystematiek/, 'grammatica werkwoorden lidwoorden woordsoorten zelfstandig naamwoord zinsdelen zinnen onderwerp alfabet'],
      [/spelling/, 'dictee woorden schrijven spellingregels'],
      [/handschrift/, 'schrijven letters schrijven schrijfletters'],
      [/zisa lezen/, 'begrijpend lezen leesbegrip verhalen leesvragen boeken avi'],
      [/leesbooster|leeskaartjes/, 'technisch lezen vlot lezen avi'],
      [/leesspel/, 'flitsen woorden lezen'],
      [/wereldbol/, 'aardrijkskunde landen wereldkaart continenten werelddelen'],
      [/zon en planeten/, 'ruimte zonnestelsel heelal'],
      [/klok/, 'klok lezen kloklezen tijd uur analoog digitaal uren minuten'],
      [/kalender/, 'dagen weken maanden datum tijd'],
      [/huistaken/, 'huiswerk huiswerkcontrole'],
      [/timer/, 'aftellen tijd tijdklok'],
      [/stiltemeter/, 'geluid lawaai volume stilte'],
      [/planbord/, 'dagplanning daglijn weekplanning'],
      [/rad$/, 'draairad namen kiezen loten']
    ];
    const normaal = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[-–]/g,' ').trim();
    const opties = [
      ['rekenbundel/', 'Werkblad maken', 'Bundel bewerkingen · Kies ‘Tafels oefenen’'],
      ['tempotoetsen/', 'Tempotoets starten', 'Tempotoetsen · Kies je tafels'],
      ['zisa-spelen.html', 'Spel spelen', demo ? 'Bellen prikken' : 'Zisa Spelen · Tweede leerjaar · Bellen prikken']
    ];
    const keuzes = make('div','tafelkeuzes');
    keuzes.hidden = true;
    keuzes.setAttribute('role','group');
    keuzes.setAttribute('aria-label','Tafels oefenen');
    const doelen = new Set();
    for (const [pad,titel,uitleg] of opties) {
      const link = main.querySelector('a.img-link[href*="'+pad+'"]');
      if (!link) continue;
      doelen.add(link);
      const knop = make('button','');
      knop.type='button';
      const img = new Image();
      img.src=link.querySelector('img').src;
      img.alt='';
      knop.append(img,make('strong','',titel),make('span','',uitleg));
      knop.addEventListener('click',()=>{
        if (demo && pad==='zisa-spelen.html') location.assign('../spelen/games/tafels.html?ontdek=1');
        else link.click();
      });
      keuzes.append(knop);
    }
    main.querySelector('.section-panel').before(keuzes);
    const index = new WeakMap();
    window.zisaZoek = (link,q) => {
      if (!keuzes.hidden) return doelen.has(link);
      if (!index.has(link)) {
        const naam = normaal(link.querySelector('img')?.alt || '');
        const extra = woorden.filter(([patroon])=>patroon.test(naam)).map(([,tekst])=>tekst);
        index.set(link,[naam,normaal(link.textContent),...extra].join(' '));
      }
      const termen = normaal(q).split(/\s+/);
      return termen.every(w=>(w==='oefenen' && termen.length>1) || index.get(link).includes(w));
    };
    search.addEventListener('input',()=>{
      clear();
      if (doelen.size===3 && /^(maal|deel)?tafels?( oefenen)?$/.test(normaal(search.value))) {
        keuzes.hidden=false;
        main.scrollTop=0;
      }
    },true);
    // Alleen de presentatie wisselt. Links, sterren en toegangsregels blijven intact.
    const edition = free ? 'gratis' : demo ? 'ontdek' : 'pro';
    for (const panel of main.querySelectorAll('.section-panel')) {
      const header = panel.querySelector('.section-header');
      if (!header) continue;
      const key = 'zisa.weergave.' + edition + '.' + panel.id;
      const group = make('div','categorie-weergave');
      group.setAttribute('role','group');
      group.setAttribute('aria-label','Weergave van ' + header.querySelector('h2').textContent.trim());
      const cards = make('button','','Kaarten');
      const compact = make('button','','Compact');
      const render = small => {
        panel.classList.toggle('is-compact',small);
        cards.setAttribute('aria-pressed',String(!small));
        compact.setAttribute('aria-pressed',String(small));
      };
      for (const button of [cards,compact]) {
        button.type = 'button';
        button.addEventListener('click',()=>{
          render(button === compact);
          try { localStorage.setItem(key,button === compact ? 'compact' : 'kaarten'); } catch {}
        });
        group.append(button);
      }
      let small = false;
      try { small = localStorage.getItem(key) === 'compact'; } catch {}
      render(small);
      header.append(group);
    }
    document.body.prepend(bar);
    document.body.classList.add('bovenmenu');
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',install,{once:true});
  else install();
})();
