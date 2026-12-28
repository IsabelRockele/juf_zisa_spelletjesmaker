import {initializeApp} from 'https://www.gstatic.com/firebasejs/12.12.1/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/12.12.1/firebase-auth.js';
const app=initializeApp({apiKey:'AIzaSyCYkB9CSNahs1UNv9pduNC7TTsj0LNNHSU',authDomain:'zisa-collegas.firebaseapp.com',projectId:'zisa-collegas',appId:'1:1029178227426:web:cb21cf199072c44b30bcbb'});
const auth=getAuth(app),$=id=>document.getElementById(id),names={ontdek:'Ontdek',pro:'PRO',gratis:'Gratis collega-versie',demo:'Demo'};
let user=null,rows=[],busy=false;
function cell(row,value){const td=document.createElement('td');td.textContent=value;row.append(td);}
function visible(){return rows.filter(r=>$('site').value==='all'||r.site===$('site').value);}
const dagteller=site=>site==='pro'||site==='ontdek';
const eerdereNaam=site=>names[site]+(dagteller(site)?' · eerder':'');
function paint(){
 const data=visible();
 for(const site of ['pro','ontdek']){
 const naam=names[site];
 let sectie=document.getElementById(site+'-dagtelling');
if(!sectie){sectie=document.createElement('section');sectie.id=site+'-dagtelling';$('cards').before(sectie)}
const dagenMetTelling=data.filter(r=>r.site===site&&(r[site+"Start"]!=null||r[site+"Klikken"]));
sectie.hidden=!dagenMetTelling.length;
sectie.replaceChildren();
if(dagenMetTelling.length){
  const kop=document.createElement('h2'),uitleg=document.createElement('p'),tabel=document.createElement('table');
  const som=new Map();let totaal=0,kliks=0;
  for(const rij of dagenMetTelling){
    totaal+=rij[site+"Start"]||0;
    for(const t of Object.values(rij[site+"Klikken"]||{})){som.set(t.naam,(som.get(t.naam)||0)+t.aantal);kliks+=t.aantal}
  }
  kop.textContent=naam+' · '+totaal+' keer geladen · '+kliks+' toolklikken';
  uitleg.textContent='Elke keer dat iemand het startscherm laadt telt mee, ook bij vernieuwen. Eén leerkracht kan dus meermaals meetellen. De tabellen hieronder met bezoeken en unieke browsers tonen voor '+naam+' alleen de eerdere bezoekmeting.';
  const rij=tabel.insertRow();for(const naam of ['Tool','Klikken']){const th=document.createElement('th');th.textContent=naam;rij.append(th)}
  for(const [naam,n] of [...som].sort((a,b)=>b[1]-a[1])){const tr=tabel.insertRow();cell(tr,naam);cell(tr,n)}
  sectie.append(kop,uitleg,tabel);
  const perDag=document.createElement('details'),label=document.createElement('summary'),dagen=document.createElement('table');
  label.textContent=naam+' per dag';perDag.append(label,dagen);
  const head=dagen.insertRow();for(const naam of ['Datum','Startscherm geladen','Toolklikken']){const th=document.createElement('th');th.textContent=naam;head.append(th)}
  for(const d of [...dagenMetTelling].sort((a,b)=>b.date.localeCompare(a.date))){
    const tr=dagen.insertRow();cell(tr,d.date);cell(tr,d[site+"Start"]||0);cell(tr,Object.values(d[site+"Klikken"]||{}).reduce((n,t)=>n+t.aantal,0));
  }
  sectie.append(perDag);
}
 }
 $('cards').replaceChildren();
 for(const [site,name] of Object.entries(names)){
  if($('site').value!=='all'&&$('site').value!==site)continue;
  const values=data.filter(r=>r.site===site&&(!dagteller(site)||r.visits!=null||r.browsers!=null)),card=document.createElement('article');card.className='card';
  const title=document.createElement('h2');if(dagteller(site)&&!values.length)continue;title.textContent=dagteller(site)?name+' · eerdere bezoekmeting':name;card.append(title);
  const number=document.createElement('div');number.className='number';number.textContent=values.length?values.reduce((n,r)=>n+(r.visits||0),0):'—';card.append(number);
  const label=document.createElement('p');label.textContent='bezoeken in deze periode';card.append(label);
  const unique=document.createElement('p');unique.textContent=values.length?values.reduce((n,r)=>n+(r.browsers||0),0)+' unieke browsers per dag opgeteld':'Nog geen metingen';card.append(unique);$('cards').append(card);
 }
 const tools=new Map();for(const row of data)for(const tool of row.tools||[]){const key=row.site+'|'+tool.name;const previous=tools.get(key)||{name:tool.name,site:row.site,opens:0};previous.opens+=tool.opens;tools.set(key,previous);}
 $('tools').replaceChildren();for(const t of [...tools.values()].sort((a,b)=>b.opens-a.opens)){const tr=document.createElement('tr');[t.name,eerdereNaam(t.site),t.opens].forEach(v=>cell(tr,v));$('tools').append(tr);}
 if(!tools.size){const tr=document.createElement('tr');cell(tr,'Nog geen toolopeningen gemeten.');$('tools').append(tr);}
 $('daily').replaceChildren();for(const r of data.filter(r=>!dagteller(r.site)||r.visits!=null||r.browsers!=null).sort((a,b)=>b.date.localeCompare(a.date)||a.site.localeCompare(b.site))){const tr=document.createElement('tr');[r.date,eerdereNaam(r.site),r.browsers||0,r.visits||0].forEach(v=>cell(tr,v));$('daily').append(tr);}
}
async function load(){if(!user||busy)return;busy=true;$('status').textContent='Cijfers laden…';try{const token=await user.getIdToken();const response=await fetch('https://europe-west1-zisa-spelletjesmaker-pro.cloudfunctions.net/readZisaTraffic?days='+$('days').value,{headers:{Authorization:'Bearer '+token},cache:'no-store'});if(!response.ok)throw Error(response.status===403?'Dit overzicht is alleen voor Isabel.':'Cijfers laden lukt niet. Probeer opnieuw.');rows=(await response.json()).rows;paint();$('content').hidden=false;$('status').textContent='Bijgewerkt om '+new Date().toLocaleTimeString('nl-BE',{hour:'2-digit',minute:'2-digit'});}catch(e){$('status').textContent=e.message;}finally{busy=false;}}
onAuthStateChanged(auth,u=>{user=null;$('content').hidden=true;rows=[];if(!u){$('status').replaceChildren();const a=document.createElement('a');a.href='login_collega.html';a.textContent='Meld aan met je gratis collega-account om je statistieken te bekijken.';$('status').append(a);return;}if(u.email?.toLowerCase()!=='isabel.rockele@bsdelinde.net'){$('status').textContent='Dit overzicht is alleen voor Isabel.';return;}user=u;load();});
$('days').onchange=load;$('site').onchange=paint;$('refresh').onclick=load;
$('csv').onclick=()=>{
 const data=visible();
 const nieuw=r=>dagteller(r.site)&&(r[r.site+'Start']!=null||r[r.site+'Klikken']);
 const sites=['pro','ontdek'].filter(site=>data.some(r=>r.site===site&&nieuw(r)));
 const lines=[['Datum','Omgeving','Unieke browsers per dag','Bezoeken','Tool','Toolopeningen']];
 for(const site of sites)lines[0].push(names[site]+' startscherm geladen',names[site]+' toolklikken');
 for(const r of data){
   if(nieuw(r)){
     const leeg=Array(2*sites.indexOf(r.site)).fill('');
     lines.push([r.date,names[r.site],'','','','',...leeg,r[r.site+'Start']||0,'']);
     for(const t of Object.values(r[r.site+'Klikken']||{}))lines.push([r.date,names[r.site],'','',t.naam,'',...leeg,'',t.aantal]);
     if(r.visits==null&&r.browsers==null&&!r.tools?.length)continue;
   }
   if(r.visits!=null||r.browsers!=null||!nieuw(r))lines.push([r.date,eerdereNaam(r.site),r.browsers||0,r.visits||0,'','']);
   for(const t of r.tools||[])lines.push([r.date,eerdereNaam(r.site),'','',t.name,t.opens]);
 }
 const csv='\ufeff'+lines.map(row=>[...row,...Array(lines[0].length-row.length).fill('')].map(v=>'"'+String(v).replace(/"/g,'""')+'"').join(';')).join('\r\n');const url=URL.createObjectURL(new Blob([csv],{type:'text/csv;charset=utf-8'}));const a=document.createElement('a');a.href=url;a.download='zisa-statistieken.csv';a.click();setTimeout(()=>URL.revokeObjectURL(url),1000);};
setInterval(()=>{if(document.visibilityState==='visible')load();},30000);
