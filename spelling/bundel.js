/* ==========================================================
   bundel.js — Nieuwe simpele bundel-flow.
   
   Werkwijze:
   - Eén knop "Voeg toe" → werkblad wordt direct in preview gerenderd
     EN in window._bundel-lijst opgeslagen
   - Werkbladen komen onder elkaar in preview
   - Per werkblad: ✕ knop om te verwijderen (alleen zichtbaar in preview)
   - Download-knoppen filteren op data-niveau attribuut:
     * Alle werkbladen
     * Alleen basis
     * Alleen kern
     * Alleen verdieping
     * Oplossingen alles
   - "Wis bundel" maakt preview leeg
   
   Bundel zit in geheugen, verdwijnt bij refresh.
   ========================================================== */

window.SpellingBundel = {

  items: [],
  toonOplossingenInPreview: false,

  /* === Initialisatie === */
  init: function() {
    document.querySelector("#bundel-voeg-toe")?.addEventListener("click", () => this.voegToe());
    document.querySelector("#bundel-wis")?.addEventListener("click", () => {
      if (this.items.length === 0) return;
      if (confirm("Weet je zeker dat je de hele bundel wil wissen?")) {
        this.wis();
      }
    });
    document.querySelector("#download-alles")?.addEventListener("click", () => this.download(null, false));
    document.querySelector("#download-basis")?.addEventListener("click", () => this.download("basis", false));
    document.querySelector("#download-kern")?.addEventListener("click", () => this.download("kern", false));
    document.querySelector("#download-verdieping")?.addEventListener("click", () => this.download("verdieping", false));
    document.querySelector("#download-uitbreiding")?.addEventListener("click", () => this.download("uitbreiding", false));
    document.querySelector("#download-oplossingen-alles")?.addEventListener("click", () => this.download(null, true));
    document.querySelector("#preview-oplossingen-toggle")?.addEventListener("click", () => {
      this.toonOplossingenInPreview = !this.toonOplossingenInPreview;
      this._renderPreview();
      this._updateUI();
    });

    this._updateUI();
  },

  /* === Voeg huidige werkblad-instellingen toe aan bundel ===
     
     Twee modi:
     1. Multi-mode (zijbalk redesign): SpellingZijbalk heeft één of meerdere
        oefenvormen aangevinkt → maak voor elke combinatie (oefenvorm × niveau)
        een apart werkblad-item.
     2. Legacy-mode: oude flow met één actieve cat-knop. */
  voegToe: function() {
    // Probeer eerst de nieuwe zijbalk-API
    const zb = window.SpellingZijbalk;
    if (zb && typeof zb.getAangevinkteOefenvormen === "function") {
      const aangevinkt = zb.getAangevinkteOefenvormen();
      if (aangevinkt.length > 0) {
        return this._voegToeMulti(aangevinkt);
      }
    }
    // Anders fallback op legacy
    return this._voegToeLegacy();
  },

  /* === Multi-mode: 1 of meer oefenvormen aangevinkt in zijbalk === */
  _voegToeMulti: function(aangevinkteOefenvormen) {
    // Bewaar elke gekozen prent als zelfstandig werkblad met eigen antwoordsleutel.
    const taken = [];
    for (const oef of aangevinkteOefenvormen) {
      if (oef.id !== "g1-tafereel") { taken.push(oef); continue; }
      const klankgroep = oef.klankgroep || "kort";
      const selectie = oef.kijkKeuze?.[klankgroep] || [];
      const gekozen = window.SpellingKijkprenten[klankgroep].filter(p => selectie.includes(p.id));
      if (!gekozen.length) { alert("Kies eerst minstens één kijkprent bij Hele zinnen schrijven bij een prent."); return; }
      for (const p of gekozen) taken.push({...oef, klankgroep, prent:p.id});
    }
    const huidigeGekozen = window._weekdictee_gekozenWoorden || [];
    if (huidigeGekozen.length === 0) {
      alert("Nog geen woorden gekozen. Klik in de zijbalk op 'Open woordenkiezer' om woorden te selecteren.");
      return;
    }

    // Snapshot dedup via centrale helper (kip/hen + lowercase-tekst).
    // Fallback op oude lowercase-tekst-Set als SpellingDedup nog niet geladen is.
    let ontdubbeld;
    if (window.SpellingDedup) {
      ontdubbeld = window.SpellingDedup.ontdubbel(huidigeGekozen);
    } else {
      const gezien = new Set();
      ontdubbeld = [];
      for (const w of huidigeGekozen) {
        const key = (w && w.tekst) ? w.tekst.toLowerCase() : null;
        if (!key || gezien.has(key)) continue;
        gezien.add(key);
        ontdubbeld.push(w);
      }
    }
    const gekozenWoordenSnapshot = JSON.parse(JSON.stringify(ontdubbeld));
    const uniekBeschikbaar = ontdubbeld.length;

    let aantalToegevoegd = 0;

    for (const oef of taken) {
      const module = window.SpellingModules?.[oef.id];
      if (!module) {
        console.warn("Module niet gevonden:", oef.id);
        continue;
      }

      // Voor weekdictee: 1 item, geen niveau-loop
      if (oef.id === "weekdictee") {
        alert("Weekdictee kan niet in een gemengde bundel. Maak die apart.");
        continue;
      }

      // Voor oefenvormen ZONDER niveaus (bv ov02): één item
      const niveaus = oef.niveaus.length > 0 ? oef.niveaus : ["basis"];

      // Voor elke aangevinkte niveau: maak een apart item
      for (const niveau of niveaus) {
        const seed = (Date.now() + aantalToegevoegd * 7919) & 0xFFFFFFFF;

        // Bouw opties-object dat de module verwacht
        const opties = this._bouwOptiesVoor(oef, niveau);

        // Tekort-check: hoeveel woorden vraagt dit item, hoeveel zijn er uniek?
        // _bouwOptiesVoor zet aantalWoorden/aantalZinnen in de sub-opties.
        const sub = opties[oef.id] || {};
        const gevraagd = (oef.id === "ov06")
          ? (sub.aantalZinnen || 0)
          : (sub.aantalWoorden || 0);
        // OV13 en OV14 bouwen zelf volledige zinnen/teksten. De gekozen
        // categorie-items bepalen alleen welke regels of tekens geoefend
        // worden en zijn dus geen woorden die geteld moeten worden.
        const gebruiktEigenOefeninhoud = oef.id === "ov13" || oef.id === "ov14" || module.gebruiktEigenOefeninhoud === true;
        if (oef.id !== "ov03" && !gebruiktEigenOefeninhoud && gevraagd > uniekBeschikbaar && window.SpellingDedup) {
          const naam = (module.naam || oef.id)
            + " " + (niveau.charAt(0).toUpperCase() + niveau.slice(1));
          window.SpellingDedup.toonTekortMelding(gevraagd, uniekBeschikbaar, naam);
        }

        const item = {
          id: "item-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
          categorie: oef.id,
          opties: opties,
          seed: seed,
          gekozenWoordenSnapshot: gekozenWoordenSnapshot,
          gekozenCategorieIdsSnapshot: window.SpellingZijbalk?.getAangevinkteCategorieIds?.() || [],
          niveau: niveau,
          html: ""
        };

        try {
          if (item.categorie === "ov03") this._startLetterblad(item);
          item.html = this._renderItemHTML(item, false);
          window.SpellingA4.start(item, this);
          this.items.push(item);
          aantalToegevoegd++;
        } catch (e) {
          console.error("Kon item niet renderen voor", oef.id, niveau, e);
          if (oef.id.startsWith("g1-")) alert(e.message);
        }
      }
    }

    if (aantalToegevoegd === 0) {
      alert("Geen werkbladen toegevoegd. Controleer je woorden, oefenvormen en niveaus.");
      return;
    }

    this._renderPreview();
    this._updateUI();
  },

  /* Bouw een opties-object voor een specifieke oefenvorm + niveau,
     zodat de bestaande modules het kunnen gebruiken zoals ze gewend zijn. */
  _bouwOptiesVoor: function(oef, niveau) {
    const zb = window.SpellingZijbalk;
    const graad = zb ? zb.getActieveGraad() : 1;
    
    // Lees de zichtbare globale opmaakkeuze. De generieke `.lijn-knop`
    // selector kwam uit de oude UI en vond steeds de eerste, verborgen
    // legacy-knop (`vier`), ongeacht wat de leerkracht bij Opmaak koos.
    const lijntypeGlobaal = document.querySelector("#zb-lt-grid .zb-lt-knop.actief")?.dataset.lt || "type3";
    const lijnhoogteGlobaal = document.querySelector("#zb-globale-hoogte .zb-hoogte-btn.actief")?.dataset.hoogte || "middel";
    
    // Bepaal initieel aantal woorden. Als de module een _maxPerNiveau-object
    // heeft (bv. OV10), gebruik dan dat voor dit specifieke niveau —
    // zo start het werkblad altijd op zijn comfort-max. Anders val terug
    // op de zijbalk-keuze (oef.aantal).
    const moduleVoorMax = window.SpellingModules?.[oef.id];
    const maxVoorNiveau = moduleVoorMax?._maxPerNiveau?.[niveau];
    const initieelAantal = oef.id === "ov01"
      ? ([3, 6, 9].includes(oef.aantal) ? oef.aantal : 9)
      : (typeof maxVoorNiveau === "number") ? maxVoorNiveau : oef.aantal;
    
    // Per-oefenvorm sub-object dat module verwacht (oef01, ov06 etc)
    const subOpties = {
      niveaus: [niveau],
      aantalWoorden: initieelAantal,
      aantalZinnen: initieelAantal,    // ov06 gebruikt zinnen
      lijnhoogte: lijnhoogteGlobaal,
      lijntype: lijntypeGlobaal,
      ondertitel: ""
    };
    
      if (oef.id === "g1-tafereel") subOpties.prent = oef.prent || "tuin";
      if (["g1-tafereel", "g1-zelfzin", "g1-volgorde"].includes(oef.id)) {
        subOpties.klankgroep = oef.klankgroep || "kort-lang-twee";
      }

    if (oef.id === "g1-zelfzin" || oef.id === "g1-volgorde") {
      subOpties.zinHoofdletter = oef.zinHoofdletter === true;
      subOpties.zinLeesteken = oef.zinLeesteken === true;
    }

    // OV02-specifiek: plaatje-toggle uit zijbalk-state
    if (oef.id === "ov02") {
      subOpties.metPlaatje = oef.metPlaatje === true;
    }

    // OV07: gebruik exact de uitgangen die de leerkracht bij het doel koos.
    // Dezelfde selectie begrenst ook de foutieve antwoorden.
    if (oef.id === "ov07") {
      const uitgangPerCategorie = {
        "verklein-je": "je", "verklein-je-g2": "je",
        "verklein-tje": "tje", "verklein-tje-g2": "tje",
        "verklein-pje": "pje", "verklein-pje-g2": "pje",
        "verklein-etje-g2": "etje", "verklein-kje-g2": "kje"
      };
      const gekozenCats = zb?.getAangevinkteCategorieIds?.() || [];
      subOpties.uitgangen = [...new Set(
        gekozenCats.map(id => uitgangPerCategorie[id]).filter(Boolean)
      )];
    }

    // OV08: ook de antwoordmogelijkheden volgen exact de gekozen
    // meervoudstypes. Niet-aangevinkte uitgangen worden niet als afleider gebruikt.
    if (oef.id === "ov08") {
      const uitgangPerCategorie = {
        "meervoud-en": "en", "meervoud-en-g2": "en",
        "meervoud-s": "s", "meervoud-s-g2": "s",
        "meervoud-apostrof-g2": "'s",
        "meervoud-eren-g2": "eren",
        "meervoud-verdubbel": "en", "meervoud-verenkel": "en"
      };
      const gekozenCats = zb?.getAangevinkteCategorieIds?.() || [];
      subOpties.uitgangen = [...new Set(
        gekozenCats.map(id => uitgangPerCategorie[id]).filter(Boolean)
      )];
    }
    
    return {
      categorie: oef.id,
      graad: graad,
      niveau: niveau,
      subcat: "kort",
      lijntypeGlobaal: lijntypeGlobaal,
      lijntypePerVorm: {},
      oefenvormen: [oef.id],
      [oef.id]: subOpties
    };
  },

  /* === Legacy-mode (oude flow, voor backwards-compat) === */
  _voegToeLegacy: function() {
    const actieveCat = document.querySelector(".cat-knop.actief")?.dataset.categorie;
    if (!actieveCat) {
      alert("Geen oefenvorm geselecteerd. Vink in de zijbalk minstens één oefenvorm aan.");
      return;
    }

    if (actieveCat === "weekdictee") {
      alert("Weekdictee staat niet in de bundel.");
      return;
    }

    const opties = window.SpellingGenerator?.leesOpties();
    if (!opties) {
      alert("Kan instellingen niet lezen.");
      return;
    }

    const module = window.SpellingModules?.[actieveCat];
    if (!module) {
      alert("Module niet gevonden: " + actieveCat);
      return;
    }
    
    const seed = Date.now() & 0xFFFFFFFF;
    if (window.SpellingGenerator) {
      window.SpellingGenerator._laatsteSeed = seed;
    }
    
    const huidigeGekozen = window._weekdictee_gekozenWoorden || [];
    let ontdubbeld;
    if (window.SpellingDedup) {
      ontdubbeld = window.SpellingDedup.ontdubbel(huidigeGekozen);
    } else {
      const gezien = new Set();
      ontdubbeld = [];
      for (const w of huidigeGekozen) {
        const key = (w && w.tekst) ? w.tekst.toLowerCase() : null;
        if (!key || gezien.has(key)) continue;
        gezien.add(key);
        ontdubbeld.push(w);
      }
    }
    const gekozenWoordenSnapshot = JSON.parse(JSON.stringify(ontdubbeld));

    // Tekort-check voor legacy (oude klankzuiver-flow)
    const gevraagdLegacy = opties.aantalOef || 0;
    if (gevraagdLegacy > ontdubbeld.length && window.SpellingDedup && ontdubbeld.length > 0) {
      const naam = (module.naam || actieveCat);
      window.SpellingDedup.toonTekortMelding(gevraagdLegacy, ontdubbeld.length, naam);
    }

    const item = {
      id: "item-" + Date.now() + "-" + Math.random().toString(36).slice(2, 7),
      categorie: actieveCat,
      opties: JSON.parse(JSON.stringify(opties)),
      seed: seed,
      gekozenWoordenSnapshot: gekozenWoordenSnapshot,
      gekozenCategorieIdsSnapshot: window.SpellingZijbalk?.getAangevinkteCategorieIds?.() || [],
      html: ""
    };
    item.html = this._renderItemHTML(item, false);

    window.SpellingA4.start(item, this);
    this.items.push(item);
    this._renderPreview();
    this._updateUI();

    // Scroll naar nieuwe werkblad
    setTimeout(() => {
      const preview = document.querySelector("#preview");
      if (preview) {
        preview.scrollTop = preview.scrollHeight;
      }
    }, 100);
  },

  /* === Verwijder één item uit bundel === */
  verwijder: function(itemId) {
    this.items = this.items.filter(i => i.id !== itemId);
    this._renderPreview();
    this._updateUI();
  },

  /* === Wis hele bundel === */
  wis: function() {
    this.items = [];
    this._renderPreview();
    this._updateUI();
  },

  /* === Download bundel-PDF (eventueel gefilterd op niveau, eventueel oplossingen) === */
  download: function(niveauFilter, metAntwoorden) {
    if (this.items.length === 0) {
      alert("Bundel is leeg.");
      return;
    }

    // Verzamel ALLE werkblad-elementen in één lijst
    const alleWerkbladen = [];
    for (const item of this.items) {
      const module = window.SpellingModules?.[item.categorie];
      if (!module) continue;
      // Gebruik _renderItemHTML zodat de gekozenWoordenSnapshot wordt gerespecteerd
      // (d.w.z. verwijderde woorden komen niet alsnog terug in de PDF).
      const itemHTML = metAntwoorden 
        ? this._renderItemHTML(item, true)
        : item.html;
      const tijdelijkDiv = document.createElement("div");
      tijdelijkDiv.innerHTML = itemHTML;
      tijdelijkDiv.querySelectorAll(".werkblad").forEach(wb => {
        // Niveau-filter
        if (niveauFilter) {
          const niv = wb.dataset.niveau;
          if (niv && niv !== niveauFilter) return;  // Skip andere niveaus
          // Geen niveau (OV02) → toelaten
        }
        alleWerkbladen.push(wb);
      });
    }

    if (alleWerkbladen.length === 0) {
      alert(`Geen werkbladen gevonden${niveauFilter ? ` voor niveau '${niveauFilter}'` : ''}.`);
      return;
    }

    // De algemene CSS zet elk volgend .werkblad al op een nieuwe pagina.
    // Voeg hier geen tweede pagina-break-class toe: twee gelijktijdige
    // sprongen konden door html2pdf als een volledig lege pagina worden
    // geïnterpreteerd. Interne module-sprongen behouden hun eigen class.
    let bundelHTML = "";
    alleWerkbladen.forEach(wb => {
      bundelHTML += wb.outerHTML;
    });

    this._exporteerPDF(bundelHTML, niveauFilter, metAntwoorden);
  },

  // Meet buiten de geschaalde preview, met dezelfde A4-breedte en rijen als bij export.
  _letterPaginas(html) {
    const meetvak = document.createElement("div");
    meetvak.style.cssText = "position:absolute;left:-99999px;top:0;width:21cm;visibility:hidden";
    meetvak.innerHTML = html;
    window.zisaSpellingKop?.(meetvak);
    window.ZisaOpdracht?.prepare(meetvak);
    document.body.append(meetvak);
    try {
      window.SpellingSchrijflijnen?.tekenAlle(meetvak);
      window.SpellingPDF.groepeerRijen(meetvak);
      window.SpellingPDF.verdeelPaginas(meetvak);
      return [...meetvak.querySelectorAll(".ov03-blad")];
    } finally {
      meetvak.remove();
    }
  },

  _pastLetterblad(item, volgorde) {
    const ov03 = {...item.opties.ov03, volgorde, aantalWoorden:volgorde.length};
    const proef = {...item, opties:{...item.opties, ov03}};
    return [false,true].every(kant => this._letterPaginas(this._renderItemHTML(proef,kant)).length === 1);
  },

  _startLetterblad(item) {
    const module = window.SpellingModules.ov03;
    const opties = item.opties.ov03;
    const pool = item.niveau === "basis"
      ? window.SpellingDedup.filterMetAfbeelding(item.gekozenWoordenSnapshot)
      : item.gekozenWoordenSnapshot;
    if (!pool.length) return;
    module._seed = item.seed;
    item.letterPool = module._kiesWoorden(pool, pool.length);
    opties.volgorde = item.letterPool.slice(0, opties.aantalWoorden);
    // Controleer ook de ruimte voor de oplossingen.
    while (opties.volgorde.length > 1) {
      const bladen = this._letterPaginas(this._renderItemHTML(item, false));
      if (bladen.length <= 1 && this._pastLetterblad(item, opties.volgorde)) break;
      const passend = bladen[0].querySelectorAll(".ov03-cel").length;
      opties.volgorde.length = Math.max(1, Math.min(passend, opties.volgorde.length - 1));
    }
    opties.aantalWoorden = opties.volgorde.length;
  },

  _toonLetterblad(wrap, item) {
    const volgorde = item.opties.ov03.volgorde;
    const bron = wrap.querySelector(".ov03-blad");
    const bladen = this._letterPaginas(bron.outerHTML);
    bron.remove();
    wrap.classList.add("letter-preview");
    const balk = document.createElement("div");
    balk.className = "letter-balk";
    const teller = document.createElement("strong");
    teller.setAttribute("role", "status");
    teller.textContent = volgorde.length + (volgorde.length === 1 ? " woord" : " woorden")
      + (bladen.length === 1 ? " op 1 A4" : " op " + bladen.length + " A4’s");
    const plus = wrap.querySelector(".bundel-item-plus-knop");
    const nieuw = item.letterPool.find(w => !volgorde.includes(w));
    const vol = nieuw && !this._pastLetterblad(item, [...volgorde,nieuw]);
    plus.disabled = !nieuw || vol;
    plus.classList.toggle("is-uitgegrijsd", plus.disabled);
    plus.textContent = "+ 1 woord erbij";
    plus.title = vol ? "Dit A4 is vol" : plus.disabled ? "Alle gekozen woorden zijn gebruikt" : "Voeg een woord uit je selectie toe";
    const min = document.createElement("button");
    min.type = "button";
    min.textContent = "− 1 woord";
    min.disabled = volgorde.length <= 1;
    min.title = "Verwijder het laatste woord";
    min.onclick = () => this._bewerkLetterblad(item, volgorde.at(-1).tekst);
    balk.append(teller, min, plus);
    wrap.prepend(balk);
    const tip = document.createElement("div");
    tip.className = "letter-tip";
    tip.textContent = vol ? "Dit A4 is vol. Haal eerst een woord weg met ×." : plus.disabled ? "Alle gekozen woorden zijn gebruikt. Klik op × bij een woord om het weg te halen."
      : "Klik op × bij een woord om het weg te halen.";
    wrap.insertBefore(tip, balk.nextSibling);
    bladen.forEach((blad, i) => {
      const pagina = document.createElement("div");
      pagina.className = "letter-a4";
      if (bladen.length > 1) {
        const label = document.createElement("div");
        label.className = "letter-paginanummer";
        label.textContent = "Pagina " + (i + 1) + " van " + bladen.length;
        wrap.append(label);
      }
      blad.querySelectorAll(".rij-verwijder-knop").forEach(knop => {
        knop.setAttribute("aria-label", "Verwijder " + knop.dataset.woord);
      });
      pagina.append(blad);
      wrap.append(pagina);
    });
  },

  _bewerkLetterblad(item, tekst) {
    const opties = item.opties.ov03;
    const lijst = opties.volgorde;
    if (tekst !== undefined) {
      if (lijst.length === 1) {
        if (confirm("Dit is het laatste woord. Werkblad helemaal verwijderen?")) this.verwijder(item.id);
        return;
      }
      opties.volgorde = lijst.filter(w => w.tekst !== tekst);
    } else {
      const nieuw = item.letterPool.find(w => !lijst.includes(w));
      if (!nieuw || !this._pastLetterblad(item,[...lijst,nieuw])) return;
      lijst.push(nieuw);
    }
    opties.aantalWoorden = opties.volgorde.length;
    item.html = this._renderItemHTML(item, false);
    this._renderPreview();
  },

  /* === Render alle items in preview === */
  _renderPreview: function() {
    const preview = document.querySelector("#preview");
    if (!preview) return;

    if (this.items.length === 0) {
      preview.innerHTML = `
        <div class="preview-leeg" style="width:min(720px, 100%);max-width:720px;margin:0 auto;">
          <h3>👋 Welkom!</h3>
          <p>Kies links een spellingdoel en oefening. Klik daarna op <strong>"📋 Maak volledig werkblad"</strong>.</p>
          <p class="preview-leeg-tip">Zisa gebruikt automatisch het passende aantal woorden om de A4-pagina te vullen.</p>
        </div>`;
      window.SpellingPreviewSchaal?.pasAan(preview);
      return;
    }

    let html = "";
    for (const item of this.items) {
      // Wikkel werkblad in een container met ✕ knop en eventueel +1 knop.
      // OV07 ⭐⭐⭐⭐ uitbreiding gebruikt een vast verhaal, geen woordenlijst → geen +1 knop.
      // OV08 ⭐⭐⭐⭐ uitbreiding idem.
      const isOV07Uitbreiding = (item.categorie === "ov07" && item.niveau === "uitbreiding");
      const isOV08Uitbreiding = (item.categorie === "ov08" && item.niveau === "uitbreiding");
      const supportsPlus1 = ["ov01", "ov02", "ov03", "ov05", "ov06", "ov07", "ov08", "ov09", "ov10", "ov11", "ov12"].includes(item.categorie)
                            && !isOV07Uitbreiding && !isOV08Uitbreiding;
      
      // Check of het max voor dit niveau al bereikt is. De module kan
      // een _maxPerNiveau-object hebben dat per niveau het comfort-max
      // op 1 A4 vastlegt. Als dat ontbreekt: oneindig (oude gedrag).
      let maxBereikt = false;
      let maxVoorNiveau = null;
      if (supportsPlus1) {
        const module = window.SpellingModules?.[item.categorie];
        const max = module?._maxPerNiveau?.[item.niveau];
        if (typeof max === "number") {
          maxVoorNiveau = max;
          const tellerKey = (item.categorie === "ov06") ? "aantalZinnen" : "aantalWoorden";
          const huidig = item.opties?.[item.categorie]?.[tellerKey] || 0;
          if (huidig >= max) maxBereikt = true;
        }
      }
      
      const plus1Label = item.categorie === "ov06" ? "➕ 1 zin erbij" : "➕ 1 woord erbij";
      const plus1Title = maxBereikt
        ? `Maximum bereikt (${maxVoorNiveau} per blad) — verwijder eerst een woord met ✕`
        : `Voeg 1 ${item.categorie === 'ov06' ? 'zin' : 'woord'} toe`;
      const plusKnop = supportsPlus1
        ? `<button class="bundel-item-plus-knop ${maxBereikt ? 'is-uitgegrijsd' : ''}" data-item-id="${item.id}" title="${plus1Title}" ${maxBereikt ? 'disabled' : ''}>${plus1Label}</button>`
        : "";
      html += `
        <div class="bundel-item-wrap" data-item-id="${item.id}">
          <button class="bundel-item-verwijder-knop" data-item-id="${item.id}" title="Verwijder dit werkblad">✕</button>
          ${plusKnop}
          ${this.toonOplossingenInPreview ? this._renderItemHTML(item, true) : item.html}
        </div>`;
    }
    preview.innerHTML = html;
    preview.querySelectorAll(".bundel-item-wrap").forEach((wrap, i) => {
      const item = this.items[i];
      if (item.letterPool) this._toonLetterblad(wrap, item);
      else if (item.a4) window.SpellingA4.toon(wrap, item, this);
    });

    window.zisaSpellingKop?.(preview);
    // Teken canvases
    if (window.SpellingSchrijflijnen) {
      window.SpellingSchrijflijnen.tekenAlle(preview);
    }
    window.SpellingPreviewSchaal?.pasAan(preview);

    // Verwijder-knoppen koppelen
    preview.querySelectorAll(".bundel-item-verwijder-knop").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.verwijder(btn.dataset.itemId);
      });
    });
    
    // +1 woord knoppen koppelen
    preview.querySelectorAll(".bundel-item-plus-knop").forEach(btn => {
      btn.addEventListener("click", (e) => {
        e.stopPropagation();
        this.voegEenWoordToe(btn.dataset.itemId);
      });
    });
    
    // ✕ verwijder-knoppen op individuele woorden/zinnen koppelen.
    // We gebruiken event-delegation op de wrap zodat we niet voor elke knop
    // apart een listener moeten registreren — er kunnen er veel zijn.
    preview.querySelectorAll(".bundel-item-wrap").forEach(wrap => {
      const itemId = wrap.dataset.itemId;
      wrap.addEventListener("click", (e) => {
        const vervang = e.target.closest(".prent-vervang-knop");
        if (vervang) {
          e.stopPropagation();
          this.vervangPrentVanItem(itemId, vervang.dataset.woord);
          return;
        }
        const knop = e.target.closest(".rij-verwijder-knop");
        if (!knop) return;
        e.stopPropagation();
        const woordTekst = knop.dataset.woord;
        if (woordTekst) {
          this.verwijderWoordVanItem(itemId, woordTekst);
        }
      });
    });
  },

  vervangPrentVanItem: function(itemId, woordTekst) {
    const item = this.items.find(i => i.id === itemId);
    if (!item || item.categorie !== "ov01") return;
    const blad = document.createElement("div");
    blad.innerHTML = item.html;
    const volgorde = Array.from(blad.querySelectorAll(".ov01-cel[data-woord]"), cel => cel.dataset.woord);
    const index = volgorde.indexOf(woordTekst);
    if (index < 0) return;
    const graad = item.opties.graad || 1;
    const bibliotheek = window.SpellingWoordenbibliotheek?.["graad" + graad] || {};
    const alleWoorden = Object.entries(bibliotheek).flatMap(([categorie, cat]) =>
      (cat.woorden || []).map(w => ({ ...w, categorie, graad })));
    const pool = [...(item.gekozenWoordenSnapshot || []), ...alleWoorden];
    const huidigeWoorden = volgorde.map(tekst => pool.find(w => w.tekst === tekst));
    const huidig = huidigeWoorden[index];
    if (!huidig || huidigeWoorden.some(w => !w)) return;
    const kandidaten = pool.filter(w => w.afbeelding && w.categorie === huidig.categorie);
    const uniek = window.SpellingDedup
      ? window.SpellingDedup.ontdubbel(window.SpellingDedup.verschilt(kandidaten, huidigeWoorden))
      : kandidaten.filter(w => !volgorde.includes(w.tekst));
    if (!uniek.length) {
      alert("Er is geen andere prent beschikbaar binnen deze spellingcategorie.");
      return;
    }
    huidigeWoorden[index] = uniek[Math.floor(Math.random() * uniek.length)];
    if (item.a4) {
      window.SpellingA4.vervangPrent(item,woordTekst,huidigeWoorden[index],this);
      return;
    }
    item.gekozenWoordenSnapshot = JSON.parse(JSON.stringify(huidigeWoorden));
    item.opties.ov01.woordVolgorde = huidigeWoorden.map(w => w.tekst);
    delete item.a4;
    item.html = this._renderItemHTML(item, false);
    window.SpellingA4.start(item, this);
    this._renderPreview();
  },

  /* === Voeg 1 woord/zin toe aan een specifiek bundel-item === */
  voegEenWoordToe: function(itemId) {
    const item = this.items.find(i => i.id === itemId);
    if (!item) return;
    if (item.letterPool) return this._bewerkLetterblad(item);
    
    const cat = item.categorie;
    const modOpties = item.opties[cat];
    if (!modOpties) {
      console.warn("Geen opties gevonden voor item:", itemId);
      return;
    }
    
    // OV06 heeft 'aantalZinnen' i.p.v. 'aantalWoorden'
    const tellerKey = (cat === "ov06") ? "aantalZinnen" : "aantalWoorden";
    if (typeof modOpties[tellerKey] !== "number") {
      console.warn(`Kan ${tellerKey} niet vinden voor item:`, itemId);
      return;
    }
    
    // Check 1: max-per-niveau van de module respecteren (als gedefinieerd)
    const module = window.SpellingModules?.[cat];
    const maxVoorNiveau = module?._maxPerNiveau?.[item.niveau];
    if (typeof maxVoorNiveau === "number" && modOpties[tellerKey] >= maxVoorNiveau) {
      // Hoort niet voor te komen want de knop is disabled, maar
      // defensief checken. Geen alert — gewoon stilletjes negeren.
      return;
    }
    
    // Check 2: zijn er nog woorden beschikbaar in de woordenkiezer?
    const beschikbaar = (window._weekdictee_gekozenWoorden || []).length;
    if (modOpties[tellerKey] >= beschikbaar) {
      const eenheid = (cat === "ov06") ? "zinnen (= woorden)" : "woorden";
      alert(`Geen extra ${eenheid} beschikbaar. Je hebt ${beschikbaar} woorden gekozen, het werkblad gebruikt er al ${modOpties[tellerKey]}. Voeg meer woorden toe in de woordenkiezer.`);
      return;
    }
    
    modOpties[tellerKey] += 1;
    
    // Voeg ook één woord aan de snapshot toe — zodat de module ALTIJD
    // de juiste pool ziet (snapshot + nieuw woord erbij). We kiezen het
    // eerste woord uit de globale pool dat nog niet in de snapshot zit.
    if (item.gekozenWoordenSnapshot && Array.isArray(item.gekozenWoordenSnapshot)) {
      const globalePool = window._weekdictee_gekozenWoorden || [];
      const snapshotTeksten = new Set(item.gekozenWoordenSnapshot.map(w => w.tekst));
      const nieuwWoord = globalePool.find(w => !snapshotTeksten.has(w.tekst));
      if (nieuwWoord) {
        item.gekozenWoordenSnapshot.push(JSON.parse(JSON.stringify(nieuwWoord)));
      }
    }
    
    if (!module) return;
    item.html = this._renderItemHTML(item, false);
    
    this._renderPreview();
  },

  /* === Verwijder één specifiek woord/zin uit een bundel-item === */
  verwijderWoordVanItem: function(itemId, woordTekst) {
    const item = this.items.find(i => i.id === itemId);
    if (!item) return;
    if (item.letterPool) return this._bewerkLetterblad(item, woordTekst);
    
    const cat = item.categorie;
    const modOpties = item.opties[cat];
    if (!modOpties) return;
    
    // Zorg dat snapshot bestaat (oude items hebben hem misschien niet)
    if (!item.gekozenWoordenSnapshot || !Array.isArray(item.gekozenWoordenSnapshot)) {
      item.gekozenWoordenSnapshot = JSON.parse(JSON.stringify(window._weekdictee_gekozenWoorden || []));
    }
    
    // Filter het woord eruit
    item.gekozenWoordenSnapshot = item.gekozenWoordenSnapshot.filter(
      w => w.tekst !== woordTekst
    );
    
    // Verlaag aantal-teller
    const tellerKey = (cat === "ov06") ? "aantalZinnen" : "aantalWoorden";
    if (typeof modOpties[tellerKey] === "number" && modOpties[tellerKey] > 0) {
      modOpties[tellerKey] -= 1;
    }
    
    // Edge case: als er niets meer overblijft, verwijder het hele item
    if (item.gekozenWoordenSnapshot.length === 0 || modOpties[tellerKey] === 0) {
      if (confirm("Dit was het laatste woord. Werkblad helemaal verwijderen?")) {
        this.verwijder(itemId);
      } else {
        // Ongedaan maken: woord teruglezen niet meer mogelijk vanuit hier,
        // dus we verhogen alleen de teller weer en hopen dat de leerkracht
        // de woordenkiezer opnieuw opent.
        modOpties[tellerKey] += 1;
      }
      return;
    }
    
    item.html = this._renderItemHTML(item, false);
    this._renderPreview();
  },

  /* === Render de HTML voor één bundel-item, met snapshot tijdelijk in plaats
       van de globale woordenpool === */
  _renderItemHTML: function(item, metAntwoorden) {
    if (item.a4) return window.SpellingA4.bouw(item, metAntwoorden ? 1 : 0);
    const module = window.SpellingModules?.[item.categorie];
    if (!module) return "";
    module._seed = item.seed;
    
    // Gebruik snapshot als die bestaat, anders val terug op globale pool
    const origineel = window._weekdictee_gekozenWoorden;
    const origineleCategorieIds = window._spellingCategorieIdsSnapshot;
    if (item.gekozenWoordenSnapshot && Array.isArray(item.gekozenWoordenSnapshot)) {
      window._weekdictee_gekozenWoorden = item.gekozenWoordenSnapshot;
    }
    window._spellingCategorieIdsSnapshot = Array.isArray(item.gekozenCategorieIdsSnapshot)
      ? item.gekozenCategorieIdsSnapshot
      : null;
    
    try {
      const html = window.SpellingA4.metSeed(item.seed, () => module.genereerBlad(item.opties, metAntwoorden));
      return window.SpellingKlank.voegOpdrachtDoelToe(html, item.opties,
        window._weekdictee_gekozenWoorden || [], item.gekozenCategorieIdsSnapshot);
    } finally {
      window._weekdictee_gekozenWoorden = origineel;
      window._spellingCategorieIdsSnapshot = origineleCategorieIds;
    }
  },

  /* === Update download/wis knoppen op basis van bundel-status === */
  _updateUI: function() {
    const heeftItems = this.items.length > 0;
    const actiebalk = document.querySelector("#wb-preview-acties");
    if (actiebalk) actiebalk.hidden = !heeftItems;
    
    const dlAlles = document.querySelector("#download-alles");
    const dlOpl = document.querySelector("#download-oplossingen-alles");
    const toonOpl = document.querySelector("#preview-oplossingen-toggle");
    const wisKnop = document.querySelector("#bundel-wis");
    
    [dlAlles, dlOpl, toonOpl, wisKnop].forEach(b => {
      if (!b) return;
      b.classList.toggle("verborgen", !heeftItems);
    });
    if (toonOpl) {
      toonOpl.textContent = this.toonOplossingenInPreview ? "🙈 Verberg oplossingen" : "👁 Toon oplossingen";
      toonOpl.setAttribute("aria-pressed", this.toonOplossingenInPreview ? "true" : "false");
    }

    // Niveau-knoppen: alleen tonen als er werkbladen van dat niveau zijn
    const niveausInBundel = new Set();
    let heeftZonderNiveau = false;
    
    for (const item of this.items) {
      const tijdelijkDiv = document.createElement("div");
      tijdelijkDiv.innerHTML = item.html;
      tijdelijkDiv.querySelectorAll(".werkblad").forEach(wb => {
        if (wb.dataset.niveau) {
          niveausInBundel.add(wb.dataset.niveau);
        } else {
          heeftZonderNiveau = true;
        }
      });
    }

    // Toon niveau-knop alleen als er een werkblad van dat niveau in zit
    // (OV02 zonder niveau telt als 'geldig voor alle niveaus' alleen als er ook niveaus aanwezig zijn)
    ["basis", "kern", "verdieping", "uitbreiding"].forEach(niv => {
      const knop = document.querySelector(`#download-${niv}`);
      if (!knop) return;
      knop.classList.toggle("verborgen", !niveausInBundel.has(niv));
    });
  },

  /* === PDF-export === */
  _toonPDFVoortgang: function(metAntwoorden) {
    document.querySelector("#pdf-maak-loader")?.remove();
    const loader = document.createElement("div");
    loader.id = "pdf-maak-loader";
    loader.setAttribute("role", "status");
    loader.setAttribute("aria-live", "polite");
    loader.innerHTML = `
      <div class="pdf-maak-box">
        <div class="pdf-maak-icoon">${metAntwoorden ? "✅" : "📄"}</div>
        <h3>${metAntwoorden ? "Oplossingen" : "Werkbladen"} worden gemaakt…</h3>
        <p class="pdf-maak-status">Pagina's voorbereiden</p>
        <div class="pdf-maak-balk" aria-hidden="true"><span></span></div>
        <strong class="pdf-maak-procent">10%</strong>
        <small>Even geduld. De download start automatisch.</small>
      </div>`;
    document.body.appendChild(loader);

    const balk = loader.querySelector(".pdf-maak-balk span");
    const procent = loader.querySelector(".pdf-maak-procent");
    const status = loader.querySelector(".pdf-maak-status");
    let waarde = 10;
    const timer = setInterval(() => {
      waarde = Math.min(88, waarde + (waarde < 55 ? 7 : 3));
      balk.style.width = `${waarde}%`;
      procent.textContent = `${waarde}%`;
      if (waarde >= 55) status.textContent = "Pdf netjes opmaken";
    }, 260);
    return { loader, balk, procent, status, timer };
  },

  _sluitPDFVoortgang: function(voortgang, gelukt) {
    if (!voortgang) return;
    clearInterval(voortgang.timer);
    if (!gelukt) {
      voortgang.loader.remove();
      return;
    }
    voortgang.balk.style.width = "100%";
    voortgang.procent.textContent = "100%";
    voortgang.status.textContent = "Klaar — download wordt geopend";
    voortgang.loader.classList.add("pdf-klaar");
    setTimeout(() => voortgang.loader.remove(), 650);
  },

  _exporteerPDF: function(bundelHTML, niveauFilter, metAntwoorden) {
    const preview = document.querySelector("#preview");
    if (!preview) return;
    const voortgang = this._toonPDFVoortgang(metAntwoorden);
    
    // Knop disablen
    const knoppen = document.querySelectorAll(".download-knop, .download-niveau-knop");
    knoppen.forEach(k => k.disabled = true);

    // Bouw kloon van bundel-HTML (alle werkbladen direct als broers/zussen)
    const kloon = document.createElement("div");
    kloon.innerHTML = bundelHTML;
    window.zisaSpellingKop?.(kloon);
    window.ZisaOpdracht?.prepare(kloon);
    // Voorkom dat de preview-fallback een trage prent vervangt vóór de export.
    kloon.querySelectorAll("img[onerror]").forEach(img => img.removeAttribute("onerror"));

    const tijdelijk = document.createElement("div");
    tijdelijk.style.position = "absolute";
    tijdelijk.style.top = "0";
    // Zet tijdelijk OFF-SCREEN (links buiten het beeld) ipv hidden,
    // zodat layout correct berekend wordt door browser. visibility:hidden
    // kan html2pdf in de war brengen bij berekening van page-breaks.
    tijdelijk.style.left = "-99999px";
    tijdelijk.style.width = preview.offsetWidth + "px";
    tijdelijk.style.zIndex = "999999";
    tijdelijk.style.background = "#fff";
    tijdelijk.appendChild(kloon);
    document.body.appendChild(tijdelijk);

    if (window.SpellingSchrijflijnen) {
      window.SpellingSchrijflijnen.tekenAlle(kloon);
    }

    // Wacht meerdere frames + 100ms zodat:
    // 1. Browser klaar is met layout van het tijdelijke element
    // 2. Canvas-tekeningen klaar zijn met paint
    // 3. html2pdf de juiste hoogtes/posities ziet voor page-breaks
    requestAnimationFrame(() => {
      requestAnimationFrame(() => {
        setTimeout(() => {
        const datum = new Date().toISOString().slice(0, 10);
        let suffix = "alles";
        if (niveauFilter) suffix = niveauFilter;
        if (metAntwoorden) suffix = "oplossingen";
        const naam = `spelling-bundel-${suffix}-${datum}.pdf`;

        const pdfOpties = {
          margin: 0,
          filename: naam,
          image: { type: "jpeg", quality: 0.95 },
          html2canvas: {
            scale: 2,
            useCORS: true,
            letterRendering: true,
            backgroundColor: "#ffffff",
            scrollX: 0,
            scrollY: 0
          },
          jsPDF: { unit: "mm", format: "a4", orientation: "portrait" },
          pagebreak: {
            mode: "css",
            before: ".pagina-break-voor",
            avoid: ["img", ".spelling-pdf-rij", ".to-prentvraag", ".to-zinrij", ".werkblad", ".ov01-blad", ".ov07-blad", ".ov08-blad", ".ov09-blad", ".ov10-blad", ".ov11-blad", ".ov12-blad", ".ov13-blad", ".weekdictee-blad", ".ov01-header", ".ov01-stappen", ".ov01-rooster-rij", ".ov01-zin-blok", ".dag-blok", ".ov07-rij", ".ov07-cel", ".ov07-uitbreiding-container", ".ov07-verhaal-origineel", ".ov08-rij", ".ov08-cel", ".ov08-uitbreiding-container", ".ov08-verhaal-origineel", ".ov09-basis-rij", ".ov09-kern-rij", ".ov09-verdieping-rooster", ".ov09-verdieping-afbeeldingen", ".ov09-verdieping-kolommen", ".ov09-verdieping-cel", ".ov09-uitbreiding-rij", ".ov10-header", ".ov10-noteer-rij", ".ov10-wz-rij", ".ov10-kern-rij", ".ov10-ub-rij", ".ov10-afb-grid", ".ov10-vb-grid", ".ov11-kaart", ".ov11-zin", ".ov11-sorteer section", ".ov12-kaart", ".ov12-uitbreiding-rij", ".ov13-basisrij", ".ov13-zin", ".ov13-tekst", ".ov13-herschrijf", ".ov02-rij", ".ov03-cel"]
          }
        };

        window.SpellingPDF.bereidAfbeeldingenVoor(kloon)
          .then(() => window.SpellingPDF.bewaarPDF(kloon, pdfOpties)).then(() => {
          tijdelijk.remove();
          knoppen.forEach(k => k.disabled = false);
          this._sluitPDFVoortgang(voortgang, true);
        }).catch(err => {
          console.error("PDF-export mislukt:", err);
          tijdelijk.remove();
          knoppen.forEach(k => k.disabled = false);
          this._sluitPDFVoortgang(voortgang, false);
          alert(err.name === "PrentFout" ? err.message : "PDF-export mislukt. Probeer opnieuw.");
        });
        }, 200);
      });
    });
  }
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => window.SpellingBundel.init());
} else {
  window.SpellingBundel.init();
}
