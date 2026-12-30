const Bovenbouw=(()=>{
const R=eRand,K=eKies;
const fmt=n=>Number(n.toFixed(6)).toString().replace('.',',').replace(/^\d+/,s=>s.replace(/\B(?=(\d{3})+(?!\d))/g,' '));
const gcd=(a,b)=>b?gcd(b,a%b):a;
const breuk=(a,b)=>{const d=gcd(a,b);return b===d?String(a/d):a/d+'/'+b/d};
const reeks=n=>Array.from({length:n},(_,i)=>i+1);
const menu={
 maal:['Hoofdrekenen','Handig maal','Meer oefeningen'],
 deel:['Hoofdrekenen','Handig delen','Meer oefeningen'],
 cijferen:['Gewoon cijferen','Cijferend maal','Staartdeling','Meer oefeningen'],
 rekenrelaties:['Eigenschappen','Deelbaarheid','Gegevens en temperatuur','Meer oefeningen'],
 breuken:['Vermenigvuldigen','Delen','Optellen en aftrekken','Meer oefeningen'],
 komma:['Optellen en aftrekken','Gelijke delen','Via een breuk','Andere kommasommen','Meer oefeningen'],
 percentages:['Omzetten','Vergelijken','Onbekende zoeken','Gewone procenten','Meer oefeningen'],
 schatten:['Kies en verklaar','Zelf schatten','Gewoon afronden','Meer oefeningen'],
 vraagstukken:['In stappen','Per leerjaar','Meer oefeningen']
};
const types={maal:['hoofd','handig'],deel:['hoofd','handig'],cijferen:[null,'product','deling'],rekenrelaties:['regel','deelbaar','data'],breuken:['vlak','breukdeel'],komma:['komma','groepen','factor'],percentages:['omzet','vergelijk','procent'],schatten:['schat','zelf'],vraagstukken:['verhaal']};
const onderwerpen={
 optellen:[['Tot 10 miljard',0,1]],
 aftrekken:[['Tot 10 miljard',0,1]],
 gemengd:[['Vier bewerkingen',0,1,2]],
 maal:[['Tot 10 miljard',0],['Ontbinden en compenseren',1,2]],
 deel:[['Tot 10 miljard',0],['Ontbinden en splitsen',1,2]],
 schatten:[['Tot 10 miljard',0,1]],
 rekenrelaties:[['Rekenvolgorde',0,1]],
 breuken:[['Gemengd + − × :',2],['Vergelijken en ordenen',3,4],['Kans als breuk',5]],
 komma:[['Maal en deel met kommagetallen',0,1,2],['Handig maal en deel',3,4,5,6]],
 percentages:[['Toename en afname',1,2],['Kansen',0,3]],
 vraagstukken:[['Verhoudingen',0,1,2,3],['Afstand, tijd en snelheid',4,5,6,7,8,9],['Geld en interest',10,11,12,13],['Combinaties',14,15]]
};
const routes={};
if(typeof Zesde!=='undefined')for(const [tab,groepen] of Object.entries(onderwerpen)){
 const lijst=menu[tab]??=[tab==='gemengd'?'Optellen en aftrekken':'Gewone oefeningen'];
 const vormen=types[tab]??=[];
 routes[tab]={};
 for(const [naam,...indices] of groepen){
  routes[tab][lijst.length]=indices;
  vormen[lijst.length]='zes';
  lijst.push(naam);
 }
}
const opdrachten={
 hoofd:'Reken in stappen. Schrijf ook je tussenberekeningen op.',
 handig:'Kies de omweg. Schrijf op hoe je de uitkomst aanpast.',
 product:'Cijfer. Noteer de onthoudcijfers en controleer met de omgekeerde bewerking.',
 deling:'Schat en deel. Noteer alle tussenstappen en controleer je antwoord.',
 regel:'Reken handig. Noteer de eigenschap die je gebruikt.',
 deelbaar:'Onderzoek de getallen en leg je antwoord uit.',
 data:'Vul alle tussenstappen en de uitkomst in.',
 vlak:'Kleur de eerste breuk in kolommen. Arceer de tweede in rijen. Bereken het product en vereenvoudig als dat kan.',
 breukdeel:'Verdeel de strook zelf en reken uit.',
 komma:'Zet de komma’s onder elkaar. Vul lege plaatsen aan met nullen en reken uit.',
 groepen:'Vul de gelijke delen, de breuk en de berekening in.',
 factor:'Vervang het kommagetal door een breuk. Reken met de omgekeerde bewerking.',
 omzet:'Kleur het honderdveld en vul de twee andere schrijfwijzen in.',
 vergelijk:'Bereken beide delen. Welke groep heeft het grootste aantal?',
 procent:'Bereken wat ontbreekt. Vul de tussenstappen en de antwoordzin in.',
 schat:'Kies de beste schatting. Leg uit hoe je dat weet.',
 zelf:'Kies handige getallen en schat de uitkomst. Leg je keuze uit.',
 verhaal:'Schrijf zelf twee deelvragen. Noteer de berekeningen en een antwoordzin.'
};
function vraag(c,i){
 if(c.type==='zes')return Zesde.vraag(c,i);
 const {type:t,tab,max:m,keus:k}=c,maal=tab==='maal',op=maal?'×':':';
 const rows=[];
 const kop=v=>rows.push(['kop',v]),lijn=(l,v)=>rows.push(['antwoord',l,String(v)]),zin=v=>rows.push(['zin',v]);
 const fig=(naam,...args)=>rows.push([naam,...args]);
 let a,b,d,x,y,n,r;
 if(t==='hoofd'){
  b=R(2,9);
  const u=k===0?K([10,100,...(m>=100000?[1000]:[]),...(m>=1000000?[10000]:[])]):1;
  const lim=Math.floor(m/b/u);
  a=(k===2?R(2,Math.floor(m/(b+1)/100))*100-1:R(11,lim))*u;
  if(a*b>m||k===1&&a%10===0)return;
  n=a*b;kop(maal?fmt(a)+' × '+b:fmt(n)+' : '+b);
  if(k===0){
   lijn('Kleine som',maal?a/u+' × '+b+' = '+n/u:n/u+' : '+b+' = '+a/u);
   lijn('Grote som',fmt(maal?n/u:a/u)+' × '+fmt(u));
  }else if(k===1){
   x=a-a%10;y=a%10;
   lijn('Splits',maal?fmt(x)+' + '+y:fmt(x*b)+' + '+y*b);
   for(const j of [x,y])lijn('Reken',maal?fmt(j)+' × '+b+' = '+fmt(j*b):fmt(j*b)+' : '+b+' = '+fmt(j));
   lijn('Tel op',fmt(maal?x*b:x)+' + '+(maal?y*b:y));
  }else{
   lijn('Rond af',maal?fmt(a+1)+' × '+b+' = '+fmt(n+b):fmt(n+b)+' : '+b+' = '+fmt(a+1));
   lijn('Correctie',maal?fmt(n+b)+' − '+b:fmt(a+1)+' − 1');
  }
  lijn('Uitkomst',fmt(maal?n:a));
 }else if(t==='handig'){
  b=+c.factor;
  const [basis,f]=({5:[10,2],25:[100,4],50:[100,2],4:[8,2],8:[16,2]})[b]||[b,1];
  a=R(1,Math.floor(m/basis));n=a*basis;
  kop(maal?fmt(a)+' × '+fmt(b):fmt(n)+' : '+fmt(b));
  if(b===4||b===8){
   x=maal?a:n;
   for(let j=0;j<Math.log2(b);j++){
    y=maal?x*2:x/2;lijn(maal?'Verdubbel':'Halveer',fmt(x)+(maal?' × 2 = ':' : 2 = ')+fmt(y));x=y;
   }
  }else{
   lijn('Tussenstap',maal?fmt(a)+' × '+fmt(basis)+' = '+fmt(n):fmt(n)+' : '+fmt(basis)+' = '+fmt(a));
   if(f>1)lijn('Correctie',maal?fmt(n)+' : '+f:fmt(a)+' × '+f);
   else lijn('Controle',maal?fmt(n)+' : '+fmt(b)+' = '+fmt(a):fmt(a)+' × '+fmt(b)+' = '+fmt(n));
  }
  lijn('Uitkomst',fmt(maal?a*b:a*f));
 }else if(t==='product'){
  b=k===0?R(2,9):R(12,49);a=R(10**(c.cijfers-1),Math.min(10**c.cijfers-1,Math.floor(9999/b)));
  if(!(b%10)||a*b>9999)return;
  const deel=[];let keer=0;
  for(const [j,v] of [...String(b)].reverse().entries()){
   let rest=0;const geheugen=[];
   for(const [l,char] of [...String(a)].reverse().entries()){
    rest=Math.floor((+char*v+rest)/10);
    if(l<String(a).length-1&&rest){geheugen[l+1+j]=rest;keer++;}
   }
   deel.push([geheugen,a*v*10**j]);
  }
  if(c.wissel!=='Vrij'&&keer!==Number(c.wissel))return;
  if(c.wissel===0&&deel.length===2&&reeks(4).some(i=>deel.reduce((s,v)=>s+Math.floor(v[1]/10**(i-1))%10,0)>=10))return;
  kop(fmt(a)+' × '+b);const rond=a>=1000?100:10;const sch=Math.round(a/rond)*rond;lijn('Schatting',fmt(sch)+' × '+b+' = '+fmt(sch*b));fig('product',a,b,deel);lijn('Controle',fmt(a*b)+' : '+b+' = '+fmt(a));
 }else if(t==='deling'){
  b=+c.deler|| (k?R(11,29):R(2,9));
  n=c.nul?R(1,3)*100+R(1,9):R(11,Math.min(999,Math.floor(9999/b)-1));
  if(!c.nul&&String(n).includes('0'))return;
  r=c.rest?R(1,b-1):0;a=n*b+r;if(a>9999)return;
  kop(fmt(a)+' : '+b);
  const q=Math.round(n/10)*10;lijn('Schatting',fmt(q*b)+' : '+b+' = '+q);
  fig('deling',a,b,n,r);lijn('Controle',n+' × '+b+(r?' + '+r:'')+' = '+fmt(a));
 }else if(t==='regel'){
  a=R(11,48);b=R(2,9);d=R(2,8);
  if(k===0){kop(a+' + '+b+' × '+d+' = '+(a+b)*d);lijn('Met haakjes','('+a+' + '+b+') × '+d);lijn('Eerst',a+' + '+b+' = '+(a+b));}
  if(k===1){kop(a+' + '+b+' + '+(100-a));lijn('Herschik',a+' + '+(100-a)+' + '+b);lijn('Eigenschap','Wisselen');lijn('Som',100+b);}
  if(k===2){kop('('+a+' × '+b+') × '+d);lijn('Groepeer',a+' × ('+b+' × '+d+')');lijn('Eigenschap','Schakelen');lijn('Product',a*b*d);}
  if(k===3){kop(a+' × ('+b+' + '+d+')');lijn('Werk uit',a+' × '+b+' + '+a+' × '+d);lijn('Eigenschap','Verdelen');lijn('Product',a*(b+d));}
 }else if(t==='deelbaar'){
  if(k===0){
   b=+c.door;a=R(101,9999);if(R(0,1))a-=a%b;
   const som=[...String(a)].reduce((s,v)=>s+Number(v),0);
   kop('Is '+fmt(a)+' deelbaar door '+b+'?');
   lijn('Onderzoek',b===3||b===9?'Som van de cijfers = '+som:b===4||b===25?'Laatste twee cijfers: '+String(a).slice(-2):'Laatste cijfer: '+a%10);
   lijn('Besluit',a%b?'Nee, rest '+a%b:'Ja, rest 0');
   lijn('Controle',Math.floor(a/b)+' × '+b+' + '+a%b+' = '+fmt(a));
  }else{
   const f=R(2,6);a=R(2,6)*f;b=R(2,7)*f;if(a===b)return;
   d=gcd(a,b);n=a*b/d;kop((k===1?'kgv':'ggd')+' van '+a+' en '+b);
   const delers=j=>reeks(j).filter(v=>j%v===0);
   for(const j of [a,b])lijn((k===1?'Veelvouden van ':'Delers van ')+j,(k===1?reeks(n/j).map(v=>v*j):delers(j)).join(', '));
   if(k===2)lijn('Gemeenschappelijk',delers(d).join(', '));
   lijn(k===1?'kgv':'ggd',k===1?n:d);
  }
 }else if(t==='data'){
  if(k===2){a=R(1,18);b=R(1,23);kop('Van −'+a+' °C naar '+b+' °C');lijn('Tot 0 °C',a+' °C');lijn('Vanaf 0 °C',b+' °C');lijn('Verschil',a+' + '+b+' = '+(a+b)+' °C');}
  else{
   const lijst=reeks(+c.lengte).map(()=>R(2,41)),l=lijst.length;
   n=lijst.reduce((s,v)=>s+v,0);if(!k&&n%l)return;
   kop(lijst.join('     '));if(k){lijst.sort((x,y)=>x-y);lijn('Van klein naar groot',lijst.join('   '));}
   if(!k){lijn('Som van de getallen',lijst.join(' + ')+' = '+n);lijn('Gemiddelde',n+' : '+l+' = '+n/l);}
   else{const j=l>>1;lijn('Mediaan',l%2?lijst[j]:'('+lijst[j-1]+' + '+lijst[j]+') : 2 = '+fmt((lijst[j-1]+lijst[j])/2));}
  }
 }else if(t==='vlak'){
  b=R(3,8);d=R(3,8);a=R(1,b-1);x=R(1,d-1);
  if(gcd(a,b)>1||gcd(x,d)>1)return;
  const u=gcd(a,d),v=gcd(x,b);
  if(c.schrap&&u*v===1)return;
  fig('vlak',a,b,x,d);
  if(c.lees)fig('leesbreuk',a,b,x,d);
  if(c.tussen)lijn('Teller en noemer',a+' × '+x+' = '+a*x+'     en     '+b+' × '+d+' = '+b*d);
  fig('breukproduct',a*x,b*d,u*v);
 }else if(t==='breukdeel'){
  b=R(2,9);d=R(2,6);a=k===0?R(1,b-1):k===1?R(2,5):1;
  if(k===2){b=R(2,6);d=b*R(2,Math.min(6,Math.floor(20/b)));}
  const schaal=k===0?d/gcd(a,d):1;
  if(c.beeld&&b*schaal>24)return;
  const links=k===1?String(a):a+'/'+b,rechts=k===0?String(d):'1/'+d;
  const uit=breuk(a*(k===0?1:d),(k===1?1:b)*(k===0?d:1));
  kop(links+' : '+rechts);
  if(c.beeld)fig('strook',a,k===1?1:b,d,k);
  if(k===0){
   const t=a*schaal,n=b*schaal;
   lijn('Tussenstap',(schaal>1?t+'/'+n+' : '+d+' = ':'')+'('+t+' : '+d+')/'+n);
   lijn('Quotiënt',(t/d)+'/'+n+((t/d)+'/'+n===uit?'':' = '+uit));
  }else lijn('Vermenigvuldig',links+' × '+d+'/1 = '+links+' × '+d+(k===2?' = '+d+'/'+b:''));
  if(k!==0)lijn('Quotiënt',uit);
  if(c.controle){
   const [t,n=1]=uit.split('/').map(Number);
   const product=k===0?t*d+'/'+n:t+'/'+(n*d);
   lijn('Controle',uit+' × '+rechts+' = '+product+(product===links?'':' = '+links));
  }
 }else if(t==='komma'){
  const p=+c.precisie,s=10**p,min=k===1||k===2&&i%2;
  a=R(s,19*s);b=R(1,9*s);const kortA=c.verschil&&p>1&&!min;
  const kortB=c.verschil&&p>1&&min;
  if(kortA){a-=a%10;if(!(b%10))return;}
  if(kortB){b-=b%10;if(!b||!(a%10))return;}
  if(min&&b>=a)return;
  const brug=reeks(p+1).some(j=>{const f=10**j;return min?a%f<b%f:a%f+b%f>=f});
  if(c.brug!=='Beide'&&brug!==(c.brug==='Met brug'))return;
  n=min?a-b:a+b;
  const f=(v,l)=> (v/s).toFixed(l).replace('.',',');
  kop(f(a,kortA?p-1:p)+(min?' − ':' + ')+f(b,kortB?p-1:p));
  if(c.rooster)fig('komma',f(a,p),f(b,p),f(n,p),p,min);
  else lijn('Gelijke precisie',f(a,p)+(min?' − ':' + ')+f(b,p));
  lijn('Uitkomst',f(n,p));
 }else if(t==='groepen'){
  a=R(2,6);d=10**+c.precisie;b=R(1,Math.min(999,d*2-1));if(b%10===0)return;
  const v=fmt(b/d),totaal=fmt(a*b/d);
  kop(k?totaal+' : '+a:a+' × '+v);fig('groep',a,v,totaal,k);
  lijn('Als breuk',k?a*b+'/'+d+' : '+a:a+' × '+b+'/'+d);
  const rang=['','t','h','d'][+c.precisie];
  lijn('Berekening',k?a*b+' '+rang+' : '+a+' = '+b+' '+rang:a+' × '+b+' '+rang+' = '+a*b+' '+rang);
  lijn('Kommagetal',k?v:totaal);
 }else if(t==='factor'){
  d=Number(c.factor);a=R(2,99);
  kop(a+(k?' : ':' × ')+fmt(1/d));lijn('Als breuk','1/'+fmt(d));
  lijn('Omgekeerd',a+(k?' × ':' : ')+fmt(d));lijn('Uitkomst',fmt(k?a*d:a/d));
 }else if(t==='omzet'){
  a=K([5,10,15,20,25,30,35,40,45,50,55,60,65,70,75,80,85,90,95]);
  const vormen=[breuk(a,100),fmt(a/100),a+' %'];kop(vormen[k]);fig('veld',a);
  vormen.forEach((v,j)=>{if(j!==k)lijn(['Breuk','Kommagetal','Percentage'][j],v)});
 }else if(t==='vergelijk'){
  a=R(2,8)*20;b=R(2,8)*20;x=R(2,9)*5;y=R(2,9)*5;if(a===b||x===y)return;
  const eerste=a*x/100,tweede=b*y/100;
  zin('In groep A fietst '+x+' % van de '+a+' kinderen naar school.');
  zin('In groep B fietst '+y+' % van de '+b+' kinderen naar school.');
  lijn('Groep A',a+' × '+x+' : 100 = '+eerste);lijn('Groep B',b+' × '+y+' : 100 = '+tweede);
  lijn('Vergelijk',eerste===tweede?'Evenveel fietsers':(eerste>tweede?'A':'B')+' heeft '+Math.abs(eerste-tweede)+' fietsers meer.');
 }else if(t==='procent'){
  a=K([10,20,25,40,50,60,75,80,90]);b=R(2,24);x=a*b;n=b*100;
  zin(['Van de '+fmt(n)+' tickets is '+a+' % verkocht. Hoeveel tickets zijn dat?',x+' tickets zijn verkocht. Dat is '+a+' %. Hoeveel tickets waren er?',x+' van de '+fmt(n)+' tickets zijn verkocht. Hoeveel procent is dat?'][k]);
  const u=gcd(a,100),p=a/u,q=100/u;
  if(c.tabel){
   fig('tabel',a,b,k);
   lijn('Berekening',[n+' : 100 × '+a+' = '+x,x+' : '+a+' × 100 = '+n,x+' : ('+n+' : 100) = '+a][k]);
  }else{
   lijn('Als breuk',k===2?x+'/'+n+' = '+p+'/'+q:a+' % = '+p+'/'+q);
   lijn('Berekening',[n+' : '+q+' × '+p+' = '+x,x+' : '+p+' × '+q+' = '+n,p+' × 100 : '+q+' = '+a][k]);
  }
  lijn('Antwoord',['Er zijn '+x+' tickets verkocht.','Er waren '+fmt(n)+' tickets.',a+' % van de tickets is verkocht.'][k]);
 }else if(t==='schat'||t==='zelf'){
  const s=['+','−','×',':'][k],f=c.decimaal?100:1;
  if(c.compenseer){
   const links=R(14,32)*10,rechts=R(3,9),u=R(1,4);
   const v=k<2?rechts*10:rechts;
   const eerste=k<2?links-u:k===2?links*2+u:links*rechts*2+u;
   const tweede=k<2?v+(k===0?u:-u)+1:k===2?v:2*v;
   const doel=[links+v,links-v,links*2*v,links][k]/f;
   kop(fmt(eerste/f)+' '+s+' '+fmt(k<2?tweede/f:tweede));
   if(t==='schat'){
    const mogelijkheden=[doel/2,doel,doel*2],j=R(0,2);
    [mogelijkheden[1],mogelijkheden[j]]=[mogelijkheden[j],mogelijkheden[1]];
    zin(mogelijkheden.map((v,l)=>'ABC'[l]+'.  '+fmt(v)).join('            '));
    lijn('Mijn keuze','ABC'[j]+'   ('+fmt(doel)+')');
   }
   lijn('Mogelijke schatting',fmt((k===3?links*rechts:links)/f)+' '+s+' '+fmt(k<2?v/f:k===2?2*v:v)+' = '+fmt(doel));
   lijn('Waarom?',['Ik rond de ene term naar boven en de andere naar beneden.','Ik verhoog beide getallen bijna evenveel.','Ik halveer ongeveer de eerste factor en verdubbel de tweede.','Ik halveer beide getallen en rond het deeltal af.'][k]);
  }else{
  b=k<2?R(2,12)*10:R(3,9);x=R(14,32)*10;a=k===3?x*b:x;
  y=a+K([-3,-2,2,3]);d=k<2?b+K([-3,-2,2,3]):b;
  const v=k<2?b/f:b;
  n=[a+b,a-b,a*b,x][k]/f;
  kop(fmt(y/f)+' '+s+' '+fmt(k<2?d/f:d));
  if(t==='schat'){
   const opties=[n,2*n,n/2];const j=R(0,2);[opties[0],opties[j]]=[opties[j],opties[0]];
   zin(opties.map((v,l)=>'ABC'[l]+'.  '+fmt(v)).join('            '));
   lijn('Mijn keuze','ABC'[j]+'   ('+fmt(n)+')');
  }
  lijn('Mogelijke schatting',fmt(a/f)+' '+s+' '+fmt(v)+' = '+fmt(n));
  lijn('Waarom?',k===3?'Ik kies een dichtbij gelegen veelvoud van '+b+'.':'Ik rond af naar getallen waarmee ik makkelijk reken.');
  }
 }else{
  a=R(3,9);b=R(12,46);d=R(3,b-1);n=a*b;
  const verhaal=[
   ['Een school koopt '+a+' dozen met elk '+b+' potloden.',d+' potloden zijn kapot. Hoeveel zijn er bruikbaar?','Hoeveel potloden zijn er in totaal?','Hoeveel potloden zijn heel?',n+' − '+d+' = '+(n-d),'Er zijn '+(n-d)+' bruikbare potloden.'],
   ['Een bakker verdeelt '+a+' zakken van '+b+' kg meel gelijk over '+a+' dagen.','Hij voegt elke dag nog '+d+' kg toe. Hoeveel meel gebruikt hij per dag?','Hoeveel kg meel zit er in alle zakken?','Hoeveel kg gebruikt hij op één dag?',n+' : '+a+' + '+d+' = '+(b+d),'Hij gebruikt '+(b+d)+' kg per dag.'],
   ['Voor de bus betalen '+a+' groepen elk '+b+' euro.','De school betaalt nog '+d+' euro. Hoeveel kost de rit in totaal?','Hoeveel betalen de groepen samen?','Wat kost de rit met de bijdrage van de school?',n+' + '+d+' = '+(n+d),'De rit kost '+(n+d)+' euro.'],
   ['Voor '+a+' teams zijn er '+n+' flesjes water. Elk team krijgt evenveel.','Elk team drinkt '+d+' flesjes leeg. Hoeveel blijven er per team over?','Hoeveel flesjes krijgt elk team?','Hoeveel blijven er over per team?',b+' − '+d+' = '+(b-d),'Er blijven '+(b-d)+' flesjes per team over.']
  ][k];
  zin(verhaal[0]);zin(verhaal[1]);lijn('Deelvraag 1',verhaal[2]);const eerste=k===3?n+' : '+a+' = '+b:a+' × '+b+' = '+n;
  const ander=k===3?a+' × '+b+' = '+n:b+' × '+a+' = '+n;
  const ook=[d+' + '+(n-d)+' = '+n,b+' + '+d+' = '+(b+d),d+' + '+n+' = '+(n+d),d+' + '+(b-d)+' = '+b][k];
  lijn('Bewerking',eerste+'   of   '+ander);
  lijn('Deelvraag 2',verhaal[3]);lijn('Bewerking',verhaal[4]+'   of   '+ook);lijn('Antwoord',verhaal[5]);
 }
 return {rows,key:t==='vlak'?rows[0].join('|'):rows.slice(0,rows[0][0]==='zin'?2:1).map(v=>v[1]).join('|')};
}
const meet=typeof document==='undefined'?null:document.createElement('canvas').getContext('2d');
if(meet)meet.font='17px Arial';
function zinsregels(zin,breedte){
 if(meet&&meet.measureText(zin).width<=breedte)return [zin];
 const regels=[];
 let regel='';
 for(const woord of zin.split(/\s+/)){
  const tekst=regel?regel+' '+woord:woord;
  if(regel&&(meet?meet.measureText(tekst).width:tekst.length*9)>breedte){
   regels.push(regel);regel=woord;
  }else regel=tekst;
 }
 return [...regels,regel];
}
function teken(c,o,show,voorbeeld){
 const items=[],breed=c.breed||['deelbaar','verhaal','procent','vergelijk','schat','zelf','data'].includes(c.type),w=breed?660:330;
 const inkt='#203e58',blauw='#0066b2';
 let h=14;
 const tekst=(x,y,s,size=17,mid=false,k=inkt)=>items.push(['t',x,y,String(s),size,mid,k]);
 const ant=(x,y,v,size=17)=>{if(show)tekst(x,y,v,size,true,blauw)};
 const box=(x,y,l,b,k='#ffffff',r=false)=>items.push([r?'vak':'cel',x,y,l,b,k,'#abc5d4']);
 const lijn=(x,y,l,b=0)=>items.push(['l',x,y,x+l,y+b,inkt,1.5]);
 const fit=(str,l,n=17)=>Math.min(n,l/(String(str).length*.55));
 const cel=(x,y,l,b,v,vast=false,bg='#ffffff')=>{box(x,y,l,b,bg);(vast?((u,z,s,size)=>tekst(u,z,s,size,true)):ant)(x+l/2,y+b/2+6,v,fit(v,l-6))};
 function rang(x,l,n,verhoog=true){
  for(let j=0;j<n;j++){
   const r=n-1-j;
   cel(x+l*j,h-(verhoog?0:26),l,26,'ETHD'[r],true,['#ffefb6','#cdebdc','#d5e7ff','#f8d8e6'][r]);
  }
  if(verhoog)h+=26;
 }
 // Dezelfde breukstrepen, schrijfhoogte en witruimte in de preview en op papier.
 function breukregel(str,x,y,ruimte,groot,kleur){
  const delen=str.split(/(\d+\/\d+)/).filter(Boolean).map(s=>{
   const paar=/^\d+\/\d+$/.test(s)?s.split('/'):null;
   return {s,paar,eenheden:paar?Math.max(...paar.map(v=>v.length))*.61+1.15:s.length*.61};
  });
  const totaal=delen.reduce((n,t)=>n+t.eenheden,0),maat=Math.min(groot,ruimte/totaal);
  let links=x+(ruimte-totaal*maat)/2;
  for(const {s,paar,eenheden} of delen){
   const l=maat*eenheden,mid=links+l/2;
   if(paar){
    tekst(mid,y-5,paar[0],maat,true,kleur);
    items.push(['l',links+4,y,links+l-4,y,kleur,1.55]);
    tekst(mid,y+maat+1,paar[1],maat,true,kleur);
   }else tekst(mid,y+maat*.34,s,maat,true,kleur);
   links+=l;
  }
 }
 for(const [soort,a,b,d,e,f] of c.kort&&!show?[o.rows[0],o.rows.at(-1)]:o.rows){
  if(c.type==='zes'&&soort==='kop'&&/\d+\/\d+/.test(a)){
   breukregel(a,16,h+38,w-32,24,inkt);h+=86;continue;
  }
  if((c.type==='zes'||c.type==='breukdeel'&&a==='Controle')&&soort==='antwoord'&&(/\d+\/\d+/.test(b)||c.tab==='breuken'&&a==='Uitkomst')){
   const links=breed?150:16;
   if(breed)tekst(17,h+37,a,16);
   else{tekst(16,h+13,a,14);h+=19;}
   box(links,h,w-links-16,62,'#ffffff',true);
   if(show)breukregel(b,links+6,h+31,w-links-28,18,blauw);
   h+=73;continue;
  }
  if(soort==='verhouding'){
   for(const [j,label] of [a,b].entries()){
    cel(19,h,134,41,label,true,'#edf6fc');cel(153,h,110,41,j?f[0]:d,true);
    box(293,h,194,30,'#ffffff',true);ant(390,h+21,f[2+j],16);
    lijn(272,h+36,235);lijn(497,h+30,10,6);lijn(497,h+42,10,-6);
    cel(518,h,123,41,j?f[1]:e,!j);h+=48;
   }
  }
  if(soort==='kop'){box(12,h,w-24,36,'#e1f4ef',true);tekst(22,h+24,a,fit(a,w-45,19));h+=47;}
  if(soort==='zin'){
   for(const regel of zinsregels(a,w-44)){tekst(18,h+20,regel,17);h+=24;}
   h+=6;
  }
  if(soort==='antwoord'){
   if(breed){
    const l=Math.max(128,Math.ceil(a.length*8.6)+24);
    tekst(17,h+24,a,16);box(l,h,w-l-16,36,'#ffffff',true);ant((l+w-16)/2,h+24,b,fit(b,w-l-30));h+=46;
   }else if(a.length<=12&&b.length<16&&!(c.type==='zes'&&o.rows[1]?.[1]==='Kleine bewerking')){
    tekst(14,h+23,a,15);box(125,h,188,34,'#ffffff',true);ant(219,h+23,b);h+=45;
   }else{
    tekst(16,h+13,a,14);box(16,h+18,298,35,'#ffffff',true);ant(165,h+41,b,fit(b,284));h+=63;
   }
  }
  if(soort==='product'){
   const onthouden=c.wissel!==0,aantal=String(a*b).length,l=34,x=c.stijl===1&&onthouden?38:(w-aantal*l)/2+10;
   if(c.stijl===1){
    rang(x,l,aantal);
   }
   if(c.stijl===1&&onthouden){
    tekst(193,h+17,'Onthouden',14);
    d.forEach(([g],j)=>{
     for(let v=0;v<3;v++)cel(194+v*34,h+25+31*j,34,30,g[3-v+j]||'');
    });
   }
   function rij(v,vast,klein=false){
    const r=klein&&c.stijl!==2?24:32;
    for(let j=0;j<aantal;j++)cel(x+j*l,h,l,r,klein?v[aantal-1-j]||'':String(v).padStart(aantal)[j],vast,'#ffffff');
    h+=r;
   }
   if(onthouden&&c.stijl!==1)for(const [geheugen] of d)rij(geheugen,false,true);
   rij(a,!c.leeg);tekst(x-18,h+22,'×');rij(b,!c.leeg);lijn(x-4,h,l*aantal+8);
   if(d.length>1){
    rij(d[0][1],false);tekst(x-18,h+22,'+');rij(d[1][1],false);lijn(x-4,h,l*aantal+8);
   }
   rij(a*b,false);h+=13;
  }
  if(soort==='deling'){
   const cijfers=String(a),l=30,x=35;
   const zet=(v,j,vast=false)=>{
    for(let u=0;u<=(c.stijl===2?cijfers.length-1:j);u++)cel(x+l*u,h,l,28,String(v).padStart(j+1)[u]||'',vast);
    h+=28;
   };
   if(c.stijl===1)rang(x,l,cijfers.length);
   const rechts=x+l*cijfers.length+12;
   if(c.leeg)cel(rechts+9,h,68,27,b);else tekst(rechts+12,h+20,b,18);lijn(rechts,h,0,c.stijl===1?90:64);lijn(rechts,h+28,132);
   if(c.stijl===1){
    const y=h;h+=31;rang(rechts+6,l,String(d).length);h=y;
   }
   [...String(d)].forEach((v,j)=>cel(rechts+6+j*l,h+(c.stijl===1?57:31),l,30,v));
   zet(a,cijfers.length-1,!c.leeg);
   let rest=0,gestart=false;
   for(const [j,v] of [...cijfers].entries()){
    const deel=rest*10+Number(v),digit=Math.floor(deel/b);
    rest=deel%b;
    if(!gestart&&!digit)continue;
    if(gestart)zet(deel,j);
    tekst(12,h+20,'−');zet(digit*b,j);lijn(x-4,h,l*(j+1)+7);gestart=true;
   }
   zet(rest,cijfers.length-1);h+=14;
  }
  if(soort==='komma'){
   const j=3+e,breedte=(j-1)*36+14,x=(w-breedte)/2+8;
   const plaats=i=>x+i*36-(i>2?22:0),maat=i=>i===2?14:36;
   const boven=a.padStart(j),onder=b.padStart(j),onthoud=[];
   let overdracht=0;
   for(let i=j-1;i>=0;i--){
    if(i===2)continue;
    const een=Number(boven[i]),twee=Number(onder[i]);
    if(f){
     const leen=een-overdracht<twee?1:0;
     if(leen||overdracht)onthoud[i]=een-overdracht+10*leen;
     overdracht=leen;
    }else{
     if(overdracht)onthoud[i]=overdracht;
     overdracht=Math.floor((een+twee+overdracht)/10);
    }
   }
   const rr=f&&c.brug!=='Zonder brug'?CijferNotatie.rangen(+a.replace(',',''),+b.replace(',',''),c.notatie):[];
   const rang=i=>i===2?null:rr[j-1-i-(i<2?1:0)];
   [...'TE,thd'.slice(0,j)].forEach((v,i)=>{
    cel(plaats(i),h,maat(i),28,v,true,'#e9f4f9');
    if(c.brug!=='Zonder brug'){
     const r=rang(i);
     cel(plaats(i),h+28,maat(i),25,r?.onder?'':r?.boven??onthoud[i]??'',false,'#ffffff');
     if(r?.onder){ant(plaats(i)+18,h+39,'10',11);ant(plaats(i)+18,h+51,r.onder,11)}
    }
   });
   h+=c.brug==='Zonder brug'?28:53;
   [boven,onder,d.padStart(j)].forEach((v,i)=>{
    if(i===1)tekst(x-20,h+23,f?'−':'+');
    [...v].forEach((z,r)=>cel(plaats(r),h,maat(r),34,z,z===','));
    if(!i&&show)for(let k=0;k<j;k++){
     const r=rang(k),mx=plaats(k)+maat(k)/2;
     if(r?.streep)items.push(['l',mx-8,h+8,mx+8,h+25,inkt,2]);
    }
    h+=34;
   });
   items.push(['l',x-4,h-34,x+breedte+4,h-34,inkt,3.2]);h+=12;
  }
  if(soort==='vlak'){
   // Houd naast elke teller en noemer plaats vrij voor de nieuwe getallen.
   for(const [x,t,n] of [[92,a,b],[238,d,e]]){
    tekst(x,h+33,t,26,true);lijn(x-23,h+43,46);tekst(x,h+72,n,26,true);
   }
   tekst(w/2,h+51,'×',26,true);h+=98;
  }
  if(soort==='leesbreuk'){
   tekst(16,h+36,'Ik lees',16);box(96,h,218,62,'#ffffff',true);
   if(show){
    for(const [x,t,n] of [[150,a,b],[260,d,e]]){
     ant(x,h+23,t,19);ant(x,h+52,n,19);
     items.push(['l',x-20,h+30,x+20,h+30,blauw,1.6]);
    }
    ant(205,h+37,'van',17);
   }
   h+=73;
  }
  if(soort==='breukproduct'){
   tekst(16,h+36,'Product',16);box(96,h,218,62,'#ffffff',true);
   if(show){
    const uitkomst=(x,t,n)=>{
     ant(x,h+23,t,19);ant(x,h+52,n,19);
     items.push(['l',x-20,h+30,x+20,h+30,blauw,1.6]);
    };
    uitkomst(d===1?205:150,a,b);
    if(d>1){ant(205,h+37,'=',19);uitkomst(260,a/d,b/d);}
   }
   h+=73;
  }
  if(soort==='vlak'||soort==='veld'){
   const veld=soort==='veld',cols=veld?10:b,rijen=veld?10:e,l=veld?19:Math.min(38,148/rijen,274/cols);
   const marge=veld?0:(148-rijen*l)/2;h+=marge;
   for(let i=0;i<rijen;i++)for(let j=0;j<cols;j++){
    const x=(w-cols*l)/2+j*l,y=h+i*l;
    box(x,y,l,l,show&&(veld?i*10+j<a:j<a)?'#abddeb':'#ffffff');
    if(show&&!veld&&i<d){lijn(x+2,y+l-2,l-4,4-l);lijn(x+2,y+l/2,l/2-2,2-l/2);}
   }h+=rijen*l+13+marge;
  }
  if(soort==='groep'){
   for(let j=0;j<a;j++)cel(15+j*300/a,h,300/a,41,b,!e);
   h+=51;tekst(20,h+18,'Samen',15);cel(112,h,148,32,d,!!e);h+=46;
  }
  if(soort==='strook'){
   const strips=e===1?a:1,width=292;
   const vakken=e===0?b*d/gcd(a,d):d;
   const gevuld=e===0?a*d/gcd(a,d):e===1?d:d/b;
   const perGroep=e===0?gevuld/d:1;
   for(let j=0;j<strips;j++){
    const l=width/vakken;
    box(18,h,width,32);
    if(show){
     for(let v=0;v<vakken;v++){
      const groep=Math.floor(v/perGroep);
      box(18+v*l,h,l,32,v<gevuld?(groep%2?'#b9ebd3':'#b3d9fa'):'#ffffff');
     }
     for(let v=perGroep;v<gevuld;v+=perGroep)lijn(18+l*v,h,0,32);
     if(e===2)for(let v=gevuld;v<vakken;v+=gevuld)lijn(18+l*v,h,0,32);
    }h+=42;
   }
   h+=6;
  }
  if(soort==='tabel'){
   const getallen=d===1?[a,1,100]:[100,1,a];
   const bewerkingen=d===2?[': 100','× '+a]:[': '+getallen[0],'× '+getallen[2]];
   for(let j=0;j<2;j++){
    const x=267+j*150;box(x-42,h,84,29,'#ffffff',true);ant(x,h+20,bewerkingen[j],16);
    lijn(x-65,h+36,130);lijn(x+55,h+30,10,6);lijn(x+55,h+42,10,-6);
   }
   h+=49;
   for(const [i,titel] of ['Procent','Tickets'].entries()){
    cel(19,h,148,40,titel,true,'#edf6fc');
    getallen.forEach((v,j)=>cel(167+152*j,h,152,40,i?fmt(v*b):v+' %',j===0||j===2&&(i===1?d===2:d!==2)));
    h+=40;
   }h+=12;
  }
 }
 return {items,w,h:h+3,voorbeeld};
}
const keuzes={
 hoofd:['Strategie','Ronde getallen','Splitsen','Compenseren'],
 product:['Tweede factor','Eén cijfer','Twee cijfers'],
 deling:['Deler','Eén cijfer','Twee cijfers'],
 regel:['Opdracht','Zelf haakjes plaatsen','Wisselen','Schakelen','Verdelen'],
 deelbaar:['Opdracht','Deelbaarheid en rest','Kleinste gemeenschappelijke veelvoud','Grootste gemeenschappelijke deler'],
 data:['Opdracht','Gemiddelde','Mediaan','Temperatuur over nul'],
 komma:['Bewerking','Optellen','Aftrekken','Optellen en aftrekken'],
 groepen:['Bewerking','Vermenigvuldigen','Verdelen'],
 factor:['Bewerking','Vermenigvuldigen','Delen'],
 omzet:['Wat geef je op?','Breuk','Kommagetal','Percentage'],
 procent:['Wat ontbreekt?','Deel','Geheel','Percentage'],
 schat:['Bewerking','Optellen','Aftrekken','Vermenigvuldigen','Delen'],
 verhaal:['Situatie','Schoolmateriaal','Bij de bakker','Busuitstap','Sportdag']
};
keuzes.zelf=keuzes.schat;
const maalVormen=[
 ['vlak','Breuk × breuk met rooster'],
 ['van-getal','Breuk van een getal in stappen','Bereken de breuk van het getal. Noteer je tussenstappen.','2/3 van 18','18 : 3 = 6','2 × 6 = 12'],
 ['breuk-maal-getal','Breuk × geheel getal','Vermenigvuldig de breuk met het getal.','3/4 × 20','20 : 4 = 5','3 × 5 = 15'],
 ['getal-maal-breuk','Geheel getal × breuk','Bereken het product. Vereenvoudig als dat kan.','4 × 3/8','12/8 = 3/2','1 en 1/2'],
 ['gemengd-vermenigvuldigen','Maaloefeningen door elkaar','Bereken de producten. Vereenvoudig als dat kan.','3 × 2/9','6/9','2/3'],
 ['verbinden','Verbind met het juiste product','Verbind elke oefening met het juiste product.','3/5 × 20','20 : 5 = 4','3 × 4 = 12'],
 ['vraagstukken','Vraagstukken met schema','Teken het verdeelschema. Omring de juiste delen. Bereken en schrijf een antwoordzin.','Van 24 kralen is 3/4 geel. Hoeveel kralen zijn geel?','24 : 4 = 6','3 × 6 = 18 gele kralen'],
 ['kort','Korte oefeningen op één lijn']
];
function formulier(form,tab,t,titel,indices,maal='vlak'){
 const veld=id=>form.querySelector('[data-b="'+id+'"]'),val=id=>veld(id)?.value;
 const voeg=html=>form.insertAdjacentHTML('beforeend',html);
 function lijst(id,label,opties){
  voeg('<label>'+label+'<select data-b="'+id+'">'+opties.map(v=>'<option value="'+(Array.isArray(v)?v[0]:v)+'">'+(Array.isArray(v)?v[1]:v)+'</option>').join('')+'</select></label>');
 }
 const vink=(id,label,ja=false)=>voeg('<label class="e-vb"><input data-b="'+id+'" type="checkbox" '+(ja?'checked':'')+'> '+label+'</label>');
 if(t==='vlak'){
  lijst('maalvorm','Wat wil je vermenigvuldigen?',maalVormen.map(([id,label])=>[id,label]));
  const select=veld('maalvorm');select.value=maal;
  select.onchange=e=>{
   e.stopPropagation();
   const aantal=val('aantal');
   form.onchange=null;form.replaceChildren();
   formulier(form,tab,t,titel,indices,select.value);
   if(aantal&&veld('aantal'))veld('aantal').value=aantal;
  };
  if(maal==='kort'){
   const ids=DerdeGraad.lessen.flatMap((l,i)=>l.tab==='breuken'&&l.naam.includes('×')?[i]:[]);
   form.append(DerdeGraad.paneel(ids));return;
  }
  if(maal!=='vlak'){
   const [variant,,zin,som,stap,antwoord]=maalVormen.find(v=>v[0]===maal);
   const rows=variant==='vraagstukken'?[['zin','Van 24 kralen is drie vierde geel.'],['zin','Hoeveel kralen zijn geel?']]:[['kop',som]];
   rows.push(['antwoord','Eerst',stap],['antwoord','Daarna',antwoord]);
   const demo=teken({type:'zes',tab:'breuken'},{rows},true,false);
   if(variant==='vraagstukken'){
    for(const item of demo.items.slice(2))item[2]+=144;
    for(const item of VerdeelSchema.breuk({n:3,d:4,geheel:24,deelPerBreuk:6})){
     item[1]+=15;item[2]+=74;
     if(item[0]==='l'){item[3]+=15;item[4]+=74;}
     demo.items.push(item);
    }
    demo.h+=144;
   }
   voeg('<div class="t-proef"><div class="kaart-titel">Voorbeeld met oplossing</div><div class="e-demo">'+eSvg(demo)+'</div><small>Blauw vullen de leerlingen zelf in.</small></div>');
   if(variant!=='verbinden')lijst('aantal','Aantal oefeningen',[1,2,3,4,5,6,8,10,12]);
   else voeg('<p>Een verbindpuzzel met acht oefeningen en vier uitkomsten.</p>');
   if(veld('aantal'))veld('aantal').value=4;
   voeg('<label>Opdrachtzin<textarea rows="3" data-b="zin"></textarea></label><button class="btn-toevoegen">＋ Voeg toe aan de bundel</button>');
   veld('zin').value=zin;
   form.querySelector('.btn-toevoegen').onclick=()=>App.voegBreukenBlokToe({soort:'vermenigvuldigen',bewerking:'vermenigvuldigen',variant,aantalOefeningen:+val('aantal')||1,opdrachtzin:val('zin').trim()||zin});
   return;
  }
 }
 if(t==='zes'){
  if(indices.length>1)lijst('keus','Oefenvorm',indices.map(j=>[j,Zesde.opties[tab][j].naam]));
  if(tab==='breuken'&&indices.some(j=>j<3))vink('tussen','Extra vak voor de berekening van teller en noemer');
 }
 if(['hoofd','handig'].includes(t))lijst('max','Getalbereik',[10000,100000,1000000].map(n=>[n,'Tot '+fmt(n)]));
 if(t==='komma'||t==='groepen')lijst('precisie','Nauwkeurigheid',[[1,'Tienden'],[2,'Honderdsten'],[3,'Duizendsten']]);
 if(keuzes[t])lijst('keus',keuzes[t][0],keuzes[t].slice(1));
 if(t==='hoofd'||t==='handig')lijst('kort','Op het werkblad',[[0,'Alle stappen invullen'],[1,'Alleen de uitkomst']]);
 if(t==='handig')lijst('factor',tab==='maal'?'Vermenigvuldigen met':'Delen door',[5,25,50,4,8,10,100,1000]);
 if(t==='product'){
  lijst('cijfers','Eerste factor',[[3,'Drie cijfers'],[4,'Vier cijfers']]);
  lijst('wissel','Hoe vaak inwisselen bij het vermenigvuldigen?',[['Vrij','Afwisselen'],[0,'Geen enkele keer'],[1,'Eén keer'],[2,'Precies twee keer']]);
 }
 if(t==='deling'){
  lijst('deler','Kies een vaste deler',[['0','Afwisselen']]);
  lijst('rest','Uitkomst',[[0,'Opgaand · zonder rest'],[1,'Niet-opgaand · met rest']]);
  lijst('nul','Nul in het quotiënt',[[0,'Zonder nul'],[1,'Met een nul in het midden']]);
 }
 if(['deling','product'].includes(t)){
  lijst('stijl','Uitzicht van het schema',[[0,t==='product'?'Onthoudcijfers bovenaan':'Rooster met tussenstappen'],[1,t==='product'?'Rangkleuren · onthouden ernaast':'Gekleurde rangletters'],[2,'Eenvoudig ruitjesrooster']]);
  vink('leeg','Leerling plaatst de getallen zelf');
 }
 if(t==='deelbaar')lijst('door','Deelbaar door',[2,3,4,5,9,10,25]);
 if(t==='data')lijst('lengte','Aantal getallen',[5,4,6,7,8]);
 if(t==='vlak'){
  vink('schrap','Altijd vooraf kunnen schrappen');
  vink('lees','Ook schrijven als “... van ...”');
  vink('tussen','Extra vak voor de berekening van teller en noemer');
 }
 if(t==='breukdeel'){
  lijst('waardoor','Waardoor wil je delen?',[[0,'Een natuurlijk getal (bijv. 3)'],[1,'Een stambreuk (bijv. 1/4)'],[2,'Een andere breuk (bijv. 2/3)']]);
  lijst('wat','Wat wil je delen?',[[0,'Een natuurlijk getal'],[1,'Een stambreuk']]);
  vink('beeld','Lege strook om zelf in te delen',true);
  vink('tussen','Extra vak voor de berekening van teller en noemer');
  vink('controle','Controle met vermenigvuldiging',true);
 }
 if(t==='komma'){
  lijst('brug','Brug',['Beide','Zonder brug','Met brug']);
  vink('verschil','Verschillend aantal cijfers na de komma');
  vink('rooster','Met een rangrooster',true);
  form.append(CijferNotatie.paneel('bb'));
  veld('precisie').value='3';
 }
 if(t==='factor')lijst('factor',tab==='komma'?'Kommagetal':'Factor',[10,100,1000,5,2].map(n=>[n,fmt(1/n)]));
 if(t==='procent')lijst('tabel','Oplossingsweg',[[1,'Verhoudingstabel via 1 %'],[0,'Via een eenvoudige breuk']]);
 if(t==='schat'||t==='zelf'){
  lijst('decimaal','Getallen',[[0,'Natuurlijke getallen'],[1,'Kommagetallen']]);
  vink('compenseer','Schat door te compenseren');
 }
 voeg('<div class="t-proef"><div class="kaart-titel">Voorbeeld met oplossing</div><div class="e-demo"></div><small>De leerling vult het blauwe deel zelf in.</small></div>');
 lijst('aantal','Aantal oefeningen',[1,2,3,4,5,6,8,10,12]);veld('aantal').value=4;
 vink('vb','Eerste oefening als voorbeeld in een gekleurd kader');
 voeg('<label>Opdrachtzin<textarea rows="3" data-b="zin"></textarea></label><button class="btn-toevoegen">＋ Voeg toe aan de bundel</button>');
 const zichtbaar=(id,ja)=>{if(veld(id))veld(id).parentElement.hidden=!ja;};
 let c,lastZin='';
 const volgorde=R(0,3);
 function update(){
  const deler=Number(val('waardoor'));
  if(t==='breukdeel'){
   zichtbaar('wat',deler!==0);
   veld('wat').options[1].textContent=deler===1?'Een stambreuk':'Een breuk';
   zichtbaar('beeld',deler!==2);zichtbaar('tussen',deler===2);
  }
  const k=t==='zes'?Number(val('keus')??indices[0]):veld('keus')?.selectedIndex||0;
  if(t==='zes'&&tab==='breuken')zichtbaar('tussen',k<3);
  if(t==='product'){
   veld('cijfers').options[1].disabled=!!k;
   if(k)veld('cijfers').value='3';
  }
  if(t==='deling'&&veld('deler').dataset.soort!==String(k)){
   const select=veld('deler');select.dataset.soort=k;
   select.length=1;
   for(let v=k?11:2;v<=(k?29:9);v++)select.add(new Option(v,v));
  }
  zichtbaar('door',k===0);zichtbaar('lengte',k!==2);zichtbaar('verschil',+val('precisie')>1);
  c={groep:'bovenbouw',tab,type:t,keus:k,max:+val('max')||10000,bereik:!!veld('max'),titel};
  for(const el of form.querySelectorAll('select,input')){
   const id=el.dataset.b;
   if(!id||['keus','aantal','vb'].includes(id))continue;
   c[id]=el.type==='checkbox'?el.checked&&!el.parentElement.hidden:Number.isNaN(+el.value)?el.value:+el.value;
  }
  if(veld('keus'))c.titel+=' · '+val('keus');
  let zin=opdrachten[t];
  if(t==='zes'){
   const les=Zesde.opties[tab][k];
   c.titel=les.naam;c.breed=les.breed;c.volgorde=volgorde;
   zin=les.zin;
  }
  if(t==='vlak'&&c.lees)zin=zin.replace('Bereken het product','Schrijf hoe je de vermenigvuldiging leest met het woord “van”. Bereken het product');
  if(t==='vlak'&&c.tussen)zin+=' Schrijf ook op hoe je de teller en de noemer berekent.';
  if(t==='regel'&&!k)zin='Zet de haakjes op de juiste plaats. Noteer wat je eerst uitrekent.';
  if(t==='handig')zin=c.factor===4||c.factor===8?(tab==='maal'?'Verdubbel':'Halveer')+' in stappen.':c.factor===5||c.factor===25||c.factor===50?opdrachten[t]:'Reken uit. Controleer met de omgekeerde bewerking.';
  if(t==='breukdeel'){
   if(deler===2){
    c.type='zes';c.keus=c.wat;c.titel=Zesde.opties.breuken[c.keus].naam;
    zin='Vermenigvuldig met de omgekeerde breuk en vereenvoudig als dat kan.';
   }else{
    c.keus=deler===0?0:1+c.wat;
    c.titel=['Breuk : natuurlijk getal','Natuurlijk getal : stambreuk','Stambreuk : stambreuk'][c.keus];
    zin=(c.beeld?'Maak een voorstelling op de stroken. ':'')+'Schrijf de tussenstap en bereken het quotiënt. Vereenvoudig als dat kan.';
   }
   if(c.controle)zin+=' Controleer met een vermenigvuldiging.';
  }
  if(c.compenseer)zin='Schat door te compenseren. '+(t==='schat'?'Kies de beste schatting. ':'')+'Leg uit hoe je rekent.';
  if(t==='komma'){
   c.cijferMin=!!(k&&c.rooster&&c.brug!=='Zonder brug');
   form.querySelector('#bb-sleutel').style.setProperty('display',c.cijferMin?'block':'none','important');
   c.notatie=form.querySelector('#bb-notatie').value;
  }
  if(t==='komma'&&!c.rooster)zin='Schrijf met evenveel cijfers na de komma. Reken uit.';
  if(t==='product'){
   veld('stijl').options[0].textContent=c.wissel===0?'Rooster zonder onthoudrij':'Onthoudcijfers bovenaan';
   veld('stijl').options[1].textContent=c.wissel===0?'Gekleurde rangletters':'Rangkleuren · onthouden ernaast';
   veld('stijl').options[2].disabled=c.wissel===0;
   if(c.wissel===0&&c.stijl===2){c.stijl=0;veld('stijl').value=0;}
  }
  if(t==='product')zin=c.stijl===2||c.wissel===0?'Schat, cijfer en controleer met de omgekeerde bewerking.':'Schat en cijfer. Noteer de onthoudcijfers en controleer met de omgekeerde bewerking.';
  if(t==='regel'&&k>0)zin=['','Wissel de termen om handig te rekenen. Benoem de eigenschap.','Verplaats de haakjes. Benoem de eigenschap en reken uit.','Werk de haakjes uit. Benoem de eigenschap en bereken het product.'][k];
  if(t==='data')zin=['Bereken de som en deel door het aantal getallen.','Rangschik de getallen en bepaal de mediaan.','Bereken het temperatuurverschil via nul.'][k];
  if(c.kort)zin='Reken uit.';
  if(!val('zin')||val('zin')===lastZin)veld('zin').value=zin;
  lastZin=zin;
  const demo=eBlok(c,1).oefeningen[0];
  form.querySelector('.e-demo').innerHTML=demo?eSvg(teken(c,demo,true,false)):'';
  form.querySelector('.t-proef small').textContent=demo?
   (['regel','schat','zelf','verhaal','deling','zes'].includes(t)?'Een mogelijke oplossing. ':'')+'Blauw vullen de leerlingen zelf in.':'Kies een andere combinatie.';
  form.querySelector('.btn-toevoegen').disabled=!demo;
 }
 form.onchange=e=>{if(!['vb','aantal','zin'].includes(e.target.dataset.b))update();};
 form.querySelector('.btn-toevoegen').onclick=()=>{
  const n=+val('aantal'),b=eBlok({...c,zin:val('zin').trim()||lastZin,voorbeeld:veld('vb').checked},n);
  if(b.oefeningen.length)App.voegDerdeToe(b);
  if(b.oefeningen.length<n)App.toonToast(b.oefeningen.length+' verschillende oefeningen mogelijk.');
 };
 update();
}
const onthoud={};
function toon(tab,g,p){
 document.querySelectorAll('.bb-menu,.bb-inhoud').forEach(el=>el.remove());
 document.querySelectorAll('.bb-actief').forEach(el=>el.classList.remove('bb-actief'));
 const breukPanel=document.getElementById('tab-breuken');
 const maalKeuze=breukPanel.querySelector('[name="breuk-soort"][value="vermenigvuldigen"]');
 maalKeuze.closest('label').classList.toggle('g-weg',g===3);
 if(g===3&&maalKeuze.checked)App.selecteerBreukRadio('breuk-soort','gelijknamig');
 const extraBreuk=breukPanel.querySelector('.dg-meer [data-veld="les"]');
 if(extraBreuk){
  for(const opt of extraBreuk.options)opt.hidden=g===3&&DerdeGraad.lessen[opt.value].naam.includes('×');
  if(extraBreuk.selectedOptions[0]?.hidden){extraBreuk.selectedIndex=0;extraBreuk.onchange();}
 }
 if(!p||g!==3||!menu[tab])return;
 const bar=document.createElement('div'),form=document.createElement('div'),meer=p.querySelector(':scope > .dg-meer');
 if(meer)meer.classList.add('g-variant');
 bar.className='config-kaart bb-menu';form.className='bb-inhoud config-kaart e-form';
 bar.innerHTML='<div class="kaart-titel">Wat wil je oefenen?</div><div class="k-rij">'+menu[tab].map((s,i)=>'<button data-bb="'+i+'">'+s+'</button>').join('')+'</div>';
 const meerKnop=bar.querySelector('[data-bb="'+menu[tab].indexOf('Meer oefeningen')+'"]');
 if(tab==='breuken')bar.querySelector('.k-rij').prepend(bar.querySelector('[data-bb="2"]'));
 if(meerKnop)meerKnop.parentElement.append(meerKnop);
 p.prepend(bar,form);
 function kies(j){
  onthoud[tab]=j;
  for(const b of bar.querySelectorAll('button'))b.setAttribute('aria-pressed',String(+b.dataset.bb===j));
  const t=types[tab][j];
  p.classList.toggle('bb-actief',!!t);form.hidden=!t;
  form.replaceChildren();
  if(meer)meer.open=menu[tab][j]==='Meer oefeningen';
  const schema=tab==='breuken'&&t==='vlak'&&direct.get('vorm')==='schema';
  if(t)formulier(form,tab,t,menu[tab][j],routes[tab]?.[j],schema?'vraagstukken':'vlak');
  p.scrollTop=0;
 }
 bar.onclick=e=>{if(e.target.dataset.bb!==undefined)kies(+e.target.dataset.bb)};
 const direct=new URLSearchParams(location.search);
 if(tab==="cijferen")return cijferMenu(p,bar,kies,3);
 kies(onthoud[tab]??(tab==='breuken'&&direct.get('vorm')==='delen'?1:tab==='breuken'&&direct.get('vorm')==='maal'?0:direct.get('leerjaar')==='6'&&types[tab].includes('zes')?types[tab].indexOf('zes'):0));
}
return {toon,vraag,teken,zinsregels};
})();
