/* ==========================================================
   Module: Weekdictee
   Dagelijks dictee voor 1-5 dagen.
   - Woordenkiezer-modal levert de pool van woorden
   - Aantal woorden + aantal zinnen per dag (instelbaar)
   - Verbetering: 3x overschrijven in 3 kolommen
   - Optioneel kleurgecodeerd zinvak (rood-blauw-groen)
   - Optioneel reflectie-blok onderaan
   ========================================================== */

window.SpellingModules = window.SpellingModules || {};

window.SpellingModules.weekdictee = {

  naam: "Weekdictee",
  graad: 1,

  dagen: [
    { id: "ma", label: "maandag" },
    { id: "di", label: "dinsdag" },
    { id: "wo", label: "woensdag" },
    { id: "do", label: "donderdag" },
    { id: "vr", label: "vrijdag" }
  ],

  /* ---------- INSTELLINGEN UI ---------- */
  renderInstellingen: function() {
    let dagBlokken = "";
    for (const dag of this.dagen) {
      dagBlokken += `
        <label class="weekdictee-dag-toggle">
          <input type="checkbox" class="dag-aan" data-dag="${dag.id}" checked>
          <span class="dag-naam">${dag.label}</span>
        </label>`;
    }

    return `
      <h2>Instellingen</h2>

      <!-- STAP 1: Woorden kiezen -->
      <div class="wd-stap">
        <div class="wd-stap-kop">
          <span class="wd-stap-nr">1</span>
          <span class="wd-stap-titel">Kies je woorden</span>
        </div>
        <button class="wd-kiezer-knop" id="wd-open-kiezer" type="button">
          📋 Open woordenkiezer
        </button>
        <p class="wd-stap-info" id="wd-keuze-info">
          Nog geen woorden gekozen.
        </p>
      </div>

      <!-- STAP 2: Dagen -->
      <div class="wd-stap">
        <div class="wd-stap-kop">
          <span class="wd-stap-nr">2</span>
          <span class="wd-stap-titel">Welke dagen?</span>
        </div>
        <div class="weekdictee-dagen-lijst" id="weekdictee-dagen">
          ${dagBlokken}
        </div>
      </div>

      <!-- STAP 3: Aantallen -->
      <div class="wd-stap">
        <div class="wd-stap-kop">
          <span class="wd-stap-nr">3</span>
          <span class="wd-stap-titel">Aantallen</span>
        </div>
        <div style="display:grid; grid-template-columns:1fr 1fr; gap:8px;">
          <label>Woorden per dag
            <input type="number" id="wd-woorden" min="1" max="10" value="5">
          </label>
          <label>Zinnen per dag
            <input type="number" id="wd-zinnen" min="0" max="3" value="1">
          </label>
        </div>
        <label style="margin-top:8px; display:flex; align-items:center; gap:6px; font-size:0.88rem;">
          <input type="checkbox" id="wd-vrijdag-herhaling">
          Vrijdag = herhaling van ma-do woorden
        </label>
      </div>

      <!-- STAP 4: Schrijflijnen -->
      <div class="wd-stap">
        <div class="wd-stap-kop">
          <span class="wd-stap-nr">4</span>
          <span class="wd-stap-titel">Schrijflijnen</span>
        </div>
        <label>Type schrijflijn</label>
        <div class="lijntype-keuze" id="wd-lijntype">
          <label class="lijntype-radio">
            <input type="radio" name="wd-lt" value="type1">
            <span class="lijntype-naam">
              <canvas class="lijntype-preview" data-preview-type="type1" width="80" height="32"></canvas>
              <span class="lijntype-label">Type 1<br><small>klassiek hulp</small></span>
            </span>
          </label>
          <label class="lijntype-radio">
            <input type="radio" name="wd-lt" value="type2">
            <span class="lijntype-naam">
              <canvas class="lijntype-preview" data-preview-type="type2" width="80" height="32"></canvas>
              <span class="lijntype-label">Type 2<br><small>standaard</small></span>
            </span>
          </label>
          <label class="lijntype-radio">
            <input type="radio" name="wd-lt" value="type3" checked>
            <span class="lijntype-naam">
              <canvas class="lijntype-preview" data-preview-type="type3" width="80" height="32"></canvas>
              <span class="lijntype-label">Type 3<br><small>kleurgecodeerd</small></span>
            </span>
          </label>
          <label class="lijntype-radio">
            <input type="radio" name="wd-lt" value="type4">
            <span class="lijntype-naam">
              <canvas class="lijntype-preview" data-preview-type="type4" width="80" height="32"></canvas>
              <span class="lijntype-label">Type 4<br><small>grijs-blauw</small></span>
            </span>
          </label>
          <label class="lijntype-radio">
            <input type="radio" name="wd-lt" value="type5">
            <span class="lijntype-naam">
              <canvas class="lijntype-preview" data-preview-type="type5" width="80" height="32"></canvas>
              <span class="lijntype-label">Type 5<br><small>intens kleur</small></span>
            </span>
          </label>
          <label class="lijntype-radio">
            <input type="radio" name="wd-lt" value="type6">
            <span class="lijntype-naam">
              <canvas class="lijntype-preview" data-preview-type="type6" width="80" height="32"></canvas>
              <span class="lijntype-label">Type 6<br><small>enkele lijn</small></span>
            </span>
          </label>
          <label class="lijntype-radio">
            <input type="radio" name="wd-lt" value="type7">
            <span class="lijntype-naam">
              <canvas class="lijntype-preview" data-preview-type="type7" width="80" height="32"></canvas>
              <span class="lijntype-label">Type 7<br><small>twee lijnen</small></span>
            </span>
          </label>
        </div>

        <label style="margin-top:10px">Hoogte</label>
        <div class="subtype-knoppen" id="wd-lijnhoogte">
          <button data-hoogte="middel" type="button">Middel</button>
          <button class="actief" data-hoogte="klein" type="button">Klein</button>
        </div>
      </div>

      <!-- STAP 5: Reflectie -->
      <div class="wd-stap">
        <div class="wd-stap-kop">
          <span class="wd-stap-nr">5</span>
          <span class="wd-stap-titel">Reflectie</span>
        </div>
        <label style="display:flex; align-items:center; gap:6px;">
          <input type="checkbox" id="wd-reflectie" checked>
          Reflectievraag onderaan
        </label>
        <label style="margin-top:6px">Reflectievraag (bewerkbaar)
          <input type="text" id="wd-reflectie-tekst" value="Wat vond ik van de dagelijkse spelling deze week?">
        </label>
      </div>

      <!-- WEEKDICTEE EIGEN ACTIES -->
      <div class="ov-instel-blok wd-acties-blok">
        <button id="wd-vernieuw" class="primair" type="button" style="width:100%;">
          ↻ Vernieuw voorbeeld
        </button>
        <button id="wd-download" class="secundair" type="button" style="width:100%; margin-top:6px;">
          ⬇ Download weekdictee als PDF
        </button>
        <button id="wd-download-opl" class="secundair" type="button" style="width:100%; margin-top:6px;">
          ⬇ Download oplossingen
        </button>
        <p class="wd-stap-info" style="margin-top:8px;">
          Tip: weekdictee staat los van de bundel. Het is al een complete reeks per week.
        </p>
      </div>
    `;
  },

  /* Geen oefenvormen-tabs voor weekdictee — andere structuur.
     Lege array zodat het tabblok niets toont, maar het systeem niet crasht. */
  oefenvormenPerNiveau: { basis: [], kern: [], verdieping: [] },

  /* ---------- WERKBLAD GENEREREN ---------- */
  genereerBlad: function(opties, metAntwoorden = false) {

    // Welke dagen actief?
    const actieveDagen = this.dagen.filter(d => opties.weekdictee?.dagen?.[d.id] !== false);
    if (actieveDagen.length === 0) {
      return `<div class="werkblad"><p>Vink minstens één dag aan.</p></div>`;
    }

    const aantalWoorden = opties.weekdictee?.aantalWoorden || 5;
    const aantalZinnen  = opties.weekdictee?.aantalZinnen ?? 1;
    const zinStijl      = opties.weekdictee?.zinStijl || "kleur";
    const reflectieAan  = opties.weekdictee?.reflectieAan !== false;
    const reflectieText = opties.weekdictee?.reflectieText || "Wat vond ik van de dagelijkse spelling deze week?";
    const titel         = opties.weekdictee?.titel || (opties.graad === 2 ? "Mijn weekdictee — graad 2" : "Dagelijkse kost spelling");
    const vrijdagHerhaling = opties.weekdictee?.vrijdagHerhaling !== false;

    // Gekozen woorden uit de woordenkiezer
    const gekozenWoorden = window._weekdictee_gekozenWoorden || [];

    if (gekozenWoorden.length === 0) {
      return `<div class="werkblad">
        <div class="weekdictee-empty">
          <h3>📋 Nog geen woorden gekozen</h3>
          <p>Klik op <strong>"Open woordenkiezer"</strong> in de zijbalk om woorden te selecteren voor je weekdictee.</p>
        </div>
      </div>`;
    }

    // Dagen verdelen over pagina's: 2 dagen per pagina
    const dagenPerPagina = aantalZinnen >= 2 ? 1 : 2;
    const paginaList = [];
    for (let i = 0; i < actieveDagen.length; i += dagenPerPagina) {
      paginaList.push(actieveDagen.slice(i, i + dagenPerPagina));
    }

    // Set die bijhoudt welke zinnen al gebruikt zijn deze week. 
    // Pedagogisch: vrijdag mag dezelfde WOORDEN herhalen, maar niet 
    // exact dezelfde zinnen. Als een zin al gebruikt is, valt _maakZin
    // terug op een auto-sjabloon zodat de leerling iets nieuws ziet.
    const gebruikteZinnen = new Set();
    const klanken = this._klankSelectie(gekozenWoorden);

    // Leg de volledige week vooraf vast. Zo kan vrijdag gegarandeerd
    // herhalen wat maandag tot donderdag werkelijk aan bod kwam, of juist
    // alleen nog ongebruikte woorden nemen wanneer de leerkracht dat kiest.
    const aantalPerDag = aantalWoorden + aantalZinnen;
    const weekSelecties = {};
    const geoefend = [];
    const gebruikteSleutels = new Set();
    const sleutel = w => `${w?.categorie || ""}|${w?.tekst || String(w || "")}`;

    actieveDagen.forEach((dag, dagIndex) => {
      let selectie = [];
      if (dag.id === "vr" && vrijdagHerhaling) {
        const uniekeHerhaling = [...new Map(geoefend.map(w => [sleutel(w), w])).values()];
        selectie = this._kiesGebalanceerdeMix(uniekeHerhaling, aantalPerDag, dagIndex);
      } else {
        const nogNietGebruikt = gekozenWoorden.filter(w => !gebruikteSleutels.has(sleutel(w)));
        selectie = this._kiesGebalanceerdeMix(nogNietGebruikt, aantalPerDag, dagIndex);
        if (selectie.length < aantalPerDag && dag.id !== "vr") {
          const alGekozen = new Set(selectie.map(sleutel));
          const aanvulling = gekozenWoorden.filter(w => !alGekozen.has(sleutel(w)));
          selectie.push(...this._kiesGebalanceerdeMix(
            aanvulling,
            aantalPerDag - selectie.length,
            dagIndex + selectie.length
          ));
        }
      }
      weekSelecties[dag.id] = selectie;
      if (dag.id !== "vr") {
        selectie.forEach(w => {
          geoefend.push(w);
          gebruikteSleutels.add(sleutel(w));
        });
      }
    });

    let html = "";
    paginaList.forEach((paginaDagen, paginaIdx) => {
      const isEerstePagina = paginaIdx === 0;
      const isLaatstePagina = paginaIdx === paginaList.length - 1;

      html += `<div class="werkblad weekdictee-blad${metAntwoorden ? ' met-antwoorden' : ''}">`;

      if (isEerstePagina) {
        const oplossingBadge = metAntwoorden
          ? `<span class="oplossingen-badge">OPLOSSINGEN</span>`
          : "";
        html += `
          <div class="weekdictee-header">
            <div class="weekdictee-naam-rij">
              <span data-bewerk-id="naamlabel">Naam:</span>
              <span class="naam-lijn-lang"></span><span>Datum:</span><span class="naam-lijn-lang" style="flex:0 1 32%"></span>
            </div>
            <h2 class="weekdictee-titel" data-bewerk-id="titel">${titel}${oplossingBadge}</h2>
          </div>`;
      }

      paginaDagen.forEach(dag => {
        html += this._renderDagBlok(dag, opties, aantalWoorden, aantalZinnen, zinStijl, gekozenWoorden, metAntwoorden, gebruikteZinnen, weekSelecties[dag.id], klanken);
      });

      if (isLaatstePagina && reflectieAan) {
        html += `
          <div class="weekdictee-reflectie">
            <p class="weekdictee-reflectie-vraag" data-bewerk-id="reflectie">${reflectieText}</p>
            <div class="weekdictee-reflectie-vakjes">
              <div class="reflectie-emoji">😀</div>
              <div class="reflectie-emoji">🙂</div>
              <div class="reflectie-emoji">😐</div>
              <div class="reflectie-emoji">😟</div>
            </div>
          </div>`;
      }

      html += `</div>`;
    });

    return html;
  },

  _renderDagBlok: function(dag, opties, aantalWoorden, aantalZinnen, zinStijl, gekozenWoorden, metAntwoorden, gebruikteZinnen, voorafGekozen, klanken) {
    const pool = gekozenWoorden || [];
    const dagIdx = this.dagen.findIndex(d => d.id === dag.id);
    const startIdx = dagIdx * (aantalWoorden + aantalZinnen);

    const sel = Array.isArray(voorafGekozen)
      ? voorafGekozen
      : this._kiesWoordenVoorDag(pool, aantalWoorden + aantalZinnen, startIdx);
    const woordenVoorDag = sel.slice(0, aantalWoorden);
    const woordenVoorZin = sel.slice(aantalWoorden, aantalWoorden + aantalZinnen);

    // Lijntype + hoogte uit opties (komen uit instellingen)
    const lijntype = opties.weekdictee?.lijntype || "type3";
    const lijnhoogte = opties.weekdictee?.lijnhoogte || "middel";
    const sl = window.SpellingSchrijflijnen;

    // Bereken alle dictee-vormen die deze dag al voorkomen als WOORD.
    // Die mogen niet ook in de oefenzin verschijnen — zo komt het woord
    // niet dubbel voor en blijft de zin "verrassend" voor de leerling.
    const vermijdInZin = woordenVoorDag
      .map(w => this._dicteeVorm(w))
      .filter(v => v && v.length > 0);

    // Woord-lijntjes (links) — schrijflijn-canvas in plaats van CSS-onderlijn
    let woordLijntjes = "";
    for (let i = 0; i < aantalWoorden; i++) {
      const w = woordenVoorDag[i];
      const tonen = w ? this._toonWoord(w) : "";
      const woordTekst = w ? (typeof w === "string" ? w : w.tekst) : "";
      const inhoud = metAntwoorden && tonen
        ? `<span class="antwoord" data-bewerk-id="wd-w-${dag.id}-${i}">${tonen}</span>`
        : "";
      const lijn = sl
        ? `<div class="wd-canvas-wrap">${sl.htmlCanvas(lijntype, lijnhoogte, 220)}</div>`
        : `<div class="dag-woord-lijn-fallback"></div>`;
      // data-woord-tekst gebruikt de GRONDVORM (woord.tekst) want dat is
      // waarop _weekdictee_gekozenWoorden gefilterd wordt bij verwijderen.
      // data-dictee-vorm bewaart de getoonde vorm voor UI (tooltip etc).
      const dicteeVorm = this._dicteeVorm(w);
      const dataAttr = woordTekst ? ` data-woord-tekst="${woordTekst.replace(/"/g, '&quot;')}"` : "";
      const dataVorm = dicteeVorm ? ` data-dictee-vorm="${dicteeVorm.replace(/"/g, '&quot;')}"` : "";
      woordLijntjes += `<div class="dag-woord-rij"${dataAttr}${dataVorm}>${inhoud}${lijn}</div>`;
    }

    // Verbeter-rooster (2 kolommen × n rijen, elk met canvas-schrijflijn)
    let verbeterRooster = "";
    for (let i = 0; i < aantalWoorden; i++) {
      let rij = `<div class="verbeter-rij">`;
      for (let k = 0; k < 2; k++) {
        const cellijn = sl
          ? `<div class="wd-canvas-wrap">${sl.htmlCanvas(lijntype, lijnhoogte, 180)}</div>`
          : `<div class="verbeter-cel-fallback"></div>`;
        rij += `<div class="verbeter-cel">${cellijn}</div>`;
      }
      rij += `</div>`;
      verbeterRooster += rij;
    }

    // Zinnen onderaan dag — schrijflijn-canvas in plaats van blauw zinvak.
    // De zin gebruikt een woord uit woordenVoorZin (= de "extra" gekozen
    // woorden die NIET in de woordkolom staan). Pedagogisch ideaal: zo
    // krijgt de leerling een EXTRA stukjeswoord in een zin dat hij niet
    // al apart heeft geschreven. We geven vermijdInZin mee zodat de
    // zin geen ander dictee-woord van die dag bevat.
    // gebruikteZinnen tracking voorkomt dat dezelfde zin twee keer in de
    // week verschijnt (belangrijk voor vrijdag-herhaling).
    let zinSectie = "";
    for (let i = 0; i < aantalZinnen; i++) {
      const zinWoord = woordenVoorZin[i] || woordenVoorDag[0];
      const zinWoordTekst = zinWoord ? (typeof zinWoord === "string" ? zinWoord : zinWoord.tekst) : "";
      const leestekenIndex = dagIdx * Math.max(1, aantalZinnen) + i;
      const gezinTekst = zinWoord
        ? this._maakZin(zinWoord, vermijdInZin, gebruikteZinnen, leestekenIndex, klanken)
        : "";
      if (gezinTekst) {
        // Onthoud de gegenereerde zin zodat hij niet opnieuw verschijnt.
        if (gebruikteZinnen) gebruikteZinnen.add(gezinTekst.toLowerCase());
      }
      const zinInhoud = metAntwoorden && zinWoord
        ? `<span class="antwoord zin-antwoord" data-bewerk-id="wd-z-${dag.id}-${i}">${gezinTekst}</span>`
        : "";
      const zinLijn = sl
        ? `<div class="wd-zin-canvas-wrap">${sl.htmlCanvas(lijntype, lijnhoogte, 700)}</div>`
        : `<div class="zinvak zinvak-${zinStijl}-fallback"></div>`;
      const dataAttr = zinWoordTekst ? ` data-woord-tekst="${zinWoordTekst.replace(/"/g, '&quot;')}"` : "";
      zinSectie += `<div class="wd-zin-rij"${dataAttr}>${zinInhoud}${zinLijn}</div>`;
    }

    return `
      <div class="dag-blok">
        <div class="dag-blok-kop">
          <div class="dag-kop-links" data-bewerk-id="dag-${dag.id}">${dag.label} ___/___/______</div>
          <div class="dag-kop-rechts">Ik verbeter mijn fouten hier</div>
        </div>
        <div class="dag-blok-body">
          <div class="dag-woorden">${woordLijntjes}</div>
          <div class="dag-verbeter">${verbeterRooster}</div>
        </div>
        ${zinSectie ? `<div class="dag-zinnen">${zinSectie}</div>` : ""}
      </div>`;
  },

  /* Kies woorden voor één specifieke dag.
     De startIdx zorgt dat verschillende dagen uit verschillende delen van
     de pool kiezen zodat er minder overlap is. */
  _kiesWoordenVoorDag: function(pool, aantal, startIdx) {
    if (pool.length === 0) return [];
    // Maak een verschoven kopie van de pool
    const verschoven = pool.slice(startIdx % pool.length).concat(pool.slice(0, startIdx % pool.length));
    return this._kiesWoorden(verschoven, aantal);
  },

  /* Geef de tekst voor weergave in het DICTEE.
     
     Niet altijd is woord.tekst de juiste vorm: bij stukjeswoorden,
     meervouden en verkleinwoorden staat de pedagogisch correcte vorm
     in een ander veld (meervoud, verklein). De keuze hangt af van de
     categorie-groep — die we ophalen uit de woordenbibliotheek.
     
     Voorbeelden:
     - { tekst: "kat", meervoud: "katten" } in cat met groep "verdubbel-verenkel"
       → toont "de katten" (regel speelt bij verdubbeling)
     - { tekst: "boek", verklein: "boekje" } in cat met groep "verkleinwoorden"
       → toont "het boekje"
     - { tekst: "kat", meervoud: "katten" } in cat met groep "korte-klanken"
       → toont "de kat" (klankzuiver dictee, regel speelt niet)
     
     Het woord-object zelf onthoudt zijn categorie niet — die wordt
     meegegeven via de "categorie"-property die de woordenkiezer toevoegt
     bij selectie. Als die ontbreekt valt het terug op woord.tekst. */
  _toonWoord: function(w) {
    if (!w) return "";
    if (typeof w === "string") return w; // legacy

    // Bepaal de te tonen vorm op basis van groep van de categorie waar
    // dit woord onder is aangevinkt.
    const vorm = this._dicteeVorm(w);
    if (w.lidwoord) return `${w.lidwoord} ${vorm}`;
    return vorm;
  },

  /* Geef alleen de woordtekst (zonder lidwoord) in zijn dictee-vorm.
     
     Belangrijk: de woordenkiezer kopieert alleen { tekst, lidwoord,
     categorie, leerjaar } naar zijn gekozen-lijst — niet de meervoud/
     verklein-velden. Daarom zoeken we die hier op uit de bibliotheek
     via categorie + tekst. */
  _dicteeVorm: function(w) {
    if (!w) return "";
    if (typeof w === "string") return w;

    const groep = this._groepVoor(w);

    // Bij werkwoorden hoort de persoonsvorm altijd bij een onderwerp.
    // Gebruik verschillende onderwerpen, maar kies ze deterministisch zodat
    // dezelfde preview en PDF dezelfde vorm blijven tonen.
    if (groep && groep.startsWith("werkwoorden-")) {
      const origineel = this._origineelWoord(w) || w;
      const onderwerpen = ["ik", "jij", "hij", "wij", "jullie", "zij"];
      const som = String(w.tekst || "").split("").reduce((t, c) => t + c.charCodeAt(0), 0);
      const onderwerp = onderwerpen[som % onderwerpen.length];
      const meervoud = onderwerp === "wij" || onderwerp === "jullie" || onderwerp === "zij";

      if (groep === "werkwoorden-ott" && origineel.ott?.[onderwerp]) {
        return `${onderwerp} ${origineel.ott[onderwerp]}`;
      }
      if ((groep === "werkwoorden-ovt-zwak" || groep === "werkwoorden-ovt-sterk") && origineel.ovt?.[onderwerp]) {
        return `${onderwerp} ${origineel.ovt[onderwerp]}`;
      }
      if (groep === "werkwoorden-vtt" && origineel.deelwoord) {
        const gebruiktZijn = (origineel.hulpww || [])[0] === "zijn";
        const hulp = gebruiktZijn
          ? (meervoud ? "zijn" : onderwerp === "ik" ? "ben" : onderwerp === "jij" ? "bent" : "is")
          : (meervoud ? "hebben" : onderwerp === "ik" ? "heb" : onderwerp === "jij" ? "hebt" : "heeft");
        return `${onderwerp} ${hulp} ${origineel.deelwoord}`;
      }
      if (groep === "werkwoorden-vvt" && origineel.deelwoord) {
        const gebruiktZijn = (origineel.hulpww_ovt || [])[0] === "was";
        const hulp = gebruiktZijn ? (meervoud ? "waren" : "was") : (meervoud ? "hadden" : "had");
        return `${onderwerp} ${hulp} ${origineel.deelwoord}`;
      }
    }

    // Voor stukjeswoord-categorieën (verdubbel-verenkel) en meervouden:
    // toon de meervoud-vorm als die er is.
    if (groep === "verdubbel-verenkel" || groep === "stukjeswoorden" || groep === "meervouden") {
      const mv = w.meervoud || this._origineelVeld(w, "meervoud");
      if (mv) return mv;
    }
    // Voor verkleinwoord-categorieën: toon de verklein-vorm.
    if (groep === "verkleinwoorden") {
      const vk = w.verklein || this._origineelVeld(w, "verklein");
      if (vk) return vk;
    }
    // Alle andere groepen, of als het veld ontbreekt: de grondvorm.
    // WW-infinitieven in stukjes-cats hebben hun infinitief in tekst — OK.
    return w.tekst;
  },

  /* Zoek een veld op het ORIGINELE woord-object in de woordenbibliotheek.
     Nodig omdat de woordenkiezer alleen tekst+lidwoord+categorie+leerjaar
     overneemt; meervoud/verklein/ik staan alleen in de bibliotheek-bron. */
  _origineelVeld: function(w, veldnaam) {
    const origineel = this._origineelWoord(w);
    return origineel ? origineel[veldnaam] : null;
  },

  _origineelWoord: function(w) {
    const wb = window.SpellingWoordenbibliotheek;
    if (!wb || !w.categorie) return null;
    const data = wb[`graad${w.leerjaar || 1}`];
    if (!data) return null;
    const cat = data[w.categorie];
    if (!cat || !Array.isArray(cat.woorden)) return null;
    return cat.woorden.find(o => o.tekst === w.tekst) || null;
  },

  /* Helper: zoek de groep op van de categorie waar dit woord onder valt. */
  _groepVoor: function(w) {
    if (!w || !w.categorie) return null;
    const wb = window.SpellingWoordenbibliotheek;
    if (!wb) return null;
    const graad = w.leerjaar || 1;
    const data = wb[`graad${graad}`];
    if (!data) return null;
    const cat = data[w.categorie];
    return cat ? cat.groep : null;
  },

  // Alleen bij expliciete klankdoelen van graad 1. De actieve woorden
  // bepalen de klanken, ook als maar een deel van de groep is gekozen.
  _klankSelectie(pool) {
    const klanken = new Set();
    for (const w of pool) {
      if (Number(w.leerjaar || w.graad || 1) !== 1) continue;
      const match = /^(?:mkm|lk|tw)-([a-z]+)$/.exec(w.categorie || "");
      if (match) klanken.add(match[1]);
    }
    return klanken;
  },

  _klankZin(w, klanken, vermijd, gebruikt, positie) {
    const woord = w.tekst.toLowerCase();
    const lid = w.lidwoord || this._origineelVeld(w, "lidwoord");
    const hoofd = s => s[0].toUpperCase() + s.slice(1);
    const hulp = new Set("de het een is in op aan van en of met om ik je ze we er dit dat wat".split(" "));
    const past = tekst => {
      if (tekst === woord || hulp.has(tekst)) return true;
      if (tekst.endsWith("d")) return false; // Geen extra verlengwoorden in een dicteezin.
      // Alleen eenlettergrepige steunwoorden. Lees de langste klank eerst.
      const delen = tekst.match(/eeuw|ieuw|aai|ooi|oei|ei|ij|au|ou|ie|eu|ui|oe|aa|ee|oo|uu|uw|[aeiouy]/g);
      return delen?.length === 1 && klanken.has(delen[0]) && !/(?:^|[^aeiou])[aeou]$/.test(tekst);
    };
    const speciaal = {
      sip: ["Ik ben sip.", "Is de kip sip?", "Dat is sip."],
      nul: ["Het is nul.", "Is het nul?", "Dat is nul!"],
      nee: ["Het is nee.", "Ze zegt nee.", "Is het nee?", "Ik zeg nee!"],
      vaak: ["Ik slaap vaak.", "Slaap je vaak?", "Ik ga vaak naar het bos.", "Ik slaap vaak laat!"],
      voor: ["Ik loop voor.", "Loop ik voor?", "Ik loop voorop.", "Ik loop voor!"],
      door: ["Ik loop door.", "Loop ik door?", "Loop door!", "Het gaat door."],
      die: ["Ik zie die fiets.", "Is het die?", "Ik zie die.", "Het is die!"],
      niet: ["Ik zie het niet.", "Is het niet diep?", "Ik zie je niet!"],
      koeien: ["Dat zijn koeien.", "Ik zie koeien.", "De koeien loeien.", "Ik hoor koeien."],
      opnieuw: ["Ik doe het opnieuw.", "Doe je het opnieuw?", "Ik doe het opnieuw!"],
      foei: ["Ik zeg foei.", "Foei, je knoeit!", "Foei, ik knoei!"],
      uw: ["Is dat uw boek?", "Dat is uw huis.", "Is het uw tas?", "Dat is uw pen."],
      mijn: ["Dat is mijn ijs.", "Is dat mijn rijst?", "Dat is mijn lijn."],
      kijk: ["Ik kijk.", "Kijk je?", "Kijk!"],
      schrijf: ["Ik schrijf.", "Schrijf je?", "Schrijf!"],
      zie: ["Ik zie je.", "Zie je het?", "Ik zie het!"],
      miauw: ["Ik miauw.", "Miauw je?", "Ik miauw!"]
    };
    // Korte combinaties voor smalle selecties. Ook deze zinnen gaan
    // door dezelfde controle als de twee bestaande zinnenbanken.
    const extra = [
      "Sam pakt de bal.", "De kat krabt.", "De tas hangt aan de kast.",
      "De man lacht.", "De kat ligt op de mat.", "De kat zit op het dak.",
      "De bel rinkelt.", "Ben zet de pet op.", "De pen is weg.", "De kip pikt.",
      "De vis is dik.", "De pop valt.", "De vos loopt in het bos.", "De zon komt op.",
      "De mus rust.", "De pup rent.", "De bus stopt.", "De haan staat naast het paard.",
      "De maan staat laag.", "Het paard slaapt.", "Het paard staat naast de haag.",
      "De fee leest.", "De zee is breed.", "De boot is groot.", "De doos is rood.",
      "De rook komt door het dak.", "De buur huurt een schuur.", "De muur is ruw.",
      "Ik zie een mier.", "De mier is lief.", "De reus kreunt.", "De deur klemt.",
      "De muis is in het huis.", "De duif is in de tuin.", "Ik zoek de koek.",
      "De bloem is geel.", "De haai draait.", "De kraai draait.", "De kooi is mooi.",
      "De koe loeit.", "Ik roei naar de boei.", "De roos is rood.", "De haan staat op het hek."
    ];
    const opties = woord === "bil" ? ["Er zit een stip op de bil."] : [];
    const zin = window.SpellingDicteeZinnen?.zoekVoor?.(woord, this._groepVoor(w), 1);
    if (zin) opties.push(zin.replaceAll("{woord}", woord).replaceAll("{Woord}", hoofd(woord)));
    opties.push(...extra);
    opties.push(...(window.SpellingZinnen?.graad1?.[woord] || []));
    opties.push(...(speciaal[woord] || []));
    if (/^(naai|maai|zaai|gooi|strooi|stoei|knoei|roei|kreun)$/.test(woord)) {
      opties.push(`Ik ${woord}.`, `${hoofd(woord)} ik?`, `${hoofd(woord)}!`);
    } else if (/^(naait|maait|zaait|gooit|strooit|stoeit|loeit|knoeit|roeit|kreunt)$/.test(woord)) {
      opties.push(`Ze ${woord}.`, `${hoofd(woord)} ze?`, `Ze ${woord}!`);
    } else if (lid && !speciaal[woord]) {
      opties.push(`Ik zie ${lid} ${woord}.`, `Waar is ${lid} ${woord}?`, `Dat is ${lid} ${woord}.`, `Is dit ${lid} ${woord}?`, `Dit is ${lid} ${woord}!`, `Is dat ${lid} ${woord}?`, `Het is ${lid} ${woord}.`);
    } else if (!speciaal[woord]) {
      opties.push(`Het is ${woord}.`, `Is dat ${woord}?`, `Dat is ${woord}!`, `Is het ${woord}?`);
    }
    const veilig = opties.filter(z => {
      const woorden = z.toLowerCase().match(/[a-z]+/g) || [];
      return /^[A-Z][a-zA-Z ,!?]*[.!?]$/.test(z) && woorden.includes(woord) &&
        woorden.every(t => past(t) && (t === woord || !vermijd.includes(t)));
    });
    // Bij heel smalle keuzes (bv. enkel 'uw') is soms geen gewone zin
    // mogelijk. Het gekozen woord blijft dan zelf het dicteedoel.
    if (!veilig.length) return `Is het ‘${woord}’?`;
    const vers = veilig.filter(z => !gebruikt?.has(z.toLowerCase()));
    const keuzes = vers.length ? vers : veilig;
    const teken = [".", "?", ".", ".", "!"][positie % 5];
    const passend = keuzes.filter(z => z.endsWith(teken));
    return passend[0] || keuzes[0];
  },

  /* Maak een veilige zin met een woord erin.
     
     Strategie (in volgorde):
     1. Probeer de handmatig-curated dictee-zinnen-bib
        (window.SpellingDicteeZinnen). Dat zijn zinnen die jij zelf hebt
        geschreven met de juiste lj-1-veilige woordenschat per (groep,
        grondvorm)-combinatie. Pedagogisch sterkst.
     2. Als die ontbreekt (null in de bib): val terug op auto-sjablonen
        met enkel functiewoorden. Saaier maar altijd gemaakt.
     
     De Klinkerdief-bib (OV09) gebruiken we NIET — die zinnen bevatten
     woorden die in lj 1 niet gegarandeerd gezien zijn.
     
     Argument `vermijdWoorden`: array van dictee-vormen die NIET in de zin
     mogen voorkomen (de andere dictee-woorden van die dag).
     Argument `gebruikteZinnen`: Set van zinnen die deze week al gebruikt
     zijn (lowercase). Als de gevonden bib-zin al gebruikt is, vallen we 
     terug op auto-sjabloon zodat de leerling iets nieuws ziet. */
  _maakZin: function(woordObj, vermijdWoorden, gebruikteZinnen, leestekenIndex, klanken) {
    if (!woordObj) return "";
    const vermijd = (vermijdWoorden || []).map(w => String(w).toLowerCase());
    const dicteeVorm = this._dicteeVorm(woordObj);
    if (klanken?.size && this._klankSelectie([woordObj]).size) {
      return this._klankZin(woordObj, klanken, vermijd, gebruikteZinnen, leestekenIndex);
    }

    // ---- Strategie 1: handmatige dictee-zinnen-bib ----
    const bib = window.SpellingDicteeZinnen;
    if (bib && typeof bib.zoekVoor === "function" && typeof woordObj === "object") {
      const groep = this._groepVoor(woordObj);
      if (groep) {
        const zin = bib.zoekVoor(woordObj.tekst, groep, woordObj.leerjaar || 1);
        if (zin) {
          // Check ook hier de vermijd-filter — als de leerkracht een zin
          // schreef die toevallig een ander dictee-woord van die dag bevat,
          // vallen we terug op auto-sjabloon zodat het woord niet dubbel komt.
          const lz = zin.toLowerCase();
          const botst = vermijd.some(vw => vw && lz.includes(vw));
          // Skip ook als deze zin al gebruikt is deze week (vrijdag-herhaling).
          const alGebruikt = gebruikteZinnen && gebruikteZinnen.has(lz);
          if (!botst && !alGebruikt) {
            const metVorm = zin
              .replaceAll("{woord}", dicteeVorm)
              .replaceAll("{Woord}", dicteeVorm.charAt(0).toUpperCase() + dicteeVorm.slice(1));
            return this._varieerLeestekens(metVorm, dicteeVorm, leestekenIndex);
          }
        }
      }
    }

    // ---- Strategie 2: veilige auto-sjablonen met functiewoorden ----
    const woord = dicteeVorm;
    const lidwoord = (typeof woordObj === "object" && woordObj.lidwoord) ? woordObj.lidwoord : "de";
    const Lidwoord = lidwoord.charAt(0).toUpperCase() + lidwoord.slice(1);

    // Detecteer of het om een MEERVOUD gaat. Verkleinwoorden zijn ook
    // afgeleide vormen maar grammaticaal enkelvoud — die mogen NIET als
    // meervoud behandeld worden (anders krijgen we "De boekje zijn hier").
    const groep = this._groepVoor(woordObj);
    const grondvorm = (typeof woordObj === "object") ? woordObj.tekst : woord;
    const isMeervoud = lidwoord
      && grondvorm && grondvorm !== woord
      && (groep === "verdubbel-verenkel" || groep === "stukjeswoorden" || groep === "meervouden");

    let sjablonen;
    if (isMeervoud) {
      sjablonen = [
        `Ik zie de ${woord}.`,
        `Ik heb de ${woord}.`,
        `Hier zijn de ${woord}.`,
        `Daar zijn de ${woord}.`,
        `De ${woord} zijn hier.`,
        `De ${woord} zijn daar.`,
        `Ja, ik zie de ${woord}.`,
        `Ik heb veel ${woord}.`
      ];
    } else if (!woordObj.lidwoord) {
      const categorie = String(woordObj.categorie || "");
      const isWerkwoord = categorie.includes("werkwoord") ||
        categorie.includes("achtervoegsel-elen") || categorie.includes("achtervoegsel-eren") ||
        /(?:elen|eren|ieren)$/.test(woord);
      if (isWerkwoord) {
        sjablonen = [
          `Ik kan ${woord}.`,
          `Wij gaan ${woord}.`,
          `Zij willen ${woord}.`,
          `Vandaag mag ik ${woord}.`,
          `Morgen gaan wij ${woord}.`
        ];
      } else {
        sjablonen = [
          `Dat is ${woord}.`,
          `Ik vind het ${woord}.`,
          `Vandaag is het ${woord}.`,
          `Het lijkt mij ${woord}.`,
          `Dat klinkt ${woord}.`
        ];
      }
    } else {
      sjablonen = [
        `Ik zie ${lidwoord} ${woord}.`,
        `Ik heb ${lidwoord} ${woord}.`,
        `Hier is ${lidwoord} ${woord}.`,
        `Daar is ${lidwoord} ${woord}.`,
        `${Lidwoord} ${woord} is hier.`,
        `${Lidwoord} ${woord} is daar.`,
        `Ja, ik zie ${lidwoord} ${woord}.`,
        `Een ${woord}.`
      ];
    }

    // Filter sjablonen die een te vermijden woord bevatten OF al gebruikt zijn
    const veiligeSjablonen = sjablonen.filter(z => {
      const lz = z.toLowerCase();
      if (vermijd.some(vw => vw && lz.includes(vw))) return false;
      if (gebruikteZinnen && gebruikteZinnen.has(lz)) return false;
      return true;
    });
    let fallback;
    if (isMeervoud) fallback = `Ik zie ${woord}.`;
    else if (!woordObj.lidwoord) fallback = `Ik kan ${woord}.`;
    else fallback = `Ik zie ${lidwoord} ${woord}.`;
    const pool = veiligeSjablonen.length > 0 ? veiligeSjablonen : [fallback];
    const idx = Math.floor(this._random() * pool.length);
    return pool[idx];
  },

  /* Leestekens worden niet als losse woorden gedicteerd. Ze komen
     verspreid in de gewone zinnen voor. De vaste weekpositie zorgt dat
     een blad niet toevallig uitsluitend zinnen met een punt bevat. */
  _varieerLeestekens: function(gewoneZin, dicteeVorm, positie) {
    if (!Number.isFinite(positie)) return gewoneZin;
    const woord = String(dicteeVorm || "").trim();
    const soort = ((positie % 7) + 7) % 7;

    if (soort === 1) {
      return `Luister goed, want nu hoor je ‘${woord}’.`;
    }
    if (soort === 3) {
      return `Kun jij ‘${woord}’ correct schrijven?`;
    }
    if (soort === 4) {
      return `Schrijf ‘${woord}’ heel zorgvuldig op!`;
    }
    return gewoneZin;
  },

  /* Pseudo-random met seed (zelfde aanpak als klankzuiver-module) */
  _seed: null,
  _random: function() {
    if (this._seed === null) return Math.random();
    let t = (this._seed += 0x6D2B79F5);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  },

  _kiesWoorden: function(woorden, n) {
    const kopie = [...woorden];
    const uit = [];
    for (let i = 0; i < n && kopie.length > 0; i++) {
      const idx = Math.floor(this._random() * kopie.length);
      uit.push(kopie.splice(idx, 1)[0]);
    }
    return uit;
  },

  /* Verdeel de gekozen woorden rondgaand over de aangevinkte categorieën.
     Daardoor krijgt niet eerst één categorie alle plaatsen. De startgroep
     verschuift per dag, zodat ook bij weinig woorden per dag alle gekozen
     categorieën in de loop van de week aan bod komen. */
  _kiesGebalanceerdeMix: function(woorden, n, startVerschuiving) {
    const perCategorie = new Map();
    (woorden || []).forEach(woord => {
      const categorie = woord?.categorie || "zonder-categorie";
      if (!perCategorie.has(categorie)) perCategorie.set(categorie, []);
      perCategorie.get(categorie).push(woord);
    });

    const categorieen = [...perCategorie.keys()];
    if (categorieen.length === 0 || n <= 0) return [];
    categorieen.forEach(categorie => {
      perCategorie.set(categorie, this._kiesWoorden(
        perCategorie.get(categorie),
        perCategorie.get(categorie).length
      ));
    });

    const start = Math.abs(Number(startVerschuiving) || 0) % categorieen.length;
    const volgorde = categorieen.slice(start).concat(categorieen.slice(0, start));
    const resultaat = [];
    let vooruitgang = true;
    while (resultaat.length < n && vooruitgang) {
      vooruitgang = false;
      for (const categorie of volgorde) {
        const bak = perCategorie.get(categorie);
        if (bak && bak.length > 0 && resultaat.length < n) {
          resultaat.push(bak.shift());
          vooruitgang = true;
        }
      }
    }
    return resultaat;
  }
};
