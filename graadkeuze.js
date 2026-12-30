// De bestaande selecties blijven de bron voor opgeslagen oefenblokken.
for (const select of document.querySelectorAll('#mixGraad,#getalDeel')) {
  const label=select.closest('label');
  const box=document.createElement('div');
  box.className='mix-graden';
  box.innerHTML='<strong>Kies je graad</strong><div role="group" aria-label="Kies je graad"></div>';
  const rij=box.lastElementChild;
  const knoppen=new Map();
  function markeer(){
    for(const optie of select.options){
      if(knoppen.has(optie.value))continue;
      const b=document.createElement('button');
      b.type='button';
      const [naam,jaren]=optie.text.split(' · ');
      b.textContent=naam;
      if(jaren){
        const small=document.createElement('small');
        small.textContent='L'+jaren.slice(1);
        b.appendChild(small);
      }
      b.dataset.graad=optie.value.replace(/^g/,'');
      b.onclick=()=>{
        if(select.value===optie.value)return;
        select.value=optie.value;
        select.dispatchEvent(new Event('change',{bubbles:true}));
        markeer();
      };
      rij.appendChild(b);
      knoppen.set(optie.value,b);
    }
    for(const [waarde,b] of knoppen){
      const o=Array.from(select.options).find(o=>o.value===waarde);
      b.hidden=!o||o.hidden;
      b.disabled=select.disabled||!o||o.disabled;
      b.setAttribute('aria-pressed',String(waarde===select.value));
    }
  }
  label.after(box);
  label.style.setProperty('display','none','important');
  select.addEventListener('change',markeer);
  const observer=new MutationObserver(markeer);
  observer.observe(select,{subtree:true,childList:true,attributes:true,attributeFilter:['disabled','hidden']});
  observer.observe(label.parentElement,{attributes:true,attributeFilter:['hidden']});
  markeer();
}