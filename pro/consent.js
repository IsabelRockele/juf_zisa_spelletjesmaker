import {getApp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {getFirestore,doc,getDoc,setDoc,serverTimestamp} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import {getAuth} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const versie = "3.0";
let actief;

// Alleen in deze browser. Bewaar geen toegangstoken, naam of e-mailadres.
const sleutel = 'zisa-pro-privacy-uitstel';
async function uitstelVoor(user) {
  let start;
  try { start = (await user.getIdTokenResult()).authTime; } catch {}
  start ||= user.metadata?.lastSignInTime;
  if (!start) return null;
  const tekst = JSON.stringify([versie, user.uid, start]);
  let waarde;
  try {
    const hash = await crypto.subtle.digest('SHA-256', new TextEncoder().encode(tekst));
    waarde = Array.from(new Uint8Array(hash), b => b.toString(16).padStart(2,'0')).join('');
  } catch { return null; }
  const opslag = ['localStorage','sessionStorage'];
  return {
    gekozen() {
      return opslag.some(soort => {
        try { return window[soort].getItem(sleutel) === waarde; } catch { return false; }
      });
    },
    bewaar() {
      for (const soort of opslag) {
        try { window[soort].setItem(sleutel, waarde); return; } catch {}
      }
    },
    vergeet() {
      for (const soort of opslag) {
        try {
          const s = window[soort];
          if (s.getItem(sleutel) === waarde) s.removeItem(sleutel);
        } catch {}
      }
    }
  };
}

function melding(){
 const d=document.createElement('dialog');
 d.id='pro-bericht';
 d.setAttribute('aria-labelledby','melding-titel');
 d.innerHTML=`<div class="pv-logo"><header><img class="zebra" src="../start_afbeeldingen/zisa.png" alt=""><div class="woord" aria-label="Zisa Tools"><img src="https://zisa-startprenten.pages.dev/1-Z-voor.webp" alt=""><img src="https://zisa-startprenten.pages.dev/2-i-voor.webp" alt=""><img src="https://zisa-startprenten.pages.dev/3-s-voor.webp" alt=""><img src="https://zisa-startprenten.pages.dev/4-a-voor.webp" alt=""><img src="https://zisa-startprenten.pages.dev/5-T-voor.webp" alt=""><img src="https://zisa-startprenten.pages.dev/6-o-voor.webp" alt=""><img src="https://zisa-startprenten.pages.dev/7-o-voor.webp" alt=""><img src="https://zisa-startprenten.pages.dev/8-l-voor.webp" alt=""><img src="https://zisa-startprenten.pages.dev/9-s-voor.webp" alt=""></div><span>PRO · ${versie}</span></header></div>
 <div class="pv-balk"><h2 id="melding-titel">Je privacy in PRO</h2>Ik heb de privacyverklaring bijgewerkt. Je hoeft niets goed te keuren.</div>
 <p>Je kiest zelf welke tools je gebruikt. De uitleg over klasgegevens geldt alleen als je met die gegevens werkt.</p>
 <a href="./privacy.html?v=${versie}" target="_blank" rel="noopener">Lees de privacyverklaring · versie ${versie} ↗</a>
 <p class="pv-klein">Met ‘Gezien en verder’ onthoudt PRO dat je dit bericht zag. Kies je ‘Niet nu’, dan zie je dit bericht pas weer als je je afmeldt en opnieuw aanmeldt. De verklaring staat ook onder Account.</p>
 <div role="alert"></div><div class="pv-knoppen"><button type="button">Niet nu</button><button type="button">Gezien en verder</button></div>`;
 document.body.append(d);
 return d;
}

export function sluitBijAccountwissel(uid) {
  if (actief && actief.uid !== uid) {
    actief.uitstel?.vergeet();
    actief.close?.();
    actief = undefined;
  }
}

// Alleen na de bestaande aanmeldings-, abonnements- en toestelcontrole.
export async function toonPrivacyBijStart(user) {
  const uid = user?.uid;
  if (!uid || getAuth().currentUser?.uid !== uid || actief?.uid === uid) return;
  sluitBijAccountwissel(uid);
  const sessie = actief = {uid};
  const geldig = () => actief === sessie && getAuth().currentUser?.uid === uid;
  const uitstel = sessie.uitstel = await uitstelVoor(user);
  if (!geldig() || uitstel?.gekozen()) return;
  const ref = doc(getFirestore(getApp()), 'users', uid, 'consent', 'privacy-'+versie.replaceAll('.', '-'));
  let timer;
  try {
    const snap = await Promise.race([getDoc(ref), new Promise(resolve => {
      timer = setTimeout(() => resolve(null), 8000);
    })]);
    // Bij een onzekere lezing blijft PRO bruikbaar. Volgende start opnieuw controleren.
    if (!snap || !geldig() || uitstel?.gekozen()) return;
    if (snap.exists() && snap.data().version === versie && snap.data().seen === true) return;
  } catch {
    return;
  } finally {
    clearTimeout(timer);
  }
  const d = melding();
  const [later, verder] = d.querySelectorAll('button');
  const status = d.querySelector('[role=alert]');
  function controleerUitstel() {
    if (uitstel?.gekozen()) sluit();
  }
  window.addEventListener('storage', controleerUitstel);
  window.addEventListener('pageshow', controleerUitstel);
  function sluit() {
    window.removeEventListener('storage', controleerUitstel);
    window.removeEventListener('pageshow', controleerUitstel);
    clearTimeout(timer);
    d.close();
    d.remove();
  }
  sessie.close = sluit;
  d.oncancel = e => { e.preventDefault(); sluit(); };
  later.onclick = () => {
    if (geldig() && !verder.disabled) uitstel?.bewaar();
    sluit();
  };
  verder.onclick = async () => {
    if (!geldig()) return sluit();
    if (verder.disabled) return;
    verder.disabled = true;
    verder.textContent = 'Even bewaren…';
    later.textContent = 'Sluiten';
    status.textContent = '';
    timer = setTimeout(() => {
      status.textContent = 'Nog geen bevestiging. Je kunt dit venster sluiten en verder werken. PRO probeert je keuze nog te bewaren.';
      verder.textContent = 'Wachten op verbinding';
      later.focus();
    }, 5000);
    try {
      await setDoc(ref, {version:versie, seen:true, timestamp:serverTimestamp()});
      if (d.isConnected) sluit();
    } catch {
      if (!d.isConnected) return;
      status.textContent = 'Bewaren lukt even niet. Probeer opnieuw of sluit dit venster om verder te werken.';
      verder.disabled = false;
      verder.textContent = 'Opnieuw proberen';
      later.textContent = 'Niet nu';
    } finally {
      clearTimeout(timer);
    }
  };
  d.tabIndex = -1;
  d.showModal();
  d.focus();
}
