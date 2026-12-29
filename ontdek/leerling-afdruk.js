// Ontdek gebruikt voor afdrukken dezelfde leerling-PDF, inclusief de bestaande
// account-, pagina- en tegoedcontrole. De browserafdruk van de preview blijft dicht.
import { shortcuts } from '../zisa-bestanden.js?v=10';

const bron = document.querySelector('script[data-leerling-pdf]').dataset.leerlingPdf;
function installeer() {
  const oud = document.querySelector('button.zt-print.zt-pro-only, #printPdf.zt-pro-only');
  const bronnen = [...document.querySelectorAll(bron)];
  if (!oud || !bronnen.length) return false;

  // De bestaande downloadknoppen blijven op hun plaats. Neem alleen de
  // afdrukknop uit de standaardkeuze, zonder oplossingsbladen of PNG.
  const houder = document.createElement('div');
  const zichtbaar = bronnen.filter(knop => !knop.classList.contains('zt-relay'));
  shortcuts(houder, bron, { local: true });
  for (const knop of zichtbaar) {
    knop.classList.remove('zt-relay');
    knop.removeAttribute('aria-hidden');
    knop.removeAttribute('tabindex');
  }
  const afdrukken = houder.querySelector('.zt-print');
  if (!afdrukken) return false;
  afdrukken.title = 'Hetzelfde werkblad downloaden en afdrukken telt één keer.';
  if (oud.classList.contains('print-btn')) afdrukken.classList.add('print-btn');
  oud.before(afdrukken);
  // Sommige tools werken de oorspronkelijke knop bij na een wijziging.
  oud.style.setProperty('display', 'none', 'important');
  oud.setAttribute('aria-hidden', 'true');
  oud.tabIndex = -1;
  return true;
}

// De gedeelde werkbalk wordt na het laden van de tool opgebouwd.
if (!installeer()) {
  const observer = new MutationObserver(() => {
    if (installeer()) observer.disconnect();
  });
  observer.observe(document.body, { childList: true, subtree: true, attributes: true, attributeFilter: ['class'] });
}
