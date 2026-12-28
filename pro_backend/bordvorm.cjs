'use strict';
const copy=o=>JSON.parse(JSON.stringify(o));
function project(boards,approved=new Set()){
 const rows=[],mapping=[],pictures=[];
 function picture(src){
 if(typeof src!=='string'||!/^data:image[/](png|jpeg|webp|gif);base64,[A-Za-z0-9+/=]+$/.test(src))return -1;
 let i=pictures.indexOf(src);if(i<0)i=pictures.push(src)-1;return i;
 }
 boards.forEach((b,ix)=>{
 const s=b.read();
 for(const p of s.pupils){
 const tasks=b.tasks(p);
 const same=s.pupils.filter(q=>q.voornaam===p.voornaam);
 const name=String(p.voornaam||'Leerling').slice(0,42)+(same.length>1?' '+(same.indexOf(p)+1):'');
 const cells=tasks.map(t=>{
 const v=s.progress?.[p.id]?.[t.id]||{};
 const icon=s.customIcons?.[t.id];
 return {naam:String(t.label||'Taak').slice(0,70),icoon:String(t.icon||'⭐').slice(0,12),
 prent:picture(icon),
 status:[1,2].includes(v.status)?v.status:0,smiley:[1,2,3,4].includes(v.smiley)?v.smiley:0};
 });
 const avatar=s.pupilPhotos?.[p.id];rows.push({naam:name,groep:ix+1,taken:cells,symbool:approved.has(avatar)?picture(avatar):-1});
 mapping.push({board:b,pid:p.id,ids:tasks.map(t=>t.id)});
 }
 });
 return {rows,mapping,pictures};
}
const stateCode=v=>v?.status===1?5:v?.status===2?(v.smiley||0):-1;
function preview(boards,icons){
 const v=project(boards,icons),bezocht={},keys=boards.map(b=>b.key);
 const refs=keys.map(()=>({})),cols=new Map();
 let seq=0;
 v.rows.forEach((row,i)=>{
 const map=v.mapping[i];
 row.taken.forEach((t,j)=>{
 const field='c'+seq++,code=stateCode(t);
 refs[keys.indexOf(map.board.key)][field]={p:map.pid,t:map.ids[j],code};
 if(!cols.has(map.ids[j]))cols.set(map.ids[j],'t'+cols.size);
 t.kolom=cols.get(map.ids[j]);t.key=field;bezocht[field]=code;
 delete t.status;delete t.smiley;
 });
 });
 return {keys,refs,publicData:{rijen:v.rows,prenten:v.pictures,bezocht,laatste:''}};
}
// Alleen de aangemelde eigenaar kan tabletregistraties in het privébord overnemen.
function merge(data,ref,values){
 const s=copy(data);
 for(const [key,{p,t,code}] of Object.entries(ref)){
 const value=values[key];if(code===value)continue;
 if(!Number.isInteger(value)||value< -1||value>5||!s.pupils.some(q=>q.id===p)||Object.hasOwn(Object.prototype,p)||Object.hasOwn(Object.prototype,t))throw Error('Controle nodig');
 const cell=(((s.progress??={})[p]??={})[t]??={});
 if(stateCode(cell)!==code&&stateCode(cell)!==value)throw Error('Afwijkende registratie');
 cell.status=value===-1?0:value===5?1:2;cell.smiley=value===5||value===-1?0:value;
 }
 return s;
}
 const velden=['progress','notes','pupilPhotos','personalAssignments','pupilTaskOverrides'];
 function schoon(bord,actie,id){
   if(!Array.isArray(bord?.pupils)||!['klas','leerling'].includes(actie)) throw Error('Onbekend bord');
   const alles=actie==='klas';
   if(!alles&&(!id||bord.pupils.filter(p=>String(p.id)===String(id)).length!==1))throw Error('Controleer de leerling');
   const nieuw={...bord,pupils:alles?[]:bord.pupils.filter(p=>String(p.id)!==String(id))};
   for(const veld of velden){
     if(!Object.hasOwn(bord,veld))continue;
     if(!alles&&bord[veld]!=null&&(typeof bord[veld]!=='object'||Array.isArray(bord[veld])))throw Error('Controleer het bord');
     nieuw[veld]=alles?{}:{...bord[veld]};
     if(!alles)delete nieuw[veld][id];
   }
   return nieuw;
 }

module.exports={preview,merge,schoon};
