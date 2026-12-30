'use strict';
const Bovenbouw=(()=>{
 const groepen={
  'Tijdstippen en tijdsduur':['verschuif','wisseldag','mixduur','nachtduur'],
  'Rekenen met seconden':['seclees','minsec','secpaar','secstap','secaan','secom','wedstrijd'],
  'Reizen en plannen':['reis','overstap','schoolrit','tramrit','bib','filmplan','podium','eigenplan'],
  'Tienden en honderdsten · leerplan':['fijnlees','fijnom','fijnmeet']
 };
 const types={
  verschuif:['Vroeger en later','Vul de begintijd in. Bereken hoe laat het vroeger was of later zal zijn.'],
  wisseldag:['Ander dagdeel','Schrijf de tijd in woorden. Vul de digitale tijd voor het andere dagdeel in.'],
  mixduur:['Twee soorten klokken','Noteer de begin- en eindtijd digitaal. Bereken de tijdsduur.'],
  nachtduur:['Over middernacht','Bereken de tijd tot en na middernacht. Hoe lang duurde het in totaal?'],
  seclees:['Tijd voluit en kort','Schrijf de tijd voluit en daarna afgekort.'],
  minsec:['Chronometer noteren','Noteer de gemeten tijd voluit, afgekort en met de tekens voor minuten en seconden.'],
  secpaar:['Tussen twee standen','Hoeveel seconden zijn er voorbij? Noteer je berekening.'],
  secstap:['Via de volle minuut','Vul de pijlen in. Reken om en noteer de totale tijd in minuten en seconden.'],
  secaan:['Aanvullen tot','Vul de ontbrekende tijd in zodat de som klopt.'],
  secom:['Samengestelde tijden','Reken om. Vul alle ontbrekende getallen in.'],
  wedstrijd:['Wedstrijduitslag','Vergelijk de tijden. Noteer je berekening en schrijf een antwoordzin.',1],
  reis:['Reisduur','Zoek de juiste tijden op. Bereken de reistijd via het volle uur.',1],
  overstap:['Overstappen','Kies de eerste haalbare aansluiting. Bereken de wachttijd en de totale reistijd.',1],
  schoolrit:['Uitzonderingen','Bekijk op welke dagen de bus rijdt. Reken ook de wandeltijd mee.',1],
  tramrit:['Op tijd aankomen','Kies de laatste tram waarmee je op tijd bent. Noteer de rit en de tijden.',1],
  bib:['Openingsuren','Lees de openingsuren. Houd rekening met de middagpauze.',1],
  filmplan:['Filmprogramma','Bereken de eindtijd. Kun je beide films zien? Leg uit met een berekening.',1],
  podium:['Twee podia','Lees het programma. Reken de wandeltijd mee en leg uit of je beide optredens kunt zien.',1],
  eigenplan:['Zelf plannen','Maak een haalbaar programma met twee activiteiten. Noteer de tijden en je berekening.',1],
  fijnlees:['Chronometer aflezen','Noteer de minuten, seconden en het deel van een seconde.'],
  fijnom:['Delen van een seconde','Vul aan. Reken om tussen seconden, tienden en honderdsten.'],
  fijnmeet:['Zelf meten','Schat eerst je tijd. Voer de opdracht uit. Laat een maatje de chronometer starten bij het begin en stoppen zodra je klaar bent.',1]
 };
 const analoog=['verschuif','wisseldag','mixduur'];
 const opties={
  plusmin:['verschuif','Tijdstip',{mix:'Vroeger en later',min:'Vroeger',plus:'Later'}],
  invul:['verschuif','Wat vullen de kinderen in?',{dig:'Beide digitale tijden',zin:'Ook het antwoord in woorden'}],
  grens:['secpaar','Minuutgrens',{mix:'Met en zonder overschrijding',zelfde:'Binnen dezelfde minuut',over:'Over de minuutgrens'}],
  steun:['mixduur','Hulp bij de berekening',{vrij:'Vrije berekening',lijn:'Tijdlijn met het volle uur'}],
  precisie:['fijnlees fijnmeet','Nauwkeurigheid',{tiende:'Tienden van een seconde',honderdste:'Honderdsten van een seconde'}]
 };
 const pad=n=>String(n).padStart(2,'0'),dig=n=>pad(Math.floor(n/60))+':'+pad(n%60);
 const tijd=n=>[n>=60?Math.floor(n/60)+' u.':'',n%60+' min.'].filter(Boolean).join(' ');
 const dag=n=>n<720?'voormiddag':'namiddag';
 function maak(inst,n,oud,demo){
  const k=inst.start,rot=demo?0:oud.length?oud[0].v+1:Math.floor(Math.random()*6);
  const items=[],seen=new Set();
  for(let j=0;j<n;j++){
   const v=(j+rot)%6;
   let i=demo?17:Math.floor(Math.random()*120);
   while(seen.has(i)||i===oud[j]?.i)i=(i+1)%120;
   seen.add(i);
   const vroeger=inst.plusmin==='min'||inst.plusmin==='mix'&&v%2===0;
   const brug=inst.grens==='over'||inst.grens==='mix'&&v%2===0;
   let a=(4+i%16)*60+1+(i*17)%58,b=a+15+(i*7)%89;
   if(k==='verschuif')b=a+(vroeger?-1:1)*[15,30,1+i%55,65+i%40,30,10+i%39][v];
   if(k==='mixduur'){a=(6+i%11)*60+16+i%44;b=(Math.floor(a/60)+1+v%3)*60+1+i%45}
   if(k==='nachtduur'){a=1260+i;b=60+2*i}
   if(k==='secpaar'||k==='secstap'){
    const stap=k==='secstap';
    a=(1+i%12)*60+12+i%37;
    b=stap?a-a%60+120+60*(v%3)+1+(i*11)%56:brug?a-a%60+61+i%(a%60-1):a+1+i%(59-a%60);
   }
   items.push({schrijf:inst.schrijf,a,b,i,v,uur:Math.floor(a/60),minuut:a%60,hulp:inst.hulp,invul:inst.invul,steun:inst.steun,precisie:inst.precisie});
  }
  return items;
 }
 function teken(k,t,op,tools){
  const {c,box,text,line,write,field,band,clock,digital,zeg,blue,teal,ink}=tools;
  const {a,b,i,v}=t,delta=b-a,m=a%60,r=b%60;
  const chrono=(n,x,y,extra='')=>Toestel.stopwatch(c,x,y,extra?99:82,dig(n)+extra);
  function tabel(rijen,y=17,l=31){
   const breedte=560/rijen[0].length;
   rijen.forEach((rij,j)=>rij.forEach((s,h)=>{
    box(20+breedte*h,y+j*l,breedte,l,j?h?'white':'#eff6fc':'#e2f5ef','#9bb9cb',0);
    text(s,20+breedte*(h+.5),y+l*(j+.5),15,j?ink:teal,breedte-7,!j)
   }))
  }
  const vraag=(s,y)=>text(s,300,y,16,ink,553,true);
  function regel(label,antw,y,x=148){
   text(label,(x+16)/2,y,15,teal,x-27,true);write(antw,y,x,575-x)
  }
  function pijl(x,y,width,s,col){
   c.beginPath();c.moveTo(x,y-15);c.lineTo(x+width-14,y-15);c.lineTo(x+width,y);c.lineTo(x+width-14,y+15);c.lineTo(x,y+15);c.closePath();c.lineWidth=1.3;c.strokeStyle=col;c.stroke();
   write(s,y-1,x+6,width-23,15)
  }
  switch(k){
   case 'verschuif':
    band(dag(a));clock(a,81,104,53);digital(a,215,104,true);
    text(tijd(Math.abs(delta))+(delta<0?' vroeger':' later'),150,182,17,ink,260,true);
    digital(b,150,221,true);
    if(t.invul==='zin')write('Het is '+zeg(b)+(b<720?' voor':' na')+' de middag.',267);
    break;
   case 'wisseldag':
    band(dag(a));clock(a,150,101,54);write('Het is '+zeg(a)+(a<720?' voor':' na')+' de middag.',182);
    text('Dezelfde wijzers in de '+dag((a+720)%1440),150,222,15);digital((a+720)%1440,150,262,true);break;
   case 'mixduur':{
    const j=v%2,p=[a,b];[80,220].forEach((x,h)=>{
     text(h?'Einde':'Begin',x,25,15,teal,125,true);
     if(h===j){clock(p[h],x,84,42);text(dag(p[h]),x,146,14)}
     else digital(p[h],x,85);
     digital(p[h],x,182,true)
    });
    if(t.steun==='lijn'){
     line(27,245,273,245);for(const x of [27,150,273])line(x,240,x,250);
     text(dig(a-m+60),150,234,13);if(op){text((60-m)+' min.',83,230,14,blue);text(tijd(b-a+m-60),217,230,14,blue,88)}
    }else write(dig(b)+' − '+dig(a)+' = '+delta+' min.',229);
    text('Duur',62,270);write(tijd(delta),270,95,170);break}
   case 'nachtduur':
    band('Een nachtrit');text('Vertrek',80,67);text('Aankomst',220,67);digital(a,80,100);digital(b,220,100);
    text('de volgende dag',220,135,14);text('Tot middernacht',83,176);write(tijd(1440-a),176,149,127);
    text('Na middernacht',83,218);write(tijd(b),218,149,127);text('Totale duur',83,262);write(tijd(1440-a+b),262,149,127);break;
   case 'seclees':{
    const s=i*13%60;band('Digitale klok');box(57,62,186,55,'#f1f8fc');text(dig(a)+':'+pad(s),150,90,25);
    text('Voluit',150,150);write(Math.floor(a/60)+' uur, '+m+(m===1?' minuut':' minuten')+' en '+s+(s===1?' seconde':' seconden'),186);
    text('Kort',150,225);write(Math.floor(a/60)+' u. '+m+' min. '+s+' sec.',262);break}
   case 'secpaar':case 'secstap':{
    const begin=60-m,extra=Math.floor(b/60)-Math.floor(a/60)-1;
    chrono(a,79,58);chrono(b,221,58);text('→',150,56,20);
    if(k==='secpaar'){
     text('Berekening',150,126);write((extra<0?r+' − '+m:begin+' + '+r)+' = '+delta,175);field(delta,95,244,56);text('seconden',186,244,17)
    }else{
     pijl(21,116,126,begin+' sec.',teal);pijl(151,116,126,r+' sec.',teal);
     pijl(21,158,256,(begin+r)+' sec. = '+Math.floor((begin+r)/60)+' min. '+(begin+r)%60+' sec.','#b17a1b');
     pijl(21,203,256,extra+' min. extra',ink);text('Totaal',58,262);write(Math.floor(delta/60)+' min. '+delta%60+' sec.',260,94,177)
    }break}
   case 'secaan':case 'secom':case 'fijnom':{
    const x=i%8+2,y=1+i%55,z=3+i*7%54,f=2+i%5;
    const rows=k==='secaan'?[[60+x+' min. +',60-x,'min. = 2 u.'],[y+' sec. +',60-y,'sec. = 1 min.'],['2 min. '+z+' sec. +',60-z,'sec. = 3 min.'],['1 u. '+(20+f)+' min. +',40-f,'min. = 2 u.'],['3 u. 59 min. '+(5+x)+' sec. +',55-x,'sec. = 4 u.']]:
    k==='secom'?[[x+' min. '+y+' sec.',60*x+y,'sec.'],[f+' u. '+z+' min.',60*f+z,'min.'],[(x+6)*60+' sec.',x+6,'min.'],[f*3600+' sec.',f,'u.'],[x+' min. + '+z+' sec.',60*x+z,'sec.']]:
    [['1 seconde',10,'tienden'],['1 seconde',100,'honderdsten'],[x+' tienden',10*x,'honderdsten'],[f*100+' honderdsten',f,'seconden'],[(x+3)+' seconden',10*(x+3),'tienden']];
    rows.forEach(([z,q,e],j)=>{const yy=42+54*j;text(z+(k==='secaan'?'':' ='),81,yy,15,ink,129);field(q,173,yy,50);text(e,244,yy,14,ink,84)});break}
   case 'wedstrijd':{
    const s=148+i,diff=9+i%49,names=['Bo','Lou','Yara','Sam'];
    tabel([['Plaats','Loper','Min. en sec.'],...[s,s+4,s+diff,s+diff+6].map((n,j)=>[j+1,names[(j+v)%4],dig(n)])]);
    vraag('Hoeveel sneller was de winnaar dan de loper op de derde plaats?',193);
    regel('Berekening',dig(s+diff)+' − '+dig(s)+' = '+diff+' sec.',229);
    regel('Antwoord',names[v%4]+' was '+diff+' seconden sneller dan '+names[(v+2)%4]+'.',269);break}

   case 'reis':case 'overstap':{
    const start=540+30+(i%23),arr=start+13,wait=8+i%12,finish=arr+wait+21,buffer=1+i%5;
    if(k==='reis'){
     const end=start+38+i%12;
     tabel([['Halte','Trein A','Trein B','Trein C'],...['Heide','Bos','Dorp'].map((z,j)=>[z,...[0,1,2].map(h=>dig([start,arr,end][j]+60*h))])]);
     const h=v%3;
     vraag('Hoe lang duurt de rit van Heide naar Dorp met trein '+['A','B','C'][h]+'?',164);
     digital(start+60*h,88,209,true);digital(end+60*h,510,209,true);
     pijl(154,209,143,60-start%60+' min.',teal);pijl(303,209,143,end%60+' min.',teal);
     regel('Antwoord','De rit duurt '+(end-start)+' minuten.',263)
    }else{
     tabel([['Rit','Vertrek','Aankomst'],['Bus naar Dorp',dig(start),dig(arr)],...[-6,0,20].map((x,j)=>['Trein '+(j+1),dig(arr+wait+x),dig(finish+x)])],14,27);
     vraag('In Dorp heb je '+(wait-buffer)+' minuten nodig om van de bus naar het perron te gaan.',172);
     regel('Trein','Trein 2 om '+dig(arr+wait)+' uur.',205);
     regel('Wachten na de wandeling',wait+' − '+(wait-buffer)+' = '+buffer+' min.',237,217);
     regel('Hele reis',dig(finish)+' − '+dig(start)+' = '+(finish-start)+' min.',270)
    }break}
   case 'schoolrit':case 'tramrit':{
    const school=k==='schoolrit',base=(school?930:420)+i%30,walk=5+i%9;
    const ritten=[0,1,2].map(j=>base+20*j);
    const halte=ritten.map((n,j)=>n+14+j);
    tabel([[school?'Schoolbus':'Tram','Rit 1','Rit 2','Rit 3'],[school?'School':'Plein',...ritten.map(dig)],['Markt',...halte.map(dig)],school?['Rijdt op','woensdag','ma, di, do, vr','alle schooldagen']:['Station',...halte.map(n=>dig(n+9))]]);
    if(school){
     const wo=v%2===0,j=wo?0:1;
     vraag('Je staat '+(wo?'woensdag':'dinsdag')+' om '+dig(base-3)+' aan de school. Neem de eerste bus.',166);
     text('Vanaf de Markt wandel je nog '+walk+' minuten naar huis. Wanneer ben je thuis?',300,193,15);
     regel('Rit en aankomst','Rit '+(j+1)+' om '+dig(halte[j])+' aan de Markt.',228);
     regel('Thuis',dig(halte[j])+' + '+walk+' min. = '+dig(halte[j]+walk),267)
    }else{
     const j=v%3;
     vraag('Je vertrekt aan het Plein. Je moet om '+dig(halte[j]+13)+' in het station zijn.',172);
     regel('Rit en vertrek','Rit '+(j+1)+' om '+dig(ritten[j])+'.',214);
     regel('Aankomst',dig(halte[j]+9),259)
    }break}
   case 'bib':{
    const j=v%3,sluit=1020+i%5*15;
    tabel([['Bibliotheek','Voormiddag','Namiddag'],...['Dinsdag','Woensdag','Zaterdag'].map((s,r)=>[s,dig(540+30*r)+' – 12:00','13:30 – '+dig(sluit+30*r)])]);
    vraag('Hoe lang is de bib op '+['dinsdag','woensdag','zaterdag'][j]+' open?',173);
    regel('Berekening',tijd(180-30*j)+' + '+tijd(sluit+30*j-810),214);
    regel('Antwoord','De bib is '+tijd(sluit-630)+' open.',262);break}
   case 'filmplan':case 'podium':case 'eigenplan':{
    const film=k==='filmplan',eigen=k==='eigenplan',start=780+i%42,l=film?85+i%15:35+i%10;
    const loop=5+i%6,ruimte=v%2?loop-1-i%4:loop+2+i%7;
    const next=start+l+ruimte,derde=next+65;
    tabel([[film?'Film':'Activiteit',film?'Zaal':'Plek','Start','Duur'],...[start,next,derde].map((n,j)=>[(film?['Het groene eiland','De duik','Maanlicht']:['Drumshow','Dans','Zang'])[j],film?j+1:'Podium '+(j+1),dig(n),[l,42,55][j]+' min.'])]);
    if(eigen){
     vraag('Kies twee volledige optredens. Je wandelt '+loop+' minuten tussen twee podia.',168);
     regel('Mijn keuze','Bijvoorbeeld dans en zang.',203);
     regel('Tijden',dig(next)+' – '+dig(next+42)+' en '+dig(derde)+' – '+dig(derde+55),236);
     regel('Controle','Er zijn 23 minuten tussen. De wandeling duurt '+loop+' minuten.',270)
    }else{
     vraag('Kun je '+(film?'de eerste twee films':'de drumshow en de dans')+' volledig zien?',165);
     text('Je wandelt '+loop+' minuten van '+(film?'zaal 1 naar zaal 2.':'podium 1 naar podium 2.'),300,191);
     regel('Einde en aankomst',dig(start)+' + '+l+' min. = '+dig(start+l)+' en dan nog '+loop+' min. tot '+dig(start+l+loop),229,180);
     regel('Besluit',ruimte>=loop?'Ja, ik heb nog '+(ruimte-loop)+' minuten over.':'Nee, ik kom '+(loop-ruimte)+(loop-ruimte===1?' minuut':' minuten')+' te laat.',269)
    }break}
   case 'fijnlees':case 'fijnmeet':{
    const tiende=t.precisie==='tiende',label=tiende?'tienden':'honderdsten',fr=tiende?i%10:i%100;
    if(k==='fijnlees'){
     band('Minuten en seconden');chrono(a%360,150,96,','+(tiende?fr:pad(fr)));
     [[Math.floor(a%360/60),'minuten'],[m,'seconden'],[fr,label+' van een seconde']].forEach(([n,z],j)=>{field(n,56,171+45*j,53);text(z,184,171+45*j,15,ink,193)})
    }else{
     band('Meet tot op '+(tiende?'een tiende':'een honderdste')+' van een seconde',34,300,550);
     vraag(['Schrijf je voornaam vijf keer op een apart blad.','Teken zes sterren op een apart blad.','Tel van 1 tot 20.','Schrijf het alfabet op een apart blad.','Klap tien keer.','Teken vier vierkanten op een apart blad.'][v],86);
     regel('Mijn schatting','Eigen schatting in seconden',140);
     regel('Mijn meting','Eigen meting in seconden en '+label,197);
     regel('Vergelijk','Mijn schatting was hoger, lager of gelijk.',255)
    }break}
  }
 }
 return {groepen,types,analoog,opties,maak,teken};
})();
