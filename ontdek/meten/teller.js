import { getApp, getApps } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-functions.js';
import { startOntdekAuth } from '../ontdek-auth.js';

let currentUser = null, currentTrial = null;
function statusTekst(pro = false) {
  if (pro) return 'PRO actief · onbeperkt afdrukken en downloaden';
  if (currentUser && currentTrial) {
    const gebruikt = Number(currentTrial.byTool?.metenbundel || 0);
    const over = Math.max(0, Number(currentTrial.toolLimit || 3) - gebruikt);
    return `${currentTrial.totalRemaining} van ${currentTrial.totalLimit} downloads over · ${over} voor Meten`;
  }
  return 'Gratis account nodig voor een PDF zonder watermerk';
}
startOntdekAuth({ onState: ({ user, pro, trial }) => {
  currentUser=user; currentTrial=trial;
  document.querySelectorAll('.ontdek-download-status').forEach(el=>{el.textContent=statusTekst(pro);});
} });
function foutmelding(error) {
  const raw=String(error?.message||error?.details||'');
  if(raw.includes('PAGE_LIMIT')) return "Deze metenbundel telt meer dan 3 pagina's. Verwijder oefeningen of kies PRO zonder paginalimiet.";
  if(raw.includes('TOOL_LIMIT')) return 'Je 3 gratis downloads voor Meten zijn opgebruikt. Je kunt blijven samenstellen en bekijken. Verder downloaden kan met PRO.';
  if(raw.includes('TOTAL_LIMIT')) return 'Je 15 gratis Ontdek-downloads zijn opgebruikt. Je kunt blijven samenstellen en bekijken. Verder downloaden kan met PRO.';
  return 'De gratis download kon niet worden gecontroleerd. Probeer het straks opnieuw.';
}
// Dezelfde zichtbare bundel houdt in dit tabblad hetzelfde nummer.
// Alleen het willekeurige nummer gaat naar de teller.
const bundelnummers = new Map();
async function bundelnummer() {
  const inhoud = document.getElementById('pages').innerHTML;
  const bytes = new TextEncoder().encode(inhoud);
  const digest = await crypto.subtle.digest('SHA-256', bytes);
  const versie = Array.from(new Uint8Array(digest)).join('-');
  if (!bundelnummers.has(versie)) bundelnummers.set(versie, crypto.randomUUID());
  return bundelnummers.get(versie);
}

async function authorizeDownload(pages) {
  if(!currentUser){window.openOntdekAuth?.('registreren');const e=new Error('Maak eerst je gratis account. Daarna kun je de leerlingbundel zonder watermerk afdrukken of als PDF opslaan.');e.code='ONTDEK_LOGIN';throw e;}
  const app=getApps().length?getApp():null;if(!app)throw new Error('De accountverbinding is nog niet klaar.');
  try{const reserve=httpsCallable(getFunctions(app,'europe-west1'),'reserveDiscoverDownload');const result=(await reserve({toolId:'metenbundel',pages,reservationKey:await bundelnummer()})).data;if (!(result?.pro || result?.reserved)) throw Error('Geen toestemming');
  currentTrial=result;document.querySelectorAll('.ontdek-download-status').forEach(el=>{el.textContent=statusTekst(Boolean(result.pro));});return result;}
  catch(error){const wrapped=new Error(foutmelding(error));wrapped.code='ONTDEK_LIMIT';throw wrapped;}
}
window.OntdekTrial={authorizeDownload};
