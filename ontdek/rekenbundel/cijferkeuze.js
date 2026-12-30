const CijferKeuze=(()=>{
 const kleuren=['#ffefb6','#cdebdc','#d5e7ff','#f8d8e6','#eadff6'];
 const namen=['Vertrouwd schema','Rangkleuren · onthouden ernaast','Eenvoudig ruitjesrooster'];
 const bewaard={};
 let groep=0,voorbeeld,vorige='';
 // De keuze geldt voor het hele blok. Een individuele som mag de brug niet verraden.
 function onthouden(c){
  if(c.bewerking==='delen')return false;
  const brug=c.bewerking==='vermenigvuldigen'?c.vermBrug:c.bewerking==='komma'?c.kommaBrug:c.brug;
  return brug!=='zonder';
 }
 function kolommen(c){
  if(c.bewerking==='delen'||c.uitzicht===1&&c.bereik>1000)return 2;
  return c.bereik<=100&&c.uitzicht===2&&!c.schatting?4:3;
 }
 function teken(c,o,show,voorbeeld=false){
  const kleur=c.uitzicht===1,leeg=c.invulling==='leeg';
  const a=o.g1,b=o.g2,n=o.result,s=o.operator;
  if(c.bewerking==='delen'){
   const rows=[['kop',a+' : '+b],['deling',a,b,n,o.restE],['antwoord','Uitkomst',n+(o.restE?' rest '+o.restE:'')]];
   if(c.schatting){const q=Math.round(n/10)*10;rows.splice(1,0,['antwoord','Schatting',q*b+' : '+b+' = '+q]);}
   const tekening=Bovenbouw.teken({stijl:c.uitzicht,leeg}, {rows},show,voorbeeld);
   if(c.startpijl){
    const y=61+(c.schatting?45:0)+(kleur?26:0);
    tekening.items.push(['l',10,y+14,31,y+14,'#146959',2],['l',24,y+8,31,y+14,'#146959',2],['l',24,y+20,31,y+14,'#146959',2]);
   }
   return tekening;
  }
  const w=[0,0,330,216,160][kolommen(c)],items=[];
  const tekst=(x,y,v,size=17,antwoord=false)=>{
   if(!antwoord||show)items.push(['t',x,y,String(v),size,true,antwoord?'#0066b2':'#203e58']);
  };
  const vak=(x,y,l,h,bg='#ffffff')=>items.push(['cel',x,y,l,h,bg,'#92afc3']);
  const lijn=(x,y,dx,dy=0,k='#203e58')=>items.push(['l',x,y,x+dx,y+dy,k,2]);
  const komma=o.isKomma;
  const getal=v=>komma?(v/10).toFixed(1).replace('.',','):String(v);
  const cijfers=Math.max(2,String(Math.max(a,b,n)).length,o.showD?4:o.showH?3:2);
  const pos=[];
  for(let i=cijfers-1;i>=0;i--){
   if(komma&&i===0)pos.push(-1);
   pos.push(i);
  }
  const digit=(v,i)=>Math.floor(v/10**i)%10;
  const geheugen=[];
  let carry=0;
  for(let i=0;i<cijfers;i++){
   const x=digit(a,i),y=digit(b,i);
   if(s==='+'){
    if(carry)geheugen[i]=carry;
    carry=Math.floor((x+y+carry)/10);
   }else if(s==='×'){
    if(carry&&10**i<=a)geheugen[i]=carry;
    carry=Math.floor((x*b+carry)/10);
   }else{
    const nieuw=x-carry<y?1:0;
    if(nieuw||carry)geheugen[i]=x-carry+10*nieuw;
    carry=nieuw;
   }
  }
  let h=14;
  tekst(w/2,h+16,getal(a)+' '+s+' '+getal(b),17);h+=30;
  if(c.schatting){
   const f=komma?10:a>=1000?100:10;
   const x=Math.round(a/f)*f,y=s==='×'?b:Math.round(b/f)*f;
   tekst(w/2,h+12,'Ik schat',13);vak(12,h+18,w-24,30);
   tekst(w/2,h+39,getal(x)+' '+s+' '+getal(y)+' = '+getal(s==='+'?x+y:s==='×'?x*y:x-y),w===160?13:15,true);h+=58;
  }
  const extra=komma?13:0,zijvak=kleur&&onthouden(c);
  const l=Math.min(36,Math.floor((w-(zijvak?86:44)-extra)/cijfers));
  const breedte=l*cijfers+extra;
  const links=Math.floor((w-breedte-(zijvak?60:0))/2)+10;
  if(c.startpijl){
   const x=links+breedte-l/2;
   lijn(x,h,0,15,'#186b60');lijn(x-5,h+9,5,6,'#186b60');lijn(x+5,h+9,-5,6,'#186b60');h+=19;
  }
  if(zijvak){
   const side=links+breedte+10;
   tekst(side+21,h+11,'Onthoud',11);
   const klein=Math.min(27,Math.floor(113/cijfers));
   for(let j=0;j<cijfers;j++){
    const i=cijfers-1-j,py=h+18+j*klein;
    vak(side,py,17,klein,kleuren[komma?i===0?4:i-1:i]);
    vak(side+17,py,27,klein);
    tekst(side+8,py+klein/2+5,(komma?'tETH':'ETHD')[i],12);
    tekst(side+30,py+klein/2+5,geheugen[i]??'',14,true);
   }
  }
  if(!kleur&&!onthouden(c))h-=28;
  pos.forEach((i,j)=>{
   const maat=i===-1?extra:l,x=links+l*j-(komma&&i===0?l-extra:0),mid=x+maat/2;
   if(kleur||onthouden(c))vak(x,h,maat,28,kleur&&i>=0?kleuren[komma?i===0?4:i-1:i]:'#ffffff');
   if(i>=0){
    if(kleur)tekst(mid,h+20,(komma?'tETH':'ETHD')[i],16);
    else if(onthouden(c))tekst(mid,h+20,geheugen[i]??'',15,true);
   }
   [a,b,n].forEach((v,r)=>{
    vak(x,h+28+r*34,maat,34);
    if(i===-1)tekst(mid,h+51+r*34,',');
    else if(i<=(komma?1:0)||v>=10**i)tekst(mid,h+51+r*34,digit(v,i),17,r===2||leeg);
   });
  });
  tekst(links-13,h+85,s,18);items.push(['l',links-4,h+96,links+breedte+4,h+96,'#203e58',3.2]);
  return {w,h:h+145,items,voorbeeld};
 }
 function actief(b){return b.bewerking==='cijferen'&&!!b.config?.uitzicht}
 function kaart(b,o,i,oplossing){
  const vb=i===0&&b.voorbeeldKeuze;
  return '<div class="oefening-item ck-kaart">'+eSvg(teken(b.config,o,oplossing||vb,vb))+'<button type="button" class="btn-del-oef" onclick="App.verwijderOefening(\''+b.id+'\','+i+')" title="Verwijder oefening">×</button></div>';
 }
 function init(){
  const kaart=document.createElement('div');kaart.id='ck-menu';kaart.className='config-kaart e-form';
  kaart.innerHTML='<label>Uitzicht van het cijferschema<select id="ck-stijl">'+namen.map((v,i)=>'<option value="'+i+'">'+v+'</option>').join('')+'</select></label><div class="t-proef"><div class="kaart-titel">Voorbeeld</div><div class="ck-demo"></div><small>Zo ziet de oefening eruit op het werkblad.</small></div>';
  document.querySelector('[name=cijfer-invulling]').closest('.config-kaart').before(kaart);
  const select=kaart.querySelector('select');
  select.onchange=()=>{bewaard[groep]=Number(select.value);update()};
  document.querySelector('#tab-cijferen').addEventListener('change',e=>{if(e.target.name?.startsWith('cijfer-'))update()});
  document.querySelector('#tab-cijferen').addEventListener('click',e=>{if(e.target.closest('.radio-chip,.vink-chip'))queueMicrotask(update)});
 }
 function update(){
  const bereik=App.cijferInstellingen().bereik;
  for(const value of ['meer_dan_een','over_nul']){
   const radio=document.querySelector('[name=cijfer-brug][value="'+value+'"]');
   radio.closest('label').classList.toggle('g-weg',bereik<=100);
   if(radio.checked&&(bereik<=100||value==='over_nul'&&App.cijferInstellingen().bewerking!=='aftrekken'))document.querySelector('[name=cijfer-brug][value=beide]').click();
  }
  const select=document.querySelector('#ck-stijl');if(!select||!select.getClientRects().length)return;
  const c=App.cijferInstellingen();
  select.options[1].textContent=!onthouden(c)?'Gekleurde rangletters':namen[1];
  const id=JSON.stringify({...c,uitzicht:0,invulling:'',schatting:false,startpijl:false});
  if(id!==vorige){voorbeeld=Cijferen.genereer({...c,aantalOefeningen:1})[0];vorige=id;}
  const demo=document.querySelector('.ck-demo');demo.replaceChildren();
  if(!voorbeeld){demo.textContent='Kies een andere combinatie.';return;}
  if(c.uitzicht)demo.innerHTML=eSvg(teken(c,voorbeeld,false));
  else{
   const el=Preview.maakHulpmiddelVoorbeeld({id:'ck',bewerking:'cijferen',config:c,opdrachtzin:'',oefeningen:[voorbeeld],hulpmiddelen:[]});
   demo.append(el);
  }
 }
 function toon(g,k){
  groep=g;
  const el=document.querySelector('#ck-menu');if(!el)return;
  el.hidden=false;
  el.querySelector('select').value=bewaard[g]||0;
  if(k==='cijferen'){const pane=document.querySelector('#tab-cijferen');pane.querySelector('[name=cijfer-invulling]').closest('.config-kaart').before(el);update();}
 }
 return {onthouden,init,toon,update,teken,actief,kaart,kolommen,get uitzicht(){return bewaard[groep]||0}};
})();
document.addEventListener('DOMContentLoaded',CijferKeuze.init);

// Kies de bewerking één keer. Toon alleen varianten die daarbij passen.
function cijferMenu(p,bar,kies,g){
 const ops=[...p.querySelectorAll('[name=cijfer-bewerking]')];
 const basis=ops[0].closest('.config-kaart');
 basis.classList.add('g-weg');
 const meer=p.querySelector('.dg-meer'), les=meer.querySelector('[data-veld=les]');
 const lijst={optellen:[0],aftrekken:[1],vermenigvuldigen:[2,3,4,5],delen:[6,7,8,9]};
 const namen=['Optellen','Aftrekken','Gemengd + en −','Vermenigvuldigen','Delen','Kommagetallen'];
 bar.classList.add('e-form');
 bar.innerHTML='<div class="kaart-titel">Bewerking</div><div class="k-rij">'+namen.map((n,i)=>'<button type="button" data-som="'+i+'">'+n+'</button>').join('')+'</div><label>Oefenvorm<select id="ck-vorm"></select></label>';
 const vorm=bar.querySelector('select');
 let op;
 function variant(){
  const v=vorm.value;
  kies(v==='uitgebreid'?(op==='delen'?2:1):0);
  bar.querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(ops[i].value===op)));
  meer.open=v.startsWith('les');
  if(meer.open){
   les.selectedIndex=+v.slice(3);les.onchange();
   les.closest('label').classList.add('g-weg');
  }
  if(g===2&&v==='uitgebreid'){
   const k=p.querySelector('[data-t=k]'),m=p.querySelector('[data-t=max]');
   k.closest('label').classList.add('g-weg');k.selectedIndex=Number(op==='aftrekken');
   m.value=String(App.cijferInstellingen().bereik);
   k.dispatchEvent(new Event('change',{bubbles:true}));
  }
  CijferKeuze.update();
  p.scrollTop=0;
 }
 function kiesSom(i){
  op=ops[i].value;
  if(!ops[i].checked)ops[i].click();
  vorm.replaceChildren(new Option('Cijferen in een schema','basis'));
  if(g===2&&i<2)vorm.add(new Option('Inwisselen met schatting en controle','uitgebreid'));
  if(g===3){
   if(i===3||i===4)vorm.add(new Option(i===3?'Met deelproducten en controle':'Staartdeling met tussenstappen en controle','uitgebreid'));
   const labels=['Schatten en controleren op ruitjes','Schatten en controleren op ruitjes','Op ruitjes zonder inwisselen','Op ruitjes met één inwisseling','Op ruitjes met één cijfer','Op ruitjes met twee cijfers','Op ruitjes zonder rest','Op ruitjes met rest','Op ruitjes met deler boven 10','Quotiënt, rest en controle'];
   for(const j of lijst[op]||[])vorm.add(new Option(labels[j],'les'+j));
  }
  vorm.parentElement.classList.toggle('g-weg',vorm.length===1);
  variant();
 }
 bar.onclick=e=>{if(e.target.dataset.som!==undefined)kiesSom(+e.target.dataset.som)};
 vorm.onchange=variant;
 kiesSom(Math.max(0,ops.findIndex(r=>r.checked)));
}
