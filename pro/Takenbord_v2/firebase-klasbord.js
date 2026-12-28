if(location.protocol==='file:')throw Error('Open Start.html voor de proef');
// ── FIREBASE KLASBORD INTEGRATIE ─────────────────────────────────────────────

const FIREBASE_CONFIG = {
  apiKey: "AIzaSyA1svbzlhdjiiDMyRIgqQq1jSu_F8li3Bw",
  authDomain: "zisa-spelletjesmaker-pro.firebaseapp.com",
  projectId: "zisa-spelletjesmaker-pro",
  storageBucket: "zisa-spelletjesmaker-pro.firebasestorage.app",
  messagingSenderId: "828063957776",
  appId: "1:828063957776:web:8d8686b478846fe980db95"
};

(function(){
 const app=firebase.apps.length?firebase.app():firebase.initializeApp(FIREBASE_CONFIG);
 const auth=app.auth(),db=app.firestore();
 let uid,ready=false,queue=[],chain=Promise.resolve(),blocked=false;
 const baseline=new Map();let pending=0;
 window.addEventListener('beforeunload',e=>{if(pending){e.preventDefault();e.returnValue=''}});
 
 function failure(){
 if(!blocked)alert('Niet opgeslagen. Dit bord kon niet veilig worden bijgewerkt. Bewaar eerst je eigen reservekopie. Controleer je verbinding en andere geopende tabbladen.');
 blocked=true;
 }
 auth.onAuthStateChanged(user=>{
 const u=user&&!user.isAnonymous?user.uid:null;
 if(ready&&uid!==u){blocked=true;location.replace('../app.html');return}
 uid=u;ready=true;queue.splice(0).forEach(fn=>fn(uid));
 });
 window.fbOnReady=fn=>ready?fn(uid):queue.push(fn);
 async function call(payload){
   if(!uid||auth.currentUser?.uid!==uid||auth.currentUser.isAnonymous||blocked)throw Error('Niet beschikbaar');
   const result=await window.proBordCall({...payload,uid,deviceId:window.ZisaDevice.getOrCreateDeviceId()});
   if(blocked||auth.currentUser?.uid!==uid)throw Error('Account gewijzigd');
   return result.data;
 }
 function adapter(){return {db,user:auth.currentUser,call,version:k=>baseline.get(k),accept:(k,v)=>baseline.set(k,v)}}
 window.fbLoad=async key=>{
   try{
     let r=await call({action:'read',key});
     if(r.qr){
       await BordQR.resume(adapter(),r.qr);
       if(!r.qr.live)r=await call({action:'read',key});
     }
     baseline.set(key,r.version);return r.data;
   }catch(e){failure();throw e}
 };
 window.fbSave=(key,value)=>{
   if(wissen||blocked)return Promise.reject(Error("Bord vergrendeld"));
   const data=JSON.parse(JSON.stringify(value));
   pending++;const op=chain.then(async()=>{
     const r=await call({action:'save',key,value:data,version:baseline.get(key)??null});
     baseline.set(key,r.version);
   });
   chain=op.catch(failure).finally(()=>{pending--});return op;
 };
 const uitleg=tekst=>Object.assign(Error(tekst),{uitleg:tekst});
 const anders='Het bord is intussen gewijzigd. Open het opnieuw en controleer de wijzigingen.';
 let wissen=false;
 let kanaal;
 try{kanaal=new BroadcastChannel('tb-wissen-v1')}catch{}
 function ruimOp(k){
   try{sessionStorage.removeItem('tb:'+uid+':'+k)}catch{alert('Controleer de tijdelijke kopie in deze browser.')}
 }
 if(kanaal)kanaal.onmessage=({data})=>{
   if(!uid||data.uid!==uid)return;
   ruimOp(data.k);
   if(baseline.has(data.k)&&data.k!=='_meta'){
     document.body.inert=true;
     blocked=true;
     alert('Dit bord werd in een ander venster gewijzigd. Sluit dit venster en open het bord opnieuw.');
   }
 };
 window.fbLeesBron=async key=>(await call({action:'read',key})).data;
 window.fbWis=async(k,actie,id,naam='',type='')=>{
   if(!/^(klas_|kind_)[a-zA-Z0-9_-]+$/.test(k)||!['klas','leerling','bord'].includes(actie)||wissen||blocked||pending)
     return alert('Wacht tot alles bewaard is en open zo nodig het bord opnieuw.');
   const heel=actie==='bord',eigenaar=uid;
   const r=await call({action:'read',key:k}),verwacht=r.version,index=baseline.get('_meta');
   if(r.qr)return alert('Kies eerst Stop en bewaar op mijn bord.');
   if(!verwacht||(!type&&verwacht!==baseline.get(k))||(heel&&!type))return alert('Open eerst het bewaarde bord.');
   if(actie==='leerling'){
     const p=r.data.pupils.find(p=>p.id===id);
     if(!p)return alert('Controleer de leerling.');
     naam=[p.voornaam,p.achternaam].filter(Boolean).join(' ');
   }
   BordWis.vraag(actie,naam,async()=>{
     if(wissen||blocked||pending||uid!==eigenaar)throw uitleg(anders);
     wissen=true;pending++;
     try{
       const {meta}=await call({action:'erase',key:k,mode:actie,id:id??null,type,name:naam,version:verwacht,metaVersion:index??null});
       blocked=true;document.body.inert=true;ruimOp(k);
       if(meta)try{localStorage.setItem('borden_v1',JSON.stringify(meta))}catch{}
       kanaal?.postMessage({uid,k});
       const url=new URL(location.href);url.searchParams.delete('samen');
       location.replace(url.href);
     }finally{pending--;wissen=false}
   });
 };
 window.fbLoadMeta=()=>window.fbLoad('_meta');
 window.fbSaveMeta=m=>save('_meta',m);
 window.startBoardShare=async boards=>{
 try{
 await chain;
 if(blocked||!uid||boards.some(b=>!baseline.has(b.key)))throw Error();
 await BordQR.start(boards,adapter());
 }catch{alert('Delen is niet gestart. Controleer je aanmelding en verbinding. Wacht tot het bord geladen is.')}
 };
})();
