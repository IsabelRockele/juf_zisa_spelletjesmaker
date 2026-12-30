'use strict';
const KlokKleuren=(()=>{
 const standaard={uur:'#f51f35',minuut:'#00afe0'};
 function lees(id){
  const el=document.getElementById('kleuren-'+id);
  if(!el)return {...standaard};
  const [u,m]=el.querySelectorAll('input');
  return {uur:u.value,minuut:m.value}
 }
 function plaats(id,na,actief,update){
  const div=document.createElement('div');div.className='klokkleuren';div.id='kleuren-'+id;
  div.innerHTML='<label>Uren <input type="color" value="'+standaard.uur+'"></label><label>Minuten <input type="color" value="'+standaard.minuut+'"></label><button type="button">Herstel kleuren</button>';
  na.after(div);
  const toon=()=>div.hidden=!actief();
  div.querySelector('button').onclick=()=>{div.querySelectorAll('input').forEach((e,j)=>e.value=j?standaard.minuut:standaard.uur);update()};
  const melding=document.createElement('small');melding.setAttribute('role','status');div.append(melding);
  const ververs=()=>{
   const {uur,minuut}=lees(id);
   melding.textContent=uur===minuut?'De twee kleuren zijn gelijk.':'';
   melding.hidden=!melding.textContent;
   update()
  };
  div.oninput=ververs;
  div.querySelector('button').addEventListener('click',()=>{melding.hidden=true});
  toon();return toon
 }
 function kaarten(id,container,check){
  const update=()=>{
   const kleur=lees(id);
   for(const kaart of container.querySelectorAll('.voorbeeld-keuze')){
    if(!kaart.matches('[aria-label="Gekleurde klok"]')&&!kaart.querySelector('strong span'))continue;
    const c=kaart.querySelector('canvas').getContext('2d');c.clearRect(0,0,200,180);
    HulpKlok.tekenKlok(c,100,89,66,{uur:7,minuut:30},kleur);
    kaart.querySelectorAll('strong span').forEach((el,j)=>el.style.color=j?kleur.minuut:kleur.uur)
   }
  };
  const toon=plaats(id,container,()=>check.checked,update);
  check.addEventListener('change',()=>{toon();update()});
  return ()=>{toon();update()}
 }
 return {standaard,lees,plaats,kaarten};
})();
