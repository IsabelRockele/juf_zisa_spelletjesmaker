window.BordWis = (() => {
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
 function vraag(actie,naam,uitvoeren){
   if(document.querySelector('dialog.bordwis'))return;
   const volledig=actie==='bord',een=actie==='leerling';
   const woord=volledig?'WIS BORD':een?'WIS':'WIS KLAS';
   const d=document.createElement('dialog');
   d.className='bordwis';d.setAttribute('aria-labelledby','wis-titel');
   d.innerHTML=`<style>.bordwis{box-sizing:border-box;width:min(460px,94vw);padding:24px;border:0;border-radius:20px;color:#213452;background:white;text-align:left;font:16px/1.48 system-ui;overflow-wrap:anywhere}.bordwis::backdrop{background:#10244495}.bordwis h2{font:bold 22px system-ui;margin:0}.bordwis input{box-sizing:border-box;width:100%;margin:7px 0;padding:12px;border:1px solid #8797ac;border-radius:9px;font:inherit}.bordwis button{padding:12px;border:0;border-radius:10px;font:bold 15px system-ui;cursor:pointer;background:#e8eef5;color:#213452}.bordwis button:last-child{background:#b12c40;color:white}.bordwis button:disabled{opacity:.42;cursor:default}.bordwis [role=alert]{color:#a72135}.bordwis footer{display:flex;justify-content:space-between;gap:8px;flex-wrap:wrap}</style>
   <h2 id="wis-titel"></h2><p></p><p style="padding:12px;border-radius:10px;background:${volledig?'#fff0ee':'#e5f7ef'}"></p>
   <p>Dit geldt alleen voor dit bord. Andere borden, gedownloade bestanden en oudere reservekopieën blijven bestaan.</p>
   <label>Typ <b>${woord}</b> om te bevestigen<input autocomplete="off" spellcheck="false"></label>
   <p role="alert"></p><footer><button autofocus>Annuleren</button><button disabled>${volledig?'Heel bord wissen':een?'Leerling wissen':'Klas wissen'}</button></footer>`;
   d.querySelector('h2').textContent=een?naam+' wissen van dit bord?':volledig?'Heel bord “'+naam+'” wissen?':'Alle leerlingen wissen'+(naam?' op “'+naam+'”':'')+'?';
   const [uitleg,behoud]=d.querySelectorAll('p');
   uitleg.textContent=volledig?'Dit verwijdert het hele bord met alle leerlinggegevens. Wil je het bord opnieuw gebruiken? Annuleer en kies dan ‘Klas wissen’.':(een?'Van deze leerling verdwijnen de naam, het klassymbool,':'Alle namen en klassymbolen verdwijnen, samen met de')+' persoonlijke taken, voortgang, smileys en bevindingen.';
   behoud.textContent=volledig?'Ook je eigen hoekprenten, taken en instellingen gaan definitief verloren.':'Je eigen hoekprenten, taken en instellingen blijven behouden.'+(een?' De andere leerlingen blijven staan.':'');
   const [nee,ja]=d.querySelectorAll('button'),invoer=d.querySelector('input'),status=d.querySelector('[role=alert]');
   let bezig=false;
   d.onclose=()=>d.remove();d.oncancel=e=>{if(bezig)e.preventDefault()};
   nee.onclick=()=>d.close();
   invoer.oninput=()=>ja.disabled=bezig||invoer.value!==woord;
   ja.onclick=async()=>{
     if(bezig||invoer.value!==woord)return;
     bezig=ja.disabled=nee.disabled=invoer.disabled=true;status.textContent='Even geduld…';
     try{await uitvoeren();d.close()}catch(e){
       status.textContent=e.uitleg||'Wissen niet bevestigd. Controleer je verbinding en open het bord opnieuw.';
       bezig=nee.disabled=false;nee.textContent='Sluiten';
     }
   };
   document.body.append(d);d.showModal();
 }
 return {schoon,vraag};
})();
