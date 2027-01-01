(()=>{
 const el=id=>document.getElementById(id);
 const grades=[
  ['1','1ste graad','1 en 2',[20,100]],
  ['2','2de graad','3 en 4',[100,1000]],
  ['3','3de graad','5 en 6',[100,500,1000]],
  ['0','Alle graden','1 tot 6',[20,100,500,1000]]
 ];
 const examples={
  tellen:'Tel de munten en biljetten. Hoeveel geld ligt er?',
  twee_manieren:'Leg € 8 op twee manieren. Omkring telkens het gepaste geld.',
  weinig_mogelijk:'Betaal € 9 met zo weinig mogelijk munten en biljetten.',
  winkel_totaal:'Tel de prijzen van de producten op je boodschappenlijstje op.',
  winkel_terug:'Je betaalt € 10 voor een aankoop van € 7. Hoeveel krijg je terug?',
  winkel_kiezen:'Je hebt € 12. Welke producten kun je kopen? Noteer de nummers.',
  winkel_exact:'Zoek producten die samen precies € 10 kosten. Noteer de nummers en de som.',
  winkel_vergelijk:'In winkel A kost het product € 8 en in winkel B € 6. Waar is het goedkoper? Hoeveel scheelt het?',
 };
 const states=new Map();
 let grade;
 const settings=['type-vaardigheden','type-winkel','winkelSelect','maxBedrag','aantalOefeningen','checkCenten','checkKleineCenten','aantalItems','checkSchatten','kortingSubtype'].map(el).concat([...document.querySelectorAll('.kortingPercentCheck')]);
 function button(label,fn){
   const b=document.createElement('button');b.type='button';b.textContent=label;b.onclick=fn;return b;
 }
 function buttonsFor(id){
   const select=el(id),wrap=document.createElement('div');
   wrap.className='geld-opties';wrap.setAttribute('role','group');
   wrap.setAttribute('aria-label',select.previousElementSibling.textContent);
   for(const option of select.options){
     const b=button(option.text.replace(/^\d+\. /,''),()=>{select.value=option.value;select.dispatchEvent(new Event('change',{bubbles:true}))});
     b.dataset.value=option.value;wrap.append(b);
   }
   select.classList.add('via-knoppen');select.after(wrap);
   return ()=>{for(const b of wrap.children){
     b.hidden=b.dataset.value==='winkel_korting'&&!['3','0'].includes(grade);
     b.setAttribute('aria-pressed',String(select.value===b.dataset.value));
   }};
 }
 const updateChoices=['type-vaardigheden','type-winkel'].map(buttonsFor);
 const example=document.createElement('div');example.className='geld-voorbeeld';
 el('tab-winkel').after(example);
 const amount=el('maxBedrag'),cents=el('checkCenten'),small=el('checkKleineCenten');
 amount.min='1';amount.step='any';
 function refresh(){
   const basis=activeTab==='basis';
   el('bereik').hidden=basis;
   amount.closest('.field-group').hidden=basis;
   cents.closest('.checkbox-group').hidden=basis;
   example.hidden=basis;
   if(basis)GeldBasis.helpText();
   for(const b of el('geld-graden').children)b.setAttribute('aria-pressed',String(grade===b.dataset.graad));
   if(basis)return;
   const type=el('type-'+activeTab).value;
   GeldBasis.helpText(type);
   for(const b of el('bereik').children)b.setAttribute('aria-pressed',String(Number(amount.value)===Number(b.dataset.max)));
   for(const update of updateChoices)update();
   toggleKortingOpties();
   el('aantalItems').closest('.field-group').hidden=!['winkel_totaal','winkel_terug'].includes(type);
   el('checkSchatten').closest('.checkbox-group').hidden=!type.startsWith('winkel');
   small.closest('label').hidden=!cents.checked;
   example.innerHTML='<strong>Voorbeeld</strong><div></div>';
   const content=example.lastElementChild;
   if(type==='winkel_korting'){
     const percentage=Number(document.querySelector('.kortingPercentCheck:checked')?.value);
     const prijs=40*(100-percentage)/100;
     content.textContent=percentage?{
       korting_nieuw:`Je krijgt ${percentage}% korting op € 40. Wat betaal je nu?`,
       korting_hoeveel:`Eerst betaalde je € 40. Nu betaal je € ${prijs}. Hoeveel procent korting krijg je?`,
       korting_origineel:`Na ${percentage}% korting betaal je € ${prijs}. Hoeveel betaalde je eerst?`
     }[el('kortingSubtype').value]:'Kies een kortingspercentage.';
   }else content.textContent=examples[type];
   if(type==='tellen'){
     for(const name of (cents.checked?['2euro','50cent','10cent']:['5euro','2euro','1euro'])){
       const img=new Image();img.src=geldPrent(name+'.png');img.alt=name;example.append(img);
     }
   }
   if(type.startsWith('winkel')){
     const items=winkelData[el('winkelSelect').value];
     const row=document.createElement('div');row.className='geld-prenten';
     for(const product of items.slice(0,3)){
       const img=new Image();img.src=productAfbeelding(product);img.alt=product.naam;row.append(img);
     }
     example.append(row);
   }
 }
 function choose(id){
   if(id===grade)return;
   if(grade!=null)states.set(grade,{tab:activeTab,values:settings.map(x=>x.type==='checkbox'?x.checked:x.value)});
   grade=id;GeldBasis.changeGrade(id);
   const amounts=grades.find(g=>g[0]===id)[3],saved=states.get(id);
   el('bereik').replaceChildren(...amounts.map(max=>{
     const b=button('Tot € '+max,()=>{amount.value=max;amount.dispatchEvent(new Event('change',{bubbles:true}))});
     b.dataset.max=max;return b;
   }));
   if(saved){
     settings.forEach((node,i)=>node[node.type==='checkbox'?'checked':'value']=saved.values[i]);
     switchTab(saved.tab);
   }else{
     if(id!=='0')switchTab('basis');
     amount.value=amounts[0];cents.checked=id==='2'||id==='3';small.checked=false;
     if(!['0','3'].includes(id)&&el('type-winkel').value==='winkel_korting')el('type-winkel').value='winkel_totaal';
   }
   el('instellingen-banner').style.display='none';
   refresh();
 }
 for(const [id,title,years] of grades){
   const b=button(title,()=>choose(id));b.dataset.graad=id;
   const sub=document.createElement('small');sub.textContent='Leerjaar '+years;b.append(sub);el('geld-graden').append(b);
 }
 document.querySelectorAll('.tab-btn').forEach(b=>b.addEventListener('click',refresh));
 el('dashboard').addEventListener('change',refresh);
 amount.addEventListener('input',refresh);
 el('addSectieBtn').addEventListener('click',e=>{
   if(activeTab==='basis'){
     e.stopImmediatePropagation();
     const count=el('aantalOefeningen');
     count.required=true;
     if(count.reportValidity())GeldBasis.add(grade,Number(count.value));
     return;
   }
   const isShop=activeTab==='winkel';
   amount.min=isShop?'2':'1';
   for(const input of [amount,el('aantalOefeningen'),...(isShop&&!el('aantalItems').closest('.field-group').hidden?[el('aantalItems')]:[])]){
     input.required=true;
     if(!input.reportValidity()){e.stopImmediatePropagation();return}
   }
   el('instellingen-banner').style.display='none';
 },true);
 const preview=el('preview');
 new ResizeObserver(()=>{
   const css=getComputedStyle(preview);
   const ruimte=preview.clientWidth-parseFloat(css.paddingLeft)-parseFloat(css.paddingRight);
   const maxZoom=document.body.classList.contains('groot-blad')?1.25:1;
   preview.style.setProperty('--schaal',Math.min(maxZoom,Math.max(1,ruimte-2)/(210*96/25.4)));
 }).observe(preview);
 choose('1');
})();
