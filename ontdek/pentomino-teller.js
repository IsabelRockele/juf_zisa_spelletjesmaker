import { getApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getFunctions, httpsCallable } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-functions.js';
import { startOntdekAuth } from './ontdek-auth.js';

const reserve = httpsCallable(getFunctions(getApp(), 'europe-west1'), 'reserveDiscoverDownload');
const uitleg = document.createElement('p');
uitleg.className = 'screenOnly';
uitleg.setAttribute('role','status');
document.getElementById('maker').prepend(uitleg);
let account;
function toon(state) {
  account = state;
  const { user, trial, pro } = state;
  if (pro) { uitleg.textContent = 'PRO · onbeperkt afdrukken'; return; }
  const over = trial ? Math.max(0, Math.min(trial.totalRemaining,
    trial.toolLimit - (trial.byTool?.pentomino || 0))) : null;
  const status = !user ? 'Meld je aan om af te drukken.' :
    over === 0 ? 'Gratis downloads opgebruikt. Je kunt verder spelen en uitproberen.' :
    over === null ? 'Teller niet beschikbaar.' :
    'Nog ' + over + ' voor Pentomino en ' + trial.totalRemaining + ' in totaal.';
  uitleg.textContent = status + ' Het openen van het afdrukvenster telt als één download, ook als je annuleert.';
}
startOntdekAuth({onState: toon});

export async function toestaan(pages) {
  if (!account) { alert('De accountcontrole loopt nog. Probeer het zo opnieuw.'); return false; }
  if (!account.user) { window.openOntdekAuth('aanmelden'); return false; }
  const user = account.user;
  try {
    const { data } = await reserve({ toolId:'pentomino', pages });
    if (user !== account.user || !(data?.pro || data?.reserved)) return false;
    toon({user, trial:data, pro:data.pro});
    return true;
  } catch (error) {
    const limit = /TOTAL_LIMIT|TOOL_LIMIT/.test(error.message);
    alert(limit ? 'Gratis downloads opgebruikt. Je kunt verder spelen en uitproberen.' :
      'De afdruk kon niet worden gecontroleerd. Probeer het straks opnieuw.');
    return false;
  }
}
