(() => {
  function install() {
    const find = selector => document.querySelector(selector);
    const main = find('.main');
    const bar = find('.overview-toolbar');
    const sidebar = find('.sidebar');
    const free = !!find('#toolSearch');
    const demo = !!find('script[src*="ontdek-menu.js"]');
    const search = find('.tool-search');
    const start = find('.cat-overview');
    const updates = find('#updatesKnop');
    const make = (name, cls, label) => {
      const node = document.createElement(name);
      node.className = cls;
      if (label) node.textContent = label;
      return node;
    };
    const shortcuts = make('div','boven-keuze');
    const actions = make('div','boven-acties');
    bar.setAttribute('role','navigation');
    bar.setAttribute('aria-label','Hoofdmenu');
    bar.append(shortcuts, actions);
    if (updates) actions.append(updates);
    const action = (label, fn) => {
      const button = make('button','boven-knop',label);
      button.type = 'button';
      button.addEventListener('click',fn);
      shortcuts.append(button);
      return button;
    };
    const clear = () => {
      main.classList.remove('toon-alle','toon-favorieten');
      shortcuts.querySelectorAll('[aria-pressed]').forEach(b=>b.setAttribute('aria-pressed','false'));
    };
    const top = () => { main.scrollTop=0; window.scrollTo(0,0); };
    const home = () => {
      clear();
      if (start) start.click();
      else {
        search.value = '';
        search.dispatchEvent(new Event('input'));
        top();
      }
    };
    if (start) {
      start.textContent='Overzicht';
      shortcuts.append(start);
    } else action('Start',home);
    const all = action('Alle tools', () => {
      home();
      main.classList.add('toon-alle');
      all.setAttribute('aria-pressed','true');
    });
    if (!free && !demo) {
      const fav = action('☆ Favorieten', () => {
        home();
        main.classList.add('toon-favorieten');
        fav.setAttribute('aria-pressed','true');
      });
    }
    function menu(label, cls) {
      const item = make('details','boven-menu '+cls);
      const box = make('div','boven-lijst');
      item.append(make('summary','',label),box);
      actions.append(item);
      return box;
    }
    const help = menu('Hulp','boven-hulp');
    const account = menu('Account','boven-account');
    const menus = Array.from(actions.querySelectorAll('details'));
    function close(except) {
      for (const menu of menus) if (except!==menu) menu.open=false;
    }
    document.addEventListener('click', e => {
      const summary = e.target.closest('.boven-menu summary');
      close(summary?.parentElement);
    });
    document.addEventListener('keydown', e => {
      if(e.key==='Escape') {
        const open = menus.find(m=>m.open);
        if(open) { close(); open.firstElementChild.focus(); }
      }
    });
    document.addEventListener('focusin', e => close(e.target.closest('.boven-menu')));
    const move = (box, selector) => {
      const item = find(selector);
      if (item) box.append(item);
    };
    move(help,'.sidebar a[download]');
    if (free) {
      move(help,'#freeFeedbackOpen');
      const sync = () => {
        move(account,'.sidebar #zisa-mijn-statistieken');
        move(account,'.sidebar-help > div');
        account.parentElement.hidden = !account.childElementCount;
      };
      new MutationObserver(sync).observe(sidebar,{childList:true,subtree:true});
      sync();
    } else if (demo) {
      // De bestaande aanmeldmodule blijft de inhoud van #status beheren.
      const sync = () => {
        const status = find('#status.ontdek-status');
        if (!status || !status.querySelector('.ontdek-account-zone')) return;
        move(help,'.ontdek-feedback-top');
        if (!account.contains(status)) account.prepend(status);

        observer.disconnect();
      };
      const observer = new MutationObserver(sync);
      observer.observe(find('#status'),{childList:true});
      sync();
    } else {
      move(help,'.sidebar .suggest-btn');
      for (const selector of ['#user-pill','#admin-link','a[href="./facturen.html"]','a[href="./privacy.html"]','#logout']) move(account,selector);
    }
    for (const b of document.querySelectorAll('.nav-btn,.category-back')) {
      b.addEventListener('click',()=>{
        clear();
        if (free && search.value) {
          search.value='';
          search.dispatchEvent(new Event('input'));
        }
        top();
      });
    }
    search.addEventListener('input',clear);
    document.body.prepend(bar);
    document.body.classList.add('bovenmenu');
  }
  if (document.readyState==='loading') document.addEventListener('DOMContentLoaded',install,{once:true});
  else install();
})();
