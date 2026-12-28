'use strict';
const {HttpsError,onCall}=require('firebase-functions/v2/https');
const {Timestamp}=require('firebase-admin/firestore');
const {createHash,randomBytes}=require('node:crypto');
const {preview,merge,schoon}=require('./bordvorm.cjs');
const check=(value,code='failed-precondition')=>{if(!value)throw new HttpsError(code,'Controleer je toegang of open de opgeslagen versie opnieuw.')};
const access=v=>check(v,'permission-denied');
const plain=v=>v&&Object.getPrototypeOf(v)===Object.prototype;
const canonical=v=>JSON.stringify(v,(_,x)=>plain(x)?Object.fromEntries(Object.keys(x).sort().map(k=>[k,x[k]])):x);
const version=v=>v==null?null:createHash('sha256').update(canonical(v)).digest('hex');
const validKey=k=>typeof k==='string'&&/^(?:(?:klas|kind)_[a-zA-Z0-9_-]+|taakbord_test_v4|takenbord_kind_v1)$/.test(k);
const isKind=k=>k.startsWith('kind_')||k==='takenbord_kind_v1';
const duration=7*3600*1000;
const validId=id=>typeof id==='string'&&/^[a-f0-9]{48}$/.test(id);
function symbols(s){return Object.values(s.pupilPhotos||{}).filter(Boolean)}
function projection(entries,allow){
 const icons=new Set(),boards=entries.map(({key,data,tasks})=>{
   check(Array.isArray(data.pupils)&&data.pupils.length&&Array.isArray(tasks)&&tasks.length===data.pupils.length);
   if(allow)for(const icon of symbols(data))icons.add(icon);
   const rows=new Map();
   for(const [i,p] of data.pupils.entries()){
     const row=tasks[i];
     check(Object.keys(row).every(a=>['id','items'].includes(a)));check(row.id===p.id&&!rows.has(p.id)&&Array.isArray(row.items));
     rows.set(p.id,row.items.map(t=>{
       check(typeof t.id==='string'&&t.id.length&&typeof t.label==='string'&&typeof t.icon==='string'
         &&Object.keys(t).every(x=>['id','label','icon'].includes(x)));
       return {id:t.id,label:t.label,icon:t.icon};
     }));
   }
   return {key,read:()=>data,tasks:p=>rows.get(p.id)};
 });
 // Construct the only permitted public fields from the authoritative board.
 const {keys,refs,publicData}=preview(boards,icons);
 check(Object.keys(publicData.bezocht).length&&Buffer.byteLength(JSON.stringify(publicData))<970000);
 return {keys,refs,publicData};
}
async function handle(db,owners,req){
 const uid=req.auth?.uid,x=req.data,token=req.auth?.token;
 access(req.app&&uid&&token?.firebase?.sign_in_provider&&token.firebase.sign_in_provider!=='anonymous'&&x?.uid===uid);
 access(typeof x.deviceId==='string'&&x.deviceId.trim()&&x.deviceId.length<=512);
 const email=String(token.email||'').trim().toLowerCase();
 const root=db.collection('klasbord').doc(uid);
 const board=k=>root.collection('bordenV2').doc(k),link=k=>root.collection('qr').doc(k);
 const session=id=>db.collection('proBordSessies').doc(id);
 const index=id=>root.collection('sessies').doc(id);
 return db.runTransaction(async tx=>{
   if(!owners.has(email)){
     async function latest(field,value){
       const list=[];
       for(const c of ['licenses','Licenties']){
         const docs=await tx.get(db.collection(c).where(field,'==',value).orderBy('expiresAt','desc').limit(1));
         if(!docs.empty)list.push(docs.docs[0].data());
       }
       return list.sort((a,b)=>b.expiresAt.toMillis()-a.expiresAt.toMillis())[0];
     }
     const lic=await latest('uid',uid)||(email&&await latest('email',email));
     access(lic&&(!lic.uid||lic.uid===uid)&&['active','actief'].includes(String(lic.status).toLowerCase())&&lic.expiresAt?.toMillis?.()>Date.now());
   }
   const devices=await tx.get(db.collection('users').doc(uid).collection('devices').where('deviceId','==',x.deviceId).limit(1));
   access(!devices.empty);
   const get=async ref=>(await tx.get(ref)).data()??null;
   const k=x.key;
   if(x.action==='start'){
     check(Object.keys(x).every(a=>['uid','deviceId','action','boards','symbols'].includes(a)));
     check(Array.isArray(x.boards)&&[1,2].includes(x.boards.length)&&typeof x.symbols==='boolean');
     const entries=[];
     for(const item of x.boards){
       check(Object.keys(item).every(a=>['key','version','tasks'].includes(a))); check(validKey(item.key)&&!entries.some(e=>e.key===item.key)&&(x.boards.length===1||!isKind(item.key)));
       const data=await get(board(item.key));
       check(data&&version(data)===item.version&&!(await get(link(item.key))));
       entries.push({key:item.key,data,tasks:item.tasks});
     }
     const {keys,refs,publicData}=projection(entries,x.symbols);
     const id=randomBytes(24).toString('hex'),ref=session(id),start=Timestamp.now();
     tx.create(ref,{owner:uid,open:true,start});
     tx.create(index(id),{keys});
     keys.forEach((key,i)=>tx.create(link(key),{id,refs:refs[i]}));
     tx.create(ref.collection('scherm').doc('bord'),{...publicData,kind:isKind(keys[0]),tot:start.toMillis()+duration});
     return {id};
   }
   if(x.action==='stop'){
     const id=x.id;check(validId(id));
     const ref=session(id),s=await get(ref);access(s?.owner===uid);
     const screen=ref.collection('scherm').doc('bord'),view=await get(screen);
     if(!s.open&&!view)return {saved:[]};
     const meta=await get(index(id));check(view&&Array.isArray(meta?.keys)&&[1,2].includes(meta.keys.length));
     const saved=[];
     for(const key of meta.keys){
       check(validKey(key));
       const m=await get(link(key)),v=await get(board(key));
       check(m?.id===id&&v);
       const value=merge(v,m.refs,view.bezocht);
       saved.push({k:key,value,version:version(value)});
     }
     // One commit: concurrent guest edits retry the entire merge before the screen is removed.
     for(const item of saved){tx.set(board(item.k),item.value);tx.delete(link(item.k))}
     tx.update(ref,{open:false});tx.delete(screen);tx.delete(index(id));
     return {saved};
   }
   check(k==='_meta'||validKey(k));
   const b=board(k),data=await get(b),m=k==='_meta'?null:await get(link(k));
   if(x.action==='read'){
     let qr=null;
     if(m){
       check(validId(m.id));const s=await get(session(m.id));access(s?.owner===uid);
       qr={id:m.id,live:s.open&&s.start.toMillis()+duration>Date.now()};
     }
     return {data,version:version(data),qr};
   }
   check(!m&&version(data)===x.version);
   if(x.action==='save'){
     const v=x.value;check(plain(v));
     if(k==='_meta'){
       for(const type of ['klasbord','kindbord','graadsklassen'])check(Array.isArray(v[type]??[])&&(!data?.[type]||Array.isArray(v[type])));
       check(Array.isArray(v.klasbord)||Array.isArray(v.kindbord));
     }else check(Array.isArray(v.pupils));
     tx.set(b,v);return {version:version(v)};
   }
   check(x.action==='erase'&&data&&validKey(k));
   if(x.type){
     check(['klasbord','kindbord'].includes(x.type));
     const ref=board('_meta'),meta=await get(ref);
     check(meta&&version(meta)===x.metaVersion&&meta[x.type]?.filter(a=>a.storageKey===k&&a.id===x.id&&a.naam===x.name).length===1
       &&[...(meta.klasbord||[]),...(meta.kindbord||[])].filter(a=>a.storageKey===k).length===1);
     if(x.mode==='bord'){
       check(!(meta.graadsklassen||[]).some(g=>[g.bord1,g.bord2].some(b=>b?.storageKey===k||b?.bordid===x.id)));
       meta[x.type]=meta[x.type].filter(b=>b.id!==x.id);tx.set(ref,meta);tx.delete(b);return {meta};
     }
   }
   check(['klas','leerling'].includes(x.mode));tx.set(b,schoon(data,x.mode,x.id));return {};
 });
}
exports.handle=handle;
exports.create=(db,owners)=>onCall({region:'europe-west1',enforceAppCheck:true},async req=>{
 try{return await handle(db,owners,req)}catch(e){if(e instanceof HttpsError)throw e;throw new HttpsError('unavailable','Niet bevestigd. Controleer de bewaarde versie.')}
});
