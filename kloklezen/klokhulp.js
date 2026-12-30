'use strict';
const KlokHulp=(()=>{
 const el=id=>document.getElementById(id);
 const keuze=naam=>document.querySelector('[name="'+naam+'"]:checked')?.value;
 const digitaal=id=>id==='rang'?keuze('rangWeergave')==='digitaal':id==='tv'?keuze('tvLeerjaar')==='23'&&keuze('tvKlokType')==='digitaal':true;
 function lees(id){
  if((id==='tv'||id==='rang')&&!digitaal(id))return {...KlokStijl.lees(),minuten:el('stijl-'+id)?.value==='minuten'};
  const stijl=el('stijl-'+id)?.value;
  if(!stijl||stijl==='geen')return null;
  if(id==='tv'&&keuze('tvLeerjaar')==='56'||id==='dig'&&keuze('digitaalNotatie')==='stopwatch')return null;
  if(stijl==='minuten')return digitaal(id)?null:{stijl};
  return {...KlokKleuren.lees(id),stijl:digitaal(id)?'kleur':stijl}
 }
 function analoog(ctx,x,y,r,u,m,hulp){
  ctx.save();ctx.translate(x,y);
  if(hulp.minuten||hulp.stijl==='minuten'){
   ctx.scale(r/100,r/100);
   analoog(ctx,0,0,76,u,m,{...hulp,minuten:false,stijl:hulp.stijl==='minuten'?'fijn':hulp.stijl});
   ctx.font='bold 15px Arial';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillStyle='#175c6a';
   for(let j=0;j<60;j+=5){const a=Math.PI*j/30;ctx.fillText(String(j).padStart(2,'0'),89*Math.sin(a),-89*Math.cos(a))}
  }else if(hulp.stijl==='breed'||hulp.stijl==='fijn'){
   ctx.scale(r/80,r/80);
   KlokLezen.tekenEnkeleKlok(ctx,0,0,80,{uur:u,minuut:m},{kleur:hulp,rand:hulp.stijl,voorOverHulpType:'geen'});
  }else{
   const z=r/(hulp.stijl==='kleur'?70:85);ctx.scale(z,z);
   HulpKlok.tekenKlok(ctx,0,0,68,{uur:u,minuut:m},hulp);
  }
  ctx.restore()
 }
 function klokPdf(doc,x,y,r,u,m,hulp){
  const c=document.createElement('canvas');c.width=c.height=420;
  analoog(c.getContext('2d'),210,210,207,u,m,hulp);
  doc.addImage(c,'PNG',x-r,y-r,2*r,2*r,undefined,'FAST')
 }
 function delen(s){
  const match=String(s).match(/^(\d+)(:)(\d+)$/);
  return match?match.slice(1):[s,'','']
 }
 function scherm(node,hulp){
  if(!hulp?.uur)return;
  const [u,sep,m]=delen(node.textContent);
  const links=document.createElement('span'),rechts=document.createElement('span');
  links.style.color=hulp.uur;rechts.style.color=hulp.minuut;
  links.textContent=u;rechts.textContent=m;
  node.replaceChildren(links,sep,rechts)
 }
 function tekst(doc,s,x,y,hulp,links=false){
  if(!hulp?.uur){doc.text(s,x,y,{align:links?'left':'center'});return}
  const [u,sep,m]=delen(s),kleur=doc.getTextColor();
  let pos=links?x:x-doc.getTextWidth(s)/2;
  for(const [deel,col] of [[u,hulp.uur],[sep,kleur],[m,hulp.minuut]]){
   if(deel){doc.setTextColor(col);doc.text(deel,pos,y);pos+=doc.getTextWidth(deel)}
  }
  doc.setTextColor(kleur)
 }
 const tekenaars=[];
 function paneel(id,na,bron){
  const kaart=document.createElement('div');kaart.className='config-kaart kh-keuze';
  const wijzers=id==='rang'||id==='tv';
  kaart.innerHTML='<label>Hulp bij de klok<select id="stijl-'+id+'"><option value="geen">Zonder kleurhulp</option><option value="kleur">Uren en minuten in kleur</option>'+
   (wijzers?'<option value="boog">Gekleurde wijzers en bogen</option><option value="minuten">Minuten rond de klok</option>':'')+
   '</select></label><div class="kh-demo"><canvas width="250" height="250"></canvas><strong>08:25</strong></div>';
  na.after(kaart);
  const sel=el('stijl-'+id),canvas=kaart.querySelector('canvas'),tijd=kaart.querySelector('strong');
  if(id==='dig'||id==='ord')sel.options[0].textContent='Uren en minuten in het zwart';
  const kleur=KlokKleuren.plaats(id,sel.parentElement,()=>digitaal(id)&&!!lees(id)?.uur,()=>toon(true));
  function toon(refresh=false){
   const dig=digitaal(id);
   kaart.hidden=id==='tv'&&keuze('tvLeerjaar')==='56'||id==='dig'&&(keuze('klokType')!=='digitaal'||keuze('digitaalNotatie')==='stopwatch');
   if(wijzers){
    sel.options[0].textContent=dig?(id==='rang'?'Uren en minuten in het zwart':'Zonder kleurhulp'):'Gekozen klokstijl';
    sel.options[1].hidden=sel.options[1].disabled=!dig;
    if(!dig&&sel.value==='kleur')sel.value='geen';
    sel.options[2].hidden=sel.options[2].disabled=true;
    for(const o of [...sel.options].slice(3))o.hidden=o.disabled=dig;
    if(dig&&sel.selectedIndex>1)sel.value=sel.value==='boog'?'kleur':'geen';
   }
   const hulp=lees(id);
   kleur();canvas.hidden=dig;tijd.hidden=!dig&&!(id==='rang'&&keuze('rangWeergave')==='gemengd');
   if(id==='dig'){
    const beeld=Toestel.beeld('08:25',hulp);
    beeld.style.cssText='display:block;width:128px;margin:auto';
    tijd.replaceChildren(beeld);
   }else{tijd.textContent='08:25';scherm(tijd,hulp)}
   if(!dig){
    const c=canvas.getContext('2d');c.clearRect(0,0,250,250);
    if(hulp)analoog(c,125,125,119,8,25,hulp);else HulpKlok.tekenKlok(c,125,125,109,{uur:8,minuut:25},false)
   }
   if(refresh&&bron)document.querySelector(bron)?.dispatchEvent(new Event('change'));
  }
  sel.onchange=()=>toon(true);
  tekenaars.push(toon);toon()
 }
 function init(){
  const kaart=q=>document.querySelector(q).closest('.config-kaart');
  paneel('tv',el('kaart-tvHulp'),'#tvHulplijn');
  paneel('rang',kaart('[name=rangWeergave]'),'[name=rangWeergave]:checked');
  paneel('verb24',kaart('#verb24aantalParen'),'#verb24aantalParen');
  paneel('schrijf',kaart('[name=schrijfLeerjaar]'),'[name=schrijfLeerjaar]:checked');
  paneel('dig',el('kaart-digitaalNotatie'));
  paneel('ord',kaart('[name=ordAantal]'),'#ordPer5min');
  const update=()=>tekenaars.forEach(fn=>fn());
  document.querySelectorAll('[name=tvLeerjaar],[name=tvKlokType],[name=rangWeergave],[name=klokType],[name=digitaalNotatie]').forEach(node=>node.addEventListener('change',update));
  return update
 }
 return {init,lees,analoog,klokPdf,scherm,tekst}
})();
