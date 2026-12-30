const KlokStart=(()=>{
 const fotos=new Image();
 fotos.crossOrigin='anonymous';fotos.src='https://zisa-klokprenten.pages.dev/kloklezen/klokbeelden.png';
 const thuis=new Image();thuis.crossOrigin='anonymous';thuis.src='https://zisa-klokprenten.pages.dev/kloklezen/toestellen.png';
 const digitaal=i=>Number([1,3,4,6,9,11,12,13].includes(i));
 const soorten={
  type:['Klokken herkennen','Omcirkel het juiste woord onder elke afbeelding.'],
  hand:['De wijzers','Kleur de korte en de lange wijzer zoals in het voorbeeld onder de klok.'],
  kennis:['Wat wijst de klok aan?','Kruis bij elke vraag één antwoord aan.'],
  draai:['Draairichting','Welke kant draait de wijzer uit? Omcirkel het volgende getal.'],
  cijfer:['Klokcijfers aanvullen','Schrijf het ontbrekende getal op de wijzerplaat.'],
  kort:['Hele uren aflezen','Vul de digitale klok en de zin in.'],
  teken:['Wijzers tekenen','Teken de korte en de lange wijzer.'],
  activiteit:['Bij de juiste activiteit','Lees de zin. Omcirkel de klok die erbij past.',2],
  vroeger:['Eén uur vroeger','Schrijf hoe laat het één uur vroeger was.'],
  later:['Eén uur later','Schrijf hoe laat het één uur later is.'],
  half:['Halfuur op twee manieren','Schrijf het halfuur op twee manieren.'],
  kwart:['Kwart voor of over','Omcirkel voor of over en vul het uur in.'],
  middag:['Middag of middernacht','Omcirkel het juiste tijdstip.'],
  dag:['Voor of na de middag','Let op het dagdeel. Schrijf de tijd in 24-uursnotatie.',2],
  deel:['Dagdeel invullen','Schrijf voor of na op de lijn.',2],
  raad:['Tijdraadsels','Lees de aanwijzingen. Schrijf hoe laat het is.',2],
  duur:['Tijdsduur per 5 minuten','Hoeveel minuten gaan er voorbij? Vul in.',2],
  schat:['Schatten en meten','Schat de duur. Meet daarna met een stopwatch en vul in.',2]
 };
 const groepen={'De klok leren kennen':['type','hand','draai','cijfer','kort','kennis'],'Lezen en tekenen':['teken','activiteit','half','kwart'],'Doorheen de dag':['vroeger','later','middag','dag','deel'],'Raadsels en tijdsduur':['raad','duur','schat']};
 const uur=h=>(h+12)%12||12, pad=n=>String(n).padStart(2,'0'), tijd=(h,m)=>pad(h)+':'+pad(m);
 Object.assign(soorten,{
  alles:['Alle klokcijfers','Schrijf de twaalf getallen op de juiste plaats.',2],
  pijl:['Getal bij de pijl','Schrijf het getal waar de pijl naar wijst.'],
  kenmerken:['Wat zie je?','Kruis alles aan wat bij de klok past.',2],
  figuur:['Figuur op de klok','Verbind de getallen in volgorde. Schrijf de naam van de figuur.',2],
  drietal:['Drie schrijfwijzen','Schrijf de tijd in woorden, digitaal en met uur en minuten.',2],
  dagzin:['Ook het dagdeel','Schrijf de tijd met het dagdeel. Vul de digitale klok in en schrijf de tijd met uur en minuten.',2],
  tweemaal:['Twee digitale tijden','Schrijf hoe laat het is en vul beide digitale klokken in.',2],
  omgekeerd:['Van digitaal naar woorden','Schrijf de tijd op twee manieren. Omcirkel het juiste dagdeel.',2],
  kwartzin:['Voor of over invullen','Vul voor of over in. Vul de digitale klok en de laatste zin aan.',2],
  volg:['Vroeger, nu en later','Vul de drie digitale tijden in. Gebruik de 12-uursklok.',2],
  vind:['Zoek de halfuren','Kleur alleen de klokken die een halfuur tonen.',2],
  past:['Welke tijden kloppen?','Kruis alle tijden aan die bij de klok passen.',2],
  anders:['Wat hoort er niet bij?','Kruis de tijd aan die niet bij de andere twee past.',2],
  wijzerraad:['Raadsels met wijzers','Lees het raadsel en vul de digitale klok in.',2],
  doen:['Wat doe jij dan?','Schrijf hoe laat het is en wat je dan doet.',2],
  ritme:['Welke activiteit past?','Vul de digitale klok in. Kruis aan wat het best past.',2],
  koppel:['Twee tijden verbinden','Verbind elke wijzerklok met de juiste tijd voor én na de middag.',1],
  keten:['Klok, zin en tijd','Verbind de klok met de zin en de digitale tijd. Vul het ontbrekende antwoord in.',1],
  kleurdag:['Kleur het dagdeel','Kleur de tijden voor de middag groen en de tijden na de middag blauw.',2],
  rangtijd:['Lezen en ordenen','Het is na de middag. Vul de digitale klokken in. Nummer van vroeg naar laat.',1],
  kiesdag:['Kies het juiste vak','Lees de activiteit. Schrijf de tijd met het dagdeel. Vul alleen de juiste digitale klok in.',2],
  kortlijn:['Korte wijzer verbinden','Verbind elke korte wijzer met de juiste digitale tijd.',1],
  driedubbel:['Dezelfde kleur','Geef de klok, de digitale tijd en de zin die bij elkaar horen dezelfde kleur.',1],
  actieklok:['Activiteiten verbinden','Verbind de activiteit met de juiste klok en de digitale tijd.',1],
  uurvraag:['Welk uur?','Vul de tijd in. Kruis aan welk uur net voorbij is of straks komt.',2]
 });
 Object.assign(groepen,{
  'De wijzerplaat invullen':['kenmerken','alles','pijl','figuur'],
  'De tijd op meer manieren':['drietal','dagzin','tweemaal','omgekeerd','kwartzin','volg'],
  'Vergelijken en verbinden':['vind','past','anders','koppel','keten'],
  'Tijd in het dagelijks leven':['wijzerraad','doen','ritme','kiesdag','uurvraag'],
  'Uren ordenen en koppelen':['kleurdag','rangtijd','kortlijn','driedubbel','actieklok']
 });
 Object.assign(soorten,TijdEnDuur.types);
 const uitgebreid=k=>['dagzin','tweemaal','omgekeerd','drietal','doen','koppel','keten','past','anders'].includes(k);
 const taken=['Schrijf je voornaam vijf keer.','Tel rustig tot twintig.','Teken tien sterren.','Maak tien sprongen.','Klap twintig keer in je handen.','Schrijf de cijfers van 1 tot 10.'];
 function maak(inst,n,vorige=[]){
  if(TijdEnDuur.types[inst.start])return TijdEnDuur.maak(inst,n,vorige);
  const k=inst.start, uit=[];
  if(k==='kennis')return Array.from({length:n},(_,i)=>{
   const oud=vorige[i], v=oud?.vraag??i%3;
   return {vraag:v,uur:2+Math.floor(Math.random()*8),minuut:0,b:oud?1-oud.b:Math.floor(Math.random()*2)};
  });
  let pool=[];
  for(let i=0;i<(k==='type'&&inst.stijl==='foto'&&thuis.naturalWidth?14:12);i++){
   let m=+inst.stap===5?(1+i%11)*5:+inst.stap;
   if(k==='half')m=30;
   if(k==='kwart')m=i%2?45:15;
   if(['type','hand','draai','cijfer','kort','middag','schat'].includes(k))m=0;
   if(k==='raad')m=[0,30,15,45][i%4];
   if(k==='duur')m=5*(i%9);
   const h=['dag','deel'].includes(k)?i%6+1:i+1;
   if(k==='hand')m=((h+4)%12)*5;
   if(['kwartzin','wijzerraad','uurvraag'].includes(k))m=i%2?45:15;
   if(uitgebreid(k))m=inst.stap==='mix'?[0,30,15,45][i%4]:inst.stap==='basis'?[0,30][i%2]:Number(inst.stap||0);
   pool.push({uur:h,minuut:m,i,b:k==='type'?digitaal(i):i%2,stijl:inst.stijl,duur:5*(1+Math.floor(Math.random()*(11-m/5)))});
  }
  const key=t=>['middag','kenmerken'].includes(k)?t.b:['schat','ritme','figuur','activiteit','kiesdag'].includes(k)?t.i%6:t.i;
  const gebruikt=new Set();
  for(let j=0;j<n;j++){
   const anders=pool.filter(t=>!vorige[j]||key(t)!==key(vorige[j]));
   const vrij=anders.filter(t=>!uit.length||key(t)!==key(uit.at(-1)));
   const keuzes=vrij.length?vrij:anders;
   const nieuw=keuzes.filter(t=>!gebruikt.has(key(t)));
   if(!nieuw.length)gebruikt.clear();
   const beschikbaar=nieuw.length?nieuw:keuzes;
   const afwisseling=beschikbaar.filter(t=>!uit.length||
     (['dag','deel'].includes(k)?(t.i>=6)!==(uit.at(-1).i>=6):
      ['drietal','dagzin','tweemaal','kwartzin','wijzerraad'].includes(k)?t.minuut!==uit.at(-1).minuut:
      ['kwart','raad'].includes(k)?t.minuut!==uit.at(-1).minuut:true));
   let opties=afwisseling.length?afwisseling:beschikbaar;
   if(k==='type'){
    const laatste=uit.slice(-2);
    const saldo=uit.reduce((a,t)=>a+(t.b?1:-1),0);
    if(Math.abs(saldo)>=2||j===1&&n===2||laatste.length===2&&laatste[0].b===laatste[1].b){
     const mix=opties.filter(t=>t.b!==uit.at(-1).b);
     if(mix.length)opties=mix;
    }
   }
   const t=opties[Math.floor(Math.random()*opties.length)];
   uit.push({...t,rand:inst.rand,kleuren:inst.kleuren,pos:Math.floor(Math.random()*3),na:inst.deel==='na'||inst.deel==='mix'&&((j+pool[0].duur/5)%2===1)});
   gebruikt.add(key(t));
  }
  return uit;
 }
 const blauw='#006bbe',inkt='#193b54',W=300,H=264;
 function teken(c,k,t,op,kader){
  const {uur:h,minuut:m,i,b,pos}=t;
  const kleuren=t.kleuren||KlokKleuren.standaard;
  c.fillStyle='white';c.fillRect(0,0,W,H);
  function vak(x,y,w,l,r=10,rand='#b6ccda',bg='white'){
   c.beginPath();c.roundRect(x,y,w,l,r);c.fillStyle=bg;c.fill();c.strokeStyle=rand;c.lineWidth=1.5;c.stroke();
  }
  if(kader)vak(4,5,292,254,13);
  function txt(s,x,y,size=19,kleur=inkt,max=274){
   c.fillStyle=kleur;c.textAlign='center';c.textBaseline='middle';c.font=(kleur===blauw?'bold ':'')+size+'px Arial';c.fillText(String(s),x,y,max);
  }
  function lijn(x,y,u,v,col=inkt,d=2){
   c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=d;c.strokeStyle=col;c.lineCap='round';c.stroke()
  }
  function invul(x,y,s,w=50){
   vak(x-w/2,y-19,w,38,6,'#68859a');if(op)txt(s,x,y,21,blauw,w-5)
  }
  function kies(a,b,idx,y){
   [a,b].forEach((s,j)=>{const x=83+134*j; if(op&&j===idx)vak(x-62,y-18,124,36,18,blauw,'#eaf6ff');txt(s,x,y,17,op&&j===idx?blauw:inkt,120)})
  }
  function klok(x=150,y=105,r=80,u=h,min=m,modus=''){
   if(modus==='teken'&&op&&t.rand?.stijl==='boog'){KlokHulp.analoog(c,x,y,r,u,min,t.rand);return}
   if(!modus&&t.rand){KlokHulp.analoog(c,x,y,r,u,min,t.rand);return}
   c.save();c.translate(x,y);c.scale(r/80,r/80);
   const punt=(a,l)=>[Math.sin(Math.PI*a/6)*l,-Math.cos(Math.PI*a/6)*l];
   const cirkel=(r,fill)=>{c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fillStyle=fill;c.fill()};
   cirkel(81,t.rand?.stijl==='breed'?'#a9d8e8':'#226e77');cirkel(t.rand?.stijl==='breed'?72:76,'white');
   // Een onvolledige klok mag geen antwoord verklappen via de lengte van een boog.
   if(t.rand?.stijl==='boog'&&modus!=='kort'){
    cirkel(81,kleuren.minuut);cirkel(78,'white');cirkel(76,kleuren.uur);cirkel(73,'white');
   }
   if(modus==='kort'){
    c.beginPath();c.arc(0,0,86,-Math.PI/2,Math.PI*u/6-Math.PI/2);c.strokeStyle=kleuren.uur;c.lineWidth=5;c.stroke();
   }
   for(let j=1;j<=12;j++){
    lijn(...punt(j,69),...punt(j,74),inkt,2);
    if(['hand','blind'].includes(modus))continue;
    const [a,d]=punt(j,57);
    if(modus==='cijfer'&&j===u){vak(a-16,d-14,32,28,5,'#527489');if(op)txt(j,a,d,18,blauw)}
    else if(r>50||j%3===0)txt(j,a,d,r>50?17:24);
   }
   const arm=(v,l,z,col)=>lijn(0,0,...punt(v,l),col,z);
   if(modus==='blind')cirkel(2,inkt);
   else if(modus==='hand'){
    for(const [a,l,kleur] of [[u+min/60,36,kleuren.uur],[min/5,60,kleuren.minuut]]){
     arm(a,l,12,inkt);arm(a,l,9,op?kleur:'white');
    }
    cirkel(5,inkt);
   }else if(modus!=='cijfer'&&(modus!=='teken'||op)){
    const col=modus==='teken'?blauw:modus==='kort'?kleuren.uur:inkt;
    if(!['lang','draai'].includes(modus))arm(u+min/60,37,7,col);
    if(!['kort','draai'].includes(modus))arm(min/5,67,4,col);
    if(modus==='draai')arm(u,67,4,inkt);
    cirkel(5,'#237a77');
   }else if(modus==='teken')cirkel(4,inkt);
   c.restore()
  }
  function wekker(s,y=102){Toestel.wekker(c,150,y,155,s,t.rand)}
  const na=!!t.na, deel=(na?'na':'voor')+' de middag', u24=h%12+(na?12:0);
  const zeg=(u,m)=>HulpKlok.zin({uur:u,minuut:m});
  const schrijf=(u,m)=>u+' uur'+(m?' '+pad(m):'');
  function tekstregel(y,antwoord,x=74,eind=280,begin='Het is'){
    if(begin)txt(begin, (x+12)/2,y-9,15,inkt,x-20);
    lijn(x,y,eind,y,'#68859a',1);
    if(op)txt(antwoord,(x+eind)/2,y-10,15,blauw,eind-x-3);
  }
  function digitaalVak(x,y,u,min,breed=94){
   vak(x-breed/2,y-15,breed,30,5,'#68859a');
   txt(':',x,y,17);if(op){txt(pad(u),x-breed/4,y,17,blauw);txt(pad(min),x+breed/4,y,17,blauw)}
  }
  function kruis(x,y,ja){
   vak(x-9,y-9,18,18,2,'#49647a');
   if(op&&ja){lijn(x-6,y-6,x+6,y+6,blauw);lijn(x-6,y+6,x+6,y-6,blauw)}
  }
  function kleurklok(x,y,r,u,min){
   KlokHulp.analoog(c,x,y,r*1.17,u,min,t.rand||kleuren);
  }
  function gekleurdeTijd(x,y,u,min){
   const col=t.rand?.uur||k==='kortlijn';txt(pad(u),x-17,y,20,col?kleuren.uur:inkt);txt(':',x,y,20);txt(pad(min),x+17,y,20,col?kleuren.minuut:inkt)
  }
  switch(k){
   case 'kenmerken':
    if(b)wekker(tijd(h,0),58);else klok(150,62,47,h,0);
    ['Toont de tijd','Heeft een korte wijzer','Heeft een lange wijzer','Toont uren en minuten met cijfers'].forEach((z,j)=>{
     kruis(28,133+j*32,!j||(j===3?b:!b));txt(z,163,133+j*32,15,inkt,236)
    });break;
   case 'alles':case 'pijl':case 'figuur':{
    const fig=k==='figuur',r=fig?73:111,cy=fig?90:132;
    klok(150,cy,r,h,0,'blind');
    const punt=(j,l)=>[150+Math.sin(j*Math.PI/6)*l,cy-Math.cos(j*Math.PI/6)*l];
    if(fig){
     const [naam,rij]=[['vierkant',[12,3,6,9,12]],['driehoek',[12,4,8,12]],['rechthoek',[11,1,5,7,11]],['driehoek',[9,12,3,9]],['vierkant',[1,4,7,10,1]],['rechthoek',[10,2,4,8,10]]][i%6];
     txt(rij.join('  –  '),150,188,16);
     if(op)rij.slice(1).forEach((v,j)=>lijn(...punt(rij[j],62),...punt(v,62),blauw));
     tekstregel(238,naam,85,270,'Figuur');break
    }
    for(let j=1;j<=12;j++)if(k==='alles'||h===j){
     const [x,y]=punt(j,76);
     vak(x-16,y-14,32,28,4,'#68859a');if(op)txt(j,x,y,17,blauw)
    }
    if(k==='pijl'){
     lijn(...punt(h,127),...punt(h,98),'#c33340',3);
     for(const a of [-.14,.14])lijn(...punt(h+a,109),...punt(h,98),'#c33340',3)
    }break}
   case 'kleurdag':
    for(let j=0;j<6;j++){
     const x=83+134*(j%2),y=55+76*Math.floor(j/2),avond=(i+j*5)%7<3;
     vak(x-60,y-31,120,62,7,'#68859a',op?(avond?'#a4d8ff':'#ace9bd'):'white');
     txt(tijd((i+j*5)%12+(avond?12:0),0),x,y,19)
    }break;
   case 'uurvraag':{
    kleurklok(150,66,47,h,m);digitaalVak(150,145,h,m);
    const straks=i%4<2;
    txt(straks?'Welk uur komt straks?':'Welk uur is net voorbij?',150,187,17);
    for(let j=0;j<3;j++){kruis(26+93*j,224,j===pos);txt(uur(h+Number(straks)+j-pos)+' uur',65+93*j,224,15)}
    break}
   case 'kiesdag':{
    const [z,u,min]=[['Ik ontbijt.',7,30],['Ik slaap ’s nachts.',2,15],['Ik eet mijn avondmaal.',18,30],['Ik fiets na school naar huis.',15,45],['Ik ga ’s avonds naar bed.',20,30],['Ik ga naar school.',8,15]][i%6];
    txt(z,150,22,16);ActiviteitFoto.draw(c,[0,8,4,6,10,9][i%6],37,40,90);kleurklok(210,86,40,uur(u),min);
    tekstregel(157,zeg(uur(u),min)+(u<12?' voor':' na')+' de middag',61,284);
    for(let j=0;j<2;j++){
     txt(j?'Na de middag':'Voor de middag',80+j*140,186,15);
     digitaalVak(80+j*140,221,j===Number(u>=12)?u:'  ',j===Number(u>=12)?min:'  ',105)
    }break}
   case 'rangtijd':{
    const rij=[[2,0,1],[1,2,0],[1,0,2]][pos];
    c.save();c.scale(.5,.5);
    rij.forEach((v,j)=>{
     const x=108+j*192,u=1+i%3+v*3;
     klok(x,127,83,u,0,'kort');digitaalVak(x,296,u+12,0,120);invul(x,427,v+1,60)
    });c.restore();break}
   case 'kortlijn':case 'driedubbel':case 'actieklok':{
    const paren=k==='kortlijn',kleur=k==='driedubbel';
    const keuzes=[['Ik ontbijt',7],['Ik lees',10],['Ik zwem',4],['Ik fiets',8],['Ik dans',2],['Ik eet',6]];
    const a=b?[2,0,1]:[1,2,0],d=b?[1,2,0]:[2,0,1],ys=[103,264,425];
    const us=ys.map((_,j)=>paren||kleur?uur(h+j*4):keuzes[(i+j)%6][1]);
    c.save();c.scale(.5,.5);
    ys.forEach((y,j)=>{
     const bg=v=>op?['#ffedab','#b0e8d8','#fbc1d5'][v]:'white';
     if(kleur){
      vak(30,y-73,150,146,8,'#7392aa',bg(j));kleurklok(105,y,54,us[j],0);
      vak(218,y-35,135,70,8,'#7392aa',bg(a[j]));gekleurdeTijd(285,y,us[a[j]],0);
      vak(383,y-35,187,70,8,'#7392aa',bg(d[j]));txt('Het is '+us[d[j]]+' uur.',477,y,20);return
     }
     if(paren)klok(104,y,62,us[j],0,'kort');
     else{
      ActiviteitFoto.draw(c,[0,1,2,6,7,4][(i+j)%6],50,y-73,88);
      txt(keuzes[(i+j)%6][0],94,y+32,20);txt('om '+us[j]+' uur.',94,y+55,20);
      kleurklok(300,y,50,us[a[j]],0)
     }
     gekleurdeTijd(505,y,us[paren?a[j]:d[j]],0);
     for(const x of paren?[192,426]:[168,227,373,430]){c.beginPath();c.arc(x,y,3,0,7);c.fillStyle=inkt;c.fill()}
     if(op&&paren)lijn(192,ys[a[j]],426,y,blauw);
     if(op&&!paren){lijn(168,ys[a[j]],227,y,blauw);lijn(373,ys[a.indexOf(d[j])],430,y,blauw)}
    });c.restore();break}
   case 'drietal':case 'dagzin':case 'doen':{
    const dag=k!=='drietal',u=dag?u24:h;
    if(dag)txt(na?'Na de middag':'Voor de middag',150,21,15);
    kleurklok(150,dag?80:70,dag?43:53,h,m);
    tekstregel(157,zeg(h,m)+(dag?' '+deel:''),61,284);
    digitaalVak(150,183,u,m);
    if(k==='doen')tekstregel(239,'eigen antwoord',45,279,'Ik');
    else tekstregel(239,schrijf(u,m));
    break}
   case 'tweemaal':
    kleurklok(150,74,52,h,m);tekstregel(164,zeg(h,m));
    ['Voor de middag','Na de middag'].forEach((s,j)=>{txt(s,80+j*140,190,15);digitaalVak(80+j*140,224,h%12+12*j,m,105)});break;
   case 'omgekeerd':
    wekker(tijd(u24,m),53);tekstregel(133,schrijf(u24,m));tekstregel(175,zeg(h,m),74,280,'of');
    kies('voor de middag','na de middag',Number(na),219);break;
   case 'kwartzin':{
    txt(na?'Na de middag':'Voor de middag',150,21,15);
    kleurklok(150,79,43,h,m);tekstregel(160,m===15?'over':'voor',117,212,'Het is kwart');
    txt(uur(h+(m===45)),238,151,16);digitaalVak(150,187,u24,m);
    tekstregel(237,pad(m),178,262,'Het is '+u24+' uur');break}
   case 'volg':
    kleurklok(150,60,43,h,0);
    ['1 uur vroeger','Nu','1 uur later'].forEach((s,j)=>{txt(s,84,133+j*47,17);digitaalVak(210,133+j*47,uur(h+j-1),0,106)});break;
   case 'vind':
    for(let j=0;j<4;j++){
     const x=83+134*(j%2),y=73+118*Math.floor(j/2),half=(i+j)%4<2;
     if(op&&half)vak(x-59,y-56,118,112,12,blauw,'#b4e6fa');
     klok(x,y,48,uur(h+j*5),half?30:0)
    }break;
   case 'past':case 'anders':{
    const fout=uur(h+2);
    kleurklok(150,65,46,k==='anders'&&pos===0?fout:h,m);
    if(k==='anders')kruis(47,64,pos===0);
    const labels=k==='anders'?[zeg(pos===1?fout:h,m),tijd(pos===2?fout:h,m)]:[zeg(h,m),tijd(h,m),schrijf(h,m)];
    labels.forEach((s,j)=>{
     const y=141+j*41; kruis(44,y,k==='anders'?pos===j+1:pos!==j);
     txt(k==='past'&&pos===j?[zeg(fout,m),tijd(fout,m),schrijf(fout,m)][j]:s,163,y,18);
    });break}
   case 'wijzerraad':
    txt('De lange wijzer staat op '+(m/5)+'.',150,50,16);
    txt('De korte wijzer staat tussen',150,83,16);
    txt(h+' en '+uur(h+1)+'.',150,108,16);txt('Het is '+deel+'.',150,149,16);
    digitaalVak(150,205,u24,m,130);break;
   case 'ritme':{
    const [u,min,goed,fout]=[[7,30,'Ik ontbijt.','Ik eet mijn avondmaal.'],[2,15,'Ik slaap.','Ik zit in de klas.'],[18,30,'Ik eet mijn avondmaal.','Ik ontbijt.'],[10,15,'Ik heb speeltijd.','Ik ga naar bed.'],[23,30,'Ik slaap.','Ik fiets naar school.'],[8,15,'Ik ga naar school.','Ik ga naar bed.']][i%6];
    txt(u>=12?'Na de middag':'Voor de middag',150,22,15);
    kleurklok(150,69,34,uur(u),min);digitaalVak(150,128,u,min);
    [goed,fout].forEach((z,j)=>{let y=177+51*(j^b);kruis(25,y,j===0);ActiviteitFoto.draw(c,[[0,4],[8,11],[4,0],[3,10],[8,6],[9,10]][i%6][j],44,y-22,44);txt(z,191,y,16,inkt,190)});break}
   case 'koppel':case 'keten':{
    const dubbel=k==='koppel';
    const a=[1,2,0],d=[2,0,1];
    if(b){a.reverse();d.reverse()}
    const yy=j=>51+j*80;
    const us=[h,uur(h+4),uur(h+8)];
    c.save();c.scale(0.5,0.5);
    for(let j=0;j<3;j++){
     const y=yy(j)*2,u=us[j];
     kleurklok(dubbel?300:80,y,53,u,m);
     if(dubbel){
      txt('Voor de middag',80,35,16);txt('Na de middag',520,35,16);
      gekleurdeTijd(80,y,us[a[j]]%12,m);gekleurdeTijd(520,y,us[d[j]]%12+12,m);
     }else{
      if(j===1)tekstregel(y+10,zeg(us[a[j]],m),236,368,'');
      else txt(zeg(us[a[j]],m),300,y,18,inkt,145);
      gekleurdeTijd(520,y,us[d[j]],m);
     }
     for(const x of [154,216,384,446]){c.beginPath();c.arc(x,y,3,0,2*Math.PI);c.fillStyle=inkt;c.fill()}
     if(op){lijn(154,y,216,2*yy(dubbel?a[j]:a.indexOf(j)),blauw);lijn(446,y,384,2*yy(dubbel?d[j]:a.indexOf(d[j])),blauw)}
    }c.restore();break}


   case 'kennis':{
    const v=t.vraag??0;
    klok(150,68,51,h,0);
    txt(v===2?'Hoeveel uren staan':'Wat wijst de '+(v?'lange':'korte'),150,142,19);
    txt(v===2?'op de wijzerplaat?':'wijzer aan?',150,165,19);
    const opties=v===2?['12','24']:v===1?['minuten','uren']:['uren','minuten'];
    for(let j=0;j<2;j++){
     const x=24+j*132;
     vak(x,202,26,26,3,'#486579');
     if(op&&j===b){lijn(x+5,207,x+21,223,blauw,3);lijn(x+5,223,x+21,207,blauw,3)}
     txt(opties[j^b],x+75,216,18);
    }
    break}
   case 'type':
    if(i>=12&&thuis.naturalWidth){
     const w=thuis.naturalWidth/2;
     c.drawImage(thuis,(i-12)*w,0,w,thuis.naturalHeight,57,12,186,186);
    }else if(t.stijl==='foto'&&fotos.naturalWidth){
     const w=fotos.naturalWidth/4,l=fotos.naturalHeight/3;
     c.drawImage(fotos,i%4*w,Math.floor(i/4)*l,w,l,57,12,186,186);
    }else b?wekker(tijd(h,0)):klok();
    kies('wijzerklok','digitale klok',b,222);break;
   case 'hand':
    klok(150,111,93,h,m,'hand');
    [kleuren.uur,kleuren.minuut].forEach((col,j)=>{
     vak(16+j*139,220,19,19,4,inkt,col);
     txt(j?'lange wijzer':'korte wijzer',90+j*139,230,16,inkt,101)
    });break;
   case 'draai':klok(150,105,80,h,0,'draai');kies(uur(h+(b?-1:1)),uur(h+(b?1:-1)),b,222);break;
   case 'cijfer':klok(150,131,105,h,0,k);break;
   case 'kort':klok(150,84,66,h,0,t.stijl==='boog'?'kort':'');
    vak(89,160,122,42,7,'#68859a','#f1f6fa');
    vak(94,164,50,34,4,t.stijl==='boog'?kleuren.uur:'#68859a');
    vak(156,164,50,34,4,'#68859a');
    txt(':',150,181,22);
    if(op){
     txt(pad(h),119,181,22,t.stijl==='boog'?kleuren.uur:blauw);
     txt('00',181,181,22,blauw);
    }
    txt('Het is',66,229);lijn(98,241,254,241,'#68859a',1.5);txt('.',259,229);
    if(op)txt(h+' uur',175,229,20,blauw);
    break;
   case 'teken':txt(tijd(h,m),150,36,25);klok(150,153,90,h,m,k);break;
   case 'vroeger':case 'later':klok();invul(150,222,tijd(uur(h+(k==='later'?1:-1)),m),122);break;
   case 'half':klok(150,79,63);tekstregel(191,'half '+uur(h+1),87,270);tekstregel(239,h+' uur 30',87,270);break;
   case 'kwart':klok(150,94,75);txt('kwart',56,209);['over','voor'].forEach((s,j)=>{let y=192+39*j;if(op&&j===b)vak(105,y-16,70,32,15,blauw);txt(s,140,y)});invul(224,209,uur(h+b));break;
   case 'middag':wekker(b?'00:00':'12:00');kies('middag','middernacht',b,205);break;
   case 'deel':wekker(tijd(h+12*(i>=6),m));lijn(41,204,140,204);if(op)txt(i>=6?'na':'voor',90,191,21,blauw);txt('de middag',199,192);break;
   case 'dag':{
    const na=i>=6;
    txt(na?'Na de middag':'Voor de middag',150,31);
    klok(150,123,67);invul(150,222,tijd(h+12*na,m),128);break}
   case 'activiteit':{
    const [zin,u]=[['Ik ontbijt om',8],['Ik lees om',4],['Ik zwem om',5],['Ik speel om',3],['Ik eet om',6],['Ik turn om',10]][i%6];
    ActiviteitFoto.draw(c,i%6,102,12,96);txt(zin+' '+tijd(u,m)+'.',150,128,18);
    for(let j=0;j<3;j++){if(op&&j===pos)vak(10+94*j,145,92,100,16,blauw,'#e2f5ff');klok(56+j*94,195,40,uur(u+j-pos),m)}
    break}
   case 'raad':txt('Het is '+['een uur','een halfuur','een kwartier','een kwartier'][i%4],150,65,21);
    txt((m===45?'voor ':'na ')+uur(h+(m===45?1:m===0?-1:0))+' uur.',150,101,21);invul(150,187,tijd(h,m),135);break;
   case 'duur':txt('Van '+tijd(h,m)+' tot '+tijd(h,m+t.duur),150,56,21);
    klok(82,134,54,h,m);klok(218,134,54,h,m+t.duur);invul(100,222,t.duur);txt('minuten',180,222);break;
   case 'schat':ActiviteitFoto.draw(c,[12,26,15,13,14,12][i%6],108,10,85);txt(taken[i%6],150,110,18);
    ['Ik schat','Ik meet'].forEach((s,j)=>{let y=148+j*51;txt(s,59,y,18);invul(140,y,'',66);txt('seconden',225,y,17)});if(op)txt('Eigen schatting en meting',150,241,17,blauw);break;
  }
 }
 function beeld(k,t,op,kader=true){
  if(TijdEnDuur.types[k])return TijdEnDuur.beeld(k,t,op,kader);
  const el=document.createElement('canvas');el.width=W*3;el.height=H*3;
  const c=el.getContext('2d');c.scale(3,3);teken(c,k,t,op,kader);return el
 }
 const kol=k=>soorten[k][2]||(TijdEnDuur.types[k]?2:3);
 const hoogte=(k,w)=>TijdEnDuur.types[k]?w/2:w/kol(k)*H/W;
 function pdf(doc,inst,tijden,op,y,m,nieuw,anker){
  const k=inst.start,n=kol(k),w=(doc.internal.pageSize.getWidth()-2*m)/n,l=hoogte(k,w*n);
  tijden.forEach((t,i)=>{
   if(i%n===0&&y+l>doc.internal.pageSize.getHeight()-m-5)y=nieuw();
   const x=m+i%n*w;
   doc.addImage(beeld(k,t,op),'PNG',x,y,w,l,undefined,'FAST');anker(i,x,y,w,l);
   if(i%n===n-1||i===tijden.length-1)y+=l;
  });return y
 }
 function init(){
  const tab=document.createElement('button');tab.className='sidebar-tab tab-start';tab.type='button';tab.onclick=()=>window.toonTab('start',tab);
  document.querySelector('.tab-klok').after(tab);
  const el=document.createElement('div');el.className='sidebar-content';el.id='tab-start';
  document.querySelector('#tab-klok').after(el);
  el.innerHTML=`<div class="config-kaart"><label class="kaart-titel" for="ks-groep">Wat wil je oefenen?</label>
   <select id="ks-groep">${Object.keys(groepen).map(s=>'<option>'+s+'</option>').join('')}</select>
   <div id="ks-keuze"></div><input type="hidden" id="ks-type" value="type">
   <label>Afbeeldingen<select id="ks-foto"><option value="foto">Levensechte klokken</option><option value="lijn">Eenvoudige tekeningen</option></select></label>
   <label>Welke wijzers zien de kinderen?<select id="ks-wijzer"><option value="beide">Beide wijzers</option><option value="boog">Eerste stap · korte wijzer met urenboog</option></select></label>
   <label id="ks-staprij">Nauwkeurigheid<select id="ks-stap"><option value="0">Hele uren</option><option value="30">Halve uren</option><option value="15">Kwart over</option><option value="45">Kwart voor</option><option value="5">Per 5 minuten</option></select></label></div>
   <div class="config-kaart" id="ks-niveau">
    <label>Welke tijden?<select id="ks-tijden"><option value="basis">Hele en halve uren</option><option value="0">Hele uren</option><option value="30">Halve uren</option><option value="15">Kwart over</option><option value="45">Kwart voor</option><option value="mix">Hele uren, halve uren en kwartieren</option></select></label>
    <label>Dagdeel<select id="ks-deel"><option value="mix">Voor en na de middag</option><option value="voor">Voor de middag</option><option value="na">Na de middag</option></select></label>
   </div>
   <div class="config-kaart ks-voorbeeld"><label><input id="ks-op" type="checkbox" checked> Toon oplossing in het voorbeeld</label><div id="ks-beeld"></div><small id="ks-info"></small></div>
   <div class="config-kaart"><label for="ks-n">Aantal oefeningen</label> <input type="number" id="ks-n" min="1" max="36" value="6">
   <label for="ks-zin">Opdrachtzin</label><textarea rows="3" id="ks-zin"></textarea></div>
   <button class="btn-toevoegen">＋ Voeg toe aan bundel</button>`;
  const q=id=>el.querySelector('#ks-'+id), soort=q('type'), stap=q('stap');
  const instellingen=()=>({type:'kloklezen',klokType:'analoog',start:soort.value,rand:KlokStijl.lees(),kleuren:KlokStijl.lees().uur?KlokStijl.lees():KlokKleuren.lees('start'),deel:q('deel').value,stap:uitgebreid(soort.value)?q('tijden').value:stap.value,stijl:soort.value==='type'?q('foto').value:q('wijzer').value});
  const toonKleuren=KlokKleuren.plaats('start',q('wijzer').parentElement,()=>!KlokStijl.lees().uur&&(['hand','kortlijn','rangtijd'].includes(soort.value)||soort.value==='kort'&&q('wijzer').value==='boog'),()=>toon());
  function toon(reset=false){
   toonKleuren();
   const k=soort.value,range=['teken','activiteit','vroeger','later','dag','deel'].includes(k);
   q('staprij').hidden=!range;
   const dagdeel=['dagzin','kwartzin','wijzerraad','omgekeerd','doen'].includes(k);
   q('niveau').hidden=!uitgebreid(k)&&!dagdeel;
   q('tijden').parentElement.hidden=!uitgebreid(k);
   q('deel').parentElement.hidden=!dagdeel;
   q('n').hidden=q('n').previousElementSibling.hidden=['kennis','alles'].includes(k);
   q('foto').parentElement.hidden=k!=='type';
   q('wijzer').parentElement.hidden=k!=='kort';
   el.querySelector('.btn-toevoegen').disabled=k==='type'&&instellingen().stijl==='foto'&&(!fotos.naturalWidth||!thuis.complete);
   q('keuze').replaceChildren(...groepen[q('groep').value].map(v=>{
    const b=document.createElement('button');b.type='button';b.textContent=soorten[v][0];b.setAttribute('aria-pressed',String(v===k));
    b.onclick=()=>{soort.value=v;toon(true)};return b
   }));
   if(reset)q('zin').value=soorten[k][1];
   const m=+stap.value;
   const voorbeeld={rand:KlokStijl.lees(),kleuren:instellingen().kleuren,stijl:instellingen().stijl,i:3,b:1,pos:1,uur:k==='duur'?9:4,minuut:k==='duur'?10:k==='half'?30:['raad','kwart','kwartzin','wijzerraad'].includes(k)?45:range?m===5?20:m:0,duur:25,na:q('deel').value!=='voor'};
   if(uitgebreid(k))voorbeeld.minuut=({basis:30,mix:15})[q('tijden').value]??Number(q('tijden').value);
   if(k==='uurvraag')voorbeeld.minuut=45;
   q('beeld').replaceChildren(beeld(k,voorbeeld,q('op').checked));
   q('beeld').classList.toggle('ks-breed',kol(k)===1);
   q('info').textContent=soorten[k][1];
  }
  q('groep').onchange=()=>{soort.value=groepen[q('groep').value][0];toon(true)};
  thuis.onload=thuis.onerror=fotos.onload=q('tijden').onchange=q('deel').onchange=q('foto').onchange=q('wijzer').onchange=stap.onchange=q('op').onchange=()=>toon();
  fotos.onerror=()=>{q('foto').options[0].disabled=true;q('foto').value='lijn';toon()};
  ActiviteitFoto.ready.then(()=>toon());
  el.querySelector('.btn-toevoegen').onclick=async()=>{
    if(['activiteit','kiesdag','ritme','actieklok','schat'].includes(soort.value)&&!await ActiviteitFoto.ready){q('info').textContent='De afbeeldingen konden niet laden. Herlaad de pagina.';return}
    if(!q('n').hidden&&(!q('n').reportValidity()||!q('n').value))return;
    const inst=instellingen();inst.tijden=maak(inst,({kennis:3,alles:1})[inst.start]||+q('n').value);
    Bundel.voegToe(inst,q('zin').value.trim()||soorten[inst.start][1])
  };
  q('n').required=true;toon(true);return ()=>toon();
 }
 return {init,maak,hoogte,pdf,beeld,kol,naam:k=>soorten[k][0]};
})();
