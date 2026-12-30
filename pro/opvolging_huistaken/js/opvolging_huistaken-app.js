import { getApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import { getAuth, onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {getFunctions, httpsCallable} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-functions.js";
const helpTexts = {
  algemeen: `
    <p>Welkom bij Huistaken opvolgen.</p>
    <p>We bouwen nu eerst de klaslijst correct op met startdatum en einddatum per leerling.</p>
  `,
  instellingen: `
    <p>Hier vul je schoolnaam, klasnaam, titel en schoollogo in.</p>
    <p>Het schoollogo komt onderaan in de PDF, gecentreerd in de voettekst.</p>
  `,
  klaslijst: `
    <p>Nieuwe leerlingen krijgen een startdatum.</p>
    <p>Leerlingen die weggaan, schrijf je uit met een einddatum.</p>
    <p>Zo blijven vroegere registraties en PDF’s correct.</p>
  `,
  rapportperiodes: `
    <p>Hier maak je je rapportperiodes aan met naam, startdatum en einddatum.</p>
  `,
  registratie: `
    <p>Hier werken we met registratiedata.</p>
    <p>In een volgende stap zorgen we dat per datum alleen actieve leerlingen zichtbaar zijn.</p>
  `
};

const STATUSSEN = [
  "op tijd",
  "te laat",
  "niet in orde",
  "onvolledig",
  "afwezig"
];

const STATUS_COLORS = {
  "op tijd": [88, 186, 120],
  "te laat": [245, 166, 35],
  "niet in orde": [220, 82, 82],
  "onvolledig": [230, 195, 55],
  "afwezig": [91, 155, 213]
};

const eraseUi = !!document.getElementById("wisVenster") && !!document.getElementById("wisKlas");
const state = {
  currentSchoolYear: bepaalSchooljaarTekst(),
  schoolYears: [bepaalSchooljaarTekst()],
  schoolYearData: {},
    firebaseReady: false,
  firebaseHydrating: false,
  currentUserUid: "",
  saveTimer: null,

  currentView: "dashboard",
  previousView: "dashboard",

  schoolName: "",
  className: "",
  pdfTitle: "Opvolging huistaken",
  schoolLogoDataUrl: "",
  extraOpvolgingDrempel: 4,

 reportPeriods: [],
  activePeriodId: null,

leerlingen: [],

  columns: [],

  entries: {},
  editingPeriodId: null,
  editingLeerlingId: null,
  uitschrijfLeerlingId: null
};

state.activePeriodId = state.reportPeriods[0]?.id || null;
state.schoolYearData[state.currentSchoolYear] = createEmptySchoolYearData();
loadSchoolYearData(state.currentSchoolYear);

// ----------------------
// Helpers
// ----------------------

function createId() {
  return "id-" + Math.random().toString(36).slice(2, 10);
}

function slugStatus(status) {
  return status.toLowerCase().replace(/\s+/g, "-").replace(/[^\w-]/g, "");
}

function formatDate(dateValue) {
  if (!dateValue) return "";
  const [y, m, d] = dateValue.split("-");
  return `${d}/${m}/${y}`;
}

function getActivePeriod() {
  return (
    state.reportPeriods.find((periode) => periode.id === state.activePeriodId) ||
    state.reportPeriods[0] ||
    null
  );
}

function getColumnsForActivePeriod() {
  const periode = getActivePeriod();
  if (!periode) return [];
  if (!Array.isArray(periode.columns)) periode.columns = [];
  return periode.columns;
}

function setColumnsForActivePeriod(columns) {
  const periode = getActivePeriod();
  if (!periode) return;
  periode.columns = columns;
}

function getVandaagIso() {
  const vandaag = new Date();
  const jaar = vandaag.getFullYear();
  const maand = String(vandaag.getMonth() + 1).padStart(2, "0");
  const dag = String(vandaag.getDate()).padStart(2, "0");
  return `${jaar}-${maand}-${dag}`;
}

function bepaalSchooljaarTekst() {
  const vandaag = new Date();
  const jaar = vandaag.getMonth() >= 8 ? vandaag.getFullYear() : vandaag.getFullYear() - 1;
  return `${jaar}-${jaar + 1}`;
}

function countActieveLeerlingenOpDatum(datum) {
  return state.leerlingen.filter((leerling) => leerlingIsActiefOpDatum(leerling, datum)).length;
}

function createEmptySchoolYearData() {
  return {
    schoolName: "",
    className: "",
    pdfTitle: "Opvolging huistaken",
    schoolLogoDataUrl: "",
    extraOpvolgingDrempel: 4,
    reportPeriods: [],
    activePeriodId: null,
    leerlingen: [],
    columns: [],
    entries: {}
  };
}

function cloneSchoolYearData(data) {
  return {
    schoolName: data.schoolName || "",
    className: data.className || "",
    pdfTitle: data.pdfTitle || "Opvolging huistaken",
    schoolLogoDataUrl: data.schoolLogoDataUrl || "",
    extraOpvolgingDrempel: data.extraOpvolgingDrempel || 4,
    reportPeriods: JSON.parse(JSON.stringify(data.reportPeriods || [])),
    activePeriodId: data.activePeriodId || null,
    leerlingen: JSON.parse(JSON.stringify(data.leerlingen || [])),
    columns: [...(data.columns || [])],
    entries: JSON.parse(JSON.stringify(data.entries || {}))
  };
}

const auth = getAuth();
const request = httpsCallable(getFunctions(getApp(), "europe-west1"), "proHuistaken");
const panel = document.getElementById("hwPanel");
const message = document.getElementById("hwMessage");
const retry = document.getElementById("hwRetry");
const reload = document.getElementById("hwReload");
const work = document.getElementById("hwWork");
const draft = document.getElementById("hwDraft");
let versions, saving = false, deadline = 0, closed = false;
const pending = new Map();

const baseline = {};
function describeChanges() {
  const lines = [];
  for (const [year, value] of pending) {
    const old = baseline[year] || {};
    lines.push("Schooljaar " + year);
    for (const [key,label] of Object.entries({schoolName:"School",className:"Klas",pdfTitle:"Titel",extraOpvolgingDrempel:"Drempel"})) {
      if (value[key] !== old[key]) lines.push(label+" — "+value[key]);
    }
    if (value.schoolLogoDataUrl !== old.schoolLogoDataUrl) lines.push("Schoollogo opnieuw kiezen");
    for (const pupil of value.leerlingen) {
      const was = old.leerlingen?.find(p => p.id === pupil.id);
      if (JSON.stringify(was) !== JSON.stringify(pupil)) lines.push([pupil.name,pupil.startDate,pupil.endDate].filter(Boolean).join(" · "));
    }
    if (JSON.stringify(value.reportPeriods) !== JSON.stringify(old.reportPeriods)) {
      lines.push("Rapportperiodes na je wijziging");
      for (const p of value.reportPeriods) lines.push([p.name,p.start,p.end,...(p.columns||[])].filter(Boolean).join(" · "));
    }
    for (const [key,cell] of Object.entries(value.entries)) {
      if (JSON.stringify(old.entries?.[key]) === JSON.stringify(cell)) continue;
      const [period,id,date] = key.split("__");
      const pupil = value.leerlingen.find(p=>p.id===id);
      lines.push([pupil?.name || id, value.reportPeriods.find(p=>p.id===period)?.name, date, cell.status, cell.comment].filter(Boolean).join(" · "));
    }
  }
  return lines.join("\n");
}

function notice(text, warning = false) {
  message.textContent = text;
  panel.classList.toggle("warning", warning);
  retry.hidden = reload.hidden = true;
}

function lock(text) {
  cancelChoice();
  closed = true;
  clearTimeout(state.saveTimer);
  state.firebaseReady = false;
  work.hidden = work.inert = true;
  draft.hidden = true;
  draft.value = "";
  notice(text, true);
  reload.hidden = false;
}

function active() {
  return !closed && auth.currentUser?.uid === state.currentUserUid && Date.now() < deadline;
}

async function call(action, input = {}) {
  if (!active()) throw new Error();
  const result = await request({uid: state.currentUserUid, deviceId: window.ZisaDevice.getOrCreateDeviceId(), action, ...input});
  if (!active()) throw new Error();
  return result.data;
}

function markChanged() {
  if (!state.firebaseReady || state.firebaseHydrating || !active()) return;
  saveCurrentSchoolYearData();
  pending.set(state.currentSchoolYear, structuredClone(state.schoolYearData[state.currentSchoolYear]));
  notice("Wijzigingen worden opgeslagen…");
  clearTimeout(state.saveTimer);
  state.saveTimer = setTimeout(flush, 500);
}

async function flush() {
  if (!pending.size || saving || !state.firebaseReady || !active()) return;
  saving = true;
  for (const year of state.schoolYears) {
    if (!versions[year] && !pending.has(year)) pending.set(year, structuredClone(state.schoolYearData[year]));
  }
  const changes = Object.fromEntries(pending);
  notice("Bezig met opslaan…");
  try {
    const saved = await call("save", {versions, changes, years: [...state.schoolYears], current: state.currentSchoolYear});
    versions = saved.versions;
    for (const [year, value] of Object.entries(changes)) {
      baseline[year] = value;
      if (pending.get(year) === value) pending.delete(year);
    }
    saving = false;
    if (pending.size) return flush();
    notice("Opgeslagen");
  } catch (error) {
    saving = false;
    if (!active() || ["functions/permission-denied", "functions/unauthenticated"].includes(error.code)) {
      lock("Je toegang is verlopen. De laatste wijzigingen zijn mogelijk niet opgeslagen.");
      return;
    }
    if (["functions/aborted", "functions/failed-precondition"].includes(error.code)) {
      state.firebaseReady = false;
      work.inert = true;
      notice("Er is een andere versie of de gegevens zijn onvolledig. Opslaan is gestopt. Kopieer je eigen wijzigingen hieronder vóór je de nieuwste versie opent. Bewaar de kopie veilig.", true);
      draft.value = describeChanges();
      draft.hidden = reload.hidden = false;
      panel.scrollIntoView();
    } else {
      notice("Opslaan niet bevestigd. Laat dit scherm open en probeer opnieuw.", true);
      retry.hidden = false;
    }
  }
}

retry.onclick = flush;
reload.onclick = () => location.reload();
window.addEventListener("beforeunload", e => {
  if ((pending.size || erasing) && !closed) { e.preventDefault(); e.returnValue = ""; }
});
document.addEventListener("visibilitychange", () => {
  if (!state.currentUserUid || closed) return;
  if (!active()) lock("Controleer je PRO-toegang opnieuw.");
  else if (document.hidden && retry.hidden) flush();
});
window.addEventListener("pageshow", e => {
  if (e.persisted) lock("Open je huistaken opnieuw om je toegang te controleren.");
});

async function start({user, expiresAt}) {
  if (closed || state.currentUserUid) return;
  state.currentUserUid = user.uid;
  deadline = expiresAt === null ? Infinity : Date.parse(expiresAt);
  onAuthStateChanged(auth, next => {
    if (next?.uid !== user.uid) lock("Je account is gewijzigd. Open Huistaken opnieuw.");
  });
  const timer = setInterval(() => {
    if (!active()) { clearInterval(timer); if (!closed) lock("Je PRO-sessie is verlopen."); }
  }, 1000);
  try {
    state.firebaseHydrating = true;
    notice("Je huistaken worden geladen…");
    const result = await call("load");
    versions = result.versions;
    if (result.missing?.length) {
      document.querySelector(".schooljaar-info").textContent = "Het andere schooljaar is niet beschikbaar. Neem hiervoor contact op met Juf Zisa. Je huidige jaar kan je blijven gebruiken.";
      document.getElementById("nieuwSchooljaarBtn").disabled = true;
    }
    if (result.years.length) {
      state.schoolYears = result.years;
      state.currentSchoolYear = result.current;
      state.schoolYearData = {};
      for (const year of result.years) {
        const data = result.data[year];
        if (!data || !Array.isArray(data.leerlingen) || !Array.isArray(data.reportPeriods) || !data.entries) throw new Error();
        state.schoolYearData[year] = {...createEmptySchoolYearData(), ...data};
      }
    }
    Object.assign(baseline, structuredClone(state.schoolYearData));
    loadSchoolYearData(state.currentSchoolYear);
    setupPage();
    state.firebaseHydrating = false;
    state.firebaseReady = true;
    renderDashboard();
    work.hidden = work.inert = false;
    notice("Huistaken geladen");
  } catch {
    lock("Je toegang of klasgegevens konden niet volledig geladen worden. Opslaan is geblokkeerd om je gegevens te beschermen.");
  }
}
window.hwReady.then(start);



function saveCurrentSchoolYearData() {
  state.schoolYearData[state.currentSchoolYear] = {
    schoolName: state.schoolName,
    className: state.className,
    pdfTitle: state.pdfTitle,
    schoolLogoDataUrl: state.schoolLogoDataUrl,
    extraOpvolgingDrempel: state.extraOpvolgingDrempel,
    reportPeriods: JSON.parse(JSON.stringify(state.reportPeriods)),
    activePeriodId: state.activePeriodId,
    leerlingen: JSON.parse(JSON.stringify(state.leerlingen)),
    columns: [...state.columns],
    entries: JSON.parse(JSON.stringify(state.entries))
  };
}

function loadSchoolYearData(schoolYear) {
  const data = state.schoolYearData[schoolYear] || createEmptySchoolYearData();

  state.currentSchoolYear = schoolYear;
  state.schoolName = data.schoolName;
  state.className = data.className;
  state.pdfTitle = data.pdfTitle;
  state.schoolLogoDataUrl = data.schoolLogoDataUrl;
  state.extraOpvolgingDrempel = data.extraOpvolgingDrempel;
  state.reportPeriods = JSON.parse(JSON.stringify(data.reportPeriods));
  state.activePeriodId = data.activePeriodId || state.reportPeriods[0]?.id || null;
  state.leerlingen = JSON.parse(JSON.stringify(data.leerlingen));
  state.columns = [...(data.columns || [])];
  state.entries = JSON.parse(JSON.stringify(data.entries));

  renderSchooljaar();
  setupInstellingen();
  renderKlaslijst();
  renderRapportperiodes();
  renderRegistratie();
  renderDashboard();
}

function renderSchooljaar() {
  const select = document.getElementById("schooljaarSelect");
  const dashboardSchooljaar = document.getElementById("dashboardSchooljaar");

  if (select) {
    select.innerHTML = state.schoolYears
      .map((jaar) => `<option value="${jaar}" ${jaar === state.currentSchoolYear ? "selected" : ""}>${jaar.replace("-", "–")}</option>`)
      .join("");
  }

  if (dashboardSchooljaar) {
    dashboardSchooljaar.textContent = state.currentSchoolYear.replace("-", "–");
  }
}

function getVolgendSchooljaar(huidig) {
  const [startJaar] = huidig.split("-").map(Number);
  return `${startJaar + 1}-${startJaar + 2}`;
}

function bewaarmelding(jaren, vervalt, nu = Date.now()) {
  const parts = new Intl.DateTimeFormat("nl-BE",{timeZone:"Europe/Brussels",year:"numeric",month:"numeric"}).formatToParts(nu);
  const start = Number(parts.find(p=>p.type==="year").value) - Number(Number(parts.find(p=>p.type==="month").value)<9);
  const oudeJaren = Object.keys(jaren).filter(id=>{
    const jaar = jaren[id];
    return /^\d{4}-\d{4}$/.test(id) && Number(id.slice(5))===Number(id.slice(0,4))+1 &&
      Number(id.slice(0,4))<start && (jaar?.leerlingen?.length || Object.keys(jaar?.entries || {}).length);
  }).sort();
  const berichten = [];
  if (oudeJaren.length) {
    berichten.push(["Heb je de gegevens van "+oudeJaren.join(" en ")+" nog nodig?",
      "Controleer dit volgens de afspraken van je school. Zijn de gegevens niet meer nodig? Kies het juiste schooljaar en ga naar Klaslijst. Daar kun je één leerling of alle leerlinggegevens van dat jaar wissen."]);
  }
  if (Number.isFinite(vervalt) && vervalt > nu && vervalt - nu <= 30*86400000) {
    const datum = new Intl.DateTimeFormat("nl-BE",{timeZone:"Europe/Brussels",dateStyle:"long"}).format(vervalt);
    berichten.push(["Je PRO-abonnement loopt af op "+datum+".",
      "Je verlengt zelf door te betalen. Gebruik hetzelfde account. Na de einddatum kun je Huistaken pas weer openen als je verlenging verwerkt is. Je leerlinggegevens blijven de eerste 60 dagen na afloop bewaard. Verleng je niet, dan wist PRO ze binnen de 30 dagen daarna. Dit geldt voor abonnementen die vanaf 1 januari 2027 aflopen. Bij een openstaand teruggaveverzoek of een uitzondering wacht PRO met wissen."]);
  }
  return berichten;
}

function toonBewaarmelding(container, berichten) {
  if(!container) return;
  container.replaceChildren();
  container.hidden = !berichten.length;
  for(const [titel,tekst] of berichten){
    const blok = document.createElement("div");
    const kop = document.createElement("strong");
    kop.textContent = titel;
    const uitleg = document.createElement("p");
    uitleg.textContent = tekst;
    blok.append(kop,uitleg);
    container.append(blok);
  }
}

function renderDashboard() {
  if (state.firebaseReady) toonBewaarmelding(document.getElementById("hwBewaren"), bewaarmelding(state.schoolYearData, deadline));
  const schooljaarEl = document.getElementById("dashboardSchooljaar");
  const actieveEl = document.getElementById("dashboardActieveLeerlingen");
  const totaalEl = document.getElementById("dashboardTotaalLeerlingen");
  const periodesEl = document.getElementById("dashboardRapportperiodes");
  const dagenEl = document.getElementById("dashboardRegistratiedagen");

  const vandaag = getVandaagIso();

  if (schooljaarEl) schooljaarEl.textContent = state.currentSchoolYear.replace("-", "–");
  if (actieveEl) actieveEl.textContent = String(countActieveLeerlingenOpDatum(vandaag));
  if (totaalEl) totaalEl.textContent = String(state.leerlingen.length);
  if (periodesEl) periodesEl.textContent = String(state.reportPeriods.length);
  if (dagenEl) dagenEl.textContent = String(getColumnsForActivePeriod().length);
}

function getCellKey(studentId, columnValue) {
  return `${state.activePeriodId}__${studentId}__${columnValue}`;
}

function getCellData(studentId, columnValue) {
  const key = getCellKey(studentId, columnValue);
  return state.entries[key] || { status: "op tijd", comment: "" };
}

function leerlingHeeftExtraOpvolging(leerlingId) {
  const periode = getActivePeriod();
  if (!periode) return false;

  const columns = getColumnsForActivePeriod();
  let count = 0;

  columns.forEach((datum) => {
    const cell = getCellData(leerlingId, datum);
    if (!cell) return;

    if (
      cell.status === "te laat" ||
      cell.status === "niet in orde" ||
      cell.status === "onvolledig"
    ) {
      count++;
    }
  });

  return count >= (state.extraOpvolgingDrempel || 4);
}

function setCellData(studentId, columnValue, data) {
  const key = getCellKey(studentId, columnValue);
  state.entries[key] = data;
}

function sorteerLeerlingen() {
  state.leerlingen.sort((a, b) => a.name.localeCompare(b.name, "nl"));
}

function escapeHtml(text) {
  return String(text)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function ensureJsPdf() {
  if (!window.jspdf?.jsPDF) {
    alert("jsPDF is niet geladen.");
    return false;
  }
  return true;
}

function statusDisplayOrder() {
  return ["op tijd", "te laat", "niet in orde", "onvolledig", "afwezig"];
}

function leerlingWasActiefInPeriode(leerling, columns) {
  if (!columns || !columns.length) return true;

  return columns.some((kolom) => {
    return leerlingIsActiefOpDatum(leerling, kolom);
  });
}

// ----------------------
// Navigatie
// ----------------------

function renderHeader() {
  const pageTitle = document.getElementById("pageTitle");
  const pageSubtitle = document.getElementById("pageSubtitle");

  const titles = {
    dashboard: "Dashboard",
    instellingen: "Instellingen",
    klaslijst: "Klaslijst",
    rapportperiodes: "Rapportperiodes",
    registratie: "Registratie"
  };

  const subtitles = {
  dashboard: "Start hier en werk stap voor stap.",
  instellingen: "Vul hier de gegevens van je school en klas in. Deze instellingen worden gebruikt in je opvolging en in de PDF’s.",
  klaslijst: "Beheer hier je leerlingen met startdatum en einddatum.",
  rapportperiodes: "Stel hier zelf je rapportperiodes in.",
  registratie: "Registreer hier per leerling de huistaken. Je kan alleen datums kiezen binnen de gekozen rapportperiode. Zie je geen leerlingen? Controleer dan of je in de juiste rapportperiode werkt en of de start- of einddatum van je leerlingen klopt."
};

 if (pageTitle) pageTitle.textContent = titles[state.currentView] || "Dashboard";
if (pageSubtitle) pageSubtitle.textContent = subtitles[state.currentView] || "";

}

function switchView(targetView) {
  if (targetView !== state.currentView) {
    state.previousView = state.currentView;
    state.currentView = targetView;
  }

  document.querySelectorAll(".menu-btn").forEach((button) => {
    button.classList.toggle("is-active", button.dataset.view === targetView);
  });

  document.querySelectorAll(".view").forEach((view) => {
    view.classList.toggle("is-active", view.id === `view-${targetView}`);
  });

  renderHeader();

  if (targetView === "dashboard") renderDashboard();
  if (targetView === "klaslijst") renderKlaslijst();
  if (targetView === "rapportperiodes") renderRapportperiodes();
  if (targetView === "registratie") renderRegistratie();
}

function setupMenu() {
  document.querySelectorAll(".menu-btn").forEach((button) => {
    button.addEventListener("click", () => {
      switchView(button.dataset.view);
    });
  });

    document.getElementById("dashboardStartInstellingenBtn")?.addEventListener("click", () => {
    switchView("instellingen");
  });
}

function setupSchooljaar() {
  const schooljaarSelect = document.getElementById("schooljaarSelect");
  const nieuwSchooljaarBtn = document.getElementById("nieuwSchooljaarBtn");
  const modal = document.getElementById("schooljaarModal");
  const nieuwSchooljaarInput = document.getElementById("nieuwSchooljaarInput");
  const bevestigBtn = document.getElementById("bevestigNieuwSchooljaarBtn");
  const kopieerKlaslijstSelect = document.getElementById("kopieerKlaslijstSelect");
  const kopieerPeriodesSelect = document.getElementById("kopieerPeriodesSelect");

  if (schooljaarSelect && !schooljaarSelect.dataset.bound) {
  schooljaarSelect.addEventListener("change", () => {
    saveCurrentSchoolYearData();
    loadSchoolYearData(schooljaarSelect.value);
    markChanged();
  });
  schooljaarSelect.dataset.bound = "1";
}

  if (nieuwSchooljaarBtn && !nieuwSchooljaarBtn.dataset.bound) {
  nieuwSchooljaarBtn.addEventListener("click", () => {
    const voorstel = getVolgendSchooljaar(state.currentSchoolYear);
    if (nieuwSchooljaarInput) nieuwSchooljaarInput.value = voorstel;
    if (kopieerKlaslijstSelect) kopieerKlaslijstSelect.value = "nee";
    if (kopieerPeriodesSelect) kopieerPeriodesSelect.value = "ja";
    if (modal) modal.hidden = false;
  });
  nieuwSchooljaarBtn.dataset.bound = "1";
}

 document.querySelectorAll("[data-close-schooljaar-modal]").forEach((button) => {
  if (button.dataset.bound) return;
  button.addEventListener("click", () => {
    if (modal) modal.hidden = true;
  });
  button.dataset.bound = "1";
});

  if (bevestigBtn && !bevestigBtn.dataset.bound) {
  bevestigBtn.addEventListener("click", async () => {
    const nieuwJaar = (nieuwSchooljaarInput?.value || "").trim();

    if (!/^\d{4}-\d{4}$/.test(nieuwJaar)) {
      alert("Geef een schooljaar in in deze vorm: 2026-2027");
      return;
    }

    if (state.schoolYears.includes(nieuwJaar)) {
      alert("Dit schooljaar bestaat al.");
      return;
    }

    saveCurrentSchoolYearData();

    const huidigeData = state.schoolYearData[state.currentSchoolYear] || createEmptySchoolYearData();
    const nieuweData = createEmptySchoolYearData();

    nieuweData.entries = {};
nieuweData.columns = [];
nieuweData.activePeriodId = null;
    nieuweData.schoolName = huidigeData.schoolName;
    nieuweData.className = huidigeData.className;
    nieuweData.pdfTitle = huidigeData.pdfTitle;
    nieuweData.schoolLogoDataUrl = huidigeData.schoolLogoDataUrl;
    nieuweData.extraOpvolgingDrempel = huidigeData.extraOpvolgingDrempel;

    if (kopieerKlaslijstSelect?.value === "ja") {
      nieuweData.leerlingen = JSON.parse(JSON.stringify(huidigeData.leerlingen || []));
      nieuweData.leerlingen.forEach((leerling) => {
        leerling.id = createId();
        leerling.endDate = "";
      });
    }

    if (kopieerPeriodesSelect?.value === "ja") {
  nieuweData.reportPeriods = (huidigeData.reportPeriods || []).map((periode) => ({
    id: createId(),
    name: periode.name || "",
    start: periode.start || "",
    end: periode.end || "",
    columns: []
  }));
  nieuweData.activePeriodId = nieuweData.reportPeriods[0]?.id || null;
}

    if (state.schoolYears.length >= 2) { alert("Er zijn al twee schooljaren. Beide blijven behouden. Neem contact op met Juf Zisa voor een nieuw schooljaar."); return; }
    state.schoolYears.push(nieuwJaar);
    state.schoolYears.sort();



    state.schoolYearData[nieuwJaar] = nieuweData;
    loadSchoolYearData(nieuwJaar);
    markChanged();

    if (modal) modal.hidden = true;
  });
  bevestigBtn.dataset.bound = "1";
}

  renderSchooljaar();
}

// ----------------------
// Help modal
// ----------------------

function setupHelpModal() {
  const modal = document.getElementById("helpModal");
  const title = document.getElementById("helpTitle");
  const body = document.getElementById("helpBody");

  document.querySelectorAll("[data-help]").forEach((button) => {
    button.addEventListener("click", () => {
      const key = button.dataset.help;
      if (title) title.textContent = "Uitleg";
      if (body) body.innerHTML = helpTexts[key] || "<p>Er is nog geen uitleg voorzien voor dit onderdeel.</p>";
      if (modal) modal.hidden = false;
    });
  });

  document.querySelectorAll("[data-close-help]").forEach((button) => {
    button.addEventListener("click", () => {
      if (modal) modal.hidden = true;
    });
  });

  document.getElementById("openPrivacyBtn")?.addEventListener("click", () => {
  document.getElementById("privacyModal").hidden = false;
});

document.querySelectorAll("[data-close-privacy]").forEach((button) => {
  button.addEventListener("click", () => {
    document.getElementById("privacyModal").hidden = true;
  });
});
}

// ----------------------
// Instellingen
// ----------------------

function renderLogoPreview() {
  const img = document.getElementById("logoPreview");
  const placeholder = document.getElementById("logoPreviewPlaceholder");

  if (!img || !placeholder) return;

  if (state.schoolLogoDataUrl) {
    img.src = state.schoolLogoDataUrl;
    img.classList.add("has-logo");
    placeholder.style.display = "none";
  } else {
    img.removeAttribute("src");
    img.classList.remove("has-logo");
    placeholder.style.display = "block";
  }
}

function setupUitlegPanelen() {
  document.querySelectorAll("[data-toggle-uitleg]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.toggleUitleg;
      const panel = document.getElementById(id);
      const openBtn = document.querySelector(`[data-open-uitleg="${id}"]`);

      if (panel) panel.classList.add("hidden");
      if (openBtn) openBtn.classList.remove("hidden");
    });
  });

  document.querySelectorAll("[data-open-uitleg]").forEach((button) => {
    button.addEventListener("click", () => {
      const id = button.dataset.openUitleg;
      const panel = document.getElementById(id);

      if (panel) panel.classList.remove("hidden");
      button.classList.add("hidden");
    });
  });
}

function setupInstellingen() {
  const schoolNameInput = document.getElementById("schoolNameInput");
  const classNameInput = document.getElementById("classNameInput");
  const pdfTitleInput = document.getElementById("pdfTitleInput");
  const registratieTitelInput = document.getElementById("registratieTitelInput");
  const schoolLogoInput = document.getElementById("schoolLogoInput");
  const extraOpvolgingDrempelInput = document.getElementById("extraOpvolgingDrempelInput");

  if (schoolNameInput) {
    schoolNameInput.value = state.schoolName;
    if (!schoolNameInput.dataset.bound) {
      schoolNameInput.addEventListener("input", () => {
        state.schoolName = schoolNameInput.value.trim();
        markChanged();
      });
      schoolNameInput.dataset.bound = "1";
    }
  }

  if (classNameInput) {
    classNameInput.value = state.className;
    if (!classNameInput.dataset.bound) {
      classNameInput.addEventListener("input", () => {
        state.className = classNameInput.value.trim();
        if (state.currentView === "registratie") renderRegistratie();
        markChanged();
      });
      classNameInput.dataset.bound = "1";
    }
  }

  if (pdfTitleInput) {
    pdfTitleInput.value = state.pdfTitle;
    if (!pdfTitleInput.dataset.bound) {
      pdfTitleInput.addEventListener("input", () => {
        state.pdfTitle = pdfTitleInput.value.trim() || "Opvolging huistaken";
        if (registratieTitelInput) registratieTitelInput.value = state.pdfTitle;
        markChanged();
      });
      pdfTitleInput.dataset.bound = "1";
    }
  }

  if (registratieTitelInput) {
    registratieTitelInput.value = state.pdfTitle;
    if (!registratieTitelInput.dataset.bound) {
      registratieTitelInput.addEventListener("input", () => {
        state.pdfTitle = registratieTitelInput.value.trim() || "Opvolging huistaken";
        if (pdfTitleInput) pdfTitleInput.value = state.pdfTitle;
        markChanged();
      });
      registratieTitelInput.dataset.bound = "1";
    }
  }

  if (extraOpvolgingDrempelInput) {
    extraOpvolgingDrempelInput.value = state.extraOpvolgingDrempel;
    if (!extraOpvolgingDrempelInput.dataset.bound) {
      extraOpvolgingDrempelInput.addEventListener("input", () => {
        const waarde = parseInt(extraOpvolgingDrempelInput.value, 10);
        state.extraOpvolgingDrempel = !isNaN(waarde) && waarde > 0 ? waarde : 4;
        markChanged();
      });
      extraOpvolgingDrempelInput.dataset.bound = "1";
    }
  }

  if (schoolLogoInput && !schoolLogoInput.dataset.bound) {
    schoolLogoInput.addEventListener("change", () => {
      const file = schoolLogoInput.files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = () => {
        state.schoolLogoDataUrl = reader.result;
        renderLogoPreview();
        markChanged();
      };
      reader.readAsDataURL(file);
    });
    schoolLogoInput.dataset.bound = "1";
  }

  renderLogoPreview();
}

// ----------------------
// Klaslijst
// ----------------------

function leerlingStatusTekst(leerling) {
  if (leerling.endDate) {
    return `Actief vanaf ${formatDate(leerling.startDate)} · Uitgeschreven vanaf ${formatDate(leerling.endDate)}`;
  }
  return `Actief vanaf ${formatDate(leerling.startDate)}`;
}

function renderKlaslijst() {
  if (eraseUi) document.getElementById("wisKlas").hidden = !state.leerlingen.length && !Object.keys(state.entries).length;
  const lijst = document.getElementById("klaslijst");
  if (!lijst) return;

  sorteerLeerlingen();

  if (state.leerlingen.length === 0) {
    lijst.innerHTML = `<li class="leerling-empty">Nog geen leerlingen toegevoegd.</li>`;
    return;
  }

  lijst.innerHTML = state.leerlingen
    .map((leerling) => {
      const naam = (leerling.name || "").trim();
      const zichtbareNaam = naam !== "" ? naam : "(geen naam ingevuld)";

      return `
        <li class="leerling-item">
          <div>
            <div class="leerling-naam">${escapeHtml(zichtbareNaam)}</div>
            <div class="pdf-note">${escapeHtml(leerlingStatusTekst(leerling))}</div>
          </div>
          <div class="leerling-acties">
            <button type="button" class="actie-btn actie-bewerk" data-student-id="${leerling.id}" title="Aanpassen">✏️</button>
            <button type="button" class="actie-btn actie-bewerk" data-uitschrijf-id="${leerling.id}" title="Uitschrijven">↩</button>
            <button type="button" class="wisKnop" data-wis-id="${escapeHtml(leerling.id)}">Wissen…</button>
          </div>
        </li>
      `;
    })
    .join("");

  lijst.querySelectorAll("[data-wis-id]").forEach(b => {
    if (!eraseUi) b.remove();
    else b.onclick = () => openErase("erasePupil", b.dataset.wisId);
  });
  lijst.querySelectorAll("[data-student-id]").forEach((button) => {
    button.addEventListener("click", () => {
      openLeerlingModal(button.dataset.studentId);
    });
  });

  lijst.querySelectorAll("[data-uitschrijf-id]").forEach((button) => {
    button.addEventListener("click", () => {
      openUitschrijfModal(button.dataset.uitschrijfId);
    });
  });
}

function setupKlaslijst() {
  document.getElementById("openAddLeerlingBtn")?.addEventListener("click", () => {
    openLeerlingModal(null);
  });

  document.getElementById("plakLijstBtn")?.addEventListener("click", () => {
    const tekst = prompt(
`Plak hier je klaslijst.
Zet elke leerling op een nieuwe regel.

Voorbeeld:
Peeters Jan
Janssens Emma
De Smet Noor`
    );

    if (!tekst) return;

    const namen = tekst
      .split("\n")
      .map((naam) => naam.trim())
      .filter((naam) => naam !== "");

    namen.forEach((naam) => {
      const bestaatAl = state.leerlingen.some((leerling) => leerling.name.toLowerCase() === naam.toLowerCase());
      if (!bestaatAl) {
        state.leerlingen.push({
          id: createId(),
          name: naam,
          startDate: getVandaagIso(),
          endDate: ""
        });
      }
    });

    renderKlaslijst();
    renderRegistratie();
    renderDashboard();
    markChanged();
  });



  renderKlaslijst();
}

// ----------------------
// Leerling modals
// ----------------------

function setupLeerlingModal() {
  const modal = document.getElementById("leerlingModal");
  const closeButtons = document.querySelectorAll("[data-close-leerling-modal]");
  const saveBtn = document.getElementById("saveLeerlingBtn");

  closeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (modal) modal.hidden = true;
      state.editingLeerlingId = null;
    });
  });

  saveBtn?.addEventListener("click", () => {
    const naamInput = document.getElementById("leerlingNaamInput");
    const startInput = document.getElementById("leerlingStartdatumInput");
    const eindInput = document.getElementById("leerlingEinddatumInput");

    const naam = (naamInput?.value || "").trim();
    const startDate = startInput?.value || "";
    const endDate = eindInput?.value || "";

    if (naam === "") {
      alert("Geef eerst een naam in.");
      naamInput?.focus();
      return;
    }

    if (!startDate) {
      alert("Geef een startdatum in.");
      startInput?.focus();
      return;
    }

    if (state.editingLeerlingId) {
      const leerling = state.leerlingen.find((item) => item.id === state.editingLeerlingId);
      if (!leerling) return;

      leerling.name = naam;
      leerling.startDate = startDate;
      leerling.endDate = endDate;
    } else {
      state.leerlingen.push({
        id: createId(),
        name: naam,
        startDate: startDate,
        endDate: endDate
      });
    }

    if (naamInput) naamInput.value = "";
    if (startInput) startInput.value = "";
    if (eindInput) eindInput.value = "";

    if (modal) modal.hidden = true;
    state.editingLeerlingId = null;

    renderKlaslijst();
    renderRegistratie();
    renderDashboard();
    markChanged();
  });
}

function openLeerlingModal(studentId) {
  const modal = document.getElementById("leerlingModal");
  const title = document.getElementById("leerlingModalTitle");
  const naamInput = document.getElementById("leerlingNaamInput");
  const startInput = document.getElementById("leerlingStartdatumInput");
  const eindInput = document.getElementById("leerlingEinddatumInput");

  if (!modal) return;

  if (studentId) {
    const leerling = state.leerlingen.find((item) => item.id === studentId);
    if (!leerling) return;

    state.editingLeerlingId = studentId;
    if (title) title.textContent = "Leerling aanpassen";
    if (naamInput) naamInput.value = (leerling.name || "").trim();
    if (startInput) startInput.value = leerling.startDate || "";
    if (eindInput) eindInput.value = leerling.endDate || "";
  } else {
    state.editingLeerlingId = null;
    if (title) title.textContent = "Leerling toevoegen";
    if (naamInput) naamInput.value = "";
    if (startInput) startInput.value = "";
    if (eindInput) eindInput.value = "";
  }

  modal.hidden = false;
}

function setupUitschrijfModal() {
  const modal = document.getElementById("uitschrijfModal");
  const closeButtons = document.querySelectorAll("[data-close-uitschrijf-modal]");
  const confirmBtn = document.getElementById("confirmUitschrijvenBtn");

  closeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (modal) modal.hidden = true;
      state.uitschrijfLeerlingId = null;
    });
  });

  confirmBtn?.addEventListener("click", () => {
    const einddatumInput = document.getElementById("uitschrijfEinddatumInput");
    const leerling = state.leerlingen.find((item) => item.id === state.uitschrijfLeerlingId);
    if (!leerling) return;

    if (!einddatumInput?.value) {
      alert("Geef een einddatum in.");
      return;
    }

    leerling.endDate = einddatumInput.value;

    if (modal) modal.hidden = true;
    state.uitschrijfLeerlingId = null;

     renderKlaslijst();
    renderRegistratie();
    renderDashboard();
    markChanged();
  });
}

function openUitschrijfModal(studentId) {
  const modal = document.getElementById("uitschrijfModal");
  const naamEl = document.getElementById("uitschrijfLeerlingNaam");
  const einddatumInput = document.getElementById("uitschrijfEinddatumInput");

  const leerling = state.leerlingen.find((item) => item.id === studentId);
  if (!leerling || !modal) return;

  state.uitschrijfLeerlingId = studentId;

  if (naamEl) naamEl.textContent = leerling.name;
  if (einddatumInput) einddatumInput.value = leerling.endDate || "";

  modal.hidden = false;
}

// ----------------------
// Rapportperiodes
// ----------------------

function renderRapportperiodes() {
  const container = document.getElementById("periodesLijst");
  const registratiePeriodeSelect = document.getElementById("registratiePeriodeSelect");

  if (!container) return;

  if (state.reportPeriods.length === 0) {
    container.innerHTML = `<div class="leerling-empty">Nog geen rapportperiodes toegevoegd.</div>`;
    if (registratiePeriodeSelect) registratiePeriodeSelect.innerHTML = "";
    return;
  }

  container.innerHTML = state.reportPeriods
    .map(
      (periode) => `
      <div class="period-item">
        <div>
          <strong>${escapeHtml(periode.name)}</strong>
          <div class="period-meta">${periode.start ? formatDate(periode.start) : "Geen startdatum"} — ${periode.end ? formatDate(periode.end) : "Geen einddatum"}</div>
        </div>
        <div>${periode.start ? formatDate(periode.start) : "-"}</div>
        <div>${periode.end ? formatDate(periode.end) : "-"}</div>
        <div class="leerling-acties">
          <button type="button" class="actie-btn actie-bewerk" data-period-id="${periode.id}" title="Bewerken">✏️</button>
          <button type="button" class="actie-btn actie-verwijder" data-period-id="${periode.id}" title="Verwijderen">❌</button>
        </div>
      </div>
    `
    )
    .join("");

  if (registratiePeriodeSelect) {
    registratiePeriodeSelect.innerHTML = state.reportPeriods
      .map(
        (periode) => `
        <option value="${periode.id}" ${periode.id === state.activePeriodId ? "selected" : ""}>
          ${escapeHtml(periode.name)}
        </option>
      `
      )
      .join("");
  }

  container.querySelectorAll("[data-period-id]").forEach((button) => {
    button.addEventListener("click", () => {
      if (button.title === "Bewerken") {
        openPeriodeEditModal(button.dataset.periodId);
      } else {
        const id = button.dataset.periodId;

        if (state.reportPeriods.length === 1) {
          alert("Je moet minstens één rapportperiode behouden.");
          return;
        }

        state.reportPeriods = state.reportPeriods.filter((item) => item.id !== id);

        if (state.activePeriodId === id) {
          state.activePeriodId = state.reportPeriods[0]?.id || "";
        }

        renderRapportperiodes();
        renderRegistratie();
        markChanged();
      }
    });
  });

  if (registratiePeriodeSelect) {
   registratiePeriodeSelect.onchange = () => {
  state.activePeriodId = registratiePeriodeSelect.value;
  renderRegistratie();
  markChanged();
};
  }
}

function setupRapportperiodes() {
  const naamInput = document.getElementById("periodeNaamInput");
  const startInput = document.getElementById("periodeStartInput");
  const eindeInput = document.getElementById("periodeEindeInput");
  const addBtn = document.getElementById("addPeriodeBtn");

    addBtn?.addEventListener("click", () => {
    const naam = naamInput?.value.trim();
    const start = startInput?.value || "";
    const end = eindeInput?.value || "";

    if (!naam) {
      alert("Geef eerst een naam voor de rapportperiode.");
      return;
    }

    state.reportPeriods.push({
      id: createId(),
      name: naam,
      start,
      end
    });

    state.activePeriodId = state.reportPeriods[state.reportPeriods.length - 1].id;

    if (naamInput) naamInput.value = "";
    if (startInput) startInput.value = "";
    if (eindeInput) eindeInput.value = "";

    renderRapportperiodes();
    renderRegistratie();
    renderDashboard();
    markChanged();
  });

  renderRapportperiodes();
}

function setupPeriodeEditModal() {
  const modal = document.getElementById("periodeEditModal");
  const closeButtons = document.querySelectorAll("[data-close-periode-edit]");
  const saveBtn = document.getElementById("savePeriodeEditBtn");

  closeButtons.forEach((button) => {
    button.addEventListener("click", () => {
      if (modal) modal.hidden = true;
      state.editingPeriodId = null;
    });
  });

  saveBtn?.addEventListener("click", () => {
    const naamInput = document.getElementById("editPeriodeNaamInput");
    const startInput = document.getElementById("editPeriodeStartInput");
    const eindeInput = document.getElementById("editPeriodeEindeInput");

    const periode = state.reportPeriods.find((item) => item.id === state.editingPeriodId);
    if (!periode) return;

    periode.name = naamInput?.value.trim() || periode.name;
    periode.start = startInput?.value || "";
    periode.end = eindeInput?.value || "";

    if (modal) modal.hidden = true;
    state.editingPeriodId = null;

     renderRapportperiodes();
    renderRegistratie();
    renderDashboard();
    markChanged();
  });
}

function openPeriodeEditModal(periodId) {
  const modal = document.getElementById("periodeEditModal");
  const naamInput = document.getElementById("editPeriodeNaamInput");
  const startInput = document.getElementById("editPeriodeStartInput");
  const eindeInput = document.getElementById("editPeriodeEindeInput");

  const periode = state.reportPeriods.find((item) => item.id === periodId);
  if (!periode || !modal) return;

  state.editingPeriodId = periodId;

  if (naamInput) naamInput.value = periode.name || "";
  if (startInput) startInput.value = periode.start || "";
  if (eindeInput) eindeInput.value = periode.end || "";

  modal.hidden = false;
}

// ----------------------
// Kolommen
// ----------------------

function addKolom(value) {
  if (!state.activePeriodId) {
    alert("Kies eerst een rapportperiode.");
    return;
  }

  if (!value) {
    alert("Kies eerst een datum.");
    return;
  }

  const periode = getActivePeriod();

  if (periode?.start && value < periode.start) {
    alert("Deze datum valt vóór het begin van de gekozen rapportperiode.");
    return;
  }

  if (periode?.end && value > periode.end) {
    alert("Deze datum valt na het einde van de gekozen rapportperiode.");
    return;
  }

  const columns = getColumnsForActivePeriod();

  if (!columns.includes(value)) {
    columns.push(value);
    columns.sort();
    setColumnsForActivePeriod(columns);
    renderRegistratie();
    renderDashboard();
    markChanged();
    scrollNaarLaatsteDagKolom();
    return;
  }

  renderRegistratie();
  renderDashboard();
  scrollNaarLaatsteDagKolom();
}

function removeKolom(value) {
  const columns = getColumnsForActivePeriod().filter((item) => item !== value);
  setColumnsForActivePeriod(columns);
  renderRegistratie();
  renderDashboard();
  markChanged();
}

function scrollNaarLaatsteDagKolom() {
  requestAnimationFrame(() => {
    const wrap = document.getElementById("tableScrollWrap");
    const tabel = document.getElementById("registratieTabel");
    const laatsteDagKolom = tabel?.querySelector("thead th:last-child");

    if (!wrap || !laatsteDagKolom) return;

    const wrapRect = wrap.getBoundingClientRect();
    const kolomRect = laatsteDagKolom.getBoundingClientRect();

    const extraMarge = 16;
    const verschuiving = (kolomRect.right - wrapRect.right) + extraMarge;

    if (verschuiving > 0) {
      wrap.scrollLeft += verschuiving;
    } else {
      wrap.scrollLeft = wrap.scrollWidth;
    }
  });
}

function setupKolomKnoppen() {
  const dagBtn = document.getElementById("addDagKolomBtn");
  const dagInput = document.getElementById("dagKolomDatumInput");

  dagBtn?.addEventListener("click", () => {
    addKolom(dagInput?.value || "");
  });
}

// ----------------------
// Registratie
// ----------------------

function leerlingIsActiefOpDatum(leerling, datum) {
  if (!leerling.startDate) return true;
  if (datum < leerling.startDate) return false;
  if (leerling.endDate && datum >= leerling.endDate) return false;
  return true;
}

function renderRegistratieLeeg(thead, tbody, boodschap) {
  thead.innerHTML = "";
  tbody.innerHTML = `
    <tr>
      <td class="registratie-empty-cell">
        <div class="registratie-empty">${boodschap}</div>
      </td>
    </tr>
  `;
}

function renderRegistratie() {
  const activeColumns = getColumnsForActivePeriod();


  const thead = document.getElementById("registratieThead");
const tbody = document.getElementById("registratieTbody");
const periodeSelect = document.getElementById("registratiePeriodeSelect");
const registratieTitelInput = document.getElementById("registratieTitelInput");
const dagInput = document.getElementById("dagKolomDatumInput");

  if (!thead || !tbody) return;

  if (!state.reportPeriods.length) {
    if (periodeSelect) periodeSelect.innerHTML = "";
    renderRegistratieLeeg(thead, tbody, "Maak eerst minstens één rapportperiode aan.");
    return;
  }

  if (!state.leerlingen.length) {
    renderRegistratieLeeg(thead, tbody, "Voeg eerst minstens één leerling toe in de klaslijst.");
    return;
  }


  if (registratieTitelInput) {
    registratieTitelInput.value = state.pdfTitle;
    registratieTitelInput.oninput = () => {
      state.pdfTitle = registratieTitelInput.value.trim() || "Opvolging huistaken";
      const pdfTitleInput = document.getElementById("pdfTitleInput");
      if (pdfTitleInput) pdfTitleInput.value = state.pdfTitle;
      markChanged();
    };
  }

if (periodeSelect) {
  periodeSelect.innerHTML = state.reportPeriods
    .map(
      (periode) => `
        <option value="${periode.id}" ${periode.id === state.activePeriodId ? "selected" : ""}>
          ${escapeHtml(periode.name)}
        </option>
      `
    )
    .join("");

  const actievePeriode = getActivePeriod();
  if (dagInput) {
    dagInput.min = actievePeriode?.start || "";
    dagInput.max = actievePeriode?.end || "";
  }

  periodeSelect.onchange = () => {
    state.activePeriodId = periodeSelect.value;

    const nieuweActievePeriode = getActivePeriod();
    if (dagInput) {
      dagInput.value = "";
      dagInput.min = nieuweActievePeriode?.start || "";
      dagInput.max = nieuweActievePeriode?.end || "";
    }

    renderRegistratie();
    markChanged();
  };
}

  thead.innerHTML = `
    <tr>
      <th>Leerling</th>
      ${
        activeColumns.length
          ? activeColumns.map((kolom) => `
              <th class="registratie-dagkolom">
                <div class="column-top">${formatDate(kolom)}</div>
                <div class="column-sub">Registratiedag</div>
                <div class="name-actions" style="margin-top:8px;">
                  <button type="button" class="ghost-btn kolom-verwijder-btn" data-kolom="${kolom}">Verwijderen</button>
                </div>
              </th>
            `).join("")
          : `<th class="registratie-dagkolom registratie-hint-kolom">Nog geen dag toegevoegd</th>`
      }
    </tr>
  `;

sorteerLeerlingen();

const zichtbareLeerlingen = state.leerlingen.filter((leerling) =>
  leerlingWasActiefInPeriode(leerling, activeColumns)
);

if (zichtbareLeerlingen.length === 0) {
  renderRegistratieLeeg(
    thead,
    tbody,
    "Er zijn geen actieve leerlingen op deze datum. Controleer de start- en einddatum van je leerlingen."
  );
  return;
}

tbody.innerHTML = zichtbareLeerlingen
  .map((leerling) => `
      <tr class="${leerlingHeeftExtraOpvolging(leerling.id) ? 'extra-opvolging' : ''}">
        <td>
          <div class="name-cell">
            <div class="name-cell-main">
              <div><strong>${escapeHtml(leerling.name)}</strong></div>
              <div class="pdf-note">${escapeHtml(leerlingStatusTekst(leerling))}</div>
            </div>
            <div class="name-actions">
              <button type="button" class="ghost-btn leerling-pdf-btn" data-student-id="${leerling.id}">Downloaden</button>
              <button type="button" class="ghost-btn leerling-pdf-btn" data-student-id="${leerling.id}" data-afdruk>Afdrukken</button>
            </div>
          </div>
        </td>
        ${
          activeColumns.length
            ? activeColumns.map((kolom) => {
                const actief = leerlingIsActiefOpDatum(leerling, kolom);

                if (!actief) {
                  return `
                    <td class="registratie-dagcel">
                      <div class="cell-stack">
                        <div class="notice-box" style="margin-top:0; padding:10px 12px;">Niet actief op deze datum</div>
                      </div>
                    </td>
                  `;
                }

                const cell = getCellData(leerling.id, kolom);
                const statusClass = `status-${slugStatus(cell.status)}`;

                return `
                  <td class="registratie-dagcel">
                    <div class="cell-stack">
                      <select
                        class="status-select ${statusClass}"
                        data-student-id="${leerling.id}"
                        data-kolom="${kolom}"
                      >
                        ${STATUSSEN.map(
                          (status) => `<option value="${status}" ${cell.status === status ? "selected" : ""}>${status}</option>`
                        ).join("")}
                      </select>

                      <textarea
                        data-student-id="${leerling.id}"
                        data-kolom="${kolom}"
                        placeholder="Opmerking..."
                      >${escapeHtml(cell.comment || "")}</textarea>
                    </div>
                  </td>
                `;
              }).join("")
            : `<td class="registratie-start-cell">Voeg eerst een dag toe om status en opmerkingen in te vullen.</td>`
        }
      </tr>
    `).join("");

  tbody.querySelectorAll(".status-select").forEach((select) => {
    select.addEventListener("change", () => {
      const studentId = select.dataset.studentId;
      const kolom = select.dataset.kolom;
      const bestaand = getCellData(studentId, kolom);

      setCellData(studentId, kolom, {
        ...bestaand,
        status: select.value
      });

      select.className = `status-select status-${slugStatus(select.value)}`;
      markChanged();
    });
  });

  tbody.querySelectorAll("textarea").forEach((textarea) => {
    textarea.addEventListener("input", () => {
      const studentId = textarea.dataset.studentId;
      const kolom = textarea.dataset.kolom;
      const bestaand = getCellData(studentId, kolom);

      setCellData(studentId, kolom, {
        ...bestaand,
        comment: textarea.value
      });

      markChanged();
    });
  });

  tbody.querySelectorAll(".leerling-pdf-btn").forEach((button) => {
    button.addEventListener("click", () => {
      genereerLeerlingPdf(button.dataset.studentId,button.hasAttribute("data-afdruk"));
    });
  });

  thead.querySelectorAll(".kolom-verwijder-btn").forEach((button) => {
    button.addEventListener("click", () => {
      removeKolom(button.dataset.kolom);
    });
  });
}

// ----------------------
// PDF helpers
// ----------------------

function addPdfTitleBar(doc, title, subtitleLines = []) {
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setDrawColor(219, 230, 243);
  doc.roundedRect(18, 14, pageWidth - 36, 22, 4, 4, "S");

  doc.setFont("helvetica", "bold");
  doc.setTextColor(28, 46, 88);
  doc.setFontSize(18);
  doc.text(title, pageWidth / 2, 28, { align: "center" });

  let y = 40;
  if (subtitleLines.length) {
    doc.setFont("helvetica", "normal");
    doc.setTextColor(90, 106, 133);
    doc.setFontSize(11);

    subtitleLines.forEach((line) => {
      if (!line) return;
      doc.text(line, pageWidth / 2, y, { align: "center" });
      y += 6;
    });
  }

  return y;
}

function tekenLegendaRegel(doc, status, x, y, zwartWit = false) {
  let kleur = STATUS_COLORS[status] || [180, 180, 180];

  if (zwartWit) {
    const grijsMap = {
      "op tijd": [70, 70, 70],
      "te laat": [110, 110, 110],
      "niet in orde": [150, 150, 150],
      "onvolledig": [190, 190, 190],
      "afwezig": [225, 225, 225]
    };
    kleur = grijsMap[status] || [180, 180, 180];
  }

  doc.setFillColor(...kleur);
  doc.rect(x, y - 4, 4, 4, "F");
  doc.setDrawColor(120, 120, 120);
  doc.rect(x, y - 4, 4, 4, "S");

  doc.setTextColor(32, 49, 77);
  doc.text(`${status}:`, x + 8, y);
}

function addLeerlingKop(doc, leerlingNaam, klasNaam, schoolNaam) {
  const pageWidth = doc.internal.pageSize.getWidth();
  let y = 50;

  const naamTekst = (leerlingNaam || "-").replace(/\s+/g, " ").trim() || "-";
  const klasTekst = `Klas: ${(klasNaam || "-").replace(/\s+/g, " ").trim() || "-"}`;
  const tussenruimte = 28;

  doc.setFont("helvetica", "bold");
  doc.setTextColor(32, 49, 77);
  doc.setFontSize(16);

  const naamBreedte = doc.getTextWidth(naamTekst);
  const klasBreedte = doc.getTextWidth(klasTekst);
  const totaalBreedte = naamBreedte + tussenruimte + klasBreedte;
  const startX = Math.max(18, (pageWidth - totaalBreedte) / 2);

  doc.text(naamTekst, startX, y);
  doc.text(klasTekst, startX + naamBreedte + tussenruimte, y);

  y += 10;

  if (schoolNaam) {
    doc.setFont("helvetica", "normal");
    doc.setTextColor(90, 106, 133);
    doc.setFontSize(11);
    doc.text(schoolNaam, pageWidth / 2, y, { align: "center" });
    y += 6;
  }

  return y;
}


function addInfoCard(doc, x, y, w, h, title) {
  doc.setDrawColor(219, 230, 243);
  doc.roundedRect(x, y, w, h, 4, 4, "S");

  doc.setFont("helvetica", "bold");
  doc.setTextColor(32, 49, 77);
  doc.setFontSize(12);
  doc.text(title, x + 6, y + 8);
}

function addFooter(doc) {
  const pageWidth = doc.internal.pageSize.getWidth();
  const pageHeight = doc.internal.pageSize.getHeight();
  const footerY = pageHeight - 14;

  doc.setDrawColor(220, 228, 239);
  doc.line(20, footerY - 6, pageWidth - 20, footerY - 6);

  if (state.schoolLogoDataUrl) {
    try {
      const imgProps = doc.getImageProperties(state.schoolLogoDataUrl);
      const ratio = imgProps.width / imgProps.height;

      let drawW = 22;
      let drawH = drawW / ratio;

      if (drawH > 18) {
        drawH = 18;
        drawW = drawH * ratio;
      }

      const x = (pageWidth - drawW) / 2;
      const y = footerY - 12;

      doc.addImage(state.schoolLogoDataUrl, "PNG", x, y, drawW, drawH);
    } catch (e) {}
  }
}

function toonPdfLoading(tekst = "Even geduld, PDF wordt samengesteld...") {
  const overlay = document.getElementById("pdfLoadingOverlay");
  const tekstEl = document.getElementById("pdfLoadingText");
  const fillEl = document.getElementById("pdfLoadingBarFill");
  const percentEl = document.getElementById("pdfLoadingPercent");

  overlay?.classList.remove("hidden");

  if (tekstEl) tekstEl.textContent = tekst;
  if (fillEl) {
    fillEl.style.width = "42%";
    fillEl.classList.add("is-indeterminate");
  }
  if (percentEl) percentEl.textContent = "";
}

function updatePdfLoading(tekst = "Even geduld, PDF wordt samengesteld...", percentage = null) {
  const tekstEl = document.getElementById("pdfLoadingText");
  const fillEl = document.getElementById("pdfLoadingBarFill");
  const percentEl = document.getElementById("pdfLoadingPercent");

  if (tekstEl) tekstEl.textContent = tekst;

  if (fillEl) {
    if (typeof percentage === "number" && Number.isFinite(percentage)) {
      const veilig = Math.max(0, Math.min(100, Math.round(percentage)));
      fillEl.style.width = `${veilig}%`;
      fillEl.classList.remove("is-indeterminate");
      if (percentEl) percentEl.textContent = `${veilig}%`;
    } else {
      fillEl.style.width = "42%";
      fillEl.classList.add("is-indeterminate");
      if (percentEl) percentEl.textContent = "";
    }
  }
}

function verbergPdfLoading() {
  document.getElementById("pdfLoadingOverlay")?.classList.add("hidden");
}

function wachtOpPdfOverlay() {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      setTimeout(resolve, 0);
    });
  });
}

function wacht(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function voerPdfActieUit(tekst, actie) {
  const start = performance.now();

  toonPdfLoading(tekst);
  await wachtOpPdfOverlay();

  try {
    await Promise.resolve(actie());
  } finally {
    const verstreken = performance.now() - start;
    const resterend = Math.max(0, 500 - verstreken);

    if (resterend > 0) {
      await wacht(resterend);
    }

    verbergPdfLoading();
  }
}

function maakPieCanvas(counts) {
  const labels = statusDisplayOrder();
  const values = labels.map((label) => counts[label] || 0);
  const totaal = values.reduce((sum, value) => sum + value, 0) || 1;

  const canvas = document.createElement("canvas");
  canvas.width = 240;
  canvas.height = 240;
  const ctx = canvas.getContext("2d");

  let startAngle = -Math.PI / 2;

  labels.forEach((label) => {
    const value = counts[label] || 0;
    if (value <= 0) return;

    const slice = (value / totaal) * Math.PI * 2;
    const [r, g, b] = STATUS_COLORS[label];

    ctx.beginPath();
    ctx.moveTo(120, 120);
    ctx.arc(120, 120, 82, startAngle, startAngle + slice);
    ctx.closePath();
    ctx.fillStyle = `rgb(${r}, ${g}, ${b})`;
    ctx.fill();

    startAngle += slice;
  });

  ctx.beginPath();
  ctx.arc(120, 120, 34, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  return canvas;
}

function maakPieCanvasZwartWit(counts) {
  const labels = statusDisplayOrder();
  const values = labels.map((label) => counts[label] || 0);
  const totaal = values.reduce((sum, value) => sum + value, 0) || 1;

  const canvas = document.createElement("canvas");
  canvas.width = 240;
  canvas.height = 240;
  const ctx = canvas.getContext("2d");

  const grijsMap = {
    "op tijd": "rgb(70,70,70)",
    "te laat": "rgb(110,110,110)",
    "niet in orde": "rgb(150,150,150)",
    "onvolledig": "rgb(190,190,190)",
    "afwezig": "rgb(225,225,225)"
  };

  let startAngle = -Math.PI / 2;

  labels.forEach((label) => {
    const value = counts[label] || 0;
    if (value <= 0) return;

    const slice = (value / totaal) * Math.PI * 2;

    ctx.beginPath();
    ctx.moveTo(120, 120);
    ctx.arc(120, 120, 82, startAngle, startAngle + slice);
    ctx.closePath();
    ctx.fillStyle = grijsMap[label];
    ctx.fill();

    startAngle += slice;
  });

  ctx.beginPath();
  ctx.arc(120, 120, 34, 0, Math.PI * 2);
  ctx.fillStyle = "#ffffff";
  ctx.fill();

  return canvas;
}

function berekenStatusTellingenVoorLeerling(studentId) {
  const counts = {
    "op tijd": 0,
    "te laat": 0,
    "niet in orde": 0,
    "onvolledig": 0,
    "afwezig": 0
  };

  const opmerkingenLijst = [];
  const activeColumns = getColumnsForActivePeriod();

  activeColumns.forEach((kolom) => {
    const leerling = state.leerlingen.find((l) => l.id === studentId);
    if (!leerling || !leerlingIsActiefOpDatum(leerling, kolom)) return;

    const cell = getCellData(studentId, kolom);
    counts[cell.status] = (counts[cell.status] || 0) + 1;

    if (cell.comment && cell.comment.trim()) {
      opmerkingenLijst.push({
        datum: formatDate(kolom),
        status: cell.status,
        comment: cell.comment.trim()
      });
    }
  });

  return { counts, opmerkingenLijst };
}

function berekenStatusTellingenVoorKlas() {
  const counts = {
    "op tijd": 0,
    "te laat": 0,
    "niet in orde": 0,
    "onvolledig": 0,
    "afwezig": 0
  };

  const probleemPerLeerling = [];
  const activeColumns = getColumnsForActivePeriod();

  state.leerlingen.forEach((leerling) => {
    const detail = {
      "te laat": 0,
      "niet in orde": 0,
      "onvolledig": 0
    };

    activeColumns.forEach((kolom) => {
      if (!leerlingIsActiefOpDatum(leerling, kolom)) return;

      const cell = getCellData(leerling.id, kolom);
      counts[cell.status] = (counts[cell.status] || 0) + 1;

      if (detail[cell.status] !== undefined) {
        detail[cell.status] += 1;
      }
    });

    const totaalProblemen =
      detail["te laat"] + detail["niet in orde"] + detail["onvolledig"];

    probleemPerLeerling.push({
      naam: leerling.name,
      totaal: totaalProblemen,
      detail
    });
  });

  probleemPerLeerling.sort((a, b) => b.totaal - a.totaal);

  return {
    counts,
    probleemPerLeerling: probleemPerLeerling.filter(
      (item) => item.totaal >= state.extraOpvolgingDrempel
    )
  };
}

// ----------------------
// PDF's
// ----------------------

function genereerLeerlingPdf(studentId,afdruk=false) {
  if (!ensureJsPdf()) return;

  const leerling = state.leerlingen.find((item) => item.id === studentId);
  if (!leerling) return;

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF("p", "mm", "a4");

  const periode = getActivePeriod();
  const titel = state.pdfTitle || "Opvolging huistaken";
  const { counts, opmerkingenLijst } = berekenStatusTellingenVoorLeerling(studentId);
  const pieCanvas = maakPieCanvas(counts);

 addPdfTitleBar(doc, `${titel} - ${periode?.name || ""}`);
const topY = addLeerlingKop(doc, leerling.name, state.className, state.schoolName);

  
  addInfoCard(doc, 18, topY + 4, 64, 66, "Overzicht");
  doc.addImage(pieCanvas.toDataURL("image/png"), "PNG", 29, topY + 16, 34, 34);

  addInfoCard(doc, 88, topY + 4, 104, 66, "Samenvatting");
  let y = topY + 18;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.setTextColor(32, 49, 77);

  statusDisplayOrder().forEach((status) => {
  tekenLegendaRegel(doc, status, 96, y, false);
  doc.text(`${counts[status] || 0} keer`, 126, y);
  y += 10;
});

  addInfoCard(doc, 18, topY + 78, 174, 142, "Opmerkingen");
  y = topY + 92;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);

  if (opmerkingenLijst.length === 0) {
    doc.text("Geen opmerkingen genoteerd.", 26, y);
  } else {
    opmerkingenLijst.forEach((item) => {
      const statusTekst = `${item.datum} — ${item.status}`;
      const commentTekst = item.comment;

      if (y > 240) {
        addFooter(doc);
        doc.addPage();
        addPdfTitleBar(doc, `${titel} - ${periode?.name || ""}`);
const vervolgY = addLeerlingKop(doc, leerling.name, state.className, state.schoolName);
        addInfoCard(doc, 18, vervolgY + 4, 174, 220, "Opmerkingen");
        y = vervolgY + 18;
      }

      doc.setFont("helvetica", "bold");
      doc.text(statusTekst, 26, y);
      y += 6;

      doc.setFont("helvetica", "normal");
      const regels = doc.splitTextToSize(commentTekst, 154);
      doc.text(regels, 26, y);
      y += regels.length * 5 + 6;
    });
  }

  addFooter(doc);
  bewaarOfPrint(doc,afdruk,`${leerling.name.replace(/\s+/g, "_")}_${(periode?.name || "periode").replace(/\s+/g, "_")}.pdf`);
}

function genereerAlleLeerlingenPdf(afdruk=false) {
  if (!ensureJsPdf()) return;

  const { jsPDF } = window.jspdf;
  const periode = getActivePeriod();
  const titel = state.pdfTitle || "Opvolging huistaken";
  const vandaag = getVandaagIso();

  const actieveLeerlingen = state.leerlingen.filter((leerling) =>
    leerlingIsActiefOpDatum(leerling, vandaag)
  );

  if (!actieveLeerlingen.length) {
    alert("Er zijn geen actieve leerlingen om af te drukken.");
    return;
  }

  const doc = new jsPDF("p", "mm", "a4");

  actieveLeerlingen.forEach((leerling, index) => {
    if (index !== 0) doc.addPage();

    const { counts, opmerkingenLijst } = berekenStatusTellingenVoorLeerling(leerling.id);
    const pieCanvas = maakPieCanvas(counts);

    addPdfTitleBar(doc, `${titel} - ${periode?.name || ""}`);
const topY = addLeerlingKop(doc, leerling.name, state.className, state.schoolName);

    addInfoCard(doc, 18, topY + 4, 64, 66, "Overzicht");
    doc.addImage(pieCanvas.toDataURL("image/png"), "PNG", 29, topY + 16, 34, 34);

    addInfoCard(doc, 88, topY + 4, 104, 66, "Samenvatting");
    let y = topY + 18;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(32, 49, 77);

   statusDisplayOrder().forEach((status) => {
  tekenLegendaRegel(doc, status, 96, y, false);
  doc.text(`${counts[status] || 0} keer`, 126, y);
  y += 10;
});

    addInfoCard(doc, 18, topY + 78, 174, 142, "Opmerkingen");
    y = topY + 92;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);

    if (opmerkingenLijst.length === 0) {
      doc.text("Geen opmerkingen genoteerd.", 26, y);
    } else {
      opmerkingenLijst.forEach((item) => {
        const statusTekst = `${item.datum} — ${item.status}`;
        const commentTekst = item.comment;

        if (y > 240) {
          addFooter(doc);
          doc.addPage();
          addPdfTitleBar(doc, `${titel} - ${periode?.name || ""}`);
const vervolgY = addLeerlingKop(doc, leerling.name, state.className, state.schoolName);
          addInfoCard(doc, 18, vervolgY + 4, 174, 220, "Opmerkingen");
          y = vervolgY + 18;
        }

        doc.setFont("helvetica", "bold");
        doc.text(statusTekst, 26, y);
        y += 6;

        doc.setFont("helvetica", "normal");
        const regels = doc.splitTextToSize(commentTekst, 154);
        doc.text(regels, 26, y);
        y += regels.length * 5 + 6;
      });
    }

    addFooter(doc);
  });

  bewaarOfPrint(doc,afdruk,`Alle_leerlingen_${(periode?.name || "periode").replace(/\s+/g, "_")}.pdf`);
}

async function genereerKlasoverzichtPdf(afdruk=false) {
  if (!ensureJsPdf()) return;

  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      setTimeout(() => {
        const { jsPDF } = window.jspdf;
        const doc = new jsPDF("p", "mm", "a4");
        const periode = getActivePeriod();
        const titel = state.pdfTitle || "Opvolging huistaken";
        const { counts, probleemPerLeerling } = berekenStatusTellingenVoorKlas();
        const pieCanvas = maakPieCanvas(counts);

        const topY = addPdfTitleBar(doc, `${titel} - ${periode?.name || ""}`, [
          `${state.className || "-"}`,
          state.schoolName || ""
        ]);

        addInfoCard(doc, 18, topY + 4, 64, 66, "Klasoverzicht");
        doc.addImage(pieCanvas.toDataURL("image/png"), "PNG", 29, topY + 16, 34, 34);

        addInfoCard(doc, 88, topY + 4, 104, 66, "Samenvatting");
        let y = topY + 18;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(12);
        doc.setTextColor(32, 49, 77);

        statusDisplayOrder().forEach((status) => {
          tekenLegendaRegel(doc, status, 96, y, false);
          doc.text(`${counts[status] || 0} keer`, 126, y);
          y += 10;
        });

        addInfoCard(doc, 18, topY + 78, 174, 142, "Leerlingen die extra opvolging vragen");
        y = topY + 92;

        doc.setFont("helvetica", "normal");
        doc.setFontSize(11);

        if (probleemPerLeerling.length === 0) {
          doc.text("Geen leerlingen boven de ingestelde drempel.", 26, y);
        } else {
          probleemPerLeerling.slice(0, 8).forEach((item, index) => {
            if (y > 240) {
              addFooter(doc);
              doc.addPage();
              const vervolgY = addPdfTitleBar(doc, `${titel} - ${periode?.name || ""}`, [
                "Vervolg klasoverzicht",
                state.schoolName || ""
              ]);
              addInfoCard(doc, 18, vervolgY + 4, 174, 220, "Leerlingen die extra opvolging vragen");
              y = vervolgY + 18;
            }

            doc.setFont("helvetica", "bold");
            doc.text(`${index + 1}. ${item.naam}`, 26, y);
            y += 6;

            doc.setFont("helvetica", "normal");
            doc.text(`te laat: ${item.detail["te laat"]}`, 34, y);
            y += 5;
            doc.text(`onvolledig: ${item.detail["onvolledig"]}`, 34, y);
            y += 5;
            doc.text(`niet in orde: ${item.detail["niet in orde"]}`, 34, y);
            y += 9;
          });
        }

        addFooter(doc);
        bewaarOfPrint(doc,afdruk,`Klasoverzicht_${(periode?.name || "periode").replace(/\s+/g, "_")}.pdf`);
        resolve();
      }, 80);
    });
  });
}

function genereerKlasoverzichtPdfZwartWit(afdruk=false) {
  if (!ensureJsPdf()) return;

  const { jsPDF } = window.jspdf;
  const doc = new jsPDF("p", "mm", "a4");
  const periode = getActivePeriod();
  const titel = state.pdfTitle || "Opvolging huistaken";
  const { counts, probleemPerLeerling } = berekenStatusTellingenVoorKlas();
  const pieCanvas = maakPieCanvasZwartWit(counts);

  const topY = addPdfTitleBar(doc, `${titel} - ${periode?.name || ""}`, [
    `${state.className || "-"}`,
    state.schoolName || ""
  ]);

  addInfoCard(doc, 18, topY + 4, 64, 66, "Klasoverzicht");
  doc.addImage(pieCanvas.toDataURL("image/png"), "PNG", 29, topY + 16, 34, 34);

  addInfoCard(doc, 88, topY + 4, 104, 66, "Samenvatting");
  let y = topY + 18;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(12);
  doc.setTextColor(32, 49, 77);

  statusDisplayOrder().forEach((status) => {
    tekenLegendaRegel(doc, status, 96, y, true);
    doc.text(`${counts[status] || 0} keer`, 126, y);
    y += 10;
  });

  addInfoCard(doc, 18, topY + 78, 174, 142, "Leerlingen die extra opvolging vragen");
  y = topY + 92;

  doc.setFont("helvetica", "normal");
  doc.setFontSize(11);

  if (probleemPerLeerling.length === 0) {
    doc.text("Geen leerlingen boven de ingestelde drempel.", 26, y);
  } else {
    probleemPerLeerling.forEach((item, index) => {
      if (y > 240) {
        addFooter(doc);
        doc.addPage();
        const vervolgY = addPdfTitleBar(doc, `${titel} - ${periode?.name || ""}`, [
          "Vervolg klasoverzicht",
          state.schoolName || ""
        ]);
        addInfoCard(doc, 18, vervolgY + 4, 174, 220, "Leerlingen die extra opvolging vragen");
        y = vervolgY + 18;
      }

      doc.setFont("helvetica", "bold");
      doc.text(`${index + 1}. ${item.naam}`, 26, y);
      y += 6;

      doc.setFont("helvetica", "normal");
      doc.text(`te laat: ${item.detail["te laat"]}`, 34, y);
      y += 5;
      doc.text(`onvolledig: ${item.detail["onvolledig"]}`, 34, y);
      y += 5;
      doc.text(`niet in orde: ${item.detail["niet in orde"]}`, 34, y);
      y += 9;
    });
  }

  addFooter(doc);
  bewaarOfPrint(doc,afdruk,`Klasoverzicht_${(periode?.name || "periode").replace(/\s+/g, "_")}.pdf`);
}

function genereerAlleLeerlingenPdfZwartWit(afdruk=false) {
  if (!ensureJsPdf()) return;

  const { jsPDF } = window.jspdf;
  const periode = getActivePeriod();
  const titel = state.pdfTitle || "Opvolging huistaken";
  const vandaag = getVandaagIso();

  const actieveLeerlingen = state.leerlingen.filter((leerling) =>
    leerlingIsActiefOpDatum(leerling, vandaag)
  );

  if (!actieveLeerlingen.length) {
    alert("Er zijn geen actieve leerlingen om af te drukken.");
    return;
  }

  const doc = new jsPDF("p", "mm", "a4");

  actieveLeerlingen.forEach((leerling, index) => {
    if (index !== 0) doc.addPage();

    const { counts, opmerkingenLijst } = berekenStatusTellingenVoorLeerling(leerling.id);
    const pieCanvas = maakPieCanvasZwartWit(counts);

    addPdfTitleBar(doc, `${titel} - ${periode?.name || ""}`);
    const topY = addLeerlingKop(doc, leerling.name, state.className, state.schoolName);

    addInfoCard(doc, 18, topY + 4, 64, 66, "Overzicht");
    doc.addImage(pieCanvas.toDataURL("image/png"), "PNG", 29, topY + 16, 34, 34);

    addInfoCard(doc, 88, topY + 4, 104, 66, "Samenvatting");
    let y = topY + 18;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(12);
    doc.setTextColor(32, 49, 77);

    statusDisplayOrder().forEach((status) => {
      tekenLegendaRegel(doc, status, 96, y, true);
      doc.text(`${counts[status] || 0} keer`, 126, y);
      y += 10;
    });

    addInfoCard(doc, 18, topY + 78, 174, 142, "Opmerkingen");
    y = topY + 92;

    doc.setFont("helvetica", "normal");
    doc.setFontSize(11);

    if (opmerkingenLijst.length === 0) {
      doc.text("Geen opmerkingen genoteerd.", 26, y);
    } else {
      opmerkingenLijst.forEach((item) => {
        const statusTekst = `${item.datum} — ${item.status}`;
        const commentTekst = item.comment;

        if (y > 240) {
          addFooter(doc);
          doc.addPage();
          addPdfTitleBar(doc, `${titel} - ${periode?.name || ""}`);
          const vervolgY = addLeerlingKop(doc, leerling.name, state.className, state.schoolName);
          addInfoCard(doc, 18, vervolgY + 4, 174, 220, "Opmerkingen");
          y = vervolgY + 18;
        }

        doc.setFont("helvetica", "bold");
        doc.text(statusTekst, 26, y);
        y += 6;

        doc.setFont("helvetica", "normal");
        const regels = doc.splitTextToSize(commentTekst, 154);
        doc.text(regels, 26, y);
        y += regels.length * 5 + 6;
      });
    }

    addFooter(doc);
  });

  bewaarOfPrint(doc,afdruk,`Alle_leerlingen_${(periode?.name || "periode").replace(/\s+/g, "_")}.pdf`);
}

function setupPdfKnoppen() {
  const group=document.getElementById('pdfKlasBtn')?.parentElement;
  if(group){
    const choices=[
      ['Klasoverzicht in kleur',genereerKlasoverzichtPdf],
      ['Klasoverzicht in zwart-wit',genereerKlasoverzichtPdfZwartWit],
      ['Alle leerlingen in kleur',genereerAlleLeerlingenPdf],
      ['Alle leerlingen in zwart-wit',genereerAlleLeerlingenPdfZwartWit]
    ];
    group.replaceChildren();
    for(const print of [false,true]){
      const open=document.createElement('button');
      open.type='button';
      open.className=print?'ghost-btn':'soft-btn';
      open.textContent=print?'Afdrukken':'Downloaden';
      open.onclick=()=>{
        const menu=document.createElement('dialog');
        menu.style.cssText='max-width:90vw;border:0;border-radius:20px;padding:22px;color:inherit';
        const title=document.createElement('h3');
        title.textContent=print?'Wat wil je afdrukken?':'Wat wil je downloaden?';
        menu.append(title);
        for(const [label,make] of [...choices,['Sluiten',null]]){
          const option=document.createElement('button');
          option.type='button';
          option.style.cssText='display:block;width:100%;margin-top:8px';
          option.className=make?'soft-btn':'ghost-btn';
          option.textContent=label;
          option.onclick=()=>{
            menu.close();
            if(make)voerPdfActieUit('Rapport wordt voorbereid...',()=>make(print));
          };
          menu.append(option);
        }
        menu.onclose=()=>menu.remove();
        document.body.append(menu);
        menu.showModal();
      };
      group.append(open);
    }
  }
}

// ----------------------
// Init
// ----------------------

function setupPage() {
  setupMenu();
  setupSchooljaar();
  setupHelpModal();
  setupUitlegPanelen();
  setupInstellingen();
  setupKlaslijst();
  setupLeerlingModal();
  setupUitschrijfModal();
  setupRapportperiodes();
  setupPeriodeEditModal();
  setupKolomKnoppen();
  setupPdfKnoppen();

   const dagInput = document.getElementById("dagKolomDatumInput");
if (dagInput) dagInput.value = "";

renderSchooljaar();
renderHeader();
renderDashboard();
renderKlaslijst();
renderRapportperiodes();
renderRegistratie();
switchView(state.currentView || "dashboard");
}

// Identiek in de proefweergave en op de server. Gebruik alleen de interne leerlingcode.
function planErase(record, action, pupilId) {
  const full = action === "eraseClass";
  const pupils = record.leerlingen;
  const cells = Object.entries(record.entries);
  if (full) {
    if (pupilId !== null || (!pupils.length && !cells.length)) return null;
  } else {
    if (action !== "erasePupil" || typeof pupilId !== "string" || !pupilId ||
        pupilId.includes("__") || pupils.filter(p => p.id === pupilId).length !== 1) return null;
    // Ook verborgen dagen en oude periodes. Bij een onbekend formaat niets gokken.
    if (cells.some(([key]) => {
      const parts = key.split("__");
      return parts.length !== 3 || parts.some(p => !p);
    })) return null;
  }
  const removed = cells.filter(([key]) => full || key.split("__")[1] === pupilId);
  return {
    phrase: full ? "WIS KLAS" : "WIS",
    counts: [full ? pupils.length : 1, removed.length,
      removed.filter(([,cell]) => String(cell.comment || "").trim()).length],
    patch: {
      leerlingen: full ? [] : pupils.filter(p => p.id !== pupilId),
      entries: full ? {} : Object.fromEntries(cells.filter(([key]) => key.split("__")[1] !== pupilId))
    }
  };
}

const wis = document.getElementById("wisVenster");
const confirmText = document.getElementById("wisTekst");
const submitErase = document.getElementById("wisDoe");
const cancelErase = document.getElementById("wisStop");
let choice = null, erasing = false;

function cancelChoice() {
  if (!eraseUi) return;
  choice = null;
  wis.close();
  confirmText.value = "";
  submitErase.disabled = true;
  for (const id of ["wisTitel","wisStart","wisGevolg","wisJaar","wisWoord"]) document.getElementById(id).textContent = "";
}
function openErase(action, pupilId) {
  if (!active() || !state.firebaseReady || erasing || wis.open) return;
  if (saving || pending.size) {
    alert("Wacht tot je wijzigingen zijn opgeslagen. Probeer daarna opnieuw.");
    return;
  }
  const year = state.currentSchoolYear;
  const plan = planErase(state, action, pupilId);
  if (!plan || !versions[year]) {
    alert("Deze gegevens kunnen niet eenduidig gekoppeld worden. Er is niets gewist.");
    return;
  }
  const pupil = state.leerlingen.find(p=>p.id === pupilId);
  document.getElementById("wisKopie").textContent = pupil
    ? "Gedownloade pdf’s en vermeldingen in opmerkingen bij andere leerlingen blijven bestaan."
    : "Gedownloade pdf’s blijven op je toestel staan.";
  const [n,r,c] = plan.counts;
  choice = {year,action,pupilId,versions:{...versions},counts:plan.counts,confirmation:plan.phrase};
  document.getElementById("wisJaar").textContent = year;
  document.getElementById("wisTitel").textContent = pupil ? (pupil.name || "Deze leerling") + " definitief wissen?" : "Alle leerlinggegevens van dit jaar wissen?";
  document.getElementById("wisStart").textContent = pupil ? leerlingStatusTekst(pupil) : "Dit geldt ook voor uitgeschreven leerlingen en achtergebleven registraties.";
  const parts = [n + (n===1?" leerling":" leerlingen"),r + (r===1?" registratie":" registraties"),c + (c===1?" opmerking":" opmerkingen")];
  document.getElementById("wisGevolg").textContent = "Je wist " + parts[0] + ", " + parts[1] + " en " + parts[2] + ". Je kunt dit niet ongedaan maken.";
  document.getElementById("wisWoord").textContent = plan.phrase;
  confirmText.value = "";
  submitErase.disabled = true;
  wis.showModal();
}
if (eraseUi) {
confirmText.oninput = () => { submitErase.disabled = erasing || !choice || confirmText.value.trim() !== choice.confirmation; };
cancelErase.onclick = cancelChoice;
wis.oncancel = e => { e.preventDefault(); if (!erasing) cancelChoice(); };
document.getElementById("wisKlas").onclick = () => openErase("eraseClass", null);
submitErase.onclick = async () => {
  if (!choice || erasing || !active() || !state.firebaseReady || !wis.open ||
      confirmText.value.trim() !== choice.confirmation) return;
  if (saving || pending.size || choice.year !== state.currentSchoolYear) {
    cancelChoice();
    alert("De gegevens zijn gewijzigd. Controleer je keuze opnieuw.");
    return;
  }
  const {action, ...details} = choice;
  erasing = true;
  submitErase.disabled = cancelErase.disabled = confirmText.disabled = true;
  submitErase.textContent = "Bezig met wissen…";
  try {
    const result = await call(action,details);
    if (!active() || result.erased !== true || !result.versions?.[details.year]) throw new Error();
    const planned = planErase(state, action, details.pupilId);
    if (!planned) throw new Error();
    versions = result.versions;
    Object.assign(state.schoolYearData[details.year],planned.patch);
    baseline[details.year] = structuredClone(state.schoolYearData[details.year]);
    state.editingLeerlingId = state.uitschrijfLeerlingId = null;
    document.querySelectorAll("#leerlingModal input,#uitschrijfModal input").forEach(i=>i.value="");
    document.getElementById("uitschrijfLeerlingNaam").textContent = "";
    loadSchoolYearData(details.year);
    notice("Leerlinggegevens gewist voor " + details.year + ".");
  } catch (error) {
    lock(error.code === "functions/aborted" ?
      "Een ander toestel heeft wijzigingen opgeslagen. Er is niets gewist. Open opnieuw en controleer je keuze." :
      "Wissen is niet bevestigd. Open opnieuw om de opgeslagen gegevens te controleren.");
  } finally {
    erasing = false;
    cancelErase.disabled = confirmText.disabled = false;
    submitErase.textContent = "Definitief wissen";
    cancelChoice();
  }
};
}

function bewaarOfPrint(doc,afdruk,naam){
  if(!afdruk)return doc.save(naam);
  const pdf=doc.output('blob');
  import('/zisa-bestanden.js?v=pdf3').then(m=>m.printPdf(pdf))
    .catch(()=>alert('Afdrukken lukt niet. Download het rapport en open de PDF.'));
}
