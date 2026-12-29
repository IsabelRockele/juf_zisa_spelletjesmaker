(() => {
  const catalog = [
    { type: 'eiij', label: 'ei of ij', module: 'ov04', categories: ['tw-ei', 'tw-ij'] },
    { type: 'auou', label: 'au of ou', module: 'ov04', categories: ['tw-au', 'tw-ou'] },
    { type: 'klankgroepen', label: 'Korte, lange en andere klank', module: 'ov04', groups: ['korte-klanken', 'lange-klanken', 'tweeklanken'] },
    { type: 'meervoud', label: 'Meervouden', module: 'ov08', categories: ['meervoud-en', 'meervoud-s'] }
  ];

  const normaliseer = cfg => ({
    type: catalog.some(x => x.type === cfg?.type) ? cfg.type : 'eiij',
    niveau: ['basis', 'kern'].includes(cfg?.niveau) ? cfg.niveau : 'kern',
    lijntype: ['type3', 'type6', 'type7'].includes(cfg?.lijntype) ? cfg.lijntype : 'type3',
    lijnhoogte: ['klein', 'middel'].includes(cfg?.lijnhoogte) ? cfg.lijnhoogte : 'klein',
    aantal: Math.max(1, Math.min(8, Number(cfg?.aantal) || 6)),
    seed: Number(cfg?.seed) || 1
  });

  function woordenVoor(item, aantal) {
    const data = window.SpellingWoordenbibliotheek?.graad1 || {};
    let ids = item.categories || Object.entries(data)
      .filter(([, cat]) => item.groups?.includes(cat.groep))
      .map(([id]) => id);
    const perCategorie = Math.max(2, Math.ceil(aantal / Math.max(1, ids.length)));
    return ids.flatMap(id => (data[id]?.woorden || [])
      .filter(w => !['eiij','auou'].includes(item.type) || w.tekst.replace(item.type === 'eiij' ? /ei|ij/i : /au|ou/i, '').length >= 2)
      .slice(0, perCategorie)
      .map(w => ({ ...w, categorie: id, leerjaar: 1 }))).slice(0, Math.max(aantal, ids.length * 2));
  }

  function render(config) {
    const cfg = normaliseer(config), item = catalog.find(x => x.type === cfg.type);
    const module = window.SpellingModules?.[item.module];
    if (!module) throw new Error('De spellingmodule is nog niet geladen.');
    const previousPool = window._weekdictee_gekozenWoorden;
    const previousSeed = module._seed;
    // Gebruik steeds dezelfde ruime bronpool. Zo blijft bij + de bestaande
    // volgorde exact gelijk en worden alleen volgende woorden zichtbaar.
    window._weekdictee_gekozenWoorden = woordenVoor(item, 8);
    module._seed = cfg.seed;
    let html;
    try {
      const opties = item.module === 'ov08'
        ? { graad: 1, seed: cfg.seed, ov08: { niveaus: [cfg.niveau], aantalWoorden: cfg.aantal, lijntype: cfg.lijntype, lijnhoogte: cfg.lijnhoogte, uitgangen: ['en', 's'] } }
        : { graad: 1, ov04: { niveaus: [cfg.niveau], lijntype: cfg.lijntype, lijnhoogte: cfg.lijnhoogte } };
      html = module.genereerBlad(opties, false);
    } finally {
      window._weekdictee_gekozenWoorden = previousPool;
      module._seed = previousSeed;
    }
    const holder = document.createElement('div');
    holder.innerHTML = html;
    const sheet = holder.querySelector('.werkblad');
    if (!sheet) throw new Error('De spellingmodule maakte geen oefening.');
    sheet.querySelector('.ov01-header')?.remove();
    sheet.querySelector('.ov01-stappen')?.remove();
    sheet.querySelector('.ov01-voettekst')?.remove();
    sheet.querySelectorAll('.pagina-break-voor').forEach(x => x.remove());
    sheet.querySelector('.ov04-legende')?.remove();
    if (item.module === 'ov04') {
      [...sheet.querySelectorAll('.ov04-woord')].slice(cfg.aantal).forEach(x => x.remove());
      if (['eiij', 'auou'].includes(cfg.type)) {
        const woorden = [...sheet.querySelectorAll('.ov04-woorden-lijst .ov04-woord')];
        woorden.forEach((woord, index) => {
          if (index > 0) woord.classList.add('ov04-woord-met-scheiding');
        });
      }
      const kolommen = [...sheet.querySelectorAll('.ov04-kolom-lijnen')];
      const perKolom = Math.ceil(cfg.aantal / Math.max(1, kolommen.length));
      kolommen.forEach(kolom => [...kolom.children].slice(perKolom).forEach(x => x.remove()));
    }
    const result = document.createElement('div');
    result.className = `spelling-shared-result spelling-${cfg.type}`;
    result.dataset.title = item.label;
    while (sheet.firstChild) result.appendChild(sheet.firstChild);
    result.querySelectorAll('canvas.schrijflijn-canvas').forEach(canvas => {
      if (cfg.lijntype === 'type6') canvas.height = 26;
      if (cfg.lijntype === 'type7') canvas.height = 32;
      if (cfg.lijntype === 'type3' && cfg.lijnhoogte === 'klein') canvas.height = 48;
      canvas.style.height = `${cfg.lijntype === 'type3' && cfg.lijnhoogte === 'klein' ? 44 : canvas.height}px`;
    });
    return result;
  }

  window.SpellingShared = { catalog: () => catalog.map(x => ({ ...x })), normaliseer, render };
})();
