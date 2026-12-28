// === WEER ===
// Weer-vak met actuele temperatuur via WeatherAPI.com via de PRO-Worker
// Locatie is instelbaar per vak via een ⚙ knop.

// Standaard locatie: Bornem (Belgium)
const WEER_STANDAARD_LOCATIE = {
  naam: 'Bornem',
  latitude: 51.10,
  longitude: 4.24,
};

// Cache per locatie zodat we niet bij elke render opnieuw fetchen
// Sleutel = "lat,lon", waarde = { temperatuur, weercode, opgehaald }
const _weerCachePerLocatie = new Map();
const CACHE_GELDIGHEID_MS = 10 * 60 * 1000; // 10 minuten

// === HTML VAN EEN WEER-VAK ===
function _maakWeerVakHTML() {
  return `
    <div class="vak-titel" contenteditable="true" data-placeholder="Titel...">${_escape('')}</div>
    <div class="weer-inhoud">
      <div class="weer-rij">
        <div class="weer-icoon-groot">⏳</div>
        <div class="weer-temperatuur">--°</div>
      </div>
      <div class="weer-omschrijving" aria-live="polite">aan het laden...</div>
      <button type="button" class="weer-herstel" hidden style="background:white;color:#18538c;border:1px solid currentColor;border-radius:12px;padding:3px 8px;cursor:pointer;font:600 14px sans-serif">Opnieuw proberen</button>
      <div class="weer-locatie-label"></div>
      <small style="font-size:clamp(10px,3.8cqw,16px);line-height:1.15;opacity:.85;flex:none">WeatherAPI.com</small>
    </div>
    <button class="weer-instellen" type="button" title="Locatie aanpassen">⚙</button>
  `;
}

// === INIT WEER-VAK ===
function _initWeer(vak) {
  // Initiële locatie: opgeslagen op vak, anders standaard
  if (!vak.dataset.weerLat) {
    vak.dataset.weerLat = WEER_STANDAARD_LOCATIE.latitude;
    vak.dataset.weerLon = WEER_STANDAARD_LOCATIE.longitude;
    vak.dataset.weerNaam = WEER_STANDAARD_LOCATIE.naam;
  }

  const herstel=vak.querySelector('.weer-herstel');
  herstel.addEventListener('click',e=>{ e.stopPropagation(); _haalWeerOp(vak,true); });
  // Klik op weer-inhoud → vernieuwen
  const weerInhoud = vak.querySelector('.weer-inhoud');
  if (weerInhoud) {
    weerInhoud.title = 'Klik om te vernieuwen';
    weerInhoud.style.cursor = 'pointer';
    weerInhoud.addEventListener('click', (e) => {
      e.stopPropagation();
      _haalWeerOp(vak, true);
    });
    weerInhoud.addEventListener('mousedown', (e) => e.stopPropagation());
  }

  // Klik op ⚙ → locatie aanpassen
  const instelKnop = vak.querySelector('.weer-instellen');
  if (instelKnop) {
    instelKnop.addEventListener('mousedown', (e) => e.stopPropagation());
    instelKnop.addEventListener('click', (e) => {
      e.stopPropagation();
      _vraagWeerLocatie(vak);
    });
  }

  _toonLocatieLabel(vak);
  // Eerst de opgeslagen gemeente laten herstellen.
  queueMicrotask(() => { if (vak.isConnected) _haalWeerOp(vak, false); });
}

// === LOCATIE-LABEL TONEN ===
function _toonLocatieLabel(vak) {
  const label = vak.querySelector('.weer-locatie-label');
  if (label) {
    label.textContent = vak.dataset.weerNaam || '';
  }
}

// === LOCATIE WIJZIGEN VIA PROMPT ===
async function _vraagWeerLocatie(vak) {
  const huidigeNaam = vak.dataset.weerNaam || '';
  const ingave = prompt(
    'Geef een stad of dorp in (België, Nederland of elders):',
    huidigeNaam.split(',')[0]
  );
  if (ingave === null) return; // geannuleerd
  const opgeschoond = ingave.trim();
  if (!opgeschoond) return;

  const actie={};
  _weerZoekactie.set(vak,actie);
  // Toon laad-status
  const icoon = vak.querySelector('.weer-icoon-groot');
  const temp = vak.querySelector('.weer-temperatuur');
  const omschr = vak.querySelector('.weer-omschrijving');
  if (icoon) icoon.textContent = '⏳';
  if (temp) temp.textContent = '--°';
  if (omschr) omschr.textContent = 'zoeken naar locatie...';

  try {
    const locatie = await _zoekLocatie(opgeschoond);
    if (_weerZoekactie.get(vak)!==actie) return;
    if (!locatie) {
      if (locatie===null) alert(`Geen locatie gevonden voor "${opgeschoond}".\nProbeer een ander dorp of stad.`);
      _haalWeerOp(vak, false); // herstel vorige weergave
      return;
    }
    vak.dataset.weerLat = locatie.latitude;
    vak.dataset.weerLon = locatie.longitude;
    vak.dataset.weerNaam = locatie.naam;
    _toonLocatieLabel(vak);
    _haalWeerOp(vak, true);
  } catch (err) {
    if (_weerZoekactie.get(vak)!==actie) return;
    alert('Opzoeken lukt nu niet. Je vorige gemeente blijft staan.');
    _haalWeerOp(vak, false);
  }
}

// PRO • WeatherAPI.com. Alleen het bovenliggende PRO-venster kent Firebase.
const _weerLopend = new Map();
const _weerZoekactie = new WeakMap();
async function _zoekLocatie(town) {
  const {towns}=await window.parent.proPlanbordWeer({town});
  if (!towns.length) return null;
  let r=towns[0];
  if (towns.length>1) {
    const opties=towns.map((t,i)=>(i+1)+'. '+[t.naam,t.regio,t.land].filter(Boolean).join(', '));
    const keuze=prompt('Welke plaats bedoel je? Typ het nummer.\n'+opties.join('\n'),'1');
    if (!keuze) return false;
    r=towns[Number(keuze)-1];
    if (!r) return false;
  }
  const naam=r.naam+(!r.land||['België','Belgium'].includes(r.land)?'':', '+r.land);
  return {...r,naam};
}

async function _haalWeerOp(vak, forceer=false) {
  const lat=Number(vak.dataset.weerLat),lon=Number(vak.dataset.weerLon);
  const key=lat+','+lon;
  const klopt=()=>Number(vak.dataset.weerLat)===lat && Number(vak.dataset.weerLon)===lon;
  const vorig=_weerCachePerLocatie.get(key);
  if (vorig && Date.now()-vorig.opgehaald < (forceer?30000:CACHE_GELDIGHEID_MS)) {
    _renderWeer(vak,vorig);
    return;
  }
  const toon=(icoon,tekst)=>{
    vak.querySelector('.weer-herstel').hidden=icoon==='⏳'; vak.querySelector('.weer-icoon-groot').textContent=icoon;
    vak.querySelector('.weer-omschrijving').textContent=tekst;
    vak.querySelector('.weer-temperatuur').textContent='--°';
  };
  toon('⏳','weer ophalen…');
  try {
    if (!_weerLopend.has(key)) {
      const job=window.parent.proPlanbordWeer({lat,lon}).then(data=>{
        const result={...data,opgehaald:Date.now()};
        _weerCachePerLocatie.set(key,result);
        return result;
      }).finally(()=>_weerLopend.delete(key));
      _weerLopend.set(key,job);
    }
    const result=await _weerLopend.get(key);
    if (klopt()) _renderWeer(vak,result);
  } catch {
    if (klopt()) toon('🌡️','');
  }
}

const _weerTypes=[
  [[1000],'☀️','helder'],[[1003],'⛅','half bewolkt'],[[1006,1009],'☁️','bewolkt'],
  [[1012,1030],'🌫️','nevel'],[[1015,1018,1045,1048],'🌫️','stof in de lucht'],
  [[1021,1024,1027],'🌬️','stof- of zandstorm'],[[1033,1036],'🌫️','rook'],[[1039,1042],'🌫️','smog'],
  [[1063],'🌦️','kans op regen'],[[1066],'🌨️','kans op sneeuw'],[[1069],'🌨️','kans op natte sneeuw'],
  [[1072],'🌧️','kans op ijzel'],[[1087],'⛈️','kans op onweer'],[[1114],'🌨️','stuifsneeuw'],
  [[1117],'🌨️','sneeuwstorm'],[[1135],'🌫️','mist'],[[1147],'🌫️','aanvriezende mist'],
  [[1150,1153],'🌦️','motregen'],[[1168,1171,1198,1201],'🌧️','ijzelregen'],
  [[1180,1183],'🌧️','lichte regen'],[[1186,1189],'🌧️','regen'],[[1192,1195],'🌧️','zware regen'],
  [[1204,1207,1249,1252],'🌨️','natte sneeuw'],[[1210,1213],'❄️','lichte sneeuw'],
  [[1216,1219],'❄️','sneeuw'],[[1222,1225],'❄️','zware sneeuw'],[[1237,1261,1264],'🌨️','ijskorrels'],
  [[1240,1243],'🌦️','regenbuien'],[[1246],'🌧️','stortregen'],[[1255,1258],'🌨️','sneeuwbuien'],
  [[1273,1276],'⛈️','onweer met regen'],[[1279,1282],'⛈️','onweer met sneeuw']
];
function _renderWeer(vak,data) {
  vak.querySelector('.weer-herstel').hidden=true; const [,icoon,tekst]=_weerTypes.find(([codes])=>codes.includes(data.weercode))||[[],'🌡️',''];
  vak.querySelector('.weer-icoon-groot').textContent=icoon;
  vak.querySelector('.weer-temperatuur').textContent=data.temperatuur+'°';
  vak.querySelector('.weer-omschrijving').textContent=tekst;
}
// Bij slepen vangt Planbord de klik op het buitenste vak op.
let _weerStart;
window.addEventListener('pointerdown', e=>{
  const inhoud=e.target.closest?.('.weer-inhoud');
  _weerStart=inhoud&&!e.target.closest('button')?{vak:inhoud.closest('.vak'),x:e.clientX,y:e.clientY}:null;
},true);
window.addEventListener('click', e=>{
  const start=_weerStart;
  _weerStart=null;
  if(start && e.target===start.vak && Math.hypot(e.clientX-start.x,e.clientY-start.y)<5)
    _haalWeerOp(start.vak,true);
},true);
