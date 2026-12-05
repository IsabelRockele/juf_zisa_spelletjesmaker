import {iso,parseDate,monday,datesOf,cleanDay,niceDate} from './model.mjs?v=3';
export const ASSET_ROOT='https://zisa-drukknopprenten.pages.dev/weerbord-v2/';
export const PICTURES={'Zonnig':'zonnig','Zon en wolken':'zon-wolken','Bewolkt':'bewolkt','Mistig':'mist','Geen neerslag':'geen-neerslag','Regen':'regen','Lichte regen':'lichte-regen','Hevige regen':'hevige-regen','Sneeuw':'sneeuw','Hagel':'hagel','Windstil':'windstil','Weinig wind':'weinig-wind-rustig','Matige wind':'matige-wind-rustig','Veel wind':'veel-wind-rustig','Onweer':'onweer','Temperatuur':'thermometer'};
export const picture=label=>ASSET_ROOT+PICTURES[label]+'.png';
export const gradeOf=value=>/^[1-6]$/.test(String(value))?Number(value):2;
export const LEVELS={1:'Kijken en een week vergelijken',2:'Waarnemingen en temperaturen vergelijken',3:'Temperatuur aflezen en vergelijken in een grafiek',4:'Ook neerslag meten en grafieken vergelijken',5:'Ook luchtdruk meten en verbanden onderzoeken',6:'Metingen kritisch vergelijken en conclusies onderbouwen'};
export const MEASURES=[
 {key:'octa',label:'Bewolking',unit:'/ 8',min:0,max:8,step:1,grade:1,help:'Ga op een open plek staan. Kijk rondom én omhoog en schat de bewolking van de hele zichtbare hemel samen. 0 = geen wolken, 4 = half bedekt, 8 = helemaal bedekt. Een kijkvenster helpt om achtsten te oefenen, maar één uitsnede is geen meting van de hele hemel. Kun je de hemel onvoldoende zien? Laat het vak leeg.'},
 {key:'rainMm',label:'Neerslag sinds de vorige aflezing',unit:'mm',min:0,max:1000,step:0.1,grade:4,help:'Lees de regenmeter af en maak hem daarna leeg. Noteer de duur van de meetperiode; vergelijk alleen gelijke periodes.'},
 {key:'windSpeed',label:'Windsnelheid',unit:'km/u',min:0,max:300,step:0.1,grade:4,help:'Lees de windmeter af. Controleer de eenheid: dit vak gebruikt km/u.'},
 {key:'pressure',label:'Luchtdruk',unit:'hPa',min:800,max:1100,step:0.1,grade:5,help:'Lees dezelfde barometer af. Vergelijk met eerdere aflezingen; luchtdruk alleen geeft geen zekere weersvoorspelling.'}
];
export function numeric(value,min,max,step=0.1){if(value===''||value==null)return null;const n=Number(String(value).replace(',','.'));return Number.isFinite(n)&&n>=min&&n<=max&&(step!==1||Number.isInteger(n))?Math.round(n*10)/10:null;}
export function periodDates(start,end){const a=parseDate(start),b=parseDate(end);if(!a||!b||a>b)return [];const out=[];for(let d=new Date(a);d<=b&&out.length<367;d.setDate(d.getDate()+1))out.push(iso(d));return out.length>366?[]:out;}
export function periodRange(mode,anchor,start,end){const d=parseDate(anchor);if(!d)return [];if(mode==='week')return datesOf(anchor);if(mode==='month')return periodDates(iso(new Date(d.getFullYear(),d.getMonth(),1,12)),iso(new Date(d.getFullYear(),d.getMonth()+1,0,12)));return periodDates(start,end);}
export function records(store,dates){return dates.map(date=>({date,...cleanDay(store.weeks?.[monday(date)]?.days?.[date])}));}
export function prompts(grade,period='week'){
 const items=[['Welke twee waarnemingen lijken op elkaar? Wat is hetzelfde en wat is anders?','Op … en … zagen we allebei … . Het verschil is … .'],['Bij hoeveel ingevulde waarnemingen zagen we neerslag?','Bij … van de … ingevulde waarnemingen zagen we neerslag.'],['Welke gemeten temperatuur is het hoogst? En het laagst?','Op … maten we … °C. Ik zie dat bij … in de kalender.']];
 if(grade>=2)items.push([period==='month'?'Vergelijk twee weken van deze maand. Is elke week even vaak ingevuld?':'Vergelijk twee dagen: hoeveel graden verschillen de metingen?','Ik vergelijk … met … . Ik moet rekening houden met … .']);
 if(grade>=3)items.push(['Waar stijgt of daalt de temperatuur in de grafiek? Zijn er ontbrekende metingen?','Tussen … en … stijgt/daalt de temperatuur van … naar … °C. Over … weten we niets.']);
 if(grade>=4)items.push(['Welke meetperiode had de meeste neerslag? Duurden de meetperiodes even lang?','We maten … mm in … uur en … minuten. Dat kan ik wel/niet vergelijken met … omdat … .']);
 if(grade>=5)items.push(['Hoe veranderden luchtdruk en weer? Zie je dat verband elke keer?','Bij … steeg/daalde de luchtdruk en zagen we … . Bij … was dat anders.']);
 if(grade>=6)items.push(['Hoe betrouwbaar is onze vergelijking? Kunnen we hiermee iets zeggen over het klimaat?','Onze metingen gaan over … op … . Voor het klimaat hebben we gegevens over vele jaren nodig.']);
 return items;
}
export function evidence(rows){const temps=rows.filter(r=>r.temp!==null),rain=rows.filter(r=>r.rain),wet=rain.filter(r=>r.rain!=='Geen neerslag');const lines=[`Neerslag gezien bij ${wet.length} van de ${rain.length} ingevulde neerslagwaarnemingen. Niet ingevuld telt niet als droog.`];if(temps.length<2)lines.unshift('Er zijn minstens twee temperatuurmetingen nodig om te vergelijken.');else{const min=Math.min(...temps.map(r=>r.temp)),max=Math.max(...temps.map(r=>r.temp));const names=n=>temps.filter(r=>r.temp===n).map(r=>niceDate(r.date,true)).join(', ');lines.unshift(min===max?`Alle ${temps.length} temperatuurmetingen zijn gelijk: ${max} °C.`:`Hoogste meting: ${max} °C (${names(max)}). Laagste: ${min} °C (${names(min)}). Verschil: ${Math.round((max-min)*10)/10} °C.`);}return lines;}
