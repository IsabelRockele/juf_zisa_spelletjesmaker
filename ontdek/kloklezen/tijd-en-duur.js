'use strict';
const TijdEnDuur=(()=>{
 const groepen={
  'Kloktijden lezen en schrijven':['twee','taal','vanuit','woorden','koppeluur','ruw'],
  'Hoeveel tijd gaat er voorbij?':['kwarten','voorbij','afstand','schatting','pijlen','duurtabel'],
  'Begin of einde zoeken':['einde','eindzin','vertrek','verhaal'],
  'Seconden en meten':['timer','seconde','restsec','koppelsec','omzetten','meten'],
  'Uurtabellen en plannen':['bus','open','feest','rooster']
 };
 const types={
  twee:['Twee digitale tijden','Schrijf hoe laat het is. Vul beide digitale tijden in.'],
  taal:['Op drie manieren','Schrijf de tijd in woorden met het dagdeel, digitaal en met uur en minuten.'],
  vanuit:['Van digitaal naar woorden','Schrijf de tijd op twee manieren. Doorstreep wat niet past en noteer het dagdeel.'],
  woorden:['Van woorden naar digitaal','Lees de zin en noteer de digitale tijd.'],
  koppeluur:['Drie tijden verbinden','Verbind elke klok met de juiste zin en de juiste digitale tijd.',1],
  ruw:['Ongeveer hoe laat?','Schrijf hoe laat het ongeveer is. Rond af naar de dichtstbijzijnde vijf minuten.'],
  kwarten:['Kwartieren tellen','Hoeveel tijd is er voorbij? Schrijf de duur in minuten en in kwartieren.'],
  voorbij:['Sinds het volle uur','Hoeveel minuten zijn er voorbij sinds het vorige volle uur?'],
  afstand:['Duur berekenen','Noteer je berekening. Hoeveel minuten zijn er voorbij?'],
  schatting:['Schatten en uitrekenen','Schat eerst de duur. Schrijf de tijden digitaal en bereken dan de exacte duur.'],
  pijlen:['Via het volle uur','Noteer de tijden digitaal. Vul de pijlen en de totale duur in.'],
  duurtabel:['Duur in een tabel','Vul de minuten tot en na het volle uur in. Tel de extra uren erbij en noteer de totale duur.',1],
  einde:['Eindtijd invullen','Bereken wanneer de activiteit eindigt. Schrijf de eindtijd digitaal.'],
  eindzin:['Eindtijd in een zin','Lees de klok. Schrijf de eindtijd in woorden met het dagdeel.'],
  vertrek:['Wanneer vertrekken?','Bereken wanneer je moet vertrekken. Schrijf ook een antwoordzin.'],
  verhaal:['Begin en einde','Schrijf beide tijden digitaal. Bereken de duur en schrijf een antwoordzin.'],
  timer:['Digitale chronometer','Noteer de gemeten tijd voluit en afgekort.'],
  seconde:['Analoge chronometer','Hoeveel seconden zijn er al voorbij?'],
  restsec:['Tot één minuut','Hoeveel seconden ontbreken er nog tot één minuut?'],
  koppelsec:['Chronometers verbinden','Verbind elke chronometer met de juiste duur.',1],
  omzetten:['Minuten en seconden','Reken om. Vul de ontbrekende getallen in.'],
  meten:['Meten per twee','Werk per twee. Schat eerst je tijd. Voer de opdracht uit terwijl je maatje de tijd meet. Wissel daarna van rol.',1],
  bus:['Dienstregeling','Lees de tabel. Vul de tijden in en bereken hoe lang de rit duurt.',1],
  open:['Openingsuren','Lees de openingsuren. Bereken hoe lang het zwembad die dag open is.',1],
  feest:['Uitnodiging','Zoek de tijden op de uitnodiging. Bereken hoe lang het feest duurt.',1],
  rooster:['Weekrooster','Lees het rooster. Bereken de totale lestijd van het gevraagde vak.',1]
 };
 Object.assign(groepen,Bovenbouw.groepen);
 Object.assign(types,Bovenbouw.types);
 const kol=k=>types[k][2]||2;

 const pad=n=>String(n).padStart(2,'0'),dig=n=>pad(Math.floor(n/60))+':'+pad(n%60);
 const uur=n=>Math.floor(n/60)%12||12,deel=n=>n<720?'voor de middag':'na de middag';
 const zeg=n=>{
   const m=n%60,u=uur(n),v=uur(n+60);
   if(!m)return u+' uur';
   if(m===30)return 'half '+v;
   return (m===15||m===45?'kwart':Math.min(m,60-m))+(m<30?' over '+u:' voor '+v);
 };
 const kloktaal=['twee','taal','vanuit','woorden','koppeluur'];
 const stapKeuze=[...kloktaal,'afstand','einde','eindzin','vertrek','voorbij','schatting','pijlen','verhaal','duurtabel'];
 const dagKeuze=['taal','woorden','koppeluur','eindzin','schatting','pijlen','verhaal'];
 const brugKeuze=['afstand','schatting','einde','eindzin','vertrek'];
 function maak(inst,n,oud=[],demo=false){
  if(Bovenbouw.types[inst.start])return Bovenbouw.maak(inst,n,oud,demo);
  const k=inst.start,rij=[],gezien=new Set();
  let seed=391;
  const rand=n=>Math.floor((demo?(seed=seed*16807%2147483647)/2147483647:Math.random())*n);
  const stap=stapKeuze.includes(k)?Number(inst.stap):1;
  const offset=demo?0:oldOffset();
  function oldOffset(){return oud.length?(oud[0].variant+1+rand(5))%6:rand(6)}
  for(let j=0;j<n;j++){
   let t;
   for(let poging=0;poging<50;poging++){
    const i=demo?1:rand(120),na=dagKeuze.includes(k)&& (inst.deel==='na'||inst.deel==='mix'&&(offset+j)%2===1);
    let u=(demo?8:1+rand(10))+(na?12:0);
    const voor=inst.richting==='voor'||inst.richting==='mix'&&(j+offset)%2===1;
    let m=(1+rand(30/stap-1))*stap;
    if(demo)m=stap===5?20:17;
    if(voor)m=60-m;
    let duur=(1+rand(30/stap))*stap;
    if(k==='ruw'){u=6+rand(15);m=5*rand(12)+[1,2,3,4][rand(4)]}
    if(k==='voorbij')m=(2+rand(60/stap-2))*stap;
    if(k==='kwarten'){m=15*rand(4);duur=15*(rand(4)+1)}
    if(k==='vanuit'&&(j+offset)%2)u+=12;
    if(brugKeuze.includes(k)){
     if(['vertrek','einde'].includes(k))u=7+rand(12);
     const brug=inst.brug==='met'||inst.brug==='mix'&&(offset+j)%2===0;
     m=(1+rand(60/stap-2))*stap;
     if(brug){m=Math.max(2*stap,m);duur=60-m+stap*(1+rand(m/stap-1))}
     else duur=stap*(1+rand((60-m)/stap-1));
     if(duur===1){m=15;duur=12}
     if(k==='schatting'&&duur<5){m=brug?57:15;duur=8}
     if(demo){m=brug?stap===5?45:48:10;duur=brug?25:stap===5?20:23}
    }
    if(['pijlen','verhaal','duurtabel'].includes(k)){
     u=(na?13:6)+rand(3);m=(1+rand(60/stap-1))*stap;
     const extra=inst.lang==='kort'?0:inst.lang==='lang'?1+rand(2):j%3;
     duur=60-m+(1+rand(60/stap-1))*stap+extra*60;
     if(demo){m=stap===1?48:45;duur=25+extra*60}
    }
    if(k==='verhaal')u=na?13+rand(3):8;
    if(k==='eindzin'&&u%12===10&&m+duur>=90)u--;
    const a=60*u+m;
    t={eenheid:inst.eenheid,schrijf:inst.schrijf,a,b:a+duur,i,uur:u,minuut:m,sec:1+rand(59),min:rand(6),stap,hulp:inst.hulp,bron:inst.bron,
     lang:inst.lang,richting:inst.richting,variant:(offset+j)%6};
    const key=['meten','open','rooster','feest','bus','timer','omzetten','koppelsec'].includes(k)?t.variant:['seconde','restsec'].includes(k)?t.sec:k==='voorbij'?m:a;
    if(demo||(!gezien.has(key)&&(!oud[j]||oldDifferent(k,oud[j],t)))){gezien.add(key);break}
    if(poging===40)gezien.clear();
   }
   rij.push(t);
  }
  return rij;
 }
 function oldDifferent(k,a,b){
   if(['seconde','restsec'].includes(k))return a.sec!==b.sec;
   if(['open','meten','rooster','feest','bus'].includes(k))return a.variant!==b.variant;
   if(k==='omzetten')return a.i!==b.i;
   return a.a!==b.a;
 }

 function beeld(k,t,op,kader=true){
  const w=600/kol(k),h=300,el=document.createElement('canvas');
  el.width=w*3;el.height=h*3;
  const c=el.getContext('2d');c.scale(3,3);
  const ink='#193b54',blue='#006bbe',teal='#126b67',pale='#e2f5ef',edge='#7895aa';
  function box(x,y,b,l,fill='white',border='#b5ccdc',r=6){
   c.beginPath();c.roundRect(x,y,b,l,r);c.fillStyle=fill;c.fill();c.strokeStyle=border;c.lineWidth=1.1;c.stroke()
  }
  function text(s,x,y,size=15,color=ink,max=w-30,bold=false){
   c.fillStyle=color;c.font=(bold||color===blue?'bold ':'')+size+'px Arial';c.textAlign='center';c.textBaseline='middle';c.fillText(String(s),x,y,max)
  }
  function line(x,y,x2,y2,col=edge,d=1){
   c.beginPath();c.strokeStyle=col;c.lineWidth=d;c.lineCap='round';c.moveTo(x,y);c.lineTo(x2,y2);c.stroke()
  }
  function write(s,y,x=19,b=w-38,size=16){
   line(x,y+10,x+b,y+10);if(op)text(s,x+b/2,y,size,blue,b-3)
  }
  function field(s,x,y,b=42,l=30){
   box(x-b/2,y-l/2,b,l,'white',edge,4);if(op)text(s,x,y,17,blue,b-4)
  }
  function digital(n,x,y,answer=false){
   if(!answer){box(x-49,y-16,98,32,'white',edge);if(k==='koppeluur'&&t.hulp?.uur){
     text(pad(Math.floor(n/60)),x-17,y,19,t.hulp.uur,34,true);text(':',x,y,18);
     text(pad(n%60),x+17,y,19,t.hulp.minuut,34,true)
    }else text(dig(n),x,y,19,ink,90,true);return}
   box(x-48,y-16,96,32,'white',edge);text(':',x,y,18);
   if(op)dig(n).split(':').forEach((v,j)=>text(v,x-22+44*j,y,18,blue))
  }
  function clock(n,x,y,r){
   c.save();c.translate(x,y);
   const aid=t.hulp;
   if(aid?.rand){
    KlokHulp.analoog(c,0,0,r,n/60|0,n%60,{...aid,stijl:aid.rand});c.restore();return
   }
   if(aid?.stijl==='boog'){
    c.scale(r/84,r/84);HulpKlok.tekenKlok(c,0,0,68,{uur:Math.floor(n/60),minuut:n%60},aid);c.restore();return
   }
   if(aid?.stijl==='minuten'){
    for(let j=0;j<60;j+=5){const hoek=j*Math.PI/30;text(pad(j),Math.sin(hoek)*r*.9,-Math.cos(hoek)*r*.9,r*.17,teal,22,true)}
    r*=.74;
   }
   const dot=(rad,col)=>{c.fillStyle=col;c.beginPath();c.arc(0,0,rad,0,Math.PI*2);c.fill()};
   dot(r+2,teal);dot(r,'white');
   const p=(j,d)=>[Math.sin(Math.PI*j/30)*d,-Math.cos(Math.PI*j/30)*d];
   for(let j=0;j<60;j++){
    line(...p(j,r*(j%5?.934:.89)),...p(j,r*.99),ink,j%5?.65:1.6);
    if(j%5===0)text(j/5||12,...p(j,r*.736),r*.202,ink)
   }
   line(0,0,...p(n/12,r*.52),aid?.uur||ink,3.8);
   line(0,0,...p(n,r*.87),aid?.minuut||ink,2.1);
   dot(3,ink);c.restore();
  }
  function band(s,y=24,x=150,width=254){box(x-width/2,y-13,width,26,pale,pale);text(s,x,y,15,teal,width-6,true)}
  function pair(a,b,read=false){
   band(deel(a));[a,b].forEach((n,j)=>{clock(n,81+138*j,86,42);digital(n,81+138*j,153,read)});
  }
  function minutes(v,y){text('Duur',57,y);field(v,114,y,54);text('minuten',185,y)}
  const {a,b,i,sec,min,variant:v}=t,d=b-a,m=a%60,tot=60-m,na=b%60,rest=tot+na,extra=Math.floor((d-rest)/60);
  const duur=n=>[n>=60?Math.floor(n/60)+' uur':'',n%60?n%60+(n%60===1?' minuut':' minuten'):''].filter(Boolean).join(' en ');
  const opgave=n=>Math.floor(n/60)+' uur '+(n%60);
  c.fillStyle='white';c.fillRect(0,0,w,h);if(kader)box(5,5,w-10,h-10,'white','#b6ccda',12);
  if(k==='timer'||k==='minsec'){
   const mm=k==='timer'?min:i%9+1,ss=k==='timer'?sec:m;
   const regels=t.schrijf?.length?t.schrijf:['voluit','kort'];
   const antwoorden={
    voluit:['Voluit',mm+(mm===1?' minuut':' minuten')+' en '+ss+(ss===1?' seconde':' seconden')],
    kort:['Afgekort',mm+' min. '+ss+' sec.'],
    tekens:['Met tekens',mm+'′ '+pad(ss)+'″']
   };
   const aantal=regels.length;
   Toestel.stopwatch(c,150,[0,102,83,64][aantal],[0,152,125,86][aantal],pad(mm)+':'+pad(ss));
   regels.forEach((id,j)=>{
    const y=[0,208,166,119][aantal]+j*(aantal===3?58:65);
    text(antwoorden[id][0],150,y);write(antwoorden[id][1],y+28)
   });
   return el
  }
  if(Bovenbouw.types[k]){
   Bovenbouw.teken(k,t,op,{c,box,text,line,write,field,band,clock,digital,zeg,blue,teal,ink});return el
  }
  switch(k){
   case 'twee':
    clock(a,150,79,61);text('Het is',47,165);write(zeg(a),165,77,195);
    [a,a+720].forEach((n,j)=>{text(deel(n),86,211+47*j);digital(n,210,211+47*j,true)});break;
   case 'taal':
    band(deel(a));clock(a,150,100,54);write('Het is '+zeg(a)+' '+deel(a)+'.',177,17,266,15);
    digital(a,150,219,true);write('Het is '+opgave(a)+'.',265);break;
   case 'vanuit':
    band('Hoe zeg je het?');digital(a,150,77);text('Het is',48,129);write(opgave(a),129,78,194);
    text('Het is',48,187);field(m<30?m:60-m,104,187);text('over',157,187);text('/',188,187);text('voor',220,187);
    if(op){const x=m<30?220:157;line(x-17,195,x+17,179,blue,2)}
    field(m<30?uur(a):uur(a+60),262,187,34);text('Dagdeel',66,252);write(deel(a),252,108,168);break;
   case 'woorden':
    band('Hoe laat is het?');text('Het is '+zeg(a),150,93,20);text(deel(a)+'.',150,124,18);digital(a,150,203,true);break;
   case 'ruw':{
    const rond=Math.round(a/5)*5;
    if(v%2)digital(a,150,105);else clock(a,150,95,67);
    text(a<rond?'Het is bijna':'Het is ongeveer',150,191,17);
    write(zeg(rond)+(v%2?' '+deel(rond):''),238);break}
   case 'kwarten':
    [a,b].forEach((n,j)=>clock(n,79+142*j,90,51));text('→',150,90,19);
    field(d,79,193,58);text('minuten',152,193,17);
    field(d/15,79,246,58);text('kwartier',152,246,17);break;
   case 'voorbij':
    clock(a,150,110,85);minutes(m,245);break;
   case 'afstand':
    if(t.bron==='klok'){clock(a,79,89,51);clock(b,221,89,51)}
    else{digital(a,80,89);digital(b,220,89)}
    text('→',150,89,19);write(b%60>=m?na+' − '+m+' = '+d:tot+' + '+na+' = '+d,193);
    minutes(d,253);break;
   case 'schatting':
    pair(a,b,true);text('Ik schat',55,200);write('bv. '+Math.round(d/5)*5,200,94,83);text('minuten',222,200);
    write(na>=m?na+' − '+m+' = '+d:tot+' + '+na+' = '+d,234);minutes(d,271);break;
   case 'pijlen':{
    band(deel(a));[a,b].forEach((n,j)=>{clock(n,81+138*j,79,36);digital(n,81+138*j,138,true)});
    function pijl(x,y,len,s,label,col){
     c.beginPath();c.moveTo(x,y-14);c.lineTo(x+len-12,y-14);c.lineTo(x+len,y);c.lineTo(x+len-12,y+14);c.lineTo(x,y+14);c.closePath();
     c.strokeStyle=col;c.lineWidth=1.3;c.stroke();write(s,y-1,x+6,42,15);text(label,x+len*.65,y,13)
    }
    pijl(21,179,126,tot,'min. tot',teal);pijl(151,179,126,na,'min. na',teal);
    pijl(21,218,126,rest,'min.', '#b17a1b');pijl(151,218,126,extra,'uur extra','#be6472');
    field(Math.floor(d/60),47,267);text('uur en',101,267);field(d%60,162,267);text('minuten',228,267);break}
   case 'einde':case 'eindzin':
    band(['De training','Het concert','De film','De les','De wandeling','De rit'][v]+' duurt '+d+' min.');
    if(k==='einde'){text('Begin',77,84);text('Einde',221,84);digital(a,77,122);digital(b,221,122,true);text('→',150,122,22);
     write(m+' + '+d+' = '+(m+d)+' min.',202);if(m+d>=60)write((m+d)+' min. = 1 uur '+na+' min.',249)}
    else{clock(a,150,112,59);text(deel(a),150,198);text('Het is',46,251);write(zeg(b)+' '+deel(b),251,75,202,15)}break;
   case 'vertrek':
    band('Op tijd aan de sporthal');text('Je moet er om '+dig(b)+' zijn.',150,68,17);text('Je fietst '+d+' minuten.',150,93,17);
    text('Wanneer vertrek je ten laatste?',150,125,16);write(dig(b)+' − '+d+' min. = '+dig(a),178);
    write('Ik vertrek ten laatste om '+dig(a)+'.',247);break;
   case 'verhaal':
    band('In de bib');text('Ik ga om '+zeg(a)+' '+deel(a),150,61);text('naar binnen. Ik vertrek om '+zeg(b)+'.',150,87);
    text('Hoelang ben ik in de bib?',150,114);digital(a,81,157,true);digital(b,219,157,true);text('→',150,157,21);
    write(tot+' min. + '+(extra?extra+' uur + ':'')+na+' min.',209);
    write('Ik ben er '+duur(d)+'.',256);break;

   case 'seconde':case 'restsec':
    Toestel.analogeStopwatch(c,150,123,201,sec);
    if(k==='seconde'&&t.eenheid==='zelf')write(sec+' sec.',250,66,168,18);
    else{field(k==='seconde'?sec:60-sec,98,250,59);text('seconden',186,250,17)}break;
   case 'omzetten':{
    const h=1+i%3,l=1+i%7;
    const regels=[[l+(l===1?' minuut':' minuten'),l*60,'sec.'],[h*60+' seconden',h,'min.'],[h+' min. '+sec+' sec.',60*h+sec,'sec.'],[h+' u. '+l+' min.',60*h+l,'min.'],[h*60+' min.',h,'uur']];
    regels.forEach(([z,r,e],j)=>{const y=44+53*j;text(z,89,y,16,ink,127);text('=',163,y);field(r,204,y,55);text(e,256,y)});break}
   case 'koppeluur':case 'koppelsec':{
    const chrono=k==='koppelsec';
    const volg=i%2?[1,2,0]:[2,0,1],xs=[110,300,490];
    const tijden=xs.map((_,j)=>chrono?((sec+j*17)%59+1+[0,60,120][(v+j)%3]):(Math.floor(a/720)*720+((Math.floor(a/60)+3*j-1)%10+1)*60+m));
    function verbind(y1,y2,bron,doel){
     xs.forEach((x,j)=>{const xx=xs[doel.indexOf(bron[j])];line(x,y1,x+.1,y1,ink,5);line(xx,y2,xx+.1,y2,ink,5);if(op)line(x,y1,xx,y2,blue,1.8)})
    }
    xs.forEach((x,j)=>{
     const n=tijden[j],r=tijden[volg[j]];
     if(chrono){
      if(n<60)Toestel.analogeStopwatch(c,x,74,114,n);else Toestel.stopwatch(c,x,73,92,dig(n));
      text(Math.floor(r/60)+' min. '+r%60+' sec.',x,245,18)
     }else{
      clock(n,x,58,42);text(deel(n),x,115,14);
      text('Het is '+zeg(r)+'.',x,183,16,ink,176);digital(tijden[volg[volg[j]]],x,266)
     }
    });
    verbind(chrono?136:131,chrono?216:165,[0,1,2],volg);
    if(!chrono)verbind(201,238,volg,volg.map(j=>volg[j]));break}
   case 'meten':
    band('Samen meten met een chronometer',28,300,551);
    text(['Schrijf je voornaam vijf keer op een apart blad.','Teken acht sterren op een apart blad.','Tel hardop van 1 tot 50.','Schrijf de tafel van 2 op een apart blad.','Klap twintig keer in je handen.','Schrijf het alfabet op een apart blad.'][v],300,66,18);
    text('Je maatje drukt op start bij het begin en op stop zodra je klaar bent.',300,95,16);
    ['Mijn schatting','Mijn tijd','Tijd van mijn maatje'].forEach((z,j)=>{
     const x=112+j*188;text(z,x,134,16,teal);field('',x-62,162,36);text('min.',x-20,162);field('',x+23,162,36);text('sec.',x+63,162)
    });
    text('Wie had de kortste tijd? Of waren jullie even snel?',300,216,17);write('Eigen schatting, metingen en vergelijking',256);break;
   case 'duurtabel':{
    const kop=['Begin','Einde','Min. tot','Min. na','Extra uren','Totale duur'];
    const xx=[18,98,178,260,342,432,582];
    kop.forEach((z,j)=>{
      const x=xx[j],width=xx[j+1]-x;
      box(x,25,width,44,pale,edge,0);text(z,x+width/2,47,15,teal,width-5,true);
      for(let r=0;r<4;r++){
       const step=t.stap,N=60/step-1;
       const start=60*(Math.floor(a/60)+r)+step*(1+((m/step-1+7*r)%N));
       const plus=t.lang==='kort'?0:t.lang==='lang'?1+(extra+r)%2:(i+r)%3;
       const after=step*(1+((na/step-1+3*r)%N));
       const stop=60*(Math.floor(start/60)+1+plus)+after,y=69+51*r;
       const nieuw=stop-start;
       box(x,y,width,51,'white',edge,0);
       if(j<5){if(j<2||op)text([dig(start),dig(stop),60-start%60,after,plus][j],x+width/2,y+26,16,j<2?ink:blue)}
       else{write(Math.floor(nieuw/60),y+25,x+6,30);text('u.',x+49,y+26);write(nieuw%60,y+25,x+66,33);text('min.',x+123,y+26)}
      }
    });break}
   default:{
    let labels,rows,vraag,antwoord,calc,begin,eind;
    const days=['maandag','dinsdag','woensdag','donderdag','vrijdag'];
    const idx=v%3;
    if(k==='bus'){
     labels=['Halte','Bus A','Bus B','Bus C'];const basis=420+i;
     rows=['Kerk','Park','School'].map((z,r)=>[z,...[0,1,2].map(j=>dig(basis+40*j+[0,8,21+j*3][r]))]);
     begin=basis+40*idx;eind=begin+21+idx*3;
     vraag='Je neemt bus '+['A','B','C'][idx]+' van Kerk naar School. Hoelang zit je op de bus?';
    }else if(k==='open'){
     labels=['Zwembad','Open vanaf','Gesloten vanaf'];
     rows=days.slice(0,3).map((z,r)=>[z,dig(480+30*r),dig(750+60*r+i%3*15)]);
     begin=480+30*idx;eind=750+60*idx+i%3*15;
     vraag='Hoelang is het zwembad op '+days[idx]+' open?';
    }else if(k==='feest'){
     begin=810+5*(i%9);eind=begin+85+idx*15;
     band(['Kom naar mijn verjaardagsfeest!','Welkom op het buurtfeest!','Kom naar ons tuinfeest!'][idx],37,300,538);
     text('Zaterdag in de speeltuin aan het plein',300,84,18);
     text('Van '+dig(begin)+' tot '+dig(eind)+' uur',300,121,22,teal);
     vraag='Hoe lang duurt het feest?';
    }else{
     const vak=['Taal','Rekenen','Muziek','Turnen'];labels=['Lesuur',...days];
     rows=[0,1,2].map(r=>[dig(510+r*50)+' – '+dig(560+r*50),...days.map((z,j)=>vak[(i+r*2+j)%4])]);
     const thema=vak[v%4],aantal=rows.flat().filter(z=>z===thema).length;
     vraag='Hoeveel tijd besteed je deze week aan '+thema.toLowerCase()+'?';
     calc=aantal+' × 50 min. = '+aantal*50+' min.';antwoord=duur(aantal*50);
    }
    if(labels){
     [labels,...rows].forEach((rij,r)=>rij.forEach((z,j)=>{
      const width=448/(labels.length-1),x=j?138+(j-1)*width:14,b=j?width:124;
      box(x,15+33*r,b,33,r===0?pale:j===0?'#eff6fc':'white','#9db8c8',0);text(z,x+b/2,32+33*r,15,r?ink:teal,b-6,!r)
     }))
    }
    text(vraag,300,172,17,ink,558,true);
    if(k==='rooster'){text('Berekening',80,215);write(calc,215,145,410);text('Totaal',80,263);write(antwoord,263,145,410)}
    else{
     text('Begin',60,213);digital(begin,143,213,true);text('Einde',242,213);digital(eind,328,213,true);
     const delta=eind-begin;text('Duur',415,213);write(Math.floor(delta/60)+' u. '+delta%60+' min.',213,441,134,15);
     text('Berekening',78,264);write(dig(eind)+' − '+dig(begin)+' = '+delta+' min.',264,136,424)
    }
   }
  }
  return el;
 }

 function init(){
  const tab=document.createElement('button');tab.type='button';tab.className='sidebar-tab tab-duurplus';tab.onclick=()=>window.toonTab('duurplus',tab);
  document.querySelector('.tab-start').after(tab);
  const el=document.createElement('div');el.className='sidebar-content';el.id='tab-duurplus';
  document.querySelector('#tab-start').after(el);
  const select=(id,label,options)=>'<label>'+label+'<select id="td-'+id+'">'+Object.entries(options).map(([v,z])=>'<option value="'+v+'">'+z+'</option>').join('')+'</select></label>';
  el.innerHTML='<div class="config-kaart">'+select('groep','Wat wil je oefenen?',Object.fromEntries(Object.keys(groepen).map(s=>[s,s])))+
    '<div id="td-keuze"></div><input type="hidden" id="td-type" value="twee"></div><div class="config-kaart" id="td-extra">'+
    select('stap','Nauwkeurigheid',{5:'Per 5 minuten',1:'Per minuut'})+
    select('richting','Kloktaal',{mix:'Over en voor',over:'Over het uur',voor:'Voor het uur'})+
    select('deel','Dagdeel',{mix:'Voor en na de middag',voor:'Voor de middag',na:'Na de middag'})+
    select('brug','Over het volle uur',{zonder:'Zonder uurbrug',met:'Met uurbrug',mix:'Beide'})+
    select('lang','Hoeveel volle uren komen erbij?',{kort:'Geen extra uren',lang:'Eén of twee extra uren',mix:'Gemengd'})+
    select('eenheid','Wat vullen de kinderen in?',{zelf:'Getal en eenheid (12 sec.)',gegeven:'Alleen het getal (… seconden)'})+
    select('bron','Soort klok',{klok:'Wijzerklokken',digitaal:'Digitale tijden'})+
    Object.entries(Bovenbouw.opties).map(([id,[,label,opts]])=>select(id,label,opts)).join('')+
    select('hulp','Hulp bij de wijzerklok',{geen:'Gekozen klokstijl',kleur:'Extra kleur op de wijzers',minuten:'Minuten rond de klok'})+'</div>'+
    '<div class="config-kaart ks-voorbeeld"><label><input type="checkbox" id="td-op" checked> Toon oplossing in het voorbeeld</label><div id="td-beeld"></div><small id="td-info"></small></div>'+
    '<div class="config-kaart"><label>Aantal oefeningen <input id="td-n" type="number" min="1" max="24" required value="4"></label><label>Opdrachtzin<textarea id="td-zin" rows="3"></textarea></label></div><button class="btn-toevoegen">＋ Voeg toe aan bundel</button>';
  const q=id=>el.querySelector('#td-'+id);
  q('extra').insertAdjacentHTML('afterend','<fieldset class="config-kaart" id="td-schrijf" hidden><legend>Hoe noteren de kinderen de tijd?</legend><small>Kies één of meer schrijfwijzen.</small>'+
    [['voluit','Voluit','2 minuten en 8 seconden'],['kort','Afgekort','2 min. 8 sec.'],['tekens','Met tekens','2′ 08″']].map(([id,z,voorbeeld])=>'<label><input type="checkbox" value="'+id+'" '+(id==='tekens'?'':'checked')+'>'+z+'<small>'+voorbeeld+'</small></label>').join('')+'</fieldset>');
  const schrijfOpties=[...q('schrijf').querySelectorAll('input')];
  const schrijf=()=>schrijfOpties.filter(e=>e.checked&&(e.value!=='tekens'||q('type').value==='minsec')).map(e=>e.value);
  const isTimer=()=>['timer','minsec'].includes(q('type').value);
  q('beeld').insertAdjacentHTML('afterend','<button type="button" id="td-groot">Vergroot voorbeeld</button><dialog id="td-dialog"><form method="dialog"><button>Sluiten</button></form><div></div></dialog>');
  q('groot').onclick=()=>{
    const dialoog=q('dialog'),inst=instellingen();
    dialoog.querySelector('div').replaceChildren(beeld(inst.start,maak(inst,1,[],true)[0],q('op').checked));
    dialoog.showModal();
  };
  q('stap').value='5';
  const instellingen=()=>({type:'kloklezen',klokType:'analoog',start:q('type').value,eenheid:q('eenheid').value,schrijf:isTimer()?schrijf():undefined,stap:q('stap').value,deel:q('deel').value,richting:q('richting').value,brug:q('brug').value,lang:q('lang').value,bron:q('bron').value,...Object.fromEntries(Object.keys(Bovenbouw.opties).map(id=>[id,q(id).value])),
    hulp:{...KlokStijl.lees(),rand:KlokStijl.lees().stijl,minuten:q('hulp').value==='minuten',
     ...(q('hulp').value==='kleur'&&KlokStijl.lees().stijl!=='boog'?KlokKleuren.lees('duur'):{})}});
  const toonKleur=KlokKleuren.plaats('duur',q('hulp').parentElement,()=>!q('hulp').parentElement.hidden&&q('hulp').value==='kleur'&&KlokStijl.lees().stijl!=='boog',()=>toon());
  const opdracht=()=>{
   const namen=schrijf().map(id=>({voluit:'voluit',kort:'afgekort',tekens:'met de tekens voor minuten en seconden'}[id]));
   const laatste=namen.pop();
   return 'Noteer de gemeten tijd '+(namen.length?namen.join(', ')+' en ':'')+laatste+'.'
  };
  const zin=()=>q('type').value==='seconde'&&q('eenheid').value==='zelf'?'Hoeveel seconden zijn er al voorbij? Schrijf het getal en de eenheid.':isTimer()?opdracht():q('type').value==='verschuif'&&q('invul').value==='zin'?'Vul beide digitale tijden in. Schrijf de gevraagde tijd ook in woorden.':types[q('type').value][1];
  function toon(reset=false){
   q('schrijf').hidden=!isTimer();
   schrijfOpties[2].parentElement.hidden=q('type').value!=='minsec';
   if(isTimer()&&!schrijf().length)schrijfOpties[0].checked=true;
   for(const e of schrijfOpties)e.disabled=e.checked&&schrijf().includes(e.value)&&schrijf().length===1;
   const inst=instellingen(),k=inst.start;
   q('keuze').replaceChildren(...groepen[q('groep').value].map(v=>{
    const b=document.createElement('button');b.type='button';b.textContent=types[v][0];b.setAttribute('aria-pressed',String(v===k));
    b.onclick=()=>{if(q('type').value!==v){q('type').value=v;toon(true)}};return b
   }));
   if(!reset&&q('zin').value===q('zin').dataset.basis)q('zin').value=zin();
   q('zin').dataset.basis=zin();
   if(reset){q('zin').value=zin();q('zin').dataset.basis=zin();q('n').value=k==='duurtabel'?1:kol(k)===1?2:4}
   const zichtbaar={eenheid:k==='seconde',stap:stapKeuze.includes(k),deel:dagKeuze.includes(k),richting:kloktaal.includes(k),brug:brugKeuze.includes(k),lang:['pijlen','verhaal','duurtabel'].includes(k),bron:k==='afstand',
    hulp:Bovenbouw.analoog.includes(k)||['twee','taal','koppeluur','ruw','kwarten','voorbij','schatting','pijlen','eindzin'].includes(k)||k==='afstand'&&inst.bron==='klok'};
   for(const [id,[lijst]] of Object.entries(Bovenbouw.opties))zichtbaar[id]=lijst.split(' ').includes(k);
   for(const [id,aan] of Object.entries(zichtbaar))q(id).parentElement.hidden=!aan;
   q('hulp').options[1].hidden=KlokStijl.lees().stijl==='boog';if(q('hulp').options[1].hidden&&q('hulp').value==='kleur')q('hulp').value='geen';toonKleur();
   q('extra').hidden=!Object.values(zichtbaar).some(Boolean);
   q('beeld').replaceChildren(beeld(k,maak(inst,1,[],true)[0],q('op').checked));q('beeld').classList.toggle('ks-breed',kol(k)===1);
   q('info').textContent=zin()+(k==='meten'?' Gebruik een echte chronometer.':'');
  }
  q('groep').onchange=()=>{q('type').value=groepen[q('groep').value][0];toon(true)};
  for(const item of el.querySelectorAll('#td-extra select, #td-hulp, #td-op'))item.onchange=()=>toon();
  for(const item of [...schrijfOpties,q('invul'),q('eenheid')])item.onchange=()=>{
   if(q('zin').value===q('zin').dataset.basis)q('zin').value=zin();
   q('zin').dataset.basis=zin();toon()
  };
  el.querySelector('.btn-toevoegen').onclick=()=>{
   if(!q('n').reportValidity())return;
   const inst=instellingen();inst.tijden=maak(inst,+q('n').value);
   Bundel.voegToe(inst,q('zin').value.trim()||zin())
  };
  toon(true);return (g,nieuw)=>{
   for(const option of q('groep').options){
    option.hidden=g===3?!Bovenbouw.groepen[option.value]&&option.index!==0:g!==0&&!!Bovenbouw.groepen[option.value];
    option.disabled=option.hidden;
   }
   if(g===3&&nieuw){
    q('stap').value='1';q('groep').value=Object.keys(Bovenbouw.groepen)[0];q('groep').onchange()
   }else toon();
  };
 }
 return {init,types,maak,beeld};
})();
