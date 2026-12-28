// Koppel een apart geopend spel uitsluitend aan het overzicht dat het opende.
// Laat de browser de bestaande target, noopener en vensterafmetingen afhandelen.
(() => {
  if (self !== top || !window.BroadcastChannel || !crypto.randomUUID) return;
  const key = 'zisaVenster';
  const channel = id => new BroadcastChannel('zisa-overzicht-' + id);
  const menu = /^\/(?:index\.html|(?:ontdek|pro)\/app\.html)?$/;
  const gewoneKlik = e => !e.defaultPrevented && e.button === 0 && !e.ctrlKey && !e.metaKey && !e.altKey && !e.shiftKey;
  if (menu.test(location.pathname)) {
    const id = crypto.randomUUID();
    const tools = new Map();
    const bus = channel(id);
    document.addEventListener('click', e => {
      if (!gewoneKlik(e) || e.target.closest('.favorite-toggle')) return;
      const link = e.target.closest('a.img-link[target="_blank"]');
      const panel = link?.closest('.section-panel');
      if (!panel || panel.id.startsWith('panel-klas') || link.origin !== location.origin || /planbord|takenbord|huistaken/i.test(link.pathname)) return;
      const href = link.getAttribute('href');
      const url = new URL(link.href);
      const category = panel.id.slice(6);
      tools.set(url.pathname,category);
      url.searchParams.set(key,id);
      link.href = url.href;
      setTimeout(()=>link.setAttribute('href',href),0);
    },true);
    bus.onmessage = ({data}) => {
      const category = tools.get(data?.tool);
      const tab = category && [...document.querySelectorAll('.nav-btn[data-target]')].find(btn=>btn.dataset.target===category);
      if (!tab || !data.request) return;
      const search = document.querySelector('.tool-search');
      if (search?.value) {
        search.value = '';
        search.dispatchEvent(new Event('input',{bubbles:true}));
      }
      tab.click();
      if (!document.getElementById('panel-'+category)?.getClientRects().length) return;
      window.focus();
      bus.postMessage({ready:data.request});
    };
    return;
  }
  const url = new URL(location.href);
  const storage = key + ':' + location.pathname;
  let id = url.searchParams.get(key);
  try {
    if (id) {
      url.searchParams.delete(key);
      history.replaceState(history.state,'',url);
      sessionStorage.setItem(storage,id);
    } else id = sessionStorage.getItem(storage);
  } catch {}
  if (!id) return;
  document.addEventListener('click',e=>{
    if (!gewoneKlik(e)) return;
    const link = e.target.closest('a[href]');
    if (!link || link.origin !== location.origin || !menu.test(link.pathname)) return;
    if (!link.matches('.zt-back,#menuLink,.back,.back-link,.keuzemenu-knop,.menu-knop,.menu-btn') && !/terug|keuzemenu|alle tools/i.test(link.innerText)) return;
    e.preventDefault();
    const bus = channel(id);
    const request = crypto.randomUUID();
    const fallback = () => {
      bus.close();
      location.assign(link.href);
    };
    const timer = setTimeout(fallback,650);
    bus.onmessage = ({data})=>{
      if (data?.ready !== request) return;
      clearTimeout(timer);
      bus.close();
      window.close();
      // Sommige browsers laten een tab met meerdere bezochte pagina's niet sluiten.
      setTimeout(fallback,150);
    };
    bus.postMessage({tool:location.pathname,request});
  });
})();
