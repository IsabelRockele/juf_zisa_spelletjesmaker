const worker='https://delinde-zisa-gratis.rockele.workers.dev';
const s=sessionStorage,key='schoolGratis',channel=typeof BroadcastChannel==='function'?new BroadcastChannel('zisa-gratis-1'):null;
let klaar=false,gestopt=false,controleBezig=false,deadline,waarschuwing,authUit;
const lokaal=['localhost','127.0.0.1','[::1]'].includes(location.hostname);
const lees=()=>JSON.parse(s.getItem(key)||'null');
class Geweigerd extends Error {}
class WachtOpSchool extends Error {}
let verleng,herkansing;
async function post(pad,pakket){
 const r=await fetch(worker+pad,{method:'POST',redirect:'error',headers:{'Content-Type':'application/json'},body:JSON.stringify({pakket}),signal:AbortSignal.timeout(18000)});
 if([401,403].includes(r.status))throw new Geweigerd();
 if(r.status===409)throw new WachtOpSchool();
 if(!r.ok)throw Error('Verbindingsprobleem');
 return r.json();
}
function stop(){
 if(gestopt)return;
 gestopt=true;s.removeItem(key);
 document.documentElement.replaceChildren();
 Promise.resolve(authUit?.()).catch(()=>{}).finally(()=>location.replace('/school-gestopt.html'));
}
export async function afmelden(){
 const x=lees();
 try{if(x)await post('/stop',x.pakket)}catch{alert('De afmelding kon niet worden bevestigd. Sluit alle geopende Zisa-vensters.')}
 s.removeItem(key);channel?.postMessage({stop:true});
}
function plan(tot){
 clearTimeout(deadline);
 clearTimeout(waarschuwing);
 if(!(tot>Date.now()))return stop();
 deadline=setTimeout(()=>{
   if((lees()?.einde??tot)<=Date.now())return stop();
   pauze();controle();
 },tot-Date.now());
 if(tot>Date.now()+300000)document.getElementById('zisa-tijd')?.remove();
 waarschuwing=setTimeout(()=>{
   if(document.getElementById('zisa-tijd'))return;
   const balk=document.createElement('aside');
   balk.id='zisa-tijd';
   balk.style='position:fixed;bottom:0;left:0;right:0;z-index:2147483647;padding:12px;background:#fff2c2;color:#163a32;text-align:center;font:16px system-ui';
   balk.textContent='Je schooltoegang stopt om '+new Date(tot).toLocaleTimeString('nl-BE',{hour:'2-digit',minute:'2-digit'})+'. Bewaar je werk. ';
   balk.append('Open de tegel opnieuw in Schooltools om verder te werken.');document.body.append(balk);
 },Math.max(0,tot-Date.now()-300000));
}

function pauze(){
 if(document.getElementById('verbinding-zisa'))return;
 document.body.inert=true;
 const melding=document.createElement('div');
 melding.id='verbinding-zisa';
 melding.style='position:fixed;inset:0;display:grid;place-items:center;background:#f7fbfa;z-index:2147483647;font:18px system-ui;color:#16443a;padding:24px';
 melding.textContent='Even je toegang controleren… Laat dit tabblad open. We proberen automatisch opnieuw zodra er verbinding is.';
 document.documentElement.append(melding);
}
async function controle(){
 if(gestopt||!klaar||controleBezig)return;
 controleBezig=true;
 clearTimeout(herkansing);
 try{
   const x=lees();
   if(!x||(x.einde??x.tot)<=Date.now())return stop();
   if(x.tot<=Date.now())pauze();
   const r=await post('/controle',x.pakket);
   if(gestopt||lees()?.pakket!==x.pakket)return;
   if(r.tot!==x.tot){
     const n=await post('/vernieuw',x.pakket);
     if(gestopt||lees()?.pakket!==x.pakket)return;
     if(n.uid!==x.uid||!(n.tot>Date.now()))return stop();
     await verleng(n.token);
     if(gestopt||lees()?.pakket!==x.pakket)return;
     x.tot=n.tot;x.einde=n.einde;
     s.setItem(key,JSON.stringify(x));
   }
   plan(x.tot);
   document.getElementById('verbinding-zisa')?.remove();
   document.body.inert=false;
 }catch(e){
   if(e instanceof Geweigerd||(lees()?.einde??lees()?.tot??0)<=Date.now())return stop();
   pauze();
   if(e instanceof WachtOpSchool){
     document.getElementById('verbinding-zisa').textContent='Open je tabblad van Schooltools even opnieuw. Laat dit werkblad open. Zodra je schooltoegang bevestigd is, kun je hier verder.';
   }
   herkansing=setTimeout(controle,e instanceof WachtOpSchool?15000:5000);
 }finally{controleBezig=false}
}
async function start(){
 if(lokaal){document.getElementById('school-afscherming')?.remove();return true;}
 document.documentElement.style.visibility='hidden';
 channel?.addEventListener('message',e=>{
   if(e.data?.stop)return stop();
   if(e.data?.nieuw&&klaar&&!gestopt){
     const x=lees();
     if(x?.uid!==e.data.nieuw.uid)return stop();
     if(e.data.nieuw.tot>x.tot)post('/controle',e.data.nieuw.pakket).then(r=>{
       if(!gestopt){s.setItem(key,JSON.stringify(e.data.nieuw));plan(r.tot)}
     }).catch(()=>{});
   }
   if(e.data?.vraag&&klaar&&!gestopt)channel.postMessage({sessie:lees()});
   if(e.data?.sessie&&!lees()&&!gestopt)s.setItem(key,JSON.stringify(e.data.sessie));
 });
 if(!lees()&&channel){channel.postMessage({vraag:true});await new Promise(r=>setTimeout(r,350))}
 const x=lees();
 if(!x||(x.einde??x.tot)<=Date.now()){
   s.removeItem(key);
   location.replace('/welkom.html');
   return new Promise(()=>{});
 }
 const [r,app,sdk]=await Promise.all([post('/vernieuw',x.pakket),import('https://www.gstatic.com/firebasejs/12.12.1/firebase-app.js'),import('https://www.gstatic.com/firebasejs/12.12.1/firebase-auth.js')]);
 if(r.uid!==x.uid||gestopt)throw Error();
 const cfg={apiKey:'AIzaSyCYkB9CSNahs1UNv9pduNC7TTsj0LNNHSU',authDomain:'zisa-collegas.firebaseapp.com',projectId:'zisa-collegas',storageBucket:'zisa-collegas.firebasestorage.app',messagingSenderId:'1029178227426',appId:'1:1029178227426:web:cb21cf199072c44b30bcbb'};
 const a=app.getApps().find(a=>a.name==='[DEFAULT]')||app.initializeApp(cfg);
 if(a.options.projectId!==cfg.projectId)throw Error();
 const auth=sdk.getAuth(a);
 authUit=()=>sdk.signOut(auth);
 verleng=token=>sdk.signInWithCustomToken(auth,token);
 await auth.authStateReady();
 await sdk.setPersistence(auth,sdk.browserSessionPersistence);
 if(auth.currentUser?.uid!==r.uid||(await auth.currentUser.getIdTokenResult()).claims.schoolTot!==r.tot)
   await sdk.signInWithCustomToken(auth,r.token);
 if(auth.currentUser?.uid!==x.uid||gestopt)throw Error();
 s.setItem(key,JSON.stringify({...x,tot:r.tot,einde:r.einde??r.tot}));
 plan(r.tot);
 sdk.onAuthStateChanged(auth,u=>{if(u?.uid!==x.uid)stop()});
 klaar=true;
 channel?.postMessage({nieuw:lees()});
 document.documentElement.style.removeProperty('visibility');
 document.getElementById('school-afscherming')?.remove();
 setInterval(()=>{if(!document.hidden)controle()},90000);
 addEventListener('offline',()=>{pauze();controle()});
 addEventListener('online',controle);
 addEventListener('focus',controle);
 addEventListener('pageshow',e=>{if(e.persisted)controle()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden)controle()});
 return true;
}
export const toegang=start().catch(()=>{s.removeItem(key);location.replace('/welkom.html');return new Promise(()=>{})});
await toegang;
