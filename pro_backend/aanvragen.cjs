'use strict'
module.exports = ({db, FieldValue, HttpsError, seller, adminAllowed, mailCollection})=>{
 const hash=x=>require('node:crypto').createHash('sha256').update(x).digest('hex')
 const fail=()=>{throw new HttpsError('invalid-argument','Controleer de schoolgegevens, het aantal en de mailadressen.')}
 const valid=x=>x.length<=254 && /^[^\s<>@,;]+@[^\s<>@,;]+\.[^\s<>@,;]+$/.test(x)
 const requests=db.collection('school_aanvragen')
 async function submit(req){
  const p=req.data||{}
  if (!req.app) throw new HttpsError('unauthenticated','Vernieuw de pagina.')
  if(p.trap || !['mandaat','leerkrachten','voorwaarden'].every(k=>p[k]===true)) fail()
  const record={}
  for(const key of ['schoolnaam','adres','postcode','gemeente','kbo','contact-naam','contact-mail','aantal','btw','facturatiemail','contact-functie','contact-tel','namen','opmerkingen']){
   const v=p[key]??''
   if(typeof v!=='string'||v.length>(key==='namen'?6000:key==='opmerkingen'?2000:255))fail()
   record[key]=v.trim()
  }
  if(['schoolnaam','adres','postcode','gemeente','kbo','contact-naam'].some(k=>!record[k]))fail()
  const email=record['contact-mail']=record['contact-mail'].toLowerCase()
  if(!valid(email)||record.facturatiemail&&!valid(record.facturatiemail))fail()
  if(typeof p.mailadressen!=='string'||p.mailadressen.length>24000)fail()
  const emails=p.mailadressen.toLowerCase().split(/\n/).map(x=>x.trim()).filter(Boolean)
  const count=emails.length
  if(!count||!emails.every(valid)||new Set(emails).size!==count||record.aantal!==(count>10?'meer dan 10':String(count)))fail()
  const total=count>10?null:40*count
  const fingerprint=hash(JSON.stringify([email,record.kbo.replace(/\W/g,''),[...emails].sort()]))
  const limit=db.collection('school_aanvraag_limiet').doc(hash(email))
  const ref=requests.doc()
  const stamp=FieldValue.serverTimestamp()
  return db.runTransaction(async tx=>{
   const prev=(await tx.get(limit)).data()
   const age=Date.now()-(prev?.time?.toMillis()||0)
   if(prev?.fingerprint===fingerprint && age<86400000)return {ok:true,ref:prev.ref}
   if(age<60000)throw new HttpsError('resource-exhausted','Wacht een minuut voor een nieuwe aanvraag.')
   const code=ref.id.slice(0,10).toUpperCase()
   tx.set(limit,{fingerprint,time:stamp,ref:code})
   tx.create(ref,{...record,emails,total,code,created:stamp,status:'Nieuw',mandaat:true,leerkrachten:true,voorwaarden:true})
   const amount=total===null?'Prijs op aanvraag':'€'+total
   for(const [to,subject,body] of [
    [seller,'Nieuwe schoolaanvraag · '+code,'Je vindt de aanvraag bij Beheer → Schoolaanvragen.'],
    [email,'Je schoolaanvraag bij Zisa Tools PRO · '+code,'Bedankt voor je aanvraag. Ik kijk ze na. Er is nog geen account geactiveerd.']]){
    const text=body+'\n\nReferentie '+code+'\nAantal leerkrachten: '+count+'\n'+amount+'\n\nWarme groeten,\nJuf Zisa'
    tx.create(db.collection(mailCollection).doc(),{to:[to],message:{subject,text,html:'<div style="font:17px/1.6 Arial;color:#114846;background:#fffbf3;padding:28px"><h2>Zisa Tools PRO</h2>'+text.replace(/\n/g,'<br>')+'</div>'}})
   }
   return {ok:true,ref:code}
  })
 }
 async function manage(req){
  if(!req.app||!adminAllowed(req.auth))throw new HttpsError('permission-denied','Alleen voor beheer.')
  const {action,id,status,cursor}=req.data.schoolRequests
  if(action==='status'&&/^[a-zA-Z0-9]{20}$/.test(id)&&['Nieuw','In behandeling','Afgehandeld'].includes(status)){
   await requests.doc(id).update({status,updated:FieldValue.serverTimestamp()})
   return {ok:true}
  }
  if(action!=='list')fail()
  let query=requests.orderBy('created','desc')
  if(cursor){
   if(!/^[a-zA-Z0-9]{20}$/.test(cursor))fail()
   query=query.startAfter(await requests.doc(cursor).get())
  }
  const rows=(await query.limit(21).get()).docs.map(doc=>{const {created,updated,...d}=doc.data();return {...d,id:doc.id,date:created.toMillis()}})
  return {rows:rows.slice(0,20),more:rows.length>20}
 }
 return {submit,manage}
}
