import {afmelden} from './school-sessie.mjs';
// auth-check.js
// Dit script controleert of een collega is ingelogd op de gratis Spelgenerator.
// Als niet ingelogd → automatisch doorsturen naar login_collega.html
// Als wel ingelogd → app blijft beschikbaar + uitlog- en wachtwoord-wijzigen knoppen in sidebar

import { initializeApp,getApps } from "https://www.gstatic.com/firebasejs/12.12.1/firebase-app.js";
import {
  getAuth,
  onAuthStateChanged,
  signOut,

} from "https://www.gstatic.com/firebasejs/12.12.1/firebase-auth.js";

// Firebase configuratie voor zisa-collegas
const firebaseConfig = {
  apiKey: "AIzaSyCYkB9CSNahs1UNv9pduNC7TTsj0LNNHSU",
  authDomain: "zisa-collegas.firebaseapp.com",
  projectId: "zisa-collegas",
  storageBucket: "zisa-collegas.firebasestorage.app",
  messagingSenderId: "1029178227426",
  appId: "1:1029178227426:web:cb21cf199072c44b30bcbb"
};

const app = getApps().find(a=>a.name==='[DEFAULT]')||initializeApp(firebaseConfig);
const auth = getAuth(app);

// Behoud de standaard duurzame opslag van getAuth op alle gratis pagina's.
// Opnieuw overschakelen naar localStorage kan andere open vensters uitloggen.

// Verberg pagina-inhoud tot login-check klaar is (voorkomt flits van content)
document.documentElement.style.visibility = 'hidden';

let currentUser = null;

// Veilige voorbeeldmodus voor VS Code Live Server.
// Alleen lokale adressen slaan de login over; online blijft login verplicht.
const isLocalPreview = ['localhost', '127.0.0.1', '[::1]'].includes(window.location.hostname);
if (isLocalPreview) {
  document.documentElement.style.visibility = 'visible';
  document.documentElement.dataset.previewMode = 'local';
}

onAuthStateChanged(auth, (user) => {
  if (isLocalPreview) return;
  if (!user) {
    // Niet ingelogd → naar login
    window.location.replace("login_collega.html");
  } else {
    // Wel ingelogd → toon pagina + voeg knoppen toe aan sidebar
    currentUser = user;
    const eigenAccount = () => auth.currentUser?.email?.toLowerCase() === 'isabel.rockele@bsdelinde.net';
    if (!eigenAccount()) {
      import('./zisa-bezoekers.js').then(() => window.startZisaBezoekers('gratis', { exclude: eigenAccount }));
    }
    document.documentElement.style.visibility = 'visible';
    addSidebarButtons();
  }
});

function addSidebarButtons() {
  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', insertButtons);
  } else {
    insertButtons();
  }
}

function insertButtons() {
  document.getElementById('zisa-mijn-statistieken')?.remove();
  if (currentUser?.email?.toLowerCase() === 'isabel.rockele@bsdelinde.net') {
    const sidebar = document.querySelector('.sidebar');
    if (sidebar) {
      const statisticsLink = document.createElement('a');
      statisticsLink.id = 'zisa-mijn-statistieken';
      statisticsLink.href = new URL('./mijn-statistieken.html', import.meta.url).href;
      statisticsLink.textContent = '📊 Mijn statistieken';
      statisticsLink.style.cssText = 'display:block;width:100%;padding:12px 10px;margin:10px 0;background:#ffcf56;color:#2a2a2a;border-radius:10px;text-align:center;text-decoration:none;font-weight:bold;';
      const logo = sidebar.querySelector('.sidebar-logo');
      if (logo) logo.after(statisticsLink);
      else sidebar.prepend(statisticsLink);
    }
  }

  const sidebarHelp = document.querySelector('.sidebar-help');
  if (!sidebarHelp) return;

  // Container voor de twee knoppen
  const accountContainer = document.createElement('div');
  accountContainer.style.marginTop = '8px';
  accountContainer.style.width = '100%';
  accountContainer.style.display = 'flex';
  accountContainer.style.flexDirection = 'column';
  accountContainer.style.gap = '6px';

  const logoutBtn = createSidebarButton('Uitloggen', async () => {
    if(!confirm('Wil je afmelden bij Schooltools en Zisa’s Tools?'))return;
    await afmelden();
    try{await signOut(auth)}finally{location.replace('https://isabelrockele.github.io/opvolging_huistaken/zisa-start.html?stap=afmelden')}
  });
  accountContainer.appendChild(logoutBtn);
  sidebarHelp.appendChild(accountContainer);
}
function createSidebarButton(label, onClick, accent = false) {
  const btn = document.createElement('button');
  btn.innerHTML = label;

  // Basis-stijl
  const baseColor = accent ? '#ffcf56' : '#ddd';
  const baseBorder = accent ? '#7a6020' : '#555';
  const baseBg = accent ? 'rgba(255, 207, 86, 0.08)' : '#383838';
  const hoverBg = accent ? 'rgba(255, 207, 86, 0.18)' : '#484848';
  const hoverColor = accent ? '#ffcf56' : '#fff';

  btn.style.cssText = `
    width: 100%;
    background: ${baseBg};
    color: ${baseColor};
    border: 1px solid ${baseBorder};
    border-radius: 10px;
    padding: 9px 10px;
    font-family: inherit;
    font-size: 0.78rem;
    font-weight: bold;
    cursor: pointer;
    transition: background 0.2s, color 0.2s, border-color 0.2s;
  `;
  btn.addEventListener('mouseenter', () => {
    btn.style.background = hoverBg;
    btn.style.color = hoverColor;
  });
  btn.addEventListener('mouseleave', () => {
    btn.style.background = baseBg;
    btn.style.color = baseColor;
  });
  btn.addEventListener('click', onClick);
  return btn;
}