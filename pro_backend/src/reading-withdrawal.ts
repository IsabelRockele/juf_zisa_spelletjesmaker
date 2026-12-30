import type { Firestore } from 'firebase-admin/firestore';
import {readingCollections,ReadingEnvironment} from './reading-environment';
import type {ReadingOrder} from './reading-ledger';

type Purchase=ReadingOrder & {email:string; anchor?:number; billing:{name:string; organization?:string;vatNumber?:string;peppolRequested?:boolean}};
const belgianDay=(t:number)=>Date.parse(new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Brussels',year:'numeric',month:'2-digit',day:'2-digit'}).format(t)+'T00:00:00Z');
const date=(t:number)=>new Date(t).toLocaleString('nl-BE',{timeZone:'Europe/Brussels',dateStyle:'long',timeStyle:'medium'});
// No rolling deadline. Uncertain cases, including possible legal extensions, are recorded for review.
function automatic(o:Purchase,receivedAt:number){
 const first=o.entries[o.firstPaymentId];
 return o.quantity===1 && !o.billing.organization && !o.billing.vatNumber && !o.billing.peppolRequested &&
   !!first?.paid && !first.reversed && !!o.anchor && o.anchor===first.period.start &&
   receivedAt>=o.anchor && belgianDay(receivedAt)-belgianDay(o.anchor)<=14*86400000 &&
   Object.keys(o.entries).length===1;
}
export function withdrawalView(o?:Purchase|null){
 if(!o?.entries?.[o.firstPaymentId]?.paid)return null;
 return {orderId:o.id,email:o.email,startedAt:o.anchor||null,receivedAt:o.withdrawal?.receivedAt||null,
   state:o.withdrawal?.state||null,renewalStopped:!!o.renewalCanceled,quantity:o.quantity||1};
}
export async function registerWithdrawal(db:Firestore,mode:ReadingEnvironment,accountKey:string,uid:string,
 input:{orderId:string;confirm:boolean},receivedAt:number){
 if(input?.confirm!==true||typeof input.orderId!=='string')throw Error('Bevestig de herroeping van je leesabonnement.');
 const c=readingCollections(mode);
 return db.runTransaction(async tx=>{
   const account=await tx.get(db.collection(c.accounts).doc(accountKey));
   const id=account.data()?.orderId;
   if(!id||id!==input.orderId)throw Error('Deze bestelling is gewijzigd. Vernieuw de pagina.');
   const ref=db.collection(c.orders).doc(id);
   const o=(await tx.get(ref)).data() as Purchase;
   if(!o||o.id!==id||o.owner.uid!==uid||o.owner.project!=='zisa-spelletjesmaker-pro'||(o.environment||'test')!==mode||!withdrawalView(o))throw Error('Geen eigen betaalde leesbestelling gevonden.');
   if(o.withdrawal)return {...o.withdrawal,fresh:false};
   const stop=automatic(o,receivedAt);
   const state=stop?'accepted' as const:'review' as const;
   const statement='Ik herroep mijn afzonderlijke abonnement op Zisa Lezen. Bestelling '+id+' op naam van '+o.billing.name+' ('+o.email+').';
   const withdrawal={state,receivedAt,statement,refund:stop?'pending':'review',firstPaymentId:o.firstPaymentId};
   tx.update(ref,{withdrawal,...(stop?{cancelRequested:true}:{})});
   const intro='Herroeping van Zisa Lezen ontvangen op '+date(receivedAt)+' (Belgische tijd).\n\n'+statement+'\n\n';
   const mail=(kind:string,to:string,subject:string,text:string)=>tx.create(db.collection(c.outbox).doc(id+'-'+kind),{
      orderId:id,kind,to,subject:(mode==='test'?'TEST — ':'')+subject,text:intro+text,sent:false,createdAt:receivedAt});
   mail('withdrawal',o.email,'Zisa Lezen — ontvangst van je herroeping',
     'Je hoeft niets meer te bevestigen. '+(stop?'Je losse leestoegang stopt. We stoppen ook de automatische verlenging. Je krijgt de volledige € 3,99 binnen 14 dagen na je melding terug via dezelfde betaalwijze.':'We kijken je bestelling na. Dit bericht bevestigt de ontvangst. Bij een geldige herroeping stoppen het abonnement en de verlenging en krijg je het volledige bedrag binnen 14 dagen na je melding terug.')+
     ' Eventuele toegang via PRO of een andere schoolbestelling blijft behouden. Vragen? zebrapost@jufzisa.be');
   mail('withdrawal-admin','zebrapost@jufzisa.be','Zisa Lezen — '+(stop?'terugbetaling nodig':'herroeping nakijken'),
     'Eerste betaling '+o.firstPaymentId+'. '+(stop?'De losse toegang is gestopt. Controleer de stopzetting bij Mollie en betaal de oorspronkelijke € 3,99 binnen 14 dagen na de melding terug, tenzij al terugbetaald.':'Controleer de termijn, het type aankoop en eventuele eerdere terugbetalingen. Er is niets automatisch stopgezet. Handel een geldige herroeping binnen 14 dagen na de melding af.'));
   return {...withdrawal,fresh:true};
 });
}
