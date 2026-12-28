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
 window.fbDelete=async k=>doc(k).delete();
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
