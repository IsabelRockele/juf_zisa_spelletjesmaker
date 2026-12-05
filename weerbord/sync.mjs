import {cleanAnswers,ANSWER_KEYS} from './sentences.mjs?v=3';
import {readStore,cleanDay,datesOf,monday} from './model.mjs?v=3';
const copy=value=>JSON.parse(JSON.stringify(value));
export function normalizedWeek(key,value={}) {
  if(monday(key)!==key)throw Error('Ongeldige week');
  return {answers:cleanAnswers(value.answers),place:typeof value.place==='string'?value.place.slice(0,80):'',days:Object.fromEntries(datesOf(key).map(date=>[date,{sky:null,rain:null,wind:null,...cleanDay(value.days?.[date])}]))};
}
export function weekDiff(key,before,after){
  const a=normalizedWeek(key,before),b=normalizedWeek(key,after),patch={};
  if(a.place!==b.place)patch.place=b.place;
  for(const date of datesOf(key))for(const field of Object.keys(b.days[date]))if(a.days[date][field]!==b.days[date][field])patch[`days.${date}.${field}`]=b.days[date][field];
  for(const key of ANSWER_KEYS)if(a.answers[key]!==b.answers[key])patch[`answers.${key}`]=b.answers[key];
  return patch;
}
export function applyPatch(value,patch){const out=copy(value||{});for(const [path,v]of Object.entries(patch)){const parts=path.split('.');let obj=out;for(const p of parts.slice(0,-1))obj=obj[p]??={};obj[parts.at(-1)]=v;}return out;}

// One document per account. The generation changes when its week is replaced.
export class WeekSync {
  constructor({uid,storage,remote,onChange=()=>{},onStatus=()=>{}}){
    Object.assign(this,{uid,storage,remote,onChange,onStatus});this.key='zisa-weerbord-current-v1:'+uid;
    this.record=null;this.pending={};this.ready=false;this.closed=false;this.sending=false;this.replacing=false;this.cacheOK=true;this.notice='';
    try{const saved=JSON.parse(storage.getItem(this.key)||'{}');if(saved.record&&monday(saved.record.week)===saved.record.week){this.record={week:saved.record.week,generation:saved.record.generation,...normalizedWeek(saved.record.week,saved.record)};this.pending=weekDiff(this.record.week,this.record,applyPatch(this.record,saved.pending||{}));}}catch{this.cacheOK=false;}
  }
  get week(){return this.record?.week||null;}
  get generation(){return this.record?.generation||null;}
  get hasPending(){return Object.keys(this.pending).length>0;}
  view(){return {weeks:this.record?{[this.week]:normalizedWeek(this.week,applyPatch(this.record,this.pending))}:{}};}
  persist(){try{this.storage.setItem(this.key,JSON.stringify({record:this.record,pending:this.pending}));this.cacheOK=true;}catch{this.cacheOK=false;}}
  status(message){this.onStatus(message||this.notice||(!this.ready?'Verbinden met je account…':this.hasPending?'Nog niet online bewaard. Houd dit scherm open tot de bevestiging verschijnt.':this.replacing?'Nieuwe week starten…':'Opgeslagen in je account · één week bewaard · klaar om op een ander toestel verder te gaan.'));}
  accept(record,source='remote'){
    if(this.closed)return;
    if(this.generation!==(record?.generation||null)){if(this.hasPending)this.notice='De week is op een ander toestel vervangen. Je nog niet opgeslagen wijzigingen horen bij de vorige week en zijn niet overgenomen.';this.pending={};}
    this.record=record?{week:record.week,generation:record.generation,...normalizedWeek(record.week,record)}:null;this.ready=true;this.persist();this.onChange(this.view(),source);this.status();
  }
  start(){this.onChange(this.view(),'cache');this.status();this.stop=this.remote.subscribe(record=>{this.accept(record);this.flush();},()=>{if(this.closed)return;this.ready=false;this.status('Online opslag niet bereikbaar. Kies Opnieuw verbinden; de getoonde gegevens kunnen verouderd zijn.');});return this;}
  edit(week,value){if(!this.ready||this.closed||this.replacing||week!==this.week)return false;const patch=weekDiff(week,this.view().weeks[week],value);if(!Object.keys(patch).length)return true;this.notice='';this.pending={...this.pending,...patch};this.persist();this.status();clearTimeout(this.timer);this.timer=setTimeout(()=>this.flush(),450);return true;}
  async flush(){
    if(this.closed||!this.ready||this.sending||this.replacing||!this.hasPending)return;
    clearTimeout(this.timer);this.sending=true;const patch=copy(this.pending),week=this.week,generation=this.generation;
    try{const record=await this.remote.patch(week,generation,patch);if(this.closed)return;
      if(this.generation===generation){for(const[k,v]of Object.entries(patch))if(this.pending[k]===v)delete this.pending[k];this.accept(record,'ack');}
    }catch(error){if(this.closed)return;if(error.code==='week-changed'){this.notice='De week is op een ander toestel vervangen. Je wijzigingen van de vorige week zijn niet overgenomen.';this.pending={};this.accept(error.record||null);}else this.status('Nog niet online bewaard. Controleer je verbinding en kies Opnieuw verbinden.');return;}
    finally{this.sending=false;}
    this.status();if(this.hasPending)this.timer=setTimeout(()=>this.flush(),450);
  }
  async replaceWeek(week){
    if(this.closed||!this.ready||this.replacing||monday(week)!==week)return false;
    await this.flush();if(this.hasPending||this.sending){this.status('Bewaren is nog bezig. Wacht op de bevestiging voordat je een nieuwe week start.');return false;}
    const expected=this.generation;this.replacing=true;this.notice='';this.status();
    try{const record=await this.remote.replace(expected,week);if(this.closed)return false;this.accept(record);return true;}
    catch(error){if(!this.closed){if(error.code==='week-changed'){if(expected===null&&error.record?.week===week){this.accept(error.record);return true;}this.notice='De week is intussen op een ander toestel gewijzigd. Bekijk de getoonde week en probeer opnieuw.';this.accept(error.record||null);}else this.status('De nieuwe week is niet gestart. De vorige week blijft behouden. Controleer je verbinding.');}return false;}
    finally{this.replacing=false;}
  }
  close(){this.closed=true;clearTimeout(this.timer);this.stop?.();}
}
