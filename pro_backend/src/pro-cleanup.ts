import type { Firestore } from "firebase-admin/firestore";

// Alleen een beoordeling. Geen uitvoermodus, mail, accountwijziging of toegang tot bordinhoud.
const DAY = 86_400_000;
// Bewaarbuffer vanaf het einde van de laatste licentie. Nooit een recht op toegang of een betaalopdracht.
export const DATA_HOLD_DAYS = 60;
const RETURN_DAYS = 30;
const QR_WINDOW = 7 * 3_600_000;

type Row = Record<string, any>;
const text = (value: unknown) => typeof value === "string" ? value.trim() : "";
const email = (value: unknown) => text(value).toLowerCase();
function millis(t: any): number {
  const ms = t?.toMillis?.();
  return Number.isFinite(ms) && ms > 0 ? ms : 0;
}

type Evidence = {
  instruction?: "return" | "erase";
  verified?: boolean;
  endedAt?: number;
  handoverConfirmed?: boolean;
  incidentResolved?: boolean;
  materialSeparated?: boolean;
  qrMerged?: boolean;
  recoveryTested?: boolean;
};

// Alleen voor de beoordeling van afgesloten historische kopieën. Het werkbord valt hier nooit onder.
export function legacyReview(now: number, proof: Evidence & {
  ownerVerified?: boolean; matchedToBoard?: boolean; notifiedAt?: number;
  recoveryTestedAt?: number; clearanceAt?: number;
} = {}) {
  if (!proof.incidentResolved) return "incidentReview";
  if (!proof.ownerVerified || !proof.matchedToBoard) return "ownershipNeeded";
  if (!proof.qrMerged || !proof.materialSeparated || !proof.recoveryTested) return "preserveCopies";
  const start = Math.max(proof.notifiedAt ?? NaN, proof.recoveryTestedAt ?? NaN, proof.clearanceAt ?? NaN);
  if (!Number.isFinite(start) || start <= 0 || !Number.isFinite(now) || start > now) return "waitingForApproval";
  return now - start < RETURN_DAYS * DAY ? "recoveryWindow" : "manualReview";
}

// Afloop van een betaalde licentie is nooit bewijs van het einde van een schoolopdracht.
// Er is nog geen vertrouwde bron voor deze bevestigingen. Een ontbrekend bewijs blokkeert.
export function schoolReview(now: number, proof: Evidence = {}) {
  const end = proof.endedAt;
  if (!proof.verified || !end || end < 0 || !Number.isFinite(now) || !Number.isFinite(end) || end > now ||
      !["return", "erase"].includes(proof.instruction || "")) return "instructionNeeded";
  if (!proof.incidentResolved) return "incidentReview";
  if (!proof.qrMerged || !proof.materialSeparated || !proof.recoveryTested) return "preserveCopies";
  if (proof.instruction === "return" && !proof.handoverConfirmed) return "returnPending";
  return now - end >= RETURN_DAYS * DAY ? "manualReviewDue" : "manualReview";
}

type Snapshot = { licenses: Row[]; orders: Row[]; requests: Row[]; owners: Set<string> };
export function inspectLicenses(now: number, input: Snapshot, states?: Map<string,string>) {
  if (!Number.isFinite(now)) throw new Error("Ongeldig controletijdstip");
  const groups = new Map<string, Row[]>();
  const byEmail = new Map<string, Set<string>>();
  const byCode = new Map<string, Set<string>>();
  const unknown = new Set<string>();
  const pendingCodes = new Set<string>();
  const pendingEmails = new Set<string>();
  let incompleteRows = 0;
  let incompleteRequests = 0;
  function link(index: Map<string, Set<string>>, key: string, uid: string) {
    if (!key) return;
    if (!index.has(key)) index.set(key, new Set());
    index.get(key)!.add(uid);
  }
  for (const row of input.licenses) {
    const uid = text(row.uid), address = email(row.email);
    if (!uid) {
      incompleteRows++;
      if (address) unknown.add(address);
      continue;
    }
    link(byEmail, address, uid);
    link(byCode, text(row.code), uid);
    if (!groups.has(uid)) groups.set(uid, []);
    groups.get(uid)!.push(row);
  }
  for (const row of input.orders) {
    if (!["koop", "monthly", "wachtlijst", "school"].includes(row.source)) continue;
    if (!["open", "pending", "in_afwachting", "authorized"].includes(text(row.status).toLowerCase())) continue;
    if (email(row.email)) pendingEmails.add(email(row.email));
    else incompleteRequests++;
  }
  for (const row of input.requests) {
    if (row.status !== "in_afwachting") continue;
    const codes = Array.isArray(row.renewLicenseCodes) ? row.renewLicenseCodes.map(text).filter(Boolean) : [];
    const addresses = Array.isArray(row.newTeacherEmails) ? row.newTeacherEmails.map(email).filter(Boolean) : [];
    if (!codes.length && !addresses.length) incompleteRequests++;
    codes.forEach((c: string) => pendingCodes.add(c));
    addresses.forEach((a: string) => pendingEmails.add(a));
  }
  const counts = { owner: 0, active: 0, dueWithin30: 0, dueWithin7: 0, unclear: 0,
    pending: 0, dataHold: 0, schoolReviewNeeded: 0 };
  for (const [uid, rows] of groups) {
    const addresses = new Set(rows.map(r => email(r.email)));
    if (rows.some(r => input.owners.has(email(r.email)))) { counts.owner++; states?.set(uid,"owner"); continue; }
    const latest = rows.reduce((v,r) => Math.max(v, millis(r.expiresAt)), 0);
    if (addresses.size !== 1 || rows.some(r =>
      !email(r.email) || unknown.has(email(r.email)) || byEmail.get(email(r.email))?.size !== 1 ||
      !millis(r.expiresAt) || (text(r.code) && byCode.get(text(r.code))?.size !== 1) ||
      (text(r.productId) && !["zisa-pro-maand","zisa-pro-jaarlijks"].includes(r.productId)) ||
      (text(r.entitlement) && r.entitlement !== "zisa-pro-1y") ||
      (!text(r.entitlement) && !text(r.productId)) ||
      !["active","actief","expired","verlopen"].includes(text(r.status).toLowerCase()) ||
      (millis(r.expiresAt) > now && !["active","actief"].includes(text(r.status).toLowerCase()))
    )) { counts.unclear++; states?.set(uid,"unclear"); continue; }
    if (latest > now) {
      counts.active++; states?.set(uid,"active");
      if (latest - now <= 30 * DAY) counts.dueWithin30++;
      if (latest - now <= 7 * DAY) counts.dueWithin7++;
      continue;
    }
    if (rows.some(r => pendingEmails.has(email(r.email)) || pendingCodes.has(text(r.code)))) {
      counts.pending++; states?.set(uid,"pending"); continue;
    }
    if (now - latest < DATA_HOLD_DAYS * DAY) { counts.dataHold++; states?.set(uid,"dataHold"); continue; }
    // Na de buffer uitsluitend een vraag tot beoordeling. Geen automatische schoolinstructie.
    counts.schoolReviewNeeded++; states?.set(uid,"schoolReviewNeeded");
  }
  return { counts, incompleteRows, incompleteRequests };
}

type Sources = { licenses: string[]; orders: string[]; renewals: string; owners: Set<string> };

// Vraag alleen de velden op die nodig zijn. Geen leerlingen, opmerkingen, prenten of facturen.
// De lijsten worden niet opgeslagen. Eén mislukte bron maakt de hele controle onvolledig.
export async function inspectProCleanup(db: Firestore, now: number, sources: Sources) {
  const licenses: Row[] = [], orders: Row[] = [];
  for (const name of sources.licenses) {
    const snap = await db.collection(name).select("uid","email","code","productId","entitlement","expiresAt","status").get();
    for (const doc of snap.docs) licenses.push({ ...doc.data(), code: text(doc.get("code")) || doc.id });
  }
  for (const name of sources.orders) {
    const snap = await db.collection(name).where("status","in",["open","pending","in_afwachting","authorized"])
      .select("source","email","status").get();
    for (const doc of snap.docs) orders.push(doc.data());
  }
  const pending = await db.collection(sources.renewals).where("status","==","in_afwachting")
    .select("status","renewLicenseCodes","newTeacherEmails").get();
  const states = new Map<string,string>();
  const result = inspectLicenses(now, { licenses, orders, requests: pending.docs.map(d=>d.data()), owners:sources.owners }, states);
  const boards = await inspectBoards(db,states,!!(result.incompleteRows || result.incompleteRequests));
  const homework = await inspectHomework(db, now, states, !!(result.incompleteRows || result.incompleteRequests));
  // Tel de oude afgeschermde documenten afzonderlijk. Ook een verlopen licentie is geen vrijgave.
  const legacy = await db.collection("klasbord_shared").count().get();
  const sessions = await db.collection("proBordSessies").where("open","==",true).select("start").get();
  let activeQR = 0, checkQR = 0;
  for (const doc of sessions.docs) {
    const start = millis(doc.get("start"));
    if (!start || start > now || start + QR_WINDOW <= now) checkQR++;
    else activeQR++;
  }
  // Inclusief verweesde en gesloten schermen. Geen inhoud of technische sleutels in het rapport.
  const screens = await db.collectionGroup("scherm").select().get();
  const open = new Set(sessions.docs.map(d => d.id));
  let detachedScreens = 0;
  for (const d of screens.docs) {
    const path = d.ref.path.split("/");
    if (path.length === 4 && path[0] === "proBordSessies" && path[2] === "scherm" && !open.has(path[1])) detachedScreens++;
  }
  return { mode:"review-only", ...result, homework, boards, legacyProtected:legacy.data().count,
    legacyGate: legacyReview(now), expiredGate: schoolReview(now),
    activeQR, checkQR, detachedScreens, changes:0, messages:0 };
}

// PRO Huistaken. Nooit leerlingvelden opvragen. De melding voor de leerkracht gebruikt
// apart de gegevens die al geladen zijn in de tool. Hier tellen we alleen documenten.
export async function inspectHomework(db: Firestore, now: number,
    states: Map<string,string>, uncertain: boolean) {
  const local = new Intl.DateTimeFormat("en-GB",{timeZone:"Europe/Brussels",year:"numeric",month:"2-digit"});
  const part = local.formatToParts(now);
  const current = Number(part.find(p=>p.type==="year")!.value)
    - Number(Number(part.find(p=>p.type==="month")!.value)<9);
  const counts = {accounts:0, yearDocuments:0, previousYearDocuments:0, olderDocuments:0,
    active:0, owner:0, pending:0, dataHold:0, schoolReviewNeeded:0, unclear:0, incomplete:0};
  const roots = await db.collection("pro_huistaken").listDocuments();
  for(const ref of roots) {
    counts.accounts++;
    const [meta, years] = await Promise.all([
      db.getAll(ref,{fieldMask:["currentSchoolYear","schoolYears"]}).then(a=>a[0]),
      ref.collection("schoolYears").select().get()
    ]);
    const ids = years.docs.map(d=>d.id);
    counts.yearDocuments+=ids.length;
    const listed=meta.get("schoolYears");
    if(!meta.exists || !Array.isArray(listed) || !listed.length || listed.length>2 ||
       listed.length!==ids.length || !ids.includes(meta.get("currentSchoolYear")) ||
       ids.some(id=>!listed.includes(id)||!/^\d{4}-\d{4}$/.test(id)||
         Number(id.slice(5))!==Number(id.slice(0,4))+1)) {
      counts.incomplete++;
      continue;
    }
    for(const id of ids){
      const offset=current-Number(id.slice(0,4));
      if(offset===1) counts.previousYearDocuments++;
      if(offset>1) counts.olderDocuments++;
    }
    const state=states.get(ref.id);
    if(state==="active" || state==="owner" || state==="pending") counts[state]++;
    else if(!uncertain && (state==="dataHold" || state==="schoolReviewNeeded")) counts[state]++;
    else counts.unclear++;
  }
  return counts;
}

// PRO-takenborden. Alleen technische documentinformatie, nooit namen of bordinhoud.
// De ouderdom van een document zegt niets over de leeftijd van de leerlinggegevens.
export async function inspectBoards(db: Firestore, states: Map<string,string>, uncertain: boolean) {
  const counts = {klasbord:0, kindbord:0, unknownType:0, accounts:0, active:0, owner:0,
    pending:0, dataHold:0, schoolReviewNeeded:0, unclear:0, missingIndex:0};
  const owners = new Set<string>(), indexed = new Set<string>();
  const docs = await db.collectionGroup("bordenV2").select().get();
  for (const doc of docs.docs) {
    const path = doc.ref.path.split("/");
    if (path.length!==4 || path[0]!=="klasbord" || path[2]!=="bordenV2") continue;
    const [,uid,,key] = path;
    if (key==="_meta") { indexed.add(uid); continue; }
    owners.add(uid);
    if (/^klas_.+/.test(key)) counts.klasbord++;
    else if (/^kind_.+/.test(key)) counts.kindbord++;
    else counts.unknownType++;
  }
  for(const uid of owners) {
    counts.accounts++;
    if(!indexed.has(uid)) { counts.missingIndex++; counts.unclear++; continue; }
    const s = states.get(uid);
    if(s==="owner" || s==="active" || s==="pending") counts[s]++;
    else if(!uncertain && (s==="dataHold" || s==="schoolReviewNeeded")) counts[s]++;
    else counts.unclear++;
  }
  return counts;
}
