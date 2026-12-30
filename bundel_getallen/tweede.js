// Oefeningen voor het 3de en 4de leerjaar. De bediening en afdruk zijn gedeeld met de eerste graad.
function maakTweedeGraad({list,rand,pick,shuffle,fmt,blue,ink,svg,path,text,shape,sol,box,row,many,gauge}){
 const sets={
 'Getallen in situaties':[
 ['functie','Wat betekent het getal?','Schrijf de functie van het vetgedrukte getal op. Kies uit aantal, rangorde, maatgetal en code.','Een aantal zegt hoeveel. Een rang geeft een plaats aan. Een maat hoort bij een eenheid. Een code helpt iets herkennen.'],
 ['zelfde','Eén getal, vier betekenissen','Schrijf bij elke zin of het getal een aantal, rangorde, maatgetal of code aangeeft.','Kijk naar de woorden rond het getal. Hetzelfde getal kan iets anders betekenen.'],
 ['bedenk','Zelf een voorbeeld bedenken','Bedenk een zin waarin het getal de gevraagde betekenis heeft.','Lees je zin na. Kun je uitleggen waarvoor het getal dient? In de sleutel staat één mogelijk antwoord.']],
 'Vergelijken ≤ en ≥':[
 ['symbolen','Lees ≤ en ≥','Klopt de vergelijking? Schrijf waar of niet waar. Verbeter een foute vergelijking.','≤ betekent kleiner dan of gelijk aan. ≥ betekent groter dan of gelijk aan. Het grensgetal hoort er dus ook bij.'],
 ['open','Een passend getal','Vul een getal in zodat de vergelijking klopt.','Het getal na het teken mag ook. Er zijn verschillende antwoorden mogelijk.'],
 ['grenzen','Extra · Tussen twee grenzen','Schrijf alle gehele getallen op die tussen de grenzen passen.','Bij ≤ mag je het grensgetal gebruiken. Bij < hoort de grens er niet bij.']],
 'Schatten':[
 ['ruw','Kralen schatten','Hoeveel kralen zie je ongeveer? Schrijf je schatting op.','Kijk naar de bovenste draad. Hoeveel kralen hangen eraan? Gebruik dat aantal om het totaal te schatten.'],
 ['schat','Schat in een situatie','Lees de vraag. Omring de schatting die het best past.','Rond een aantal af als dat helpt. Kies het antwoord dat het dichtst bij je schatting ligt.'] ],
 'Afronden':[
 ['rond10','Op een tiental','Rond af op een tiental.','Kijk naar de eenheden. Vanaf 5 rond je naar boven af.'],
 ['rond100','Op een honderdtal','Rond af op een honderdtal.','Kijk naar de tientallen. Vanaf 5 tientallen rond je naar boven af.'],
 ['rond1000','Op een duizendtal','Rond af op een duizendtal.','Kijk naar de honderdtallen. Vanaf 5 honderdtallen rond je naar boven af.']],
 'Breuken in stappen':[
 ['groep','Groepjes omringen','Verdeel de stippen in even grote groepjes. Omring het gevraagde deel en vul aan.','De noemer zegt hoeveel gelijke groepjes je maakt. De teller zegt hoeveel groepjes je neemt.'],
 ['deelgetal','Deel van een getal','Teken een verdeelschema. Schrijf de tussenstap en de uitkomst op.','Deel door de noemer en vermenigvuldig daarna met de teller.'],
 ['noemer','Gelijke noemers herkennen','Omring de twee breuken met dezelfde noemer.','De noemer staat onder de breukstreep.'],
 ['stroken','Vergelijken met stroken','Kijk naar de even lange stroken. Schrijf <, > of = tussen de breuken.','Zijn de noemers gelijk? Kijk dan hoeveel stukken er gekleurd zijn.'],
 ['simpel','Vereenvoudigen','Deel teller en noemer door hetzelfde getal. Vereenvoudig zo ver mogelijk.','Zoek de grootste gemeenschappelijke deler van teller en noemer.'],
 ['gelijkmaak','Gelijknamig maken','Maak de breuken gelijknamig met de kleinste gemeenschappelijke noemer. Noteer ook de factor voor teller en noemer.','Vermenigvuldig de teller en de noemer van een breuk met hetzelfde getal.']],
 'Geheel en verhouding':[
 ['heel','Van een deel naar het geheel','Teken het verdeelschema en bereken het geheel. Schrijf je berekening op.','Deel de gekende hoeveelheid door de teller. Vermenigvuldig het resultaat met de noemer.'],
 ['verhouding','Van woorden naar tabel en breuk','Vul de verhoudingstabel in. Teken een pijl met de bewerking. Bereken het aantal en schrijf de verhouding als breuk.','Zet de twee aantallen onder elkaar. Vermenigvuldig beide met dezelfde factor. De noemer is het totale aantal per groep.']],
 'Door nul':[
 ['koppel','Extra · Lift, thermometer en getallenas','Verbind de lift en de thermometer elk met het juiste getal op de as.','Elk streepje is één stap. Onder nul staan negatieve getallen. Zoek ze links van nul op de as.'],
 ['terug','Terugtellen door nul','Tel terug met dezelfde sprong. Vul de ontbrekende getallen in.','Zoek het verschil tussen de eerste twee getallen. Trek telkens evenveel af, ook na nul.']],
 'Tabellen en diagrammen':[
 ['tabel','Van blokjes naar tabel','Tel per soort de blokjes. Vul de tabel en het totaal in.','Elk blokje telt voor één. Tel de drie aantallen samen voor het totaal.'],
 ['staaf','Zelf staven tekenen','Tel de blokjes. Vul de aantallen in en teken de drie staven.','Start onderaan bij nul. Kleur voor elk blokje één vakje boven de juiste soort.'],
 ['aflees','Staafdiagram aflezen','Lees de staven af. Vul de tabel in en bereken het totaal.','Lees de hoogte van elke staaf af op de schaal links.'],
 ['aanvul','Extra · Een staaf aanvullen','Gebruik de tabel om de ontbrekende staaf te tekenen. Hoeveel is het verschil tussen het grootste en het kleinste aantal?','Kijk naar de naam onder de lege kolom. Zoek het bijbehorende aantal in de tabel.']]
 };
 const types=new Set(Object.values(sets).flat().map(x=>x[0]));
 const ranges={symbolen:[100,1000,10000],open:[100,1000,10000],grenzen:[100,1000,10000],schat:[100,1000,10000],ruw:[100,1000],rond10:[100,1000,10000],rond100:[1000,10000],rond1000:[10000],deelgetal:[100,1000],heel:[100,1000]};
 const getal=n=>fmt(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
 const vak=(n,w=65)=>box(getal(n),w);
 const zin=t=>'<div class="t-zin">'+t+'</div>';
 const opties=(keuzes,goed)=>'<div class="t-opties">'+keuzes.map((x,j)=>'<span class="'+(goed(j)?'t-goed':'')+'">'+x+'</span>').join('')+'</div>';
 const breuk=(a,b)=>'<span class="t-breuk"><span>'+a+'</span><span>'+b+'</span></span>';
 function schema(d,teller,per){
  const stap=Math.min(48,244/d);
  const rooster='<g class="hulp-ruit" opacity="0.22">'+many(13,j=>path('M'+(6+20*j)+' 0v105','#c7d9e3'))+many(6,j=>path('M0 '+(3+20*j)+'h252','#c7d9e3'))+'</g>';
  return '<div class="t-verdeel">'+svg(252,105,rooster+'<g class="j-sol hulp-tabel">'+
   '<rect x="96" y="3" width="60" height="28" rx="12" stroke="'+blue+'"/>'+
   many(d,j=>path('M126 31L'+(126+(j-(d-1)/2)*stap)+' 61',blue))+'</g>'+sol(text(126,23,getal(d*per),blue)+
   many(d,j=>text(126+(j-(d-1)/2)*stap,79,getal(per),blue,d===8&&per>=100?14:15))+
   '<rect x="'+(126-d*stap/2)+'" y="62" width="'+(stap*teller)+'" height="24" rx="10" stroke="'+blue+'"/>'))+'</div>';
 }
 const table=rows=>'<table class="t-tabel">'+rows.map(r=>'<tr>'+r.map((v,j)=>j?'<td>'+v+'</td>':'<th>'+v+'</th>').join('')+'</tr>').join('')+'</table>';
 const functies=['aantal','rangorde','maatgetal','code'];
 const context=(n,i)=>[
  ['Er staan # fietsen bij het hek.','Lina plukt # appels.','Er zitten # knikkers in de zak.','We tellen # merels.'],
  ['Yara loopt als #e over de finish.','Ik sta op de #e plaats.','Nora is als #e aan de beurt.','Lees de #e zin.'],
  ['De plank is # meter lang.','De zak weegt # kg.','Onze wandeling is # km lang.','De fles bevat # cl water.'],
  ['Mijn rugnummer is #.','Ik neem buslijn #.','Mijn kluisje heeft nummer #.','Mijn huisnummer is #.']
 ].map(r=>r[i%4].replace('#','<b>'+n+'</b>'));
 const blok=(x,y,w,h,fill='white',stroke='#56748b')=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" fill="${fill}" stroke="${stroke}" stroke-width="1"/>`;
 function diagram(t,i){
  const [titel,...namen]=pick([['Fruit','Peer','Kiwi','Appel'],['Op de speelplaats','Bal','Touw','Hoepel'],['Huisdieren','Kat','Hond','Vis'],['Kleuren','Rood','Blauw','Geel']]);
  const data=shuffle(list(8).map(j=>j+1)).slice(0,3),totaal=data.reduce((a,b)=>a+b),leeg=i%3;
  const stapels=svg(264,90,many(3,j=>text(36,20+j*29,namen[j])+many(data[j],k=>blok(78+k*22,4+j*29,18,18,'#bee3d7'))));
  const tabel=table([['Soort',...namen],['Aantal',...data.map(n=>t==='aanvul'?n:vak(n,38))]]);
  const grafiek=svg(266,211,many(9,j=>text(14,178-j*20,j)+path('M28 '+(173-j*20)+'H256','#afbfcb'))+
   many(3,j=>{
    const x=47+76*j;
    const staaf=blok(x,173-data[j]*20,38,data[j]*20,t==='aflees'||t==='aanvul'&&j!==leeg?'#a7dcd0':'#87c9f5',ink);
    return path('M'+x+' 13V173M'+(x+38)+' 13V173','#bdcbd5')+text(x+19,197,namen[j])+
      (t==='aflees'||t==='aanvul'&&j!==leeg?staaf:sol(staaf));
   })+path('M28 10V173H256'));
  return zin('<b>'+titel+'</b>')+(['staaf','tabel'].includes(t)?stapels:'')+(t==='aflees'?grafiek:'')+tabel+(['aanvul','staaf'].includes(t)?grafiek:'')+
   (t==='aanvul'?row('Verschil',vak(Math.max(...data)-Math.min(...data))):t==='staaf'?'':row('Totaal',vak(totaal)));
 }
 function render(o,i){
  const t=o.type,M=o.max;
  if(['tabel','staaf','aflees','aanvul'].includes(t))return diagram(t,i);
  if(['functie','zelfde','bedenk'].includes(t)){
   const n=rand(2,9),j=(i+(o.offset||0))%4,voorbeelden=context(n,rand(0,3));
   if(t==='functie')return zin(voorbeelden[j])+box(functies[j],184);
   if(t==='bedenk')return row('<b>'+n+'</b>','als '+functies[j])+'<div class="t-schrijfzin"><span class="j-sol">'+voorbeelden[j]+'</span></div>';
   return shuffle(list(4)).map(k=>'<div class="t-betekenis">'+zin(voorbeelden[k])+box(functies[k],172)+'</div>').join('');
  }
  if(['symbolen','open','grenzen'].includes(t)){
   const n=rand(4,M-5),klein=rand(0,1),teken=klein?'≤':'≥';
   if(t==='grenzen'){
    const a=rand(0,1),b=rand(0,1),e=n+rand(3,4);
    return row(getal(n),a?'≤':'&lt;','getal',b?'≤':'&lt;',getal(e))+box(list(e-n-1+a+b).map(j=>getal(n+1-a+j)).join('  ·  '),268);
   }
   if(t==='symbolen'){
    const m=n+pick([-3,0,3]),goed=klein?m<=n:m>=n;
    return row(getal(m),teken,getal(n))+box(goed?'waar':'niet waar',165)+
     box(goed?'':getal(m)+' '+(klein?'≥':'≤')+' '+getal(n),190);
   }
   return row(vak(n+(klein?-1:1),82),teken,getal(n));
  }
  if(t.startsWith('rond')){
   const stap=+t.slice(4),laag=rand(0,M/stap-1)*stap,n=laag+rand(1,stap-1);
   return row(getal(n),'≈',vak(Math.round(n/stap)*stap,84));
  }
  if(t==='ruw'){
   const klein=M===100,per=klein?pick([5,10]):pick([10,15,20]),rijen=klein?rand(4,8):rand(6,13);
   const stap=240/(per+1),afstand=klein?21:16,radius=klein?6:4.7;
   const beeld=svg(264,rijen*afstand+8,many(rijen,r=>{
    const n=per+(r?rand(-1,1):0),y=14+r*afstand;
    return '<path d="M5 '+y+'H259" stroke="#718496"/>'+many(n,k=>{
     const x=132+(k-(n-1)/2)*stap;
     return '<circle cx="'+x+'" cy="'+y+'" r="'+radius+'" stroke="#254b61" stroke-width="1" fill="'+(r%2?'#76c9be':'#ffc676')+'"/><circle cx="'+(x-1.5)+'" cy="'+(y-1.5)+'" r="1.3" fill="white" stroke="none"/>';
    });
   }));
   return beeld+zin('Ik schat ongeveer '+vak(rijen*per,64)+' kralen.')+zin('<span class="j-sol">Bijvoorbeeld '+rijen+' × '+per+' = '+getal(rijen*per)+'</span>');
  }
  if(t==='schat'){
   const vragen={
    100:[['Mila vult twee bakjes met elk 6 aardbeien. Hoeveel aardbeien zijn dat ongeveer?',10],['In de leeshoek staan 4 tafels met elk 5 stoelen. Hoeveel kinderen kunnen er zitten?',20],['Er liggen 6 zakjes met elk 8 knikkers op de mat. Hoeveel knikkers zijn dat ongeveer?',50],['Vier klassen met elk 24 leerlingen gaan naar het bos. Hoeveel leerlingen gaan ongeveer mee?',100]],
    1000:[['Op het podium staan 6 rijen van 8 zangers. Hoeveel zangers zijn dat ongeveer?',50],['De juf koopt 7 doosjes met elk 48 krijtjes. Hoeveel krijtjes zijn dat ongeveer?',350],['Vijf groepjes krijgen elk 4 pionnen. Hoeveel pionnen zijn er nodig?',20],['In de zaal staan 10 rijen met elk 98 stoelen. Hoeveel stoelen zijn dat ongeveer?',1000]],
    10000:[['Zes kinderen maken elk 4 vlaggetjes. Hoeveel vlaggetjes zijn dat ongeveer?',25],['Voor de sportdag liggen er 5 rollen met elk 198 stickers. Hoeveel stickers zijn dat ongeveer?',1000],['De bakker legt op 8 platen telkens 12 broodjes. Hoeveel broodjes zijn dat ongeveer?',100],['De drukker maakt 10 stapels van elk 990 flyers. Hoeveel flyers zijn dat ongeveer?',10000]]
   };
   const extra={
    100:[['Een bakker legt op 3 borden elk 4 koekjes. Hoeveel koekjes zijn er ongeveer?',10],['In 3 nesten liggen telkens 7 eitjes. Hoeveel eitjes zijn er ongeveer?',20],['Er staan 7 rijen van 7 bloempotten. Hoeveel potten zijn er ongeveer?',50],['In 5 manden zitten elk 19 peren. Hoeveel peren zijn er ongeveer?',100]],
    1000:[['Een ploeg krijgt 7 zakjes met elk 7 linten. Hoeveel linten zijn dat ongeveer?',50],['Op 5 karren liggen elk 69 boeken. Hoeveel boeken zijn dat ongeveer?',350],['Drie kinderen plukken elk 7 appels. Hoeveel appels zijn dat ongeveer?',20],['Een winkel ontvangt 5 dozen met elk 196 kaarten. Hoeveel kaarten zijn dat ongeveer?',1000]],
    10000:[['Drie ploegen tellen elk 8 spelers. Hoeveel spelers zijn dat ongeveer?',25],['In 4 albums passen elk 249 zegels. Hoeveel zegels zijn dat ongeveer?',1000],['Er rijden 5 busjes met elk 19 reizigers. Hoeveel reizigers zijn dat ongeveer?',100],['De kweker heeft 5 velden met elk 1 980 tulpen. Hoeveel tulpen zijn dat ongeveer?',10000]]
   };
   const reeks=vragen[M].concat(extra[M]);
   const [vraag,n]=reeks[(i+(o.offset||0))%reeks.length];
   const keuzes=M===100?[10,20,50,100]:M===1000?[20,50,350,1000]:[25,100,1000,10000];
   return zin(vraag)+opties(keuzes.map(getal),j=>keuzes[j]===n);
  }

  if(t==='koppel'){
    const a=-rand(1,5),b=pick(list(10).map(j=>j-4).filter(v=>v!==a));
   const as=svg(264,110,path('M6 80H258')+many(11,j=>path('M'+(12+j*24)+' 75v10')+text(12+j*24,103,fmt(j-5)))+
    shape(72,7,0,4)+shape(192,7,0,4)+sol(path('M72 12L'+(132+a*24)+' 75M192 12L'+(132+b*24)+' 75',blue)));
   return '<div class="t-lift"><div>'+gauge(a,true)+'</div><div>'+gauge(b,false)+'</div>'+as+'</div>';
  }
  if(t==='terug'){
   const step=pick([1,2,5]),start=step*rand(2,3);
   return '<div class="t-reeks">'+many(6,j=>j<2?'<b>'+getal(start-j*step)+'</b>':vak(start-j*step,40))+'</div>';
  }
  const d=rand(3,8),a=rand(1,d-1),b=rand(1,d-1);
  if(t==='groep'){
   const per=rand(2,4);
   return row(breuk(a,d),'van',per*d,'=',vak(a*per))+svg(260,per*24+12,many(d,j=>{
    const x=130+(j-(d-1)/2)*31;
    return many(per,k=>shape(x,17+k*24,0,6))+sol(`<rect x="${x-13}" y="3" width="26" height="${per*24+4}" rx="12" stroke="${blue}" fill="${j<a?'#399ada':'none'}" fill-opacity="0.22"/>`);
   })+sol(`<rect x="${130-(d-1)*15.5-15}" y="1" width="${a*31-1}" height="${per*24+9}" rx="9" stroke="${blue}" stroke-width="2"/>`));
  }
  if(t==='deelgetal'||t==='heel'){
   const teller=rand(2,d-1),per=rand(2,Math.floor(M/d)),n=d*per;
   const terug=t==='heel',deel=teller*per;
   return (terug?row(breuk(teller,d),'van het geheel is',getal(deel)):row(breuk(teller,d),'van',getal(n)))+
    schema(d,teller,per)+box(terug?getal(deel)+' : '+teller+' × '+d+' = '+getal(n):teller+' × ('+getal(n)+' : '+d+') = '+teller+' × '+per+' = '+getal(deel),270);
  }
  if(t==='noemer'){
   const ds=shuffle([d,d,d+rand(1,3)]),c=a%(d-1)+1;
   let first=true;
   return opties(ds.map(v=>{const teller=v!==d?b:first?a:c;if(v===d)first=false;return breuk(teller,v)}),j=>ds[j]===d);
  }
  if(t==='stroken'){
   const strip=n=>svg(118,34,many(d,j=>blok(1+j*116/d,2,116/d,30,j<n?'#62b9ac':'#fff')));
   return '<div class="t-strips"><div>'+strip(a)+breuk(a,d)+'</div>'+box(a===b?'=':a<b?'&lt;':'&gt;',36)+'<div>'+strip(b)+breuk(b,d)+'</div></div>';
  }
  if(t==='simpel'){
   const [u,v]=pick([[1,2],[1,3],[2,3],[3,4],[2,5],[3,5],[5,6],[3,8]]),f=rand(2,5);
   return row(breuk(u*f,v*f),'=',breuk(box(u,45),box(v,45)))+row('Teller en noemer :',box(f));
  }
  if(t==='gelijkmaak'){
   const [u,v]=pick([[2,3],[3,4],[2,5],[3,5],[4,6],[4,5]]),noemer=u===4&&v===6?12:u*v;
   const x=rand(1,u-1),y=rand(1,v-1);
   return row(breuk(x,u),'=',breuk(box(x*noemer/u),box(noemer)), 'factor',box(noemer/u,42))+row(breuk(y,v),'=',breuk(box(y*noemer/v),box(noemer)), 'factor',box(noemer/v,42));
  }
  if(t==='verhouding'){
   const k=rand(2,10),[ding,soort]=pick([['potloden','blauw'],['ballonnen','rood'],['fietsen','groen'],['kralen','geel']]);
   return zin('Van elke '+d+' '+ding+' '+(a===1?'is er één':'zijn er '+a)+' '+soort+'. Er zijn '+d*k+' '+ding+'. Hoeveel zijn er '+soort+'?')+
    svg(288,125,'<g class="j-sol hulp-tabel">'+path('M180 44Q219 5 258 44m-10 -2l10 2 -3 -10',blue)+'</g>'+sol(text(219,18,'× '+k,blue))+
     path('M2 45H286V123H2Z M2 84H286 M148 45V123 M222 45V123')+
     '<g class="j-sol hulp-rij">'+text(75,70,soort[0].toUpperCase()+soort.slice(1),blue)+text(75,109,'Totaal',blue)+'</g>'+sol(text(185,70,a,blue)+text(255,70,a*k,blue)+text(185,109,d,blue)+text(255,109,d*k,blue)))+
    row('Welk deel?',breuk(box(a,42),box(d,42)),'=',breuk(box(a*k,48),box(d*k,48)))+row('Aantal',soort,vak(a*k));
  }
  throw Error('Onbekende oefenvorm '+t);
 }
 return {sets,types,ranges,render,getal};
}
