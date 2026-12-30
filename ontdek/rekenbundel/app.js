/* ══════════════════════════════════════════════════════════════
   app.js
   Verantwoordelijkheid: centrale app-logica
   - Beheert de bundelData array (de enige bron van waarheid)
   - Verbindt de UI-acties met Generator, Preview en PdfEngine
   - Geen rekenlogica hier — Geen PDF-tekenlogica hier
   ══════════════════════════════════════════════════════════════ */

const App = (() => {

  let bundelData  = [];
  window.rbBlokken=()=>bundelData;
  let actieveBewerking = 'optellen'; // 'optellen' of 'aftrekken'

  /* ── Toast ───────────────────────────────────────────────── */
  function toonToast(tekst, kleur = '#1A3A5C') {
    const t = document.getElementById('toast');
    t.textContent      = tekst;
    t.style.background = kleur;
    t.classList.add('zichtbaar');
    setTimeout(() => t.classList.remove('zichtbaar'), 2500);
  }

  /* ── Tab wisselen tussen optellen / aftrekken ────────────── */
  function toonBewerking(bewerking, tabEl) {
    const rekenbewerkingen = ['optellen', 'aftrekken'];
    if(bewerking !== actieveBewerking && rekenbewerkingen.includes(bewerking) && rekenbewerkingen.includes(actieveBewerking)) {
      document.querySelectorAll('#kaart-hulpmiddelen [name="hulpmiddelen"]:checked').forEach(input => input.closest('.vink-chip')?.click());
      const keuze = document.getElementById('tot100-hulp');
      if(keuze) {
        keuze.value = 'vakje';
        keuze.dispatchEvent(new Event('change'));
      }
      for(const id of ['tot100-voorbeeld','cirkel-letters','cirkel-kleuren','cirkel-fiche']) {
        const input = document.getElementById(id);
        if(input) input.checked = false;
      }
    }
    document.querySelector('#tab-hoofdrekenen .dg-niveau')?.remove();
    actieveBewerking = bewerking;
    if (bewerking !== 'gemengd') Tientallen.toon(bewerking, Number(document.querySelector('[name="niveau"]:checked')?.value));
    Getalbeelden.kies(bewerking);
    Rekenverhalen.kies(bewerking);

    // Reset alle keuzes bij tab wissel
    // 0. Alle radio-chips in brug-sub en brug-hoofd weer zichtbaar maken
    //    (sommige kunnen verborgen zijn geweest door compenseren/transformeren)
    ['brug-hoofd', 'brug-sub'].forEach(naam => {
      document.querySelectorAll(`[name="${naam}"]`).forEach(r => {
        const chip = r.closest('.radio-chip');
        if (chip) chip.style.display = '';
      });
    });
    // Brug-sub-rij ook weer op standaard (wordt later correct gezet door _updateBrugSubUI)
    const rijSub = document.getElementById('rij-brug-sub');
    if (rijSub) rijSub.style.display = '';
    // 1. Hulpmiddelen
    document.querySelectorAll('[name="hulpmiddelen"]').forEach(cb => {
      cb.checked = false;
      cb.closest('.vink-chip')?.classList.remove('geselecteerd');
      const vb = cb.closest('.vink-chip')?.querySelector('.vink-box');
      if (vb) vb.textContent = '';
    });
    const lijnenVoorbeeld = document.getElementById('cb-schrijflijnen-voorbeeld');
    if (lijnenVoorbeeld) lijnenVoorbeeld.checked = false;
    document.getElementById('chip-schrijflijnen-voorbeeld')?.classList.remove('geselecteerd');
    const lijnenVoorbeeldVink = document.querySelector('#chip-schrijflijnen-voorbeeld .vink-box');
    if (lijnenVoorbeeldVink) lijnenVoorbeeldVink.textContent = '';
    // 2. Niveau → reset naar 20 (laagste)
    document.querySelectorAll('[name="niveau"]').forEach(r => {
      const chip = r.closest('.radio-chip');
      if (r.value === '20') { r.checked = true; chip?.classList.add('geselecteerd'); }
      else { r.checked = false; chip?.classList.remove('geselecteerd'); }
    });
    // 3. Brug → reset naar 'zonder'
    document.querySelectorAll('[name="brug-hoofd"]').forEach(r => {
      const chip = r.closest('.radio-chip');
      if (r.value === 'zonder') { r.checked = true; chip?.classList.add('geselecteerd'); }
      else { r.checked = false; chip?.classList.remove('geselecteerd'); }
    });
    // 4. Splitspositie → reset naar 'aftrekker'
    document.querySelectorAll('[name="splitspositie"]').forEach(r => {
      const chip = r.closest('.radio-chip');
      if (r.value === 'aftrekker') { r.checked = true; chip?.classList.add('geselecteerd'); }
      else { r.checked = false; chip?.classList.remove('geselecteerd'); }
    });

    document.querySelectorAll('.sidebar-tab').forEach(t => t.classList.remove('active'));
    tabEl.classList.add('active');

    // Scroll de tabbar zodat de actieve tab gecentreerd in beeld komt
    if (window.scrollNaarActieveTab) scrollNaarActieveTab(tabEl);

    const isHalveren = bewerking === 'halveren-verdubbelen';
    const tabHalveren = document.getElementById('tab-halveren');
    if (tabHalveren) tabHalveren.style.display = isHalveren ? 'block' : 'none';
    const isHerken       = bewerking === 'herken-brug';
    const isSplitsingen  = bewerking === 'splitsingen';
    const isTafels       = bewerking === 'tafels';
    const isInzicht      = bewerking === 'tafels-inzicht';
    const isCijferen     = bewerking === 'cijferen';
    const isVraagstukken = bewerking === 'vraagstukken';
    const isRekentaal    = bewerking === 'rekentaal';
    const isGemengd      = bewerking === 'gemengd';
    const isKomma        = bewerking === 'komma';
    const isSchatten     = bewerking === 'schatten';
    const isBreuken      = bewerking === 'breuken';
    const isPercentages  = bewerking === 'percentages';
    const isRekenrelaties = bewerking === 'rekenrelaties';

    // Schakel tussen de sidebar-content blokken
    const tabHoofd        = document.getElementById('tab-hoofdrekenen');
    const tabGemengd      = document.getElementById('tab-gemengd');
    const tabKomma        = document.getElementById('tab-komma');
    const tabTafels       = document.getElementById('tab-tafels');
    const tabInzicht      = document.getElementById('tab-tafels-inzicht');
    const tabCijferen     = document.getElementById('tab-cijferen');
    const tabVraagstukken = document.getElementById('tab-vraagstukken');
    const tabRekentaal    = document.getElementById('tab-rekentaal');
    const tabSchatten     = document.getElementById('tab-schatten');
    const tabBreuken      = document.getElementById('tab-breuken');
    const tabPercentages  = document.getElementById('tab-percentages');
    const tabRekenrelaties = document.getElementById('tab-rekenrelaties');
    if (tabHoofd)        tabHoofd.style.display        = (!isHalveren && !isTafels && !isInzicht && !isCijferen && !isVraagstukken && !isRekentaal && !isGemengd && !isKomma && !isSchatten && !isBreuken && !isPercentages && !isRekenrelaties) ? 'block' : 'none';
    if (tabGemengd)      tabGemengd.style.display      = isGemengd       ? 'block' : 'none';
    if (tabKomma)        tabKomma.style.display        = isKomma         ? 'block' : 'none';
    if (tabTafels)       tabTafels.style.display       = isTafels        ? 'block' : 'none';
    if (tabInzicht)      tabInzicht.style.display      = isInzicht       ? 'block' : 'none';
    if (tabCijferen)     tabCijferen.style.display     = isCijferen      ? 'block' : 'none';
    if (tabVraagstukken) tabVraagstukken.style.display = isVraagstukken  ? 'block' : 'none';
    if (tabRekentaal)    tabRekentaal.style.display    = isRekentaal     ? 'block' : 'none';
    if (tabSchatten)     tabSchatten.style.display     = isSchatten      ? 'block' : 'none';
    if (tabBreuken)      tabBreuken.style.display      = isBreuken       ? 'block' : 'none';
    if (tabPercentages)  tabPercentages.style.display  = isPercentages   ? 'block' : 'none';
    if (tabRekenrelaties) tabRekenrelaties.style.display = isRekenrelaties ? 'block' : 'none';

    if (isHalveren) return;
    if (isRekenrelaties) { _updateRelatieUI(); return; }
    if (isBreuken) return;
    if (isPercentages) return;

    if (isSchatten) { _updateSchattenUI(); _updateSchattenAfrondenUI(); return; }

    if (isKomma)   { return; }
    if (isGemengd) { _updateGemengdTypesUI(); return; }

    // Rekentaal-tab: HTML staat al in de pagina, niks te initialiseren
    if (isRekentaal) {
      return;
    }

    // Rekentaal-tab: HTML is statisch, enkel tonen/verbergen
    if (isRekentaal) { return; }

    // Vraagstukken-tab: initialiseer module en toon schema-voorbeeld
    if (isVraagstukken) {
      if (window.VraagstukkenModule) {
        VraagstukkenModule.init();
      }
      return;
    }

    // Sectietitel
    const titel = document.getElementById('sectie-titel');
    if (titel) {
      if (isHerken)                titel.textContent = 'Herken de brugoefening';
      else if (isSplitsingen)      titel.textContent = 'Configureer een splitsblok';
      else if (bewerking === 'aftrekken') titel.textContent = 'Configureer een aftrekblok';
      else                         titel.textContent = 'Configureer een optelblok';
    }

    // Standaard opdrachtzin
    const zinInp = document.getElementById('inp-opdrachtzin');
    if (zinInp) {
      if (isHerken) zinInp.value = BrugPrent.zin();
      else if (isSplitsingen) zinInp.value = 'Splits het getal.';
      else if (bewerking === 'aftrekken') zinInp.value = 'Trek af.';
      else                    zinInp.value = 'Reken vlug uit.';
      // Pas daarna corrigeren voor Maak eerst 10 indien al geselecteerd
      _updateOpdrachtzin();
    }

    // Niveau- en brugkaart: verbergen bij herken-brug; niveau tonen bij splitsingen (zonder brug)
    const kaartNiveau = document.getElementById('kaart-niveau');
    const kaartBrug   = document.getElementById('kaart-brug');
    if (kaartBrug)   kaartBrug.style.display   = (isHerken || isSplitsingen) ? 'none' : 'block';

    // Hulpmiddelen-kaart verbergen bij splitsingen
    const kaartHulp = document.getElementById('kaart-hulpmiddelen');
    if (kaartHulp) kaartHulp.style.display = isSplitsingen ? 'none' : '';

    // Splits-kaarten standaard verbergen — worden getoond via _updateSplitsKaarten()
    const kaartSplitsVariant = document.getElementById('kaart-splits-variant');
    const kaartSplitsNiveau  = document.getElementById('kaart-splits-niveau');
    const kaartGrootGetallen = document.getElementById('kaart-groot-getallen');
    if (kaartSplitsVariant) kaartSplitsVariant.style.display = 'none';
    if (kaartSplitsNiveau)  kaartSplitsNiveau.style.display  = 'none';
    if (kaartGrootGetallen) kaartGrootGetallen.style.display  = 'none';
    // Gewone niveaukaart verbergen bij splitsingen
    if (kaartNiveau) kaartNiveau.style.display = (isHerken || isSplitsingen) ? 'none' : 'block';

    _updateHulpmiddelenUI(isHerken || isSplitsingen ? 'zonder' : _getBrugWaarde());
    _updateStrategieUI();
    // Zorg dat splitspositie rij correct getoond/verborgen wordt na bewerking wissel
    const rijPosB = document.getElementById('rij-splitspositie');
    if (rijPosB) {
      const brugNu = _getBrugWaarde();
      const toonRijPos = (brugNu !== 'zonder') && (bewerking === 'aftrekken');
      rijPosB.style.display = toonRijPos ? 'block' : 'none';
    }

    // Types laden
    const niveau = isHerken ? 100
      : isSplitsingen ? 10
      : parseInt(document.querySelector('[name="niveau"]:checked')?.value || 20);
    const brug   = isHerken ? 'gemengd' : 'zonder';
    _updateTypesUI(niveau, brug, true);  // true = reset selectie bij tab-switch
  }

  /* ── Brug: hoofd- en subkeuze ───────────────────────────── */
  // Berekent de effectieve brugwaarde die de rest van de app gebruikt
  function _getBrugWaarde() {
    const niveau = parseInt(document.querySelector('[name="niveau"]:checked')?.value || 20);
    const hoofd  = document.querySelector('[name="brug-hoofd"]:checked')?.value || 'zonder';
    if (hoofd === 'zonder') return 'zonder';
    // Tot 10.000: geen sub-keuze, enkel met/zonder
    if (niveau >= 10000) {
      if (hoofd === 'met' || hoofd === 'beide') return 'naar-duizendtal';
      return 'zonder';
    }
    // Tot 1000: subkeuze bepaalt de exacte brugwaarde
    if (niveau >= 1000) {
      const sub = document.querySelector('[name="brug-sub"]:checked')?.value || 'naar-tiental';
      if (hoofd === 'met')   return sub;
      if (hoofd === 'beide') return 'gemengd';
    }
    // Tot 100
    if (hoofd === 'met')   return 'met';
    if (hoofd === 'beide') return 'gemengd';
    return 'zonder';
  }

  // Schrijft de effectieve waarde terug naar het verborgen [name="brug"] input
  function _syncBrugInput() {
    const waarde = _getBrugWaarde();
    const verborgen = document.querySelector('[name="brug"]');
    if (verborgen) verborgen.value = waarde;
    return waarde;
  }

  function selecteerBrugHoofd(waarde, el) {
    document.querySelectorAll('[name="brug-hoofd"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
    _updateBrugSubUI();
    _updateStrategieUI();
    const brug = _syncBrugInput();
    const niveau = parseInt(document.querySelector('[name="niveau"]:checked')?.value || 20);
    _updateTypesUI(niveau, brug, true);
    _updateHulpmiddelenUI(brug);
  }

  function selecteerBrugSub(waarde, el) {
    document.querySelectorAll('[name="brug-sub"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
    const brug = _syncBrugInput();
    const niveau = parseInt(document.querySelector('[name="niveau"]:checked')?.value || 20);
    _updateTypesUI(niveau, brug, true);
    _updateHulpmiddelenUI(brug);
  }

  function selecteerStrategie(waarde, el) {
    document.querySelectorAll('[name="strategie"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');

    // Sync splitspositie met strategie
    const splitsRadio = document.querySelector(`[name="splitspositie"][value="${waarde}"]`);
    if (splitsRadio) {
      document.querySelectorAll('[name="splitspositie"]').forEach(r =>
        r.closest('.radio-chip')?.classList.remove('geselecteerd'));
      splitsRadio.checked = true;
      splitsRadio.closest('.radio-chip')?.classList.add('geselecteerd');
    }

    const niveau = parseInt(document.querySelector('[name="niveau"]:checked')?.value || 20);
    const brug = _syncBrugInput();
    _updateTypesUI(niveau, brug);
  }

  function _getStrategie() {
    return document.querySelector('[name="strategie"]:checked')?.value || 'aftrekker';
  }

  function _updateStrategieUI() {
    const niveau    = parseInt(document.querySelector('[name="niveau"]:checked')?.value || 20);
    const hoofd     = document.querySelector('[name="brug-hoofd"]:checked')?.value || 'zonder';
    const bewerking = actieveBewerking;
    const rijStr    = document.getElementById('rij-strategie');
    if (!rijStr) return;
    // Strategie-keuze enkel bij aftrekken + niveau 10000 + met brug
    const toon = bewerking === 'aftrekken' && niveau >= 10000 && hoofd === 'met';
    rijStr.style.display = toon ? 'block' : 'none';
  }

  // Toont/verbergt de subkeuze-rij + past beschikbare sub-opties aan bij compenseren
  function _updateBrugSubUI(compenseren = false) {
    const niveau = parseInt(document.querySelector('[name="niveau"]:checked')?.value || 20);
    const hoofd  = document.querySelector('[name="brug-hoofd"]:checked')?.value || 'zonder';
    const rijSub = document.getElementById('rij-brug-sub');
    if (!rijSub) return;

    // Subkeuze enkel bij tot 1000 + met brug (niet bij 'beide' = gemengd, niet bij 10000)
    const toonSub = niveau >= 1000 && niveau < 10000 && hoofd === 'met';
    rijSub.style.display = toonSub ? 'block' : 'none';

    if (toonSub && compenseren) {
      // Compenseren aftrekken tot 1000: enkel HT-HT → enkel naar-honderdtal
      // Compenseren optellen tot 1000: alle bruggen mogelijk
      const bewerking = actieveBewerking;
      const chipHond = rijSub.querySelector('[value="naar-honderdtal"]')?.closest('.radio-chip');
      const chipTien = rijSub.querySelector('[value="naar-tiental"]')?.closest('.radio-chip');
      const chipBeide = rijSub.querySelector('[value="beide"]')?.closest('.radio-chip');
      if (bewerking === 'aftrekken') {
        // Enkel naar-honderdtal beschikbaar
        if (chipTien)  chipTien.style.display  = 'none';
        if (chipBeide) chipBeide.style.display = 'none';
        if (chipHond)  { chipHond.style.display = ''; chipHond.click(); }
      } else {
        // Alle opties
        if (chipTien)  chipTien.style.display  = '';
        if (chipBeide) chipBeide.style.display = '';
        if (chipHond)  chipHond.style.display  = '';
      }
    } else if (toonSub) {
      // Alle sub-opties zichtbaar
      rijSub.querySelectorAll('.radio-chip').forEach(c => c.style.display = '');
    }
  }

  /* ── Radio selecteren (niet-brug) ───────────────────────── */
  function selecteerRadio(naam, waarde, el) {
    document.querySelectorAll(`[name="${naam}"]`).forEach(r => {
      r.closest('.radio-chip')?.classList.remove('geselecteerd');
    });
    el.classList.add('geselecteerd');

    const niveau = parseInt(document.querySelector('[name="niveau"]:checked')?.value || 20);
    if (naam === 'niveau') {
      DerdeGraad.niveau(actieveBewerking, Number(waarde));
      if (Number(waarde) >= 100000) return;
      _updateTypesUI(parseInt(waarde), null, true);
      _updateBrugSubUI();
      _updateStrategieUI();
      const brug = _syncBrugInput();
      _updateHulpmiddelenUI(brug);
    }
  }

  /* ── Gemengd info: uitgrijs + tekst ─────────────────────── */
  function _updateGemengdInfo(container, infoEl) {
    const gemengdActief = !![...container.querySelectorAll('.vink-chip')]
      .find(l => l.querySelector('input').value === 'Gemengd' && l.querySelector('input').checked);

    // Uitgrijs 'Maak eerst 10' chip als Gemengd actief
    [...container.querySelectorAll('.vink-chip')].forEach(l => {
      if (l.querySelector('input').value === 'Maak eerst 10') {
        l.style.opacity    = gemengdActief ? '0.4' : '';
        l.style.cursor     = gemengdActief ? 'default' : '';
        l.style.pointerEvents = gemengdActief ? 'none' : '';
      }
    });

    // Informatietekst tonen/verbergen
    if (infoEl) {
      if (gemengdActief) {
        // Welk niveau is actief? (nodig voor juiste tekst)
        const niveauEl = document.querySelector('[name="niveau"]:checked');
        const huidigNiveau = niveauEl ? parseInt(niveauEl.value) : 100;
        const huidigBrug = _getBrugWaarde();

        let gemengdTypes;
        if (actieveBewerking === 'aftrekken' && huidigNiveau >= 10000 && huidigBrug !== 'zonder') {
          gemengdTypes = 'DH-H, DH-DH, DH-HT en D-HT';
        } else if (actieveBewerking === 'aftrekken') {
          gemengdTypes = 'E-E, T-E, T-TE, TE-E, TE-T en TE-TE';
        } else {
          gemengdTypes = 'E+E, T+E en TE+E';
        }
        infoEl.textContent = `ℹ️ Gemengd bevat: ${gemengdTypes} — Maak eerst 10 zit hier niet bij.`;
        infoEl.style.display = 'block';
      } else {
        infoEl.style.display = 'none';
      }
    }
  }

  /* ── Opdrachtzin aanpassen op basis van geselecteerde types ── */
  function _updateOpdrachtzin() {
    if(actieveBewerking==='herken-brug')return;
    const zinInp = document.getElementById('inp-opdrachtzin');
    if (!zinInp) return;
    const geselecteerd = [...document.querySelectorAll('[name="types"]:checked')].map(c => c.value);
    const alleenEerst10 = geselecteerd.length === 1 && geselecteerd[0] === 'Maak eerst 10';
    const hulpmiddelen = [...document.querySelectorAll('[name="hulpmiddelen"]:checked')].map(c => c.value);
    if (hulpmiddelen.some(h => Tot20Hulp.soorten[h])) {
      zinInp.value = 'Los op. Schrijf de splitsbenen.';
    } else if (hulpmiddelen.includes('aanvullen')) {
      zinInp.value = 'Los op door aan te vullen.';
    } else if (hulpmiddelen.includes('compenseren')) {
      zinInp.value = 'Reken uit door te compenseren.';
    } else if (hulpmiddelen.includes('transformeren')) {
      zinInp.value = 'Reken uit door te transformeren.';
    } else if (hulpmiddelen.includes('schrijflijnen') && actieveBewerking === 'aftrekken') {
      zinInp.value = 'Los op. Schrijf de tussenstappen waar nodig.';
    } else if (alleenEerst10) {
      zinInp.value = 'Onderstreep eerst wat samen 10 is en reken dan uit.';
    } else if (actieveBewerking === 'aftrekken') {
      zinInp.value = 'Trek af.';
    } else {
      zinInp.value = 'Reken vlug uit.';
    }
  }

  /* ── Types UI opbouwen ───────────────────────────────────── */
  const rangvolgorde = ['E','T','TE','H','HT','HTE','D','DH','DHT','DHTE','TD','TDD','TDDH','TDDHT','TDDHTE'];
  function sorteerOefentypes(types) {
    const rang = code => {
      const index = rangvolgorde.indexOf(code);
      return index < 0 ? rangvolgorde.length : index;
    };
    return [...types].sort((a,b) => {
      if(a === 'Gemengd' || b === 'Gemengd') return Number(a === 'Gemengd')-Number(b === 'Gemengd');
      const [a1,a2] = a.split(/[+-]/), [b1,b2] = b.split(/[+-]/);
      return rang(a1)-rang(b1) || rang(a2)-rang(b2);
    });
  }

  function voegTypevoorbeeldToe(label, type, bewerking, niveau, brug, hulpmiddelen) {
    if(bewerking==='herken-brug'){
      const hint={'TE+E':'23 + 4  ·  28 + 4','TE+TE':'23 + 14  ·  28 + 14','TE-E':'28 − 4  ·  23 − 4','TE-TE':'28 − 14  ·  23 − 14'}[type];
      if(hint){const el=document.createElement('small');el.textContent=hint;label.lastElementChild.append(el);}
      return;
    }
    if(bewerking==='splitsingen'){
      const hint={'Klein splitshuis':'Eén splitsing invullen','Groot splitshuis':'Alle splitsingen zoeken','Splitsbeen':'Vul het ontbrekende deel in','Splitsbeen + bewerkingen':'Splits en maak sommen','Puntoefening':'3 + … = 5'}[type];
      if(hint){const el=document.createElement('small');el.textContent=hint;label.lastElementChild.append(el);}
      return;
    }
    if(!['optellen','aftrekken'].includes(bewerking) || !/^[A-Z]+[+-][A-Z]+$/.test(type)) return;
    const blok = Generator.maakBlok({bewerking,niveau,brug,hulpmiddelen,oefeningstypes:[type],aantalOefeningen:1});
    const vraag = blok?.oefeningen[0]?.vraag;
    if(!vraag) return;
    const voorbeeld = document.createElement('small');
    voorbeeld.style.cssText = 'display:block;font-size:11px;color:#52677d;margin-top:3px;white-space:nowrap';
    voorbeeld.textContent = vraag.replace(/\s*=\s*$/, '').replaceAll(' - ', ' − ');
    label.lastElementChild.append(voorbeeld);
  }

  function _updateTypesUI(niveau, brug, resetSelectie = false) {
    Tientallen.toon(actieveBewerking, Number(niveau));
    if (!brug) brug = _getBrugWaarde();

    const hulpmiddelen = [...document.querySelectorAll('[name="hulpmiddelen"]:checked')].map(c => c.value);
    const splitsModus  = actieveBewerking === 'splitsingen' ? (_splitsMode || 'tot') : 'tot';
    const beschikbaar = Generator.getTypes(actieveBewerking, niveau, brug, hulpmiddelen, splitsModus);
    const container   = document.getElementById('cg-types');

    // Bij reset (tab-switch): alles leeg. Anders: onthoud huidige selectie.
    const vorigeSelectie = resetSelectie
      ? []
      : [...container.querySelectorAll('input:checked')].map(c => c.value);

    container.innerHTML = '';

    // Informatietekst (verschijnt bij Gemengd)
    const infoEl = document.createElement('div');
    infoEl.id = 'types-info-tekst';
    infoEl.style.cssText = 'font-size:12px;color:#888;margin-top:6px;display:none;width:100%;';

    const TYPE_LABELS = {
      'aanvullen': 'Aanvullen',
      'DH-H':  'DH − H',
      'DH-DH': 'DH − DH',
      'H+H':   'H + H',
      'HT+HT': 'HT + HT',
      'T-TE':  (actieveBewerking === 'aftrekken' && Number(niveau) === 20) ? '20 − TE' : 'T − TE',
    };

    sorteerOefentypes(beschikbaar).forEach((type) => {
      const wasGeselecteerd = vorigeSelectie.includes(type);
      const zichtbaarLabel  = TYPE_LABELS[type] || type;

      const label = document.createElement('label');
      label.className = 'vink-chip' + (wasGeselecteerd ? ' geselecteerd' : '');
      label.dataset.type = type;
      label.innerHTML = `
        <span class="vink-box">${wasGeselecteerd ? '✓' : ''}</span>
        <input type="checkbox" name="types" value="${type}" ${wasGeselecteerd ? 'checked' : ''} style="display:none">
        <span>${zichtbaarLabel}</span>`;
      voegTypevoorbeeldToe(label,type,actieveBewerking,niveau,brug,hulpmiddelen);

      label.onclick = (e) => {
        e.preventDefault();
        const checkbox = label.querySelector('input');

        if (type === 'Gemengd') {
          const wasChecked = checkbox.checked;
          if (wasChecked) {
            // Gemengd uitvinken → gewoon deze chip uitzetten, andere chips blijven zoals ze waren
            checkbox.checked = false;
            label.classList.remove('geselecteerd');
            label.querySelector('.vink-box').textContent = '';
          } else {
            // Gemengd aanvinken → alle andere chips uitvinken
            container.querySelectorAll('.vink-chip').forEach(l => {
              l.classList.remove('geselecteerd');
              l.querySelector('input').checked = false;
              l.querySelector('.vink-box').textContent = '';
            });
            label.classList.add('geselecteerd');
            checkbox.checked = true;
            label.querySelector('.vink-box').textContent = '✓';
          }
        } else {
          const gemengdLabel = [...container.querySelectorAll('.vink-chip')]
            .find(l => l.querySelector('input').value === 'Gemengd');
          if (gemengdLabel) {
            gemengdLabel.classList.remove('geselecteerd');
            gemengdLabel.querySelector('input').checked = false;
            gemengdLabel.querySelector('.vink-box').textContent = '';
          }
          const wasChecked = checkbox.checked;
          checkbox.checked = !wasChecked;
          label.classList.toggle('geselecteerd', !wasChecked);
          label.querySelector('.vink-box').textContent = !wasChecked ? '✓' : '';
        }
        _updateTot100HulpUI();
        _updateGemengdInfo(container, infoEl);
        _updateSplitsKaarten();
        _updateOpdrachtzin();
      };

      container.appendChild(label);
    });

    container.appendChild(infoEl);
    _updateGemengdInfo(container, infoEl);

    // Auto-aanvinken als er maar 1 type is
    const alleChips = [...container.querySelectorAll('.vink-chip')];
    if (alleChips.length === 1) {
      const enigeChip = alleChips[0];
      enigeChip.classList.add('geselecteerd');
      enigeChip.querySelector('input').checked = true;
      enigeChip.querySelector('.vink-box').textContent = '✓';
    }

    // Brugkaart verbergen voor niveau 5 en 10
    const kaartBrug = document.getElementById('kaart-brug');
    const herkenModus = actieveBewerking === 'herken-brug';
    if (kaartBrug) kaartBrug.style.display = (herkenModus || niveau <= 10) ? 'none' : 'block';
    container.previousElementSibling.textContent = herkenModus
      ? 'Kies één of meer types. Oefeningen met en zonder brug komen door elkaar.'
      : 'Kies types (meerdere mogelijk)';
    if (niveau <= 10) _updateHulpmiddelenUI('zonder');
    // Tot 10.000: geen brug-subkeuze (naar-tiental/naar-honderdtal), wel zonder/met
    const kaartBrugSub = document.getElementById('kaart-brug-sub');
    if (kaartBrugSub) kaartBrugSub.style.display = (niveau >= 10000) ? 'none' : '';

    // Splits-kaarten updaten op basis van standaard geselecteerd type
    _updateSplitsKaarten();

    // Bij niveau <= 100: enkel 'zonder' en 'naar-tiental' tonen, rest verbergen
    const alleenTiental = niveau <= 100;
    ['naar-honderdtal','beide'].forEach(val => {
      const chip = document.querySelector(`[name="brug"][value="${val}"]`)?.closest('.radio-chip');
      if (chip) chip.style.display = alleenTiental ? 'none' : '';
    });
    // Bij niveau ≤ 100: brug-sub verbergen, hoofd-brug naar 'zonder' resetten indien nodig
    if (alleenTiental) {
      const rijSub = document.getElementById('rij-brug-sub');
      if (rijSub) rijSub.style.display = 'none';
    }

    // Aanvullen: enkel tot 100. Compenseren: tot 100 én tot 1000 (optellen)
    const chipComp = document.getElementById('chip-compenseren');
    const chipAanv = document.getElementById('chip-aanvullen');

    // Aanvullen: verbergen boven 100
    if (chipAanv) {
      const verbergAanv = niveau <= 20 || (niveau > 100 && niveau < 1000);
      chipAanv.style.display = verbergAanv ? 'none' : '';
      if (verbergAanv) {
        const cb = chipAanv.querySelector('input');
        if (cb) cb.checked = false;
        chipAanv.classList.remove('geselecteerd');
        const vb = chipAanv.querySelector('.vink-box');
        if (vb) vb.textContent = '';
        const rijAanv = document.getElementById('rij-aanvullen');
        if (rijAanv) rijAanv.style.display = 'none';
      }
    }

    // Compenseren: beschikbaar tot 100 (optellen+aftrekken) en tot 1000 (enkel optellen)
    if (chipComp) {
      const verbergComp = niveau <= 20 || (niveau > 100 && niveau < 1000);
      chipComp.style.display = verbergComp ? 'none' : '';
      if (verbergComp) {
        const cb = chipComp.querySelector('input');
        if (cb) cb.checked = false;
        chipComp.classList.remove('geselecteerd');
        const vb = chipComp.querySelector('.vink-box');
        if (vb) vb.textContent = '';
        const rijComp = document.getElementById('rij-compenseren');
        if (rijComp) rijComp.style.display = 'none';
      }
    }

    // Transformeren: bij optellen én aftrekken, tot 100 of tot 1000
    const chipTransUI = document.getElementById('chip-transformeren');
    if (chipTransUI) {
      const verbergTrans = niveau <= 20 || (niveau > 100 && niveau < 1000);
      chipTransUI.style.display = verbergTrans ? 'none' : '';
      if (verbergTrans) {
        const cb = chipTransUI.querySelector('input');
        if (cb) cb.checked = false;
        chipTransUI.classList.remove('geselecteerd');
        const vb = chipTransUI.querySelector('.vink-box');
        if (vb) vb.textContent = '';
        const rijTrans = document.getElementById('rij-transformeren');
        if (rijTrans) rijTrans.style.display = 'none';
      }
    }
  }

  /* ── Hulpmiddelen UI ────────────────────────────────────── */
  function _updateSchrijflijnenAantalUI(isTussenstappenTot20) {
    const rij = document.getElementById('rij-schrijflijnen-aantal');
    if (!rij) return;
    const titel = rij.querySelector(':scope > label');
    const groep = rij.querySelector('.radio-groep');
    if (titel) titel.textContent = isTussenstappenTot20 ? 'Vast: 3 schrijflijnen' : 'Aantal schrijflijnen';
    if (groep) groep.style.display = isTussenstappenTot20 ? 'none' : '';
    if (isTussenstappenTot20) {
      rij.querySelectorAll('[name="schrijflijnen-aantal"]').forEach(radio => {
        const gekozen = radio.value === '3';
        radio.checked = gekozen;
        radio.closest('.radio-chip')?.classList.toggle('geselecteerd', gekozen);
      });
    }
  }

  function _updateTot100HulpUI() {
    const kaart = document.getElementById('kaart-tot100-hulp');
    const niveau = Number(document.querySelector('[name="niveau"]:checked')?.value);
    const types = [...document.querySelectorAll('[name="types"]:checked')].map(c => c.value);
    const type = actieveBewerking === 'optellen' ? 'TE+TE' : 'TE-TE';
    const toon100 = ['optellen', 'aftrekken'].includes(actieveBewerking) && niveau === 100 &&
      ((_getBrugWaarde() === 'zonder' && types.length === 1 && types[0] === type) || (['optellen','aftrekken'].includes(actieveBewerking) && _getBrugWaarde() === 'met' && types.length > 0 && types.every(t => (actieveBewerking === 'optellen' ? ['TE+E','TE+TE'] : ['TE-E','TE-TE']).includes(t))));
    const cirkels = ['optellen','aftrekken'].includes(actieveBewerking) && [20,100,1000].includes(niveau);
    const brug1000 = niveau === 1000 && _getBrugWaarde() !== 'zonder' &&
      types.length > 0 && types.every(t => (actieveBewerking === 'optellen' ? ['HTE+E','HTE+T','HT+T'] : ['HTE-E','HTE-T','HT-T']).includes(t));
    const invullijn = ['optellen','aftrekken'].includes(actieveBewerking);
    const toon = toon100 || cirkels || brug1000 || invullijn;
    if(cirkels) document.getElementById('kaart-hulpmiddelen').style.display = 'block';
    document.querySelectorAll('#tot100-hulp option').forEach(o => {o.hidden = o.value === 'invullijn' ? !invullijn : o.value.includes('duizend-splits') ? !brug1000 : o.value === 'cirkelrekenen' ? !cirkels : o.value !== 'vakje' && (!toon100 || (_getBrugWaarde() === 'met' ? !o.value.includes('brug') : o.value.includes('brug'))); if(o.hidden && o.selected) document.getElementById('tot100-hulp').value='vakje';});
    const hoofd = document.getElementById('kaart-hulpmiddelen');
    const lijst = document.getElementById('cg-hulpmiddelen');
    if (kaart && lijst && !document.getElementById('tot100-hulp-opties')) {
      const select = document.getElementById('tot100-hulp');
      const opties = document.createElement('div'); opties.id = 'tot100-hulp-opties';
      const cirkelOpties = document.createElement('div');
      cirkelOpties.id = 'cirkel-opties';
      cirkelOpties.innerHTML = '<label><input id="cirkel-letters" type="checkbox"> Rangletters boven de cirkels</label><br><label><input id="cirkel-kleuren" type="checkbox"> Kleuren per rang</label><br><label><input id="cirkel-fiche" type="checkbox"> Hulpfiche op de pagina</label>';
      lijst.after(cirkelOpties);
      cirkelOpties.addEventListener('change', _updateTot100HulpUI);
      const sync = () => {
        cirkelOpties.hidden = select.value !== 'cirkelrekenen';
        opties.querySelectorAll('input').forEach(input => {
          input.checked = select.value === input.value;
          input.closest('label').classList.toggle('geselecteerd', input.checked);
        });
        document.getElementById('tot100-voorbeeld-rij').style.display = select.value === 'vakje' ? 'none' : 'block';
      };
      [...select.options].filter(o => o.value !== 'vakje').forEach(o => {
        const label = document.createElement('label');label.className='vink-chip';label.style.marginBottom='8px';
        const input = document.createElement('input');input.type='checkbox';input.value=o.value;
        const tekst = document.createElement('span');tekst.textContent=o.textContent.replace(/^Brug: /,'');
        label.append(input,tekst);
        const kaartje=document.createElement('div');kaartje.className='hulp-keuzerij';
        const voorbeeld=document.createElement('div');voorbeeld.className='hulp-voorbeeld-inhoud';
        const blok={niveau:100,brug:o.value.includes('brug')?'met':'zonder',bewerking:actieveBewerking,tot100Hulp:o.value};
        voorbeeld.innerHTML=Tot100Hulp.svg(blok,{vraag:o.value.includes('brug')?'37 + 29':'23 + 14'},true);
        kaartje.append(label,voorbeeld);opties.append(kaartje);
        input.addEventListener('change',()=>{
          select.value=input.checked?input.value:'vakje';
          if(input.checked) document.querySelectorAll('[name="hulpmiddelen"]:checked').forEach(cb=>cb.closest('.vink-chip')?.click());
          sync();
        });
      });
      lijst.append(opties);
      lijst.after(document.getElementById('tot100-voorbeeld-rij'));
      lijst.addEventListener('click',event=>{
        if(event.target.closest('#tot100-hulp-opties'))return;
        if(event.target.closest('[id^="chip-"]')){select.value='vakje';sync();}
      });
      kaart.style.display='none';
    }
    if(kaart) kaart.style.display = toon ? 'block' : 'none';
    // De oude kaart bewaart alleen de interne selectie; de keuzes staan in één lijst.
    if(kaart) {kaart.style.visibility='hidden';kaart.style.height='0';kaart.style.padding='0';kaart.style.margin='0';kaart.style.border='0';kaart.style.overflow='hidden';}
    const opties = document.getElementById('tot100-hulp-opties');
    const cirkelOpties = document.getElementById('cirkel-opties');
    if(cirkelOpties) cirkelOpties.hidden = !toon || document.getElementById('tot100-hulp').value !== 'cirkelrekenen';
    if(opties) {
      opties.style.display=toon?'':'none';
      opties.querySelectorAll('label').forEach(label=>{
        const input=label.querySelector('input');
        const option=[...document.getElementById('tot100-hulp').options].find(o=>o.value===input.value);
        label.parentElement.style.display=option.hidden?'none':'';
        const mode=input.value;const min=actieveBewerking==='aftrekken';
        label.parentElement.querySelector('.hulp-voorbeeld-inhoud').innerHTML=mode==='invullijn' ? Tot100Hulp.svg({tot100Hulp:mode},{vraag:min?'9 − 4 =':'4 + 5 =',antwoord:min?5:9}) : mode.includes('duizend-splits') ? Tot100Hulp.svg({tot100Hulp:mode},{vraag:types[0]?.endsWith('T') ? (min?'523 − 90':'566 + 50') : (min?'653 − 6':'326 + 5')},true) : mode==='cirkelrekenen' ? Tot100Hulp.svg({niveau,tot100Hulp:mode,cirkelLetters:document.getElementById('cirkel-letters')?.checked,cirkelKleuren:document.getElementById('cirkel-kleuren')?.checked},{vraag:_getBrugWaarde()==='zonder' ? (min ? (niveau===20?'16 − 4':niveau===100?'54 − 32':'432 − 121') : (niveau===20?'13 + 4':niveau===100?'35 + 24':'234 + 352')) : min ? (niveau===20?'13 − 8':niveau===100?'54 − 38':'432 − 147') : (niveau===20?'8 + 7':niveau===100?'35 + 27':'234 + 357')},true) : Tot100Hulp.svg({niveau:100,brug:mode.includes('brug')?'met':'zonder',bewerking:actieveBewerking,tot100Hulp:mode},{vraag:mode.includes('brug')?(min?'63 − 29':'37 + 29'):(min?'57 − 23':'23 + 14')},true);
        input.checked=document.getElementById('tot100-hulp').value===input.value;
        label.classList.toggle('geselecteerd',input.checked);
      });
    }
    if (!toon) {
      const keuze = document.getElementById('tot100-hulp');
      if (keuze) keuze.value = 'vakje';
      const rij = document.getElementById('tot100-voorbeeld-rij');
      if (rij) rij.style.display = 'none';
      const vb = document.getElementById('tot100-voorbeeld');
      if (vb) vb.checked = false;
    }
  }

  function _updateHulpmiddelenUI(brug) {
    _updateTot100HulpUI();
    const kaart = document.getElementById('kaart-hulpmiddelen');
    if (!kaart) return;

    // Hulpmiddelen zijn niet van toepassing bij splitsen
    if (actieveBewerking === 'splitsingen') { kaart.style.display = 'none'; return; }

    const niveau = parseInt(document.querySelector('[name="niveau"]:checked')?.value || 20);
    const isBrug = ['naar-tiental','naar-honderdtal','beide','met','gemengd','naar-duizendtal'].includes(brug);
    Tot20Hulp.update(actieveBewerking, niveau, brug);
    const isZonderTot1000 = brug === 'zonder' && niveau >= 1000;
    const isTussenstappenTot20 = brug === 'zonder' && niveau === 20 && actieveBewerking === 'aftrekken';
    _updateSchrijflijnenAantalUI(isTussenstappenTot20);
    if (niveau < 20 && !['optellen','aftrekken'].includes(actieveBewerking)) { kaart.style.display = 'none'; return; }

    // Toon bij brug (alle niveaus) of bij zonder+tot1000
    const toon = (document.getElementById('kaart-tot100-hulp')?.style.display === 'block' || isBrug || isZonderTot1000 || isTussenstappenTot20) && (actieveBewerking !== 'herken-brug');
    kaart.style.display = toon ? 'block' : 'none';

    if (!toon) {
      document.querySelectorAll('[name="hulpmiddelen"]').forEach(cb => {
        cb.checked = false;
        cb.closest('.vink-chip')?.classList.remove('geselecteerd');
        const vb = cb.closest('.vink-chip')?.querySelector('.vink-box');
        if (vb) vb.textContent = '';
      });
      const rijPos = document.getElementById('rij-splitspositie');
      if (rijPos) rijPos.style.display = 'none';
      const rijAanv = document.getElementById('rij-aanvullen');
      if (rijAanv) rijAanv.style.display = 'none';
      const rijComp = document.getElementById('rij-compenseren');
      if (rijComp) rijComp.style.display = 'none';
      const rijTrans = document.getElementById('rij-transformeren');
      if (rijTrans) rijTrans.style.display = 'none';
      const rijLijnen = document.getElementById('rij-schrijflijnen-aantal');
      if (rijLijnen) rijLijnen.style.display = 'none';
    }

    // Bij zonder+tot1000: enkel splitsbeen tonen, rest verbergen
    const chipSplits    = document.getElementById('chip-splitsbeen');
    const chipLijnen    = document.getElementById('chip-schrijflijnen');
    const chipAanvullen = document.getElementById('chip-aanvullen');
    const chipComp      = document.getElementById('chip-compenseren');
    const chipTrans     = document.getElementById('chip-transformeren');

    if (isTussenstappenTot20) {
      if (chipSplits)    { chipSplits.style.display = 'none'; _resetChip(chipSplits, 'rij-splitspositie'); }
      if (chipLijnen)    chipLijnen.style.display = '';
      if (chipAanvullen) { chipAanvullen.style.display = 'none'; _resetChip(chipAanvullen, 'rij-aanvullen'); }
      if (chipComp)      { chipComp.style.display = 'none'; _resetChip(chipComp, 'rij-compenseren'); }
      if (chipTrans)     { chipTrans.style.display = 'none'; _resetChip(chipTrans, 'rij-transformeren'); }
    } else if (isZonderTot1000) {
      // Zonder brug: splitsbeen enkel tot 1000, niet bij hogere niveaus
      const isZonderBovén1000 = brug === 'zonder' && niveau > 1000;
      if (chipSplits)    {
        if (isZonderBovén1000) { chipSplits.style.display = 'none'; _resetChip(chipSplits, 'rij-splitspositie'); }
        else chipSplits.style.display = '';
      }
      if (chipLijnen)    chipLijnen.style.display    = '';
      if (chipAanvullen) { chipAanvullen.style.display = 'none'; _resetChip(chipAanvullen, 'rij-aanvullen'); }
      if (chipComp)      { chipComp.style.display      = 'none'; _resetChip(chipComp, 'rij-compenseren'); }
      if (chipTrans)     { chipTrans.style.display      = 'none'; _resetChip(chipTrans, 'rij-transformeren'); }
    } else if (isBrug) {
      // Alle chips zichtbaar (niveau-filter doet de rest)
      if (chipSplits) chipSplits.style.display = '';
      if (chipLijnen) chipLijnen.style.display = '';
    }

    // Splitspositie enkel bij aftrekken
    const rijPos = document.getElementById('rij-splitspositie');
    if (rijPos) rijPos.style.display = (toon && actieveBewerking === 'aftrekken' && !isTussenstappenTot20) ? 'block' : 'none';
  }

  function _resetChip(chip, rijId) {
    if (!chip) return;
    const cb = chip.querySelector('input');
    if (cb) cb.checked = false;
    chip.classList.remove('geselecteerd');
    const vb = chip.querySelector('.vink-box');
    if (vb) vb.textContent = '';
    const rij = document.getElementById(rijId);
    if (rij) rij.style.display = 'none';
  }

  /* ── Blok toevoegen ──────────────────────────────────────── */
  function voegTientallenToe(bewerking, niveau, aantalId) {
    const blok = Tientallen.maak(bewerking, niveau, Number(document.getElementById(aantalId).value));
    if (!blok) return false;
    bundelData.push(blok);
    Preview.render(bundelData);
    toonToast('✅ Oefeningen tot een tiental toegevoegd!');
    return true;
  }

  function voegBlokToe() {
    const niveau = parseInt(document.querySelector('[name="niveau"]:checked')?.value || 20);
    if (voegTientallenToe(actieveBewerking, niveau, 'inp-aantal')) return;
    const brug   = _getBrugWaarde();
    const types  = [...document.querySelectorAll('[name="types"]:checked')].map(c => c.value);
    const aantal = parseInt(document.getElementById('inp-aantal').value);
    const alleenEerst10 = types.length === 1 && types[0] === 'Maak eerst 10';

    if (types.length === 0) {
      toonToast('⚠️ Kies minstens één oefentype!', '#E74C3C');
      return;
    }

    const isHerken      = actieveBewerking === 'herken-brug';
    const isSplitsingen = actieveBewerking === 'splitsingen';
    const hulpmiddelen        = [...document.querySelectorAll('[name="hulpmiddelen"]:checked')].map(c => c.value)
                          .filter(h => {
                            // Splitsbeen niet toestaan bij zonder brug + niveau >= 10000
                            if (h === 'splitsbeen' && brug === 'zonder' && niveau >= 10000) return false;
                            return true;
                          });
    const hulpmiddelenZin = hulpmiddelen.some(h => Tot20Hulp.soorten[h]) ? 'Los op. Schrijf de splitsbenen.' :
                            hulpmiddelen.includes('aanvullen')     ? 'Los op door aan te vullen.' :
                            hulpmiddelen.includes('compenseren')   ? 'Reken uit door te compenseren.' :
                            hulpmiddelen.includes('transformeren') ? 'Reken uit door te transformeren.' : null;
    const zin    = document.getElementById('inp-opdrachtzin').value.trim() ||
                   hulpmiddelenZin ||
                   (alleenEerst10 ? 'Onderstreep eerst wat samen 10 is en reken dan uit.' :
                   actieveBewerking === 'aftrekken' ? 'Trek af.' : 'Reken vlug uit.');
    const splitspositie       = document.querySelector('[name="splitspositie"]:checked')?.value || 'aftrekker';
    const aanvullenVariant    = document.querySelector('[name="aanvullen-variant"]:checked')?.value || 'zonder-schema';
    const compenserenVariant  = document.querySelector('[name="compenseren-variant"]:checked')?.value || 'met-tekens';
    const transformerenVariant = document.querySelector('[name="transformeren-variant"]:checked')?.value || 'schema';
    const schrijflijnenAantal = hulpmiddelen.includes('schrijflijnen') && actieveBewerking === 'aftrekken' && niveau === 20
      ? 3
      : parseInt(document.querySelector('[name="schrijflijnen-aantal"]:checked')?.value || '2');
    const isTransformeren     = hulpmiddelen.includes('transformeren');
    const metVoorbeeld        = hulpmiddelen.some(h => Tot20Hulp.soorten[h])
      ? document.getElementById('tot20-voorbeeld').checked
      : hulpmiddelen.includes('schrijflijnen')
      ? (document.getElementById('cb-schrijflijnen-voorbeeld')?.checked || false)
      : isTransformeren
        ? (document.getElementById('cb-trans-voorbeeld')?.checked || false)
        : (document.getElementById('cb-metvoorbeeld')?.checked || false);
    const splitsVariant       = document.querySelector('[name="splits-variant"]:checked')?.value || 'afwisselend';
    const puntBewerking       = document.querySelector('[name="punt-bewerking"]:checked')?.value || 'optellen';
    const splitsConfig  = isSplitsingen ? _getSplitsConfig() : null;
    const wilGroot = types.some(t => t.includes('Groot'));
    // Bij groot splitshuis: gebruik de aparte getallenkeuze
    if(isSplitsingen&&!wilGroot&&!splitsConfig.getallen.length)return toonToast('Kies minstens één getal om te splitsen.');
    const grootGetallen = wilGroot ? _getGrootGetallen() : null;
    if (wilGroot && (!grootGetallen || grootGetallen.length === 0)) {
      toonToast('⚠️ Kies minstens één getal voor het groot splitshuis!', '#E74C3C');
      return;
    }
    const effectiefGetallen = wilGroot ? grootGetallen : splitsConfig?.getallen || null;
    const effectiefModus    = wilGroot ? 'specifiek' : splitsConfig?.mode || 'tot';
    const effectiefNiveau   = wilGroot ? Math.max(...grootGetallen) : (splitsConfig?.niveau || 10);
    // Bij groot splitshuis: aantal = aantal gekozen getallen
    const effectiefAantal   = wilGroot ? grootGetallen.length : aantal;

    const wilPunt        = types.some(t => t.includes('Punt'));
    const wilSplitsBrug  = wilPunt || types.some(t => t.includes('Klein') || (t.includes('Splitsbeen') && !t.includes('bewerkingen')) || t.includes('bewerkingen'));
    const effectiefBrug  = (isSplitsingen && wilSplitsBrug && effectiefNiveau > 10)
      ? _puntBrug
      : (isHerken || isSplitsingen) ? 'zonder' : brug;

    if(isHerken){
      const herken=Generator.maakBlok({bewerking:actieveBewerking,niveau:100,brug:'gemengd',oefeningstypes:types,aantalOefeningen:aantal,opdrachtzin:zin||BrugPrent.zin(),hulpmiddelen:[]});
      if(!herken)return toonToast('Kies minstens twee oefeningen.');
      herken.brugPrent=BrugPrent.keuze;herken.config.voorbeeld=document.querySelector('#brug-voorbeeld').checked;
      bundelData.push(herken);Preview.render(bundelData);toonToast('Brugoefeningen toegevoegd.');return;
    }
    const blok = Generator.maakBlok({
      tienraamStructuur: document.getElementById('tot20-structuur')?.value || 'twee',
      tot100Hulp: document.getElementById('tot100-hulp')?.value || 'vakje',
      cirkelLetters: !!document.getElementById('cirkel-letters')?.checked,
      cirkelFiche: !!document.getElementById('cirkel-fiche')?.checked,
      cirkelKleuren: !!document.getElementById('cirkel-kleuren')?.checked,
      tot100Voorbeeld: document.getElementById('tot100-voorbeeld')?.checked || false,
      bewerking: actieveBewerking,
      niveau:    (isHerken || isSplitsingen) ? (isSplitsingen ? effectiefNiveau : 100) : niveau,
      splitsGetallen: effectiefGetallen,
      splitsModus:    effectiefModus,
      oefeningstypes: types,
      brug:      effectiefBrug,
      aantalOefeningen: effectiefAantal,
      opdrachtzin: document.getElementById('tot100-hulp')?.value.includes('duizend-splits') ? (document.getElementById('tot100-hulp').value.startsWith('sprongen') ? 'Los op.\nTeken op de lege getallenlijn.\nSchrijf de tussenstappen.' : 'Los op met tussenstappen.') : document.getElementById('tot100-hulp')?.value.startsWith('sprongen-brug') ? 'Los op.\nGebruik de getallenlijn als je ze nodig hebt.' : document.getElementById('tot100-hulp')?.value.startsWith('brug-') ? 'Schrijf de tussenstappen en de som.' : zin,
      hulpmiddelen,
      splitspositie,
      aanvullenVariant,
      compenserenVariant,
      transformerenVariant,
      schrijflijnenAantal,
      metVoorbeeld,
      splitsVariant,
      puntBewerking,
      strategie: _getStrategie(),
    });

    if (!blok) {
      toonToast('⚠️ Te weinig oefeningen gevonden. Pas de instellingen aan.', '#E74C3C');
      return;
    }

    bundelData.push(blok);
    Preview.render(bundelData);
    toonToast(`✅ Blok toegevoegd! (${blok.oefeningen.length} oefeningen)`, '#27AE60');
  }

  /* ── Bewerkingen op preview ──────────────────────────────── */
  function verwijderBlok(id) {
    bundelData = bundelData.filter(b => b.id !== id);
    Preview.render(bundelData);
    toonToast('🗑 Blok verwijderd');
  }

  function verwijderOefening(blokId, idx) {
    const blok = bundelData.find(b => b.id === blokId);
    if (!blok) return;
    if (BlokKeuzes.eigen(blok) && blok.oefeningen.length === 1) return verwijderBlok(blokId);
    blok.oefeningen.splice(idx, 1);
    Preview.render(bundelData);
  }

  function voegDerdeToe(blok) {
    bundelData.push(blok);
    Preview.render(bundelData);
    toonToast('Oefeningen toegevoegd aan de bundel.');
  }

  function voegOefeningToe(blokId) {
    const blok = bundelData.find(b => b.id === blokId);
    if (!blok) return;
    if(blok.bewerking==='herken-brug'){
      const opties=HerkenBrugTot100.genereer({...blok.config,aantalOefeningen:32});
      const helft=blok.oefeningen.filter(o=>o.heeftBrug).length*2;
      const extra=opties.find(o=>o.heeftBrug===(helft<blok.oefeningen.length)&&!blok.oefeningen.some(v=>v.vraag===o.vraag));
      if(extra){blok.oefeningen.push(extra);Preview.render(bundelData);}
      return;
    }
    if (blok.config?.tientallen) {
      Tientallen.vul(blok, 1);
      Preview.render(bundelData);
      return;
    }

    if (blok.bewerking === 'derde') {
      if ((blok.config.eersteGraad ? EersteGraad : DerdeGraad).voegToe(blok)) Preview.render(bundelData);
      else toonToast('Geen andere oefening beschikbaar.');
      return;
    }
    if(blok.config?.getalbeelden){const kandidaten=Getalbeelden.maakBlok(blok.config,blok.bewerking,100).oefeningen;const nieuw=kandidaten.find(o=>!blok.oefeningen.some(v=>v.a===o.a&&v.b===o.b));if(nieuw){blok.oefeningen.push(nieuw);Preview.render(bundelData);}else toonToast('Geen nieuwe unieke oefening beschikbaar');return;}
    if(blok.config?.rekenverhalen){if(blok.oefeningen.length>=6){toonToast('Maximaal 6 verhaalprenten per blok');return;}const nieuw=Rekenverhalen.kiesPrenten(blok.niveau,blok.bewerking,1,blok.oefeningen.map(o=>o.id))[0];if(nieuw&&!blok.oefeningen.some(o=>o.id===nieuw.id)){blok.oefeningen.push({...nieuw});Preview.render(bundelData);}return;}
    if(blok.bewerking==='kommagetallen'){
      const teken=blok.config.bewerking==='aftrekken'?'-':'+';
      const sleutel=o=>o.rooster?o.sleutel:`${o.a}${teken}${o.b}`;
      const bestaand=new Set(blok.oefeningen.map(sleutel));
      const kandidaten=Kommagetallen.genereer({...blok.config,toonVoorbeeld:false,aantalOefeningen:12});
      const nieuw=kandidaten.find(o=>!bestaand.has(sleutel(o)));
      if(nieuw){blok.oefeningen.push(nieuw);Preview.render(bundelData);toonToast('➕ Oefening toegevoegd','#27AE60');}
      else toonToast('⚠️ Geen nieuwe unieke oefening beschikbaar','#E74C3C');
      return;
    }
    if(blok.bewerking==='breuken'){
      const bestaand=new Set(blok.oefeningen.map(o=>o.sleutel));
      let nieuw=null;
      for(let poging=0;poging<20&&!nieuw;poging++){
        const kandidaten=Breuken.genereer({...blok.config,aantalOefeningen:16});
        nieuw=kandidaten.find(o=>!bestaand.has(o.sleutel))||null;
      }
      if(nieuw){blok.oefeningen.push(nieuw);Preview.render(bundelData);toonToast('➕ Oefening toegevoegd','#27AE60');}
      else toonToast('⚠️ Geen nieuwe unieke oefening beschikbaar','#E74C3C');
      return;
    }
    if(blok.bewerking==='percentages'){
      const bestaand=new Set(blok.oefeningen.map(o=>o.sleutel));
      const kandidaten=Percentages.genereer({...blok.config,aantalOefeningen:20});
      const nieuw=kandidaten.find(o=>!bestaand.has(o.sleutel));
      if(nieuw){blok.oefeningen.push(nieuw);Preview.render(bundelData);toonToast('➕ Oefening toegevoegd','#27AE60');}
      else toonToast('⚠️ Geen nieuwe unieke oefening beschikbaar','#E74C3C');
      return;
    }

    // Rekentaal gaat via Generator.voegOefeningToe (zie generator.js)
    const gelukt = Generator.voegOefeningToe(blok);
    if (gelukt) {
      Preview.render(bundelData);
      toonToast('➕ Oefening toegevoegd', '#27AE60');
    } else {
      toonToast('⚠️ Geen nieuwe unieke oefening beschikbaar', '#E74C3C');
    }
  }

  function bewerkZin(blokId) {
    const blok = bundelData.find(b => b.id === blokId);
    if (!blok) return;
    Preview.toonZinEditor(blokId, blok.opdrachtzin);
  }

  function slaZinOp(blokId) {
    const blok = bundelData.find(b => b.id === blokId);
    if (!blok) return;
    const inp = document.getElementById(`zin-inp-${blokId}`);
    if (inp) blok.opdrachtzin = inp.value.trim() || blok.opdrachtzin;
    Preview.render(bundelData);
  }

  /* ── Hulpmiddel vinkje togglen ──────────────────────────── */
  function toggleHulpmiddel(label, waarde) {
    const cb = label.querySelector('input');
    const was = cb.checked;
    const hadTot20Hulp = [...document.querySelectorAll('[name="hulpmiddelen"]:checked')].some(c => Tot20Hulp.soorten[c.value]);
    if (!was) {
      const nieuw = !!Tot20Hulp.soorten[waarde];
      document.querySelectorAll('[name="hulpmiddelen"]:checked').forEach(andere => {
        if (andere !== cb && (nieuw || Tot20Hulp.soorten[andere.value])) {
          _resetChip(andere.closest('.vink-chip'), 'rij-' + andere.value);
        }
      });
    }
    cb.checked = !was;
    label.classList.toggle('geselecteerd', !was);
    label.querySelector('.vink-box').textContent = !was ? '\u2713' : '';

    if (waarde === 'splitsbeen') {
      const rijPos = document.getElementById('rij-splitspositie');
      const heeftAndereHulp = ['compenseren','transformeren','aanvullen'].some(h =>
        document.querySelector(`[name="hulpmiddelen"][value="${h}"]`)?.checked);
      if (rijPos) rijPos.style.display = (!was && actieveBewerking === 'aftrekken' && !heeftAndereHulp) ? 'block' : 'none';
    }
    // Als comp/trans/aanvullen uitgezet wordt: check of splitsbeen nu zichtbaar moet worden
    if (['compenseren','transformeren','aanvullen'].includes(waarde) && was) {
      const splitsbeenActief = document.querySelector('[name="hulpmiddelen"][value="splitsbeen"]')?.checked;
      const rijPos = document.getElementById('rij-splitspositie');
      if (rijPos && splitsbeenActief && actieveBewerking === 'aftrekken') {
        const nogAndereHulp = ['compenseren','transformeren','aanvullen'].filter(h => h !== waarde)
          .some(h => document.querySelector(`[name="hulpmiddelen"][value="${h}"]`)?.checked);
        rijPos.style.display = nogAndereHulp ? 'none' : 'block';
      }
    }
    if (waarde === 'schrijflijnen') {
      const rijAantal = document.getElementById('rij-schrijflijnen-aantal');
      if (rijAantal) rijAantal.style.display = !was ? 'block' : 'none';
      const isTussenstappenTot20 = actieveBewerking === 'aftrekken' &&
        parseInt(document.querySelector('[name="niveau"]:checked')?.value || 20) === 20;
      _updateSchrijflijnenAantalUI(isTussenstappenTot20);
      const uitleg = document.getElementById('tussenstappen-tot20-uitleg');
      const rijVoorbeeld = document.getElementById('rij-schrijflijnen-voorbeeld');
      if (uitleg) uitleg.style.display = (!was && isTussenstappenTot20) ? 'block' : 'none';
      if (rijVoorbeeld) rijVoorbeeld.style.display = (!was && isTussenstappenTot20) ? 'block' : 'none';
      if (was) {
        const voorbeeld = document.getElementById('cb-schrijflijnen-voorbeeld');
        if (voorbeeld) voorbeeld.checked = false;
        document.getElementById('chip-schrijflijnen-voorbeeld')?.classList.remove('geselecteerd');
        const vink = document.querySelector('#chip-schrijflijnen-voorbeeld .vink-box');
        if (vink) vink.textContent = '';
      }
    }
    if (waarde === 'aanvullen') {
      const rijAanvullen = document.getElementById('rij-aanvullen');
      if (rijAanvullen) rijAanvullen.style.display = !was ? 'block' : 'none';
      const rijPos = document.getElementById('rij-splitspositie');
      if (rijPos && !was) rijPos.style.display = 'none';
      const niveau = parseInt(document.querySelector('[name="niveau"]:checked')?.value || 20);
      _updateTypesUI(niveau, _getBrugWaarde(), true);
    }
    if (waarde === 'compenseren') {
      const rijComp = document.getElementById('rij-compenseren');
      if (rijComp) rijComp.style.display = !was ? 'block' : 'none';
      const rijPos = document.getElementById('rij-splitspositie');
      if (rijPos && !was) rijPos.style.display = 'none';
      _updateBrugSubUI(!was);
      const niveau = parseInt(document.querySelector('[name="niveau"]:checked')?.value || 20);
      _updateTypesUI(niveau, _getBrugWaarde(), true);
    }
    if (waarde === 'transformeren') {
      const rijTrans = document.getElementById('rij-transformeren');
      if (rijTrans) rijTrans.style.display = !was ? 'block' : 'none';
      const rijPos = document.getElementById('rij-splitspositie');
      if (rijPos && !was) rijPos.style.display = 'none';
      const niveau = parseInt(document.querySelector('[name="niveau"]:checked')?.value || 100);
      _updateTypesUI(niveau, _getBrugWaarde(), true);
    }
    if (hadTot20Hulp || Tot20Hulp.soorten[waarde]) {
      _updateTypesUI(Number(document.querySelector('[name="niveau"]:checked')?.value || 20), _getBrugWaarde(), true);
      const positie = document.getElementById('rij-splitspositie');
      if (positie && Tot20Hulp.soorten[waarde] && !was) positie.style.display = 'none';
    }
    _updateOpdrachtzin();
  }

  /* ── Splits: niveau en specifieke getallen ───────────────── */
  // Toont de juiste kaarten op basis van gekozen oefeningstypes bij splitsingen
  function _updateSplitsKaarten() {
    if (actieveBewerking !== 'splitsingen') return;
    const gekozen = [...document.querySelectorAll('#cg-types input:checked')].map(c => c.value);
    const wilKleinOfBeen = gekozen.some(t => t.includes('Klein') || (t.includes('Splitsbeen') && !t.includes('bewerkingen')));
    const wilBewerkingen = gekozen.some(t => t.includes('bewerkingen'));
    const wilPunt        = gekozen.some(t => t.includes('Punt'));
    const wilGroot       = gekozen.some(t => t.includes('Groot'));

    const toonNiveau   = wilKleinOfBeen || wilBewerkingen || wilPunt;
    const toonVariant  = wilKleinOfBeen || wilBewerkingen;
    const toonPuntBrug = (wilPunt || wilKleinOfBeen || wilBewerkingen) && _splitsTot > 10;

    document.getElementById('kaart-splits-variant').style.display = toonVariant  ? 'block' : 'none';
    document.getElementById('kaart-punt-bewerking').style.display = wilPunt ? 'block' : 'none';
    document.getElementById('kaart-splits-niveau').style.display  = toonNiveau   ? 'block' : 'none';
    document.getElementById('kaart-groot-getallen').style.display = wilGroot     ? 'block' : 'none';
    const kb = document.getElementById('kaart-punt-brug');
    if (kb) kb.style.display = toonPuntBrug ? 'block' : 'none';
    const ra = document.getElementById('rij-aantal');
    if (ra) ra.style.display = wilGroot ? 'none' : 'block';
  }

  // Groot splitshuis getallenkeuze
  let _grootGetallen = []; // standaard niets aangevinkt

  function toggleGrootGetal(label, getal) {
    const cb  = label.querySelector('input');
    const was = cb.checked;
    cb.checked = !was;
    label.classList.toggle('geselecteerd', !was);
    label.querySelector('.vink-box').textContent = !was ? '✓' : '';
    if (!was) {
      if (!_grootGetallen.includes(getal)) _grootGetallen.push(getal);
    } else {
      _grootGetallen = _grootGetallen.filter(g => g !== getal);
    }
  }

  function _getGrootGetallen() {
    return [..._grootGetallen].sort((a, b) => a - b);
  }
 let _splitsMode     = 'tot';
 let _splitsTot      = 5;
 let _splitsGetallen = [];  // extra geselecteerde getallen bovenop "tot"

  function selecteerSplitsNiveau(mode, waarde, el) {
  _splitsMode = 'combi';
  _splitsTot  = waarde;

  document.querySelectorAll('[name="splits-niveau"]').forEach(r =>
    r.closest('.radio-chip')?.classList.remove('geselecteerd'));
  el.classList.add('geselecteerd');

  const maxN = _splitsGetallen.length > 0
    ? Math.max(waarde, ..._splitsGetallen)
    : waarde;

  _updateTypesUI(maxN, 'zonder');
  _updateSplitsKaarten();
}

  let _puntBrug = 'zonder';
  function selecteerPuntBrug(waarde, el) {
    _puntBrug = waarde;
    document.querySelectorAll('[name="punt-brug"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
  }

  function toggleSplitsGetal(label, getal) {
  const cb  = label.querySelector('input');
  const was = cb.checked;
  cb.checked = !was;
  label.classList.toggle('geselecteerd', !was);
  label.querySelector('.vink-box').textContent = !was ? '✓' : '';

  if (!was) {
    if (!_splitsGetallen.includes(getal)) _splitsGetallen.push(getal);
  } else {
    _splitsGetallen = _splitsGetallen.filter(g => g !== getal);
  }

  _splitsMode = 'combi';

  const maxN = _splitsGetallen.length > 0
    ? Math.max(_splitsTot, ..._splitsGetallen)
    : _splitsTot;

  _updateTypesUI(maxN, 'zonder');
  _updateSplitsKaarten();
}

function _getSplitsConfig() {
  const los=document.getElementById('kaart-splits-niveau').dataset.splits==='los';
  const gecombineerd=los?[..._splitsGetallen].sort((a,b)=>a-b):Array.from({length:_splitsTot-2},(_,i)=>i+3);

  return {
    mode: 'specifiek',
    getallen: gecombineerd,
    niveau: gecombineerd.length ? Math.max(...gecombineerd) : _splitsTot
  };
}

  function toggleVoorbeeld(label) {
    const cb = label.querySelector('input');
    const was = cb.checked;
    cb.checked = !was;
    label.classList.toggle('geselecteerd', !was);
    label.querySelector('.vink-box').textContent = !was ? '\u2713' : '';
  }

  /* ── Tafels: tafelkeuze en types ────────────────────────── */
  let _tafelsKeuze = [2]; // standaard tafel van 2
  let _tafelPositie = 'vooraan';
  let _tafelMax = 10;

  function toggleTafel(label, tafel) {
    const cb  = label.querySelector('input');
    const was = cb.checked;
    cb.checked = !was;
    label.classList.toggle('geselecteerd', !was);
    label.querySelector('.vink-box').textContent = !was ? '✓' : '';
    if (!was) {
      if (!_tafelsKeuze.includes(tafel)) _tafelsKeuze.push(tafel);
    } else {
      _tafelsKeuze = _tafelsKeuze.filter(t => t !== tafel);
    }
  }

  function toggleTafelType(label, type) {
    const cb  = label.querySelector('input');
    const was = cb.checked;

    const breedTypes = ['Redeneren', 'Koppel'];
    const normalTypes = ['Vermenigvuldigen', 'Gedeeld door', 'Ontbrekende factor', 'Gemengd'];

    if (type === 'Gemengd') {
      // Gemengd: alle andere uitvinken
      document.querySelectorAll('#cg-tafels-types .vink-chip').forEach(l => {
        l.classList.remove('geselecteerd');
        l.querySelector('input').checked = false;
        l.querySelector('.vink-box').textContent = '';
      });
      cb.checked = true;
      label.classList.add('geselecteerd');
      label.querySelector('.vink-box').textContent = '✓';
    } else if (breedTypes.includes(type)) {
      // Redeneren / Koppel: alle andere types uitvinken (ze staan alleen)
      document.querySelectorAll('#cg-tafels-types .vink-chip').forEach(l => {
        l.classList.remove('geselecteerd');
        l.querySelector('input').checked = false;
        l.querySelector('.vink-box').textContent = '';
      });
      if (!was) {
        cb.checked = true;
        label.classList.add('geselecteerd');
        label.querySelector('.vink-box').textContent = '✓';
      }
    } else {
      // Normaal type: Redeneren/Koppel uitvinken als die aangevinkt waren
      document.querySelectorAll('#cg-tafels-types .vink-chip').forEach(l => {
        const v = l.querySelector('input').value;
        if (breedTypes.includes(v) || v === 'Gemengd') {
          l.classList.remove('geselecteerd');
          l.querySelector('input').checked = false;
          l.querySelector('.vink-box').textContent = '';
        }
      });
      cb.checked = !was;
      label.classList.toggle('geselecteerd', !was);
      label.querySelector('.vink-box').textContent = !was ? '✓' : '';
    }
  }

  function selecteerTafelMax(waarde, el) {
    _tafelMax = waarde;
    document.querySelectorAll('[name="tafel-max"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
  }

  function selecteerTafelPositie(waarde, el) {
    _tafelPositie = waarde;
    document.querySelectorAll('[name="tafel-positie"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
  }


  function verversTafelVoorbeelden() {
    const renderVoorbeelden=(hostId,blokken)=>{
      const host=document.getElementById(hostId);if(!host)return;
      host.innerHTML='';
      for(const blok of blokken){
        if(!blok.oefeningen.length)continue;
        const element=Preview.maakBlokElement(blok);
        const body=element.querySelector('.preview-blok-body');
        if(!body)continue;
        body.querySelectorAll('button').forEach(e=>e.remove());
        body.querySelectorAll('[id]').forEach(e=>e.removeAttribute('id'));
        const caption=document.createElement('p');caption.textContent=blok.voorbeeldNaam||'Voorbeeld van je keuze';host.appendChild(caption);
        const mini=document.createElement('div');mini.className='tafel-mini';mini.appendChild(body);host.appendChild(mini);
      }
      if(!host.childElementCount)host.textContent='Kies minstens één tafel en oefenvorm om een voorbeeld te zien.';
      const breedte=host.clientWidth||280;
      host.querySelectorAll('.preview-blok-body').forEach(el=>{el.style.width='680px';el.style.zoom=String(breedte/680);});
    };
    const basis={id:'tafel-keuzevoorbeeld',hulpmiddelen:[],brug:'zonder',niveau:20,config:{}};
    const t=_tafelsKeuze[0]||2;
    let voorbeelden=[];
    if(document.getElementById('tafel-oefenvorm').value==='vraagstukken') {
      for(const el of document.querySelectorAll('[name="tafel-vraagsoort"]:checked')){
        const soort=el.value;
        voorbeelden.push({...basis,bewerking:'tafels-aanvulling',config:{variant:'vraagstukken',antwoordzin:document.getElementById('tafel-antwoordzin').value},opdrachtzin:document.getElementById('inp-opdrachtzin-tafels').value,oefeningen:[TafelsAanvulling.verhalen(t,soort)[0]],voorbeeldNaam:soort==='vermenigvuldigen'?'Vermenigvuldigen':soort==='groepjes'?'Delen: groepjes maken':'Delen: eerlijk verdelen'});
      }
    } else {
      for(const el of document.querySelectorAll('#cg-tafels-types input:checked')){
        const types=el.value==='Gemengd'?['Vermenigvuldigen','Gedeeld door','Ontbrekende factor']:[el.value];
        for(const type of types)voorbeelden.push({...basis,bewerking:'tafels',opdrachtzin:document.getElementById('inp-opdrachtzin-tafels').value,voorbeeldNaam:type==='Gedeeld door'?'Delen':type,config:{oefeningstypes:[type]},oefeningen:Tafels.genereer({tafels:[t],tafelPositie:_tafelPositie,tafelMax:_tafelMax,oefeningstypes:[type],aantalOefeningen:1})});
      }
    }
    voorbeelden.forEach(b=>b.config.eersteVoorbeeld=document.getElementById('tafels-eerste-voorbeeld').checked);
    renderVoorbeelden('tafel-voorbeeld-oefenen',voorbeelden);
    const variant=document.getElementById('inzicht-oefenvorm').value;
    const c={modus:_inzichtModus,tafels:[..._inzichtTafel],maxUitkomst:_inzichtMaxUitkomst,tafelMax:_inzichtTafelMax,aantalOefeningen:1,emojiSet:_inzichtEmoji};
    let b={...basis,config:c,opdrachtzin:document.getElementById('inp-opdrachtzin-inzicht').value};
    if(variant!=='bestaand'){
      c.variant=variant;c.bewerking=_inzichtBewerking;
      b.bewerking='tafels-aanvulling';b.oefeningen=TafelsAanvulling.genereer(c);
    } else if(_inzichtType==='getallenlijn'&&_inzichtBewerking!=='delen-verdelen'){
      c.variant=_glVariantInzicht;c.positie=_glPositie;b.bewerking='tafels-getallenlijn';b.oefeningen=TafelsGetallenlijn.genereer(c);
    } else {
      c.inzichtType=_inzichtBewerking==='delen-verdelen'?_verdelenType:_inzichtBewerking==='vermenigvuldigen'?'groepjes':_inzichtBewerking;
      b.bewerking='tafels-inzicht';b.oefeningen=TafelsInzicht.genereer(c);
    }
    b.config.eersteVoorbeeld=document.getElementById('inzicht-eerste-voorbeeld').checked;
    renderVoorbeelden('tafel-voorbeeld-begrijpen',[b]);
  }

  function kiesTafelOefenvorm() {
    const vragen = document.getElementById('tafel-oefenvorm').value === 'vraagstukken';
    document.getElementById('tafel-vraagkeuzes').hidden = !vragen;
    ['#cg-tafels-types','[name="tafel-max"]','[name="tafel-positie"]'].forEach(sel => {
      document.querySelector(sel).closest('.config-kaart').style.display = vragen ? 'none' : '';
    });
    document.getElementById('inp-aantal-tafels').innerHTML = (vragen ? [3,6,12,18,0] : [8,10,12,16,20,24]).map(n => `<option value="${n}" ${n===(vragen?6:12)?'selected':''}>${n||'Alle beschikbare vraagstukken'}</option>`).join('');
    document.getElementById('inp-opdrachtzin-tafels').value = vragen ? TafelsAanvulling.opdrachten.vraagstukken : 'Reken de tafels.';
  }

  function _voegTafelAanvullingToe(config, opdrachtzin) {
    config.eersteVoorbeeld=document.getElementById(config.variant==='vraagstukken'?'tafels-eerste-voorbeeld':'inzicht-eerste-voorbeeld').checked;
    const oefeningen = TafelsAanvulling.genereer(config);
    if (!oefeningen.length) { toonToast('Geen oefeningen bij deze keuze. Kies een tafel, soort of groter bereik.', '#E74C3C'); return; }
    bundelData.push({id: `blok-tafel-aanvulling-${Date.now()}-${Math.random().toString(36).slice(2,7)}`, bewerking:'tafels-aanvulling', niveau:Math.max(...config.tafels)*10, hulpmiddelen:[], config, opdrachtzin, oefeningen});
    Preview.render(bundelData);
    toonToast(`${oefeningen.length} oefeningen toegevoegd.`, '#27AE60');
  }

  function kiesInzichtOefenvorm() {
    const sel=document.getElementById('inzicht-oefenvorm');
    const toegestaan=['vermenigvuldigen','delen-aftrekking'].includes(_inzichtBewerking);
    document.getElementById('inzicht-vorm-kaart').style.display=toegestaan?'':'none';
    for(const opt of sel.options) opt.hidden=opt.value==='tekenen'&&_inzichtBewerking!=='delen-aftrekking';
    if(!toegestaan || sel.selectedOptions[0].hidden) sel.value='bestaand';
    const aantalKeuze=document.getElementById('inp-aantal-inzicht');
    if(sel.value==='koppelen' && aantalKeuze.dataset.vorigeVorm!=='koppelen') {
      aantalKeuze.dataset.vorigAantal=aantalKeuze.value;
      aantalKeuze.value='1';
    } else if(sel.value!=='koppelen' && aantalKeuze.dataset.vorigeVorm==='koppelen') {
      aantalKeuze.value=aantalKeuze.dataset.vorigAantal||'4';
    }
    aantalKeuze.dataset.vorigeVorm=sel.value;
    const nieuw=sel.value!=='bestaand';
    document.getElementById('inzicht-type-normaal').closest('.config-kaart').style.display=nieuw?'none':'';
    document.getElementById('inzicht-emoji-kaart').style.display=nieuw?'none':(_inzichtBewerking==='delen-verdelen'?(_verdelenType==='verdelen-emoji'?'':'none'):(_inzichtType==='afbeeldingen'?'':'none'));
    document.getElementById('inzicht-gl-kaart').style.display=!nieuw&&_inzichtBewerking!=='delen-verdelen'&&_inzichtType==='getallenlijn'?'':'none';
    document.getElementById('inp-opdrachtzin-inzicht').value=_defaultZinInzicht();
  }

  function voegTafelBlokToe() {
    const tafels = [..._tafelsKeuze].sort((a, b) => a - b);
    if (tafels.length === 0) {
      toonToast('⚠️ Kies minstens één tafel!', '#E74C3C');
      return;
    }
    if (document.getElementById('tafel-oefenvorm').value === 'vraagstukken') {
      const soorten=[...document.querySelectorAll('[name="tafel-vraagsoort"]:checked')].map(c=>c.value);
      if(!soorten.length){toonToast('Kies minstens één soort vraagstukken.','#E74C3C');return;}
      _voegTafelAanvullingToe({variant:'vraagstukken', tafels, soorten, antwoordzin:document.getElementById('tafel-antwoordzin').value, aantalOefeningen:Number(document.getElementById('inp-aantal-tafels').value)}, document.getElementById('inp-opdrachtzin-tafels').value.trim() || TafelsAanvulling.opdrachten.vraagstukken);
      return;
    }
    const types = [...document.querySelectorAll('#cg-tafels-types input:checked')].map(c => c.value);
    if (types.length === 0) {
      toonToast('⚠️ Kies minstens één oefentype!', '#E74C3C');
      return;
    }
    const aantal = parseInt(document.getElementById('inp-aantal-tafels').value);
    const zin    = document.getElementById('inp-opdrachtzin-tafels').value.trim() || 'Reken de tafels.';

    const blok = Generator.maakBlok({
      bewerking: 'tafels',
      niveau: Math.max(...tafels) * 10,
      oefeningstypes: types,
      brug: 'zonder',
      aantalOefeningen: aantal,
      opdrachtzin: zin,
      hulpmiddelen: [],
      tafels,
      tafelPositie: _tafelPositie,
      tafelMax: _tafelMax,
    });

    if (!blok) {
      toonToast('⚠️ Te weinig oefeningen gevonden. Pas de instellingen aan.', '#E74C3C');
      return;
    }

    blok.config.eersteVoorbeeld=document.getElementById('tafels-eerste-voorbeeld').checked;
    bundelData.push(blok);
    Preview.render(bundelData);
    toonToast(`✅ Tafelblok toegevoegd! (${blok.oefeningen.length} oefeningen)`, '#27AE60');
  }

  /* ── Tafels inzicht ─────────────────────────────────────── */
  let _inzichtBewerking  = 'vermenigvuldigen';
  let _inzichtType       = 'afbeeldingen';
  let _inzichtModus      = 'per-tafel';
  let _inzichtTafel      = [2];
  let _inzichtTafelMax   = 5;
  let _inzichtMaxUitkomst = 24;
  let _inzichtEmoji      = 'afwisselend';
  let _glVariantInzicht  = 'getekend';
  let _verdelenType      = 'verdelen-emoji'; // actief weergave-type bij eerlijk verdelen

  function _defaultZinInzicht() {
    const vorm=document.getElementById('inzicht-oefenvorm')?.value;
    if(vorm && vorm!=='bestaand')return TafelsAanvulling.opdrachten[vorm];
    if (_inzichtType === 'getallenlijn') {
      if (_glVariantInzicht === 'delen-getekend')      return 'Kijk naar de getallenlijn. Schrijf de herhaalde aftrekking en de deling.';
      if (_glVariantInzicht === 'delen-zelf')          return 'Teken de sprongen op de getallenlijn. Schrijf de herhaalde aftrekking en de deling.';
      if (_glVariantInzicht === 'delen-rest-getekend') return 'Kijk naar de getallenlijn. Schrijf de deling met rest.';
      if (_glVariantInzicht === 'delen-rest-zelf')     return 'Teken de sprongen op de getallenlijn. Schrijf de deling met rest.';
      if (_glVariantInzicht === 'zelf')                return 'Teken de sprongen op de getallenlijn. Schrijf de vermenigvuldiging.';
      return 'Kijk naar de getallenlijn. Schrijf de herhaalde optelling en de vermenigvuldiging.';
    }
    if (_inzichtBewerking === 'delen-aftrekking') return 'Schrijf de herhaalde aftrekking en de deling.';
    if (_inzichtBewerking === 'delen-rest')       return 'Verdeel de afbeeldingen in groepen. Schrijf de deling met rest.';
    if (_inzichtBewerking === 'delen-verdelen')   return 'Verdeel eerlijk. Vul in.';
    return 'Schrijf de herhaalde optelling en de vermenigvuldiging.';
  }

  function selecteerInzichtBewerking(waarde, el) {
    _inzichtBewerking = waarde;
    kiesInzichtOefenvorm();
    document.querySelectorAll('[name="inzicht-bewerking"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
    // Toon juiste weergave-knoppen
    const isVerdelen = waarde === 'delen-verdelen';
    document.getElementById('inzicht-type-normaal').style.display = isVerdelen ? 'none' : '';
    document.getElementById('inzicht-type-verdelen').style.display = isVerdelen ? '' : 'none';
    // Bij verdelen: emoji-kaart tonen (splitshuis/100veld hebben geen emoji-keuze nodig)
    if (isVerdelen) {
      const emojiKaart = document.getElementById('inzicht-emoji-kaart');
      if (emojiKaart) emojiKaart.style.display = _verdelenType === 'verdelen-emoji' ? 'block' : 'none';
      document.getElementById('inzicht-gl-kaart').style.display = 'none';
    } else {
      document.getElementById('inzicht-emoji-kaart').style.display = _inzichtType === 'afbeeldingen' ? 'block' : 'none';
      document.getElementById('inzicht-gl-kaart').style.display    = _inzichtType === 'getallenlijn'  ? 'block' : 'none';
      _filterGlVarianten(waarde);
    }
    kiesInzichtOefenvorm();
  }

  function _filterGlVarianten(bewerking) {
    const GROEP_MAP = {
      'vermenigvuldigen': 'verm',
      'delen-aftrekking': 'deel',
      'delen-rest':       'rest',
    };
    const STANDAARD = {
      'verm': 'getekend',
      'deel': 'delen-getekend',
      'rest': 'delen-rest-getekend',
    };
    const groep = GROEP_MAP[bewerking];
    if (!groep) return;
    const chips = document.querySelectorAll('#rg-gl-variant-inzicht label[data-groep]');
    chips.forEach(chip => {
      chip.style.display = chip.dataset.groep === groep ? '' : 'none';
      chip.classList.remove('geselecteerd');
    });
    // Selecteer automatisch de standaardvariant voor deze groep
    const standaard = STANDAARD[groep];
    const eersteChip = document.querySelector(`#rg-gl-variant-inzicht label[data-groep="${groep}"]`);
    if (eersteChip) {
      eersteChip.classList.add('geselecteerd');
      const radio = eersteChip.querySelector('input[type=radio]');
      if (radio) radio.checked = true;
      selecteerGlVariantInzicht(standaard, eersteChip);
    }
  }

  function selecteerVerdelenType(waarde, el) {
    _verdelenType = waarde;
    document.querySelectorAll('[name="inzicht-type-vd"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
    // Emoji-kaart alleen tonen bij afbeeldings-variant
    const emojiKaart = document.getElementById('inzicht-emoji-kaart');
    if (emojiKaart) emojiKaart.style.display = waarde === 'verdelen-emoji' ? 'block' : 'none';
  }

  function selecteerInzichtType(waarde, el) {
    _inzichtType = waarde;
    document.querySelectorAll('[name="inzicht-type"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
    document.getElementById('inzicht-emoji-kaart').style.display = waarde === 'afbeeldingen' ? 'block' : 'none';
    document.getElementById('inzicht-gl-kaart').style.display    = waarde === 'getallenlijn'  ? 'block' : 'none';
    if (waarde === 'getallenlijn') _filterGlVarianten(_inzichtBewerking);
    document.getElementById('inp-opdrachtzin-inzicht').value = _defaultZinInzicht();
  }

  function selecteerGlVariantInzicht(waarde, el) {
    _glVariantInzicht = waarde;
    document.querySelectorAll('[name="gl-variant-inzicht"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
    const positieRij = document.getElementById('gl-positie-rij-inzicht');
    if (positieRij) positieRij.style.display = waarde === 'zelf' ? 'block' : 'none';
    document.getElementById('inp-opdrachtzin-inzicht').value = _defaultZinInzicht();
  }

  function selecteerInzichtModus(waarde, el) {
    _inzichtModus = waarde;
    document.querySelectorAll('[name="inzicht-modus"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
    document.getElementById('inzicht-per-tafel').style.display  = waarde === 'per-tafel'   ? 'block' : 'none';
    document.getElementById('inzicht-tot-uitkomst').style.display = waarde === 'tot-uitkomst' ? 'block' : 'none';
  }

  function selecteerInzichtTafel(waarde, el) {
    const idx = _inzichtTafel.indexOf(waarde);
    if (idx === -1) {
      _inzichtTafel.push(waarde);
      el.classList.add('geselecteerd');
    } else {
      if (_inzichtTafel.length === 1) return; // altijd minstens 1
      _inzichtTafel.splice(idx, 1);
      el.classList.remove('geselecteerd');
    }
  }

  function selecteerInzichtTafelMax(waarde, el) {
    _inzichtTafelMax = waarde;
    document.querySelectorAll('[name="inzicht-tafel-max"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
  }

  function selecteerInzichtMaxUitkomst(waarde, el) {
    _inzichtMaxUitkomst = waarde;
    document.querySelectorAll('[name="inzicht-max-uitkomst"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
  }

  function selecteerInzichtEmoji(waarde, el) {
    _inzichtEmoji = waarde;
    document.querySelectorAll('[name="inzicht-emoji"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
  }

  function voegInzichtBlokToe() {
    const eersteVoorbeeld=document.getElementById('inzicht-eerste-voorbeeld').checked;
    const aantal = parseInt(document.getElementById('inp-aantal-inzicht').value);
    const zin    = document.getElementById('inp-opdrachtzin-inzicht').value.trim() || _defaultZinInzicht();

    const variant=document.getElementById('inzicht-oefenvorm').value;
    if(variant!=='bestaand') {
      _voegTafelAanvullingToe({variant,bewerking:_inzichtBewerking,tafels:_inzichtModus==='per-tafel'?[..._inzichtTafel]:Array.from({length:9},(_,i)=>i+2),modus:_inzichtModus,maxUitkomst:_inzichtMaxUitkomst,tafelMax:_inzichtTafelMax,aantalOefeningen:aantal},zin);
      return;
    }
    // ── Getallenlijn ─────────────────────────────────────────
    if (_inzichtType === 'getallenlijn' && _inzichtBewerking !== 'delen-verdelen') {
      const oefeningen = TafelsGetallenlijn.genereer({
        modus:            _inzichtModus,
        tafels:           _inzichtTafel,
        maxUitkomst:      _inzichtMaxUitkomst,
        tafelMax:         _inzichtTafelMax,
        aantalOefeningen: aantal,
        variant:          _glVariantInzicht,
        positie:          _glPositie,
      });
      if (!oefeningen || oefeningen.length === 0) {
        toonToast('⚠️ Geen oefeningen gevonden. Pas de instellingen aan.', '#E74C3C');
        return;
      }
      bundelData.push({
        id:           `blok-gl-${Date.now()}`,
        bewerking:    'tafels-getallenlijn',
        subtype:      _glVariantInzicht,
        niveau:       Math.max(..._inzichtTafel) * _inzichtTafelMax,
        opdrachtzin:  zin,
        hulpmiddelen: [],
        oefeningen,
        config: { eersteVoorbeeld, modus: _inzichtModus, tafels: _inzichtTafel, tafelMax: _inzichtTafelMax,
                  maxUitkomst: _inzichtMaxUitkomst, variant: _glVariantInzicht },
      });
      Preview.render(bundelData);
      toonToast(`✅ Getallenlijn toegevoegd! (${oefeningen.length} oefeningen)`, '#27AE60');
      return;
    }

    // ── Eerlijk verdelen ──────────────────────────────────────
    if (_inzichtBewerking === 'delen-verdelen') {
      const inzichtType = _verdelenType; // 'verdelen-emoji' | 'verdelen-splitshuis' | 'verdelen-100veld'
      const oefeningen = TafelsInzicht.genereer({
        modus:            _inzichtModus,
        tafels:           _inzichtTafel,
        maxUitkomst:      _inzichtMaxUitkomst,
        tafelMax:         _inzichtTafelMax,
        aantalOefeningen: aantal,
        emojiSet:         _inzichtEmoji,
        inzichtType,
      });
      if (!oefeningen || oefeningen.length === 0) {
        toonToast('⚠️ Geen oefeningen gevonden. Pas de instellingen aan.', '#E74C3C');
        return;
      }
      bundelData.push({
        id:           `blok-inzicht-${Date.now()}-${bundelData.length + 1}`,
        bewerking:    'tafels-inzicht',
        subtype:      inzichtType,
        niveau:       Math.max(..._inzichtTafel) * (_inzichtTafelMax || 5),
        brug:         'zonder',
        opdrachtzin:  zin,
        hulpmiddelen: [],
        oefeningen,
        config: { eersteVoorbeeld, modus: _inzichtModus, tafels: _inzichtTafel, tafelMax: _inzichtTafelMax,
                  maxUitkomst: _inzichtMaxUitkomst, emojiSet: _inzichtEmoji,
                  aantalOefeningen: aantal, inzichtType },
      });
      Preview.render(bundelData);
      toonToast(`✅ Verdeel-blok toegevoegd! (${oefeningen.length} oefeningen)`, '#27AE60');
      return;
    }

    // ── Afbeeldingen: vermenigvuldigen, delen-aftrekking of delen-rest ─
    const isDeelAftr = _inzichtBewerking === 'delen-aftrekking';
    const isDeelRest = _inzichtBewerking === 'delen-rest';
    const inzichtType = isDeelAftr ? 'delen-aftrekking' : isDeelRest ? 'delen-rest' : 'groepjes';
    const oefeningen = TafelsInzicht.genereer({
      modus:            _inzichtModus,
      tafels:           _inzichtTafel,
      maxUitkomst:      _inzichtMaxUitkomst,
      tafelMax:         _inzichtTafelMax,
      aantalOefeningen: aantal,
      emojiSet:         _inzichtEmoji,
      inzichtType,
    });
    if (!oefeningen || oefeningen.length === 0) {
      toonToast('⚠️ Geen oefeningen gevonden. Pas de instellingen aan.', '#E74C3C');
      return;
    }
    bundelData.push({
      id:           `blok-inzicht-${Date.now()}-${bundelData.length + 1}`,
      bewerking:    'tafels-inzicht',
      subtype:      inzichtType,
      niveau:       Math.max(..._inzichtTafel) * (_inzichtTafelMax || 5),
      brug:         'zonder',
      opdrachtzin:  zin,
      hulpmiddelen: [],
      oefeningen,
      config: { eersteVoorbeeld, modus: _inzichtModus, tafels: _inzichtTafel, tafelMax: _inzichtTafelMax,
                maxUitkomst: _inzichtMaxUitkomst, emojiSet: _inzichtEmoji,
                aantalOefeningen: aantal, inzichtType },
    });
    Preview.render(bundelData);
    toonToast(`✅ ${isDeelRest ? 'Deelblok (rest)' : isDeelAftr ? 'Deelblok' : 'Inzichtblok'} toegevoegd! (${oefeningen.length} oefeningen)`, '#27AE60');
  }

  /* ── Preview en PDF ──────────────────────────────────────── */
  function genereerPreview() {
    Preview.render(bundelData);
    toonToast('✅ Preview bijgewerkt');
  }

  function _toonPdfVoortgang(titel) {
    const overlay = document.getElementById('pdf-progress-overlay');
    document.getElementById('pdf-progress-titel').textContent = titel;
    document.getElementById('pdf-progress-vulling').style.width = '0%';
    document.getElementById('pdf-progress-status').textContent = 'PDF voorbereiden…';
    document.getElementById('pdf-progress-percentage').textContent = '0%';
    overlay.classList.add('zichtbaar');
    overlay.setAttribute('aria-hidden', 'false');
  }
  function _updatePdfVoortgang(procent, status) {
    const waarde = Math.max(0, Math.min(100, Math.round(procent || 0)));
    document.getElementById('pdf-progress-vulling').style.width = `${waarde}%`;
    document.getElementById('pdf-progress-percentage').textContent = `${waarde}%`;
    if (status) document.getElementById('pdf-progress-status').textContent = status;
  }
  function _verbergPdfVoortgang() {
    const overlay = document.getElementById('pdf-progress-overlay');
    overlay.classList.remove('zichtbaar');
    overlay.setAttribute('aria-hidden', 'true');
  }
let versie=0,timer,bezig=false,geldig=false;
function statusPdf(tekst,ok=false){
 geldig=ok;
 document.getElementById('ontdek-pagina-status').textContent=tekst;
 document.getElementById('btn-pdf').disabled=!ok||bezig;
}
function controleerLengte(){
 const nr=++versie;
 clearTimeout(timer);
 statusPdf(bundelData.length?'Pagina’s tellen…':'Maximaal 3 pagina’s per bundel');
 if(!bundelData.length)return;
 timer=setTimeout(async()=>{
  try{
   const n=await PdfEngine.telPaginas(bundelData.slice(),document.getElementById('bundel-titel').value.trim()||'Rekenbundel');
   if(nr===versie)statusPdf(n>3?n+' pagina’s · verkort je bundel tot 3 pagina’s':n+' van 3 pagina’s · PDF zonder watermerk',n>0&&n<=3);
  }catch(e){if(nr===versie)statusPdf('Tellen mislukt. Klik op Genereer preview om opnieuw te tellen.');console.error(e)}
 },450);
}
window.OntdekPagesChanged=controleerLengte;
document.getElementById('bundel-titel').addEventListener('input',controleerLengte);
async function _maakPdf(metAntwoorden){
 if(metAntwoorden || bezig || !geldig || !bundelData.length)return;
 bezig=true;
 const knop=document.getElementById('btn-pdf');
 knop.disabled=true;
 _toonPdfVoortgang('PDF voorbereiden');
 try{
  await PdfEngine.genereer(bundelData.slice(),document.getElementById('bundel-titel').value.trim()||'Rekenbundel',false,_updatePdfVoortgang);
  toonToast('Werkblad gedownload.');
 }catch(e){toonToast(e.message,'#af3445')}
 finally{_verbergPdfVoortgang();bezig=false;knop.disabled=!geldig}
}

  async function downloadPDF() { return _maakPdf(false); }
  async function downloadSleutel() { return _maakPdf(true); }

  /* ── Initialisatie ───────────────────────────────────────── */
  function init() {
    _updateTypesUI(20, 'zonder');
    _updateHulpmiddelenUI(_getBrugWaarde());
    Preview.render(bundelData);


  }

  /* ── Tafels getallenlijn ─────────────────────────────────── */
  let _glVariant     = 'getekend';
  let _glModus       = 'per-tafel';
  let _glTafel       = 2;
  let _glTafelMax    = 5;
  let _glMaxUitkomst = 30;
  let _glPositie     = 'vooraan';

  function selecteerGlVariant(waarde, el) {
    _glVariant = waarde;
    document.querySelectorAll('[name="gl-variant"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
    const positieRij = document.getElementById('gl-positie-rij');
    if (positieRij) positieRij.style.display = waarde === 'zelf' ? 'block' : 'none';
  }

  function selecteerGlPositie(waarde, el) {
    _glPositie = waarde;
    document.querySelectorAll('[name="gl-positie"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
  }

  function selecteerGlModus(waarde, el) {
    _glModus = waarde;
    document.querySelectorAll('[name="gl-modus"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
    document.getElementById('gl-per-tafel').style.display    = waarde === 'per-tafel'    ? 'block' : 'none';
    document.getElementById('gl-tot-uitkomst').style.display = waarde === 'tot-uitkomst' ? 'block' : 'none';
  }

  function selecteerGlTafel(waarde, el) {
    _glTafel = waarde;
    document.querySelectorAll('[name="gl-tafel"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
  }

  function selecteerGlTafelMax(waarde, el) {
    _glTafelMax = waarde;
    document.querySelectorAll('[name="gl-tafel-max"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
  }

  function selecteerGlMaxUitkomst(waarde, el) {
    _glMaxUitkomst = waarde;
    document.querySelectorAll('[name="gl-max-uitkomst"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
  }

  function voegGlBlokToe() {
    const aantal = parseInt(document.getElementById('inp-aantal-gl').value) || 4;
    const zin    = document.getElementById('inp-opdrachtzin-gl').value.trim()
                   || (_glVariant === 'getekend'
                       ? 'Kijk naar de getallenlijn. Schrijf de herhaalde optelling en de vermenigvuldiging.'
                       : 'Teken de sprongen op de getallenlijn. Schrijf de vermenigvuldiging.');

    const oefeningen = TafelsGetallenlijn.genereer({
      modus:            _glModus,
      tafel:            _glTafel,
      maxUitkomst:      _glMaxUitkomst,
      tafelMax:         _glTafelMax,
      aantalOefeningen: aantal,
      variant:          _glVariant,
    });

    if (!oefeningen || oefeningen.length === 0) {
      toonToast('⚠️ Geen oefeningen gevonden. Pas de instellingen aan.', '#E74C3C');
      return;
    }

    const blok = {
      id:          `blok-gl-${Date.now()}`,
      bewerking:   'tafels-getallenlijn',
      subtype:     _glVariant,
      niveau:      _glTafel * _glTafelMax,
      opdrachtzin: zin,
      hulpmiddelen: [],
      oefeningen,
      config: { modus: _glModus, tafel: _glTafel, tafelMax: _glTafelMax,
                maxUitkomst: _glMaxUitkomst, variant: _glVariant, aantalOefeningen: aantal },
    };

    bundelData.push(blok);
    Preview.render(bundelData);
    toonToast(`✅ Getallenlijn toegevoegd! (${oefeningen.length} oefeningen)`, '#27AE60');
  }


  /* ══════════════════════════════════════════════════════════════
     CIJFEREN
     ══════════════════════════════════════════════════════════════ */

  let _cijferBewerking      = 'optellen';
  let _cijferBereik         = 100;
  let _cijferBrug           = 'beide';
  let _cijferTafels         = [2, 3, 4, 5];
  let _cijferVermPositie    = 'tafel-links';
  let _cijferVermType       = 'TxE';       // T×E, TE×E, beide
  let _cijferVermBrug       = 'zonder';    // zonder, E, T, ET, met
  let _cijferDeelType       = 'TE:E';      // TE÷E (uitbreidbaar)
  let _cijferDeelRest       = 'nee';       // nee = zonder rest
  let _cijferKommaType      = 'Et_plus_Et'; // Et_plus_Et, Et_min_Et, Et_gemengd
  let _cijferKommaBrug      = 'beide';     // beide, met, zonder
  let _cijferInvulling      = 'ingevuld';
  let _cijferStartpijl      = true;
  let _cijferSchatting      = false;

  function cijferZin() {
    const som = {
      optellen: 'Tel cijferend op.',
      aftrekken: 'Trek cijferend af.',
      gemengd: 'Let op het teken. Tel op of trek af.',
      vermenigvuldigen: 'Vermenigvuldig cijferend.',
      delen: _cijferDeelRest === 'ja' ? 'Maak de staartdelingen. Noteer ook de rest.' : 'Maak de staartdelingen.',
      komma: 'Zet de komma’s onder elkaar. ' + (_cijferKommaType === 'Et_plus_Et' ? 'Tel op.' : _cijferKommaType === 'Et_min_Et' ? 'Trek af.' : 'Tel op of trek af.')
    };
    return (_cijferSchatting ? 'Schat eerst. ' : '') + som[_cijferBewerking];
  }
  const eigenCijferZinnen = new Map();
  function wisselCijferKeuze(wijzig) {
    const invoer = document.getElementById('inp-opdrachtzin-cijferen');
    const sleutel = () => _cijferBewerking === 'komma' ? _cijferKommaType : _cijferBewerking;
    const tekst = invoer.value.trim();
    if (tekst && tekst !== cijferZin()) eigenCijferZinnen.set(sleutel(), tekst);
    else eigenCijferZinnen.delete(sleutel());
    wijzig();
    invoer.value = eigenCijferZinnen.get(sleutel()) || cijferZin();
  }
  function selecteerCijferBewerking(waarde, el) {
    wisselCijferKeuze(() => { _cijferBewerking = waarde; });
    document.querySelectorAll('[name="cijfer-bewerking"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');

    const isKeer    = waarde === 'vermenigvuldigen';
    const isDeel    = waarde === 'delen';
    const isKomma   = waarde === 'komma';
    const isPlusMin = !isKeer && !isDeel && !isKomma;
    const isAftrek  = waarde === 'aftrekken';

    const kaartBereik   = document.getElementById('kaart-cijfer-bereik');
    const kaartBrug     = document.getElementById('kaart-cijfer-brug');
    const kaartVerm     = document.getElementById('kaart-cijfer-verm');
    const kaartDeel     = document.getElementById('kaart-cijfer-deel');
    const kaartKomma    = document.getElementById('kaart-cijfer-komma');
    const chipBrugNul   = document.getElementById('chip-brug-over-nul');

    if (kaartBereik) kaartBereik.style.display = isPlusMin ? 'block' : 'none';
    if (kaartBrug)   kaartBrug.style.display   = isPlusMin ? 'block' : 'none';
    if (kaartVerm)   kaartVerm.style.display   = isKeer    ? 'block' : 'none';
    if (kaartDeel)   kaartDeel.style.display   = isDeel    ? 'block' : 'none';
    if (kaartKomma)  kaartKomma.style.display  = isKomma   ? 'block' : 'none';
    // "Brug over nul" enkel zichtbaar bij aftrekken
    if (chipBrugNul) chipBrugNul.style.display = isAftrek  ? '' : 'none';

  }

  function selecteerCijferVermType(waarde, el) {
    _cijferVermType = waarde;
    document.querySelectorAll('[name="cijfer-verm-type"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    if (el) el.classList.add('geselecteerd');
  }

  function selecteerCijferVermBrug(waarde, el) {
    _cijferVermBrug = waarde;
    document.querySelectorAll('[name="cijfer-verm-brug"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    if (el) el.classList.add('geselecteerd');
  }

  function selecteerCijferBereik(waarde, el) {
    _cijferBereik = parseInt(waarde);
    ['cijfer-bereik', 'cijfer-bereik-t'].forEach(naam => {
      document.querySelectorAll(`[name="${naam}"]`).forEach(r =>
        r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    });
    if (el) el.classList.add('geselecteerd');
  }

  function selecteerCijferBrug(waarde, el) {
    _cijferBrug = waarde;
    document.querySelectorAll('[name="cijfer-brug"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    if (el) el.classList.add('geselecteerd');
  }

  function toggleCijferTafel(el, tafel) {
    const cb  = el.querySelector('input[type="checkbox"]');
    const box = el.querySelector('.vink-box');
    const idx = _cijferTafels.indexOf(tafel);
    if (idx === -1) {
      _cijferTafels.push(tafel);
      el.classList.add('geselecteerd');
      if (box) box.textContent = '✓';
      if (cb)  cb.checked = true;
    } else {
      if (_cijferTafels.length <= 1) return;
      _cijferTafels.splice(idx, 1);
      el.classList.remove('geselecteerd');
      if (box) box.textContent = '';
      if (cb)  cb.checked = false;
    }
  }

  function selecteerCijferVermPositie(waarde, el) {
    _cijferVermPositie = waarde;
    document.querySelectorAll('[name="cijfer-verm-positie"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    if (el) el.classList.add('geselecteerd');
  }

  function selecteerCijferInvulling(waarde, el) {
    _cijferInvulling = waarde;
    document.querySelectorAll('[name="cijfer-invulling"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    if (el) el.classList.add('geselecteerd');
  }

  function selecteerCijferStartpijl(waarde, el) {
    _cijferStartpijl = waarde;
    document.querySelectorAll('[name="cijfer-startpijl"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    if (el) el.classList.add('geselecteerd');
  }

  function selecteerCijferSchatting(waarde, el) {
    wisselCijferKeuze(() => { _cijferSchatting = waarde; });
    document.querySelectorAll('[name="cijfer-schatting"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    if (el) el.classList.add('geselecteerd');
  }

  function selecteerCijferKommaType(waarde, el) {
    wisselCijferKeuze(() => { _cijferKommaType = waarde; });
    document.querySelectorAll('[name="cijfer-komma-type"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    if (el) el.classList.add('geselecteerd');
  }

  function selecteerCijferKommaBrug(waarde, el) {
    _cijferKommaBrug = waarde;
    document.querySelectorAll('[name="cijfer-komma-brug"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    if (el) el.classList.add('geselecteerd');
  }

  function selecteerCijferDeelType(waarde, el) {
    _cijferDeelType = waarde;
    document.querySelectorAll('[name="cijfer-deel-type"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    if (el) el.classList.add('geselecteerd');
  }

  function selecteerCijferDeelRest(waarde, el) {
    wisselCijferKeuze(() => { _cijferDeelRest = waarde; });
    document.querySelectorAll('[name="cijfer-deel-rest"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    if (el) el.classList.add('geselecteerd');
  }

  function cijferInstellingen(){
    return {
        bewerking:             _cijferBewerking,
        bereik:                _cijferBereik,
        brug:                  _cijferBrug,
        tafels:                [..._cijferTafels],
        vermType:              _cijferVermType,
        vermBrug:              _cijferVermBrug,
        deelType:              _cijferDeelType,
        metRest:               _cijferDeelRest === 'ja',
        kommaType:             _cijferKommaType,
        kommaBrug:             _cijferKommaBrug,
        invulling:             _cijferInvulling,
        startpijl:             _cijferStartpijl,
        schatting:             _cijferSchatting,
        uitzicht: CijferKeuze.uitzicht, notatie:CijferNotatie.kies(),

    };
  }
  function voegCijferenBlokToe() {
    const aantal = parseInt(document.getElementById('inp-aantal-cijferen').value) || 12;
    const zin    = document.getElementById('inp-opdrachtzin-cijferen').value.trim()
                   || cijferZin();

    const config={...cijferInstellingen(),aantalOefeningen:aantal};
    const oefeningen=Cijferen.genereer(config);
    if (!oefeningen || oefeningen.length === 0) {
      toonToast('⚠️ Geen oefeningen gevonden. Pas de instellingen aan.', '#E74C3C');
      return;
    }

    const blok = {
      id:          `blok-cijferen-${Date.now()}`,
      bewerking:   'cijferen',
      subtype:     _cijferBewerking,
      niveau:      _cijferBereik,
      brug:        _cijferBrug,
      opdrachtzin: zin,
      hulpmiddelen: [],
      oefeningen,
      config,
    };

    bundelData.push(blok);
    Preview.render(bundelData);
    toonToast(`✅ Cijferblok toegevoegd! (${oefeningen.length} oefeningen)`, '#27AE60');
  }

  /* ── Rekentaal: blok toevoegen ─────────────────────────────── */
  /* ── Vraagstukken: blok toevoegen vanuit VraagstukkenModule ── */
  function voegGetalbeeldenBlokToe(blok) {
    bundelData.push(blok); Preview.render(bundelData);
    toonToast('Getalbeelden toegevoegd aan de bundel.');
  }
  function voegVraagstukBlokToe(blok) {
    bundelData.push(blok);
    Preview.render(bundelData);
    toonToast('✅ Vraagstuk toegevoegd aan bundel!', '#27AE60');
  }

  /* ── Rekentaal: blok toevoegen vanuit RekentaalModule ───────── */
  function voegHalverenBlokToe(blok) {
    bundelData.push(blok); Preview.render(bundelData);
    toonToast('Halveren en verdubbelen toegevoegd.');
  }
  function voegRekentaalBlokToe(blok) {
    bundelData.push(blok);
    Preview.render(bundelData);
    toonToast(`✅ Rekentaalblok toegevoegd! (${blok.oefeningen.length} oefeningen)`, '#7c3aed');
  }

  /* ══════════════════════════════════════════════════════════════
     SCHATTEND REKENEN
     ══════════════════════════════════════════════════════════════ */

  let _schattenType       = 'afronden';
  let _schattenNiveau     = 10000;
  let _schattenBewerking  = 'optellen';
  let _schattenAfronden   = 'H';

  function selecteerSchattenType(waarde, el) {
    _schattenType = waarde;
    document.querySelectorAll('[name="schatten-type"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    if (el) el.classList.add('geselecteerd');
    _updateSchattenUI();
    const zinInp = document.getElementById('inp-opdrachtzin-schatten');
    if (zinInp) zinInp.value = _defaultZinSchatten();
  }

  function selecteerSchattenNiveau(waarde, el) {
    _schattenNiveau = parseInt(waarde);
    document.querySelectorAll('[name="schatten-niveau"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    if (el) el.classList.add('geselecteerd');
    _updateSchattenAfrondenUI();
  }

  function _updateSchattenAfrondenUI() {
    const tot1000 = _schattenNiveau <= 1000;
    const chipT = document.getElementById('chip-schatten-T');
    const chipH = document.getElementById('chip-schatten-H');
    const chipD = document.getElementById('chip-schatten-D');
    const hint  = document.getElementById('schatten-afronden-hint');

    // Tot 1000: T en H zichtbaar, D verborgen
    // Tot 10000: H en D zichtbaar, T verborgen
    if (chipT) chipT.style.display = tot1000 ? '' : 'none';
    if (chipD) chipD.style.display = tot1000 ? 'none' : '';

    // Als huidige keuze niet meer geldig is: reset naar H
    if (tot1000 && _schattenAfronden === 'D') {
      _schattenAfronden = 'H';
      document.querySelectorAll('[name="schatten-afronden"]').forEach(r =>
        r.closest('.radio-chip')?.classList.remove('geselecteerd'));
      if (chipH) chipH.classList.add('geselecteerd');
    }
    if (!tot1000 && _schattenAfronden === 'T') {
      _schattenAfronden = 'H';
      document.querySelectorAll('[name="schatten-afronden"]').forEach(r =>
        r.closest('.radio-chip')?.classList.remove('geselecteerd'));
      if (chipH) chipH.classList.add('geselecteerd');
    }

    // Hint tekst aanpassen
    if (hint) {
      hint.textContent = tot1000
        ? 'Tot 1.000: afronden naar tiental (bv. 852 → 850) of honderdtal (bv. 852 → 900).'
        : 'Tot 10.000: afronden naar honderdtal of duizendtal.';
    }
  }

  function selecteerSchattenBewerking(waarde, el) {
    _schattenBewerking = waarde;
    document.querySelectorAll('[name="schatten-bewerking"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    if (el) el.classList.add('geselecteerd');
  }

  function selecteerSchattenAfronden(waarde, el) {
    _schattenAfronden = waarde;
    document.querySelectorAll('[name="schatten-afronden"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    if (el) el.classList.add('geselecteerd');
  }

  function _updateSchattenUI() {
    const isAfronden = _schattenType === 'afronden';
    const kaartBew = document.getElementById('kaart-schatten-bewerking');
    if (kaartBew) kaartBew.style.display = isAfronden ? 'none' : 'block';
    // Afronden-kaart: verborgen bij type 'afronden' (beide kolommen altijd getoond)
    const kaartAf = document.getElementById('kaart-schatten-afronden');
    if (kaartAf) kaartAf.style.display = isAfronden ? 'none' : 'block';
    // Pas opdrachtzin aan
    const zinInp = document.getElementById('inp-opdrachtzin-schatten');
    if (zinInp) zinInp.value = _defaultZinSchatten();
    _updateSchattenAfrondenUI();
  }

  function voegSchattenBlokToe() {
    const aantal = parseInt(document.getElementById('inp-aantal-schatten').value) || 4;
    const zin    = document.getElementById('inp-opdrachtzin-schatten').value.trim()
                   || _defaultZinSchatten();
    let oefeningen = [];

    if (_schattenBewerking === 'gemengd' && _schattenType !== 'afronden') {
      const aantalOpt = Math.ceil(aantal / 2);
      const aantalAft = aantal - aantalOpt;
      const fnMap = {
        'schatting-tabel':   Schatten.genereerSchattingTabel,
        'schatting-compact': Schatten.genereerSchattingCompact,
        'mogelijk':          Schatten.genereerMogelijk,
      };
      const fn = fnMap[_schattenType] || Schatten.genereerSchattingTabel;
      const opt = fn({ niveau: _schattenNiveau, bewerking: 'optellen', afrondenNaar: _schattenAfronden, aantalOefeningen: aantalOpt });
      const aft = fn({ niveau: _schattenNiveau, bewerking: 'aftrekken', afrondenNaar: _schattenAfronden, aantalOefeningen: aantalAft });
      const alle = [...opt, ...aft];
      for (let i = alle.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [alle[i], alle[j]] = [alle[j], alle[i]];
      }
      oefeningen = alle;
    } else if (_schattenType === 'afronden') {
      oefeningen = Schatten.genereerAfronden({ niveau: _schattenNiveau, aantalOefeningen: aantal });
    } else if (_schattenType === 'schatting-tabel') {
      oefeningen = Schatten.genereerSchattingTabel({ niveau: _schattenNiveau, bewerking: _schattenBewerking, afrondenNaar: _schattenAfronden, aantalOefeningen: aantal });
    } else if (_schattenType === 'schatting-compact') {
      oefeningen = Schatten.genereerSchattingCompact({ niveau: _schattenNiveau, bewerking: _schattenBewerking, afrondenNaar: _schattenAfronden, aantalOefeningen: aantal });
    } else if (_schattenType === 'mogelijk') {
      oefeningen = Schatten.genereerMogelijk({ niveau: _schattenNiveau, bewerking: _schattenBewerking, afrondenNaar: _schattenAfronden, aantalOefeningen: aantal });
    }

    if (!oefeningen || oefeningen.length === 0) {
      toonToast('⚠️ Geen oefeningen gevonden. Pas de instellingen aan.', '#E74C3C');
      return;
    }

    const blok = {
      id:          `blok-schatten-${Date.now()}`,
      bewerking:   'schatten',
      subtype:     _schattenType,
      niveau:      _schattenNiveau,
      opdrachtzin: zin,
      hulpmiddelen: [],
      oefeningen,
      config: {
        type:         _schattenType,
        niveau:       _schattenNiveau,
        bewerking:    _schattenBewerking,
        afrondenNaar: _schattenAfronden,
        aantalOefeningen: aantal,
      },
    };

    bundelData.push(blok);
    Preview.render(bundelData);
    toonToast(`✅ Schattingsblok toegevoegd! (${oefeningen.length} oefeningen)`, '#e8780a');
  }

  function _defaultZinSchatten() {
    if (_schattenType === 'afronden')        return 'Rond het getal af. Schrijf in de tabel.';
    if (_schattenType === 'mogelijk')        return 'Is het antwoord mogelijk? Controleer door schattend te rekenen.';
    if (_schattenType === 'schatting-tabel') return 'Maak bij elke oefening een goede schatting.';
    return 'Reken schattend uit.';
  }

  /* ══════════════════════════════════════════════════════════════
     GEMENGD OPTELLEN & AFTREKKEN
     ══════════════════════════════════════════════════════════════ */

  let _gemengdNiveau     = 100;
  let _gemengdBrug       = 'zonder';
  let _gemengdVerhouding = '50-50';

  function selecteerGemengdNiveau(waarde, el) {
    DerdeGraad.niveau('gemengd', Number(waarde));
    if (waarde >= 100000) {
      document.querySelectorAll('[name="gem-niveau"]').forEach(r =>
        r.closest('.radio-chip').classList.toggle('geselecteerd', r.closest('.radio-chip') === el));
      return;
    }
    _gemengdNiveau = waarde;
    document.querySelectorAll('[name="gem-niveau"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
    // Brug verbergen bij niveau ≤ 10 (geen brug mogelijk)
    const kaartBrug = document.getElementById('kaart-gem-brug');
    const kaartHulp = document.getElementById('kaart-gem-hulpmiddelen');
    if (kaartBrug) kaartBrug.style.display = waarde <= 10 ? 'none' : 'block';
    if (waarde <= 10) {
      if (kaartHulp) kaartHulp.style.display = 'none';
      _gemengdBrug = 'zonder';
    } else {
      // Subkeuze tonen/verbergen op basis van huidig hoofd-brug + nieuw niveau
      _updateGemengdBrugSubUI();
      _gemengdBrug = _getGemengdBrugWaarde();
    }
    _updateGemengdTypesUI();
  }

  function selecteerGemengdBrugHoofd(waarde, el) {
    document.querySelectorAll('[name="gem-brug-hoofd"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
    _updateGemengdBrugSubUI();
    _gemengdBrug = _getGemengdBrugWaarde();
    // Hulpmiddelen tonen bij met/beide brug
    const kaartHulp = document.getElementById('kaart-gem-hulpmiddelen');
    if (kaartHulp) kaartHulp.style.display = (waarde === 'met' || waarde === 'beide') ? 'block' : 'none';
    _updateGemengdTypesUI();
  }

  function selecteerGemengdBrugSub(waarde, el) {
    document.querySelectorAll('[name="gem-brug-sub"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
    _gemengdBrug = _getGemengdBrugWaarde();
    _updateGemengdTypesUI();
  }

  function _getGemengdBrugWaarde() {
    const hoofd = document.querySelector('[name="gem-brug-hoofd"]:checked')?.value || 'zonder';
    if (hoofd === 'zonder') return 'zonder';
    if (_gemengdNiveau >= 1000) {
      if (hoofd === 'beide') return 'gemengd';
      const sub = document.querySelector('[name="gem-brug-sub"]:checked')?.value || 'naar-tiental';
      return sub; // naar-tiental / naar-honderdtal / beide
    }
    // Tot 100: met = 'met', beide = 'gemengd'
    return hoofd === 'beide' ? 'gemengd' : 'met';
  }

  function _updateGemengdBrugSubUI() {
    const hoofd = document.querySelector('[name="gem-brug-hoofd"]:checked')?.value || 'zonder';
    const rijSub = document.getElementById('rij-gem-brug-sub');
    if (rijSub) rijSub.style.display = (_gemengdNiveau >= 1000 && hoofd === 'met') ? 'block' : 'none';
  }

  function selecteerGemengdVerhouding(waarde, el) {
    _gemengdVerhouding = waarde;
    document.querySelectorAll('[name="gem-verhouding"]').forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
  }

  function selecteerGemengdRadio(naam, waarde, el) {
    document.querySelectorAll(`[name="${naam}"]`).forEach(r =>
      r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
    const radio=el.querySelector('input');if(radio)radio.checked=true;
    GemengdHulp.update(_gemengdNiveau,_gemengdBrug);
  }

  function toggleGemengdHulpmiddel(label, waarde) {
    const cb  = label.querySelector('input');
    const was = cb.checked;
    cb.checked = !was;
    label.classList.toggle('geselecteerd', !was);
    label.querySelector('.vink-box').textContent = !was ? '✓' : '';
    if (waarde === 'schrijflijnen') {
      const rij = document.getElementById('rij-gem-schrijflijnen-aantal');
      if (rij) rij.style.display = !was ? 'block' : 'none';
    }
    if (waarde === 'splitsbeen') {
      const rij = document.getElementById('rij-gem-splitspositie');
      if (rij) rij.style.display = !was ? 'block' : 'none';
    }
  }

  function _vulTypesContainer(containerId, bewerking, niveau, brug) {
    const container = document.getElementById(containerId);
    if (!container) return;
    const brugVoor = niveau <= 100
      ? (brug === 'zonder' || brug === 'gemengd' ? brug : 'met')
      : brug;
    const types = Generator.getTypes(bewerking, niveau, brugVoor, GemengdHulp.extra()[bewerking].hulpmiddelen);
    container.innerHTML = '';

    // "Alles gemengd" chip eerst
    const labelGemengd = document.createElement('label');
    labelGemengd.className = 'vink-chip';
    labelGemengd.dataset.type = '__alles__';
    labelGemengd.innerHTML = `
      <span class="vink-box"></span>
      <input type="checkbox" value="__alles__" style="display:none">
      <span>Alles gemengd</span>`;
    labelGemengd.onclick = (e) => {
      e.preventDefault();
      const cb  = labelGemengd.querySelector('input');
      const was = cb.checked;
      // Alles gemengd: alle andere uitvinken
      container.querySelectorAll('.vink-chip').forEach(l => {
        l.classList.remove('geselecteerd');
        l.querySelector('input').checked = false;
        l.querySelector('.vink-box').textContent = '';
      });
      if (!was) {
        cb.checked = true;
        labelGemengd.classList.add('geselecteerd');
        labelGemengd.querySelector('.vink-box').textContent = '✓';
      }
    };
    container.appendChild(labelGemengd);

    // Individuele types (zonder Gemengd en Maak eerst 10)
    types.forEach(type => {
      if (type === 'Gemengd' || type === 'Maak eerst 10') return;
      const label = document.createElement('label');
      label.className = 'vink-chip';
      label.dataset.type = type;
      label.innerHTML = `
        <span class="vink-box"></span>
        <input type="checkbox" value="${type}" style="display:none">
        <span>${type}</span>`;
      label.onclick = (e) => {
        e.preventDefault();
        // Als "Alles gemengd" aan was: uitvinken
        const cbAlles = container.querySelector('[value="__alles__"]');
        if (cbAlles?.checked) {
          cbAlles.checked = false;
          labelGemengd.classList.remove('geselecteerd');
          labelGemengd.querySelector('.vink-box').textContent = '';
        }
        const cb  = label.querySelector('input');
        const was = cb.checked;
        cb.checked = !was;
        label.classList.toggle('geselecteerd', !was);
        label.querySelector('.vink-box').textContent = !was ? '✓' : '';
      };
      container.appendChild(label);
    });

    container.appendChild(labelGemengd);
    // Standaard: eerste type selecteren
    const eerste = container.querySelector('.vink-chip');
    if (eerste) eerste.click();
  }

  function _updateGemengdTypesUI() {
    const brug = _gemengdBrug;
    Tientallen.toon('gemengd', Number(_gemengdNiveau));
    GemengdHulp.update(_gemengdNiveau, brug);
    _vulTypesContainer('cg-gem-opt-types', 'optellen',  _gemengdNiveau, brug);
    _vulTypesContainer('cg-gem-aft-types', 'aftrekken', _gemengdNiveau, brug);
  }

  function _getGemengdTypes(containerId, alleTypes) {
    // Als "Alles gemengd" aangevinkt: geef alle types terug (zonder Gemengd/Maak eerst 10)
    const cbAlles = document.querySelector(`#${containerId} [value="__alles__"]`);
    if (cbAlles?.checked) { const types=alleTypes.filter(t => t !== 'Gemengd' && t !== 'Maak eerst 10'); return types.length ? types : ['Gemengd']; }
    return [...document.querySelectorAll(`#${containerId} input:checked`)].map(c => c.value);
  }

  function voegGemengdBlokToe() {
    if (voegTientallenToe('gemengd', Number(_gemengdNiveau), 'inp-aantal-gemengd')) return;
    const brugVoor = _gemengdNiveau <= 100
      ? (_gemengdBrug === 'zonder' || _gemengdBrug === 'gemengd' ? _gemengdBrug : 'met')
      : _gemengdBrug;
    const hulpPerBewerking = GemengdHulp.extra();
    const alleOpt = Generator.getTypes('optellen',  _gemengdNiveau, brugVoor, hulpPerBewerking.optellen.hulpmiddelen);
    const alleAft = Generator.getTypes('aftrekken', _gemengdNiveau, brugVoor, hulpPerBewerking.aftrekken.hulpmiddelen);

    const typesOpt = _getGemengdTypes('cg-gem-opt-types', alleOpt);
    const typesAft = _getGemengdTypes('cg-gem-aft-types', alleAft);
    if(!GemengdHulp.pastBijTypes(hulpPerBewerking.optellen.tot100Hulp, typesOpt) ||
       !GemengdHulp.pastBijTypes(hulpPerBewerking.aftrekken.tot100Hulp, typesAft)){
      toonToast('Kies voor dit hulpmiddel alleen HTE met E of T, of HT met T.', '#E74C3C');
      return;
    }
    if (typesOpt.length === 0) { toonToast('⚠️ Kies minstens één opteltype!', '#E74C3C'); return; }
    if (typesAft.length === 0) { toonToast('⚠️ Kies minstens één aftrekkingstype!', '#E74C3C'); return; }

    const hulpmiddelen       = [...document.querySelectorAll('[name="gem-hulpmiddelen"]:checked')].map(c => c.value);
    const schrijflijnenAantal = parseInt(document.querySelector('[name="gem-schrijflijnen-aantal"]:checked')?.value || '2');
    const splitspositie       = document.querySelector('[name="gem-splitspositie"]:checked')?.value || 'aftrekker';

    const aantal = parseInt(document.getElementById('inp-aantal-gemengd').value) || 16;
    const zin    = document.getElementById('inp-opdrachtzin-gemengd').value.trim()
                   || 'Kijk goed naar het teken. Reken uit.';

    const blok = Generator.maakGemengdBlok({
      hulpPerBewerking,
      niveau:           _gemengdNiveau,
      brug:             _gemengdBrug,
      typesOpt,
      typesAft,
      aantalOefeningen: aantal,
      opdrachtzin:      zin,
      verhouding:       _gemengdVerhouding,
      hulpmiddelen,
      schrijflijnenAantal,
      splitspositie,
    });
    if (!blok) { toonToast('⚠️ Te weinig oefeningen. Pas de instellingen aan.', '#E74C3C'); return; }
    bundelData.push(blok);
    Preview.render(bundelData);
    toonToast(`✅ Gemengd blok toegevoegd! (${blok.oefeningen.length} oefeningen)`, '#FF8C00');
  }

  function selecteerBreukRadio(naam, waarde, el) {
    document.querySelectorAll(`[name="${naam}"]`).forEach(r => {
      r.checked = r.value === waarde;
      r.closest('.radio-chip')?.classList.toggle('geselecteerd', r.checked);
    });
    if (naam === 'breuk-soort') {
      const inp = document.getElementById('inp-opdrachtzin-breuken');
      const werkvorm = document.getElementById('kaart-breuk-werkvorm');
      if (werkvorm) werkvorm.style.display = waarde === 'ongelijknamig' ? 'block' : 'none';
      const gemengdeWerkvorm = document.getElementById('kaart-gemengde-werkvorm');
      if (gemengdeWerkvorm) gemengdeWerkvorm.style.display = waarde === 'gemengde-getallen' ? 'block' : 'none';
      const gemengdeNoemers = document.getElementById('kaart-gemengde-noemers');
      if (gemengdeNoemers) gemengdeNoemers.style.display = waarde === 'gemengde-getallen' ? 'block' : 'none';
      const vermenigvuldigen = document.getElementById('kaart-breuk-vermenigvuldigen');
      if (vermenigvuldigen) vermenigvuldigen.style.display = waarde === 'vermenigvuldigen' ? 'block' : 'none';
      const bewerkingskaart = document.getElementById('kaart-breuk-bewerking');
      if (bewerkingskaart) bewerkingskaart.style.display = waarde === 'vermenigvuldigen' ? 'none' : 'block';
      if (inp) inp.value = waarde === 'ongelijknamig'
        ? 'Maak de breuken gelijknamig. Los daarna de bewerkingen op.'
        : waarde === 'gemengde-getallen'
          ? 'Maak de som. Schrijf de uitkomst als een gemengd getal.'
          : waarde === 'vermenigvuldigen'
            ? 'Los de vermenigvuldigingen op. Schrijf je antwoord in de eenvoudigste vorm.'
          : 'Los de bewerkingen met gelijknamige breuken op.';
    }
    if(naam==='breuk-vermenigvuldig-variant'){
      const zinnen={
        'van-getal':'Bereken de breuk van het getal. Noteer je tussenstappen.',
        'breuk-maal-getal':'Los de vermenigvuldigingen op.',
        'getal-maal-breuk':'Vermenigvuldig de breuken. Schrijf je uitkomst in de eenvoudigste vorm of als gemengd getal.',
        'gemengd-vermenigvuldigen':'Los de bewerkingen op. Schrijf je antwoord in de eenvoudigste vorm.',
        'verbinden':'Denk goed na. Werk uit. Verbind de oefeningen met de juiste oplossing.',
        'vraagstukken':'Teken het verdeelschema. Omring de juiste delen. Bereken en schrijf een antwoordzin.'
      };
      const inp=document.getElementById('inp-opdrachtzin-breuken');if(inp)inp.value=zinnen[waarde];
    }
    const soort=document.querySelector('[name="breuk-soort"]:checked')?.value;
    if(soort==='gemengde-getallen'&&(naam==='breuk-bewerking'||naam==='gemengde-variant')){
      const bewerking=document.querySelector('[name="breuk-bewerking"]:checked')?.value||'optellen';
      const variant=document.querySelector('[name="gemengde-variant"]:checked')?.value||'inkleuren';
      const inp=document.getElementById('inp-opdrachtzin-breuken');
      if(inp&&bewerking==='aftrekken')inp.value=variant==='zonder'
        ? 'Zoek het verschil. Je mag tussenstappen noteren.'
        : variant==='afbeelding'
          ? 'Kijk naar de afbeelding. Schrijf de aftrekking. Los op.'
          : 'Kleur de stroken juist in. Zoek het verschil.';
      else if(inp&&bewerking==='optellen')inp.value='Maak de som. Schrijf de uitkomst als een gemengd getal.';
    }
  }

  function voegBreukenBlokToe(keuze) {
    if(keuze?.soort==='vermenigvuldigen'){
      const {opdrachtzin,...config}=keuze;
      return voegBreukReeksToe(config,opdrachtzin);
    }
    const soort = document.querySelector('[name="breuk-soort"]:checked')?.value || 'gelijknamig';
    const bewerking = document.querySelector('[name="breuk-bewerking"]:checked')?.value || 'optellen';
    const variant = soort === 'ongelijknamig'
      ? (document.querySelector('[name="breuk-variant"]:checked')?.value || 'schema')
      : soort === 'gemengde-getallen'
        ? (document.querySelector('[name="gemengde-variant"]:checked')?.value || 'inkleuren')
        : soort === 'vermenigvuldigen'
          ? (document.querySelector('[name="breuk-vermenigvuldig-variant"]:checked')?.value || 'van-getal')
        : 'kort';
    const aantalOefeningen = parseInt(document.getElementById('inp-aantal-breuken')?.value || '6');
    const gemengdeNoemers = document.querySelector('[name="gemengde-noemers"]:checked')?.value || 'gemengd';
    const opdrachtzin = document.getElementById('inp-opdrachtzin-breuken')?.value.trim()
      || (soort === 'ongelijknamig' ? 'Maak de breuken gelijknamig. Los daarna de bewerkingen op.' : 'Los de bewerkingen op.');
    voegBreukReeksToe({soort,bewerking,variant,gemengdeNoemers,aantalOefeningen},opdrachtzin);
  }
  function voegBreukReeksToe(config,opdrachtzin){
    const oefeningen = Breuken.genereer(config);
    bundelData.push({ id: `blok-breuken-${Date.now()}`, bewerking: 'breuken', subtype: config.soort, niveau: 'breuken', opdrachtzin, hulpmiddelen: [], oefeningen, config });
    Preview.render(bundelData);
    toonToast(`Breukenblok toegevoegd! (${oefeningen.length} oefeningen)`, '#6f9f24');
  }

  function selecteerPercentageRadio(waarde,el){
    document.querySelectorAll('[name="percentage-variant"]').forEach(r=>{
      r.checked=r.value===waarde;r.closest('.radio-chip')?.classList.toggle('geselecteerd',r.checked);
    });
    const inp=document.getElementById('inp-opdrachtzin-percentages');
    if(inp)inp.value=waarde==='lange-breukstreep'
      ? 'Werk uit met behulp van de lange breukstreep.'
      : 'Bereken het percentage van het getal. Noteer je tussenstappen.';
  }

  function voegPercentageBlokToe(){
    const variant=document.querySelector('[name="percentage-variant"]:checked')?.value||'stappen';
    const aantalOefeningen=parseInt(document.getElementById('inp-aantal-percentages')?.value||'4');
    const opdrachtzin=document.getElementById('inp-opdrachtzin-percentages')?.value.trim()||'Bereken het percentage van het getal.';
    const oefeningen=Percentages.genereer({variant,aantalOefeningen});
    bundelData.push({id:`blok-percentages-${Date.now()}`,bewerking:'percentages',niveau:'percentages',opdrachtzin,hulpmiddelen:[],oefeningen,config:{variant,aantalOefeningen}});
    Preview.render(bundelData);toonToast(`Percentageblok toegevoegd! (${oefeningen.length} oefeningen)`,'#2b93ad');
  }

  function selecteerKommaRadio(naam,waarde,el){
    document.querySelectorAll(`[name="${naam}"]`).forEach(r=>{r.checked=r.value===waarde;r.closest('.radio-chip')?.classList.toggle('geselecteerd',r.checked);});
    if(naam==='komma-niveau'){
      if(waarde==='honderdste'&&['vermenigvuldigen','delen'].includes(document.querySelector('[name="komma-bewerking"]:checked')?.value)){
        const tiende=document.querySelector('[name="komma-niveau"][value="tiende"]');
        if(tiende)selecteerKommaRadio('komma-niveau','tiende',tiende.closest('.radio-chip'));
        return;
      }
      const honderdste=waarde==='honderdste';
      const kaartH=document.getElementById('kaart-komma-honderdste-vormen');
      const kaartHM=document.getElementById('kaart-komma-honderdste-met-vormen');
      const kaartHA=document.getElementById('kaart-komma-honderdste-aftrek-vormen');
      const kaartHAM=document.getElementById('kaart-komma-honderdste-aftrek-met-vormen');
      const kaartG=document.getElementById('kaart-komma-gemengd-vormen');
      if(honderdste){
        const aftrek=document.querySelector('[name="komma-bewerking"]:checked')?.value==='aftrekken';
        const huidigBrug=document.querySelector('[name="komma-brug"]:checked')?.value||'zonder';
        document.getElementById('kaart-komma-optelvormen').style.display='none';
        document.getElementById('kaart-komma-aftrekvormen').style.display='none';
        document.querySelector('.komma-strategie-keuze').style.display='none';
        document.querySelector('.komma-aftrek-rooster-keuze').style.display='none';
        if(kaartH)kaartH.style.display=aftrek?'none':'';
        if(kaartHM)kaartHM.style.display='none';
        if(kaartHA)kaartHA.style.display=aftrek?'':'none';
        if(kaartHAM)kaartHAM.style.display='none';
        if(kaartG)kaartG.style.display='none';
        document.getElementById('komma-brug-titel').textContent=`${aftrek?'Aftrekken':'Optellen'} tot op een honderdste`;
        const brugRadio=document.querySelector(`[name="komma-brug"][value="${huidigBrug}"]`);
        if(brugRadio)selecteerKommaRadio('komma-brug',huidigBrug,brugRadio.closest('.radio-chip'));
      }else{
        if(kaartH)kaartH.style.display='none';
        if(kaartHM)kaartHM.style.display='none';
        if(kaartHA)kaartHA.style.display='none';
        if(kaartHAM)kaartHAM.style.display='none';
        if(kaartG)kaartG.style.display='none';
        const huidig=document.querySelector('[name="komma-bewerking"]:checked')?.value||'optellen';
        const radio=document.querySelector(`[name="komma-bewerking"][value="${huidig}"]`);
        if(radio)selecteerKommaRadio('komma-bewerking',huidig,radio.closest('.radio-chip'));
      }
      return;
    }
    if(naam==='komma-bewerking'){
      const aftrek=waarde==='aftrekken';
      const bewerkingenGemengd=waarde==='gemengd';
      const vermenigvuldigen=waarde==='vermenigvuldigen';
      const delen=waarde==='delen';
      const kaartVermenigvuldigen=document.getElementById('kaart-komma-vermenigvuldigvormen');
      const kaartDelen=document.getElementById('kaart-komma-deelvormen');
      const honderdsteRadio=document.querySelector('[name="komma-niveau"][value="honderdste"]');
      if(honderdsteRadio)honderdsteRadio.disabled=vermenigvuldigen||delen;
      if(vermenigvuldigen){
        const niveauTiende=document.querySelector('[name="komma-niveau"][value="tiende"]');
        document.querySelectorAll('[name="komma-niveau"]').forEach(r=>{r.checked=r===niveauTiende;r.closest('.radio-chip')?.classList.toggle('geselecteerd',r.checked);});
        document.getElementById('kaart-komma-brug').style.display='none';
        document.getElementById('kaart-komma-optelvormen').style.display='none';
        document.getElementById('kaart-komma-aftrekvormen').style.display='none';
        document.getElementById('kaart-komma-gemengd-vormen').style.display='none';
        document.querySelector('.komma-strategie-keuze').style.display='none';
        document.querySelector('.komma-aftrek-rooster-keuze').style.display='none';
        if(kaartDelen)kaartDelen.style.display='none';
        if(kaartVermenigvuldigen)kaartVermenigvuldigen.style.display='';
        const radio=document.querySelector('[name="komma-variant"][value="vermenigvuldigen-haakjes"]');
        if(radio)selecteerKommaRadio('komma-variant','vermenigvuldigen-haakjes',radio.closest('.radio-chip'));
        return;
      }
      if(delen){
        const niveauTiende=document.querySelector('[name="komma-niveau"][value="tiende"]');
        document.querySelectorAll('[name="komma-niveau"]').forEach(r=>{r.checked=r===niveauTiende;r.closest('.radio-chip')?.classList.toggle('geselecteerd',r.checked);});
        document.getElementById('kaart-komma-brug').style.display='none';
        document.getElementById('kaart-komma-optelvormen').style.display='none';
        document.getElementById('kaart-komma-aftrekvormen').style.display='none';
        document.getElementById('kaart-komma-gemengd-vormen').style.display='none';
        document.querySelector('.komma-strategie-keuze').style.display='none';
        document.querySelector('.komma-aftrek-rooster-keuze').style.display='none';
        if(kaartVermenigvuldigen)kaartVermenigvuldigen.style.display='none';
        if(kaartDelen)kaartDelen.style.display='';
        const radio=document.querySelector('[name="komma-variant"][value="delen-haakjes"]');
        if(radio)selecteerKommaRadio('komma-variant','delen-haakjes',radio.closest('.radio-chip'));
        return;
      }
      if(kaartVermenigvuldigen)kaartVermenigvuldigen.style.display='none';
      if(kaartDelen)kaartDelen.style.display='none';
      if(bewerkingenGemengd){
        const huidigBrug=document.querySelector('[name="komma-brug"]:checked')?.value||'zonder';
        const brugRadio=document.querySelector(`[name="komma-brug"][value="${huidigBrug}"]`);
        if(brugRadio)selecteerKommaRadio('komma-brug',huidigBrug,brugRadio.closest('.radio-chip'));
        return;
      }
      if(document.querySelector('[name="komma-niveau"]:checked')?.value==='honderdste'){
        const huidigBrug=document.querySelector('[name="komma-brug"]:checked')?.value||'zonder';
        const brugRadio=document.querySelector(`[name="komma-brug"][value="${huidigBrug}"]`);
        if(brugRadio)selecteerKommaRadio('komma-brug',huidigBrug,brugRadio.closest('.radio-chip'));
        return;
      }
      document.getElementById('kaart-komma-brug').style.display='';
      document.getElementById('komma-brug-titel').textContent=aftrek?'Aftrekken tot op een tiende':'Optellen tot op een tiende';
      document.getElementById('komma-brug-icon').textContent=aftrek?'➖':'➕';
      const metChip=document.getElementById('komma-met-brug-chip');
      metChip?.classList.remove('radio-chip-nog-niet');
      metChip?.setAttribute('title','');
      const metRadio=document.querySelector('[name="komma-brug"][value="met"]');
      if(metRadio)metRadio.disabled=false;
      document.getElementById('kaart-komma-optelvormen').style.display=aftrek?'none':'';
      document.getElementById('kaart-komma-aftrekvormen').style.display=aftrek?'':'none';
      const roosterKeuze=document.querySelector('.komma-aftrek-rooster-keuze');
      if(roosterKeuze)roosterKeuze.style.display=aftrek?'':'none';
      const brugMet=document.querySelector('[name="komma-brug"]:checked')?.value==='met';
      document.querySelector('.komma-strategie-keuze').style.display=!aftrek&&brugMet?'':'none';
      const nieuw=aftrek?'aftrek-schijfjes':'kort';
      const radio=document.querySelector(`[name="komma-variant"][value="${nieuw}"]`);
      if(radio)selecteerKommaRadio('komma-variant',nieuw,radio.closest('.radio-chip'));
      return;
    }
    if(naam==='komma-brug'){
      const met=waarde==='met';
      const gemengd=waarde==='gemengd';
      const bewerking=document.querySelector('[name="komma-bewerking"]:checked')?.value||'optellen';
      const aftrek= bewerking==='aftrekken';
      const bewerkingenGemengd=bewerking==='gemengd';
      const toonGemengdeKaart=gemengd||bewerkingenGemengd;
      const honderdste=document.querySelector('[name="komma-niveau"]:checked')?.value==='honderdste';
      const kaartG=document.getElementById('kaart-komma-gemengd-vormen');
      if(honderdste){
        document.getElementById('kaart-komma-optelvormen').style.display='none';
        document.getElementById('kaart-komma-aftrekvormen').style.display='none';
        document.querySelector('.komma-strategie-keuze').style.display='none';
        document.querySelector('.komma-aftrek-rooster-keuze').style.display='none';
        document.getElementById('kaart-komma-honderdste-vormen').style.display=aftrek||met||toonGemengdeKaart?'none':'';
        document.getElementById('kaart-komma-honderdste-met-vormen').style.display=!aftrek&&met&&!toonGemengdeKaart?'':'none';
        document.getElementById('kaart-komma-honderdste-aftrek-vormen').style.display=aftrek&&!met&&!toonGemengdeKaart?'':'none';
        document.getElementById('kaart-komma-honderdste-aftrek-met-vormen').style.display=aftrek&&met&&!toonGemengdeKaart?'':'none';
        if(kaartG)kaartG.style.display=toonGemengdeKaart?'':'none';
        document.getElementById('komma-brug-titel').textContent=`${bewerkingenGemengd?'Optellen en aftrekken':aftrek?'Aftrekken':'Optellen'} tot op een honderdste`;
        const nieuw=toonGemengdeKaart?'komma-gemengd-kort':aftrek?(met?'aftrek-splitsen-honderdsten-brug':'aftrek-schijfjes-honderdsten'):met?'splitsen-honderdsten-brug':'honderdsten';
        const radio=document.querySelector(`[name="komma-variant"][value="${nieuw}"]`);
        if(radio)selecteerKommaRadio('komma-variant',nieuw,radio.closest('.radio-chip'));
        return;
      }
      document.querySelector('.komma-strategie-keuze').style.display=met&&!aftrek?'':'none';
      if(kaartG)kaartG.style.display=toonGemengdeKaart?'':'none';
      document.getElementById('kaart-komma-optelvormen').style.display=!aftrek&&!toonGemengdeKaart?'':'none';
      document.getElementById('kaart-komma-aftrekvormen').style.display=aftrek&&!toonGemengdeKaart?'':'none';
      document.getElementById('komma-aftrek-zonder-vormen').style.display=aftrek&&!met&&!toonGemengdeKaart?'':'none';
      document.getElementById('komma-aftrek-met-vormen').style.display=aftrek&&met&&!toonGemengdeKaart?'':'none';
      if(toonGemengdeKaart){
        const radio=document.querySelector('[name="komma-variant"][value="komma-gemengd-kort"]');
        if(radio)selecteerKommaRadio('komma-variant','komma-gemengd-kort',radio.closest('.radio-chip'));
      }else if(aftrek){
        const nieuw=gemengd?'komma-gemengd-kort':met?'aftrek-brug-splitsen':'aftrek-schijfjes';
        const radio=document.querySelector(`[name="komma-variant"][value="${nieuw}"]`);
        if(radio)selecteerKommaRadio('komma-variant',nieuw,radio.closest('.radio-chip'));
      }
      const huidig=document.querySelector('[name="komma-variant"]:checked')?.value;
      if(!met&&(huidig==='compenseren'||huidig==='transformeren')){
        const radio=document.querySelector('[name="komma-variant"][value="kort"]');
        if(radio)selecteerKommaRadio('komma-variant','kort',radio.closest('.radio-chip'));
      }
      return;
    }
    if(naam==='komma-variant'){
      const deelRestKeuze=document.querySelector('.komma-deel-rest-keuze');
      if(deelRestKeuze)deelRestKeuze.style.display=(waarde==='delen-nulregel'||waarde==='delen-factoren')?'none':'';
      const voorbeeldKeuze=document.querySelector('.komma-voorbeeld-keuze');
      if(voorbeeldKeuze)voorbeeldKeuze.style.display=waarde==='aftrek-brug-schijfjes'?'flex':'none';
      const schemaH=document.querySelector('.komma-transform-h-schema-keuze');
      if(schemaH)schemaH.style.display=waarde==='transformeren-honderdsten'?'flex':'none';
      const aftrekSchemaH=document.querySelector('.komma-aftrek-transform-h-schema-keuze');
      if(aftrekSchemaH)aftrekSchemaH.style.display=waarde==='aftrek-transformeren-honderdsten'?'flex':'none';
      if(waarde==='compenseren'||waarde==='transformeren'){
        const brug=document.querySelector('[name="komma-brug"][value="met"]');
        if(brug)selecteerKommaRadio('komma-brug','met',brug.closest('.radio-chip'));
      }
      const zinnen={kort:'Los de optellingen op.',rooster:'Vul het rekenrooster in.',splitsen:'Vul de splitsing in. Schrijf de tussenstappen. Schrijf de som.',tienden:'Schrijf beide termen als tienden. Maak de som. Schrijf het kommagetal.',honderdsten:'Schrijf beide termen als honderdsten. Maak de som. Schrijf het kommagetal.','honderdsten-brug':'Schrijf beide termen als honderdsten. Maak de som. Schrijf het kommagetal.','tussenstappen-honderdsten-brug':'Los op. Je mag splitsen en tussenstappen noteren. Schrijf de som.','kort-honderdsten-brug':'Los de optellingen op. Kies zelf hoe je daarbij te werk gaat.','splitsen-honderdsten':'Vul de splitsing in. Schrijf de tussenstappen en de som.','kort-honderdsten':'Maak de som.','rooster-honderdsten':'Vul het rekenrooster in.','splitsen-honderdsten-brug':'Los op via splitsen.','compenseren-honderdsten':'Los op via compenseren.','transformeren-honderdsten':'Los op via transformeren.',compenseren:'Los op via compenseren.',transformeren:'Los op via transformeren.','aftrek-rooster':'Vul het rekenrooster in.','aftrek-schijfjes':'Streep door wat je weg doet. Los op.','aftrek-tienden':'Schrijf beide termen als tienden. Maak de aftrekking. Schrijf het kommagetal.','aftrek-aanvullen':'Los op door aan te vullen.','aftrek-kort':'Los de aftrekkingen op.','aftrek-brug-splitsen':'Teken de splitsing. Schrijf de tussenstappen. Los de aftrekking op.','aftrek-brug-schijfjes':'Bekijk het schema met schijfjes. Schrijf de tussenstappen. Los de aftrekking op.','aftrek-brug-tienden':'Schrijf beide termen als tienden. Los de aftrekking op. Schrijf het kommagetal.','aftrek-brug-aanvullen':'Los op door aan te vullen.','aftrek-brug-compenseren':'Los de aftrekkingen op door te compenseren.','aftrek-brug-transformeren':'Los de aftrekkingen op door te transformeren.','aftrek-brug-kort':'Los de aftrekkingen op.'};
      Object.assign(zinnen,{'aftrek-schijfjes-honderdsten':'Schrap wat je er af haalt. Schrijf het verschil.','aftrek-splitsen-honderdsten':'Schrijf de splitsing en de tussenstappen. Schrijf het verschil.','aftrek-honderdsten':'Schrijf beide termen als honderdsten. Zoek het verschil. Schrijf het kommagetal.','aftrek-kort-honderdsten':'Los de aftrekkingen op.','aftrek-rooster-honderdsten':'Vul het rekenrooster in.'});
      Object.assign(zinnen,{'aftrek-splitsen-honderdsten-brug':'Los op via splitsen.','aftrek-compenseren-honderdsten':'Los op via compenseren.','aftrek-transformeren-honderdsten':'Los op via transformeren.','aftrek-honderdsten-brug':'Schrijf beide termen als honderdsten. Zoek het verschil. Schrijf het kommagetal.'});
      Object.assign(zinnen,{'aftrek-kort-honderdsten-brug':'Los de aftrekkingen op.','komma-gemengd-kort':'Los de oefeningen op. Let goed op waar je een brug nodig hebt.','getalpuzzel':'Los de getalpuzzels op.','komma-gemengd-rooster':'Vul het rekenrooster in.'});
      Object.assign(zinnen,{'vermenigvuldigen-haakjes':'Los de vermenigvuldigingen op door te splitsen en te verdelen. Schrijf de tussenstappen. Werk uit en schrijf het product.','vermenigvuldigen-zelf':'Los de vermenigvuldigingen op door te splitsen en te verdelen. Schrijf de tussenstappen. Werk uit en schrijf het product.'});
      Object.assign(zinnen,{'vermenigvuldigen-compenseren-haakjes':'Los de vermenigvuldigingen op door te compenseren. Schrijf de tussenstappen. Werk uit en schrijf het product.','vermenigvuldigen-compenseren-zelf':'Los de vermenigvuldigingen op door te compenseren. Schrijf de tussenstappen. Werk uit en schrijf het product.'});
      Object.assign(zinnen,{'vermenigvuldigen-nulregel':'Los de vermenigvuldigingen op met de nulregel.','vermenigvuldigen-factoren':'Ontbind het gehele getal in factoren. Schakel en werk stap voor stap uit. Schrijf het product.'});
      Object.assign(zinnen,{'delen-haakjes':'Los de delingen op door te splitsen en te verdelen. Schrijf de tussenstappen. Werk uit en schrijf het quotiënt.','delen-zelf':'Los de delingen op door te splitsen en te verdelen. Schrijf de tussenstappen. Werk uit en schrijf het quotiënt.'});
      Object.assign(zinnen,{'delen-nulregel':'Los de delingen op met de nulregel.','delen-factoren':'Ontbind de deler in factoren. Werk stap voor stap uit. Schrijf het quotiënt.'});
      const inp=document.getElementById('inp-opdrachtzin-komma');if(inp)inp.value=zinnen[waarde];
      if(waarde==='rooster'||waarde==='aftrek-rooster'||waarde==='rooster-honderdsten'||waarde==='aftrek-rooster-honderdsten'||waarde==='komma-gemengd-rooster'){
        const aantal=document.getElementById('inp-aantal-komma');if(aantal)aantal.value='1';
      }
    }
  }
  function selecteerRelatieRadio(naam, waarde, el) {
    document.querySelectorAll(`[name="${naam}"]`).forEach(r => r.closest('.radio-chip')?.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
    const radio = el.querySelector('input'); if (radio) radio.checked = true;
    if (naam === 'rr-soort') { const aantal=document.getElementById('rr-aantal'); if(aantal) aantal.value=waarde==='familie'?'6':'2'; }
    _updateRelatieUI();
  }
  function _updateRelatieUI() {
    _initRelatieVoorbeelden();
    const soort = document.querySelector('[name="rr-soort"]:checked')?.value || 'familie';
    document.querySelectorAll('.rr-rooster-bewerking').forEach(el => el.style.display = soort !== 'familie' ? '' : 'none');
    document.querySelectorAll('.rr-brug-kaart').forEach(el => el.style.display = soort === 'kader' ? 'none' : '');
    const n10 = document.querySelector('.rr-niveau-10');
    if (n10) n10.style.display = soort === 'familie' ? '' : 'none';
    if (soort !== 'familie' && document.querySelector('[name="rr-niveau"]:checked')?.value === '10') {
      const r20 = document.querySelector('[name="rr-niveau"][value="20"]');
      if (r20) { r20.checked = true; r20.closest('.radio-chip')?.classList.add('geselecteerd'); }
      n10?.classList.remove('geselecteerd');
    }
    const niveau = Number(document.querySelector('[name="rr-niveau"]:checked')?.value || 20);
    const gemengdChip=document.querySelector('[name="rr-bewerking"][value="gemengd"]')?.closest('.radio-chip');
    if(gemengdChip) gemengdChip.style.display=soort==='kader'?'none':'';
    if(soort==='kader'&&document.querySelector('[name="rr-bewerking"]:checked')?.value==='gemengd'){const optel=document.querySelector('[name="rr-bewerking"][value="optellen"]');if(optel){optel.checked=true;optel.closest('.radio-chip')?.classList.add('geselecteerd');gemengdChip?.classList.remove('geselecteerd');}}
    document.querySelectorAll('.rr-brug-met,.rr-brug-beide').forEach(el => el.style.display = niveau === 10 ? 'none' : '');
    if (niveau === 10 && document.querySelector('[name="rr-brug"]:checked')?.value !== 'zonder') {
      const zonder = document.querySelector('[name="rr-brug"][value="zonder"]');
      if (zonder) { zonder.checked = true; zonder.closest('.radio-chip')?.classList.add('geselecteerd'); }
    }
    document.querySelectorAll('.rr-voorbeeld[open]').forEach(_toonRelatieVoorbeeld);
  }
  function _initRelatieVoorbeelden() {
    document.querySelectorAll('[name="rr-soort"]').forEach(input => {
      const label = input.closest('.radio-chip');
      if (label.parentElement.classList.contains('hulp-keuzerij')) return;
      label.parentElement.classList.add('rr-soort-keuzes');
      const rij = document.createElement('div'); rij.className = 'hulp-keuzerij';
      label.before(rij); rij.append(label);
      const details = document.createElement('details');
      details.className = 'hulp-voorbeeld rr-voorbeeld'; details.dataset.soort = input.value;
      details.innerHTML = '<summary>Voorbeeld</summary><div class="hulp-voorbeeld-inhoud"></div>';
      details.addEventListener('toggle', () => {
        if (!details.open) return;
        document.querySelectorAll('.rr-voorbeeld[open]').forEach(el => { if(el !== details) el.open = false; });
        _toonRelatieVoorbeeld(details);
      });
      rij.append(details);
    });
  }
  function _toonRelatieVoorbeeld(details) {
    const soort = details.dataset.soort;
    const gekozenNiveau = Number(document.querySelector('[name="rr-niveau"]:checked')?.value || 10);
    const niveau = soort === 'familie' ? gekozenNiveau : Math.max(20, gekozenNiveau);
    const brug = soort === 'kader' ? 'beide' : document.querySelector('[name="rr-brug"]:checked')?.value || 'zonder';
    const bewerking = document.querySelector('[name="rr-bewerking"]:checked')?.value || 'optellen';
    const sleutel = [soort,niveau,brug,bewerking].join('|');
    if(details.dataset.voorbeeld === sleutel) return;
    const oef = soort === 'familie' ? _rrFamilie(niveau,brug) : soort === 'kader' ? _rrKader(niveau,bewerking) : _rrRooster(niveau,brug,bewerking);
    const blok = {id:'voorbeeld-rr-'+soort,bewerking:'rekenrelaties',niveau,brug,opdrachtzin:'',hulpmiddelen:[],oefeningen:[oef],config:{soort}};
    const kaart = Preview.maakBlokElement(blok).querySelector('.oefening-item');
    kaart.querySelectorAll('button').forEach(el => el.remove());
    const uitleg = {familie:'Maak twee optellingen en twee aftrekkingen met dezelfde drie getallen.',rooster:'Combineer het getal links met het getal bovenaan. Vul de lege vakjes in.',kader:'Vul de lege plaatsen in met de getallen boven het kader.'};
    const host = details.querySelector('.hulp-voorbeeld-inhoud');
    const tekst = document.createElement('p'); tekst.textContent = `${uitleg[soort]} Voorbeeld tot ${niveau}.`;
    const voorbeeld = document.createElement('div'); voorbeeld.className = 'hulp-echt-voorbeeld'; voorbeeld.append(kaart);
    host.replaceChildren(tekst,voorbeeld); details.dataset.voorbeeld = sleutel;
    requestAnimationFrame(() => {
      const breedte = soort === 'familie' ? 280 : 360;
      voorbeeld.style.width = breedte+'px';
      voorbeeld.style.zoom = Math.min(1,(host.clientWidth-16)/breedte);
    });
  }
  const _rrRnd = (min,max) => Math.floor(Math.random()*(max-min+1))+min;
  function _rrBrugPlus(a,b) { while (a || b) { if ((a%10)+(b%10)>=10) return true; a=Math.floor(a/10); b=Math.floor(b/10); } return false; }
  function _rrBrugMin(a,b) { while (a || b) { if ((a%10)<(b%10)) return true; a=Math.floor(a/10); b=Math.floor(b/10); } return false; }
  function _rrPastBrug(heeft, brug) { return brug === 'beide' || (brug === 'met' ? heeft : !heeft); }
  function _rrFamilie(niveau, brug) {
    for (let p=0;p<800;p++) {
      const a=_rrRnd(1,niveau-1), b=_rrRnd(1,niveau-a), som=a+b;
      if (!_rrPastBrug(_rrBrugPlus(a,b),brug)) continue;
      const getallen=[a,b,som].sort(()=>Math.random()-.5);
      return {getallen, oplossingen:[`${a} + ${b} = ${som}`,`${b} + ${a} = ${som}`,`${som} − ${a} = ${b}`,`${som} − ${b} = ${a}`]};
    }
    return _rrFamilie(niveau,'beide');
  }
  function _rrRooster(niveau, brug, keuze, index=0) {
    const bewerking = keuze === 'gemengd' ? (index%2===0?'optellen':'aftrekken') : keuze;
    const kiesDrie = getallen => Array.from({length:3},()=>getallen.splice(_rrRnd(0,getallen.length-1),1)[0]);
    for (let p=0;p<=900;p++) {
      // De vaste laatste keuze biedt voor alle roosterinstellingen genoeg geldige rijen.
      const kolommen=p===900?[3,4,5]:kiesDrie(Array.from({length:Math.max(3,Math.floor(niveau*.45))},(_,i)=>i+1));
      const grootste=Math.max(...kolommen), kandidaten=[];
      const min=bewerking==='optellen'?1:grootste, max=bewerking==='optellen'?niveau-grootste:niveau;
      for(let r=min;r<=max;r++){
        if(kolommen.every(k=>_rrPastBrug(bewerking==='optellen'?_rrBrugPlus(r,k):_rrBrugMin(r,k),brug))) kandidaten.push(r);
      }
      if(kandidaten.length<3) continue;
      const rijen=kiesDrie(kandidaten);
      const waarden=rijen.map(r=>kolommen.map(k=>bewerking==='optellen'?r+k:r-k));
      return {bewerking,kolommen,rijen,waarden};
    }
    throw new Error('Geen rekenrooster mogelijk met deze instellingen.');
  }
  function _rrKader(niveau, keuze, index=0) {
    const bewerking=keuze==='aftrekken'?'aftrekken':'optellen';
    let cellen, legeSleutels;
    if(bewerking==='optellen'){
      const tl=_rrRnd(1,Math.max(2,Math.floor(niveau*.35))), boven=_rrRnd(1,Math.max(1,Math.floor(niveau*.28))), links=_rrRnd(1,Math.max(1,Math.floor(niveau*.28)));
      const tr=tl+boven, bl=tl+links, br=_rrRnd(Math.max(tr,bl)+1,niveau);
      cellen={tl,boven,tr,links,bl,rechts:br-tr,br,onder:br-bl};
      legeSleutels=index%2===0?['boven','links','bl','rechts','br','onder']:['tl','boven','tr','rechts','br','onder'];
    }else{
      const tl=_rrRnd(Math.max(6,Math.ceil(niveau*.6)),niveau), boven=_rrRnd(1,Math.max(1,Math.floor(tl*.35))), links=_rrRnd(1,Math.max(1,Math.floor(tl*.35)));
      const tr=tl-boven, bl=tl-links, br=_rrRnd(1,Math.max(1,Math.min(tr,bl)-1));
      cellen={tl,boven,tr,links,bl,rechts:tr-br,br,onder:bl-br};
      legeSleutels=['boven','tr','bl','br'];
    }
    return {bewerking,cellen,legeSleutels,bank:legeSleutels.map(k=>cellen[k]).sort(()=>Math.random()-.5)};
  }
  function voegRelatieBlokToe() {
    const soort=document.querySelector('[name="rr-soort"]:checked')?.value||'familie';
    const niveau=Number(document.querySelector('[name="rr-niveau"]:checked')?.value||20);
    const brug=soort==='kader'?'beide':(document.querySelector('[name="rr-brug"]:checked')?.value||'zonder');
    const roosterBewerking=document.querySelector('[name="rr-bewerking"]:checked')?.value||'optellen';
    const aantal=Math.max(1,Math.min(12,Number(document.getElementById('rr-aantal')?.value||6)));
    const oefeningen=Array.from({length:aantal},(_,i)=>soort==='familie'?_rrFamilie(niveau,brug):soort==='kader'?_rrKader(niveau,roosterBewerking,i):_rrRooster(niveau,brug,roosterBewerking,i));
    bundelData.push({id:`blok-rekenrelaties-${Date.now()}`,bewerking:'rekenrelaties',niveau,brug,opdrachtzin:soort==='familie'?'Schrijf alle bewerkingen met de 3 getallen.':'Los op.',hulpmiddelen:[],oefeningen,config:{soort,roosterBewerking}});
    Preview.render(bundelData); toonToast('✓ Rekenrelaties toegevoegd');
  }

  function voegKommaBlokToe(){
    const bewerking=document.querySelector('[name="komma-bewerking"]:checked')?.value||'optellen';
    const niveau=document.querySelector('[name="komma-niveau"]:checked')?.value||'tiende';
    const brug=document.querySelector('[name="komma-brug"]:checked')?.value||'zonder';
    const restsoort=document.querySelector('[name="komma-deel-rest"]:checked')?.value||'zonder';
    let variant=document.querySelector('[name="komma-variant"]:checked')?.value||'kort';
    const aantalOefeningen=parseInt(document.getElementById('inp-aantal-komma')?.value||'8');
    const toonVoorbeeld=!!document.getElementById('inp-komma-voorbeeld')?.checked&&variant==='aftrek-brug-schijfjes';
    const toonTransformSchemaH=!!document.getElementById('inp-komma-transform-schema-h')?.checked&&variant==='transformeren-honderdsten';
    const toonAftrekTransformSchemaH=!!document.getElementById('inp-komma-aftrek-transform-schema-h')?.checked&&variant==='aftrek-transformeren-honderdsten';
    const opdrachtzin=document.getElementById('inp-opdrachtzin-komma')?.value.trim()||'Los de optellingen op.';
    const decimalen=niveau==='honderdste'?2:1;
    if(variant==='komma-gemengd-kort')variant=bewerking==='gemengd'?'kort-bewerkingen-gemengd':decimalen===2?(bewerking==='aftrekken'?'aftrek-kort-honderdsten-gemengd':'kort-honderdsten-gemengd'):(bewerking==='aftrekken'?'aftrek-kort':'kort');
    if(variant==='komma-gemengd-rooster')variant=bewerking==='gemengd'?'rooster-bewerkingen-gemengd':decimalen===2?(bewerking==='aftrekken'?'aftrek-rooster-honderdsten':'rooster-honderdsten'):(bewerking==='aftrekken'?'aftrek-rooster':'rooster');
    const oefeningen=Kommagetallen.genereer({bewerking,brug,variant,aantalOefeningen,toonVoorbeeld,decimalen,restsoort});
    bundelData.push({id:`blok-komma-${Date.now()}`,bewerking:'kommagetallen',niveau:niveau==='honderdste'?'honderdsten':'tienden',opdrachtzin,hulpmiddelen:[],oefeningen,config:{soort:'kommagetallen',bewerking,decimalen,niveau,brug,variant,restsoort,aantalOefeningen,toonVoorbeeld,toonTransformSchemaH,toonAftrekTransformSchemaH}});
    Preview.render(bundelData);toonToast(`Kommablok toegevoegd! (${oefeningen.length} oefeningen)`,'#2e9d62');
  }

  // Veilige, alleen-lezen-koppeling voor andere werkbladmakers.
  // De volledige configuratie blijft in deze tool gebeuren; de aanroeper
  // ontvangt enkel een kopie van het laatst gemaakte oefenblok.
  function getLaatsteBlok() {
    const blok = bundelData[bundelData.length - 1];
    return blok ? JSON.parse(JSON.stringify(blok)) : null;
  }

  return {
    init, toonBewerking, selecteerRadio, selecteerBrugHoofd, selecteerBrugSub, selecteerStrategie, _updateHulpmiddelenUI, toggleHulpmiddel, toggleVoorbeeld,
    selecteerSplitsNiveau, toggleSplitsGetal, toggleGrootGetal, selecteerPuntBrug,
    verversTafelVoorbeelden, kiesTafelOefenvorm, kiesInzichtOefenvorm, toggleTafel, toggleTafelType, selecteerTafelMax, selecteerTafelPositie, voegTafelBlokToe,
    selecteerInzichtModus, selecteerInzichtTafel, selecteerInzichtTafelMax, selecteerInzichtMaxUitkomst, selecteerInzichtEmoji, selecteerInzichtType, selecteerInzichtBewerking, selecteerGlVariantInzicht, voegInzichtBlokToe, selecteerVerdelenType,
    selecteerGlVariant, selecteerGlModus, selecteerGlTafel, selecteerGlTafelMax, selecteerGlMaxUitkomst, selecteerGlPositie, voegGlBlokToe,
    cijferInstellingen, voegDerdeToe, voegBlokToe, verwijderBlok, verwijderOefening,
    voegOefeningToe, bewerkZin, slaZinOp,
    genereerPreview, downloadPDF, downloadSleutel,
    selecteerCijferBewerking, selecteerCijferBereik, selecteerCijferBrug,
    selecteerCijferVermType, selecteerCijferVermBrug,
    selecteerCijferDeelType, selecteerCijferDeelRest,
    selecteerCijferKommaType, selecteerCijferKommaBrug,
    toggleCijferTafel, selecteerCijferVermPositie,
    selecteerCijferInvulling, selecteerCijferStartpijl, selecteerCijferSchatting,
    voegCijferenBlokToe,
    voegVraagstukBlokToe, voegGetalbeeldenBlokToe,
    voegRekentaalBlokToe, voegHalverenBlokToe,
    selecteerSchattenType, selecteerSchattenNiveau, selecteerSchattenBewerking, selecteerSchattenAfronden,
    voegSchattenBlokToe,
    selecteerBreukRadio, voegBreukenBlokToe, selecteerPercentageRadio, voegPercentageBlokToe, selecteerKommaRadio, voegKommaBlokToe,
    selecteerGemengdNiveau, selecteerGemengdBrugHoofd, selecteerGemengdBrugSub, selecteerGemengdVerhouding, selecteerGemengdRadio, toggleGemengdHulpmiddel, voegGemengdBlokToe, verversGemengdHulp: _updateGemengdTypesUI,
    selecteerRelatieRadio, voegRelatieBlokToe,
    toonToast, getLaatsteBlok,
  };
})();

window.RekenbundelShared = { getLaatsteBlok: App.getLaatsteBlok };

document.addEventListener('DOMContentLoaded', App.init);
document.addEventListener('DOMContentLoaded', DerdeGraad.init);
