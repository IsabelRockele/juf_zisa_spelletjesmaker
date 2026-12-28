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
 function doc(k){
 if(!uid||auth.currentUser?.uid!==uid||auth.currentUser.isAnonymous||blocked)throw Error('Niet beschikbaar');
 return db.collection('klasbord').doc(uid).collection('bordenV2').doc(k);
 }
 const serialize=value=>JSON.stringify(value,(_,v)=>v&&typeof v==='object'&&!Array.isArray(v)?Object.fromEntries(Object.keys(v).sort().map(k=>[k,v[k]])):v);
 function adapter(){return {db,user:auth.currentUser,matches:(k,v)=>baseline.get(k)===serialize(v),accept:(k,v)=>baseline.set(k,serialize(v))}}
 window.fbLoad=async k=>{
 try{if(k!=="_meta"&&window.BordQR)await BordQR.resume(adapter(),k);const snap=await doc(k).get({source:'server'});const v=snap.data()||null;baseline.set(k,serialize(v));return v}
 catch(e){failure();throw e}
 };
 function save(k,value){
 if(wissen||blocked)return Promise.reject(Error("Bord vergrendeld"));
 const data=JSON.parse(JSON.stringify(value));
 pending++;const op=chain.then(async()=>{
 const ref=doc(k);
 await db.runTransaction(async tx=>{
 const s=await tx.get(ref);
 if((baseline.get(k)??'null')!==serialize(s.data()||null))throw Error('Elders gewijzigd');
 if(k!=="_meta"&&(await tx.get(db.doc('klasbord/'+uid+'/qr/'+k))).exists)throw Error('Sluit eerst de actieve iPad-weergave.');
 tx.set(ref,data);
 });
 baseline.set(k,serialize(data));
 
 });
 chain=op.catch(failure).finally(()=>{pending--});return op;
 }
 window.fbSave=(k,v)=>save(k,v);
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
 window.fbLeesBron=async k=>(await doc(k).get({source:'server'})).data();
 window.fbWis=async(k,actie,id,naam='',type='')=>{
   if(!/^(klas_|kind_)[a-zA-Z0-9_-]+$/.test(k)||!['klas','leerling','bord'].includes(actie)||wissen||blocked||pending)
     return alert('Wacht tot alles bewaard is en open zo nodig het bord opnieuw.');
   const heel=actie==='bord',ref=doc(k),eigenaar=uid;
   const verwacht=type?serialize((await ref.get({source:'server'})).data()||null):baseline.get(k);
   const index=baseline.get('_meta');
   if(!verwacht||verwacht==='null'||(heel&&!type))return alert('Open eerst het bewaarde bord.');
   const voor=JSON.parse(verwacht);
   if(actie==='leerling'){
     const p=voor.pupils.find(p=>p.id===id);
     if(!p)return alert('Controleer de leerling.');
     naam=[p.voornaam,p.achternaam].filter(Boolean).join(' ');
   }
   BordWis.vraag(actie,naam,async()=>{
     if(wissen||blocked||pending||uid!==eigenaar)throw uitleg(anders);
     wissen=true;pending++;
     try{
       const meta=await db.runTransaction(async tx=>{
         if(uid!==eigenaar||blocked||doc(k).path!==ref.path)throw uitleg(anders);
         const huidig=(await tx.get(ref)).data();
         if(serialize(huidig)!==verwacht)throw uitleg(anders);
         if((await tx.get(db.doc('klasbord/'+uid+'/qr/'+k))).exists)
           throw uitleg('Er loopt nog een QR-sessie. Kies eerst “Stop en bewaar op mijn bord” en probeer daarna opnieuw.');
         let lijst;
         if(type){
           lijst=(await tx.get(doc('_meta'))).data();
           if(!['klasbord','kindbord'].includes(type)||!lijst||serialize(lijst)!==index||
             lijst[type]?.filter(b=>b.storageKey===k&&b.id===id&&b.naam===naam).length!==1||
             [...(lijst.klasbord||[]),...(lijst.kindbord||[])].filter(b=>b.storageKey===k).length!==1)throw uitleg(anders);
         }
         if(heel){
           if((lijst.graadsklassen||[]).some(g=>[g.bord1,g.bord2].some(b=>b?.storageKey===k||b?.bordid===id)))
             throw uitleg('Dit bord hoort bij een graadsklas. Ontkoppel het daar eerst of kies alleen “Klas wissen”.');
           lijst[type]=lijst[type].filter(b=>b.storageKey!==k);
           tx.set(doc('_meta'),lijst);tx.delete(ref);return lijst;
         }
         tx.set(ref,BordWis.schoon(huidig,actie,id));
       });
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
