document.addEventListener('DOMContentLoaded', () => {

       const woordCategorieen = {
        "AVI-M3": {
            "Vrije Woorden": ["maan", "roos", "vis", "pen", "sok", "boom", "boot", "vuur", "koek", "zeep", "huis", "duif", "kous", "hout", "jas", "dag", "weg", "lach", "ring", "bank", "vang", "plank", "zon", "zee", "zus", "de", "ik", "en", "een", "is", "in", "an", "doos", "doek", "buik", "hij", "zij", "wij", "nee", "ja", "net", "zeg", "jij", "bij", "heuvel", "nieuw", "schip", "klink", "boos", "tuin", "pijn", "fijn"],
            "ei-ij": ["pijn", "fijn", "klein", "trein", "reis", "ijs", "bij", "tijd", "krijg", "blijf", "lijn", "mijn", "zijn", "wij", "zij", "geit", "zeil", "plein", "kei", "mei", "wei", "dweil"],
            "au-ou": ["goud", "zout", "touw", "koud", "oud", "blauw", "pauw", "saus", "touw", "vrouw", "bouw", "nou", "jou", "zou", "hout", "stout", "fout", "zout", "bout", "gauw", "klauw", "flauw", "benauwd"]
        },
        "AVI-E3": {
            "Vrije Woorden": ["school", "vriend", "fiets", "groen", "lacht", "naar", "straat", "plant", "groeit", "vogel", "fluit", "schat", "zoekt", "onder", "steen", "vindt", "niks", "draak", "sprookje", "woont", "kasteel", "prinses", "redt", "hem", "eerst", "dan", "later", "eind", "goed", "al", "sneeuw", "wit", "koud", "winter", "schaatsen", "ijs", "pret", "warm", "melk", "koekje", "erbij", "blij", "schijnt", "lucht", "blauw", "wolk", "drijft", "zacht", "wind"],
            "sch-schr": ["school", "schat", "schip", "schaap", "schuur", "schort", "schrik", "schrijf", "schram", "schrap", "schroef", "scherm", "scherf", "scherp", "schets", "scheur", "schijn", "schik", "schil", "schim", "schok", "schol", "schop", "schor", "schot", "schouw", "schub", "schud", "schuin", "schuit", "schuim", "schreeuw", "schrift"],
            "2-medeklinkers-vooraan": ["groen", "straat", "plant", "vriend", "fluit", "draak", "prinses", "sneeuw", "zwaan", "broek", "brief", "klok", "kleur", "sport", "steen", "stoel", "trein", "trots", "zwart", "zweet", "klimt", "groeit", "drijft", "vliegt", "krab", "gras", "stap", "snel", "trap", "blauw", "brand", "drink", "fruit", "glans", "knop", "plank", "snoep", "spook", "stoep", "vlecht", "zwaai"],
            "2-medeklinkers-achteraan": ["vriend", "plant", "lacht", "vindt", "eerst", "koud", "winter", "warm", "lucht", "zacht", "hond", "mand", "mond", "wind", "paard", "woord", "brood", "hand", "land", "strand", "kunst", "herfst", "post", "feest", "helpt", "werkt", "fietst", "leest", "hoest", "dorst", "worst", "hart", "kort", "sterk", "markt", "berg", "zorgt", "verft", "werpt", "durft", "erwt", "golf", "wolf"]
        },
        "AVI-M4": {
            "Vrije Woorden": ["zwaaien", "leeuw", "meeuw", "sneeuw", "nieuw", "geeuw", "schreeuw", "kooi", "haai", "vlaai", "prooi", "draai", "kraai", "strooi", "mooi", "groei", "bloei", "vloei", "spring", "breng", "kring", "zing", "ding", "bang", "stang", "wang", "streng", "jong", "tong", "zong", "lang", "hang", "plank", "slank", "vonk", "dronk", "stank", "bank", "duw", "sluw", "ruw", "uw", "gloei", "foei", "boei", "ai", "ui", "ei", "eeuw", "ieuw"],
            "samenstellingen": ["leesboek", "voetbal", "zeester", "ijsbeer", "boomhut", "tuinhuis", "eetkamer", "speelgoed", "handtas", "zakdoek", "postzegel", "huisdeur", "handdoek", "fietspad", "treinreis"],
            "eeuw-ieuw": ["sneeuw", "meeuw", "leeuw", "geeuw", "schreeuw", "nieuw", "kieuw", "nieuws", "nieuwste", "nieuwtje", "sneeuwbal", "sneeuwwit", "leeuwenkop", "meeuw", "sneeuwman", "eeuw", "benieuwd", "hernieuwd", "sneeuwen", "geeuwen", "schreeuwen", "vernieuwen"],
            "ng-nk": ["bang", "bank", "tang", "tank", "lang", "slank", "zang", "zink", "ring", "rink", "ding", "pink", "zing", "zink", "jong", "dronk", "stang", "stank", "breng", "denk", "spring", "plank", "wang", "vonk", "zong", "klonk", "hang", "hink", "kring", "wenk", "streng", "schonk", "zwenk", "drang", "dank", "flank", "jengel", "stinken", "slang", "vonken", "wrongel", "flink"],
            "3-medeklinkers-vooraan": ["straat", "stroop", "sprookje", "spring", "stroom", "schrijf", "schrik", "schram", "schrap", "schroef", "schroot", "schril", "schrob", "schrok", "schrompel", "schreeuw", "schrift", "schrijver", "spruit", "spreuk", "splinter", "strik", "streng", "strak", "strop", "spriet", "spraak", "spreken", "springen", "sproeien", "sprak", "straf", "strand", "streek", "streep", "stroef", "strook", "struik", "struis", "stropdas"],
            "verkleinwoorden-je": ["visje", "aapje", "zusje", "briefje", "koekje", "huisje", "muisje", "plantje", "kaartje", "staartje", "dingetje", "koninkje", "mannetje", "karretje", "pennetje", "zonnetje", "sterretje", "wagentje", "bloemetje", "ringetje", "kettinkje", "brilletje", "plankje", "mandje", "hondje", "paardje", "schaapje", "boekje"],
            "verkleinwoorden-tje": ["stoeltje", "steentje", "treintje", "plantje", "staartje", "tafeltje", "fietsje", "bootje", "hartje", "feestje", "kunstje", "krantje", "draakje", "schooltje", "snoepje", "kroontje", "dorpje", "armpje", "wormpje", "tuintje", "beentje", "bloemetje", "oortje", "deurtje", "raampje", "boompje"],
            "verkleinwoorden-pje": ["boompje", "raampje", "bloempje", "duimpje", "lampje", "armpje", "wormpje", "filmpje", "riempje", "kraampje", "stoompje", "zwempje", "klimpje", "schuimpje", "crempje", "drempeltje", "stempeltje", "schimmeltje", "rimpeltje", "trommeltje", "schommeltje", "boompje", "raampje", "bloempje", "duimpje", "lampje", "armpje", "wormpje", "filmpje", "riempje", "kraampje", "stoompje", "zwempje", "klimpje", "schuimpje"]
        },
        "AVI-E4": {
            "Vrije Woorden": ["bezoek", "gevaar", "verkeer", "verhaal", "gebak", "bestek", "geluk", "getal", "gezin", "begin", "beton", "beroep", "geheim", "geduld", "verstand", "verkoop", "ontbijt", "ontdek", "ontwerp", "ontvang", "ontmoet", "herhaal", "herken", "herfst", "achtig", "plechtig", "krachtig", "zestig", "zinnig", "koppig", "lastig", "smelt", "helpt", "werkt", "fietst", "lacht", "drinkt", "zwaait", "geloof", "gebeurt", "betaal", "vergeet", "verlies", "geniet", "gevoel", "gebruik", "verrassing", "beleef", "vertrouw", "verdien", "ontsnap"],
            "samenstellingen": ["rugzak", "speeltuin", "broekzak", "schatkist", "regenboog", "verkeerslicht", "boekenwurm", "kinderstoel", "waterfiets", "slaapkamer", "vliegtuig", "voordeur", "tafelpoot"],
            "3-medeklinkers-achteraan": ["herfst", "scherpst", "ergst", "korst", "barst", "dorst", "vorst", "ernst", "kunst", "angst", "hengst", "last", "list", "meest", "mist", "nest", "pest", "post", "rust", "test", "vest", "west", "worst", "geest", "haast", "hoest", "juist", "kerst", "kist", "kust", "kwast", "kwist", "leest", "lijst", "lust", "meest", "mest", "mist", "nest", "pest", "post", "rust", "test", "vest", "west", "worst"]
        },
        "AVI-M5": { "Vrije Woorden": ["vrolijk", "moeilijk", "eerlijk", "gevaarlijk", "heerlijk", "dagelijks", "eindelijk", "vriendelijk", "lelijk", "afschuwelijk", "persoonlijk", "landelijk", "tijdelijk", "ordelijk", "duidelijk", "eigenlijk", "schadelijk", "mogelijk", "onmogelijk", "waarschijnlijk", "thee", "koffie", "taxi", "menu", "baby", "hobby", "pony", "jury", "bureau", "cadeau", "plateau", "niveau", "station", "actie", "politie", "vakantie", "informatie", "traditie", "positie", "conditie", "chauffeur", "douche", "machine", "chef", "journaal", "restaurant", "trottoir", "horloge", "garage", "bagage"] },
        "AVI-E5": { "Vrije Woorden": ["bibliotheek", "interessant", "temperatuur", "onmiddellijk", "belangrijk", "elektrisch", "verschillende", "eigenlijk", "omgeving", "gebeurtenis", "ervaring", "industrie", "internationaal", "communicatie", "organisatie", "president", "discussie", "officieel", "traditioneel", "automatisch", "fotograaf", "enthousiast", "atmosfeer", "categorie", "laboratorium", "journalist", "architect", "kampioenschap", "psycholoog", "helikopter", "paraplu", "professor", "abonnement", "encyclopedie", "ceremonie", "chocolade", "concert", "dinosaurus", "expeditie", "fantasie", "generatie", "instrument", "kritiek", "literatuur", "medicijn", "museum", "operatie", "populair", "respect", "signaal"] }
    };


    const alleMoeilijkheden = {
        "Vrije Woorden": "Alle woorden van het gekozen niveau",
        "ei-ij": "Woorden met ei en ij",
        "au-ou": "Woorden met au en ou",
        "eeuw-ieuw": "Woorden met eeuw en ieuw",
        "ng-nk": "Woorden met ng en nk",
        "sch-schr": "Woorden met sch en schr",
        "2-medeklinkers-vooraan": "2 medeklinkers vooraan",
        "2-medeklinkers-achteraan": "2 medeklinkers achteraan",
        "3-medeklinkers-vooraan": "3 medeklinkers vooraan",
        "3-medeklinkers-achteraan": "3 medeklinkers achteraan",
        "samenstellingen": "Samenstellingen",
        "verkleinwoorden-je": "Verkleinwoorden op -je",
        "verkleinwoorden-tje": "Verkleinwoorden op -tje",
        "verkleinwoorden-pje": "Verkleinwoorden op -pje"
    };

    const aviOrder = ["AVI-M3","AVI-E3","AVI-M4","AVI-E4","AVI-M5","AVI-E5"];

    let gekozenSpeltype = null;
    let geselecteerdeGetallenLijst = [];

    const kiesWoordenKnop   = document.getElementById('kies-woorden-knop');
    const kiesGetallenKnop  = document.getElementById('kies-getallen-knop');
    const kiesTafelsKnop    = document.getElementById('kies-tafels-knop');
    const woordenOptiesDiv  = document.getElementById('woorden-opties');
    const getallenOptiesDiv = document.getElementById('getallen-opties');
    const tafelsOptiesDiv   = document.getElementById('tafels-opties');
    const aviNiveauSelect   = document.getElementById('avi-niveau');
    const moeilijkheidCheckboxesDiv = document.getElementById('moeilijkheid-checkboxes');
    const tafelCheckboxesDiv        = document.getElementById('tafel-checkboxes');
    const genereerBordKnop  = document.getElementById('genereer-bord-knop');

    const bordStijlen = {
        lichtblauw: { naam: 'Lichtblauw', achtergrond: '#dceefa', rand: '#83b5d6', vakje: '#ffffff', vakrand: '#83b5d6' },
        mintgroen: { naam: 'Mintgroen', achtergrond: '#dff3e9', rand: '#83bca3', vakje: '#ffffff', vakrand: '#83bca3' },
        zachtroze: { naam: 'Zachtroze', achtergrond: '#f8e3ed', rand: '#d5a0b8', vakje: '#ffffff', vakrand: '#d5a0b8' },
        inktzuinig: { naam: 'Inktzuinig', achtergrond: '#ffffff', rand: '#777777', vakje: '#ffffff', vakrand: '#777777' },
        klassiek: { naam: 'Klassiek donker', achtergrond: '#005f73', rand: '#0a9396', vakje: '#e9d8a6', vakrand: '#e9d8a6' }
    };
    let gekozenBordStijl = 'lichtblauw';
    try {
        const bewaard = localStorage.getItem('vieroprij-bordstijl');
        if (Object.hasOwn(bordStijlen, bewaard)) gekozenBordStijl = bewaard;
    } catch (_) { /* De stijlkeuze werkt ook zonder lokale opslag. */ }

    const stijlKeuze = document.createElement('fieldset');
    stijlKeuze.className = 'bordstijl-keuze';
    stijlKeuze.innerHTML = `<legend>Kies het uiterlijk van je bord</legend>
        <p>Lichte kleuren of liever inktzuinig? Je keuze geldt ook voor afdrukken en PDF.</p>
        <div class="bordstijl-opties">${Object.entries(bordStijlen).map(([id, stijl]) => `
            <label class="bordstijl-optie">
                <input type="radio" name="bordstijl" value="${id}" ${id === gekozenBordStijl ? 'checked' : ''}>
                <span class="bordstijl-kaart">
                    <span class="bordstijl-mini" aria-hidden="true" style="background:${stijl.achtergrond};border-color:${stijl.rand}">
                        ${Array.from({ length: 42 }, () => `<span style="background:${stijl.vakje};border-color:${stijl.vakrand}"></span>`).join('')}
                    </span>
                    <span>${stijl.naam}</span>
                </span>
            </label>`).join('')}</div>`;
    genereerBordKnop.before(stijlKeuze);
    const spelregels = document.createElement('section');
    spelregels.className = 'spelregels-uitleg';
    spelregels.innerHTML = `<h2>Zo speel je Vier op een rij</h2>
        <ol>
            <li>Elke speler kiest een eigen kleur schijfjes.</li>
            <li>Lees om de beurt een woord in een vrij vakje en leg er een schijfje van jouw kleur op.</li>
            <li>Wie als eerste vier schijfjes van dezelfde kleur op een rij heeft, wint! Dat mag horizontaal, verticaal of schuin.</li>
        </ol>
        <p>Bij een getallenbord lees je het getal; bij een tafelbord los je de oefening op.</p>
        <p><strong>Tip:</strong> Lamineer het bord. Elk kind kiest een eigen kleur whiteboardstift en zet een kruis over het gelezen woord. Vier kruisjes van jouw kleur op een rij? Gewonnen! Daarna wis je het bord en speel je opnieuw.</p>`;
    genereerBordKnop.after(spelregels);
    stijlKeuze.addEventListener('change', event => {
        if (!Object.hasOwn(bordStijlen, event.target.value)) return;
        gekozenBordStijl = event.target.value;
        try { localStorage.setItem('vieroprij-bordstijl', gekozenBordStijl); } catch (_) {}
    });

    function formatteerGetal(getal) {
        if (getal === 0) return '0E';
        const h = Math.floor(getal / 100);
        const t = Math.floor((getal % 100) / 10);
        const e = getal % 10;
        const parts = [];
        if (h > 0) parts.push(`${h}H`);
        if (t > 0) parts.push(`${t}T`);
        if (e > 0 || getal === 0) parts.push(`${e}E`);
        if (parts.length === 0) {
            if (h > 0) return `${h}H`;
            if (t > 0) return `${t}T`;
        }
        return parts.join(' ');
    }

    function genereerPrintbarePagina(bordHTML) {
        const isOntdek = Boolean(window.VierOpRijDownloadPolicy);
        const stijl = bordStijlen[gekozenBordStijl];
        // --- AANGEPASTE STYLES ---
        const printStyles = `<style>
            @page { size: A4 landscape; margin: 1cm }
            html, body { height: 100%; margin: 0; padding: 0; font-family: sans-serif; background-color: #eee }
            
            /* Actiebalk (voor schermweergave) */
            @media screen {
                .actie-balk { display: block; position: fixed; top: 0; left: 0; width: 100%; padding: 10px; text-align: center; background: #333; z-index: 10; box-shadow: 0 2px 5px rgba(0,0,0,.3) }
                .actie-balk button { font-size: 16px; padding: 10px 20px; border-radius: 5px; border: none; background: #3498db; color: #fff; cursor: pointer; margin: 0 5px }
                .actie-balk button#download-pdf-knop { background: #2ecc71 }
                .actie-balk button:last-child { background: #95a5a6 }
                body { display: flex; justify-content: center; align-items: center; box-sizing: border-box; padding-top: 60px }
            }
            
            /* Printweergave */
            @media print {
                .actie-balk { display: none }
                body { background-color: transparent }
                * { -webkit-print-color-adjust: exact; print-color-adjust: exact; }
            }
            
            .bord-container { width: 100%; height: 100%; display: flex; justify-content: center; align-items: center }
            .vier-op-rij-bord { display: grid; grid-template-columns: repeat(7, 1fr); grid-template-rows: repeat(6, 1fr); gap: 8px; aspect-ratio: 7 / 6; max-width: 100%; max-height: 100%; background-color: ${stijl.achtergrond}; padding: 10px; border-radius: 15px; border: 5px solid ${stijl.rand}; box-sizing: border-box }
            .spel-vakje { position: relative; width: 100%; height: 100%; background-color: ${stijl.vakje}; border: 1px solid ${stijl.vakrand}; box-sizing: border-box; border-radius: 50%; display: flex; justify-content: center; align-items: center }
            .spelregels-blad { box-sizing: border-box; width: 277mm; height: 190mm; padding: 14mm 18mm; background: #fff; color: #253e4c; font-family: Arial, sans-serif; border: 3px solid ${stijl.rand}; border-radius: 18px; }
            .regels-label { font-size: 11pt; font-weight: bold; letter-spacing: 2px; text-transform: uppercase; color: #416777; }
            .spelregels-blad h1 { font-size: 34pt; margin: 8px 0; }
            .regels-intro { font-size: 15pt; margin: 0 0 22px; }
            .regels-stappen { display: flex; gap: 16px; }
            .regel-stap { flex: 1; padding: 18px; border-radius: 14px; background: ${stijl.achtergrond}; color: ${gekozenBordStijl === 'klassiek' ? '#ffffff' : '#253e4c'}; border: 1px solid ${stijl.rand}; }
            .regel-nummer { display: inline-flex; align-items: center; justify-content: center; width: 36px; height: 36px; border-radius: 50%; background: #fff; color: #253e4c; font-weight: bold; font-size: 18pt; border: 1px solid ${stijl.rand}; }
            .regel-stap h2 { font-size: 17pt; margin: 12px 0 8px; }
            .regel-stap p { font-size: 12pt; line-height: 1.5; margin: 0; }
            .regels-winnen { display: flex; gap: 20px; align-items: center; margin: 24px 0; font-size: 13pt; line-height: 1.5; }
            .regels-rij { display: flex; gap: 7px; flex-shrink: 0; }
            .regels-rij span { width: 35px; height: 35px; border-radius: 50%; background: ${stijl.rand}; border: 2px solid #416777; }
            .regels-tip { padding: 16px 20px; border: 2px dashed ${stijl.rand}; border-radius: 14px; font-size: 12pt; line-height: 1.5; }
            .regels-tip h2 { font-size: 16pt; margin: 0 0 6px; }
            .regels-tip p { margin: 0; }
            @media screen { body { display: block; overflow-x: auto; } .bord-container { height: calc(100vh - 70px); min-height: 450px; } .spelregels-blad { margin: 24px auto; } }
            @media print { .bord-container { height: 190mm; break-after: page; page-break-after: always; } .spelregels-blad { break-inside: avoid; } }
            
            .spel-vakje .tekst {
                color: #333;
                font-weight: 700;
                font-size: clamp(8pt, 2.5vmin, 14pt); /* Standaard lettergrootte */
                text-align: center;
                /* Verwijder word-break, dit veroorzaakte het probleem */
                /* word-break: break-word; */ 
                overflow-wrap: break-word; /* Een betere manier van afbreken, indien nodig */
                padding: 4px;
                box-sizing: border-box;
                line-height: 1.1; /* Zorgt voor betere leesbaarheid bij meerdere regels */
            }
    
            /* NIEUWE REGELS VOOR DYNAMISCHE LETTERGROOTTE */
            .vier-op-rij-bord.font-small .tekst {
                font-size: clamp(7pt, 2.2vmin, 12pt); /* Iets kleiner */
            }
            .vier-op-rij-bord.font-x-small .tekst {
                font-size: clamp(6pt, 1.9vmin, 10pt); /* Nog kleiner voor de allerlangste woorden */
            }
        @page{@bottom-center{content:"Gemaakt met Zisa Tools · www.jufzisa.be";font:8pt Arial,sans-serif;color:#595959;text-align:center;white-space:nowrap}}</style>`;
        
        const actieKnoppenHTML = `<div class="actie-balk"><button id="print-knop">🖨️ Afdrukken</button><button id="download-pdf-knop">📄 Download als PDF</button><button onclick="window.close()">❌ Sluiten</button></div>`;
        const watermerkHTML = isOntdek ? `<div id="ontdek-watermerk" style="position:absolute;inset:0;z-index:5;pointer-events:none;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);place-items:center;overflow:hidden">${'<span style="font:900 32px Arial;color:rgba(151,38,111,.32);transform:rotate(-25deg)">ONTDEK<br><small style="font-size:12px">voorbeeldweergave</small></span>'.repeat(9)}</div>` : '';
        const opdracht = gekozenSpeltype === 'woorden' ? 'Lees een woord in een vrij vakje.' : gekozenSpeltype === 'getallen' ? 'Lees een getal in een vrij vakje.' : 'Los een oefening in een vrij vakje op.';
        const regelsHTML = `<section class="spelregels-blad">
            <div class="regels-label">Samen spelen · om de beurt</div>
            <h1>Vier op een rij</h1>
            <p class="regels-intro">Lees, leg en maak een rij van vier!</p>
            <div class="regels-stappen">
                <div class="regel-stap"><span class="regel-nummer">1</span><h2>Kies je kleur</h2><p>Elke speler kiest een eigen kleur schijfjes. Leg het spelbord tussen jullie in.</p></div>
                <div class="regel-stap"><span class="regel-nummer">2</span><h2>Speel om de beurt</h2><p>${opdracht} Leg op dat vakje een schijfje van jouw kleur. Nu is de andere speler aan de beurt.</p></div>
                <div class="regel-stap"><span class="regel-nummer">3</span><h2>Maak een rij van vier</h2><p>Wie als eerste vier schijfjes van de eigen kleur op een rij heeft, wint!</p></div>
            </div>
            <div class="regels-winnen"><div class="regels-rij" aria-hidden="true"><span></span><span></span><span></span><span></span></div><div><strong>Vier op een rij? Gewonnen!</strong><br>Je rij mag horizontaal (naast elkaar), verticaal (onder elkaar) of schuin zijn.</div></div>
            <div class="regels-tip"><h2>Tip: lamineren en opnieuw spelen</h2><p>Lamineer het spelbord. Elk kind kiest een eigen kleur whiteboardstift. Zet om de beurt een kruis over het woord of getal dat je gelezen hebt, of de oefening die je opgelost hebt. Wie als eerste vier kruisjes van de eigen kleur op een rij heeft, wint. Wis het bord en speel opnieuw!</p></div>
        </section>`;
        const containerHTML = `<div class="bord-container" style="position:relative">${bordHTML}${watermerkHTML}</div>`;
        const pdfScript = `<script>window.onload=()=>{const knop=document.getElementById('download-pdf-knop');knop.addEventListener('click',async()=>{knop.textContent='Bezig met genereren...';knop.disabled=true;try{const {jsPDF}=window.jspdf;const pdf=new jsPDF({orientation:'landscape',unit:'mm',format:'a4'});const bladen=[document.querySelector('.vier-op-rij-bord'),document.querySelector('.spelregels-blad')];for(let i=0;i<bladen.length;i++){const canvas=await html2canvas(bladen[i],{scale:3,useCORS:true});if(i)pdf.addPage();const breedte=pdf.internal.pageSize.getWidth()-20;const hoogte=pdf.internal.pageSize.getHeight()-20;const factor=Math.min(breedte/canvas.width,hoogte/canvas.height);const w=canvas.width*factor,h=canvas.height*factor;pdf.addImage(canvas.toDataURL('image/png'),'PNG',10+(breedte-w)/2,10+(hoogte-h)/2,w,h);}pdf.save('4-op-een-rij-spelbord.pdf');}catch(error){console.error(error);alert('De PDF kon niet worden gemaakt. Probeer opnieuw.');}finally{knop.textContent='Download als PDF';knop.disabled=false;}})}<\/script>`;
        
        const policyScript = `<script>window.addEventListener("load",()=>{const p=document.getElementById("print-knop"),e=document.getElementById("download-pdf-knop"),w=document.getElementById("ontdek-watermerk"),policy=window.opener?.VierOpRijDownloadPolicy;p.addEventListener("click",async()=>{if(policy?.authorize&&!await policy.authorize("print"))return;if(w)w.style.display="none";window.addEventListener("afterprint",()=>{if(w)w.style.display="grid"},{once:true});window.print()});if(policy?.authorize)e.addEventListener("click",async event=>{if(e.dataset.toegestaan==="ja"){delete e.dataset.toegestaan;return}event.preventDefault();event.stopImmediatePropagation();if(!await policy.authorize("pdf"))return;if(w)w.style.display="none";e.dataset.toegestaan="ja";e.click();const herstel=setInterval(()=>{if(!e.disabled){clearInterval(herstel);if(w)w.style.display="grid"}},250)},true)})<\/script>`;
        // Voeg lang="nl" toe voor eventuele automatische woordafbreking door de browser
        return `<html lang="nl"><head><title>4-op-een-Rij Spelbord</title>${printStyles}<script src="https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js"><\/script><script src="https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js"><\/script><script src="/afdruk-voet.js?v=1"><\/script></head><body>${actieKnoppenHTML}${containerHTML}${regelsHTML}${pdfScript}${policyScript}</body></html>`;
    }

    // Helper: maak veilige ID zonder spaties/accents e.d.
    function maakIdVeilig(str) {
        return `check-${str.replace(/[^a-zA-Z0-9_-]/g, '_')}`;
    }

    function genereerSpelbord() {
        window.VierOpRijDownloadPolicy?.newBoard?.();
        let itemList = [];
    
        if (gekozenSpeltype === 'woorden') {
            const avi = aviNiveauSelect.value;
            const geselecteerdeCheckboxes = document.querySelectorAll('#moeilijkheid-checkboxes input:checked');
            if (!avi || geselecteerdeCheckboxes.length === 0) {
                alert('Kies a.u.b. een AVI-niveau en minstens één moeilijkheid.');
                return;
            }
    
            const uniekeWoorden = new Set();
            const geselecteerdeIndex = aviOrder.indexOf(avi);
            const relevanteNiveaus = aviOrder.slice(0, geselecteerdeIndex + 1);
    
            const vrijeGekozen = Array.from(geselecteerdeCheckboxes).some(cb => cb.value === 'Vrije Woorden');
            if (vrijeGekozen && woordCategorieen[avi]) {
                for (const cat in woordCategorieen[avi]) {
                    woordCategorieen[avi][cat].forEach(woord => uniekeWoorden.add(woord));
                }
            }
    
            geselecteerdeCheckboxes.forEach(checkbox => {
                const moeilijkheid = checkbox.value;
                if (moeilijkheid === 'Vrije Woorden') return;
                relevanteNiveaus.forEach(niveau => {
                    if (woordCategorieen[niveau] && woordCategorieen[niveau][moeilijkheid]) {
                        woordCategorieen[niveau][moeilijkheid].forEach(woord => uniekeWoorden.add(woord));
                    }
                });
            });
    
            itemList = [...uniekeWoorden];
    
        } else if (gekozenSpeltype === 'getallen') {
            itemList = geselecteerdeGetallenLijst;
    
        } else if (gekozenSpeltype === 'tafels') {
            const geselecteerdeTafels = [...document.querySelectorAll('#tafel-checkboxes input:checked')].map(cb => parseInt(cb.value, 10));
            const tafelType = document.querySelector('input[name="tafel-type"]:checked').value;
    
            if (geselecteerdeTafels.length === 0) {
                alert('Kies a.u.b. minstens één tafel.');
                return;
            }
    
            geselecteerdeTafels.forEach(tafel => {
                for (let i = 1; i <= 10; i++) {
                    if (tafelType === 'maal' || tafelType === 'beide') {
                        itemList.push(`${i} x ${tafel}`);
                    }
                    if (tafelType === 'deel' || tafelType === 'beide') {
                        itemList.push(`${i * tafel} : ${tafel}`);
                    }
                }
            });
        }
    
        if (!itemList || itemList.length === 0) {
            alert('Er zijn geen items geselecteerd. Kies een categorie of een getallenreeks.');
            return;
        }
    
        let teVullenItems = [];
        while (teVullenItems.length < 42) {
            teVullenItems.push(...itemList);
        }
    
        const geschuddeItems = teVullenItems.sort(() => Math.random() - 0.5);
        const bordItems = geschuddeItems.slice(0, 42);
    
        // --- START AANPASSING ---
        // 1. Vind de maximale lengte van een item op het bord.
        const maxLength = Math.max(...bordItems.map(item => String(item).length));
        
        // 2. Bepaal een extra CSS-klasse als de maximale lengte een drempel overschrijdt.
        // We gebruiken 'font-small' voor lange woorden en 'font-x-small' voor extreem lange woorden.
        let extraKlasse = '';
        if (maxLength > 12) {
            extraKlasse = 'font-x-small';
        } else if (maxLength > 8) {
            extraKlasse = 'font-small';
        }
        
        // 3. Voeg de klasse toe aan de HTML van het bord.
        let bordHTML = `<div class="vier-op-rij-bord ${extraKlasse}">`;
        // --- EINDE AANPASSING ---
    
        for (const item of bordItems) {
            bordHTML += `<div class="spel-vakje"><div class="tekst">${item}</div></div>`;
        }
        bordHTML += '</div>';
    
        const printPagina = genereerPrintbarePagina(bordHTML);
        const printWindow = window.open('', '_blank');
        printWindow.document.write(printPagina);
        printWindow.document.close();
    }

    function vulAviNiveaus() {
        aviNiveauSelect.innerHTML = '<option value="">-- Kies een niveau --</option>';
        for (const niveau of aviOrder) {
            aviNiveauSelect.innerHTML += `<option value="${niveau}">${niveau}</option>`;
        }
    }

    function vulMoeilijkheidCheckboxes() {
        const geselecteerdNiveau = aviNiveauSelect.value;
        moeilijkheidCheckboxesDiv.innerHTML = '';
        if (!geselecteerdNiveau) return;

        const geselecteerdeIndex = aviOrder.indexOf(geselecteerdNiveau);
        const relevanteNiveaus = aviOrder.slice(0, geselecteerdeIndex + 1);

        for (const moeilijkheid in alleMoeilijkheden) {
            const leesbareNaam = alleMoeilijkheden[moeilijkheid].split('(')[0].trim();
            let isBeschikbaar = false;
            for (const niveau of relevanteNiveaus) {
                if (woordCategorieen[niveau] && woordCategorieen[niveau][moeilijkheid]) {
                    isBeschikbaar = true;
                    break;
                }
            }
            const id = maakIdVeilig(moeilijkheid);
            const checkboxHTML =
                `<div class="checkbox-container ${!isBeschikbaar ? 'disabled' : ''}">
                    <input type="checkbox" id="${id}" name="moeilijkheid" value="${moeilijkheid}" ${!isBeschikbaar ? 'disabled' : ''}>
                    <label for="${id}" title="${alleMoeilijkheden[moeilijkheid]}">${leesbareNaam}</label>
                </div>`;
            moeilijkheidCheckboxesDiv.innerHTML += checkboxHTML;
        }
    }

    function vulTafelCheckboxes() {
        tafelCheckboxesDiv.innerHTML = '';
        for (let i = 1; i <= 10; i++) {
            const id = `check-tafel-${i}`;
            const checkboxHTML =
                `<div class="checkbox-container">
                    <input type="checkbox" id="${id}" name="tafel" value="${i}">
                    <label for="${id}">Tafel van ${i}</label>
                </div>`;
            tafelCheckboxesDiv.innerHTML += checkboxHTML;
        }
    }

    // UI events
    kiesWoordenKnop.addEventListener('click', () => {
        gekozenSpeltype = 'woorden';
        kiesWoordenKnop.classList.add('active');
        kiesGetallenKnop.classList.remove('active');
        kiesTafelsKnop.classList.remove('active');
        woordenOptiesDiv.classList.remove('verborgen');
        getallenOptiesDiv.classList.add('verborgen');
        tafelsOptiesDiv.classList.add('verborgen');
        genereerBordKnop.classList.remove('verborgen');
    });

    kiesGetallenKnop.addEventListener('click', () => {
        gekozenSpeltype = 'getallen';
        kiesGetallenKnop.classList.add('active');
        kiesWoordenKnop.classList.remove('active');
        kiesTafelsKnop.classList.remove('active');
        getallenOptiesDiv.classList.remove('verborgen');
        woordenOptiesDiv.classList.add('verborgen');
        tafelsOptiesDiv.classList.add('verborgen');
        genereerBordKnop.classList.add('verborgen');
    });

    kiesTafelsKnop.addEventListener('click', () => {
        gekozenSpeltype = 'tafels';
        kiesTafelsKnop.classList.add('active');
        kiesWoordenKnop.classList.remove('active');
        kiesGetallenKnop.classList.remove('active');
        tafelsOptiesDiv.classList.remove('verborgen');
        woordenOptiesDiv.classList.add('verborgen');
        getallenOptiesDiv.classList.add('verborgen');
        genereerBordKnop.classList.remove('verborgen');
    });

    document.querySelectorAll('.getal-knop').forEach(knop => {
        knop.addEventListener('click', (e) => {
            document.querySelectorAll('.getal-knop').forEach(k => k.classList.remove('active'));
            e.target.classList.add('active');
            const max = parseInt(e.target.dataset.max, 10);
            geselecteerdeGetallenLijst = Array.from({ length: max }, (_, i) => formatteerGetal(i + 1));
            genereerBordKnop.classList.remove('verborgen');
        });
    });

    aviNiveauSelect.addEventListener('change', vulMoeilijkheidCheckboxes);
    genereerBordKnop.addEventListener('click', genereerSpelbord);

    // Init
    vulAviNiveaus();
    vulTafelCheckboxes();
});

