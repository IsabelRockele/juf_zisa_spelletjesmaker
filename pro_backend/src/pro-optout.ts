import {createHash,randomBytes} from "node:crypto";
import type {Firestore,Transaction} from "firebase-admin/firestore";
import type {Request,Response} from "express";

// Alleen servertoegang. Geen naam, adres, leerlinggegevens of koppeling met betaalstatus.
const prefs="proEinddatumVoorkeur";
const key=(email:string)=>createHash("sha256").update("pro-reminder:"+email.trim().toLowerCase()).digest("hex");
const valid=(value:unknown):value is string=>typeof value==="string"&&/^[A-Za-z0-9_-]{43}$/.test(value);

// Zelfde transactie als de herinnering. Bij gelijktijdige afmelding opnieuw beoordelen.
export async function reminderLink(db:Firestore,tx:Transaction,email:string){
  const ref=db.collection(prefs).doc(key(email));
  const pref=await tx.get(ref);
  if(pref.exists && pref.get("stopped")!==false)return null;
  const token=pref.exists?pref.get("token"):randomBytes(32).toString("base64url");
  if(!valid(token))return null;
  if(!pref.exists)tx.create(ref,{token,stopped:false});
  return "https://tools.jufzisa.be/pro/afmelden-herinneringen.html#"+token;
}

export async function stopReminders(db:Firestore,token:unknown){
  if(!valid(token))return false;
  return db.runTransaction(async tx=>{
    const found=await tx.get(db.collection(prefs).where("token","==",token).limit(2));
    if(found.docs.length!==1)return false;
    const doc=found.docs[0];
    if(doc.get("stopped")!==true)tx.update(doc.ref,{stopped:true});
    return true;
  });
}

export async function optOutRequest(db:Firestore,req:Request,res:Response){
  res.set("Cache-Control","no-store");
  if(req.method!=="POST"||req.get("origin")!=="https://tools.jufzisa.be"||!req.is("application/json")||
     req.body?.confirm!==true){res.status(400).json({ok:false});return}
  try{
    const ok=await stopReminders(db,req.body.token);
    res.status(ok?200:400).json({ok});
  }catch{res.status(503).json({ok:false})}
}

export async function withPreferences<T extends {email:string;purchases:{product:string}[]}>(db:Firestore,buyers:T[]){
  const off=await db.collection(prefs).where("stopped","==",true).select().get();
  const ids=new Set(off.docs.map(d=>d.id));
  return buyers.map(b=>({...b,proReminderOff:b.purchases.some(p=>p.product!=="Zisa Lezen")&&ids.has(key(b.email))}));
}
