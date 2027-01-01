// Aanvullende werkvormen. Alleen de sleutel en het gekozen voorbeeld tonen key-elementen.
const GeldExtra=(()=>{
 const tasks={
   herken:['Geld herkennen','Omkring alleen de munten en de biljetten.'],
   teken:['Het euroteken schrijven','Trek de lichte eurotekens over. Schrijf daarna zelf het euroteken op de lijnen.'],
   soortwaarde:['Munten en biljetten vergelijken','Noteer elke waarde op twee manieren. Kleur het vakje bij het kleinste biljet blauw en bij de grootste munt oranje.'],
   afleiders:['Welke bedragen heb je nodig?','Onderstreep de nodige gegevens. Streep de andere bedragen door. Omkring de vraag en los op.'],
   viaeen:['Een tabel aanvullen via één stuk','Vul de tabel aan. Teken boven en onder de tabel de pijlen en noteer de bewerkingen. Schrijf je antwoord.'],
   keuzebedrag:['Schatten of precies rekenen en waarom?','Kruis aan wat nodig is. Leg je keuze uit.'],
   rekening:['Mijn rekening volgen','Onderstreep de gegevens. Omkring elke vraag en schrijf telkens een antwoordzin.'],
   uitersten:['Grootste en kleinste waarde','Schrijf elke waarde op twee manieren, zoals 3 euro en € 3. Kleur het vakje van het hoogste bedrag blauw en dat van het laagste oranje.'],
   driemaal:['Een biljet op drie manieren wisselen','Omkring in elk vak dezelfde waarde als het biljet. Doe het drie keer anders.'],
   omruilen:['Wisselen op verschillende manieren','Omkring in elk vak de waarde van het biljet. Kies telkens een andere manier.'],
   prijsverbind:['Prijskaartjes verbinden','Verbind elk prijskaartje met het juiste bedrag.'],
   turven:['Wisselgeld turven','Hoeveel krijg je terug? Turf in de juiste kolommen welke munten of biljetten je terugkrijgt.'],
   verschil:['Te veel of te weinig?','Omkring in elke rij wat klopt. Schrijf erbij hoeveel euro het scheelt.'],
   tweekeer:['Een aankoop op twee manieren betalen','Tel beide prijzen op. Omkring daarna twee keer het juiste bedrag, telkens op een andere manier.'],
   alleen:['Met of zonder biljetten','Omkring het juiste bedrag. Let op wat je mag gebruiken.'],
   koopsommen:['Kopen en terugkrijgen','Schrijf de som en de totale prijs. Bereken daarna het wisselgeld op twee manieren.'],
   zakgeld:['Een geldverhaal oplossen','Onderstreep de gegevens. Markeer de vraag. Schrijf de bewerking en vul de antwoordzin aan.'],
   bewerking:['Welke bewerking past?','Kruis de juiste bewerking aan. Schrijf het antwoord op de lijn.'],
   stroken:['Sparen met een strookmodel','Onderstreep de gegevens en markeer de vraag. Vul het schema aan. Schrijf de bewerking en de antwoordzin.'],
   restgeld:['Uitgaven in twee stappen','Onderstreep wat je nodig hebt. Markeer de vraag. Schrijf beide bewerkingen en een antwoordzin.'],
   biljettenalle:['Alle combinaties van biljetten','Welke biljetten heb ik? Maak een tabel met alle mogelijkheden en schrijf hoeveel manieren je vindt.'],
   delenprijs:['Samen plantjes kopen','Vul links de namen en het totaal in. Noteer de bedragen en teken de pijlen met hun bewerkingen. Hoeveel betaalt elk kind?'],
   feest:['Blijf binnen het budget','Bereken de prijs per artikelsoort en de totale prijs. Hoeveel geld blijft er over of kom je tekort?'],
   spaarplan:['Hoe lang nog sparen?','Bereken hoeveel geld er nog ontbreekt. Na hoeveel volledige maanden kun je het artikel kopen? Schrijf je berekeningen en de antwoordzin.'],
   breukkorting:['Kortingen als breuk vergelijken','Zet de kortingen op dezelfde noemer. In welke winkel krijg je de grootste korting?'],
   deelgeheel:['Van korting naar oorspronkelijke prijs','Vul de verhoudingstabel in. Teken de pijlen met de bewerkingen. Wat was de prijs vóór de korting? Controleer je antwoord.'],
   rekenenkeuze:['Welke rekenmethode kies je?','Kies schatten, hoofdrekenen, cijferen of een rekenmachine. Leg je keuze uit en los op.'],
   saldo:['Het saldo van een rekening','Bereken na elke verrichting het nieuwe saldo. Ook een negatief saldo is mogelijk.'],
   procentbon:['De ontbrekende kortingspercentages','Bereken per artikel hoeveel procent korting je kreeg. Vul het percentage op het kasticket in.'],
   begrippen:['Kapitaal, rentevoet en interest','Vul het passende woord in. Kies uit kapitaal, rentevoet en interest. Noteer daarna hun waarden in het verhaal.'],
   zoeklening:['Hoeveel werd er geleend?','De lening wordt na één jaar in één keer terugbetaald. Bereken het geleende kapitaal en de interest.'],
   sameneten:['Een restaurantrekening verdelen','Bereken wat ieder betaalt. Deel de prijs van de gezamenlijke bestelling gelijk. Controleer met het totaal.'],
   spaarrente:['Interest over twee jaar','Na het eerste jaar komt de interest bij het spaargeld. Bereken de interest voor beide jaren en het eindsaldo.']
 };
 const first=['herken','teken','uitersten','soortwaarde','prijsverbind','driemaal','omruilen','alleen','tweekeer','koopsommen','turven','verschil'];
 const years={3:['afleiders','stroken','restgeld'],4:['viaeen','feest','biljettenalle','delenprijs','spaarplan'],5:['keuzebedrag','rekenenkeuze','breukkorting','deelgeheel','spaarplan'],6:['keuzebedrag','rekening','saldo','procentbon','begrippen','zoeklening','spaarrente','sameneten']};
 function make(l,t,{pick,mix,put,label,line,frame,coins,img,shapes,hulp}){
   let title=tasks[t][1];
   const finish=(h,leftExample=false)=>({title,shapes,h,leftExample});
   const E=n=>'€ '+n;
   const cash=n=>E((n/100).toFixed(2).replace('.',','));
   const say=(y,text,key=false)=>label(0,y,680,text,key);
   const answer=(y,name,val)=>{label(4,y,168,name);line(180,y,480,val)};
   const rows=(y,...items)=>items.forEach(([name,val],i)=>answer(y+i*54,name,val));
   const stroke=(x,y,w,h=0)=>put('line',x,y,w,h,{key:true});
   const outline=(x,y,w,h)=>put('outline',x,y,w,h,{key:true});
   function header(x,y,w,h,text){
     put('head',x,y,w,h);frame(x,y,w,h);label(x,y+h/2-13,w,text,false,true);
   }
   function table(y,widths,head,data,hidden,step=50){
     let x=10;
     widths.forEach((w,c)=>{
       header(x,y,w,step,head[c]);
       data.forEach((row,r)=>{
         const top=y+(r+1)*step;frame(x,top,w,step);
         label(x,top+step/2-13,w,String(row[c]),hidden(r,c));
       });x+=w;
     });
   }
   function question(a,b,q){
     say(6,a);say(42,b);say(88,q);
     if(t==='bewerking')return;
     stroke(340-a.length*4.6,34,a.length*9.2);stroke(340-b.length*4.6,70,b.length*9.2);
     outline(340-q.length*5-8,82,q.length*10+16,38);
   }
   if(t==='herken'){
     const items=mix([...mix([1,2,5,10,20]).slice(0,4),...mix(winkelData.schoolwinkel).slice(0,4)]);
     items.forEach((v,i)=>{
       const x=170*(i%4),y=14+116*Math.floor(i/4);
       if(typeof v==='number'){coins([v],x,y+20,170);outline(x+25,y,120,88)}
       else img(x+40,y+4,90,80,productAfbeelding(v),v.naam);
     });return finish(232);
   }
   if(t==='teken'){
     for(let r=0;r<2;r++)for(let i=0;i<9;i++){
       const x=26+71*i,y=8+62*r;
       put('line',x,y+33,55,0);
       if(!r&&i<4)put('text',x,y+4,55,26,{text:'€',trace:true});
       label(x,y+5,55,'€',true);
     }return finish(124);
   }
   if(t==='afleiders'){
     const a=pick([35,45,65]),b=pick([24,32,48]),c=pick([15,20,25]);
     say(0,'Een fiets kost € 250.');stroke(240,13,200);
     say(40,'Amin spaarde '+E(a)+'.');stroke(274,68,132);
     say(80,'Lien spaarde '+E(b)+'.');stroke(274,108,132);
     say(120,'Mo spaarde '+E(c)+'.');stroke(253,133,174);
     say(166,'Hoeveel spaarden Amin en Lien samen?');outline(141,160,398,39);
     rows(230,['Bewerking',E(a)+' + '+E(b)+' = '+E(a+b)],['Antwoord','Ze spaarden samen '+E(a+b)+'.']);return finish(336);
   }
   if(t==='viaeen'){
     const n=pick([3,4,5]),p=pick([2,3,4]),m=pick([6,7,8]);
     say(0,n+' broodjes kosten '+E(n*p)+'. Hoeveel kosten '+m+' broodjes?');
     for(const [i,row] of [['Broodjes',n,1,m],['Prijs (€)',n*p,p,m*p]].entries()){
       const y=108+i*56;header(10,y,168,56,row[0]);
       for(let j=1;j<=3;j++){const x=178+(j-1)*164;frame(x,y,164,56);label(x,y+15,164,String(row[j]),j===2||i===1&&j===3)}
     }
     for(const y of [92,236])for(const x of [260,424]){
       stroke(x,y,164);stroke(x+164,y,-9,-6);stroke(x+164,y,-9,6);label(x,y===92?58:243,164,x===260?': '+n:'× '+m,true);
     }
     answer(304,'Antwoord',m+' broodjes kosten '+E(m*p)+'.');return finish(356);
   }
   if(t==='keuzebedrag'){
     const cases=mix([['Ik controleer of ik het juiste wisselgeld kreeg.',1,'Elke cent moet kloppen.'],['Ik wil ongeveer weten wat het feest zal kosten.',0,'Een richtprijs is voldoende.'],['Ik maak de eindafrekening van een uitstap.',1,'Iedereen moet het juiste bedrag betalen.']]);
     cases.forEach(([q,k,why],i)=>{
       const y=i*183;put('panel',3,y+1,674,172);say(y+15,q);
       ['Schatten','Precies rekenen'].forEach((v,j)=>{const x=90+260*j;frame(x,y+62,24,24);label(x+25,y+61,187,v);if(k===j){stroke(x+3,y+65,18,18);stroke(x+3,y+83,18,-18)}});
       answer(y+119,'Waarom?',why);
     });return finish(554);
   }
   if(t==='rekening'){
     const a=pick([100,120,150]),b=a-pick([12,18,22]),c=pick([33,46]),d=pick([50,70]);
     say(6,'Ik heb '+E(a)+' op mijn rekening.');stroke(266,34,72);
     [b,c,d].forEach((v,i)=>{
       const y=66+i*155,rest=[a-b,a-b-c,a-b-c+d][i];
       label(20,y,240,(i===2?'Ik stort ':'Ik betaal ')+E(v)+'.');stroke(142,y+28,68);
       label(270,y,390,'Wat is mijn nieuwe saldo?');outline(333,y-6,264,40);
       line(34,y+72,612,'Mijn saldo is '+(rest<0?'− ':'')+E(Math.abs(rest))+'.');
     });return finish(511);
   }
   if(t==='uitersten'||t==='soortwaarde'){
     const soort=t==='soortwaarde',vals=soort?mix([1,2,5,10,20]):mix(l.values).slice(0,5);
     const blue=soort?5:Math.max(...vals),orange=soort?2:Math.min(...vals);
     coins(vals,0,6,680);
     vals.forEach((v,i)=>{
       const x=i*136;
       frame(x+55,73,26,26);
       if(v===blue||v===orange)put('fill',x+57,75,22,22,{key:true,color:v===blue?'#4087d9':'#f69538'});
       line(x+6,117,124,v+' euro');line(x+6,170,124,E(v));
     });return finish(215);
   }
   if(t==='prijsverbind'){
     const sums=mix([6,7,8,9,11,12,13,14,16,17]).slice(0,4),right=[sums[2],sums[0],sums[3],sums[1]];
     const items=mix(winkelData.speelgoed);
     sums.forEach((n,i)=>{
       const y=i*87+6;img(10,y,74,68,productAfbeelding(items[i]),items[i].naam);
       frame(98,y+12,81,44);label(98,y+21,81,E(n));
       for(const x of [198,358])put('dot',x-4,y+30,8,8);
       stroke(198,y+34,160,(right.indexOf(n)-i)*87);
       let rem=right[i];const bag=[];
       for(const v of [10,5,2,1])while(rem>=v){bag.push(v);rem-=v}
       coins(bag,369,y+10,308);
     });return finish(358);
   }
   if(t==='driemaal'){
     const total=pick([10,20]);coins([total],240,2,200);
     const bag=total===10?[5,5,2,2,2,2,1,1]:[10,10,5,5,5,5,2,2,1,1];
     const sets=mix(total===10?[[0,1],[0,2,3,6],[2,3,4,5,6,7]]:[[0,1],[0,2,3],[2,3,4,5]]);
     sets.forEach((set,i)=>{const x=4+225*i;frame(x,80,219,314);for(let j=0;j<bag.length;j+=2)coins(bag.slice(j,j+2),x+4,85+j*31,211,[0,1].filter(k=>set.includes(j+k)))});return finish(410);
   }
   if(t==='omruilen'||t==='tweekeer'){
     const exchange=t==='omruilen';
     const total=exchange?pick([5,10,20]):pick([6,7,8,9,11,12,13,14]);
     const a=pick([2,3,4]),b=total-a;
     let top=96;
     if(exchange){label(30,26,210,'Ik wissel dit biljet');coins([total],254,16,170)}
     else{
       say(0,'Een bal kost '+E(a)+'. Een boek kost '+E(b)+'.');
       answer(42,'Samen',E(a)+' + '+E(b)+' = '+E(total));
     }
     const bag=total===5?[2,2,1,1,1,1,1]:total===20?[10,10,5,5,5,5,2,2,1,1]:[5,5,2,2,2,1,1,1];
     const choices=[];
     for(let mask=1;mask<2**bag.length;mask++){
       const used=bag.filter((v,j)=>mask&(1<<j));
       if(used.reduce((s,n)=>s+n,0)===total&&!choices.some(c=>c.join()===used.join()))choices.push(used);
     }
     const solutions=mix(choices).slice(0,2);
     if(hulp){put('badge',106,top,128,32,{text:'Voorbeeld'});label(340,top+3,340,'Nu jij');top+=46}
     solutions.forEach((used,i)=>{
       const x=6+i*340;frame(x,top,328,242);
       const selected=bag.map(v=>{
         const idx=used.indexOf(v);if(idx<0)return false;used.splice(idx,1);return true;
       });
       const start=shapes.length;
       for(let j=0;j<bag.length;j+=3){
         const row=bag.slice(j,j+3);
         coins(row,x+5,top+7+58*(j/3),318,row.flatMap((_,k)=>selected[j+k]?[k]:[]));
       }
       if(hulp&&!i)for(const s of shapes.slice(start))if(s.key)s.example=true;
     });
     return finish(top+254,hulp);
   }
   if(t==='alleen'){
     const n=pick([10,11,12,13,14,15]);
     const bag=[10,5,5,2,2,2,2,2,2,2,1,1,1];
     say(4,'Ik betaal '+E(n)+'.');
     ['Gebruik alleen munten.','Gebruik minstens één biljet.'].forEach((q,i)=>{
       const y=49+i*223;frame(6,y,668,204);say(y+7,q);
       let rest=n;
       const chosen=bag.map(v=>{if((!i&&v>2)||v>rest)return false;rest-=v;return true});
       [0,3,8].forEach((k,r)=>{const a=bag.slice(k,[3,8,13][r]);coins(a,55,y+43+r*53,570,a.flatMap((_,j)=>chosen[j+k]?[j]:[]))});
     });return finish(492);
   }
   if(t==='turven'||t==='verschil'){
     const tally=t==='turven',amounts=[10,5,2,1];
     const pairs=mix(tally?[[8,10],[13,20],[9,20],[16,20],[7,10],[6,20],[12,20]]:[[7,10],[12,10],[17,20],[9,5],[13,10],[8,10]]).slice(0,4);
     const widths=tally?[120,140,100,100,100,100]:[120,140,246,154];
     const labels=['Prijs','Ik geef',...(tally?amounts.map(E):['Omkring','Verschil'])];
     let x=10;
     widths.forEach((w,c)=>{
       header(x,4,w,56,labels[c]);
       pairs.forEach(([p,g],r)=>{
         const y=60+r*85;
         frame(x,y,w,85);
         if(!c)label(x,y+29,w,E(p));
         else if(c===1)coins([g],x,y+18,w);
         else if(tally){
           let rest=g-p;for(let i=0;i<c-2;i++)rest%=amounts[i];
           const count=Math.floor(rest/amounts[c-2]);
           for(let j=0;j<count;j++)stroke(x+w/2+12*(j-(count-1)/2),y+23,0,39);
         }else if(c===2){
           label(x,y+29,109,'te veel');label(x+110,y+29,136,'te weinig');
           outline(x+(g>p?10:121),y+20,g>p?89:114,45);
         }else line(x+12,y+29,w-24,E(Math.abs(g-p)));
       });x+=w;
     });return finish(416);
   }
   if(t==='koopsommen'){
     const a=pick([3,4,5,6]),b=pick([2,3,4]),total=a+b;
     say(0,'Ik koop een boek voor '+E(a)+' en een map voor '+E(b)+'. Ik geef '+E(20)+'.');
     rows(50,['Som',a+' + '+b+' = '+total],['Totale prijs',E(total)],['Aftrekken','20 − '+total+' = '+(20-total)],['Aanvullen',total+' + '+(20-total)+' = 20'],['Ik krijg terug',E(20-total)]);
     return finish(330);
   }
   if(t==='zakgeld'||t==='bewerking'){
     const times=t==='zakgeld'&&pick([true,false]),n=pick([3,4,5,6,7,8]),a=pick([12,13,14,15,16,18]);
     if(times)question('Noor heeft '+n+' biljetten.','Elk biljet is 10 euro waard.','Hoeveel euro heeft Noor?');
     else question('Sam heeft '+a+' euro gespaard.','Hij koopt een puzzel voor '+n+' euro.','Hoeveel euro heeft Sam nog?');
     if(t==='bewerking'){
       mix([a+' + '+n,a+' − '+n,a+' − '+(n+1)]).forEach((v,i)=>{
         const x=48+220*i;frame(x,155,25,25);label(x+30,154,100,v);
         if(v===a+' − '+n){stroke(x+4,159,17,17);stroke(x+4,176,17,-17)}
       });
     }else answer(156,'Bewerking',times?n+' × 10 = '+n*10:a+' − '+n+' = '+(a-n));
     label(50,218,254,times?'Noor heeft':'Sam heeft nog');line(292,218,110,times?n*10:a-n);label(407,218,80,'euro.');
     return finish(264);
   }
   if(t==='stroken'||t==='restgeld'){
     const a=pick([215,275,325,380]),b=pick([85,95,115,125]);
     if(t==='stroken'){
       question('Lina spaart '+a+' euro.','Mo spaart '+b+' euro minder dan Lina.','Hoeveel spaart Mo?');
       const w=488,part=Math.round(w*(a-b)/a);
       label(0,156,130,'Lina');label(0,210,130,'Mo');
       frame(135,144,w,50);frame(135,198,part,50);frame(135+part,198,w-part,50);
       label(135,156,w,E(a),true);label(135,210,part,'?',true);label(135+part,210,w-part,E(b),true);
       rows(294,['Bewerking',E(a)+' − '+E(b)+' = '+E(a-b)],['Antwoord','Mo spaart '+E(a-b)+'.']);return finish(398);
     }
     const c=pick([17,28,49]);
     question('Lio heeft '+a+' euro.','Hij koopt een fiets van '+b+' euro en een helm van '+c+' euro.','Hoeveel euro heeft Lio over?');
     rows(144,['Bewerking 1',E(b)+' + '+E(c)+' = '+E(b+c)],['Bewerking 2',E(a)+' − '+E(b+c)+' = '+E(a-b-c)],['Antwoord','Lio heeft '+E(a-b-c)+' over.']);return finish(306);
   }
   if(t==='biljettenalle'){
     const total=pick([20,25,30,35,40,45]);
     say(4,'Ik heb '+E(total)+'. Ik gebruik alleen biljetten van € 20, € 10 en € 5.');
     say(36,'Een soort mag ontbreken. De volgorde telt niet mee.');
     const data=[['€ 20','€ 10','€ 5','Totaal']];
     for(let i=0;20*i<=total;i++)for(let j=0;20*i+10*j<=total;j++)data.push([i,j,(total-20*i-10*j)/5,E(total)]);
     const n=data.length-1;
     for(let i=0;i<=33;i++)put('line',10+i*20,90,0,440,{light:true});
     for(let j=0;j<=22;j++)put('line',10,90+j*20,660,0,{light:true});
     data.forEach((r,j)=>r.forEach((v,i)=>{
       const x=10+i*160,y=90+40*j;
       if(j===0)put('head',x,y,160,40,{key:true});
       put('frame',x,y,160,40,{key:true});label(x,y+7,160,String(v),true);
     }));
     line(20,560,640,'Ik vind '+n+' manieren.');return finish(610);
   }
   if(t==='delenprijs'){
     const a=pick([2,3]),b=pick([4,5,7]),factor=pick([3,4,5,6]),total=(a+b)*factor;
     say(0,'Evi en Sam kopen samen plantjes voor '+E(total)+'.');
     say(37,'Voor elke '+a+' euro die Evi betaalt, betaalt Sam '+b+' euro.');
     for(const [i,name] of ['Evi (€)','Sam (€)','Samen (€)'].entries()){
       const y=128+i*54,v=[a,b,a+b][i];
       put('head',10,y,260,54);frame(10,y,260,54);label(10,y+14,260,name,true);frame(270,y,200,54);frame(470,y,200,54);
       label(270,y+14,200,String(v),true);label(470,y+14,200,String(v*factor),true);
     }
     for(const y of [114,306]){
       stroke(370,y,200);stroke(570,y,-10,6);stroke(570,y,-10,-6);
       label(370,y<128?y-32:y+5,200,'× '+factor,true);
     }
     line(18,364,644,'Evi betaalt '+E(a*factor)+' en Sam betaalt '+E(b*factor)+'.');return finish(420);
   }
   if(t==='feest'){
     const n=pick([6,8,10,12]),p=pick([75,85,95]),total=n*(p+25+35),budget=pick([1000,1500,2000]);
     say(6,'Ik heb '+cash(budget)+' voor '+n+' kinderen. Elk kind krijgt van alles één stuk.');
     table(56,[180,142,146,192],['Artikel','Per stuk','Aantal','Samen'],[['Sap',cash(p),n,cash(p*n)],['Beker',cash(25),n,cash(25*n)],['Rietje',cash(35),n,cash(35*n)]],(r,c)=>c>=2);
     rows(286,['Totaal',[p*n,25*n,35*n].map(cash).join(' + ')+' = '+cash(total)],['Antwoord',budget>=total?'Ik houd '+cash(budget-total)+' over.':'Ik kom '+cash(total-budget)+' tekort.']);return finish(390);
   }
   if(t==='spaarplan'){
     const saved=pick([25,37,48,62]),m=pick([8,10,12,15]),price=pick([85,99,115,120]),diff=price-saved;
     const n=Math.ceil(diff/m);
     say(4,'Ik heb '+E(saved)+' en wil een fiets van '+E(price)+' kopen.');
     say(38,'Op het einde van elke maand spaar ik '+E(m)+' extra.');
     rows(96,['Nog nodig',E(price)+' − '+E(saved)+' = '+E(diff)],['Berekening',diff+' : '+m+' = '+Math.floor(diff/m)+(diff%m?' rest '+diff%m:'')],['Antwoord','Ik kan de fiets na '+n+' maanden kopen.']);return finish(258);
   }
   if(t==='breukkorting'){
     const d=mix([2,3,4,6,12]).slice(0,3);
     say(8,'In drie winkels kost dezelfde tas vóór de korting evenveel.');
     table(60,[200,200,260],['Winkel','Korting','In twaalfden'],d.map((v,i)=>['ABC'[i],'1/'+v,(12/v)+'/12']),(r,c)=>c===2,54);
     line(18,306,644,'Ik krijg de grootste korting in winkel '+'ABC'[d.indexOf(Math.min(...d))]+'.');return finish(358);
   }
   if(t==='deelgeheel'){
     const rate=pick([10,20,30,40]),k=pick([3,4,5,6,7,8,9]),discount=rate*k/10;
     say(2,'Ik krijg '+rate+' % korting op een jas. Dat is '+E(discount)+' korting.');
     const data=[['Korting (€)',rate,rate/10,discount],['Prijs zonder korting (€)',100,10,k*10]];
     data.forEach((r,i)=>{
       header(8,104+i*60,94,60,i?'Geheel':'Deel');
       r.forEach((v,j)=>{
         const x=j?352+106*(j-1):102,w=j?106:250;
         frame(x,104+i*60,w,60);label(x,121+i*60,w,String(v),true);
       });
     });
     for(const y of [90,238])for(const x of [405,511]){
       stroke(x,y,106);stroke(x+106,y,-9,6);stroke(x+106,y,-9,-6);
       label(x,y===90?58:243,106,x===405?': 10':'× '+k,true);
     }
     rows(294,['Antwoord','De jas kostte '+E(k*10)+' vóór de korting.'],['Controle',rate+' % van '+E(k*10)+' = '+E(discount)]);return finish(402);
   }
   if(t==='rekenenkeuze'){
     const p=pick([249,399,795,995]),n=pick([3,5,8,10]),exact=pick([true,false]),budget=n*Math.ceil(p/100)+5;
     say(0,'Eén schrift kost '+cash(p)+'. Ik koop er '+n+'.');
     say(36,exact?'Hoeveel betaal ik precies?':'Heb ik genoeg met '+E(budget)+'?');
     rows(94,['Mijn keuze',exact?'Hoofdrekenen':'Schatten'],['Waarom?',exact?'Ik moet het exacte bedrag kennen.':'Ik rond naar boven af en heb dan al genoeg.'],['Bewerking',exact?n+' × '+cash(p)+' = '+cash(n*p):n+' × '+E(Math.ceil(p/100))+' = '+E(n*Math.ceil(p/100))],['Antwoord',exact?'Ik betaal '+cash(n*p)+'.':'Ja, ik heb genoeg.']);return finish(310);
   }
   if(t==='saldo'){
     const a=pick([150,180,210]),b=a-pick([12,18,22]),c=pick([32,37,44]),d=pick([65,80,95]);
     say(0,'Ik begin met '+E(a)+' op mijn rekening. Ik mag onder nul gaan.');
     table(55,[370,290],['Verrichting','Nieuw saldo'],[['Ik betaal '+E(b)+'.',E(a-b)],['Ik betaal nog '+E(c)+'.','− '+E(b+c-a)],['Ik stort '+E(d)+'.',E(a-b-c+d)]],(r,c)=>c===1,62);
     return finish(320);
   }
   if(t==='procentbon'){
     const data=mix([['Rok',5000],['Trui',6500],['Jas',12500],['Hemd',4000]]).map(([name,n])=>{
       const p=pick([10,15,20,25,30,35,40,50]);return [name,cash(n),cash(n*(100-p)/100),p+' %'];
     });
     table(6,[120,180,180,180],['Artikel','Eerst','Nu','Korting'],data,(r,c)=>c===3,60);return finish(320);
   }
   if(t==='begrippen'){
     const n=pick([800,1200,1600,2000]),r=pick([2,3,4,5]);
     const data=mix([['Het bedrag dat ik leen','kapitaal',E(n)],['Het percentage per jaar','rentevoet',r+' %'],['Het bedrag dat ik extra betaal','interest',E(n*r/100)]]);
     say(0,'Ik leen '+E(n)+' voor één jaar tegen '+r+' %. Ik betaal alles na één jaar terug.');
     table(54,[302,188,170],['Betekenis','Begrip','Waarde'],data,(r,c)=>c!==0,68);
     return finish(338);
   }
   if(t==='zoeklening'){
     const n=pick([1400,2400,3500,4200]),r=pick([2,3,4,5]),total=n*(100+r)/100;
     say(4,'Ik betaal '+E(total)+' terug, inclusief '+r+' % interest. Er zijn geen kosten.');
     rows(62,['Kapitaal',E(total)+' : '+(100+r)+' × 100 = '+E(n)],['Interest',E(total)+' − '+E(n)+' = '+E(total-n)],['Antwoord','Ik leende '+E(n)+' en betaal '+E(total-n)+' interest.']);return finish(224);
   }
   if(t==='spaarrente'){
     const n=pick([500,800,1200,1500]),r=pick([2,3,4]),i=n*r/100,j=(n+i)*r;
     say(4,'Ik spaar '+E(n)+' tegen '+r+' % per jaar. Ik stort niets extra.');
     rows(60,['Interest jaar 1',r+' % van '+E(n)+' = '+E(i)],['Na één jaar',E(n)+' + '+E(i)+' = '+E(n+i)],['Interest jaar 2',r+' % van '+E(n+i)+' = '+cash(j)],['Na twee jaar',E(n+i)+' + '+cash(j)+' = '+cash(100*(n+i)+j)]);return finish(276);
   }
   if(t==='sameneten'){
     const a=pick([1150,1250,1595]),b=pick([1375,1460,1640]),c=pick([450,520,680]);
     table(4,[415,245],['Bestelling','Prijs'],[['Pasta van Noor',cash(a)],['Pizza van Mo',cash(b)],['Water voor beiden',cash(c)],['Totaal',cash(a+b+c)]],()=>false,44);
     rows(252,['Noor',cash(a)+' + '+cash(c/2)+' = '+cash(a+c/2)],['Mo',cash(b)+' + '+cash(c/2)+' = '+cash(b+c/2)],['Controle',cash(a+c/2)+' + '+cash(b+c/2)+' = '+cash(a+b+c)]);return finish(412);
   }
 }
 return {tasks,first,years,make};
})();
