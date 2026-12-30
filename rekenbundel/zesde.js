'use strict';
// Extra oefenvormen voor leerjaar 6, binnen de bestaande graad en onderwerpskeuzes.
const Zesde=(()=>{
 const R=(a,b)=>a+Math.floor(Math.random()*(b-a+1)),K=l=>l[R(0,l.length-1)];
 const fmt=n=>Number(n.toFixed(7)).toLocaleString('nl-BE',{maximumFractionDigits:7,useGrouping:false}).replace(/^\d+/,s=>s.replace(/\B(?=(\d{3})+(?!\d))/g,' '));
 const geld=n=>n.toFixed(2).replace('.',',')+' euro';
 const gcd=(a,b)=>b?gcd(b,a%b):a;
 const br=(a,b)=>{const g=gcd(a,b);return b===g?String(a/g):a/g+'/'+b/g};
 const opties={};
 function les(tab,naam,zin,maak,breed=false){
  (opties[tab]??=[]).push({naam,zin,maak,breed});
 }
 const ops=['+','−','×',':'],tabs=['optellen','aftrekken','maal','deel'];
 const reken=(a,b,k)=>[a+b,a-b,a*b,a/b][k];
 function rond({kop,rij},k){
  const m=K([1000000,10000000,100000000]),lim=1e10/m;
  let b=R(2,k<2?lim/2:9),a=R(10,k<2?lim-b:Math.floor(lim/b));
  if(k===1)[a,b]=[a+b,b];
  if(k===3)a*=b;
  const n=reken(a,b,k),teken=' '+ops[k]+' ';
  kop(fmt(a*m)+teken+fmt(k<2?b*m:b));
  rij('Kleine bewerking',fmt(a)+teken+fmt(b)+' = '+fmt(n));
  rij('Vermenigvuldig',fmt(n)+' × '+fmt(m));rij('Uitkomst',fmt(n*m));
 }
 const groot='Reken eerst met kleinere getallen. Bereken dan de uitkomst tot 10 miljard.';
 tabs.forEach((tab,k)=>les(tab,'Ronde getallen tot 10 miljard',groot,f=>rond(f,k)));
 les('gemengd','Vier bewerkingen tot 10 miljard',groot,(f,i)=>rond(f,(i+f.start)%4));
 les('schatten','Afronden tot 10 miljard','Noteer het cijfer rechts van de gevraagde rang. Rond af.',({kop,rij})=>{
  const j=R(0,2),m=10**[6,7,9][j],a=R(101,9999)*1e6+R(1,999999);
  kop(fmt(a)+' op een '+['miljoen','tiental miljoen','miljard'][j]);
  rij('Cijfer rechts',Math.floor(a/(m/10))%10);rij('Afgerond',fmt(Math.round(a/m)*m));
 },true);
 les('schatten','Sommen en verschillen tot 10 miljard','Rond beide getallen af op een miljoen en schat de uitkomst.',({kop,rij,start},i)=>{
  const k=(i+start)%2,m=1000000,a=R(4000,6499)*m+R(1,m-1),b=R(1000,3499)*m+R(1,m-1);
  const x=Math.round(a/m)*m,y=Math.round(b/m)*m;
  kop(fmt(a)+' '+ops[k]+' '+fmt(b));rij('Rond af',fmt(x)+' '+ops[k]+' '+fmt(y));rij('Schatting',fmt(reken(x,y,k)));
 },true);
 for(const k of [0,1]){
  les(tabs[k],'Compenseren met grote getallen','Maak de tweede term rond. Pas de eerste term aan zodat de uitkomst gelijk blijft.',({kop,rij})=>{
   const a=R(3001,7000)*1e6,b=R(20,290)*1e7,r=R(1,9)*1e6,s=k?' − ':' + ';
   kop(fmt(a)+s+fmt(b-r));rij('Eerste term',fmt(a)+(k?' + ':' − ')+fmt(r)+' = '+fmt(k?a+r:a-r));
   rij('Tweede term',fmt(b-r)+' + '+fmt(r)+' = '+fmt(b));
   rij('Bewerking',fmt(k?a+r:a-r)+s+fmt(b));rij('Uitkomst',fmt(k?a-b+r:a+b-r));
  },true);
  const tab=tabs[k+2],s=k?' : ':' × ';
  les(tab,'Ontbinden in factoren','Ontbind het tweede getal in twee factoren. Reken in twee stappen.',({kop,rij})=>{
   const x=R(2,9),y=R(2,9),b=x*y,n=R(12,120),a=k?n*b:n,t=k?a/x:a*x;
   kop(fmt(a)+s+b);rij('Factoren',b+' = '+x+' × '+y);rij('Eerste stap',fmt(a)+s+x+' = '+fmt(t));rij('Tweede stap',fmt(t)+s+y+' = '+fmt(k?n:a*b));
  });
  les(tab,k?'Delen door 19, 29 of 49':'Handig rekenen met 19, 29 of 49',k?'Splits het deeltal in twee veelvouden van de deler. Tel de deeluitkomsten op.':'Reken via het volgende tiental. Noteer de correctie en de uitkomst.',({kop,rij})=>{
   const b=K([19,29,49]),a=R(12,99);
   kop(fmt(k?a*b:a)+s+b);
   if(k){const x=Math.floor((a-1)/10)*10,y=a-x;rij('Splits het deeltal',fmt(b*x)+' + '+fmt(b*y));rij('Eerste deel',fmt(b*x)+' : '+b+' = '+x);rij('Tweede deel',fmt(b*y)+' : '+b+' = '+y);rij('Tel op',x+' + '+y);}
   else{rij('Via een tiental',a+' × '+(b+1)+' = '+fmt(a*(b+1)));rij('Correctie',fmt(a*(b+1))+' − '+a);}
   rij('Uitkomst',fmt(k?a:a*b));
  });
 }

 for(const dec of [false,true]){
  les('rekenrelaties','Rekenvolgorde · '+(dec?'kommagetallen':'natuurlijke getallen'),'Werk eerst de haakjes uit. Schrijf daarna de tussenstappen en de uitkomst.',({kop,rij})=>{
   const f=dec?10:1,a=R(12,86)/f,b=R(2,8),c=R(2,23)/f,d=R(2,23)/f;
   kop(fmt(a)+' + '+b+' × ('+fmt(c+d)+' − '+fmt(d)+')');
   rij('Haakjes',fmt(c+d)+' − '+fmt(d)+' = '+fmt(c));rij('Product',b+' × '+fmt(c)+' = '+fmt(b*c));rij('Som',fmt(a)+' + '+fmt(b*c)+' = '+fmt(a+b*c));
  });
  les('gemengd','Kies een strategie · '+(dec?'kommagetallen':'natuurlijke getallen'),'Kies zelf een handige strategie. Noteer de naam, je tussenstap en je uitkomst.',({kop,rij,start},i)=>{
   const k=(i+start)%4,f=dec?100:1,a=(R(12,72)*f+(dec?R(1,99):0))/f,b=K([4,8]),r=dec?0.01:1;
   const x=[a,a+10,a,a*b][k],y=k<2?10-r:b;
   kop(fmt(x)+' '+ops[k]+' '+fmt(y));
   rij('Strategie',['Compenseren','Compenseren','Verdubbelen','Halveren'][k]);
   if(k<2)rij('Tussenstap',fmt(x)+(k?' − 10 + ':' + 10 − ')+fmt(r));
   else for(let j=0;j<Math.log2(b);j++){
    const v=k===2?x*2**j:x/2**j;
    rij('Stap '+(j+1),fmt(v)+(k===2?' × 2 = ':' : 2 = ')+fmt(k===2?v*2:v/2));
   }
   rij('Uitkomst',fmt(reken(x,y,k)));
  });
 }
 function breuken({kop,rij,tussen,controle},k,geheel=false){
  const b=R(3,10),d=R(3,10),a=geheel?R(2,7):R(1,b-1),c=R(2,d-1),v=geheel?1:b;
  if(gcd(c,d)!==1||gcd(a,v)!==1||k<2&&b===d||k===1&&a*d<=v*c)return false;
  const links=geheel?String(a):a+'/'+v,rechts=c+'/'+d,s=' '+ops[k]+' ';
  kop(links+s+rechts);
  let t,n;
  if(k<2){
   n=v*d/gcd(v,d);t=reken(a*n/v,c*n/d,k);
   rij('Gelijknamig',(a*n/v)+'/'+n+s+(c*n/d)+'/'+n);
  }else{
   if(k===3)rij('Vermenigvuldig',links+' × '+d+'/'+c);
   t=a*(k===2?c:d);n=v*(k===2?d:c);
   if(tussen)rij('Teller en noemer',a+' × '+(k===2?c:d)+' = '+t+'    en    '+v+' × '+(k===2?d:c)+' = '+n);
  }
  const uit=br(t,n),basis=t+'/'+n;
  rij('Uitkomst',basis+(basis===uit?'':' = '+uit));
  if(k===3&&controle!==false){
   const g=gcd(t,n),product=(t/g*c)+'/'+(n/g*d);
   rij('Controle',uit+' × '+rechts+' = '+product+(product===links?'':' = '+links));
  }
 }
 for(const geheel of [true,false])les('breuken',geheel?'Getal : breuk':'Breuk : breuk','Vermenigvuldig met de omgekeerde breuk. Vereenvoudig als dat kan en controleer.',f=>breuken(f,3,geheel));
 les('breuken','Vier bewerkingen met breuken','Let op het bewerkingsteken. Noteer de stappen en vereenvoudig als dat kan. Controleer de delingen.',(f,i)=>breuken(f,(i+f.start)%4));
 les('breuken','Twee breuken vergelijken','Maak de breuken gelijknamig. Vergelijk met <, > of =.',({kop,rij})=>{
  const b=R(3,10),d=R(3,10),a=R(1,b-1),c=R(1,d-1),n=b*d/gcd(b,d);
  if(b===d)return false;
  kop(a+'/'+b+'      en      '+c+'/'+d);rij('Gelijke noemers',a*n/b+'/'+n+'    en    '+c*n/d+'/'+n);
  rij('Vergelijk',a+'/'+b+(a*d===b*c?' = ':a*d>b*c?' > ':' < ')+c+'/'+d);
 });
 les('breuken','Breuken ordenen','Maak de breuken gelijknamig en orden ze van klein naar groot.',({kop,rij})=>{
  const m=K([12,18,24,30,36]),delers=Array.from({length:m-2},(_,i)=>i+2).filter(n=>m%n===0);
  const a=Array.from({length:3},()=>{const d=K(delers),t=R(1,d-1);return {v:t*m/d,s:t+'/'+d}});
  if(new Set(a.map(t=>t.v)).size<3||a.every((t,i)=>!i||t.v>a[i-1].v))return false;
  kop(a.map(t=>t.s).join('     '));rij('Gelijknamig',a.map(t=>t.v+'/'+m).join('    '));rij('Van klein naar groot',a.sort((x,y)=>x.v-y.v).map(t=>t.s).join(' < '));
 });
 for(const perc of [false,true])les(perc?'percentages':'breuken',perc?'Kans als percentage':'Kans als breuk',perc?'Bereken de kans als breuk en als percentage.':'Bereken de kans. Vereenvoudig de breuk als dat kan.',({zin,rij})=>{
  const n=K(perc?[10,20,25,50]:[8,12,16,20,24]),a=R(2,n-2);
  zin('In een zak zitten '+a+' rode en '+(n-a)+' gele knikkers. Je trekt er één zonder te kijken.');zin('Hoe groot is de kans op een rode knikker?');
  rij('Totaal',a+' + '+(n-a)+' = '+n);const p=a+'/'+n;
  rij('Kans',p+(p===br(a,n)?'':' = '+br(a,n)));if(perc)rij('Percentage',(a*100/n)+'/100 = '+a*100/n+' %');
 },true);

 les('komma','Kommagetal × kommagetal','Schrijf beide kommagetallen als breuk. Bereken het product en schrijf het als kommagetal.',({kop,rij})=>{
  const a=R(2,89),b=R(2,89),d=K([10,100]);if(!(a%10&&b%10))return false;
  kop(fmt(a/10)+' × '+fmt(b/d));rij('Als breuken',a+'/10 × '+b+'/'+d);rij('Product',a*b+'/'+(10*d));rij('Kommagetal',fmt(a*b/(10*d)));
 });
 for(const geheel of [true,false])les('komma',geheel?'Natuurlijk getal : kommagetal':'Kommagetal : kommagetal','Maak de deler geheel. Vermenigvuldig beide getallen met hetzelfde getal en deel.',({kop,rij})=>{
  const m=K([10,100]),b=geheel?K([2,4,5,8,25]):R(2,39),a=geheel?R(2,89):b*R(2,66)/m;
  if(!geheel&&(Number.isInteger(a)||b%10===0))return false;
  kop(fmt(a)+' : '+fmt(b/m));rij('Beide getallen maal',m);rij('Nieuwe deling',fmt(a*m)+' : '+b);rij('Quotiënt',fmt(a*m/b));rij('Controle',fmt(a*m/b)+' × '+fmt(b/m)+' = '+fmt(a));
 });
 for(const deel of [false,true])for(const groot of [false,true]){
  const s=deel?' : ':' × ';
  les('komma',(deel?'Delen door ':'Maal ')+(groot?'4, 8 of 10 000':'0,1 · 0,01 · 0,001 · 0,2 · 0,5'),groot?'Reken handig. Noteer de tussenstappen en de uitkomst.':'Schrijf de tweede factor of de deler als stambreuk. Reken handig.',({kop,rij})=>{
   const b=K(groot?[4,8,10000]:[10,100,1000,5,2]),n=R(11,999);if(n%10===0)return false;
   const a=groot&&deel&&b===10000?n*10:n/10;
   kop(fmt(a)+s+fmt(groot?b:1/b));
   if(!groot){rij('Via een breuk',fmt(a)+s+'1/'+b);rij('Handige som',fmt(a)+(deel?' × ':' : ')+fmt(b));}
   else if(b!==10000){let x=a;for(let j=0;j<Math.log2(b);j++){const y=deel?x/2:x*2;rij(deel?'Halveer':'Verdubbel',fmt(x)+s+'2 = '+fmt(y));x=y;}}
   else rij('Twee stappen',fmt(a)+s+'100'+s+'100 = '+fmt(deel?a/100:a*100)+s+'100');
   rij('Uitkomst',fmt((deel!==groot)?a*b:a/b));
  });
 }
 for(const daling of [false,true])les('percentages',daling?'Afname · korting':'Toename · prijsstijging','Bereken de verandering en de nieuwe prijs. Controleer en schrijf een antwoordzin.',({zin,rij})=>{
  const n=R(5,99)*2,p=K([5,10,15,20,25,30,40,50]),v=n*p/100,x=n+(daling?-v:v);
  zin('Een rugzak kost '+n+' euro. '+(daling?'Je krijgt '+p+' % korting.':'De prijs stijgt met '+p+' %.')+' Hoeveel kost hij nu?');
  rij(daling?'Korting':'Stijging',n+' : 100 × '+p+' = '+geld(v));rij('Nieuwe prijs',n+(daling?' − ':' + ')+fmt(v)+' = '+geld(x));
  rij('Controle',fmt(x)+(daling?' + ':' − ')+fmt(v)+' = '+geld(n));rij('Antwoord','De rugzak kost nu '+geld(x)+'.');
 },true);
 les('percentages','Kansen vergelijken','Bereken beide kansen als percentage. Vergelijk en leg je keuze uit.',({zin,rij})=>{
  const m=K([10,20,25]),n=K([40,50,100]),a=R(1,m-1),b=R(1,n-1),x=a*100/m,y=b*100/n;
  zin('In zak A zijn '+a+' van de '+m+' knikkers rood. In zak B zijn dat er '+b+' van de '+n+'.');
  zin('Je trekt één knikker zonder te kijken. Waar is de kans op rood het grootst?');
  rij('Zak A',a+'/'+m+' = '+fmt(x)+' %');rij('Zak B',b+'/'+n+' = '+fmt(y)+' %');
  rij('Besluit',x===y?'De kansen zijn gelijk.':(x>y?'Zak A':'Zak B')+', want '+fmt(Math.max(x,y))+' % > '+fmt(Math.min(x,y))+' %.');
 },true);
 for(const soort of ['Recht evenredig','Omgekeerd evenredig','Niet evenredig','Kies zelf het verband'])les('vraagstukken',soort,'Vul de tabel en de pijlen in. Benoem het verband en leg uit hoe je rekent.',({zin,rij,rows,start},i)=>{
  const k=soort==='Kies zelf het verband'?(i+start)%3:['Recht evenredig','Omgekeerd evenredig','Niet evenredig'].indexOf(soort);
  const a=R(2,9),b=R(2,12),x=R(2,5),v=R(2,9),n=k===1?b*x:a*b+(k===2?v:0),t=k===1?b:a*b*x+(k===2?v:0);
  zin([a+' schriften kosten '+n+' euro. Elk schrift kost evenveel.',a+' gelijke pompen vullen een tank in '+n+' minuten. Ze werken even snel.','Een taxi kost '+v+' euro per rit en '+b+' euro per kilometer.'][k]);
  zin(['Hoeveel kosten '+a*x+' schriften?', 'Hoelang duurt dat met '+a*x+' pompen?', 'Wat kost een rit van '+a*x+' km?'][k]);
  rows.push(['verhouding',['Schriften','Pompen','Kilometers'][k],k===1?'Minuten':'Euro',a,a*x,[n,t,'× '+x,k===1?': '+x:k===2?'− '+v+', × '+x+', + '+v:'× '+x]]);
  rij('Verband',['Recht evenredig','Omgekeerd evenredig','Niet evenredig'][k]);
  rij('Waarom?',['Dubbel zoveel schriften kosten dubbel zoveel.','Dubbel zoveel pompen hebben de helft van de tijd nodig.','De vaste ritprijs blijft gelijk.'][k]);
  rij('Antwoord',[t+' euro',t+' minuten',t+' euro'][k]);
 },true);
 for(const eenheid of ['km/u','m/s'])for(const [k,naam] of ['Snelheid','Afstand','Tijd'].entries()){
  les('vraagstukken',naam+' zoeken · '+eenheid,'Bereken de ontbrekende grootheid. Noteer de bewerking en schrijf het antwoord met de juiste eenheid.',({zin,rij})=>{
   const km=eenheid==='km/u',u=km?'km':'m',tijd=km?'uur':'seconden',a=R(2,km?6:14),b=km?R(3,19)*5:R(2,11),n=a*b;
   zin(['Een fietser legt '+n+' '+u+' af in '+a+' '+tijd+'.','Een fietser rijdt '+a+' '+tijd+' met een snelheid van '+b+' '+eenheid+'.','Een fietser legt '+n+' '+u+' af met een snelheid van '+b+' '+eenheid+'.'][k].replace('fietser',km?'bus':'fietser'));
   zin(['Hoe groot is de gemiddelde snelheid in '+eenheid+'?','Welke afstand legt de '+(km?'bus':'fietser')+' af?','Hoelang duurt de rit?'][k]);
   const product=a+' × '+b+' = '+n;
   rij('Bewerking',[n+' : '+a+' = '+b+'   of   '+product,product+(a===b?'':'   of   '+b+' × '+a+' = '+n),n+' : '+b+' = '+a+'   of   '+product][k]);
   rij('Antwoord',['De gemiddelde snelheid is '+b+' '+eenheid+'.','De afstand is '+n+' '+u+'.','De rit duurt '+a+' '+tijd+'.'][k]);
  },true);
 }

 for(const [k,naam] of ['Interest berekenen','Rentevoet zoeken','Geleend bedrag zoeken'].entries()){
  les('vraagstukken',naam+' · één jaar','Gebruik de gegevens voor één jaar. Schrijf je berekeningen en een antwoordzin.',({zin,rij})=>{
   const n=R(5,99)*200,p=R(3,14)/2,t=n*p/100;
   zin(['De sportclub leent '+fmt(n)+' euro voor één jaar tegen '+fmt(p)+' % rente.','De sportclub leent '+fmt(n)+' euro en betaalt na één jaar '+fmt(t)+' euro interest.','De sportclub betaalt voor één jaar '+fmt(t)+' euro interest tegen '+fmt(p)+' % rente.'][k]);
   zin(['Hoeveel interest betaalt de club? Hoeveel betaalt ze in totaal terug?','Hoeveel procent rente betaalt de club per jaar?','Hoeveel geld heeft de club geleend?'][k]);
   rij('Eén procent',k===2?fmt(t)+' : '+fmt(p)+' = '+n/100:fmt(n)+' : 100 = '+n/100);
   const primair=[n/100+' × '+fmt(p)+' = '+geld(t),fmt(t)+' : '+n/100+' = '+fmt(p)+' %',n/100+' × 100 = '+geld(n)][k];
   const ook=[fmt(n)+' × '+fmt(p)+' : 100 = '+geld(t),fmt(t)+' × 100 : '+fmt(n)+' = '+fmt(p)+' %',fmt(t)+' × 100 : '+fmt(p)+' = '+geld(n)][k];
   rij('Berekening',primair+'  of  '+ook);
   if(!k)rij('Terugbetalen',fmt(n)+' + '+fmt(t)+' = '+geld(n+t));
   rij('Antwoord',['De interest is '+geld(t)+'. De club betaalt '+geld(n+t)+' terug.','De rentevoet is '+fmt(p)+' % per jaar.','De club leende '+geld(n)+'.'][k]);
  },true);
 }
 les('vraagstukken','Inkoopprijs · winst of verlies','Bereken de totale kosten en de opbrengst. Bepaal de winst of het verlies.',({zin,rij})=>{
  const n=R(5,45),p=R(5,24)/2,v=p+K([-1.25,-0.5,0.75,1.5,2]);
  zin('De klas koopt '+n+' plantjes. De inkoopprijs is '+geld(p)+' per plantje.');zin('Ze verkoopt ze allemaal voor '+geld(v)+' per stuk. Wat is de winst of het verlies?');
  rij('Kosten',n+' × '+fmt(p)+' = '+geld(n*p));rij('Opbrengst',n+' × '+fmt(v)+' = '+geld(n*v));
  rij('Verschil',fmt(n*Math.max(p,v))+' − '+fmt(n*Math.min(p,v))+' = '+geld(n*Math.abs(p-v))+'  of  ('+fmt(Math.max(p,v))+' − '+fmt(Math.min(p,v))+') × '+n+' = '+geld(n*Math.abs(p-v)));rij('Antwoord','De klas maakt '+geld(n*Math.abs(p-v))+(v>p?' winst.':' verlies.'));
 },true);
 les('vraagstukken','Breuk, procent en kommagetal','Bereken de aantallen in stappen. Schrijf je eindantwoord in euro.',({zin,rij})=>{
  const b=R(2,6),n=R(2,9)*20*b,p=K([5,10,15,20,25,30]),v=R(5,19)/4,a=n/b,t=(n-a)*p/100;
  zin('Er zijn '+n+' kaartjes. De school geeft 1/'+b+' van alle kaartjes gratis weg.');
  zin('Van de overige kaartjes blijft '+p+' % over. Elk verkocht kaartje kost '+geld(v)+'.');zin('Hoeveel geld brengen de verkochte kaartjes op?');
  rij('Gratis',n+' : '+b+' = '+a);rij('Nog te koop',n+' − '+a+' = '+(n-a));rij('Niet verkocht',(n-a)+' : 100 × '+p+' = '+t);
  rij('Verkocht',(n-a)+' − '+t+' = '+(n-a-t)+'   of   '+(n-a)+' : 100 × '+(100-p)+' = '+(n-a-t));rij('Opbrengst',(n-a-t)+' × '+fmt(v)+' = '+geld((n-a-t)*v));rij('Antwoord','De verkoop brengt '+geld((n-a-t)*v)+' op.');
 },true);
 les('vraagstukken','Bruto, netto en tarra · meerdere dozen','Zet de massa’s om naar dezelfde eenheid. Bereken de tarra en de nettomassa.',({zin,rij})=>{
  const n=R(3,18),v=R(2,16)*25,t=v*n/1000,b=R(2,9)*n;
  zin(n+' gevulde dozen wegen samen '+b+' kg. Eén lege doos weegt '+v+' g.');zin('Wat is de nettomassa van de inhoud van alle dozen samen?');
  rij('Tarra',n+' × '+v+' = '+n*v+' g = '+fmt(t)+' kg');rij('Netto',b+' − '+fmt(t)+' = '+fmt(b-t)+' kg   of   ('+b*1000+' − '+n*v+') : 1 000 = '+fmt(b-t)+' kg');rij('Antwoord','De inhoud weegt samen '+fmt(b-t)+' kg.');
 },true);
 function vraag(c,i){
  const rows=[],kop=v=>rows.push(['kop',v]),zin=v=>rows.push(['zin',v]),rij=(l,v)=>rows.push(['antwoord',l,String(v)]);
  if(opties[c.tab][c.keus].maak({rows,kop,zin,rij,tussen:c.tussen,controle:c.controle,start:c.volgorde||0},i)===false)return;
  return {rows,key:rows.filter(r=>r[0]==='kop'||r[0]==='zin').map(r=>r[1]).join('|')};
 }
 return {opties,vraag};
})();
