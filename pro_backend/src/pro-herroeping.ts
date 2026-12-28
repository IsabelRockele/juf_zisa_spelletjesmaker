import type {Firestore} from 'firebase-admin/firestore';
import type {Request,Response} from 'express';
import {randomBytes,createHash} from 'node:crypto';

const origin='https://tools.jufzisa.be';
export const versie='PRO-2026-12-28-v1';
export const direct='Ik wil meteen na betaling starten. Ik begrijp dat ik bij volledige uitvoering van de dienst geen herroepingsrecht meer heb.';
export function registratie(body:any, timestamp:any){
  const v=body?.proKeuze;
  // Oude bestelschermen blijven werken. Nooit stilzwijgend akkoord registreren.
  if(v===undefined)return {};
  if(v?.versie!==versie || v?.akkoord!==true || v?.meteen!==true)return null;
  return {proKeuze:{versie,akkoord:true,meteen:true,tekst:direct,tijdstip:timestamp}};
}
export async function herroeping(db:Firestore,req:Request,res:Response){
  res.set('Cache-Control','no-store');
  const fail=(status:number)=>{res.status(status).json({ok:false})};
  if(req.method!=='POST'||req.get('origin')!==origin||!req.is('application/json')||req.body?.bevestig!==true){fail(400);return}
  const trim=(v:any)=>typeof v==='string'?v.trim():'';
  const hash=(s:string)=>createHash('sha256').update(s).digest('hex');
  if(req.body?.actie==='erken'){
    const token=trim(req.body.token);
    if(!/^[a-zA-Z0-9_-]{43}$/.test(token)){fail(400);return}
    try{
      const ok=await db.runTransaction(async tx=>{
        const q=await tx.get(db.collection('proHerroepingen').where('bewijs','==',hash(token)).limit(2));
        if(q.size!==1)return false;
        const doc=q.docs[0],d=doc.data();
        if(!d.ontvangen?.toMillis || Date.now()>d.ontvangen.toMillis()+14*86400000)return false;
        if(d.bevestigdOp)return true;
        tx.update(doc.ref,{bevestigdOp:new Date()});
        tx.create(db.collection('post_msft').doc(),{to:['zebrapost@jufzisa.be'],message:{
          subject:'PRO · Herroeping bevestigd via aankoopadres · '+d.nummer,
          text:'De persoonlijke link voor factuur '+d.nummer+' is bevestigd via de mail aan '+d.email+'. De oorspronkelijke meldingsdatum blijft gelden. Controleer of je deze aanvraag al behandelde. Er is niets automatisch stopgezet of terugbetaald.'}});
        return true;
      });
      if(!ok){fail(400);return}
      res.status(200).json({ok:true});return
    }catch{fail(503);return}
  }
  const email=trim(req.body.email).toLowerCase(),naam=trim(req.body.naam).normalize('NFC'),nummer=trim(req.body.nummer);
  if(!/^[^\s@,;<>]+@[^\s@,;<>]+\.[^\s@,;<>]+$/.test(email)||email.length>254||
     !/^\d{4}-\d{4,8}$/.test(nummer)||!/^['’\p{L}\p{M} .–-]{1,120}$/u.test(naam)||!/\p{L}/u.test(naam)){fail(400);return}
  const ontvangen=new Date();
  try{
    const ok=await db.runTransaction(async tx=>{
      const q=db.collection('orders').where('invoiceNumber','==',nummer).select('email','source','status','invoiceSeries').limit(2);
      const snap=await tx.get(q);
      if(snap.size!==1)return false;
      const order=snap.docs[0],o=order.data();
      if(o.status!=='betaald'||o.invoiceSeries!=='live'||!['monthly','koop','wachtlijst'].includes(o.source)||trim(o.email).toLowerCase()!==email)return false;
      const ref=db.collection('proHerroepingen').doc(order.id);
      if((await tx.get(ref)).exists)return true;
      const periode=o.source==='monthly'?'één maand':'één jaar';
      const datum=ontvangen.toLocaleString('nl-BE',{timeZone:'Europe/Brussels',dateStyle:'long',timeStyle:'medium'});
      const inhoud=['Ik herroep mijn aankoop van Zisa Tools PRO voor '+periode+'.','Factuur '+nummer,'Naam '+naam,'E-mailadres '+email,'Ontvangen op '+datum+' (Belgische tijd)'].join('\n');
      const token=randomBytes(32).toString('base64url');
      const link=origin+'/pro/herroepen.html#'+token;
      tx.create(ref,{naam,email,nummer,periode,ontvangen,status:'ontvangen',bewijs:hash(token)});
      const bericht=(to:string,subject:string,text:string)=>tx.create(db.collection('post_msft').doc(),{to:[to],message:{subject,text}});
      const uitleg='Je herroeping is al geregistreerd. De extra controle is vrijwillig. Ook zonder klik blijft je melding geldig. De terugbetaling wordt apart behandeld. Heb jij dit niet aangevraagd? Gebruik de knop dan niet en mail meteen naar zebrapost@jufzisa.be.';
      const safe=inhoud.replace(/&/g,'&amp;').replace(/</g,'&lt;').replace(/>/g,'&gt;').replace(/\n/g,'<br>');
      tx.create(db.collection('post_msft').doc(),{to:[email],message:{
        subject:'Ontvangst van je herroeping · Zisa Tools PRO',
        text:'Ik heb je herroeping ontvangen.\n\n'+inhoud+'\n\n'+uitleg+'\n\nJa, ik heb dit aangevraagd (14 dagen geldig)\n'+link,
        html:'<h2>Ik heb je herroeping ontvangen</h2><p>'+safe+'</p><p>'+uitleg+'</p><p><a style="background:#155955;color:white;padding:12px 16px;display:inline-block;border-radius:10px" href="'+link+'">Ja, ik heb dit aangevraagd</a></p><p>Bevestig op de pagina die opent. De persoonlijke link werkt 14 dagen. Deel hem niet.</p><p>Juf Zisa</p>'}});
      const dag=new Date(ontvangen.toLocaleDateString('sv-SE',{timeZone:'Europe/Brussels'})+'T12:00:00Z');
      dag.setUTCDate(dag.getUTCDate()+14);
      const grens=dag.toLocaleDateString('nl-BE',{timeZone:'Europe/Brussels',dateStyle:'long'});
      bericht('zebrapost@jufzisa.be','PRO · Herroeping ontvangen · '+nummer,inhoud+'\n\nControleer de bestelling. Bij een geldige herroeping zo snel mogelijk terugbetalen, uiterlijk op '+grens+' (14 dagen na deze melding). Hou rekening met een eventuele eerdere melding. Er is niets automatisch stopgezet of terugbetaald.');
      return true;
    });
    if(!ok){fail(400);return}
    res.status(200).json({ok:true});
  }catch{fail(503)}
}
