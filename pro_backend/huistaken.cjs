const {FieldValue}=require('firebase-admin/firestore');
const {HttpsError,onCall}=require('firebase-functions/v2/https');
const {randomUUID,createHash}=require('node:crypto');
const year=s=>typeof s==='string' && /^\d{4}-\d{4}$/.test(s);
const map=x=>x!==null && typeof x==='object' && !Array.isArray(x);
const fields=['schoolName','className','pdfTitle','schoolLogoDataUrl','extraOpvolgingDrempel','reportPeriods','activePeriodId','leerlingen','columns','entries'];
function requireSafe(ok,code='failed-precondition'){
  if(!ok) throw new HttpsError(code,'Huistaken kon deze bewerking niet veilig uitvoeren.');
}
function checkYear(x){
  requireSafe(map(x) && Array.isArray(x.leerlingen) && Array.isArray(x.reportPeriods) && map(x.entries)
    && (x.columns===undefined||Array.isArray(x.columns))
    && x.leerlingen.every(l=>map(l)&&typeof l.name==='string'&&typeof l.id==='string')
    && x.reportPeriods.every(r=>map(r)&&typeof r.id==='string')
    && Object.values(x.entries).every(map));
}
// Combine a fresh revision with the actual fields so even legacy writes are detected.
// Server timestamps can differ from updateTime and are not part of classroom data.
function fingerprint(value){
  if(Array.isArray(value))return value.map(fingerprint);
  if(map(value))return Object.fromEntries(Object.keys(value).sort().map(k=>[k,fingerprint(value[k])]));
  return value;
}
function revision(data){
  const {updatedAt,...rest}=data;
  return createHash('sha256').update(JSON.stringify(fingerprint(rest))).digest('hex');
}
function version(s){return s.exists?revision(s.data()):null}
// Identiek in de proefweergave en op de server. Gebruik alleen de interne leerlingcode.
function planErase(record, action, pupilId) {
  const full = action === "eraseClass";
  const pupils = record.leerlingen;
  const cells = Object.entries(record.entries);
  if (full) {
    if (pupilId !== null || (!pupils.length && !cells.length)) return null;
  } else {
    if (action !== "erasePupil" || typeof pupilId !== "string" || !pupilId ||
        pupilId.includes("__") || pupils.filter(p => p.id === pupilId).length !== 1) return null;
    // Ook verborgen dagen en oude periodes. Bij een onbekend formaat niets gokken.
    if (cells.some(([key]) => {
      const parts = key.split("__");
      return parts.length !== 3 || parts.some(p => !p);
    })) return null;
  }
  const removed = cells.filter(([key]) => full || key.split("__")[1] === pupilId);
  return {
    phrase: full ? "WIS KLAS" : "WIS",
    counts: [full ? pupils.length : 1, removed.length,
      removed.filter(([,cell]) => String(cell.comment || "").trim()).length],
    patch: {
      leerlingen: full ? [] : pupils.filter(p => p.id !== pupilId),
      entries: full ? {} : Object.fromEntries(cells.filter(([key]) => key.split("__")[1] !== pupilId))
    }
  };
}

async function handle(db,owners,request){
  const uid=request.auth?.uid, input=request.data;
  requireSafe(uid && request.app && input?.uid===uid,'permission-denied');
  const email=String(request.auth.token.email||'').trim().toLowerCase();
  requireSafe(typeof input.deviceId==='string' && input.deviceId.trim() && ['load','save','erasePupil','eraseClass'].includes(input.action),'invalid-argument');
  const root=db.collection('pro_huistaken').doc(uid);
  return db.runTransaction(async tx=>{
    if(!owners.has(email)){
      async function newest(field,value){
        const found=[];
        for(const name of ['licenses','Licenties']){
          const snap=await tx.get(db.collection(name).where(field,'==',value).orderBy('expiresAt','desc').limit(1));
          if(!snap.empty) found.push(snap.docs[0].data());
        }
        return found.sort((a,b)=>b.expiresAt.toMillis()-a.expiresAt.toMillis())[0];
      }
      const lic=await newest('uid',uid) || (email && await newest('email',email));
      requireSafe(lic && (!lic.uid||lic.uid===uid) && ['active','actief'].includes(String(lic.status).toLowerCase())
        && lic.expiresAt?.toMillis?.()>Date.now(),'permission-denied');
    }
    const devices=await tx.get(db.collection('users').doc(uid).collection('devices').where('deviceId','==',input.deviceId).limit(1));
    requireSafe(!devices.empty,'permission-denied');
    const meta=await tx.get(root), docs=await tx.get(root.collection('schoolYears').limit(3));
    const years=meta.exists?meta.get('schoolYears'):[];
    const current=meta.exists?meta.get('currentSchoolYear'):null;
    requireSafe(Array.isArray(years)&&years.length<=2&&new Set(years).size===years.length&&years.every(year)
      &&(!meta.exists||docs.docs.some(d=>d.id===current))&&docs.docs.every(d=>years.includes(d.id)));
    const versions={meta:version(meta)}, data={};
    for(const d of docs.docs){
      versions[d.id]=version(d);
      const x=d.data();
      checkYear(x);
      data[d.id]=Object.fromEntries(fields.filter(k=>k in x).map(k=>[k,x[k]]));
    }
    const missing=years.filter(id=>!Object.hasOwn(data,id));
    if(input.action==='load')return {years:years.filter(id=>!missing.includes(id)),missing,current,data,versions};
    const next=input.years, changes=input.changes;
    requireSafe(map(input.versions)&&Object.keys(versions).length===Object.keys(input.versions).length
      && Object.keys(versions).every(k=>input.versions[k]===versions[k]),'aborted');
    function write(ref,key,patch){
      const hwRevision=randomUUID();
      const old=key==="meta"?meta:docs.docs.find(d=>d.id===key);
      versions[key]=revision({...old?.data(),...patch,hwRevision});
      tx.set(ref,{...patch,hwRevision,
        updatedAt:FieldValue.serverTimestamp()},{mergeFields:[...Object.keys(patch),"hwRevision","updatedAt"]});
    }
    if(input.action==='erasePupil'||input.action==='eraseClass'){
      requireSafe(year(input.year) && Object.hasOwn(data,input.year) && !('changes' in input)
        && !('years' in input) && !('current' in input));
      const removal=planErase(data[input.year],input.action,input.pupilId);
      requireSafe(removal && input.confirmation===removal.phrase && Array.isArray(input.counts)
        && input.counts.length===3 && removal.counts.every((n,i)=>n===input.counts[i]));
      // Replace both fields in one transaction. Other years, settings and metadata stay intact.
      write(root.collection('schoolYears').doc(input.year),input.year,removal.patch);
      return {erased:true,versions};
    }
    requireSafe(Array.isArray(next)&&next.length+missing.length<=2&&next.every(year)&&new Set(next).size===next.length
      && next.includes(input.current)&&years.every(y=>missing.includes(y)||next.includes(y))&&next.every(y=>!missing.includes(y))&&map(changes)
      && next.every(y=>years.includes(y)||Object.hasOwn(changes,y)));
    for(const [id,payload] of Object.entries(changes)){
      requireSafe(next.includes(id)&&map(payload)&&fields.every(k=>Object.hasOwn(payload,k))
        && Object.keys(payload).every(k=>fields.includes(k)));
      checkYear(payload);
      if(data[id]){
        requireSafe(Object.keys(data[id].entries).every(key=>Object.hasOwn(payload.entries,key))
          && data[id].leerlingen.every(old=>payload.leerlingen.some(item=>item.id===old.id)));
      }
      write(root.collection('schoolYears').doc(id),id,payload);
    }
    write(root,'meta',{schoolYears:missing.length ? years : next,currentSchoolYear:input.current});
    return {versions};
  });
}
exports.handle=handle;
exports.create=(db,owners)=>onCall({region:'europe-west1',enforceAppCheck:true},async request=>{
  try{return await handle(db,owners,request)}
  catch(e){if(e instanceof HttpsError)throw e;throw new HttpsError('unavailable','Probeer het straks opnieuw.')}
});
