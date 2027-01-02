import { startOntdekAuth } from './ontdek-auth.js?v=privacy1';
// Alleen vaste tellercodes, zonder bezoekerscode of browseropslag.
const telcodes = new Map(Object.entries({
  "Dagelijkse Kost": "t_dagelijkse_kost",
  "Zisa’s Rekenmix": "t_zisa_s_rekenmix",
  "Bundel bewerkingen": "t_bundel_bewerkingen",
  "Tempotoetsen": "t_tempotoetsen",
  "Bundel getalinzicht": "t_bundel_getalinzicht",
  "Werkblad cijferen": "t_werkblad_cijferen",
  "Geld oefenen": "t_geld_oefenen",
  "Bundel meetkunde": "t_bundel_meetkunde",
  "Bundel meten": "t_bundel_meten",
  "Reken en kleur": "t_reken_en_kleur",
  "Rekenweg": "t_rekenweg",
  "Rekenvierkant": "t_rekenvierkant",
  "Rekenpiramide": "t_rekenpiramide",
  "Rekendriehoek": "t_rekendriehoek",
  "Rekencirkel": "t_rekencirkel",
  "Rekenrooster": "t_rekenrooster",
  "Rekenspellen": "t_rekenspellen",
  "Loopspel": "t_loopspel",
  "Rekenavonturen": "t_rekenavonturen",
  "Verliefde harten": "t_verliefde_harten",
  "MAB en schema": "t_mab_en_schema",
  "Bundel taalsystematiek": "t_bundel_taalsystematiek",
  "Bundel spelling": "t_bundel_spelling",
  "Leesbooster": "t_leesbooster",
  "Zisa Lezen": "t_zisa_lezen",
  "Leeskaartjes per AVI": "t_leeskaartjes_per_avi",
  "Leesspel – eigen woorden": "t_leesspel_eigen_woorden",
  "Handschrift": "t_handschrift",
  "Woordzoeker": "t_woordzoeker",
  "Kruiswoordpuzzel": "t_kruiswoordpuzzel",
  "Geheime boodschap": "t_geheime_boodschap",
  "Lettercode": "t_lettercode",
  "Lettertetris": "t_lettertetris",
  "Galgje": "t_galgje",
  "Sudoku": "t_sudoku",
  "Zoek de verschillen": "t_zoek_de_verschillen",
  "Doolhof": "t_doolhof",
  "Pijlenpuzzel": "t_pijlenpuzzel",
  "Slangendoolhof": "t_slangendoolhof",
  "Hexagonaal raster": "t_hexagonaal_raster",
  "Schaduw": "t_schaduw",
  "Punttekening": "t_punttekening",
  "Pixelart": "t_pixelart",
  "Bouwplaten": "t_bouwplaten",
  "Coderen": "t_coderen",
  "Blokkenbouwsels": "t_blokkenbouwsels",
  "Pentomino Studio": "t_pentomino_studio",
  "Plattegrond": "t_plattegrond",
  "Zisa Muziekatelier": "t_zisa_muziekatelier",
  "Zisa's tekenwereld": "t_zisa_s_tekenwereld",
  "Bingo": "t_bingo",
  "Vier op een rij": "t_vier_op_een_rij",
  "Rad": "t_rad",
  "QR-generator": "t_qr_generator",
  "Zisa Spelen": "t_zisa_spelen",
  "Onze wereldbol": "t_onze_wereldbol",
  "Zon en planeten": "t_zon_en_planeten",
  "Bordklok": "t_bordklok",
  "Bundel kloklezen": "t_bundel_kloklezen",
  "Bundel kalenders": "t_bundel_kalenders",
  "Timer": "t_timer",
  "Stiltemeter": "t_stiltemeter",
  "Opvolging huistaken": "t_opvolging_huistaken",
  "Takenbord": "t_takenbord",
  "Planbord": "t_planbord"
}));
const geldigeCodes = new Set(telcodes.values());
function startOntdekTeller() {
  if (window.top !== window.self || location.hostname !== 'tools.jufzisa.be' || window.ontdekTellerActief) return;
  window.ontdekTellerActief = true;
  function tel(code) {
    try {
      fetch('https://europe-west1-zisa-spelletjesmaker-pro.cloudfunctions.net/recordZisaTraffic', {
        method:'POST', credentials:'omit', referrerPolicy:'no-referrer', redirect:'error', keepalive:true,
        headers:{'Content-Type':'application/json'}, body:JSON.stringify({site:'ontdek',tel:code})
      }).catch(()=>{});
    } catch {}
  }
  tel('start');
  document.addEventListener('click', event => {
    if (event.button !== 0 || event.target.closest('button,input,select,textarea,.favorite-toggle')) return;
    const link = event.target.closest('a.img-link.ontdek-beschikbaar[data-ontdek-tel]');
    if (!link || link.classList.contains('tool-hidden') || link.getAttribute('href') === '#') return;
    const code = link.dataset.ontdekTel;
    if (geldigeCodes.has(code)) tel(code);
  }, true);
}
startOntdekTeller();

const BESCHIKBAAR = new Map([
  ['Onze wereldbol', '../wereldbol/index.html?edition=ontdek&v=20261205-8'],
  ['Zon en planeten', '../zon-en-planeten/index.html?edition=ontdek&v=20261205-8'],
  ["Zisa's tekenwereld", "../tekenwereld/index.html?editie=ontdek"],
  ['Dagelijkse Kost', './dagelijkse-kost/index.html'],
  ['Zisa’s Rekenmix', './rekenmix/index.html'],
  ['Bundel bewerkingen', './rekenbundel/index.html'],
  ['Tempotoetsen', './tempotoetsen/index.html'],
  ['Bundel getalinzicht', './bundel_getallen/getalkeuze.html'],
  ['Werkblad cijferen', './cijferen.html'],
  ['Geld oefenen', './geldrekenen/keuze.html'],
  ['Bundel meetkunde', './meetkundebundelmaker/index.html'],
  ['Bundel meten', './meten/index.html'],
  ['Reken en kleur', './reken_en_kleur.html'],
  ['Rekenweg', './rekenweg/rekenweg.html'],
  ['Rekenvierkant', './rekenvierkanten/index.html'],
  ['Rekenpiramide', './rekenpiramide/index.html'],
  ['Rekendriehoek', './rekendriehoek/index.html'],
  ['Rekencirkel', './rekencirkels/rekencirkel.html'],
  ['Rekenrooster', './rekenrooster.html'],
  ['Rekenspellen', './reken-doolhof-generator.html'],
  ['Loopspel', './loopspel.html'],
  ['Rekenavonturen', './drakeneiland/index.html'],
  ['Verliefde harten', './harten.html'],
  ['MAB en schema', './keuze-hulpschema.html'],
  ['Bundel spelling', './spelling/index.html'],
  ['Bundel taalsystematiek', './taalsystematiek/index.html'],
  ['Leesbooster', './leesbooster/index.html'],
  ['Zisa Lezen', '../zisa-lezen-m3-compleet/?ontdek=1'],
  ['Leeskaartjes per AVI', './Leeskaartjes/leeskaartjes.html'],
  ['Leesspel – eigen woorden', './lees.html'],
  ['Handschrift', './schrijfgenerator.html'],
  ['Woordzoeker', './woordzoeker.html'],
  ['Kruiswoordpuzzel', './kruiswoordpuzzel.html'],
  ['Geheime boodschap', './geheimeboodschap.html'],
  ['Lettercode', './lettercode.html'],
  ['Lettertetris', './lettertetris.html'],
  ['Galgje', './galgje.html'],
  ['Sudoku', './sudoku.html'],
  ['Zoek de verschillen', './zoekverschillen.html'],
  ['Doolhof', './doolhof.html'],
  ['Slangendoolhof', './slangendoolhof.html'],
  ['Pijlenpuzzel', './pijlenpuzzel.html'],
  ['Hexagonaal raster', './hexagon.html'],
  ['Schaduw', './schaduw.html'],
  ['Punttekening', './punttekening.html'],
  ['Pixelart', './pixelart.html'],
  ['Bouwplaten', './bouwplaat.html'],
  ['Coderen', './coderen.html'],
  ['Blokkenbouwsels', './blokkenbouwsels/index.html'],
  ['Pentomino Studio', '../pentomino_studio_volledige_tool.html?ontdek=1&teacher=1'],
  ['Plattegrond', './plattegrond.html'],
  ['Zisa Muziekatelier', '../Zisa-Muziekatelier/tool/index.html?edition=ontdek'],
  ['Bundel kloklezen', './kloklezen/kloklezen.html'],
  ['Bordklok', '../bordklok/index.html?edition=ontdek'],
  ['Bundel kalenders', './kalender/kalender.html'],
  ['Timer', './timer.html'],
  ['Stiltemeter', './stiltemeter.html'],
  ['Opvolging huistaken', './opvolging_huistaken/opvolging_huistaken.html'],
  ['Takenbord', './Takenbord_v2/klasbord.html'],
  ['Planbord', './planbord/index.html'],
  ['Bingo', './bingo.html'],
  ['Vier op een rij', './vieropeenrij.html'],
  ['Rad', './rad.html'],
  ['QR-generator', './QR.html'],
  ['Zisa Spelen', './zisa-spelen.html'],
]);

const toolDescriptions = {
  "Zisa's tekenwereld": "Test Aquarium volledig: alle tekenbladen, foto’s en klas-QR. De andere werelden zijn Pro.",
  'Rekenvierkant': 'Vul het rooster aan met de juiste bewerkingen.',
  'Rekenweg': 'Maak een rekenpad met opdrachten op maat.',
  'Rekenpiramide': 'Oefen verbanden tussen getallen in een piramide.',
  'Rekenrooster': 'Combineer getallen en bewerkingen in een rooster.',
  'Rekendriehoek': 'Oefen splitsingen en getalfamilies.',
  'Rekencirkel': 'Reken vanuit het midden naar buiten.',
  'MAB en schema': 'Visualiseer getallen met MAB-materiaal en schema’s.',
  'Zisa Spelen': 'Ontdek speelse oefeningen voor leerlingen en het smartboard.',
  'Pentomino Studio': 'Probeer drie bouwkaarten en drie schermvullende puzzelfiguren.',
};

const DOWNLOAD_TOOL_IDS = new Map([
  ['Bingo', 'bingo'], ['Pentomino Studio', 'pentomino'],
  ['Dagelijkse Kost', 'dagelijkse-kost'],
  ['Zisa’s Rekenmix', 'rekenmix'],
  ['Bundel bewerkingen', 'rekenbundel'], ['Tempotoetsen', 'tempotoetsen'],
  ['Bundel getalinzicht', 'getalinzicht'], ['Werkblad cijferen', 'cijferen'],
  ['Geld oefenen', 'geldbundel'], ['Bundel meetkunde', 'meetkundebundel'],
  ['Bundel meten', 'metenbundel'],
  ['Reken en kleur', 'reken-en-kleur'], ['Rekenweg', 'rekenweg'],
  ['Rekenvierkant', 'rekenvierkant'], ['Rekenpiramide', 'rekenpiramide'],
  ['Rekendriehoek', 'rekendriehoek'], ['Rekencirkel', 'rekencirkel'],
  ['Rekenrooster', 'rekenrooster'], ['Rekenspellen', 'rekenspellen'],
  ['Verliefde harten', 'verliefde-harten'], ['Bundel spelling', 'spellingbundel'],
  ['Bundel taalsystematiek', 'taalsystematiek'],
  ['Leesbooster', 'leesbooster'], ['Leeskaartjes per AVI', 'leeskaartjes'],
  ['Handschrift', 'handschrift'], ['Woordzoeker', 'woordzoeker'],
  ['Kruiswoordpuzzel', 'kruiswoordpuzzel'], ['Geheime boodschap', 'geheime-boodschap'],
  ['Lettercode', 'lettercode'], ['Lettertetris', 'lettertetris'],
  ['Sudoku', 'sudoku'], ['Zoek de verschillen', 'zoek-verschillen'],
  ['Doolhof', 'doolhof'], ['Slangendoolhof', 'slangendoolhof'], ['Pijlenpuzzel', 'pijlenpuzzel'],
  ['Hexagonaal raster', 'hexagonaal-raster'], ['Schaduw', 'schaduw'],
  ['Punttekening', 'punttekening'], ['Pixelart', 'pixelart'],
  ['Bouwplaten', 'bouwplaten'], ['Coderen', 'coderen'],
  ['Blokkenbouwsels', 'blokkenbouwsels'], ['Plattegrond', 'plattegrond'],
  ['Bundel kloklezen', 'kloklezenbundel'], ['Bundel kalenders', 'kalenderbundel'],
]);

function updateDownloadBadges({ user = null, pro = false, trial = null } = {}) {
  document.querySelectorAll('a.img-link').forEach((link) => {
    const label = link.querySelector('.img-label')?.textContent.trim() || link.querySelector('img')?.alt || '';
    const toolId = DOWNLOAD_TOOL_IDS.get(label);
    let badge = link.querySelector('.ontdek-card-downloads');
    if (!toolId) { badge?.remove(); return; }
    if (!badge) {
      badge = document.createElement('span');
      badge.className = 'ontdek-card-downloads';
      link.appendChild(badge);
    }
    if (pro) {
      badge.textContent = 'PRO · onbeperkt downloaden';
      badge.dataset.status = 'pro';
      return;
    }
    if (!user || !trial) {
      badge.textContent = 'PDF · 3/3 na gratis login';
      badge.dataset.status = 'login';
      return;
    }
    if (trial.totalRemaining === 0) {
      badge.textContent = 'Gratis downloads opgebruikt';
      badge.dataset.status = 'op';
      return;
    }
    const limiet = Number(trial.toolLimit || 3);
    const gebruikt = Math.max(0, Number(trial.byTool?.[toolId] || 0));
    const over = Math.max(0, limiet - gebruikt);
    badge.textContent = `PDF · ${over}/${limiet} over`;
    badge.dataset.status = over > 0 ? 'goed' : 'op';
  });
}

const main = document.querySelector('.main');
const search = document.getElementById('proToolSearch');
const resultCount = document.getElementById('proSearchCount');
const welcome = document.getElementById('proStartWelcome');
const back = document.getElementById('categoryBack');
const noResults = document.getElementById('proNoResults');
const CATEGORY_KEY = 'zisa-ontdek-laatste-categorie';
const VALID_CATEGORIES = new Set(['wereld', 'reken', 'taal', 'puzzels', 'creatief', 'spel', 'tijd', 'klasmanagement']);
let lastCategory = ['#taal','#wereld'].includes(location.hash) ? location.hash.slice(1) : VALID_CATEGORIES.has(sessionStorage.getItem(CATEGORY_KEY)) ? sessionStorage.getItem(CATEGORY_KEY) : 'overview';

function setActive(target) {
  document.querySelectorAll('.nav-btn').forEach(button => button.classList.toggle('active', button.dataset.target === target));
}

function overview(remember = true) {
  main.classList.remove('category-open', 'search-open');
  document.querySelectorAll('.section-panel').forEach(panel => { panel.classList.remove('active'); panel.style.display = ''; });
  document.querySelectorAll('a.img-link').forEach(link => link.classList.remove('tool-hidden'));
  welcome.classList.remove('hidden');
  back.classList.remove('visible');
  noResults.classList.remove('visible');
  resultCount.textContent = '';
  setActive('overview');
  if (remember) {
    lastCategory = 'overview';
    sessionStorage.setItem(CATEGORY_KEY, 'overview');
  }
}

function category(target, remember = true) {
  const panel = document.getElementById(`panel-${target}`);
  if (!panel) return;
  main.classList.add('category-open');
  main.classList.remove('search-open');
  resultCount.textContent = '';
  noResults.classList.remove('visible');
  document.querySelectorAll('a.img-link.tool-hidden').forEach(link => link.classList.remove('tool-hidden'));
  document.querySelectorAll('.section-panel').forEach(item => { item.classList.remove('active'); item.style.display = ''; });
  panel.classList.add('active');
  welcome.classList.add('hidden');
  back.classList.add('visible');
  setActive(target);
  main.scrollTop = 0;
  if (remember) {
    lastCategory = target;
    sessionStorage.setItem(CATEGORY_KEY, target);
  }
}

const VERNIEUWDE_KNOPPEN = new Set(['sudoku','zoek_de_verschillen','doolhof','slangendoolhof','hexagon','schaduw','pixelart','coderen','punttekening','blokkenbouwsels','bouwplaat','plattegrond','bingo','vieropeenrij','rad','QR','werkblad_kloklezen','kalender','timer','planbord','takenbord','huistaken']);

document.querySelectorAll('a.img-link').forEach((link) => {
  const img = link.querySelector('.drukknop-afbeelding');
  if (img) {
    const filename = (img.getAttribute('src').split('/').pop() || '').replace(/\.webp$/i, '');
    if (VERNIEUWDE_KNOPPEN.has(filename)) img.src = `https://zisa-drukknopprenten.pages.dev/drukknop_afbeeldingen_v3/${filename}.png`;
  }
  if (img && !img.parentElement.classList.contains('tool-image-stage')) {
    const stage = document.createElement('span');
    stage.className = 'tool-image-stage';
    img.parentNode.insertBefore(stage, img);
    stage.appendChild(img);
  }
  const category = link.closest('.section-panel')?.id.replace('panel-', '');
  if (category) link.querySelector('.tool-image-stage')?.classList.add(`stage-${category}`);
  const label = link.querySelector('.img-label')?.textContent.trim() || img?.alt || 'Tool';
  const description = toolDescriptions[label];
  if (description && !link.querySelector('.tool-description')) {
    const element = document.createElement('span');
    element.className = 'tool-description';
    element.textContent = description;
    link.appendChild(element);
  }
  if (BESCHIKBAAR.has(label)) {
    link.href = BESCHIKBAAR.get(label);
    link.dataset.ontdekTel = telcodes.get(label);
    link.removeAttribute('onclick');
    link.classList.add('ontdek-beschikbaar');
    if(label==='Rekenavonturen'||label==='Stiltemeter') link.onclick=function(){window.open(this.href,'_blank','popup=yes,width=1440,height=900,resizable=yes,scrollbars=yes,noopener,noreferrer');return false;};
  } else {
    link.href = '#';
    link.removeAttribute('onclick');
    link.removeAttribute('target');
    link.classList.add('ontdek-nog-niet');
    link.addEventListener('click', (event) => {
      event.preventDefault();
      alert(`${label} wordt nog voorbereid voor de Ontdek-versie. In PRO is deze tool al volledig beschikbaar.`);
    });
  }
});

document.querySelectorAll('.nav-btn').forEach(button => button.addEventListener('click', () => {
  search.value = '';
  button.dataset.target === 'overview' ? overview() : category(button.dataset.target);
}));

back.addEventListener('click', () => { search.value = ''; overview(); });
search.addEventListener('input', () => {
  const query = search.value.trim().toLocaleLowerCase('nl');
  if (!query) {
    lastCategory === 'overview' ? overview(false) : category(lastCategory, false);
    return;
  }
  let visible = 0;
  main.classList.remove('category-open');
  main.classList.add('search-open');
  welcome.classList.add('hidden');
  back.classList.add('visible');
  setActive('');
  document.querySelectorAll('a.img-link').forEach(link => {
    const match = (window.zisaZoek?.(link,query) ?? (link.textContent.toLocaleLowerCase('nl').includes(query) || (link.querySelector('img')?.alt || '').toLocaleLowerCase('nl').includes(query)));
    link.classList.toggle('tool-hidden', !match);
    if (match) visible += 1;
  });
  document.querySelectorAll('.section-panel').forEach(panel => {
    const hasResult = panel.querySelector('a.img-link:not(.tool-hidden)');
    panel.classList.remove('active');
    panel.style.display = hasResult ? 'flex' : 'none';
  });
  noResults.classList.toggle('visible', visible === 0);
  resultCount.textContent = `${visible} ${visible === 1 ? 'tool' : 'tools'} gevonden`;
});

const sidebarActions = document.createElement('div');
sidebarActions.className = 'ontdek-sidebar-actions';
sidebarActions.innerHTML = '<a class="ontdek-pro-cta" href="https://demo.jufzisa.be/#zg-prijzen" target="_blank" rel="noopener">⭐ PRO bekijken en kopen</a><a class="ontdek-terug" href="../pro/index.html">Ik heb al PRO</a><a class="ontdek-terug" href="https://demo.jufzisa.be/#zg-probeer">← Alle info en prijzen</a>';
document.querySelector('.sidebar').appendChild(sidebarActions);

const status = document.getElementById('status');
status.className = 'status ontdek-status';
status.innerHTML = '<span><strong>Ontdek-versie</strong> · dezelfde werkwijze als PRO</span><span class="ontdek-status-actions"><button type="button" aria-haspopup="dialog" aria-controls="ontdek-contact" class="ontdek-feedback-top">💡 Foutje of idee melden</button><a class="ontdek-privacy-link" href="../juridisch.html" target="_blank" rel="noopener" style="font-weight:800;text-decoration:underline;color:#154e48;background:#fff;padding:6px 10px;border-radius:9px">Juridisch &amp; privacy</a><span class="ontdek-account-zone"><button type="button" data-auth="registreren">Gratis account maken</button><button type="button" data-auth="aanmelden">Aanmelden</button></span></span>';
status.querySelectorAll('[data-auth]').forEach(button => button.addEventListener('click', () => window.openOntdekAuth?.(button.dataset.auth)));
main.style.display = 'flex';
lastCategory === 'overview' ? overview(false) : category(lastCategory, false);

startOntdekAuth({
  onState: ({ user, pro, trial }) => {
    const zone = status.querySelector('.ontdek-account-zone');
    updateDownloadBadges({ user, pro, trial });
    if (!user) {
      zone.innerHTML = '<button type="button" data-auth="registreren">Gratis account maken</button><button type="button" data-auth="aanmelden">Aanmelden</button>';
      zone.querySelectorAll('[data-auth]').forEach(button => button.addEventListener('click', () => window.openOntdekAuth?.(button.dataset.auth)));
      return;
    }
    if (pro) {
      zone.innerHTML = `<span>${user.email || 'Aangemeld'} · <strong>PRO actief</strong></span><a href="../pro/app.html">Open PRO →</a>`;
      return;
    }
    const resterend = Number.isFinite(Number(trial?.totalRemaining)) ? Number(trial.totalRemaining) : 15;
    const totaal = Number.isFinite(Number(trial?.totalLimit)) ? Number(trial.totalLimit) : 15;
    zone.innerHTML = `<span>${user.email || 'Aangemeld'} · <strong>${resterend} van ${totaal} totale downloads over</strong></span><button type="button" id="ontdekLogout">Uitloggen</button>`;
    zone.querySelector('#ontdekLogout').addEventListener('click', () => window.ontdekSignOut?.());
  },
});

// Ook bij terugkeren via de browsercache kan de laatste download intussen gebruikt zijn.
window.addEventListener('pageshow', event => {
  if (event.persisted && document.querySelector('.ontdek-card-downloads[data-status="goed"]')) location.reload();
});
