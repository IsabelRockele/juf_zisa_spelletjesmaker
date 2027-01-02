import { RekenmixPDF } from '../../dagelijkse-kost/pdf.js?v=wo8';
import { printPdf } from '../../zisa-bestanden.js?v=8';
import { getApp, getApps } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-functions.js';
import { startOntdekAuth } from '../ontdek-auth.js';

let currentUser = null;
let currentTrial = null;
const discoverToolId = 'dagelijkse-kost';
const discoverToolNaam = 'Dagelijkse Kost';

function updateQuota(pro = false, trial = currentTrial) {
  const tool = document.getElementById('ontdek-quota-tool');
  const total = document.getElementById('ontdek-quota-total');
  if (!tool || !total) return;
  if (pro) {
    tool.textContent = `${discoverToolNaam}: PRO · onbeperkt`;
    total.textContent = 'Totaal: PRO · onbeperkt';
    return;
  }
  if (!currentUser || !trial) {
    tool.textContent = `${discoverToolNaam}: aanmelden om je teller te zien`;
    total.textContent = 'Totaal: aanmelden om je teller te zien';
    return;
  }
  const gebruikt = Number(trial.byTool?.[discoverToolId] || 0);
  const toolOver = Math.max(0, Number(trial.toolLimit || 3) - gebruikt);
  tool.textContent = `${discoverToolNaam}: ${toolOver} van ${trial.toolLimit || 3} PDF-downloads over`;
  total.textContent = `Totaal: ${trial.totalRemaining} van ${trial.totalLimit} Ontdek-downloads over`;
}

function toonDownloadMelding(trial) {
  document.querySelector('.ontdek-download-toast')?.remove();
  const gebruikt = Number(trial.byTool?.[discoverToolId] || 0);
  const toolOver = Math.max(0, Number(trial.toolLimit || 3) - gebruikt);
  const toast = document.createElement('div');
  toast.className = 'ontdek-download-toast';
  toast.textContent = `PDF-download toegestaan · nog ${toolOver} van ${trial.toolLimit || 3} voor ${discoverToolNaam} · nog ${trial.totalRemaining} van ${trial.totalLimit} in totaal`;
  document.body.appendChild(toast);
  setTimeout(() => toast.remove(), 6500);
}

startOntdekAuth({
  onState: ({ user, pro, trial }) => {
    currentUser = user;
    document.getElementById('proeflogin').hidden=!!user;
    currentTrial = trial;
    updateQuota(pro, trial);
    const info = document.querySelector('.ontdek-download-uitleg');
    if (!info) return;
    if (pro) info.textContent = 'PRO actief · onbeperkt downloaden';
    else if (user && trial) info.textContent = `PDF zonder watermerk · ${trial.totalRemaining} van ${trial.totalLimit} downloads over`;
    else info.textContent = 'PDF zonder watermerk · gratis account nodig';
  },
});

function meldingUitFout(error) {
  const raw = String(error?.message || error?.details || '');
  if (raw.includes('PAGE_LIMIT')) return 'Je bundel telt meer dan 3 pagina’s. Verwijder enkele oefeningen en probeer opnieuw.';
  if (raw.includes('TOOL_LIMIT')) return `Je hebt je 3 gratis downloads voor ${discoverToolNaam} gebruikt. Verder downloaden kan met PRO.`;
  if (raw.includes('TOTAL_LIMIT')) return 'Je hebt je 15 gratis Ontdek-downloads gebruikt. Verder downloaden kan met PRO.';
  return 'De gratis download kon niet worden gecontroleerd. Probeer het straks opnieuw.';
}

async function authorizeDownload(pages,reservationKey) {
  if (!currentUser) {
    window.openOntdekAuth?.('registreren');
    const error = new Error('Maak eerst je gratis account. Daarna kun je de PDF zonder watermerk downloaden.');
    error.code = 'ONTDEK_LOGIN';
    throw error;
  }

  const app = getApps().length ? getApp() : null;
  if (!app) throw new Error('De accountverbinding is nog niet klaar.');
  const reserve = httpsCallable(getFunctions(app, 'europe-west1'), 'reserveDiscoverDownload');
  try {
    const result = (await reserve({ toolId: discoverToolId, pages, reservationKey })).data;
    currentTrial = result;
    updateQuota(Boolean(result.pro), result);
    const info = document.querySelector('.ontdek-download-uitleg');
    if (info && !result.pro) info.textContent = `PDF zonder watermerk · ${result.totalRemaining} van ${result.totalLimit} downloads over`;
    if (!result.pro) toonDownloadMelding(result);
    return result;
  } catch (error) {
    const wrapped = new Error(meldingUitFout(error));
    wrapped.code = 'ONTDEK_LIMIT';
    throw wrapped;
  }
}


const printKnop=document.getElementById('print');
const pages=document.getElementById('pages');
const login=document.getElementById('proeflogin');
login.onclick=()=>window.openOntdekAuth?.('registreren');
let bezig=false, vorige=null;
printKnop.onclick=()=>uitvoeren(false);
window.zisaPrintMix=()=>uitvoeren(true);
window.dispatchEvent(new Event('zisa-mix-ready'));
async function uitvoeren(afdrukken){
  if(bezig||printKnop.disabled||!state.blocks.length)return;
  bezig=true;
  const main=document.querySelector('main');
  try{
    await document.fonts.ready;
    render();
    const aantal=pages.childElementCount;
    if(aantal>3)return alert('Je bundel telt '+aantal+' pagina’s. Verwijder oefeningen tot er maximaal 3 pagina’s zijn.');
    if(!currentUser)return login.click();
    main.inert=true;
    document.querySelector('header').inert=true;
    const versie=JSON.stringify(state);
    if(vorige?.versie!==versie||vorige.uid!==currentUser.uid)
      vorige={versie,uid:currentUser.uid,key:crypto.randomUUID()};
    await authorizeDownload(aantal,vorige.key);
    if(versie!==JSON.stringify(state)||aantal!==pages.childElementCount||vorige.uid!==currentUser?.uid)return;
    await RekenmixPDF.download('sheet',null,afdrukken ? printPdf : null);
    // Dezelfde bundel behoudt zijn nummer voor de andere uitvoerkeuze.
  }catch(e){if(e.code!=='ONTDEK_LOGIN')alert(e.message)}
  finally{bezig=false;main.inert=false;document.querySelector('header').inert=false}
};
