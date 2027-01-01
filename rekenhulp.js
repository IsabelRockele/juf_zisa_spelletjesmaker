// Eén uitlegvenster voor de rekentools.
(() => {
  const script = document.currentScript;
  const tool = script.dataset.rekenhulp;
  const ontdek = location.pathname.startsWith('/ontdek/');
  const graad = ['Kies de graad', 'De 1ste graad omvat leerjaar 1 en 2, de 2de graad leerjaar 3 en 4 en de 3de graad leerjaar 5 en 6. Schuif de tabbladen opzij of kies <b>Alle knoppen</b> voor het volledige overzicht.'];
  const mix = ['Combineer graden', 'Voeg eerst je oefeningen toe aan de bundel. Kies dan een andere graad en voeg een nieuw blok toe. Je eerste blok blijft staan.'];
  const toets = ['Verdeel de punten bij een toets', 'Kies <b>Toets</b> en voeg een opdracht toe. Kies bij de opdracht 1 of 0,5 punt per onderdeel. Pas de verdeling aan als je meerdere antwoorden samen wilt tellen. Het totaal past zich aan.' + (ontdek ? '' : ' Het correctieblad neemt je verdeling over.')];
  const controle = ['Controleer je blad', 'Lees de opdrachtzinnen na in het voorbeeld. Met het potlood pas je de tekst aan. Controleer de indeling voor je downloadt of afdrukt.'];
  const los = ['Pas één oefening aan', 'Ga naar de oefening in het voorbeeld. Met ↻ vervang je die oefening. Met × wis je ze. Met <b>+ Oefening</b> voeg je er een bij. Bij een verbindopdracht horen de paren bij elkaar.'];
  const niveau = ['Stel elk onderdeel apart in', 'Kies bijvoorbeeld <b>Kloklezen</b>, kies de graad en bekijk het voorbeeld. Stel de klokstijl en het aantal in. Voeg de oefeningen toe en ga met <b>Alle onderdelen</b> terug om iets anders te kiezen.'];
  const hulp = {
    bewerkingen: ['Bundel bewerkingen', [graad,
      ['Kies een bewerking', 'Kies bijvoorbeeld <b>Optellen</b>, het getalbereik en het oefentype. Bij een gemengde reeks geeft het aantal bij elk teken aan hoeveel oefeningen je van die bewerking krijgt.'],
      ['Kies passende hulp', 'Bekijk het voorbeeld bij de hulpmiddelen. Bij een brug kun je bijvoorbeeld splitsbenen kiezen. De beschikbare hulp hangt af van het oefentype.'],
      mix, los, toets, controle],
      'Kies tot 20 zonder brug voor 7 + 2. Voeg daarna een blok met brug toe voor sommen zoals 8 + 5. Kies daar splitsbenen om de stap via 10 te tonen.'],
    cijferen: ['Werkblad cijferen', [graad,
      ['Stel de oefening in', 'Kies de bewerking en het getalbereik. Bij optellen en aftrekken kies je waar mogelijk ook of je een brug wilt oefenen.'],
      ['Vergelijk de schema’s', 'Bekijk welke cijfers en kolommen al op het voorbeeld staan. Kies het schema dat je leerlingen kennen.'],
      ['Maak het werkblad', 'Kies het aantal en klik op <b>Voeg toe aan werkblad</b>. Stel daarna eventueel een tweede reeks in.'], controle],
      'Start je pas in het 3de leerjaar met cijferen? Kies de 2de graad en oefen eerst tot 100.'],
    getalinzicht: ['Bundel getalinzicht', [graad,
      ['Kies je oefening', 'Kies een onderwerp en bekijk het voorbeeld. Bij getalbeelden kun je bijvoorbeeld kiezen of je groepjes van twee of van vijf wilt tonen.'],
      ['Stel het niveau in', 'Kies het getalbereik en het aantal. Kijk bij de hulpmiddelen welke informatie al op het blad staat en wat het kind zelf invult.'],
      mix, los, toets, controle],
      'Laat een leerling eerst 34 en 43 voorstellen. Voeg daarna een opdracht toe om 34, 40 en 43 van klein naar groot te rangschikken.'],
    kloklezen: ['Bundel kloklezen', [graad,
      ['Kies de klokstijl', 'Klik op <b>Klokstijl</b>. Vergelijk de fijne rand, brede rand en kleurbogen. Bij kleurbogen kies je de kleuren voor uren en minuten. Bevestig met <b>Klaar</b>. De stijl geldt voor de volgende klokken.'],
      ['Kies wat de leerling doet', 'Bij <b>Klok lezen</b> kies je de tijden en hoe leerlingen ze noteren. Bij <b>Verbinden</b> koppelen ze een klok aan de juiste tijd. Kies extra hulp waar je die nodig hebt.'],
      ['Oefen met een stopwatch', 'Kies in de 2de graad <b>Tijd en duur</b> en dan <b>Seconden en meten</b>. Bij de digitale stopwatch kun je meer dan één schrijfwijze aanvinken.'],
      mix, ['Bewerk en bekijk', 'Kies <b>Bewerken</b> om een oefening te vernieuwen of te wissen. Controleer daarna in het <b>A4 / PDF-voorbeeld</b> waar elke pagina eindigt.']],
      'Op een stopwatch betekent 02:08 dat er 2 minuten en 8 seconden voorbij zijn. Laat kinderen dat voluit en afgekort noteren.'],
    geld: ['Bundel geldrekenen', [
      ['Kies de graad', 'De 1ste graad is voor leerjaar 1 en 2, de 2de voor leerjaar 3 en 4 en de 3de voor leerjaar 5 en 6. Kies daarna het niveau dat bij je klas past.'],
      ['Kies wat je wilt oefenen', 'Bij <b>Geld leren</b> vind je opdrachten per leerjaar. Klik op een titel en kies <b>Vergroot voorbeeld</b>. Bij <b>Vaardigheden</b> oefen je bijvoorbeeld gepast betalen. Met <b>Winkeltje</b> maak je een werkblad met een winkelposter.'],
      ['Verfijn je keuze', '<details><summary>Geld leren per graad</summary>In de 1ste graad kies je hele euro’s tot 20 of 100 of centen tot 100. In de 2de graad kun je bij sommige opdrachten kiezen tussen ruitjes en een lege tabel. In de 3de graad oefen je onder meer met de kassa en winst of verlies. Lenen en interest vind je bij het 6de leerjaar.</details><details><summary>Vaardigheden</summary>Kies geld tellen, een bedrag op twee manieren leggen of betalen met zo weinig mogelijk munten en biljetten. Stel het maximumbedrag in en kies of je met centen werkt.</details><details><summary>Winkeltje en winkelposter</summary>Kies een winkel en laat leerlingen prijzen optellen, wisselgeld berekenen, binnen een budget blijven, precies een bedrag uitgeven, prijzen vergelijken of korting berekenen. Bij solden kies je de percentages en wat je laat berekenen. Klik op een product op de poster om het met de schuifregelaars groter of kleiner te maken of op de plank te verschuiven.</details>'],
      ['Geef een voorbeeld als hulp', 'Vink <b>Ingevuld voorbeeld op het werkblad</b> aan als je de aanpak wilt voordoen. Onder het vinkje lees je waar het voorbeeld komt. Laat het uit als de leerlingen alles zelf mogen proberen.'],
      ['Bouw je bundel op', 'Kies het aantal oefeningen en klik op <b>Voeg toe aan bundel</b>. Je kunt nu van graad wisselen. De vorige opdrachten blijven staan.'],
      ['Pas je blad aan', 'Open <b>Titel en opdrachtzinnen</b> om de titel, de opdrachtzinnen en de regel voor naam en datum aan te passen. Met de pijltjes verplaats je een blok.'],
      ['Controleer de bundel', 'Bij <b>Geld leren</b> wissel je met <b>Toon oplossingen</b> en <b>Toon werkblad</b> tussen de sleutel en het leerlingblad. ' + (ontdek ? 'Controleer de paginateller. In Ontdek mag een pdf maximaal drie pagina’s tellen.' : 'Bekijk het afdrukvoorbeeld en kies de versie die je wilt downloaden.')]],
      'Laat de kinderen € 7 leggen met een biljet van € 5 en een munt van € 2. Kunnen ze hetzelfde bedrag ook met alleen munten leggen?'],
    meetkunde: ['Bundel meetkunde', [graad,
      ['Bekijk een voorbeeld', 'Kies een onderwerp, bijvoorbeeld <b>Hoeken</b>. Klik op een oefening om de keuzes te zien. Vergroot het voorbeeld en kijk wat de leerling zelf moet tekenen of invullen.'],
      ['Stel je opdracht samen', 'Kies het aantal oefeningen en waar mogelijk extra hulp. Klik op <b>Voeg toe aan bundel</b>. Je ziet meteen hoe de opdracht op het blad komt.'],
      mix,
      ['Pas de volgorde aan', 'Gebruik de pijltjes boven de opdracht om ze te verplaatsen. Met <b>+ Oefening</b> voeg je een oefening van hetzelfde type toe.'],
      ['Controleer de bundel', ontdek ? 'Je kunt in Ontdek maximaal drie leerlingpagina’s per bundel downloaden. Het watermerk uit het voorbeeld staat niet op de toegestane PDF. De oplossingen vind je in PRO.' : 'Klik op <b>Oplossingen bekijken</b> om de antwoorden en tekeningen te controleren. Voor een open tekenopdracht zie je één mogelijke oplossing.'],
      ['Druk af op ware grootte', 'Kies 100% en zet kop- en voetteksten uit. Meet de controlelijn op papier. Is ze geen 5 cm? Controleer dan de afdrukschaal voor je leerlingen beginnen te meten.']],
      'Kies Hoeken ontdekken. Laat de kinderen eerst de hoeken aanduiden met kruisjes. Voeg dezelfde oefening nog eens toe en kies nu boogjes.'],
    rekenmix: ['Zisa’s Rekenmix', [
      ['Begin met één onderdeel', 'Kies een tegel. Je maakt hier een werkblad. Voor een toets met punten open je de aparte bundel Bewerkingen of Getalinzicht.'],
      niveau,
      ['Voeg geldrekenen toe', 'Open <b>Geld</b> en kies de graad. Kies bijvoorbeeld <b>Winkeltje</b> om met wisselgeld te oefenen. Vink desgewenst het ingevulde voorbeeld aan en klik op <b>Voeg toe aan werkblad</b>. Controleer hoeveel plaats het voorbeeld inneemt.'],
      ['Voeg meetkunde toe', 'Kies <b>Meetkunde</b>, een graad en een onderwerp. Bekijk het voorbeeld, kies het aantal en klik op <b>Voeg toe aan werkblad</b>. Ga terug naar <b>Alle onderdelen</b> om bijvoorbeeld een blok met sommen toe te voegen.'], los, ['Verdeel je blad', 'Vink vóór het toevoegen <b>Begin op een nieuwe pagina</b> aan als je een onderdeel op een nieuw blad wilt. Pas de witruimte aan en kies of je kaders rond de oefeningen wilt.'], ['Controleer de afdrukschaal', 'Moeten de leerlingen meten? Druk dan af op ware grootte (100%). Kies geen aanpassing aan het papierformaat.']],
      'Combineer een korte herhaling van de tafels met twee klokken en een oefening over breuken. Je kunt voor elk onderdeel een andere graad kiezen.'],
    dag: ['Dagelijkse Kost', [
      ['Begin met een dagblad', 'Kies de dag en het eerste onderdeel. Voeg een korte opdracht toe en bekijk hoeveel plaats die in het vak inneemt.'],
      niveau,
      ['Oefen met geld', 'Kies <b>Geld</b>, een graad en een opdracht. Begin met één oefening. Een ingevuld voorbeeld vraagt extra ruimte. Maak het vak zo nodig breder of kies minder oefeningen.'],
      ['Kies meetkunde voor een vak', 'Open <b>Meetkunde</b> en kies de graad. Bekijk het voorbeeld en begin met één oefening. Controleer in het dagblad of er genoeg plaats is om te tekenen. Sommige tekeningen krijgen automatisch de volle breedte.'],
      ['Pas het vak aan', 'Maak het vak breder voor een schema of twee klokken naast elkaar. Controleer na het verplaatsen of er nog genoeg schrijfruimte is.'],
      los, ['Controleer het resultaat', 'Kijk de voorzijde en, als je die gebruikt, de achterzijde na. Kies eventueel minder oefeningen om meer plaats vrij te houden.'], ['Controleer de afdrukschaal', 'Moeten de leerlingen meten? Druk dan af op ware grootte (100%). Kies geen aanpassing aan het papierformaat.']],
      'Begin met twee sommen in een smal vak. Gebruik een breed vak voor een tijdsverschil, zodat de begin- en eindklok goed leesbaar blijven.']
  };
  function init() {
    const key = tool === 'bewerkingen' && window.frameElement?.id === 'cijferApp' ? 'cijferen' : tool;
    const [naam, stappen, voorbeeld] = hulp[key];
    let knop = document.querySelector(({bewerkingen:'#helpBtn',getalinzicht:'.info-knop',kloklezen:'#infoBtn'})[tool] || '#rekenUitleg');
    if (!knop) {
      knop = document.createElement('button');
      knop.type = 'button';
      knop.id = 'rekenUitleg';
      document.querySelector('header nav').prepend(knop);
    }
    knop.textContent = 'Hoe werkt dit?';
    knop.title = 'Uitleg over ' + naam;
    knop.setAttribute('aria-haspopup','dialog');
    const venster = document.createElement('dialog');
    venster.id = 'rekenStappen';
    venster.setAttribute('aria-labelledby','rekenHulpTitel');
    venster.innerHTML = '<div class="rh-kop"><h2 id="rekenHulpTitel">'+naam+'</h2><button type="button" autofocus>Sluiten</button></div><div class="rh-inhoud"><ol>'+stappen.map(([kop,tekst])=>'<li><strong>'+kop+'</strong>'+tekst+'</li>').join('')+'</ol><div class="rh-tip"><strong>In de klas</strong>'+voorbeeld+'</div></div>';
    const stijl = document.createElement('style');
    stijl.textContent = `
      #rekenUitleg{background:#f3ecff;color:#59388a;border:1px solid #e0d1ff;border-radius:12px;padding:8px 10px;white-space:nowrap;font-weight:700;cursor:pointer}
      #rekenStappen{position:fixed;inset:0;margin:auto;padding:0;width:min(560px,92vw);max-width:92vw;max-height:85dvh;border:0;border-radius:18px;background:white;color:#193954;box-shadow:0 12px 64px #162c5033;font:400 16px/1.5 ZisaMenu,'Segoe UI',sans-serif;overflow:auto;text-align:left}
      #rekenStappen:not([open]){display:none!important}
      #rekenStappen::backdrop{background:#152b4666}
      #rekenStappen .rh-kop{display:flex;align-items:center;justify-content:space-between;gap:12px;position:sticky;top:0;padding:16px 22px;background:#fff;border-bottom:1px solid #dce8f3}
      #rekenStappen h2{color:#193954;font:800 21px/1.25 ZisaMenu,'Segoe UI',sans-serif;margin:0}
      #rekenStappen button{font:700 15px ZisaMenu,'Segoe UI',sans-serif;background:#dff4ed;color:#125951;border:0;border-radius:10px;padding:10px 14px;cursor:pointer}
      #rekenStappen .rh-inhoud{padding:18px 24px 24px}
      #rekenStappen ol{list-style:decimal;margin:0 0 18px;padding-left:23px}
      #rekenStappen li{margin:0 0 14px;padding-left:5px}
      #rekenStappen summary{cursor:pointer;color:#285181;font-weight:600;padding:4px 0}
      #rekenStappen li::marker{font-weight:bold;color:#14776d}
      #rekenStappen strong{display:block;color:#115e57;font-weight:800}
      #rekenStappen .rh-tip{background:#fff5da;padding:14px 18px;border-radius:12px}
      @media print{#rekenStappen,#rekenUitleg{display:none!important}}`;
    document.head.append(stijl);
    document.body.append(venster);
    venster.querySelector('button').onclick=()=>venster.close();
    venster.addEventListener('click',e=>{if(e.target===venster)venster.close()});
    knop.addEventListener('click',e=>{
      e.preventDefault();
      e.stopImmediatePropagation();
      venster.showModal();
      venster.scrollTop=0;
    },true);
  }
  window.addEventListener('DOMContentLoaded',init,{once:true});
})();
