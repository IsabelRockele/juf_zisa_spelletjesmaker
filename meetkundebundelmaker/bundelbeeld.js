(()=>{
 const layout=$('.layout'),work=$('.work'),pages=$('#pages'),hero=$('.hero'),toolbar=$('.toolbar');
 const more=document.createElement('details');
 more.className='mg-extra';more.innerHTML='<summary>Meer opties</summary><div></div>';
 more.lastElementChild.append($('#addType'),$('#add'),$('#clear'));
 toolbar.firstElementChild.append(more);
 document.addEventListener('click',e=>{if(!more.contains(e.target)||e.target.matches('#add,#clear'))more.open=false});
 document.addEventListener('keydown',e=>{if(e.key==='Escape')more.open=false});
 const toggle=document.createElement('button');
 toggle.className='mg-expand secondary';
 more.before(toggle);
 const count=document.createElement('span');count.className='mg-count';count.setAttribute('role','status');
 $('#previewTitle').after(count);
 const narrow=matchMedia('(max-width:719px)');
 function update(){
  const full=layout.classList.contains('mg-full');
  toggle.textContent=full?'← Terug naar keuzes':'⛶ Vergroot preview';
  toggle.setAttribute('aria-expanded',String(full));
  layout.style.setProperty('--mg-head',hero.offsetHeight+'px');
  const scale=Math.min(full?1.25:1,Math.max(.15,(pages.clientWidth-4)/(210*96/25.4)));
  pages.style.setProperty('--mg-scale',scale);
  const total=pages.children.length;
  count.textContent=total+' '+(total===1?'pagina':'pagina’s');
  mobile.textContent='Bekijk bundel ('+total+')';
 }
 const mobile=document.createElement('button');mobile.className='mg-mobile secondary wide';
 $('.add-selection').append(mobile);
 function expand(){
  const ratio=work.scrollTop/Math.max(1,work.scrollHeight);
  layout.classList.toggle('mg-full');update();work.scrollTop=ratio*work.scrollHeight;
 }
 toggle.onclick=mobile.onclick=expand;
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&layout.classList.contains('mg-full')&&!$('dialog[open]'))expand()});
 const resizer=new ResizeObserver(update);
 resizer.observe(hero);resizer.observe(pages);
 new MutationObserver(update).observe(pages,{childList:true});
 update();
 // Locate newly inserted exercises even when compact pagination changes their order.
 for(const button of [$('#generate'),$('#add')]){
  button.addEventListener('click',()=>{
   const ids=new Set(state.exercises.map(ex=>ex.id));
   requestAnimationFrame(()=>{
    const added=state.exercises.filter(ex=>!ids.has(ex.id));
    const fresh=added.find(ex=>!ex.type.endsWith('Help'))||added[0];if(!fresh)return;
    if(narrow.matches&&!layout.classList.contains('mg-full'))expand();
    update();
    const item=pages.querySelector('[data-id="'+fresh.id+'"]');
    const card=item?.closest('[data-space-row]')||item||pages.lastElementChild;
    if(!card)return;
    const r=card.getBoundingClientRect(),top=toolbar.getBoundingClientRect().bottom+36;
    if(r.top<top||r.bottom>work.getBoundingClientRect().bottom-8)work.scrollTop+=r.top-top;
   })
  },true)
 }
})();
