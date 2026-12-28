// PRO • tijdelijke toegang. Enkel de leerkracht spreekt de privécollectie aan.
(function(){
'use strict';
const token=n=>Array.from(crypto.getRandomValues(new Uint8Array(n)),x=>x.toString(16).padStart(2,'0')).join('');
const copy=o=>JSON.parse(JSON.stringify(o));
const ui=(parent,type,text='',action=null)=>{
 const el=document.createElement(type);el.textContent=text;parent.append(el);
 if(action)el.onclick=async()=>{el.disabled=true;try{await action()}catch(e){alert('Niet bevestigd. Controleer je verbinding en probeer opnieuw.')}finally{el.disabled=false}};
 return el;
};
const button=(root,text,fn)=>ui(root,'button',text,fn);
function project(boards,approved=new Set()){
 const rows=[],mapping=[],pictures=[];
 function picture(src){
 if(typeof src!=='string'||!/^data:image[/](png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(src))return -1;
 let i=pictures.indexOf(src);if(i<0)i=pictures.push(src)-1;return i;
 }
 boards.forEach((b,ix)=>{
 const s=b.read();
 for(const p of s.pupils){
 const tasks=b.tasks(p);
 const same=s.pupils.filter(q=>q.voornaam===p.voornaam);
 const name=String(p.voornaam||'Leerling').slice(0,42)+(same.length>1?' '+(same.indexOf(p)+1):'');
 const cells=tasks.map(t=>{
 const v=s.progress?.[p.id]?.[t.id]||{};
 const icon=s.customIcons?.[t.id];
 return {naam:String(t.label||'Taak').slice(0,70),icoon:String(t.icon||'⭐').slice(0,12),
 prent:picture(icon),
 status:[1,2].includes(v.status)?v.status:0,smiley:[1,2,3,4].includes(v.smiley)?v.smiley:0};
 });
 const avatar=s.pupilPhotos?.[p.id];rows.push({naam:name,groep:ix+1,taken:cells,symbool:approved.has(avatar)?picture(avatar):-1});
 mapping.push({board:b,pid:p.id,ids:tasks.map(t=>t.id)});
 }
 });
 return {rows,mapping,pictures};
}
const SCHOOLTIJD=7*60*60*1000;
const faces=['','😊','🙂','😐','😟'];
const stateCode=v=>v?.status===1?5:v?.status===2?(v.smiley||0):-1;
const label=v=>v===-1?'':v===5?'Nog bezig':'Klaar '+(faces[v]||'');
const links=(db,uid,k)=>db.doc('klasbord/'+uid+'/qr/'+k);
const board=(db,uid,k)=>db.doc('klasbord/'+uid+'/bordenV2/'+k);
const session=(db,id)=>db.doc('proBordSessies/'+id);
const screen=ref=>ref.collection('scherm').doc('bord');
let active=null;
function preview(boards,icons){
 const v=project(boards,icons),bezocht={},keys=boards.map(b=>b.key);
 const refs=keys.map(()=>({})),cols=new Map();
 let seq=0;
 v.rows.forEach((row,i)=>{
 const map=v.mapping[i];
 row.taken.forEach((t,j)=>{
 const field='c'+seq++,code=stateCode(t);
 refs[keys.indexOf(map.board.key)][field]={p:map.pid,t:map.ids[j],code};
 if(!cols.has(map.ids[j]))cols.set(map.ids[j],'t'+cols.size);
 t.kolom=cols.get(map.ids[j]);t.key=field;bezocht[field]=code;
 delete t.status;delete t.smiley;
 });
 });
 return {keys,refs,publicData:{rijen:v.rows,prenten:v.pictures,bezocht,laatste:''}};
}
// Alleen de aangemelde eigenaar kan tabletregistraties in het privébord overnemen.
function merge(data,ref,values){
 const s=copy(data);
 for(const [key,{p,t,code}] of Object.entries(ref)){
 const value=values[key];if(code===value)continue;
 if(!Number.isInteger(value)||value<0||value>5||!s.pupils.some(q=>q.id===p)||Object.hasOwn(Object.prototype,p)||Object.hasOwn(Object.prototype,t))throw Error('Controle nodig');
 const cell=(((s.progress??={})[p]??={})[t]??={});
 if(stateCode(cell)!==code&&stateCode(cell)!==value)throw Error('Afwijkende registratie');
 cell.status=value===5?1:2;cell.smiley=value===5?0:value;
 }
 return s;
}
async function stop(adapter,id){
 const {db,user:{uid}}=adapter,ref=session(db,id);
 // Stop eerst nieuwe invoer. Bij een conflict blijven beide versies beschikbaar.
 await ref.update({open:false});
 const result=await db.runTransaction(async tx=>{
 const s=(await tx.get(screen(ref))).data();
 if(!s)return [];
 const meta=(await tx.get(db.doc('klasbord/'+uid+'/sessies/'+id))).data();
 const pending=[];
 for(const k of meta.keys){
 const l=links(db,uid,k),b=board(db,uid,k);
 const map=(await tx.get(l)).data(),data=(await tx.get(b)).data();
 if(!data||map.id!==id)throw Error('Controle nodig');
 pending.push({k,b,l,value:merge(data,map.refs,s.bezocht)});
 }
 for(const v of pending){tx.set(v.b,v.value);tx.delete(v.l)}
 tx.delete(screen(ref));tx.delete(db.doc('klasbord/'+uid+'/sessies/'+id));
 return pending;
 });
 for(const v of result)adapter.accept?.(v.k,v.value);
 return result;
}
async function manage(adapter,id,boards=[]){
 if(active){if(active.id!==id)throw Error();return}
 const {db}=adapter,ref=session(db,id),data=(await screen(ref).get({source:'server'})).data();
 if(!data)return;
 const box=ui(document.body,'dialog');box.className='tb-qr';
 box.addEventListener('cancel',e=>e.preventDefault());
 const title=ui(box,'h2','iPad in de hoek');
 ui(box,'p','Scan één keer per iPad. Laat de pagina op de iPad open. Op het smartboard mag je intussen iets anders tonen. Open dit bord later opnieuw om te stoppen en de registraties over te nemen.');
 ui(box,'strong','7 uur geldig · tot '+new Date(data.tot).toLocaleTimeString('nl-BE',{hour:'2-digit',minute:'2-digit'}));
 const url=new URL(data.kind?'meedoen.html':'meeklas.html',location.href);url.hash=id;
 const qr=ui(box,'div');qr.className='tb-code';
 if(window.QRCode)new QRCode(qr,{text:url.href,width:210,height:210,correctLevel:QRCode.CorrectLevel.M});
 ui(box,'small','Iedereen met de tijdelijke link kan dit bord gebruiken. Toon de code alleen in de klas.');
 button(box,'Link kopiëren',()=>navigator.clipboard.writeText(url.href));
 button(box,'Afdrukken',()=>window.print());
 const info=ui(box,'p'),live=ui(box,'div');
 const end=button(box,'Stop en bewaar op mijn bord',finish);end.className='tb-end';
 let busy=false,unsub=()=>{},timer;
 function close(){unsub();clearTimeout(timer);box.close();box.remove();active=null}
 async function finish(){
 if(busy)return;busy=true;end.disabled=true;qr.hidden=true;
 try{
 const saved=await stop(adapter,id);
 for(const b of boards){const v=saved.find(item=>item.k===b.key);if(v){b.read().progress=v.value.progress||{};b.refresh()}}
 close();
 if(!boards.length||!saved.length)location.reload();
 }catch(e){title.textContent='Controleer de verbinding';info.textContent='Het bewaren is nog niet bevestigd. Probeer opnieuw. Bij een verschil blijven beide versies apart bewaard.';busy=false;end.disabled=false}
 }
 active={id,finish};
 box.showModal();
 unsub=screen(ref).onSnapshot(d=>{
 if(busy||d.metadata.hasPendingWrites)return;
 if(!d.exists){close();location.reload();return}
 const s=d.data();live.replaceChildren();
 for(const r of s.rijen){
 const names=r.taken.filter(t=>s.bezocht[t.key]!==-1).map(t=>t.naam+' · '+label(s.bezocht[t.key]));
 if(names.length)ui(live,'p',r.naam+' — '+names.join(', '));
 }
 },()=>{info.textContent='Geen actuele verbinding. Controleer het bord later.'});
 timer=setTimeout(finish,Math.max(1,data.tot-Date.now()));
}
async function start(boards,adapter){
 if(active)return;
 const {db,user}=adapter;
 if(!user||user.isAnonymous||!boards.length||boards.some(b=>!b.read()?.pupils?.length))throw Error();
 const icons=boards.flatMap(b=>Object.values(b.read().pupilPhotos||{})).filter(Boolean);
 const approved=new Set(icons.length&&confirm('Ook de klassymbolen tonen? Gebruik liefst geen foto van een kind. Kies Annuleren om zonder symbolen te starten.')?icons:[]);
 const {keys,refs,publicData}=preview(boards,approved);
 if(new Set(keys).size!==keys.length||!Object.keys(publicData.bezocht).length)throw Error('Kies taken');
 if(new TextEncoder().encode(JSON.stringify(publicData)).length>970000){alert('De prenten op dit bord zijn te groot om samen te delen. Je privébord blijft bewaard.');return}
 const id=token(24),ref=session(db,id);
 await ref.set({owner:user.uid,start:firebase.firestore.FieldValue.serverTimestamp(),open:true});
 const eind=(await ref.get({source:'server'})).data().start.toMillis()+SCHOOLTIJD;
 await db.runTransaction(async tx=>{
 for(const k of keys){
 if((await tx.get(links(db,user.uid,k))).exists)throw Error('Er loopt al een sessie');
 const v=(await tx.get(board(db,user.uid,k))).data();
 if(!v||adapter.matches&&!adapter.matches(k,v))throw Error('Bord gewijzigd');
 }
 keys.forEach((k,i)=>tx.set(links(db,user.uid,k),{id,refs:refs[i]}));
 tx.set(db.doc('klasbord/'+user.uid+'/sessies/'+id),{keys});
 tx.set(screen(ref),{...publicData,kind:location.pathname.endsWith("takenbord_kind.html"),tot:eind});
 });
 if(location.search.includes('samen=')){const clean=new URL(location.href);clean.searchParams.delete('samen');history.replaceState(null,'',clean.href)}
 await manage(adapter,id,boards);
}
const opening=new Map();
async function resume(adapter,k){
 const {db,user}=adapter;
 const item=(await links(db,user.uid,k).get({source:'server'})).data();
 if(!item)return;
 if(!opening.has(item.id)){
 const job=(async()=>{
 const data=(await session(db,item.id).get({source:'server'})).data();
 if(!data.open||data.start.toMillis()+SCHOOLTIJD<=Date.now()){await stop(adapter,item.id);return}
 await manage(adapter,item.id);
 })();
 opening.set(item.id,job);job.finally(()=>opening.delete(item.id)).catch(()=>{});
 }
 await opening.get(item.id);
}

// Vertaal de beperkte QR-weergave naar de bestaande schermen.
function guestState(data,group=1){
 const s={pupils:[],pupilPhotos:{},activeTasks:[],progress:{},customTasks:[],customIcons:{},personalAssignments:{},pupilTaskOverrides:{},taskLabelOverrides:{},kindBoardOnlyPersonal:true,showSmileys:true};
 const fields={},seen=new Set();
 const image=k=>Number.isInteger(k)&&typeof data.prenten[k]==='string'&&/^data:image[/](png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(data.prenten[k]);
 data.rijen.forEach((r,i)=>{
 if(r.groep!==group)return;
 const pid='p'+i;s.pupils.push({id:pid,voornaam:r.naam});s.progress[pid]={};fields[pid]={};
 if(image(r.symbool))s.pupilPhotos[pid]=data.prenten[r.symbool];
 const tasks=r.taken.map(t=>{
 if(typeof t.kolom!=='string'||!/^t[0-9]+$/.test(t.kolom)||!/^c[0-9]+$/.test(t.key)||![-1,0,1,2,3,4,5].includes(data.bezocht[t.key]))throw Error('Ongeldig bord');
 const tid=t.kolom,v=data.bezocht[t.key],item={id:tid,label:t.naam,icon:t.icoon};
 if(image(t.prent))s.customIcons[tid]=data.prenten[t.prent];
 s.progress[pid][tid]={status:v===-1?0:v===5?1:2,smiley:v>0&&v<5?v:0};
 fields[pid][tid]=t.key;
 if(!seen.has(tid)){s.customTasks.push(item);seen.add(tid)}
 return item;
 });
 s.personalAssignments[pid]=tasks.map(t=>t.id);s.pupilTaskOverrides[pid]={extra:tasks};
 });
 return {s,fields};
}
async function join(db,uid,id){
 if(!/^[a-f0-9]{48}$/.test(id))throw Error();
 const ref=screen(session(db,id));let unsub,timer,done=false,cache,group=1,queue=Promise.resolve(),pending=0;
 function finish(){
 done=true;clearTimeout(timer);unsub?.();cache=null;
 document.body.replaceChildren();ui(document.body,'h2','Dit bord is gesloten. Vraag je leerkracht om de huidige QR-code.');
 }
 function paint(){
 if(done||!cache||pending)return;
 try{window.toonBord(guestState(cache,group).s)}catch{finish()}
 }
 window.addEventListener('beforeunload',event=>{if(pending&&!done){event.preventDefault();event.returnValue=''}});
 window.stuurVak=(pid,tid,value)=>{
 if(done||!cache)return;
 if(Date.now()>=cache.tot)return finish();
 const key=guestState(cache,group).fields[pid]?.[tid];if(!key)return;
 const v=stateCode(value);
 pending++;
 queue=queue.then(async()=>{
 if(done)return;
 await ref.update({['bezocht.'+key]:v,laatste:key});
 cache.bezocht[key]=v;
 }).catch(()=>{finish();alert('Niet bewaard. Vraag de leerkracht om de verbinding te controleren.')}).finally(()=>{pending--;paint()});
 };
 unsub=ref.onSnapshot(d=>{
 if(done||d.metadata.hasPendingWrites)return;
 if(!d.exists||d.data().tot<=Date.now())return finish();
 const first=!cache;cache=d.data();clearTimeout(timer);timer=setTimeout(finish,Math.max(1,cache.tot-Date.now()));
 if(first&&cache.rijen.some(r=>r.groep===2)){
 const nav=ui(document.body,'div');nav.style.cssText='position:fixed;bottom:10px;left:8px;z-index:5000;background:white;padding:5px;border-radius:12px';
 for(const i of [1,2]){const btn=button(nav,'Groep '+i,()=>{group=i;paint()});btn.style.cssText='padding:10px;margin:2px;cursor:pointer'}
 }
 paint();
 },finish);
 function checkTime(){
 if(!done&&cache&&Date.now()>=cache.tot)finish();
 }
 document.addEventListener('visibilitychange',checkTime);
 window.addEventListener('focus',checkTime);
 window.addEventListener('pageshow',e=>{checkTime();if(e.persisted&&!done)location.reload()});
 window.addEventListener('pagehide',e=>{if(!e.persisted)finish()});
 
}
window.BordQR={start,join,preview,guestState,merge,resume,links,stop:()=>active?.finish()};
})();
