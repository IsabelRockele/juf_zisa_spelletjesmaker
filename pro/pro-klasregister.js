const Register=(()=>{
 const reasons={controle:'Aanvraag nog nakijken',school:'Afspraak met de school',techniek:'Technisch probleem',overig:'Andere uitzondering'}
 const initial=()=>({version:0,request:null,hold:null})
 function valid(x){
  return x&&Number.isSafeInteger(x.version)&&x.version>=0&&
   (x.request===null||Number.isSafeInteger(x.request)&&x.request>0)&&
   (x.hold===null||x.hold&&Object.hasOwn(reasons,x.hold.reason)&&Number.isSafeInteger(x.hold.since)&&x.hold.since>0)
 }
 function state(x,school){
  if(school)return 'school'
  if(!valid(x))return 'unknown'
  if(x.request&&x.hold)return 'both'
  return x.request?'request':x.hold?'hold':'none'
 }
 const labels={school:'Eigen schoolaccount · beschermd',unknown:'Controle nodig · beschermd',both:'Teruggave én uitzondering',request:'Teruggave gevraagd',hold:'Uitzondering actief',none:'Geen openstaande aanvraag of uitzondering'}
 const actions={open:'Teruggave registreren',pause:'Uitzondering toevoegen',returned:'Teruggave bevestigd',withdrawn:'Verzoek ingetrokken',resume:'Uitzondering beëindigd'}
 function change(x,cmd,now){
  if(!valid(x)||!Number.isSafeInteger(now)||now<1||cmd.version!==x.version||!Object.hasOwn(actions,cmd.action))throw Error('Controleer de actuele status.')
  if(Object.keys(cmd).some(k=>!['version','action','reason','confirmed'].includes(k)))throw Error('Onverwacht veld.')
  const y={...x,version:x.version+1}
  switch(cmd.action){
   case 'open':if(x.request)throw Error('Er loopt al een verzoek.');y.request=now;break
   case 'pause':if(x.hold||!Object.hasOwn(reasons,cmd.reason))throw Error('Controleer de uitzondering.');y.hold={reason:cmd.reason,since:now};break
   case 'returned':case 'withdrawn':if(!x.request||cmd.confirmed!==true)throw Error('Bevestiging ontbreekt.');y.request=null;break
   case 'resume':if(!x.hold||cmd.confirmed!==true)throw Error('Bevestiging ontbreekt.');y.hold=null;break
  }
  return y
 }
 return {initial,valid,state,labels,actions,change,reasons}
})()
export function setupRegister(load){
 const host=document.createElement('div')
 document.body.append(host)
 const root=host.attachShadow({mode:'open'})
 root.innerHTML="<style>\n*{box-sizing:border-box}:host{margin:0;color:#163f44;font:17px/1.48 Nunito,system-ui;background:#fcfaf5}header{background:#fff;border-bottom:1px solid #e4e0d7}main,header>div{max-width:970px;margin:auto;padding:21px 24px}header>div,.row,.top,.item{display:flex;align-items:center;gap:14px;justify-content:space-between}b.brand{font-size:21px;color:#0f625c}h1,h2,h3,p{margin:0 0 8px}h1{font-size:clamp(26px,4vw,36px);letter-spacing:-.7px}h2{font-size:24px}h3{font-size:19px}small,.hint{color:#48636a;font-size:15px}.tag,button,select,input{font:inherit;border:1px solid #c7d9d7;border-radius:12px;padding:10px 15px;background:#fff;color:inherit}button{cursor:pointer;font-weight:800;font-size:16px}button:hover,button:focus-visible,button[aria-pressed=true]{background:#e2f5ee;border-color:#1d6b66}button.primary{background:#105d58;color:white;border:1px solid #105d58}button.primary:hover{background:#084743}.tag{display:inline-block;font-size:14px;font-weight:800;padding:5px 11px;background:#edf3f5;border:none}.request,.both,.proef{background:#ffedc5;color:#694614}.hold{background:#f1e8ff;color:#604682}.school{background:#d9f3e8;color:#175d48}.top{margin:22px 0 13px;flex-wrap:wrap}.top input{flex:1;min-width:170px}.filters{display:flex;gap:6px;flex-wrap:wrap}.row{padding:18px 22px;background:#fff;border:1px solid #e8e4da;border-radius:18px;box-shadow:0 3px 0 #f0ece1;margin:12px 0}.row>div{flex:1}.row strong{display:block;font-size:19px}.row small{display:block}.note{border-left:4px solid #99cdbb;background:#eff7f1;border-radius:10px;padding:13px 17px;margin:18px 0}.item{margin:12px 0;border-top:1px solid #e2e8e4;padding-top:16px;flex-wrap:wrap}.item>div{flex:1;min-width:160px}dialog{border:none;padding:0;max-width:min(620px,96vw);width:100%;border-radius:22px;background:#fffefa;color:inherit;max-height:92dvh}dialog::backdrop{background:#19383782}.head{padding:18px 24px;background:#deefe6;display:flex;align-items:center;justify-content:space-between;gap:10px}.head h2{margin:0}.inside{padding:18px 24px}.bar{display:flex;gap:8px;flex-wrap:wrap;margin:15px 0 5px}label,select{display:block;margin:10px 0;width:100%}input[type=checkbox]{accent-color:#105d58;width:18px;height:18px;vertical-align:middle}summary{cursor:pointer;font-weight:700}details{margin-top:20px}li{margin:5px 0}#notice{color:#18584e}#notice:empty{display:none}button:disabled{opacity:.5;cursor:default}@media(max-width:680px){main,header>div{padding:16px}.row{flex-wrap:wrap;padding:16px;gap:10px}.row>div{flex-basis:100%}.row button{margin-left:auto}.tag{max-width:100%}.inside{padding:15px}header b.brand{font-size:17px}h2{font-size:20px}.top input{flex-basis:100%}}\n#register{width:1000px;max-width:96vw;overflow:auto}#register header{position:sticky;top:0;z-index:1}.row strong{overflow-wrap:anywhere}.row>div{min-width:0}button:focus-visible{outline:2px solid teal}#warning:empty{display:none}#warning{font-weight:bold}#name{overflow-wrap:anywhere}@media(max-width:600px){header>div{flex-wrap:wrap;gap:4px;padding:8px 14px}} </style>\n<dialog id=\"register\" aria-label=\"Leerlinggegevens\"><header><div><b class=\"brand\">Zisa Tools PRO · Kopersbeheer</b><div><button id=\"refresh\">Vernieuwen</button> <button id=\"done\">Sluiten</button></div></div></header>\n<main><h1>Leerlinggegevens</h1><p>Vraagt een leerkracht of school gegevens terug? Registreer de vraag hier. Zo weet je dat de gegevens van Huistaken, Klasbord en Kindbord bewaard moeten blijven.</p>\n<div class=\"note\">Registreer een vraag per e-mail zelf. PRO slaat je schoolaccount, openstaande verzoeken en uitzonderingen over. Alleen einddatums vanaf 1 januari 2027 tellen mee. Een registratie verandert niets aan de toegang tot PRO.</div><p id=\"warning\" role=\"status\"></p>\n<div class=\"top\"><input type=\"search\" id=\"search\" aria-label=\"Zoek een koper\" placeholder=\"Zoek op e-mailadres\"><div class=\"filters\" id=\"filters\"></div></div>\n<div id=\"list\"></div><p class=\"hint\">Een blokkering verandert de einddatum van het abonnement niet. Ze geeft geen toegang tot PRO. Eigen afbeeldingen voor hoekenwerk en instellingen blijven behouden.</p></main>\n<dialog id=\"edit\" aria-labelledby=\"name\"><div class=\"head\"><div><small>Leerlinggegevens · PRO</small><h2 id=\"name\"></h2></div><button id=\"close\" aria-label=\"Sluiten\">✕</button></div><div class=\"inside\"><p id=\"notice\" role=\"status\"></p><div id=\"body\"></div></div></dialog></dialog>\n"
 const $=s=>root.querySelector(s),box=$('#register'),dlg=$('#edit'),R=Register
 let mode=0,selected,busy=false,people=[],store=new Map()
 const when=t=>new Date(t).toLocaleString('nl-BE',{day:'numeric',month:'long',year:'numeric',hour:'2-digit',minute:'2-digit'})
 const escape=v=>String(v).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;').replaceAll('"','&quot;')
 const read=id=>store.get(id)
 const call=async input=>(await load({proRegister:input})).data
 const message='De gegevens konden niet bevestigd worden. Vernieuw de lijst en controleer de status.'
 async function refresh(){
  if(busy)return
  busy=true
  $('#warning').textContent='PRO-accounts ophalen…'
  $('#list').replaceChildren();$('#filters').replaceChildren();people=[];store.clear()
  try{
   const {people:items}=await call({action:'list'})
   const sorted=items.sort((a,b)=>Number(b.school)-Number(a.school)||a.email.localeCompare(b.email,'nl-BE'))
   people=sorted.map(a=>{
    store.set(a.id,{...a,events:[]})
    return [a.id,a.school?'Mijn schoolaccount':escape(a.email),a.school?escape(a.email):'PRO',a.ambiguous?'Controleer de accountkoppeling':'']
   })
   $('#warning').textContent='';render()
  }catch{$('#warning').textContent='Het overzicht is niet beschikbaar. Meld je aan met je eigen beheeraccount en probeer opnieuw.'}
  finally{busy=false}
 }
 document.getElementById('kopers-register').onclick=()=>{
  mode=0;$('#search').value='';box.showModal();refresh()
 }
 $('#refresh').onclick=refresh
 $('#done').onclick=()=>box.close()
 box.onclose=()=>{store.clear();people=[];$('#list').replaceChildren()}
 async function save(id,cmd){
  const a=read(id)
  const data=await call({action:'save',uid:id,account:a.email,cmd})
  if(data.state.version!==a.state.version+1)throw Error()
  store.set(id,{...a,...data,events:[data.event,...a.events]})
 }
 const status=a=>R.state(a.state,a.school)
function render(){
 const q=$('#search').value.toLowerCase().trim()
 const all=people.map(([id,n,e,p])=>({id,n,e,p,...read(id)}))
 const filters=[['PRO-accounts',a=>true],['Teruggave',a=>a.state.request],['Uitzonderingen',a=>a.school||a.state.hold]]
 $('#filters').innerHTML=filters.map(([name,filter],i)=>'<button data-mode="'+i+'" aria-pressed="'+(mode===i)+'">'+name+' ('+all.filter(filter).length+')</button>').join('')
 $('#list').innerHTML=all.filter(filters[mode][1]).filter(a=>(a.n+' '+a.e).toLowerCase().includes(q)).map(a=>'<section class="row"><div><strong>'+a.n+'</strong><small>'+a.e+(a.p?' · '+a.p:'')+'</small></div><span class="tag '+status(a)+'">'+R.labels[status(a)]+(a.school&&a.state.request?' · Teruggave gevraagd':'')+'</span><button '+(a.ambiguous?"disabled":"")+' data-id="'+a.id+'">Beheren</button></section>').join('')||'<p>Geen kopers gevonden.</p>'
}
function show(message=''){
 const a=read(selected),x=a.state
 $('#name').textContent=a.school?'Mijn schoolaccount':a.email
 $('#notice').textContent=message
 $('#body').innerHTML=(a.school?'<p class="note"><b>Vaste bescherming.</b> Je schoolaccount is apart beschermd, ook na de afhandeling van een verzoek.</p>':'')+
 '<div class="item"><div><h3>Teruggaveverzoek</h3>'+(x.request?'Geregistreerd op '+when(x.request):'Geen openstaand verzoek.')+'</div>'+(x.request?'<button data-act="returned">Afhandelen</button>':'<button class="primary" data-act="open">Teruggave registreren</button>')+'</div>'+
 (a.school?'':'<div class="item"><div><h3>Andere uitzondering</h3>'+(x.hold?R.reasons[x.hold.reason]+' · '+when(x.hold.since):'Pauzeer de opruiming voor dit account.')+'</div>'+(x.hold?'<button data-act="resume">Uitzondering beëindigen</button>':'<button data-act="pause">Uitzondering toevoegen</button>')+'</div>')+
 '<p class="note">'+(status(a)==='none'?'Geen blokkering geregistreerd. De overige veiligheidscontroles blijven gelden.':'De leerlinggegevens van dit account blijven beschermd.')+'</p>'+
 '<p class="hint">Een e-mail wordt niet vanzelf geregistreerd. We bewaren de status, de gekozen reden, het tijdstip en wie de actie uitvoerde. Je hoeft geen leerlingnamen of berichttekst in te voeren.</p>'+
 '<details><summary>Geschiedenis</summary><ul>'+a.events.map(v=>'<li>'+when(v.at)+' · '+R.actions[v.action]+'</li>').join('')+(a.events.length?'':x.request?'<li>Verzoek geregistreerd</li>':'<li>Nog geen wijzigingen.</li>')+'</ul></details>'
 $('#body').querySelectorAll('[data-act]').forEach(b=>b.onclick=()=>edit(b.dataset.act,x.version))
 if(!dlg.open)dlg.showModal()
 dlg.scrollTop=0
}
function edit(action,version){
 const finish=['returned','resume'].includes(action)
 const title={open:'Teruggave registreren',pause:'Uitzondering toevoegen',returned:'Verzoek afhandelen',resume:'Uitzondering beëindigen'}[action]
 $('#body').innerHTML='<h3>'+title+'</h3>'+(action==='pause'?'<label>Waarom wil je de gegevens bewaren?<select id="reason">'+Object.entries(R.reasons).map(([v,n])=>'<option value="'+v+'">'+n+'</option>').join('')+'</select></label>':action==='returned'?'<label>Wat is er gebeurd?<select id="result"><option value="returned">De ontvangst van de gegevens is bevestigd</option><option value="withdrawn">De aanvrager heeft het verzoek ingetrokken</option></select></label>':'')+
 (finish?'<p>Dit wist niets. Als er geen andere blokkering is, kan het account bij een volgende controle opnieuw beoordeeld worden.</p><label><input id="confirm" type="checkbox"> Ik heb dit gecontroleerd.</label>':'<p>Je registreert een blokkering voor Huistaken en beide takenborden tot je dit zelf afhandelt. Je hoeft hier geen leerlinggegevens in te vullen.</p>')+
 '<div class="bar"><button id="back">Annuleren</button><button class="primary" id="save" '+(finish?'disabled':'')+'>Opslaan</button></div>'
 $('#notice').textContent=''
 if(finish)$('#confirm').onchange=()=>$('#save').disabled=!$('#confirm').checked
 $('#back').onclick=()=>show()
 $('#save').onclick=async()=>{if(busy)return;busy=true;$('#save').disabled=true;$('#back').disabled=true;$('#notice').textContent='Opslaan…'
 const cmd={action:$('#result')?.value||action,version}
 if(finish)cmd.confirmed=$('#confirm').checked
 if(action==='pause')cmd.reason=$('#reason').value
 try{await save(selected,cmd);render();show('Registratie opgeslagen.')}catch{dlg.close();$('#warning').textContent=message}finally{busy=false}
 }
 $('#back').focus()
}
$('#filters').onclick=e=>{if(e.target.dataset.mode!=null){mode=+e.target.dataset.mode;render()}}
$('#search').oninput=render

 $('#list').onclick=async e=>{
  const id=e.target.dataset.id
  if(!id||busy)return
  const a=read(id)
  if(a.ambiguous)return
  busy=true;$('#warning').textContent='Registratie ophalen…'
  try{
   const data=await call({action:'read',uid:id,account:a.email})
   if(!box.open)return
   selected=id
   store.set(id,{...a,...data})
   $('#warning').textContent=''
   render();show()
  }catch{$('#warning').textContent=message}
  finally{busy=false}
 }
 $('#close').onclick=()=>{if(!busy)dlg.close()}
 dlg.oncancel=box.oncancel=e=>{if(busy)e.preventDefault()}
 dlg.onclose=()=>($('#list').querySelector('[data-id="'+selected+'"]')||$('#search')).focus()
}

