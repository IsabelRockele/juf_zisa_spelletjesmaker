// modules/vraagstukken.js — Vraagstuk Generator module
// Juf Zisa — jufzisa.be — PRO versie (10/dag per gebruiker)

window.VraagstukkenModule = (() => {

  // ── STAAT ────────────────────────────────────────────────────
  let gegenereerdeVraagstukken = [];
  let huidigVraagstuk = null;
  const CLOUD_FUNCTION_URL = 'https://europe-west1-zisa-spelletjesmaker-pro.cloudfunctions.net/genereerVraagstuk';

  // ── GEBRUIKER INSTELLEN (aangeroepen vanuit PRO guard) ───────
  function setUser() {}

  // ── DAGELIJKS LIMIET (localStorage per gebruiker) ────────────
  async function haalIdToken() {
    const [{ initializeApp, getApps }, { getAuth }] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js')
    ]);
    const config = {
      apiKey: 'AIzaSyA1svbzlhdjiiDMyRIgqQq1jSu_F8li3Bw',
      authDomain: 'zisa-spelletjesmaker-pro.firebaseapp.com',
      projectId: 'zisa-spelletjesmaker-pro',
      storageBucket: 'zisa-spelletjesmaker-pro.appspot.com',
      messagingSenderId: '828063957776',
      appId: '1:828063957776:web:8d8686b478846fe980db95'
    };
    const app = getApps().find((item) => item.options.projectId === 'zisa-spelletjesmaker-pro') || initializeApp(config);
    const auth = getAuth(app);
    await auth.authStateReady();
    const user = auth.currentUser;
    if (!user) throw new Error('Meld je opnieuw aan bij Zisa Tools PRO.');
    return user.getIdToken();
  }

  async function roepBeveiligdeFunctie(body) {
    const token = await haalIdToken();
    const resp = await fetch(CLOUD_FUNCTION_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${token}`
      },
      body: JSON.stringify(body)
    });
    const data = await resp.json().catch(() => ({}));
    if (!resp.ok || data.error) throw new Error(data.error || 'De aanvraag is mislukt.');
    return data;
  }

  // De server is de enige bron van waarheid voor de daglimiet.
  async function haalTellerOp() { return 0; }
  async function verhoogTeller() {}

  // ── LIMIET BADGE UPDATEN ─────────────────────────────────────
  async function updateLimietBadge(status) {
    const badge = document.getElementById('vs-limiet-badge');
    if (!badge) return;
    try {
      status = status || await roepBeveiligdeFunctie({ action: 'status' });
    } catch (e) {
      console.error('AI-limiet laden mislukt:', e);
      badge.textContent = e?.message || 'Aanmelden vereist';
      badge.className = 'vs-limiet-badge leeg';
      return;
    }
    const resterend = Math.max(0, Number(status.remaining || 0));
    const limiet = Number(status.limit || 10);
    badge.textContent = `Nog ${resterend} van ${limiet} beschikbaar vandaag`;
    badge.className = 'vs-limiet-badge ' + (resterend === 0 ? 'leeg' : resterend <= 3 ? 'weinig' : '');
  }

  // ── INSTELLINGEN UITLEZEN ────────────────────────────────────
  function werkBrugtypeBij() {
    const niveau = document.querySelector('[name="vs-niveau"]:checked');
    const bewerking = document.querySelector('[name="vs-bewerking"]:checked')?.value;
    const min = bewerking === 'aftrekken';
    const toon = niveau?.value === 'tot100' && (min || bewerking === 'optellen')
      && document.querySelector('[name="vs-brug"]:checked')?.value === 'met';
    const vak = document.getElementById('vs-brugtype');
    const keuze = vak.querySelector('select');
    vak.hidden = !toon;
    if (!toon) keuze.value = '';
    keuze.options[1].text = min ? 'TE − E   (43 − 7)' : 'TE + E   (36 + 7)';
    keuze.options[2].text = min ? 'TE − TE   (43 − 17)' : 'TE + TE   (36 + 27)';
    const type = keuze.value ? 'TE' + (min ? '−' : '+') + keuze.value : '';
    if (niveau) {
      const label = niveau.closest('label').textContent.trim();
      vsSetWaarde('vs-val-niveau', label + (toon ? ' · Met brug' : '') + (type ? ' · ' + type : ''));
    }
    return type.replace('−','-');
  }

  document.addEventListener('change', event => {
    const veld = event.target;
    if (!['vs-niveau','vs-bewerking','vs-brug','vs-aantalgetallen','vs-type100'].includes(veld.name)) return;
    if (veld.name === 'vs-type100' && veld.value) {
      const twee = document.querySelector('[name="vs-aantalgetallen"][value="2"]');
      twee.checked = true;
      App.selecteerRadio('vs-aantalgetallen','2',twee.closest('label'));
      vsSetWaarde('vs-val-aantal','2 getallen');
    }
    if (veld.name === 'vs-aantalgetallen' && veld.value !== '2') {
      document.querySelector('[name="vs-type100"]').value = '';
    }
    vsUpdateBrugZichtbaarheid();
    werkBrugtypeBij();
  });

  function kiesBrugsom(inst) {
    const module = inst.bewerking === 'optellen' ? OptellenTot100 : AftrekkenTot100;
    const [som] = module.genereer({oefeningstypes:[inst.brugtype], brug:'met', aantalOefeningen:1});
    if (!som) throw new Error('Er kon geen passende brugoefening worden gemaakt.');
    return som;
  }

  function controleerBrugsom(tekst, som) {
    const getallen = tekst.match(/\d+(?:[.,]\d+)?/g) || [];
    const verwacht = som.vraag.match(/\d+/g);
    if (getallen.length !== 2 || getallen.some((n,i) => n !== verwacht[i])) {
      throw new Error('De getallen in de vraag passen niet bij de gekozen som. Het vraagstuk is niet toegevoegd.');
    }
  }

  function leesInstellingen() {
    const bewerking = document.querySelector('input[name="vs-bewerking"]:checked')?.value || 'optellen';
    const niveau = document.querySelector('input[name="vs-niveau"]:checked')?.value || 'tot20';
    const brug = document.querySelector('input[name="vs-brug"]:checked')?.value || 'zonder';
    const leerjaar = document.querySelector('input[name="vs-leerjaar"]:checked')?.value || '2';
    const aantalGetallen = document.querySelector('input[name="vs-aantalgetallen"]:checked')?.value || '2';
    const thema = document.getElementById('vs-thema')?.value.trim() || '';
    const vraagsoorten = Array.from(document.querySelectorAll('[name=vs-vraagsoort]:checked'))
      .filter(el => {
        const groep=el.closest('[data-vraag-bew]');
        return groep.dataset.vraagBew===bewerking && groep.style.display!=='none';
      })
      .map(el => ({type:el.value, uitleg:el.dataset.uitleg}));
    const berekening = document.getElementById('vs-berekening')?.value.trim() || '';
    const schema = [];
    document.querySelectorAll('input[name="vs-schema"]:checked').forEach(el => schema.push(el.value));
    const antwoordzin = document.querySelector('input[name="vs-antwoordzin"]:checked')?.value || 'deels';
    const aantalBulk = 1;
    const kommaDecimalen = document.querySelector('input[name="vs-komma-niveau"]:checked')?.value || 't';
    const kommaPrefix = document.querySelector('input[name="vs-komma-prefix"]:checked')?.value || 'E';
    const cijferKolommen = (() => {
      if (niveau === 'kommagetallen') return 'komma';
      if (niveau === 'tot100000') return 'TDHTE';
      if (niveau === 'tot10000') return 'DHTE';
      if (niveau === 'tot1000') return 'HTE';
      if (niveau === 'tot100') return 'TE';
      return 'E';
    })();

    // Tafels voor vermenigvuldigen
    const tafelsVerm = [];
    document.querySelectorAll('#vs-tafels-verm input[type="checkbox"]:checked').forEach(cb => tafelsVerm.push(cb.value));
    const vermNotatie = document.querySelector('input[name="vs-verm-notatie"]:checked')?.value || 'vooraan';
    const vermBereik  = document.querySelector('input[name="vs-verm-bereik"]:checked')?.value  || 'tafels';

    // Tafels voor delen
    const tafelsDeel = [];
    document.querySelectorAll('#vs-tafels-deel input[type="checkbox"]:checked').forEach(cb => tafelsDeel.push(cb.value));
    const deelVisie   = document.querySelector('input[name="vs-deel-visie"]:checked')?.value   || 'verdelen';
    const deelBereik  = document.querySelector('input[name="vs-deel-bereik"]:checked')?.value  || 'tee';
    const deelRest    = document.querySelector('input[name="vs-deel-rest"]:checked')?.value    || 'nee';

    if(vermBereik.endsWith('xte'))tafelsVerm.length=0;
    if(deelBereik.endsWith('te'))tafelsDeel.length=0;
    return { bewerking, niveau, brug, leerjaar, aantalGetallen, thema, berekening, vraagsoorten, schema, antwoordzin, aantalBulk, cijferKolommen, kommaDecimalen, kommaPrefix, tafelsVerm, vermNotatie, vermBereik, tafelsDeel, deelVisie, deelBereik, deelRest };
  }

  // ── PROMPT BOUWEN ────────────────────────────────────────────
  function bouwPrompt(inst) {
    const bewerkingLabel = {
      optellen: 'optelling',
      aftrekken: 'aftrekking',
      vermenigvuldigen: 'vermenigvuldiging',
      delen: 'deling'
    }[inst.bewerking] || inst.bewerking;

    const prefixGetallen = { 'E': ['3','2'], 'TE': ['13','24'], 'HTE': ['123','245'] };
    const pg = prefixGetallen[inst.kommaPrefix] || ['3','2'];
    const kommaVoorbeelden = {
      't':   `${pg[0]},4 + ${pg[1]},1`,
      'th':  `${pg[0]},45 + ${pg[1]},13`,
      'thd': `${pg[0]},458 + ${pg[1]},134`
    };
    const kommaEx = kommaVoorbeelden[inst.kommaDecimalen] || '3,4 + 2,1';

    const niveauLabel = {
      tot10: 'tot 10',
      tot20: 'tot 20',
      tot100: 'tot 100',
      tot1000: 'tot 1 000',
      tot10000: 'tot 10 000',
      tot100000: 'tot 100 000',
      kommagetallen: `met kommagetallen (bv. ${kommaEx})`
    }[inst.niveau] || inst.niveau;

    // Bij verm (E×E of T×E) of delen: niveau wordt bepaald door tafels/bereik zelf
    const niveauNietNodig = (inst.bewerking === 'vermenigvuldigen' && ['exe','txe'].includes(inst.vermBereik || 'exe'))
                         || inst.bewerking === 'delen';
    const niveauInstructie = niveauNietNodig
      ? ''
      : `- Rekenniveau: ${niveauLabel} — de UITKOMST van de bewerking mag nooit groter zijn dan ${niveauLabel}. Kies getallen zo dat het antwoord binnen dit bereik valt.`;

    const leerjaarLabel = {
      '1': '1e leerjaar (6-7 jaar)',
      '2': '2e leerjaar (7-8 jaar)',
      '3': '3e leerjaar (8-9 jaar)',
      '4': '4e leerjaar (9-10 jaar)'
    }[inst.leerjaar] || '2e leerjaar (7-8 jaar)';

    const aantalGetallenLabel = ['delen','vermenigvuldigen'].includes(inst.bewerking)
      ? ({'2':'Gebruik precies twee getallen.', '3':'Gebruik precies drie getallen en een extra tussenstap die bij de vraag past.',gemengd:'Gebruik twee of drie getallen.'}[inst.aantalGetallen])
      : inst.brugsom ? 'exact 2 getallen' : {
      '2': 'gebruik exact 2 getallen in de bewerking (bv. 12 + 5)',
      '3': 'gebruik exact 3 getallen in de bewerking (bv. 12 + 5 + 3)',
      'gemengd': 'gebruik 2 of 3 getallen, eventueel met gemengde bewerkingen (bv. 12 + 5 - 3)'
    }[inst.aantalGetallen] || 'gebruik exact 2 getallen';

    const themaInstructie = inst.thema
      ? `- Thema: gebruik "${inst.thema}" als context voor het vraagstuk`
      : '- Gebruik een concrete, herkenbare situatie (school, dieren, speelgoed, eten, seizoenen...)';

    const soorten = inst.vraagsoorten || [];
    const soort = soorten[Math.floor(Math.random()*soorten.length)];
    const berekeningInstructie = soort
      ? '- Soort vraagstuk: ' + soort.uitleg
      : inst.berekening
      ? `- Soort berekening: het vraagstuk moet gaan over "${inst.berekening}"`
      : '';
    const winstVerliesInstructie = inst.berekening?.includes('winst of verlies')
      ? `- WINST OF VERLIES: gebruik in de vraagtekst verplicht letterlijk de woorden "inkoopprijs" en "verkoopprijs".
- Kies willekeurig één van deze twee correcte situaties:
  1. WINST: verkoopprijs is groter dan inkoopprijs; winst = verkoopprijs - inkoopprijs.
  2. VERLIES: inkoopprijs is groter dan verkoopprijs; verlies = inkoopprijs - verkoopprijs.
- Vraag uitdrukkelijk hoeveel winst OF hoeveel verlies er is. Gebruik nooit een negatieve uitkomst.
- Gebruik realistische bedragen in euro en zorg dat de antwoordzin het juiste woord "winst" of "verlies" bevat.`
      : '';

    let brugInstructie = '';
    if ((inst.bewerking === 'optellen' || inst.bewerking === 'aftrekken') &&
        ['tot20','tot100','tot1000','tot10000','tot100000'].includes(inst.niveau)) {
      if (inst.brugsom) {
        const [a,b] = inst.brugsom.vraag.match(/\d+/g);
        brugInstructie = `- Maak een vraagstuk met brug van het type ${inst.brugtype}. De leerling moet precies ${inst.brugsom.sleutel} berekenen.
- Schrijf eerst ${a} en daarna ${b}, elk precies één keer in cijfers. Gebruik geen andere getallen.
- Gebruik de getallen in deze volgorde in de gekozen vraagsituatie. Geef de som en uitkomst niet weg.`;
      } else if (inst.brug === 'zonder') {
        brugInstructie = inst.bewerking === 'optellen'
          ? '- ZONDER BRUG: de som van de eenheden van beide getallen mag NIET groter zijn dan 9. Bv. 35 + 14 is OK (5+4=9), maar 35 + 17 is NIET OK (5+7=12 overschrijdt het tiental).'
          : '- ZONDER BRUG: de aftrekking van de eenheden moet mogelijk zijn zonder lenen. Bv. 35 - 12 is OK (5-2=3), maar 35 - 19 is NIET OK (5-9 kan niet zonder lenen).';
      } else if (inst.brug === 'met') {
        brugInstructie = inst.bewerking === 'optellen'
          ? '- MET BRUG: de som van de eenheden van beide getallen MOET groter zijn dan 9 zodat er over het tiental gegaan wordt. Bv. 35 + 17 (5+7=12, brug over tiental).'
          : '- MET BRUG: de aftrekking MOET lenen vereisen. Bv. 35 - 19 (5-9 kan niet, moet lenen van tientallen).';
      }
    }

    // Tafels / notatie / bereik voor vermenigvuldigen
    let vermInstructie = '';
    if (inst.bewerking === 'vermenigvuldigen') {
      const tafels = inst.vermBereik?.endsWith('xte') ? '' : inst.tafelsVerm && inst.tafelsVerm.length > 0
        ? `Gebruik enkel de tafels van: ${inst.tafelsVerm.join(', ')}. Geen andere tafels.`
        : 'Gebruik tafels naar keuze.';
      const notatie = inst.vermBereik !== 'exe' ? '' : inst.vermNotatie === 'achteraan'
        ? 'Schrijf de som als: getal × tafel (bv. 3 × 2, waarbij 2 de tafel is).'
        : 'Schrijf de som als: tafel × getal (bv. 2 × 3, waarbij 2 de tafel is).';
      const bereik = {
        'exe':    'Gebruik enkelvoudige getallen (1–10) als beide factoren (E×E, bv. 6×4).',
        'txe':    'Gebruik een rond tiental als eerste factor en een enkelvoudig getal als tweede (T×E, bv. 20×4). Geen eenheden in de eerste factor.',
        'texe':   'Gebruik een getal met tientallen én eenheden als eerste factor en een enkelvoudig getal als tweede (TE×E, bv. 32×4).',
        'txte':   'Gebruik een rond tiental als eerste factor en een twee-cijferig getal als tweede factor (T×TE, bv. 20×12).',
        'texte':  'Gebruik een getal met tientallen én eenheden als eerste factor en een twee-cijferig getal als tweede factor (TE×TE, bv. 32×12).',
        'htexe':  'Gebruik een drie-cijferig getal als eerste factor en een enkelvoudig getal als tweede (HTE×E, bv. 312×4).',
        'htexte': 'Gebruik een drie-cijferig getal als eerste factor en een twee-cijferig getal als tweede (HTE×TE, bv. 312×25).',
      }[inst.vermBereik] || '';

      // Uitkomst-beperking bij grotere bereiken
      const uitkomstMax = !['exe','txe'].includes(inst.vermBereik) ? (() => {
        const maxLabel = { tot20:'20', tot100:'100', tot1000:'1 000', tot10000:'10 000', tot100000:'100 000' }[inst.niveau];
        return maxLabel ? `BELANGRIJK: de uitkomst (het product) mag NOOIT groter zijn dan ${maxLabel}. Kies de factoren zo dat het antwoord binnen dit bereik blijft.` : '';
      })() : '';

      vermInstructie = `- Vermenigvuldigen: ${tafels} ${notatie} ${bereik} ${uitkomstMax}`;
    }

    // Tafels / deelvisie / notatie voor delen
    let deelInstructie = '';
    if (inst.bewerking === 'delen') {
      const tafels = inst.deelBereik?.endsWith('te') ? '' : inst.tafelsDeel && inst.tafelsDeel.length > 0
        ? `Gebruik enkel de deeltafels van: ${inst.tafelsDeel.join(', ')}. Geen andere tafels.`
        : 'Gebruik deeltafels naar keuze.';
      const bereikLabel = {
        'tee':   'Het DEELTAL moet een twee-cijferig getal zijn (TE, bv. 84). De DELER is een enkelvoudig getal (E, bv. 4). Voorbeeld: 84 ÷ 4.',
        'htee':  'Het DEELTAL moet een drie-cijferig getal zijn (HTE, bv. 846). De DELER is een enkelvoudig getal (E, bv. 4). Voorbeeld: 846 ÷ 4.',
        'dhtee': 'Het DEELTAL moet een vier-cijferig getal zijn (DHTE, bv. 8046). De DELER is een enkelvoudig getal (E, bv. 4). Voorbeeld: 8046 ÷ 4.',
        'tete':  'Het DEELTAL moet een twee-cijferig getal zijn (TE, bv. 84). De DELER is een twee-cijferig getal (TE, bv. 12). Voorbeeld: 84 ÷ 12.',
        'htete': 'Het DEELTAL moet een drie-cijferig getal zijn (HTE, bv. 846). De DELER is een twee-cijferig getal (TE, bv. 25). Voorbeeld: 846 ÷ 25.',
      }[inst.deelBereik] || 'Het deeltal is een twee-cijferig getal, de deler een enkelvoudig getal.';
      const visie = soort ? '' : inst.deelVisie === 'aftrekking'
        ? 'Deelvisie: HERHAALDE AFTREKKING. Het kind verdeelt door herhaaldelijk af te trekken. Stel de situatie zo voor dat gevraagd wordt HOEVEEL GROEPJES je kan maken (bv. "Je hebt 10 snoepjes en stopt ze per 2 in een zakje — hoeveel zakjes?"). De antwoordzin vraagt naar het aantal groepjes.'
        : 'Deelvisie: EERLIJK VERDELEN. Deel een hoeveelheid eerlijk over een aantal groepen. Stel de situatie zo voor dat gevraagd wordt HOEVEEL ER PER GROEP is (bv. "Verdeel 10 snoepjes eerlijk over 2 zakjes — hoeveel per zakje?"). De antwoordzin vraagt naar het aantal per groep.';
      const notatie = 'Schrijf de deling als: deeltal : deler (bv. 10 : 2).';
      const restLabel = inst.deelRest === 'ja'
        ? 'De deling MOET een rest hebben (rest ≠ 0). Kies getallen die NIET exact deelbaar zijn zodat er een rest overblijft. Vermeld de rest NIET in het vraagstuk zelf — het kind berekent die zelf.'
        : 'De deling moet EXACT opgaan, GEEN rest. Kies getallen zodat de rest nul is.';
      deelInstructie = `- Delen: ${bereikLabel} ${tafels} ${restLabel} ${visie} ${notatie}`;
    }

    const antwoordzinInstructie = inst.antwoordzin === 'deels' && soort?.type==='restwaarde'
      ? 'Geef de vraagtekst, daarna op een aparte regel --- en vervolgens een antwoordzin met twee invulplaatsen, één voor het quotiënt en één voor de rest.'
      : inst.antwoordzin === 'deels'
      ? `Geef je antwoord in dit exacte formaat, met "---" als scheiding:
[vraagstuk tekst, elke zin op nieuwe regel]
---
[antwoordzin met ___ voor het ontbrekende getal, bv: "Er zijn ___ appels."]`
      : `Geef je antwoord in dit exacte formaat, met "---" als scheiding:
[vraagstuk tekst, elke zin op nieuwe regel]
---
[lege antwoordzin, schrijf enkel een lege lijn als: "_______________"]`;

    // Willekeurig variatie-element om herhaling te vermijden
    const namen = ['Emma','Luca','Sofie','Noah','Julie','Finn','Noor','Lars','Amber','Axel','Fien','Remi','Elisa','Wout','Hana','Bo','Tijs','Lore','Senne','Nathalie'];
    const settings = ['in de tuin','op school','op de markt','in het park','thuis','in de winkel','op de boerderij','in het bos','aan de zee','op de speelplaats','in de keuken','bij de bakker','in het zwembad','op de camping'];
    const r1 = namen[Math.floor(Math.random() * namen.length)];
    const r2 = namen.filter(n => n !== r1)[Math.floor(Math.random() * (namen.length - 1))];
    const setting = settings[Math.floor(Math.random() * settings.length)];
    const variatieInstructie = `- Gebruik de namen "${r1}" en/of "${r2}" en de setting "${setting}" als inspiratie voor een UNIEK verhaal. Kies zelf een origineel voorwerp of situatie — geen ballonnen, geen eieren tenzij het thema dat vraagt.`;

    const aantalInstructie = 'Genereer precies 1 vraagstuk.';

    return `Je bent een Vlaamse onderwijsassistent die wiskundige vraagstukken maakt voor kinderen.

${aantalInstructie}

Vereisten:
- Leerjaar: ${leerjaarLabel}
- Bewerking: ${bewerkingLabel}
${niveauInstructie}
- Aantal getallen: ${aantalGetallenLabel}
${themaInstructie}
${berekeningInstructie ? berekeningInstructie : ''}
${winstVerliesInstructie ? winstVerliesInstructie : ''}
${brugInstructie ? brugInstructie : ''}
${vermInstructie ? vermInstructie : ''}
${deelInstructie ? deelInstructie : ''}
${variatieInstructie}
- Schrijf in eenvoudig, warm Nederlands (Vlaams) passend bij het leerjaar
- Het vraagstuk bevat 2-3 zinnen maximum
- Vermeld duidelijk de getallen en wat er berekend moet worden
- Elk vraagstuk moet een ANDER verhaal hebben dan vorige vraagstukken
- ${antwoordzinInstructie}

Na de antwoordzin komt een aparte regel met --- en daarna uitsluitend de berekening voor de leerkracht. Schrijf per stap één gelijkheid met twee getallen en een uitkomst. Gebruik +, -, × of : en een decimale komma. Gebruik de gegeven getallen en bij twee stappen de vorige uitkomst. Schrijf geen uitleg of titel. Laat deze extra sectie weg bij een rest of als geen exacte eenvoudige berekening past.`;
  }

  // ── API AANROEP ──────────────────────────────────────────────
  // Alleen exacte stappen met de getallen uit het verhaal. Geen vrije tekst in de sleutel.
  function controleerStappen(vraag, bron, inst) {
    if(!bron||inst.brugsom||inst.deelRest==='ja'&&inst.bewerking==='delen')return '';
    const n=s=>Number(s.replace(',','.'));
    const waarden=(vraag.match(/\d+(?:[.,]\d+)?/g)||[]).map(n);
    const stappen=bron.trim().split(/\r?\n/);
    if(stappen.length>2||waarden.length!==stappen.length+1)return '';
    const uit=[],symbolen={optellen:'+',aftrekken:'-',vermenigvuldigen:'×',delen:':'};
    for(const regel of stappen){
      const m=regel.trim().match(/^(\d+(?:,\d+)?)\s*([+\-−×x*:÷])\s*(\d+(?:,\d+)?)\s*=\s*(\d+(?:,\d+)?)$/);
      if(!m)return '';
      const [,l,teken,r,s]=m,op=teken.replace('−','-').replace(/[x*]/,'×').replace('÷',':');
      if(stappen.length===1&&!inst.berekening&&symbolen[inst.bewerking]!==op)return '';
      const a=n(l),b=n(r),c=n(s);
      for(const v of [a,b]){
        const i=waarden.indexOf(v);if(i<0)return '';waarden.splice(i,1);
      }
      const exact=op==='+'?a+b:op==='-'?a-b:op==='×'?a*b:a/b;
      if(!Number.isFinite(exact)||Math.abs(exact-c)>1e-8||c>1e10)return '';
      waarden.push(c);
      const ook=inst.schema?.includes('cijfer')?'':op==='-'?r+' + '+s+' = '+l:op===':'?s+' × '+r+' = '+l:a===b?'':r+' '+op+' '+l+' = '+s;
      uit.push(l+' '+op+' '+r+' = '+s+(ook?'  of  '+ook:''));
    }
    return uit.join('\n');
  }

  async function roepAPIaan(prompt) {
    const data = await roepBeveiligdeFunctie({ prompt });
    // Splits vraagstuk en antwoordzin op ---
    const volledig = data.tekst;
    const delen = volledig.split('---');
    return {
      vraagstuk: (delen[0] || volledig).trim(),
      antwoordzin: (delen[1] || '').trim(),
      rekenregels: delen.length===3?delen[2]:'',
      remaining: data.remaining,
      limit: data.limit
    };
  }

  // ── GENEREER ─────────────────────────────────────────────────
  async function genereer() {
    const teller = await haalTellerOp();
    const inst = leesInstellingen();
    const aantalNodig = 1;

    if (teller + aantalNodig > 10) {
      const resterend = Math.max(0, 10 - teller);
      toonMelding(
        resterend === 0
          ? '⏰ Je hebt je dagelijks limiet van 10 vraagstukken bereikt. Morgen kan je opnieuw!'
          : `⚠️ Je kan nog ${resterend} vraagstuk${resterend === 1 ? '' : 'ken'} genereren vandaag.`,
        'waarschuwing'
      );
      return;
    }

    // Laad-status in sidebar
    const btn = document.getElementById('vs-btn-genereer');
    const sidebar = document.getElementById('vs-preview');
    btn.disabled = true;
    btn.textContent = '⏳ Genereren...';
    if (sidebar) sidebar.innerHTML = '<div class="vs-laden">✨ Claude bedenkt een vraagstuk...</div>';

    try {
      inst.brugtype = werkBrugtypeBij();
      if (inst.brugtype) inst.brugsom = kiesBrugsom(inst);
      const prompt = bouwPrompt(inst);
      const resultaat = await roepAPIaan(prompt);
      if (inst.brugsom) {
        controleerBrugsom(resultaat.vraagstuk, inst.brugsom);
        const {vraag, antwoord} = inst.brugsom;
        const zin = resultaat.antwoordzin;
        const ingevuld = /[a-z]/i.test(zin) && /_+/.test(zin) ? zin.replace(/_+/, antwoord) : '';
        const [a,b]=vraag.match(/\d+/g).map(Number);
        const ook=+antwoord===a+b?(a!==b?b+' + '+a+' = '+antwoord:''):b+' + '+antwoord+' = '+a;
        inst.brugsom.oplossing = [vraag + ' ' + antwoord+(ook?' of '+ook:''), ingevuld].filter(Boolean).join('   ');
      }

      if(inst.antwoordzin==='deels'){
        const cijfers=inst.niveau==='kommagetallen'?inst.kommaPrefix.length+inst.kommaDecimalen.length:Number(inst.niveau.replace(/\D/g,'')).toString().length;
        const mm=5+7*cijfers+4*Math.floor((cijfers-1)/3);
        resultaat.antwoordzin=resultaat.antwoordzin.replace(/_{2,}/g,'_'.repeat(Math.max(9,Math.ceil(mm/2.1))));
      }
      inst.sleutelStappen=controleerStappen(resultaat.vraagstuk,resultaat.rekenregels,inst);
      huidigVraagstuk = { ...resultaat, inst, tijdstip: new Date().toLocaleTimeString('nl-BE') };
      for (let i = 0; i < aantalNodig; i++) await verhoogTeller();

      toonPreview(resultaat.vraagstuk, resultaat.antwoordzin, inst);
      await updateLimietBadge();

    } catch (e) {
      if (sidebar) sidebar.innerHTML = `<div class="vs-fout">❌ Fout: ${e.message}</div>`;
      console.error(e);
    } finally {
      btn.disabled = false;
      btn.textContent = '✨ Genereer vraagstuk';
    }
  }

  // ── CIJFERSCHEMA BOUWEN ───────────────────────────────────────
  function vermBereikNaarAantalRijen(bereik) {
    return ['txte','texte','htexte'].includes(bereik || '') ? 6 : 4;
  }

  function deelBereikInfo(bereik) {
    // links = werkkolommen (deeltal/tussenstappen), rechts = antwoordkolommen (quotiënt)
    // rijenLinks = werkrijen links, rechts altijd 1 antwoordrij
    switch(bereik) {
      case 'tee':   return { links:['T','E'],         rechts:['E'],         rijenLinks:4, deler:'E'  };
      case 'htee':  return { links:['H','T','E'],     rechts:['T','E'],     rijenLinks:5, deler:'E'  };
      case 'dhtee': return { links:['D','H','T','E'], rechts:['H','T','E'], rijenLinks:6, deler:'E'  };
      case 'tete':  return { links:['T','E'],         rechts:['E'],         rijenLinks:4, deler:'TE' };
      case 'htete': return { links:['H','T','E'],     rechts:['T','E'],     rijenLinks:5, deler:'TE' };
      default:      return { links:['T','E'],         rechts:['E'],         rijenLinks:4, deler:'E'  };
    }
  }

  function bouwDeelSchema(deelBereik, metRest) {
    const dk = deelBereikInfo(deelBereik || 'tee');
    const kleuren = { 'D':'#ffcdd2','H':'#bbdefb','T':'#81c784','E':'#FFC107' };
    const tekstK  = { 'D':'#b71c1c','H':'#0d47a1','T':'#1b5e20','E':'#e65100' };
    const celB = '32px';
    const maakHeader = (cols) => cols.map(k =>
      `<div class="vs-cs-header" style="background:${kleuren[k]||'#eee'};color:${tekstK[k]||'#333'};width:${celB}">${k}</div>`
    ).join('');
    const maakRij = (cols) => cols.map(() =>
      `<div class="vs-cs-cel" style="width:${celB}"></div>`
    ).join('');
    const gridL = dk.links.map(() => celB).join(' ');
    const gridR = dk.rechts.map(() => celB).join(' ');
    let linksRijen = '';
    for (let r = 0; r < dk.rijenLinks; r++) {
      linksRijen += `<div class="vs-cs-grid" style="grid-template-columns:${gridL}">${maakRij(dk.links)}</div>`;
    }
    const linksHTML = `<div class="vs-cs-grid" style="grid-template-columns:${gridL}">${maakHeader(dk.links)}</div>${linksRijen}`;
    const restRij = metRest
      ? `<div style="display:flex;align-items:center;gap:4px;margin-top:5px;padding-left:2px"><span style="font-size:11px;font-weight:700;color:#444">R =</span><div style="flex:1;border-bottom:1.5px solid #666;min-width:36px;height:14px"></div></div>`
      : '';
    const rechtsHTML = `<div style="padding-top:${celB}"></div><div class="vs-cs-grid" style="grid-template-columns:${gridR}">${maakHeader(dk.rechts)}</div><div class="vs-cs-grid" style="grid-template-columns:${gridR}">${maakRij(dk.rechts)}</div>${restRij}`;
    return `<div class="vs-deel-schema-wrap"><div class="vs-deel-links">${linksHTML}</div><div class="vs-deel-lijn"></div><div class="vs-deel-rechts">${rechtsHTML}</div></div>`;
  }

  function bouwCijferSchema(headers, stap, aantalRijen) {
    if (!headers || headers.length === 0) headers = ['T', 'E'];
    if (!aantalRijen) aantalRijen = 4; // standaard: grijs + wit + dik + wit

    const kleuren = {
      'TD':'#c8e6c9','D':'#ffcdd2','H':'#bbdefb','T':'#81c784','E':'#FFC107',
      ',':'#bbb','t':'#fff9c4','h':'#fff9c4','d':'#fff9c4'
    };
    const tekstKleuren = {
      'TD':'#1b5e20','D':'#b71c1c','H':'#0d47a1','T':'#1b5e20','E':'#e65100',
      ',':'#fff','t':'#f57f17','h':'#f57f17','d':'#f57f17'
    };

    const celB = headers.length > 5 ? '26px' : '32px';
    const gridCols = headers.map(h => h === ',' ? '14px' : celB).join(' ');

    const headerRij = headers.map(h =>
      h === ',' ? `<div class="vs-cs-komma-header">,</div>`
      : `<div class="vs-cs-header" style="background:${kleuren[h]||'#e0e0e0'};color:${tekstKleuren[h]||'#333'};width:${celB}">${h}</div>`
    ).join('');

    const maakRij = (cls = '') => headers.map(h =>
      h === ',' ? `<div class="vs-cs-komma-cel"></div>`
      : `<div class="vs-cs-cel ${cls}" style="width:${celB}"></div>`
    ).join('');

    const stapLabel = stap ? `<div class="vs-cs-staplabel">${stap}</div>` : '';

    // Bouw datarijen op basis van aantalRijen
    // 4 rijen: grijs / wit / wit+dik / wit
    // 6 rijen: grijs / wit / wit+dik / wit / wit+dik / wit  (2-cijferige 2e factor)
    let dataRijen = '';
    if (aantalRijen === 6) {
      dataRijen = `
        ${maakRij('vs-cs-grijs')}
        ${maakRij()}
        ${maakRij('vs-cs-dik-onder')}
        ${maakRij()}
        ${maakRij('vs-cs-dik-onder')}
        ${maakRij()}`;
    } else {
      dataRijen = `
        ${maakRij('vs-cs-grijs')}
        ${maakRij()}
        ${maakRij('vs-cs-dik-onder')}
        ${maakRij()}`;
    }

    return `
      <div class="vs-cijfer-schema-blok">
        ${stapLabel}
        <div class="vs-cs-grid" style="grid-template-columns:${gridCols}">
          ${headerRij}
          ${dataRijen}
        </div>
      </div>`;
  }

  // ── HULPFUNCTIE: bouw schema-kaart HTML ──────────────────────
  // ── SCHEMA VOORBEELD IN SIDEBAR ─────────────────────────────
  function toonSchemaVoorbeeld(forceRefresh) {
    // Niet uitvoeren als de vraagstukken-tab niet actief is
    const tab = document.getElementById('tab-vraagstukken');
    if (!tab || tab.style.display === 'none') return;
    if (huidigVraagstuk && !forceRefresh) return;

    const metRooster     = document.getElementById('vs-schema-rooster')?.checked || false;
    const metCijfer      = document.getElementById('vs-schema-cijfer')?.checked  || false;
    const aantalGetallen = document.querySelector('input[name="vs-aantalgetallen"]:checked')?.value || '2';
    const drieGetallen   = aantalGetallen === '3' || aantalGetallen === 'gemengd';
    const sidebar        = document.getElementById('vs-preview');
    if (!sidebar) return;

    if (!metRooster && !metCijfer) {
      sidebar.innerHTML = '<div class="vs-leeg">Kies een schema en klik op "Genereer".</div>';
      return;
    }

    let roosterRijen = '';
    for (let r = 0; r < 8; r++) {
      let cellen = '';
      for (let k = 0; k < 12; k++) cellen += '<div class="vs-rooster-cel"></div>';
      roosterRijen += `<div class="vs-rooster-rij">${cellen}</div>`;
    }
    const bewerkingHTML = drieGetallen
      ? `<div class="vs-bewerking-blok"><div class="vs-bew-label">Bewerking:</div>
         <div class="vs-bew-stap">STAP 1</div><div class="vs-bew-lijn"></div>
         <div class="vs-bew-stap">STAP 2</div><div class="vs-bew-lijn"></div></div>`
      : `<div class="vs-bewerking-blok"><div class="vs-bew-label">Bewerking:</div>
         <div class="vs-bew-lijn"></div><div class="vs-bew-lijn"></div><div class="vs-bew-lijn"></div></div>`;

    let cijferHTML = '';
    if (metCijfer) {
      const inst2 = leesInstellingen();
      if (inst2.bewerking === 'delen') {
        cijferHTML = `<div class="vs-cijfer-label">Ik cijfer.</div>${bouwDeelSchema(inst2.deelBereik, inst2.deelRest === 'ja')}`;
      } else {
        const headers = leesKolommen();
        const nRijen = vermBereikNaarAantalRijen(inst2.vermBereik);
        cijferHTML = drieGetallen
          ? `<div class="vs-cijfer-label">Ik cijfer.</div><div class="vs-cijfer-stappen">${bouwCijferSchema(headers,'STAP 1',nRijen)}${bouwCijferSchema(headers,'STAP 2',nRijen)}</div>`
          : `<div class="vs-cijfer-label">Ik cijfer.</div>${bouwCijferSchema(headers,'',nRijen)}`;
      }
    }

    sidebar.innerHTML = `
        <div style="color:#aaa;font-style:italic;font-size:13px;margin-bottom:10px">
          ✏️ Klik op "Genereer" — het vraagstuk verschijnt hier.
        </div>
        <div class="vs-schema-zone">
          ${metRooster ? `<div class="vs-schema-links">
            <div class="vs-schema-label">Schema:</div>
            <div class="vs-rooster">${roosterRijen}</div>
          </div>` : ''}
          <div class="vs-schema-rechts">${bewerkingHTML}${cijferHTML}</div>
        </div>
        <div class="vs-antwoordzin-rij">
          <span class="vs-antw-label">Antwoordzin:</span>
          <div class="vs-antw-lijn"></div>
        </div>
      </div>`;
  }

  // ── PREVIEW TONEN (in sidebar, na genereren) ─────────────────
  function toonPreview(vraagstuk, antwoordzin, inst) {
    const sidebar = document.getElementById('vs-preview');
    if (!sidebar) return;

    const metRooster   = inst.schema.includes('rooster');
    const metCijfer    = inst.schema.includes('cijfer');
    const drieGetallen = inst.aantalGetallen === '3' || inst.aantalGetallen === 'gemengd';

    let roosterRijen = '';
    for (let r = 0; r < 8; r++) {
      let cellen = '';
      for (let k = 0; k < 12; k++) cellen += '<div class="vs-rooster-cel"></div>';
      roosterRijen += `<div class="vs-rooster-rij">${cellen}</div>`;
    }
    const bewerkingHTML = (metRooster || metCijfer) ? (drieGetallen
      ? `<div class="vs-bewerking-blok"><div class="vs-bew-label">Bewerking:</div>
         <div class="vs-bew-stap">STAP 1</div><div class="vs-bew-lijn"></div>
         <div class="vs-bew-stap">STAP 2</div><div class="vs-bew-lijn"></div></div>`
      : `<div class="vs-bewerking-blok"><div class="vs-bew-label">Bewerking:</div>
         <div class="vs-bew-lijn"></div><div class="vs-bew-lijn"></div><div class="vs-bew-lijn"></div></div>`)
      : '';

    let cijferHTML = '';
    if (metCijfer) {
      if (inst.bewerking === 'delen') {
        cijferHTML = `<div class="vs-cijfer-label">Ik cijfer.</div>${bouwDeelSchema(inst.deelBereik, inst.deelRest === 'ja')}`;
      } else {
        const headers = leesKolommen();
        const nRijen = vermBereikNaarAantalRijen(inst.vermBereik);
        cijferHTML = drieGetallen
          ? `<div class="vs-cijfer-label">Ik cijfer.</div><div class="vs-cijfer-stappen">${bouwCijferSchema(headers,'STAP 1',nRijen)}${bouwCijferSchema(headers,'STAP 2',nRijen)}</div>`
          : `<div class="vs-cijfer-label">Ik cijfer.</div>${bouwCijferSchema(headers,'',nRijen)}`;
      }
    }

    const antwoordHTML = antwoordzin
      ? `<div class="vs-antwoordzin-rij"><span class="vs-antw-label">Antwoordzin:</span><span class="vs-antw-tekst">${antwoordzin}</span></div>`
      : `<div class="vs-antwoordzin-rij"><span class="vs-antw-label">Antwoordzin:</span><div class="vs-antw-lijn"></div></div>`;
    const losseBewerkingHTML = `<div class="vs-bewerking-enkel"><span class="vs-bew-label">Bewerking:</span><div class="vs-bew-lijn"></div></div>`;

    const heeftSchema = metRooster || metCijfer;
    const schemaZone = heeftSchema ? `
      <div class="vs-schema-zone">
        ${metRooster ? `<div class="vs-schema-links">
          <div class="vs-schema-label">Schema:</div>
          <div class="vs-rooster">${roosterRijen}</div>
        </div>` : ''}
        <div class="vs-schema-rechts">${bewerkingHTML}${cijferHTML}</div>
      </div>${antwoordHTML}` : `${losseBewerkingHTML}${antwoordHTML}`;

    sidebar.innerHTML = `
      <div class="vs-kaart">
        <div class="vs-kaart-tekst">${vraagstuk.replace(/\n/g,'<br>')}</div>
        ${schemaZone}
        <div class="vs-acties">
          <button class="vs-btn-toevoegen" onclick="VraagstukkenModule.voegToeAanBundel()">
            ＋ Voeg toe aan bundel
          </button>
          <button class="vs-btn-opnieuw" onclick="VraagstukkenModule._reset()">
            🔄 Nieuw vraagstuk
          </button>
        </div>
      </div>`;
  }

  // ── TOEVOEGEN AAN BUNDEL ─────────────────────────────────────
  function voegToeAanBundel() {
    if (!huidigVraagstuk) {
      toonMelding('⚠️ Genereer eerst een vraagstuk.', 'waarschuwing');
      return;
    }
    const inst = huidigVraagstuk.inst;

    const blok = {
      id:          `blok-vraagstuk-${Date.now()}`,
      bewerking:   'vraagstukken',
      niveau:      inst.niveau,
      opdrachtzin: '',
      hulpmiddelen: [],
      oefeningen:  [],
      vraagstuk:   huidigVraagstuk.vraagstuk,
      antwoordzin: huidigVraagstuk.antwoordzin,
      inst,
      config: { ...inst },
    };

    // Voeg toe via App (centrale bundelData)
    if (typeof App !== 'undefined' && typeof App.voegVraagstukBlokToe === 'function') {
      App.voegVraagstukBlokToe(blok);
    } else {
      console.error('App.voegVraagstukBlokToe niet beschikbaar — controleer of app.js correct geladen is.');
      toonMelding('❌ Kan niet toevoegen: app.js niet up-to-date.', 'fout');
      return;
    }

    // Lokale teller voor sidebar
    gegenereerdeVraagstukken.push({ ...blok });
    updateBundelTeller();
    renderBundelLijst();

    // Reset sidebar-preview naar leeg schema
    huidigVraagstuk = null;
    toonSchemaVoorbeeld();
  }

  function updateBundelTeller() {
    const el = document.getElementById('vs-bundel-teller');
    if (el) el.textContent = `${gegenereerdeVraagstukken.length} vraagstu${gegenereerdeVraagstukken.length === 1 ? 'k' : 'kken'} in bundel`;
  }

  function renderBundelLijst() {
    const lijst = document.getElementById('vs-bundel-lijst');
    if (!lijst) return;
    if (gegenereerdeVraagstukken.length === 0) {
      lijst.innerHTML = '<div class="vs-leeg">Nog geen vraagstukken toegevoegd.</div>';
      return;
    }
    lijst.innerHTML = gegenereerdeVraagstukken.map((v, i) => `
      <div class="vs-bundel-item">
        <div class="vs-bundel-nummer">${i + 1}</div>
        <div class="vs-bundel-tekst">${(v.vraagstuk || '').replace(/\n/g, '<br>').substring(0, 100)}${(v.vraagstuk || '').length > 100 ? '...' : ''}</div>
        <button class="vs-bundel-verwijder" onclick="VraagstukkenModule.verwijderUitBundel(${v.id})">✕</button>
      </div>
    `).join('');
  }

  function verwijderUitBundel(id) {
    gegenereerdeVraagstukken = gegenereerdeVraagstukken.filter(v => v.id !== id);
    renderBundelLijst();
    updateBundelTeller();
  }

  // ── MELDING ──────────────────────────────────────────────────
  function toonMelding(tekst, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) return;
    toast.textContent = tekst;
    toast.className = 'toast toon ' + type;
    setTimeout(() => { toast.className = 'toast'; }, 3500);
  }

  // ── INITIALISEER ─────────────────────────────────────────────
  async function init() {
    await updateLimietBadge();
    renderBundelLijst();
    // filterNiveaus enkel aanroepen, GEEN toonSchemaVoorbeeld —
    // dat gebeurt pas als de tab echt geopend wordt via toonBewerking
    filterNiveaus(document.querySelector('[name="vs-leerjaar"]:checked')?.value || '2');
  }

  // ── BEWERKING CHIP SELECTIE ──────────────────────────────────
  function kiesBewerking(waarde, el) {
    vsToonVraagsoorten(waarde);
    document.querySelectorAll('.vs-bew-chip').forEach(c => c.classList.remove('geselecteerd'));
    el.classList.add('geselecteerd');
    el.querySelector('input').checked = true;
    // Toon/verberg tafels kaart
    const tafelKaart = document.getElementById('vs-kaart-tafels');
    if (tafelKaart) {
      tafelKaart.style.display = (waarde === 'vermenigvuldigen' || waarde === 'delen') ? '' : 'none';
    }
    // Komma melding checken
    checkKomma();
  }

  // ── KOMMA CHECK ───────────────────────────────────────────────
  function checkKomma() {
    const niveau = document.querySelector('input[name="vs-niveau"]:checked')?.value || '';
    const bewerking = document.querySelector('input[name="vs-bewerking"]:checked')?.value || '';
    const isKomma = niveau === 'kommagetallen';
    const isVermDeel = bewerking === 'vermenigvuldigen' || bewerking === 'delen';
    const melding = document.getElementById('vs-komma-melding');
    if (melding) melding.style.display = (isKomma && isVermDeel) ? '' : 'none';
  }

  // ── KOMMA NIVEAU TOGGLE ──────────────────────────────────────
  function toggleKomma(tonen) {
    const el = document.getElementById('vs-komma-niveau-opties');
    if (el) el.style.display = tonen ? '' : 'none';
    checkKomma();
  }

  // ── NIVEAU FILTER PER LEERJAAR ───────────────────────────────
  const NIVEAUS_PER_LEERJAAR = {
    '1': ['tot10', 'tot20'],
    '2': ['tot20', 'tot100'],
    '3': ['tot100', 'tot1000'],
    '4': ['tot1000', 'tot10000', 'kommagetallen'],
    '5': ['tot10000', 'tot100000', 'kommagetallen'],
    '6': ['tot10000', 'tot100000', 'kommagetallen']
  };

  function filterNiveaus(leerjaar) {
    const toegestaan = NIVEAUS_PER_LEERJAAR[leerjaar] || [];
    const allLabels = document.querySelectorAll('input[name="vs-niveau"]');
    let eersteZichtbare = null;

    allLabels.forEach(input => {
      const label = input.closest('label');
      if (!label) return;
      const zichtbaar = toegestaan.includes(input.value);
      label.style.display = zichtbaar ? '' : 'none';
      if (zichtbaar && !eersteZichtbare) eersteZichtbare = input;
    });

    // Selecteer automatisch het eerste beschikbare niveau
    if (eersteZichtbare) {
      const huidig = document.querySelector('input[name="vs-niveau"]:checked');
      if (huidig && !toegestaan.includes(huidig.value)) {
        eersteZichtbare.checked = true;
        const label = eersteZichtbare.closest('label');
        document.querySelectorAll('input[name="vs-niveau"]').forEach(i => i.closest('label')?.classList.remove('geselecteerd'));
        label?.classList.add('geselecteerd');
        if (eersteZichtbare.value === 'kommagetallen') {
          document.getElementById('vs-komma-niveau-opties').style.display = '';
        } else {
          const el = document.getElementById('vs-komma-niveau-opties');
          if (el) el.style.display = 'none';
        }
      }
    }
    vsUpdateBrugZichtbaarheid();
    werkBrugtypeBij();
    // Alleen schema-voorbeeld tonen als de tab al zichtbaar is
    const tab = document.getElementById('tab-vraagstukken');
    if (tab && tab.style.display !== 'none') toonSchemaVoorbeeld();
  }

  // ── CIJFER OPTIES TOGGLE ─────────────────────────────────────
  function toggleCijferOpties(aan) {
    const opties = document.getElementById('vs-cijfer-opties');
    if (opties) opties.style.display = aan ? '' : 'none';
    toonSchemaVoorbeeld();
  }

  // ── KOLOM TOGGLE ─────────────────────────────────────────────
  function toggleKolom(kolom, el) {
    el.classList.toggle('geselecteerd');
    const cb = document.getElementById(`vs-col-${kolom}`);
    if (cb) cb.checked = el.classList.contains('geselecteerd');
    updateSchemaPreview();
  }

  // ── KOLOMMEN BEPALEN OP BASIS VAN NIVEAU ─────────────────────
  function leesKolommen() {
    const niveau = document.querySelector('input[name="vs-niveau"]:checked')?.value || 'tot20';
    const bewerking = document.querySelector('input[name="vs-bewerking"]:checked')?.value || 'optellen';
    const vermBereik = document.querySelector('input[name="vs-verm-bereik"]:checked')?.value || 'exe';

    // Bij vermenigvuldigen: kolommen bepalen op basis van niveau (= max uitkomst)
    if (bewerking === 'vermenigvuldigen') {
      if (vermBereik === 'exe') return ['T','E'];
      if (vermBereik === 'txe') return ['H','T','E'];
      // Grotere bereiken: niveau bepaalt kolommen
      if (niveau === 'tot100')    return ['T','E'];
      if (niveau === 'tot1000')   return ['H','T','E'];
      if (niveau === 'tot10000')  return ['D','H','T','E'];
      if (niveau === 'tot100000') return ['TD','D','H','T','E'];
      // Fallback op bereik
      if (['texe','txte'].includes(vermBereik))            return ['H','T','E'];
      if (['texte','htexe','htexte'].includes(vermBereik)) return ['D','H','T','E'];
      return ['H','T','E'];
    }

    if (niveau === 'kommagetallen') {
      const prefix = document.querySelector('input[name="vs-komma-prefix"]:checked')?.value || 'E';
      const dec    = document.querySelector('input[name="vs-komma-niveau"]:checked')?.value || 't';
      const prefixKols = { 'E':[], 'TE':['T'], 'HTE':['H','T'] };
      const decKols    = { 't':['t'], 'th':['t','h'], 'thd':['t','h','d'] };
      return [...(prefixKols[prefix]||[]), 'E', ',', ...(decKols[dec]||['t'])];
    }
    if (niveau === 'tot100000') return ['TD','D','H','T','E'];
    if (niveau === 'tot10000')  return ['D','H','T','E'];
    if (niveau === 'tot1000')   return ['H','T','E'];
    if (niveau === 'tot100')    return ['T','E'];
    return ['E']; // tot5, tot10, tot20
  }

  // ── SCHEMA LIVE PREVIEW ──────────────────────────────────────
  function updateSchemaPreview() {
    const zone = document.getElementById('vs-schema-preview');
    if (!zone) return;
    // Alleen tonen als cijfer-schema aangevinkt is
    const metCijfer = document.getElementById('vs-schema-cijfer')?.checked;
    if (!metCijfer) { zone.innerHTML = ''; return; }

    const headers = leesKolommen();
    if (headers.length === 0) { zone.innerHTML = ''; return; }

    const kleuren = {
      'TD':'#c8e6c9','D':'#ffcdd2','H':'#bbdefb','T':'#81c784','E':'#FFC107',
      ',':'#e0e0e0','t':'#fff9c4','h':'#fff9c4','d':'#fff9c4'
    };
    const tekstKleuren = {
      'TD':'#1b5e20','D':'#b71c1c','H':'#0d47a1','T':'#1b5e20','E':'#e65100',
      ',':'#555','t':'#f57f17','h':'#f57f17','d':'#f57f17'
    };

    const celB = headers.length > 5 ? '24px' : '32px';
    const gridCols = headers.map(h => h === ',' ? '12px' : celB).join(' ');

    const headerRij = headers.map(h =>
      h === ',' ? `<div style="width:12px;height:24px;background:#bbb;border:1px solid #bbb;display:flex;align-items:center;justify-content:center;font-size:11px;color:#fff;font-weight:700">,</div>`
      : `<div style="width:${celB};height:24px;background:${kleuren[h]||'#eee'};border:1px solid #bbb;display:flex;align-items:center;justify-content:center;font-size:11px;font-weight:700;color:${tekstKleuren[h]||'#333'}">${h}</div>`
    ).join('');

    const maakRij = (grijs, dik) => headers.map(h =>
      h === ',' ? `<div style="width:12px;height:22px;background:#e0e0e0;border:1px solid #ddd;${dik?'border-bottom:2.5px solid #555':''}"></div>`
      : `<div style="width:${celB};height:22px;background:${grijs?'#e0e0e0':'#fff'};border:1px solid #ddd;${dik?'border-bottom:2.5px solid #555':''}"></div>`
    ).join('');

    zone.innerHTML = `
      <div style="font-size:11px;color:#888;margin-bottom:4px">Voorbeeld schema (automatisch op basis van niveau):</div>
      <div style="display:inline-flex;flex-direction:column;border:1px solid #bbb">
        <div style="display:grid;grid-template-columns:${gridCols}">${headerRij}</div>
        <div style="display:grid;grid-template-columns:${gridCols}">${maakRij(true,false)}</div>
        <div style="display:grid;grid-template-columns:${gridCols}">${maakRij(false,false)}</div>
        <div style="display:grid;grid-template-columns:${gridCols}">${maakRij(false,true)}</div>
        <div style="display:grid;grid-template-columns:${gridCols}">${maakRij(false,false)}</div>
      </div>`;
  }

  // ── SCHEMA TOGGLE ────────────────────────────────────────────
  function toggleSchema(waarde, el) {
    el.classList.toggle('geselecteerd');
    const cb = document.getElementById(`vs-schema-${waarde}`);
    if (cb) cb.checked = !cb.checked;
    // Toon/verberg cijfer-opties
    if (waarde === 'cijfer') {
      const opties = document.getElementById('vs-cijfer-opties');
      if (opties) opties.style.display = cb.checked ? '' : 'none';
    }
  }

  // ── KOMMA OPTIES TOGGLE (via radio) ──────────────────────────
  // Wordt aangeroepen vanuit App.selecteerRadio voor vs-cijfer-kolommen
  function updateKommaOpties() {
    const val = document.querySelector('input[name="vs-cijfer-kolommen"]:checked')?.value;
    const kommaOpties = document.getElementById('vs-komma-opties');
    if (kommaOpties) kommaOpties.style.display = val === 'komma' ? '' : 'none';
  }

  // ── THEMA CHIP SELECTIE ──────────────────────────────────────
  function kiesThema(waarde, el) {
    document.querySelectorAll('.vs-thema-chip[onclick*="_kiesThema"]').forEach(c => c.classList.remove('actief'));
    el.classList.add('actief');
    const input = document.getElementById('vs-thema');
    if (input) input.value = waarde;
  }

  // ── BEREKENING CHIP SELECTIE ─────────────────────────────────
  function kiesBerekening(waarde, el) {
    document.querySelectorAll('.vs-thema-chip[onclick*="_kiesBerekening"]').forEach(c => c.classList.remove('actief'));
    el.classList.add('actief');
    const input = document.getElementById('vs-berekening');
    if (input) input.value = waarde;
  }

  // ── PUBLIEKE API ─────────────────────────────────────────────
  function reset() {
    huidigVraagstuk = null;
    toonSchemaVoorbeeld();
  }

  return { genereer, voegToeAanBundel, verwijderUitBundel, init, reset, setUser, getBundel: () => gegenereerdeVraagstukken, _kiesBewerking: kiesBewerking, _kiesThema: kiesThema, _kiesBerekening: kiesBerekening, _toggleSchema: toggleSchema, _toggleCijferOpties: toggleCijferOpties, _toggleKolom: toggleKolom, _toggleKomma: toggleKomma, _checkKomma: checkKomma, _filterNiveaus: filterNiveaus, _updateSchemaPreview: updateSchemaPreview, _toonSchemaVoorbeeld: toonSchemaVoorbeeld, _reset: reset };

})();
