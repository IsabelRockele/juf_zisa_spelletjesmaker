import '../school-sessie.mjs';
import {initializeApp,getApps} from 'https://www.gstatic.com/firebasejs/12.12.1/firebase-app.js';
import {getAuth,onAuthStateChanged} from 'https://www.gstatic.com/firebasejs/12.12.1/firebase-auth.js';
import {getFirestore,doc,onSnapshot,runTransaction} from 'https://www.gstatic.com/firebasejs/12.12.1/firebase-firestore.js';
import {applyPatch} from './sync.mjs?v=5';
const config={apiKey:'AIzaSyCYkB9CSNahs1UNv9pduNC7TTsj0LNNHSU',authDomain:'zisa-collegas.firebaseapp.com',projectId:'zisa-collegas',storageBucket:'zisa-collegas.firebasestorage.app',messagingSenderId:'1029178227426',appId:'1:1029178227426:web:cb21cf199072c44b30bcbb'};
const app=getApps().find(a=>a.name==='[DEFAULT]')||initializeApp(config),auth=getAuth(app),db=getFirestore(app);
export function watchAccount(callback){return onAuthStateChanged(auth,callback,()=>callback(null));}
export function remoteFor(uid){const ref=doc(db,'weerbord',uid,'state','current');
 const change=(expected,transform)=>runTransaction(db,async transaction=>{if(auth.currentUser?.uid!==uid)throw Error('Account gewijzigd');const snapshot=await transaction.get(ref),record=snapshot.exists()?snapshot.data():null;if((record?.generation||null)!==expected){const error=Error('Week gewijzigd');error.code='week-changed';error.record=record;throw error;}const result=transform(record);transaction.set(ref,result);return result;});
 return {
  subscribe(next,error){return onSnapshot(ref,{includeMetadataChanges:true},snapshot=>{if(snapshot.metadata.fromCache||snapshot.metadata.hasPendingWrites)return;next(snapshot.exists()?snapshot.data():null);},error);},
  patch(week,generation,patch){return change(generation,record=>{if(record?.week!==week){const error=Error('Week gewijzigd');error.code='week-changed';error.record=record;throw error;}return applyPatch(record,patch);});},
  replace(generation,week){const next=crypto.randomUUID();return change(generation,()=>({week,generation:next,place:'',days:{}}));}
 };}
