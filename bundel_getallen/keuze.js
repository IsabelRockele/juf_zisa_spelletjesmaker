document.addEventListener('DOMContentLoaded',()=>{
 for(const panel of document.querySelectorAll('.sidebar-content')){
  const buttons=[...panel.querySelectorAll('.btn-toevoegen')];
  if(buttons.length<2)continue;
  const label=document.createElement('label'),select=document.createElement('select');
  select.id='vorm-'+panel.id;label.className='vorm-keuze';label.append('Soort oefening',select);
  const title=panel.querySelector(':scope>.sectie-titel');
  if(title)title.after(label);else panel.prepend(label);
  const cards=buttons.map(b=>b.closest('.config-kaart')||(b.previousElementSibling?.matches('.config-kaart')?b.previousElementSibling:null));
  const paired=cards.every(Boolean)&&new Set(cards).size===cards.length;
  function update(){
    const before=select.value;
    for(const [i,b] of buttons.entries()){
      const card=cards[i];
      const text=(paired&&card.querySelector('.kaart-titel')?.textContent.trim())||b.textContent.trim().replace(/^[^\p{L}]*Voeg (deze )?/iu,'').replace(/ toe$/,'');
      if(!select.options[i])select.add(new Option(text[0].toUpperCase()+text.slice(1),b.id));
      select.options[i].hidden=!!(b.hidden||b.style.display==='none'||card?.hidden||card?.style.display==='none'||b.parentElement.closest('[hidden]')&&b.parentElement.closest('[hidden]')!==document.getElementById('boven'));
    }
    const available=[...select.options].filter(o=>!o.hidden);
    select.value=available.some(o=>o.value===before)?before:available[0]?.value||'';
    label.hidden=available.length<2;
    buttons.forEach((b,i)=>{
      b.classList.toggle('vorm-uit',select.value!==b.id);
      if(paired)cards[i].classList.toggle('vorm-uit',select.value!==b.id);
    });
  }
  select.onchange=update;update();
  const obs=new MutationObserver(update);
  for(const node of [...buttons,...cards.filter(Boolean)])obs.observe(node,{attributes:true,attributeFilter:['hidden','style']});
  document.querySelector('#gi4Level')?.addEventListener('change',()=>queueMicrotask(update));
 }
});
