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
      for (const selector of ['#user-pill','#admin-link','a[href="./facturen.html"]','.juridische-link, a[href="./privacy.html"]','#logout']) move(account,selector);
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
      [/zisa spelen/, 'tafels maaltafels deeltafels bellen prikken splitsen splitsingen rekenbrug memory geld winkel winkeltje betalen spel spelen spelletjes splitsmachine'],
      [/rekendriehoek/, 'splitsen splitsingen getalfamilies'],
      [/woordzoeker|kruiswoord/, 'woorden woordenschat spelling'],
      [/pentomino/, 'bouwen puzzelen figuren'],
      [/leesbooster/, 'lezen leesbladen leeswerkbladen'],
      [/getalinzicht|getallen/, 'getallen getalbegrip getallenlijn ordenen getalas'],
      [/mab/, 'tientallen eenheden honderdtallen plaatswaarde blokjes'],
      [/verliefde harten/, 'splitsen splitsingen aanvullen tot 10'],
      [/geld/, 'geld winkel winkeltje euro cent betalen munten biljetten geldrekenen'],
      [/bundel meten/, 'metend rekenen meetlat lengte inhoud liter massa gewicht kilogram temperatuur oppervlakte omtrek volume snelheid'],
      [/vlakke figuren|meetkunde/, 'vormen meetkunde driehoek vierkant cirkel'],
      [/taalsystematiek/, 'grammatica werkwoord werkwoorden lidwoorden woordsoorten zelfstandig naamwoord zinsdelen zinnen onderwerp alfabet'],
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
    // Alleen activiteiten met een leerlingweergave op tablet.
    const tabletTools = new Set(['MAB en schema','Geld oefenen','Zisa Lezen','Zisa Spelen','Takenbord','Pentomino Studio','Zisa Muziekatelier','Zisa’s Digitale Missies']);
    function ipadLabel() {
      const badge=make('span','ipad-label');
      badge.innerHTML='<svg viewBox="0 0 20 24" fill="none" stroke="currentColor" stroke-width="2" aria-hidden="true"><rect x="2" y="1.5" width="16" height="21" rx="3"/><path d="M8 19h4" stroke-linecap="round"/></svg>Op iPad';
      return badge;
    }
    // Houd de naam zelf intact voor favorieten, toegang en downloadtellers.
    const vormen = {
      Werkblad: ['Zisa’s Rekenmix','Tempotoetsen','Werkblad cijferen','Geld oefenen','Reken en kleur','Rekenweg','Rekenvierkant',
        'Rekenpiramide','Rekendriehoek','Rekencirkel','Rekenrooster','Verliefde harten','Leesbooster','Handschrift',
        'Bundel spelling','Woordzoeker','Kruiswoordpuzzel','Geheime boodschap','Lettercode','Lettertetris','Sudoku',
        'Zoek de verschillen','Doolhof','Slangendoolhof','Pijlenpuzzel','Hexagonaal raster','Schaduw','Punttekening',
        'Pixelart','Coderen','Blokkenbouwsels','Plattegrond','Ons weerbord'],
      Bundel: ['Zisa’s Rekenmix','Bundel taalsystematiek','Bundel bewerkingen','Bundel getalinzicht','Bundel meetkunde','Bundel meten',
        'Bundel kloklezen','Bundel kalenders','Bundel spelling'],
      Digibord: ['MAB en schema','Onze wereldbol','Zon en planeten','Stiltemeter','Bordklok','Rekenavonturen','Loopspel',
        'Leesspel – eigen woorden','Leesbooster','Galgje','Bingo','Rad','Timer','Planbord','Ons weerbord',
        'Het kompas','Wiskanjers instructielessen 2de leerjaar'],
      Kaartjes: ['Leeskaartjes per AVI'],
      Bouwkaarten: ['Bouwplaten','Pentomino Studio'],
      Spelblad: ['Rekenspellen','Vier op een rij'],
      'Online spel': ['Zisa Spelen'],
      Klanken: ['Zisa Muziekatelier'],
      Tekenbord: ["Zisa's tekenwereld"],
      Leesboeken: ['Zisa Lezen'],
      'QR-code': ['QR-generator'],
      Overzicht: ['Opvolging huistaken'],
      Taakkaart: ['Takenbord'],
      Opdrachten: ['Zisa’s Digitale Missies']
    };
    const tegelUitleg = {
      "Bundel bewerkingen": "Oefen optellen, aftrekken, vermenigvuldigen en delen.",
      "Tempotoetsen": "Oefen op tempo op het bord of op papier.",
      "Bundel getalinzicht": "Laat leerlingen getallen splitsen, vergelijken en ordenen.",
      "Werkblad cijferen": "Maak oefeningen om stap voor stap te cijferen.",
      "Reken en kleur": "Reken uit en kleur de vakjes volgens de kleurcode.",
      "Rekenspellen": "Maak een rekendoolhof, een rekenpad of een springpad.",
      "Loopspel": "Laat leerlingen al lopend rekenopgaven oplossen.",
      "Wiskanjers instructielessen2de leerjaar": "Oefen de tafels samen op het digibord.",
      "Leeskaartjes per AVI": "Maak leeskaartjes met woorden op het gekozen AVI-niveau.",
      "Handschrift": "Doe een schrijfbeweging voor en maak een oefenblad.",
      "Woordzoeker": "Verstop woorden in een letterrooster.",
      "Kruiswoordpuzzel": "Maak een puzzel met woorden en omschrijvingen.",
      "Galgje": "Laat de klas letter voor letter een woord of zin raden.",
      "Sudoku": "Maak sudoku’s met getallen of prenten.",
      "Doolhof": "Zet één of meer doolhoven op een werkblad.",
      "Zoek de verschillen": "Maak twee prenten met kleine verschillen.",
      "Pijlenpuzzel": "Volg de pijlen en ontdek bij welk voorwerp je uitkomt.",
      "Slangendoolhof": "Verbind sommen met uitkomsten of woorden die bij elkaar horen.",
      "Pixelart": "Laat een tekening vakje voor vakje namaken.",
      "Bouwplaten": "Teken een voorbeeld dat de klas kan nabouwen.",
      "Zisa's tekenwereld": "Breng een ingekleurde tekening tot leven op het digibord.",
      "Bingo": "Maak bingokaarten en speel samen met de klas.",
      "Vier op een rij": "Verdien vakjes door te lezen of te rekenen.",
      "Rad": "Draai aan het rad voor een naam, woord of opdracht.",
      "Bordklok": "Zet de klok op het bord en oefen samen de tijd.",
      "Bundel kloklezen": "Oefen de tijd op analoge en digitale klokken.",
      "Bundel kalenders": "Oefen dagen en maanden op een echte kalender.",
      "Timer": "Laat de klas zien hoeveel werktijd er nog is.",
      "Stiltemeter": "Laat de klas zien hoe luid of stil het is.",
      "Planbord": "Maak een visuele planning voor de klas.",
      "Zisa Muziekatelier": "Speel op instrumenten, oefen ritmes en neem je eigen muziek op.",
      "Pentomino Studio": "Maak bouwkaarten op maat of kies een figuur om online te puzzelen.",
      "Verliefde harten": "Oefen getallenparen die samen een geheel vormen.",
      "Geheime boodschap": "Maak een gecodeerde taalopdracht.",
      "Lettercode": "Ontcijfer woorden met letters en symbolen.",
      "Lettertetris": "Bouw woorden met vallende lettervormen.",
      "Hexagonaal raster": "Maak opdrachten in een zeshoekig speelraster.",
      "Schaduw": "Zoek of maak de passende schaduwvorm.",
      "Punttekening": "Verbind punten tot een figuur.",
      "Coderen": "Volg codes om een figuur te maken.",
      "Blokkenbouwsels": "Bouw en bekijk constructies met blokken.",
      "Plattegrond": "Oefen plaats, richting en ruimtelijk inzicht.",
      "QR-generator": "Maak een QR-code voor tekst of een link.",
      "Opvolging huistaken": "Volg gemaakte huistaken overzichtelijk op.",
      "Takenbord": "Verdeel en toon klastaken."
    };
    const tools = new Map();
    for (const link of main.querySelectorAll('a.img-link')) {
      const label=link.querySelector('.img-label');
      if (!label) continue;
      const naam=label.textContent.trim();
      const eigenDemoUitleg = demo && (naam === 'Pentomino Studio' || naam === "Zisa's tekenwereld");
      if (!eigenDemoUitleg && tegelUitleg[naam] && !link.querySelector('.tool-description, .wo-description, small')) {
        link.append(make('span','tool-description',tegelUitleg[naam]));
      }
      tools.set(naam,link);
      const titel=label.querySelector('br') ? link.querySelector('img')?.alt : naam;
      const soorten=Object.keys(vormen).filter(vorm=>vormen[vorm].includes(titel));
      const groep=make('span','tool-labels');
      if (soorten.length) label.dataset.vormen=soorten.join(' · ');
      for (const vorm of soorten) groep.append(make('span',vorm==='Digibord'?'digibord':'',vorm));
      if (tabletTools.has(naam)) groep.append(ipadLabel());
      if (groep.childElementCount) label.after(groep);
    }

    if (favorites && !demo) {
      function styleFavorites() {
        for (const button of favorites.querySelectorAll('.favorite-shortcut')) {
          const link = find('a.img-link[data-tool-id="'+CSS.escape(button.dataset.openTool)+'"]');
          if (!link) continue;
          button.style.setProperty('--tint',getComputedStyle(link).getPropertyValue('--tint'));
          const labels=link.querySelector('.tool-labels');
          if (labels && !button.querySelector('.tool-labels')) button.append(labels.cloneNode(true));
          const description = link.querySelector('.tool-description,.wo-description');
          if (description && !button.querySelector("small")) button.append(make('small','',description.textContent));
        }
      }
      new MutationObserver(styleFavorites).observe(favorites,{childList:true});
      styleFavorites();
    }

    // Onthoud alleen de categorie, per tabblad en per versie. Een gewone
    // aanmelding blijft op het overzicht starten.
    const terugKey='zisa-terug-'+(free?'gratis':demo?'ontdek':'pro');
    const categorieVan=link=>link?.closest('.section-panel')?.id.slice(6);
    function onthoudTool(link) {
      const categorie=categorieVan(link);
      if (!categorie) return;
      try { sessionStorage.setItem(terugKey,categorie); } catch {}
      // Ook beschikbaar bij browser-Terug als de pagina opnieuw geladen wordt.
      try { history.replaceState({...history.state,zisaTerug:categorie},''); } catch {}
    }
    function onthoudKlik(event) {
      if (event.target.closest('.favorite-toggle')) return;
      onthoudTool(event.target.closest('a.img-link'));
    }
    main.addEventListener('click',onthoudKlik,true);
    main.addEventListener('auxclick',onthoudKlik,true);

    function herstelCategorie(event) {
      let bewaard;
      try {
        bewaard=sessionStorage.getItem(terugKey);
        sessionStorage.removeItem(terugKey);
      } catch {}
      const terug=event.persisted || performance.getEntriesByType('navigation')[0]?.type==='back_forward';
      const vorige=document.referrer && new URL(document.referrer);
      const uitTool=vorige && vorige.origin===location.origin &&
        !/^\/(?:pro\/|ontdek\/)?(?:index\.html|app\.html)?$/.test(vorige.pathname);
      const knopVoor=naam=>Array.from(sidebar.querySelectorAll('.nav-btn[data-target]'))
        .find(knop=>knop.dataset.target===naam && document.getElementById('panel-'+naam));
      let knop=terug && knopVoor(history.state?.zisaTerug);
      if (!knop) knop=knopVoor(location.hash.slice(1));
      if (!knop && uitTool) {
        const bron=Array.from(tools.values()).find(link=>link.pathname===vorige.pathname && link.origin===location.origin);
        knop=knopVoor(categorieVan(bron) || bewaard);
      }
      if (!knop) return;
      // Behoud het bestaande moment van de toestemmingscontrole bij Klasmanagement.
      if (knop.dataset.target==='klasmanagement' && event.type==='DOMContentLoaded') {
        window.addEventListener('pageshow',()=>{search.value='';knop.click()},{once:true});
        return;
      }
      if (search.value) search.value='';
      knop.click();
    }
    // Alle menuknoppen zijn nu gekoppeld. Wacht niet op prenten en audio.
    document.addEventListener('DOMContentLoaded',herstelCategorie,{once:true});
    window.addEventListener('pageshow',event=>{
      if (event.persisted) herstelCategorie(event);
    });


    // De gewone tegel blijft verantwoordelijk voor toegang, vensters en favorieten.
    // Alleen Ontdek heeft openbare rechtstreekse links naar de voorbeeldspellen.
    const lesdoelen = [
      [/^(maal|deel)?tafels?$|^vermenigvuldigen$/, [
        ['Bundel bewerkingen','Werkblad maken','Bundel bewerkingen · Kies ‘Tafels oefenen’'],
        ['Tempotoetsen','Tempotoets starten','Tempotoetsen · Kies je tafels'],
        ['Zisa Spelen','Spel spelen',demo?'Bellen prikken':'Zisa Spelen · Tweede leerjaar · Bellen prikken','tafels.html?ontdek=1']
      ]],
      [/^splits(en|ing|ingen|machine|sommen)?$/, [
        ['Bundel bewerkingen','Werkblad maken','Bundel bewerkingen · Kies ‘Splits’'],
        ['Rekendriehoek','Rekendriehoek maken','Oefen splitsingen en getalfamilies.'],
        ['Zisa Spelen','Spel spelen',demo?'Vul het ontbrekende getal in bij de Splitsmachine.':'Zisa Spelen · Tweede leerjaar · Splitsmachine','splitsmachine/index.html?leerjaar=2&ontdek=1']
      ]],
      [/^(optellen|aftrekken|plus|min|plus en min|optellen en aftrekken|rekenbrug|brug tot 20)$/, [
        ['Bundel bewerkingen','Werkblad maken','Kies plus of min en stel het getalbereik in.'],
        ['Tempotoetsen','Tempotoets starten','Oefen optellen of aftrekken op tempo.'],
        ['Zisa Spelen','Spel spelen',demo?'Zisa’s rekenbrug · Plus en min tot 20':'Zisa Spelen · Tweede leerjaar · Rekenbrug','rekenbrug-proef/index.html?leerjaar=2&ontdek=1']
      ]],
      [/^(klok|klok ?lezen|uur lezen|de klok)$/, [
        ['Bundel kloklezen','Werkblad maken','Stel een bundel samen om de klok te leren lezen.'],
        ['Bordklok','Bordklok openen','Oefen samen met de klas op het digibord.']
      ]],
      [/^(geld|geldrekenen|betalen|euro|winkeltje|winkel)$/, [
        ['Geld oefenen','Geld oefenen','Maak werkbladen of open het interactieve winkeltje.'],
        ['Zisa Spelen','Spel spelen',demo?'Zisa’s winkel · Betaal gepast tot 20 euro.':'Zisa Spelen · Tweede leerjaar · Zisa’s winkel','zebrawinkel.html?ontdek=1']
      ]],
      [/^(lezen|avi|avi lezen)$/, [
        ['Zisa Lezen','Digitaal lezen','Lees een verhaal en beantwoord de vragen.'],
        ['Leesbooster','Technisch lezen','Maak leeswerkbladen met de Leesbooster.'],
        ['Leeskaartjes per AVI','Leeskaartjes maken','Kies het AVI-niveau dat bij je leerlingen past.'],
        ['Leesspel – eigen woorden','Woorden flitsen','Speel met je eigen woorden op het digibord.']
      ]],
      [/^(spelling|woorden|woordjes|woordenschat)$/, [
        ['Bundel spelling','Spelling oefenen','Kies een spellingdoel en maak een bundel.'],
        ['Woordzoeker','Woordzoeker maken','Laat leerlingen woorden zoeken in een rooster.'],
        ['Leesspel – eigen woorden','Woorden flitsen','Oefen je eigen woorden op het digibord.']
      ]],
      [/^(wereldorientatie|wereld orientatie|wo)$/, [
        ['Onze wereldbol','De aarde verkennen','Zoek samen landen op de wereldbol.'],
        ['Zon en planeten','Het zonnestelsel verkennen','Ontdek de zon en de planeten.']
      ]]
    ];
    const keuzes=make('div','leskeuzes');
    keuzes.hidden=true;
    keuzes.setAttribute('role','group');
    main.querySelector('.section-panel').before(keuzes);
    const doelen=new Set();
    function toonKeuzes(q) {
      doelen.clear();
      keuzes.replaceChildren();
      const groep=lesdoelen.find(([test])=>test.test(q));
      if (!groep) return;
      keuzes.setAttribute('aria-label','Keuzes voor '+q);
      for (const [naam,titel,uitleg,spel] of groep[1]) {
        const link=tools.get(naam);
        if (!link || link.classList.contains('ontdek-nog-niet')) continue;
        doelen.add(link);
        const knop=make('button','');
        knop.type='button';
        const img=new Image();
        img.src=link.querySelector('img.drukknop-afbeelding').src;
        img.alt='';
        const tekst=make('span','les-tekst');
        tekst.append(make('strong','',titel));
        if (tabletTools.has(naam)) tekst.append(ipadLabel());
        tekst.append(make('span','les-uitleg',uitleg));
        knop.append(img,tekst);
        knop.addEventListener('click',()=>{
          if (demo && spel) { onthoudTool(link); location.assign('../spelen/games/'+spel); }
          else link.click();
        });
        keuzes.append(knop);
      }
      if (doelen.size>=2) {
        keuzes.hidden=false;
        main.scrollTop=0;
      }
    }
    const index=new WeakMap();
    window.zisaZoek=(link,q)=>{
      if (!keuzes.hidden) return doelen.has(link);
      if (!index.has(link)) {
        const naam=normaal(link.querySelector('img')?.alt || '');
        const extra=woorden.filter(([patroon])=>patroon.test(naam)).map(([,tekst])=>tekst);
        index.set(link,[naam,normaal(link.textContent),...extra].join(' '));
      }
      const alle=normaal(q).replace(/\bi pad\b/g,'ipad').split(/\s+/);
      const kern=alle.filter(w=>!/^(oefenen|op|met|de|een)$/.test(w));
      const termen=kern.length?kern:alle;
      return termen.every(w=>{
        if (/^(ipad|ipads|tablet|tablets)$/.test(w)) return !!link.querySelector('.ipad-label');
        return index.get(link).includes(w);
      });
    };
    search.addEventListener('input',()=>{
      clear();
      toonKeuzes(normaal(search.value).replace(/\s+/g,' ').replace(/ oefenen$/,''));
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
