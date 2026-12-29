// Alleen de wachtmelding. Deze module verleent geen toegang en leest geen accountgegevens.
export function wachtkaart(bezig, doel) {
  if (self !== top || !bezig()) return;
  const root = document.documentElement;
  let host, observer, limiet;
  function sluit() {
    clearTimeout(start);
    clearTimeout(limiet);
    observer?.disconnect();
    host?.remove();
    window.removeEventListener('pagehide', sluit);
  }
  const start = setTimeout(() => {
    if (!bezig() || document.querySelector('dialog[open], [data-pro-wachtkaart]')) return sluit();
    host = document.createElement('div');
    host.hidden = true;
    host.setAttribute('data-pro-wachtkaart', '');
    const shadow = host.attachShadow({mode:'open'});
    const style = document.createElement('link');
    style.rel = 'stylesheet';
    style.href = new URL('./wachten.css', import.meta.url).href;
    const panel = document.createElement('section');
    panel.id = 'pro-controle';
    panel.setAttribute('role','status');
    const message = document.createElement('p');
    message.textContent = 'We controleren je PRO-toegang.';
    // Alleen de vormgeving bij het wisselen tussen twee Pro-MAB-schermen.
    const internMab = url => url.origin === location.origin &&
      /^\/pro\/(keuze-hulpschema|handelend-tot20|plus100|min100|Tot_1000)\.html$/.test(url.pathname);
    if (internMab(location) && document.referrer && internMab(new URL(document.referrer))) {
      panel.part.add('mab-controle');
      message.part.add('mab-melding');
    }
    panel.append(message);
    style.onload = () => {
      if (!bezig() || document.querySelector('dialog[open]')) return sluit();
      host.hidden = false;
    };
    style.onerror = sluit;
    shadow.append(style,panel);
    // De oorspronkelijke melding blijft bruikbaar als de opmaak niet laadt.
    limiet = setTimeout(sluit,12000);
    root.append(host);
    if (doel) {
      observer = new MutationObserver(() => {
        if (!bezig() || document.querySelector('dialog[open]')) sluit();
      });
      observer.observe(doel, {childList:true, attributes:true, subtree:true, characterData:true});
    }
  }, 300);
  window.addEventListener('pagehide', sluit, {once:true});
  return sluit;
}
