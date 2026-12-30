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
// Exclusief voor de beheerder van PRO. Geen lees- of schrijfrechten op leerlingdocumenten.
const crypto=require('node:crypto')
const email=v=>String(v||'').trim().toLowerCase()
const hash=v=>crypto.createHash('sha256').update(email(v)).digest('hex')
const validId=v=>typeof v==='string'&&/^[a-zA-Z0-9_-]{1,128}$/.test(v)
const validPro=v=>['zisa-pro-maand','zisa-pro-jaarlijks'].includes(v.productId)||v.entitlement==='zisa-pro-1y'
const fields=['email','uid','productId','entitlement']
function status(uid,row,config,addr){
 if(row&&(row.uid!==uid||typeof row.school!=='boolean'||!Register.valid(row.state)||row.version!==row.state.version||row.version<1))throw Error('Registratie nakijken')
 const school=!!row?.school||uid===config.uid||hash(addr)===config.emailHash
 return {school,state:row?.state||Register.initial()}
}
async function handle(db,auth,req,allowed){
 if(db.projectId!=='zisa-spelletjesmaker-pro'||db.databaseId!=='(default)'||!req.app||!req.auth||!allowed(req.auth))throw Error('Geen toegang')
 const user=await auth.getUser(req.auth.uid)
 if(user.disabled||!user.emailVerified||!user.email||email(user.email)!==email(req.auth.token.email)||!req.auth.token.auth_time||req.auth.token.auth_time*1000<Date.parse(user.tokensValidAfterTime||''))throw Error('Opnieuw aanmelden')
 const {action,uid,account,cmd}=req.data.proRegister
 const records=db.collection('proKlasVerzoeken'),pin=db.doc('proKlasBeveiliging/school')
 const licenses=['licenses','Licenties'].map(n=>db.collection(n))
 function verified(d){
  const v=d.data()
  if(!v||!validId(v.uid)||!/^[a-f0-9]{64}$/.test(v.emailHash))throw Error('Bescherming ontbreekt')
  return v
 }
 if(action==='list'){
  const [config,items,...groups]=await Promise.all([pin.get(),records.get(),...licenses.map(c=>c.select(...fields).get())])
  const fixed=verified(config),rows=new Map(items.docs.map(d=>[d.id,d.data()])),all=new Map()
  if(rows.get(fixed.uid)?.school!==true)throw Error('Controleer school')
  for(const g of groups)for(const d of g.docs){
   const v=d.data(),addr=email(v.email)
   if(!validId(v.uid)||!validPro(v)||!addr)continue
   if(!all.has(v.uid))all.set(v.uid,new Set())
   all.get(v.uid).add(addr)
  }
  const people=[]
  for(const [id,set] of all){
   const addr=Array.from(set)[0]
   const s=status(id,rows.get(id),fixed,addr)
   people.push({id,email:addr,...s,ambiguous:set.size!==1})
  }
  return {people}
 }
 if(!['save','read'].includes(action)||!validId(uid)||typeof account!=='string'||!account||account!==email(account))throw Error('Controleer account')
 const record=records.doc(uid)
 return db.runTransaction(async tx=>{
  const config=verified(await tx.get(pin))
  const addresses=new Set()
  for(const c of licenses){
   const docs=await tx.get(c.where('uid','==',uid).select(...fields))
   for(const d of docs.docs){
    const v=d.data()
    if(!validPro(v)||!email(v.email))throw Error('Geen duidelijke PRO-koppeling')
    addresses.add(email(v.email))
   }
  }
  if(addresses.size!==1||!addresses.has(account))throw Error('Account gewijzigd')
  const s=status(uid,(await tx.get(record)).data(),config,account)
  if(action==='read'){
   const events=await tx.get(record.collection('historiek').orderBy('at','desc').limit(20))
   return {...s,events:events.docs.map(d=>({action:d.get('action'),at:d.get('at')}))}
  }
  if(!cmd||typeof cmd.action!=='string'||(s.school&&['pause','resume'].includes(cmd.action)))throw Error('Ongeldig verzoek')
  if(cmd.action==='pause'&&typeof cmd.reason!=='string')throw Error('Ongeldige reden')
  const at=Date.now(),state=Register.change(s.state,cmd,at)
  const data={uid,school:s.school,state,version:state.version}
  const event={at,by:req.auth.uid,action:cmd.action,reason:cmd.action==='pause'?cmd.reason:null}
  tx.create(record.collection('historiek').doc(String(state.version)),event)
  if(s.state.version)tx.update(record,data);else tx.create(record,data)
  return {school:s.school,state,event:{at,action:cmd.action}}
 })
}
module.exports={handle}

