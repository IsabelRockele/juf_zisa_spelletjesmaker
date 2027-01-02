'use strict';
// Alleen opvraagbaar via de beheercontrole in adminListBuyers.
const HOUR = 3600000;
const START = Date.parse('2027-01-02T17:00:00+01:00');
const hour = ms => new Date(ms).toISOString().slice(0,13);
const stamp = x => x?.toMillis?.() || 0;
async function register(db, auth, uid) {
  const account = await auth.getUser(uid);
  const created = Date.parse(account.metadata.creationTime);
  const now = Date.now();
  if (!Number.isFinite(created) || created < START || created < now-600000 || created > now+5000 ||
      !account.providerData.some(p=>['password','google.com'].includes(p.providerId))) return;
  const key = hour(created);
  const target = db.collection('discoverHourTotals').doc(key.slice(0,7));
  const recent = db.collection('discoverCounterInternal').doc('recent');
  // Dubbele meldingen kort herkennen, zonder namen of e-mailadressen.
  const id = require('node:crypto').createHash('sha256').update(uid+'|'+created).digest('hex');
  await db.runTransaction(async tx=>{
    const previous = (await tx.get(recent)).data()?.seen || {};
    if (previous[id]) return;
    const seen = Object.fromEntries(Object.entries(previous).filter(([,at])=>at>=now-600000));
    seen[id]=created;
    const count = (await tx.get(target)).data()?.hours?.[key] || 0;
    tx.set(target,{hours:{[key]:count+1}},{merge:true});
    tx.set(recent,{seen});
  });
}
async function overview(db,collections) {
  const [months,trials] = await Promise.all([
    db.collection('discoverHourTotals').select('hours').get(),
    db.collection('discoverTrials').select('createdAt','totalDownloads','email').get()
  ]);
  const hours={};
  function add(key,idx,n=1) {
    if(!/^\d{4}-\d\d-\d\dT\d\d$/.test(key)||!Number.isSafeInteger(n)||n<1)return;
    (hours[key] ||= [0,0,0])[idx]+=n;
  }
  for(const doc of months.docs) for(const [key,n] of Object.entries(doc.data().hours||{}))add(key,0,n);
  const first=new Map(),paid=new Map();
  const norm=s=>String(s||'').trim().toLowerCase();
  for(const doc of trials.docs){
    const t=doc.data(),time=stamp(t.createdAt)||stamp(doc.createTime);
    if(!(t.totalDownloads>0)||!time)continue;
    add(hour(time),1);
    const email=norm(t.email);
    if(email)first.set(email,Math.min(time,first.get(email)||Infinity));
  }
  // Alleen betaalde persoonlijke PRO-bestellingen. Spiegelcollecties en verlengingen tellen nooit dubbel.
  const emails=[...first.keys()];
  for(let i=0;i<emails.length;i+=30){
    const batches=await Promise.all(collections.map(name=>db.collection(name)
      .where('email','in',emails.slice(i,i+30)).select('email','status','source','invoiceSeries','paidAt','invoiceAssignedAt').get()));
    for(const result of batches)for(const doc of result.docs){
      const o=doc.data(),email=norm(o.email),time=stamp(o.paidAt)||stamp(o.invoiceAssignedAt);
      if(!time||!first.has(email)||o.invoiceSeries!=='live'||o.status!=='betaald'||!['koop','monthly','wachtlijst'].includes(o.source))continue;
      paid.set(email,Math.min(time,paid.get(email)||Infinity));
    }
  }
  for(const [email,time] of paid)if(time>first.get(email))add(hour(time),2);
  return {hours,started:START,asOf:Date.now()};
}
module.exports={register,overview};
