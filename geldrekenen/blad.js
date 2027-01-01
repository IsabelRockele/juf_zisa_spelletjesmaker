(()=>{
 const el=id=>document.getElementById(id);
 const sheet=el('werkblad'),title=sheet.querySelector('.werkblad-titel'),header=sheet.querySelector('.student-header');
 const blocks=el('secties-container'),modal=el('bladopties'),key=el('sleutels');
 let fields=[];
 const colors={
   auto:['Standaard','#eff9f5','#80bdad'],blauw:['Zachtblauw','#eff6fc','#afcde5'],
   lila:['Zachtlila','#f5f0fb','#cfc0e2'],mint:['Mintgroen','#e8f7f1','#a5d2c1'],
   geel:['Zachtgeel','#fff8dd','#eacb76'],wit:['Wit met stippelrand','#ffffff','#849bad']
 };
 for(const [id,[name]] of Object.entries(colors))el('hulpkleur').add(new Option(name,id));
 function tint(style,help){
   sheet.dataset.style=style;
   sheet.dataset.help=help;
   sheet.style.setProperty('--hulpvlak',colors[help][1]);
   sheet.style.setProperty('--hulprand',colors[help][2]);
   el('opmaak').textContent='Titel en opdrachtzinnen · '+style;
 }
 try{
   const style=localStorage.getItem('zisa.opdrachtstijl.v1'),help=localStorage.getItem('zisa.hulpkleur.v1');
   tint(/^[ABCDE]$/.test(style)?style:'A',Object.hasOwn(colors,help)?help:'auto');
 }catch{tint('A','auto')}

 function open(){
   modal.returnValue='';
   el('bladtitel').value=title.textContent;
   el('naamdatum').checked=!header.hidden;
   el('herhaal').value=sheet.dataset.repeat||'first';
   el('hulpkleur').value=sheet.dataset.help;
   el('stijl').value=sheet.dataset.style||'A';
   el('zinnen').replaceChildren();
   fields=[...blocks.querySelectorAll('.sectie-titel')].map((node,i)=>{
     const label=document.createElement('label'),input=document.createElement('textarea');
     input.rows=3;input.value=node.textContent;
     label.append('Opdracht '+(i+1),input);el('zinnen').append(label);
     return {node,input};
   });
   modal.showModal();
 }
 el('opmaak').onclick=el('titelknop').onclick=open;
 modal.onclose=()=>{
   if(modal.returnValue!=='ok')return;
   tint(el('stijl').value,el('hulpkleur').value);
   try{
     localStorage.setItem('zisa.opdrachtstijl.v1',sheet.dataset.style);
     localStorage.setItem('zisa.hulpkleur.v1',sheet.dataset.help);
   }catch{}
   sheet.dataset.repeat=el('herhaal').value;
   title.textContent=el('bladtitel').value.trim()||'Geldrekenen';
   title.hidden=sheet.dataset.repeat==='none';
   header.hidden=!el('naamdatum').checked;

   for(const {node,input} of fields)if(input.value.trim())node.textContent=input.value.trim();
 };
 sheet.addEventListener('keydown',e=>{
   if(e.key==='Enter'&&e.target.matches('.werkblad-titel,.sectie-titel')){e.preventDefault();e.target.blur()}
 });
 el('groter').onclick=()=>{
   const large=document.body.classList.toggle('groot-blad');
   el('groter').textContent=large?'← Terug naar keuzes':'⛶ Vergroot preview';
 };
 document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.querySelector('dialog[open]')&&document.body.classList.contains('groot-blad'))el('groter').click()});
 const proof=el('proef'),frame=proof.querySelector('iframe');
 proof.querySelector('button').onclick=()=>proof.close();
 proof.onclose=()=>{URL.revokeObjectURL(frame.src);frame.removeAttribute('src')};
 el('drukproef').onclick=async()=>{
   try{
     toonPdfLoading();
     frame.src=URL.createObjectURL(await pdfEngine.generate(true));
     proof.showModal();
   }catch(error){console.error(error);alert('Het afdrukvoorbeeld kon niet worden gemaakt.')}
   finally{verbergPdfLoading()}
 };
 const basis=()=>[...blocks.querySelectorAll('.basisblok')];
 const solved=()=>basis().every(b=>b.classList.contains('met-sleutel'));
 function refresh(){
   const n=blocks.childElementCount;
   el('blokken').textContent=n+(n===1?' blok':' blokken');
   key.hidden=!basis().length;
   key.textContent=(solved()?'Toon werkblad':'Toon oplossingen')+(basis().length<n?' · Geld leren':'');
   for(const s of blocks.children){
     const bar=s.querySelector('.sectie-controls');
     if(!bar||bar.querySelector('.blok-up'))continue;
     const button=(txt,tip,fn)=>{
       const b=document.createElement('button');b.textContent=txt;b.title=tip;b.onclick=fn;return b;
     };
     const up=button('↑','Blok omhoog',()=>{if(s.previousElementSibling)s.previousElementSibling.before(s)});
     up.className='blok-up';
     bar.prepend(up,button('↓','Blok omlaag',()=>s.nextElementSibling?.after(s)),button('✎','Opdrachtzin aanpassen',()=>s.querySelector('.sectie-titel').focus()));
   }
 }
 key.onclick=()=>{
   const show=!solved();
   for(const s of basis())if(s.classList.contains('met-sleutel')!==show){
     s.querySelector('.sectie-controls button[data-key]').click();
   }
 };
 new MutationObserver(refresh).observe(blocks,{childList:true});
 blocks.addEventListener('click',refresh);
 refresh();
})();
