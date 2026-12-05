export const DAYS = ['Maandag', 'Dinsdag', 'Woensdag', 'Donderdag', 'Vrijdag'];
export const OPTIONS = {
  sky: [['Zonnig','☀️'], ['Zon en wolken','🌤️'], ['Bewolkt','☁️'], ['Mistig','🌫️']],
  rain: [['Geen neerslag','—'], ['Lichte regen','🌦️'], ['Regen','🌧️'], ['Hevige regen','🌧️'], ['Sneeuw','❄️'], ['Hagel','•']],
  wind: [['Windstil','🍃'], ['Weinig wind','🍃'], ['Matige wind','🌬️'], ['Veel wind','🌬️']]
};
export const KEY = 'zisa-weerbord-v1';
export function iso(date) {
  return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;
}
export function parseDate(value) {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(value || '')) return null;
  const [y,m,d] = value.split('-').map(Number);
  if(y < 1900 || y > 2100) return null;
  const date = new Date(y,m-1,d,12);
  return iso(date) === value ? date : null;
}
export function monday(value) {
  const d = parseDate(value);
  if(!d) return null;
  d.setDate(d.getDate() - (d.getDay()+6)%7);
  return iso(d);
}
export function datesOf(value) {
  const start = parseDate(monday(value));
  if(!start) return [];
  return DAYS.map((_,i)=>{const d=new Date(start);d.setDate(d.getDate()+i);return iso(d);});
}
export function niceDate(value, short=false) {
  const d=parseDate(value);
  return d ? new Intl.DateTimeFormat('nl-BE', {day:'numeric', month:short?'numeric':'long', ...(short?{}:{year:'numeric'})}).format(d) : '';
}
export function temperature(value) {
  if(value === '' || value === null || value === undefined) return null;
  const n=Number(String(value).replace(',','.'));
  return Number.isFinite(n) && n>=-40 && n<=50 ? Math.round(n*10)/10 : null;
}
export function cleanDay(value={}) {
  const out={};
  for(const key of Object.keys(OPTIONS)) if(OPTIONS[key].some(([label])=>label===value?.[key])) out[key]=value[key];
  out.temp=temperature(value?.temp);
  for(const [key,min,max,integer] of [['octa',0,8,true],['rainMm',0,1000],['windSpeed',0,300],['pressure',800,1100],['rainHours',0.1,744]]){
    const raw=value?.[key], n=Number(String(raw).replace(',','.'));
    out[key]=raw!==null&&raw!==undefined&&raw!==''&&Number.isFinite(n)&&n>=min&&n<=max&&(!integer||Number.isInteger(n))?Math.round(n*10)/10:null;
  }
  out.direction=['N','NO','O','ZO','Z','ZW','W','NW'].includes(value?.direction)?value.direction:'';
  out.thunder=value?.thunder===true;
  const rawMinutes=value?.rainMinutes;
  out.rainMinutes=rawMinutes!==undefined?(Number.isInteger(rawMinutes)&&rawMinutes>0&&rawMinutes<=44640?rawMinutes:null):(out.rainHours===null?null:Math.round(out.rainHours*60));
  out.rainHours=out.rainMinutes===null?null:out.rainMinutes/60;

  out.note=typeof value?.note==='string'?value.note.replace(/\s+/g,' ').slice(0,160):'';
  out.time=/^([01]\d|2[0-3]):[0-5]\d$/.test(value?.time||'')?value.time:'';
  return out;
}
export function readStore(text) {
  const raw=JSON.parse(text||'{}'), out={weeks:{}};
  if(!raw || typeof raw.weeks!=='object' || raw.weeks===null) return out;
  for(const [key,week] of Object.entries(raw.weeks)){
    if(monday(key)!==key || !week || typeof week!=='object')continue;
    const days={};for(const date of datesOf(key))days[date]=cleanDay(week.days?.[date]);
    out.weeks[key]={place:typeof week.place==='string'?week.place.slice(0,80):'',days};
  }
  return out;
}
export function summary(days) {
  const measured=days.map((day,i)=>({i,temp:temperature(day.temp)})).filter(d=>d.temp!==null);
  const wet=days.filter(d=>['Regen','Lichte regen','Hevige regen','Sneeuw','Hagel'].includes(d.rain)).length;
  const rainKnown=days.filter(d=>OPTIONS.rain.some(([label])=>label===d.rain)).length;
  if(!measured.length)return {measured:0,wet,rainKnown,min:null,max:null,warmest:[],coldest:[]};
  const min=Math.min(...measured.map(d=>d.temp)),max=Math.max(...measured.map(d=>d.temp));
  return {measured:measured.length,wet,rainKnown,min,max,warmest:measured.filter(d=>d.temp===max).map(d=>DAYS[d.i]),coldest:measured.filter(d=>d.temp===min).map(d=>DAYS[d.i])};
}
export const degree=value=>temperature(value)===null?'Niet gemeten':`${temperature(value).toLocaleString('nl-BE')} °C`;
export function durationMinutes(hours,minutes){if(hours===''&&minutes==='')return null;const h=hours===''?0:Number(hours),m=minutes===''?0:Number(minutes);return Number.isInteger(h)&&Number.isInteger(m)&&h>=0&&m>=0&&m<60&&h*60+m>0&&h*60+m<=44640?h*60+m:NaN;}
export function duration(value){return value==null?'Niet gemeten':`${Math.floor(value/60)} u ${value%60} min`;}
