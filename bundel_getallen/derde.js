function maakDerdeGraad({rand,pick,shuffle,list,box,row,svg,text,path,sol,blue,ink,getal:G}){
 const sets={
 'Tot 10 miljard':[
 ['plaats','Plaatswaardetabel','Vul de plaatswaardetabel in. Begin rechts bij de eenheden.','Begin rechts bij de eenheden. M staat voor miljoen en Md voor miljard.'],
 ['waardeG','Waarde van een cijfer','Schrijf de waarde van het onderstreepte cijfer eerst met het rangsymbool en dan in cijfers.','Kijk naar de plaats van het cijfer. Elke plaats naar links maakt de waarde tien keer zo groot.'],
 ['woord','Extra · Van woorden naar cijfers','Schrijf het getal in cijfers.','Werk van links naar rechts. Elke groep na de miljarden heeft drie plaatsen.'],
 ['schrijfG','Extra · Van cijfers naar woorden','Schrijf het getal voluit in woorden.','Lees eerst de miljarden, daarna de miljoenen en dan de duizenden.'],
 ['notatie','Extra · Miljoen of miljard','Schrijf het getal met een komma en de gevraagde eenheid.','Een miljard is duizend miljoen.'],
 ['ontleed','Splits per rang','Splits het getal per rang. Gebruik de rangsymbolen en laat de nultermen weg.','Bijvoorbeeld 2 030 000 = 2 M + 3 TD.'],
 ['asG','Getallenas','Schrijf de getallen bij de pijlen.','Tel de gelijke stappen tussen de twee gegeven getallen. Deel het verschil door dat aantal.'],
 ['ordenG','Ordenen','Schrijf de getallen van klein naar groot.','Vergelijk eerst de miljarden, daarna de miljoenen en dan de overige cijfers.']],
 'Grote getallen afronden':[
 ['rondG','Afronden','Rond af tot de aangegeven rang.','Kijk naar het cijfer rechts van de gevraagde rang. Vanaf 5 rond je naar boven af.'],
 ['schatG','Een uitkomst schatten','Rond beide getallen af zoals aangegeven. Schrijf de schatting als een som met uitkomst.','Tel de afgeronde getallen op. Gebruik het teken ≈ voor een schatting.']],
 'Deelbaarheid en rest':[
 ['staart','Laatste twee cijfers','Bepaal de rest. Kijk naar de laatste twee cijfers.','Bij 4 en 25 volstaan de laatste twee cijfers. Bij een exacte deling is de rest nul.'],
 ['somD','Cijfersom en rest','Bereken de cijfersom. Noteer het grootste veelvoud van de deler dat erin past. Bereken de rest.','Bij 3 en 9 heeft de cijfersom dezelfde rest als het getal. Trek het grootste passende veelvoud af.'],
 ['ontbreekt','Een cijfer zoeken','Vul één passend cijfer in. Soms zijn er meerdere juiste antwoorden.','Voor 3 en 9 gebruik je de cijfersom. Voor 4 en 25 kijk je naar de laatste twee cijfers. Soms zijn er meer mogelijkheden.'],
 ['kleiner','Kleiner veelvoud','Schrijf het grootste getal dat kleiner is dan het gegeven getal en deelbaar is door de deler.','Zoek het vorige veelvoud. Als het getal zelf deelbaar is, ga dan één volledige stap terug.']],
 'Breuk, komma en procent':[
 ['asB','Pijl op de getallenas','Vul de tienden op de getallenas in. Schrijf de waarde van de pijl als kommagetal, breuk op 100, percentage en eenvoudigste breuk.','Het stuk van 0 tot 1 is één geheel. Eén geheel is 100 %.'],
 ['omzet','Van de ene vorm naar de andere','Zet om via een breuk op 100. Vul de twee andere vormen in. Vereenvoudig waar mogelijk.','Maak eerst een breuk op 100. Lees het percentage af en schrijf het kommagetal.']],
 'Verhouding en kans':[
 ['verhoudG','Verhoudingstabel','Teken een verhoudingstabel. Beantwoord de vragen. Schrijf de verhouding als de eenvoudigste breuk.','Zoek de factor tussen de twee totalen en pas die in elke rij toe.'],
 ['kansB','Kans als breuk','Je trekt zonder kijken één kaart. Noteer de aantallen en schrijf de kans op een ster als breuk. Vereenvoudig indien mogelijk.','Elke kaart heeft evenveel kans. Zet het aantal sterren boven het totale aantal kaarten.'],
 ['kansP','Kans als procent','Je trekt zonder kijken één kaart. Tel de kaarten. Schrijf de kans op een ster als breuk, als breuk op 100 en als procent.','Zet de kans om naar een breuk op 100. De teller geeft het percentage.']],
 'Stijgen en dalen':[
 ['stijg','Prijsstijging','Vul de verhoudingstabel aan. Noteer de nieuwe prijs en controleer je antwoord.','De oude prijs is 100 %. Tel de stijging erbij.'],
 ['daal','Prijsdaling','Vul de verhoudingstabel aan. Noteer de nieuwe prijs en controleer je antwoord.','De oude prijs is 100 %. Trek het kortingspercentage ervan af.']],
 'Rond nul':[
 ['terugG','Extra · Terugtellen tot −20','Tel met dezelfde stap terug. Vul de ontbrekende getallen in.','Tel verder onder nul. Let op het minteken.'],
 ['afstand','Extra · Afstand op de as','Duid beide getallen aan op de as. Bereken de afstand via nul.','Tel de afstand tot nul en de afstand vanaf nul bij elkaar op.'],
 ['verschil','Temperatuurverschil','Hoe groot is het temperatuurverschil? Schrijf ook de eenheid.','Bereken hoeveel graden het van de laagste tot de hoogste temperatuur is.']],
 'Verzamelingen en gegevens':[
 ['snede','Doorsnede','Zet elk getal op de juiste plaats. Schrijf op wat de getallen in de doorsnede gemeen hebben.','In het overlappende deel horen de getallen die aan beide voorwaarden voldoen.'],
 ['gemid','Gemiddelde','Bereken eerst de som en daarna het gemiddelde.','Deel de som door het aantal waarden.'],
 ['mediaan','Mediaan','Orden de getallen en bepaal de mediaan.','Bij een even aantal neem je het gemiddelde van de twee middelste waarden.'],
 ['keuzeG','Extra · Gemiddelde of mediaan?','Bereken beide waarden. Omring de waarde die bij de vraag past.','Het gemiddelde verdeelt het totaal gelijk. De mediaan ligt in het midden van de geordende reeks.']]
 };
 const types=new Set(Object.values(sets).flat().map(x=>x[0]));
 const rangen=['tienduizendtal','honderdduizendtal','miljoen','tien miljoen','honderd miljoen','miljard'];
 const rangenKort=['E','T','H','D','TD','HD','M','TM','HM','Md','TMd'];
 const keuzes={
 rondG:['Afronden op',rangen],schatG:['Afronden op',rangen],
 staart:['Deler',['4','25']],somD:['Deler',['3','9']],ontbreekt:['Deler',['3','9','4','25']],kleiner:['Deler',['4','25']],
 notatie:['Eenheid',['miljoen','miljard']],omzet:['Gegeven',['breuk','kommagetal','procent']],
 mediaan:['Aantal waarden',['oneven','even']],asG:['Bereik',['tot 10 miljoen','tot 10 miljard']]
 };
 const breedtes={verhoudG:585,plaats:640,schrijfG:640,ontleed:284,asG:590,ordenG:600,schatG:550,asB:580,ontbreekt:222,kleiner:224,afstand:500,snede:535,terugG:470,keuzeG:528};
 const f=(v,w=78)=>box(v,w),zin=v=>'<div class="d-zin">'+v+'</div>';
 const breuk=(a,b)=>'<span class="t-breuk"><span>'+a+'</span><span>'+b+'</span></span>';
 const breukvak=(a,b)=>breuk(f(a,46),f(b,46));
 const tabel=rr=>'<table class="d-tabel">'+rr.map((r,i)=>'<tr>'+r.map((v,j)=>'<td>'+v+'</td>').join('')+'</tr>').join('')+'</table>';
 const regel=(l,v,w=120)=>'<div class="d-regel">'+l+f(v,w)+'</div>';
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 const dec=n=>String(n).replace('.',',');
 const cijfer=n=>String(n).split('').map(Number);
 const som=ns=>ns.reduce((a,b)=>a+b,0);
 const woord=n=>{
  const klein='nul een twee drie vier vijf zes zeven acht negen tien elf twaalf dertien veertien vijftien zestien zeventien achttien negentien'.split(' ');
  if(n<20)return klein[n];
  if(n>=100)return (n>=200?klein[Math.floor(n/100)]:'')+'honderd'+(n%100?woord(n%100):'');
  return (n%10?klein[n%10]+([2,3].includes(n%10)?'ën':'en'):'')+['','','twintig','dertig','veertig','vijftig','zestig','zeventig','tachtig','negentig'][Math.floor(n/10)];
 };
 function render(o,i){
  const t=o.type,keus=keuzes[t]?.[1],mode=o.keuze||keus?.[(i+(o.offset||0))%keus.length];
  const n=rand(1,9)*1e9+rand(1,999)*1e6+rand(0,999)*1000+rand(1,999);
  if(t==='plaats'){const waarde=rand(1,8)===1?1e10:n;return row(G(waarde))+'<div class="d-rang">'+tabel([[...rangenKort].reverse(),String(waarde).padStart(11,' ').split('').map(x=>f(x,38))])+'</div>';}
  if(t==='waardeG'){
   const k=pick(list(10).filter(j=>cijfer(n)[j]!==0));
   return zin(cijfer(n).map((v,j)=>(j%3===1?' ':'')+(j===k?'<b style="border-bottom:2px solid currentColor">'+v+'</b>':v)).join(''))+row(f(cijfer(n)[k]+' '+rangenKort[9-k],86),'=',f(G(cijfer(n)[k]*10**(9-k)),162));
  }
  if(t==='woord'||t==='schrijfG'){
   const a=rand(1,9),b=rand(1,99),c=rand(2,99);
   const naam=woord(a)+' miljard '+woord(b)+' miljoen '+woord(c)+'duizend',waarde=G(a*1e9+b*1e6+c*1000);
   return t==='schrijfG'?'<div class="d-voluit"><span>'+waarde+'</span><span class="d-lijnen"><span class="j-sol">'+naam+'</span></span></div>':zin(naam)+f(waarde,225);
  }
  if(t==='notatie'){
   const x=rand(1,9)*100+rand(1,99);
   return row(G(x*(mode==='miljoen'?10000:1e7)),'=')+row(f(dec(x/100),110),mode);
  }
  if(t==='ontleed'){
   const ds=shuffle(list(9)).slice(0,3).concat(9).sort((a,b)=>b-a).map(k=>rand(1,9)*10**k);
   return row(G(som(ds)),'=')+f(ds.map(v=>String(v)[0]+' '+rangenKort[String(v).length-1]).join(' + '),330);
  }
  if(t==='ordenG'){
   const vs=shuffle(list(9)).slice(0,4).map(x=>Math.min(n,9999999900)+x*10);
   return zin(vs.map(G).join('　·　'))+'<div class="d-volgorde"><span class="j-sol">'+vs.sort((a,b)=>a-b).map(G).join(' &lt; ')+'</span></div>';
  }
  if(t==='asG'){
   const step=mode==='tot 10 miljoen'?pick([100,1000,10000]):pick([10000,100000,1000000]);
   const start=rand(100,Math.floor((mode==='tot 10 miljoen'?1e7:1e10)/step)-12)*step;
   const val=k=>G(start+k*step),x=k=>66+49*k;
   return svg(622,91,path('M17 38H605')+list(11).map(k=>path('M'+x(k)+' 33v10')).join('')+text(66,21,val(0))+text(311,21,val(5))+
    [rand(1,3),rand(7,10)].map(k=>path('M'+x(k)+' 44v17m-4 -5l4 5 4 -5')+sol(text(x(k),82,val(k),blue))+path('M'+(x(k)-62)+' 88h124')).join(''));
  }
  if(t==='rondG'||t==='schatG'){
   const unit=10**(4+rangen.indexOf(mode)),round=x=>Math.round(x/unit)*unit;
   const groot=(max)=>rand(1,Math.floor(max/unit)-1)*unit+rand(1,unit-1);
   const lim=unit<1e7?1e7:1e10,a=groot(t==='schatG'?lim/2:lim);
   if(t==='rondG')return zin('Tot op '+(unit>=1e7&&unit<1e9?'':'een ')+mode)+row(G(a),'≈',f(G(round(a)),158));
   const b=groot(lim/2);
   return zin('Rond af op '+(unit>=1e7&&unit<1e9?'':'een ')+mode+' · '+G(a)+' + '+G(b))+f(G(round(a))+' + '+G(round(b))+' = '+G(round(a)+round(b)),540);
  }
  if(['staart','somD','ontbreekt','kleiner'].includes(t)){
   const d=+mode,m=rand(1000,99999),ds=cijfer(m),s=som(ds),r=m%d;
   if(t==='kleiner')return zin('Kleiner dan '+G(m)+' en deelbaar door '+d)+f(G(m-(r||d)),126);
   if(t==='ontbreekt'){
    const getal=String(d*rand(Math.ceil(1000/d),Math.floor(9999/d))),gat=rand(2,3);
    const opties=list(10).filter(v=>Number(getal.slice(0,gat)+v+getal.slice(gat+1))%d===0);
    return zin('Deelbaar door '+d)+row(getal.slice(0,gat),f(getal[gat],40),getal.slice(gat+1))+
     (opties.length>1?'<div class="j-sol">Ook juist: '+opties.filter(v=>v!==Number(getal[gat])).join(' of ')+'</div>':'');
   }
   const kop=zin('<b>'+G(m)+'</b> delen door '+d);
   if(t==='staart')return kop+regel('Rest',r,78);
   return kop+zin('Cijfersom')+f(ds.join(' + ')+' = '+s,256)+regel('Veelvoud van '+d,s-r,65)+regel('Rest',s+' − '+(s-r)+' = '+r,154);
  }
  if(t==='asB'||t==='omzet'){
   const p=t==='asB'?pick([10,20,25,30,40,50,60,70,75,80,90]):pick([5,10,15,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95]),g=gcd(p,100);
   const x=p*6+30;
   const as=svg(660,86,path('M30 35H630')+list(10).map(j=>path('M'+(60+j*60)+' 33v4')).join('')+
    list(11).map(j=>path('M'+(30+j*60)+' 30v10')+(j===0||j===10?text(30+j*60,69,j/10):
     path('M'+(7+j*60)+' 77h46')+'<g class="j-sol hulp-tienden">'+text(30+j*60,69,dec(j/10),blue)+'</g>')).join('')+path('M'+x+' 4v20m-5 -6l5 6 5 -6'));
   const procent=f(p+' %',72),honderd=breukvak(p,100),kort=breukvak(p/g,100/g),komma=f(dec(p/100),64);
   if(t==='asB')return as+row(komma,'=',honderd,'=',procent,'=',kort);
   const gegeven=mode==='breuk'?breuk(p/g,100/g):mode==='kommagetal'?dec(p/100):p+' %';
   return row(gegeven,'=',honderd)+row('=',mode==='breuk'?komma:kort,'=',mode==='procent'?komma:procent);
  }
  if(t==='verhoudG'){
   const a=rand(1,4),b=pick([2,3,4,5].filter(x=>x!==a)),k=rand(3,9),tot=a+b,g=gcd(a,tot);
   const rooster=svg(600,180,'<g class="hulp-raster" opacity="0.26">'+
    list(21).map(j=>'<path d="M'+j*30+' 0v180" stroke="#b8cbd6" stroke-width="1"/>').join('')+
    list(7).map(j=>'<path d="M0 '+j*30+'h600" stroke="#b8cbd6" stroke-width="1"/>').join('')+
    '</g><g class="j-sol hulp-tabel">'+path('M60 60H540V150H60Z M60 90H540 M60 120H540 M300 60V150 M420 60V150',blue)+
    '</g>'+sol(path('M360 59Q420 5 480 59m-12 -2l12 2 -2 -12',blue)+text(420,24,'× '+k,blue))+
    [['Blauwe kralen',a,a*k],['Gele kralen',b,b*k],['Alle kralen',tot,tot*k]].map((r,y)=>r.map((v,x)=>'<g class="j-sol '+(x?'':'hulp-naam')+'">'+text([180,360,480][x],81+30*y,v,blue)+'</g>').join('')).join(''));
   const schrijf=v=>'<div class="d-volgorde"><span class="j-sol">'+v+'</span></div>';
   return zin('Noor maakt een ketting. De verhouding van blauw tot geel is '+a+' op '+b+'. Ze gebruikt alleen deze twee kleuren en in totaal '+tot*k+' kralen.')+
    rooster+zin('Hoeveel blauwe kralen heeft Noor nodig?')+schrijf('Noor heeft '+a*k+' blauwe kralen nodig.')+
    zin('Wat is de verhouding van het aantal blauwe kralen tot het totale aantal kralen?')+
    '<div class="d-verhouding"><div class="j-sol">'+breuk('blauwe kralen','alle kralen')+' = '+breuk(a*k,tot*k)+' = '+breuk(a/g,tot/g)+'</div></div>';

  }
  if(t==='kansB'||t==='kansP'){
   const tot=pick(t==='kansP'?[5,10,20]:[6,8,10,12]),a=rand(1,tot-1),cols=tot<=10?Math.ceil(tot/2):tot===12?6:5;
   const g=gcd(a,tot);
   const kaarten=shuffle(list(tot)).map((j,k)=>{
    const x=23+k%cols*44,y=24+Math.floor(k/cols)*47;
    return '<g transform="translate('+x+' '+y+')"><rect x="-18" y="-20" width="36" height="40" rx="5" fill="#fff"/>'+
    (j<a?'<path d="M0 -14L4 -5 14 -4 7 3 9 13 0 8 -9 13 -7 3 -14 -4 -4 -5Z" fill="#ffcf64"/>':'<circle r="10" fill="#91d8cc"/>')+'</g>';
   }).join('');
   const lijn=(v,breed='')=>'<span class="d-invul '+breed+'"><span class="j-sol">'+v+'</span></span>';
   const frac=(v,w)=>'<span class="d-fractie"><span><span class="j-sol">'+v+'</span></span><span><span class="j-sol">'+w+'</span></span></span>';
   return '<div class="d-kaarten">'+svg(44*cols+2,Math.ceil(tot/cols)*47,kaarten)+'</div>'+
    '<div class="d-tellen"><span>Met ster '+lijn(a)+'</span><span>In totaal '+lijn(tot)+'</span></div>'+
    '<div class="d-kans">Kans '+frac(a,tot)+(t==='kansP'?' = '+frac(100*a/tot,100)+' = '+lijn(100*a/tot+' %','d-pct'):g>1?' = '+frac(a/g,tot/g):'')+'</div>';
  }
  if(t==='stijg'||t==='daal'){
   const prijs=20*rand(2,18),p=pick([5,10,15,20,25,30,40,50]),na=100+(t==='stijg'?p:-p),bedrag=prijs*na/100;
   return zin('Een jas kost € '+prijs+'. De prijs '+(t==='stijg'?'stijgt':'daalt')+' met '+p+' %.')+
    tabel([['','Oud',t==='stijg'?'Erbij':'Eraf','Nieuw'],['%',f(100,50),f(p,50),f(na,50)],['€',f(prijs,50),f(prijs*p/100,50),f(bedrag,50)]])+regel('Nieuwe prijs','€ '+bedrag,94)+regel('Controle',t==='stijg'?prijs+' + '+prijs*p/100+' = '+bedrag:bedrag+' + '+prijs*p/100+' = '+prijs,162);
  }
  if(t==='terugG'){
   const stap=pick([1,2,3,4,5]),begin=stap*rand(2,3);
   return row(...list(7).map(j=>j<2?'<b style="width:48px">'+G(begin-j*stap)+'</b>':f(G(begin-j*stap),51)));
  }
  if(t==='afstand'){
   const a=rand(2,19),b=rand(1,10);
   return zin('Van '+G(-a)+' tot '+b)+svg(566,64,path('M13 25H553')+list(31).map(j=>{
    const x=13+j*18;
    return path('M'+x+' 19v12')+(j%5===0?text(x,53,G(j-20)):'');
   }).join('')+sol([20-a,20+b].map(j=>'<circle cx="'+(13+j*18)+'" cy="25" r="5" fill="'+blue+'" stroke="'+blue+'"/>').join('')))+row(f(a,54),'+',f(b,54),'=',f(a+b,54));
  }
  if(t==='verschil'){
   const a=-rand(1,20),b=rand(1,18);
   const meter=v=>'<div>'+svg(108,210,text(12,17,'°C')+'<rect x="26" y="6" width="20" height="174" rx="10" fill="#fff"/><rect x="31" y="'+(90-v*4)+'" width="10" height="'+(91+v*4)+'" stroke="none" fill="#b74045"/><circle cx="36" cy="188" r="14" fill="#b74045"/>'+
    list(41).map(j=>path('M47 '+(10+j*4)+'h'+(j%5?5:12))+(j%5?'':text(79,15+j*4,G(20-j)))).join('')) +'</div>';
   return row(meter(a),meter(b))+regel('Verschil',(b-a)+' °C',112);
  }
  if(t==='snede'){
   const d=pick([3,5,7]),start=rand(1,5),l=[2*start,2*start+2,2*start+4].filter(x=>x%d).slice(0,2),r=[d,3*d],m=[2*d,4*d];
   const zijn=(x,ns)=>ns.map((v,j)=>text(x,65+30*j,v,blue)).join('');
   return zin(shuffle([...l,...r,...m]).join('　·　'))+svg(490,153,text(116,17,'Even getallen')+text(369,17,'Veelvouden van '+d)+
    '<ellipse cx="176" cy="86" rx="155" ry="62" stroke="#226c62"/><ellipse cx="314" cy="86" rx="155" ry="62" stroke="#765691"/>'+sol(zijn(99,l)+zijn(245,m)+zijn(391,r)))+f('Even veelvouden van '+d,385);
  }
  const len=t==='mediaan'&&mode==='even'?6:5;
  const ns=shuffle(list(16)).slice(0,len-1).map(j=>j+2);
  ns.push(t==='mediaan'?rand(3,19):len*6-som(ns)%len);
  if(t==='keuzeG'&&som(ns)/len===[...ns].sort((a,b)=>a-b)[2])ns[len-1]+=len;
  const geordend=[...ns].sort((a,b)=>a-b),mid=(geordend[Math.floor(len/2)]+geordend[Math.floor((len-1)/2)])/2,gem=som(ns)/len;
  const reeks=zin(ns.join('　·　'));
  if(t==='gemid')return reeks+f(ns.join(' + ')+' = '+som(ns),320)+f(som(ns)+' : '+len+' = '+dec(gem),255);
  if(t==='mediaan')return reeks+f(geordend.join(' · '),286)+(len%2?'':f('('+geordend[2]+' + '+geordend[3]+') : 2 = '+dec(mid),260))+regel('Mediaan',dec(mid),84);
  const kies=(i+(o.offset||0))%2;
  return zin('Vijf kinderen hebben elk een aantal knikkers.')+reeks+zin(kies?'Welk aantal staat na het ordenen in het midden?':'Hoeveel krijgt elk kind als ze alles eerlijk verdelen?')+
   f(geordend.join(' · '),310)+f('('+ns.join(' + ')+') : '+len+' = '+dec(gem),356)+row(...['Gemiddelde','Mediaan'].map((l,j)=>'<span class="'+(kies===j?'j-mark':'')+'">'+l+' '+f(dec(j?mid:gem),64)+'</span>'));
 }
 return {sets,types,keuzes,breedtes,render};
}
