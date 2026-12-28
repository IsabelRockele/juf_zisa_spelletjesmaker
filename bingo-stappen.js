// Alleen de indeling van het keuzescherm. bingo.js blijft het spel samenstellen.
document.addEventListener('DOMContentLoaded', () => {
  const panel = document.querySelector('.hoofd-menu.zs-left');
  if (!panel) return;
  const get = id => document.getElementById(id);
  const title = get('gekozen-spel-titel');
  const sections = [1,2,3].map(() => document.createElement('section'));
  const nav = document.createElement('nav');
  nav.className = 'bingo-stappen';
  nav.setAttribute('aria-label','Stappen voor je bingo');
  const tabs = ['Spel','Inhoud','Resultaat'].map((text,index) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.innerHTML = '<span>'+(index+1)+'</span>'+text;
    button.addEventListener('click',()=>show(index));
    nav.append(button);
    return button;
  });
  const heading = document.createElement('h2');
  const types = [...panel.querySelectorAll('button.menu-knop[id^="kies-"]')];
  let type;
  function show(step) {
    tabs.forEach((tab,i) => {
      tab.disabled = (i===1 && !type) || (i===2 && !title.textContent.trim());
      if (step===i) tab.setAttribute('aria-current','step');
      else tab.removeAttribute('aria-current');
      sections[i].hidden = step!==i;
    });
    panel.scrollTop = 0;
    if (panel.getBoundingClientRect().top < 0) panel.scrollIntoView({block:'start'});
  }
  function mark(list,choice) {
    list.forEach(btn=>btn.setAttribute('aria-pressed',String(btn===choice)));
  }
  sections[0].append(get('herstel-melding'),panel.querySelector('h2'),...types,get('import-spel-knop'));
  sections[1].append(heading);
  for (const id of ['avi-selectie','avi-start-subkeuze','avi-start-klankkeuze','getal-selectie','tafel-selectie','reken-selectie']) {
    sections[1].append(get(id));
  }
  sections[2].append(get('actie-paneel'));
  panel.prepend(nav,...sections);
  types.forEach(button => button.addEventListener('click',()=>{
    type = button;
    mark(types,button);
    heading.textContent = button.textContent;
    show(1);
  }));
  panel.addEventListener('click',event=>{
    const button = event.target.closest('button');
    if (!button) return;
    for (const cls of ['avi-knop','getal-knop','sub-knop']) {
      if (!button.classList.contains(cls)) continue;
      mark(panel.querySelectorAll('.'+cls),button);
      if (cls==='avi-knop' && button.dataset.level!=='AVI-START') {
        get('avi-start-subkeuze').classList.add('verborgen');
        get('avi-start-klankkeuze').classList.add('verborgen');
      }
    }
    if (button.matches('.klank-knop,.tafel-knop-select')) {
      button.setAttribute('aria-pressed',String(button.classList.contains('selected')));
    }
  });
  for (const id of ['start-tafel-spel-knop','start-reken-spel-knop','start-met-klanken-knop']) {
    get(id).textContent = 'Verder naar resultaat →';
  }

  // Ook bij import en herstel uit de bibliotheek komt de bestaande spelnaam hier terecht.
  new MutationObserver(()=>show(2)).observe(title,{childList:true});
  show(title.textContent.trim()?2:0);
});
