// Alle geldwaarden in centen, behalve het expliciete rekenvoorbeeld per liter.
const GeldDerde=(()=>{
 const levels=[
   {jaar:5,label:'5de leerjaar',name:'Kassa en prijzen'},
   {jaar:6,label:'6de leerjaar',name:'Prijzen en handel'}
 ];
 const tasks={
   kassa:['De kassa tellen','Hoeveel zit er in de kassa? Vul de tabel in. Noteer je aanpak met reden, de som en een antwoordzin.'],
   stuk:['Prijs per stuk','Hoeveel kost één stuk? Schrijf de deling en antwoord met een zin.'],
   voordeel:['Voordeelpak','Bereken de actieprijs per stuk. Hoeveel bespaar je per stuk?'],
   ramen:['Schatten of precies rekenen?','Kies bij elke vraag of je mag schatten of precies moet rekenen. Schrijf je berekening en je antwoord.'],
   kortingdeel:['Hoeveel korting krijg ik?','Noteer de namen en bedragen in de tabel. Teken de pijlen met de bewerkingen. Schrijf in een zin hoeveel euro korting je krijgt.'],
   kortingnetto:['Wat betaal ik na korting?','Noteer de namen en bedragen in de tabel. Teken de pijlen met de bewerkingen. Bereken daarna de nieuwe prijs en schrijf je antwoord.'],
   pakken:['Verpakkingen vergelijken','Bereken voor beide verpakkingen de prijs per eenheid. Welke is voordeliger en hoeveel scheelt dat per eenheid?'],
   inhoud:['Prijs per kg, liter, meter of m²','Reken via één eenheid. Maak een verhoudingstabel met pijlen en schrijf de antwoordzin.'],
   tank:['Hoeveel liter getankt?','Hoeveel liter zat er vóór het tanken nog in de tank? Reken in twee stappen en schrijf je antwoord.'],
   actie:['Twee acties vergelijken','Bereken wat je in elke winkel betaalt voor hetzelfde aantal. Waar betaal je minder en hoeveel bespaar je?'],
   stijging:['Prijsstijging','Noteer de namen en bedragen in de tabel. Teken de pijlen met de bewerkingen. Bereken de nieuwe prijs ook met een breuk. Controleer en antwoord.'],
   daling:['Prijsdaling','Noteer de namen en bedragen in de tabel. Teken de pijlen met de bewerkingen. Bereken de nieuwe prijs ook met een breuk. Controleer en antwoord.'],
   opeenvolgend:['Twee prijsveranderingen','Bereken de prijs na elke verandering. Hoeveel procent duurder of goedkoper is het artikel dan in het begin?'],
   inkopen:['Inkoopprijzen vergelijken','Vul de twee totalen in. Kies de goedkoopste leverancier. Bereken daarna de winst of het verlies op de verkoop.'],
   handel:['Winst of verlies in euro en procent','Bereken de inkoopprijs en de verkoopprijs voor de hele partij. Bereken de winst of het verlies in euro en in procent van de inkoopprijs.'],
   verkoop:['Verkoopprijs per stuk','Hoeveel moet de winkel per stuk vragen? Bereken eerst de totale verkoopprijs. Schrijf een antwoordzin.'],
   lening:['Lenen en interest','Noteer het kapitaal en de rentevoet. Bereken de interest voor één jaar en het totale bedrag dat je terugbetaalt.'],
   rentevoet:['De rentevoet zoeken','Bereken eerst de interest voor één jaar. Hoeveel procent van het geleende kapitaal is dat?'],
   bank:['Twee leningen vergelijken','Bereken wat beide leningen na één jaar kosten. Welke lening is voordeliger en hoeveel scheelt het?']
 };
 const years={
   5:['kassa','stuk','voordeel','schat','ramen','kortingdeel','kortingnetto','pakken'],
   6:['pakken','inhoud','tank','actie','stijging','daling','opeenvolgend','inkopen','handel','verkoop','lening','rentevoet','bank']
 };
 const units={
   pakken:[['stift','stiften',85],['kg','kg rijst',230],['liter','liter sap',165],['meter','meter lint',110]],
   inhoud:[['kg','kg appelen',215],['liter','liter verf',825],['meter','meter stof',975],['m²','m² tegels',1890]]
 };
 function make(t,{pick,mix,put,label,line,say,answer,stroke,table,paper,euro,shapes,unitChoice}){
   const E=euro;
   const finish=h=>({title:tasks[t][1],h,shapes});
   const lines=(y,items,gap=54)=>items.forEach(([name,value],i)=>answer(y+i*gap,name,value,175));
   // De pijlen volgen dezelfde bewerking voor het deel en het geheel.
   function arrow(x,y,w,op,above){
     stroke(x,y,w,0);stroke(x+w,y,-10,-6);stroke(x+w,y,-10,6);
     label(x,above?y-30:y+4,w,op,true);
   }
   if(t==='kassa'){
     const coins=[10000,5000,2000,1000,500,200,100,50,20,10];
     const counts=coins.map((v,i)=>pick(i<2?[1,2,3,4]:[5,7,9,12,15,16,18,24,28,32]));
     const amounts=coins.map((v,i)=>v*counts[i]);
     const total=amounts.reduce((a,b)=>a+b);
     table(2,[210,180,270],[['Geldwaarde','Aantal','Bedrag'],...coins.map((v,i)=>[E(v),counts[i],E(amounts[i])])],(r,c)=>r>0&&c===2,41);
     answer(464,'Mijn aanpak','Een rekenmachine telt veel bedragen snel op.');
     for(let i=0;i<2;i++)line(12,518+i*45,656,(i?'+ ':'')+amounts.slice(5*i,5*i+5).map(E).join(' + '));
     line(12,608,656,'= '+E(total));
     answer(662,'Antwoord','Er zit '+E(total)+' in de kassa.');
     return finish(712);
   }
   if(t==='stuk'||t==='voordeel'){
     const [many,one,p]=pick([['schriften','schrift',145],['repen','reep',85],['broodjes','broodje',125],['kaartjes','kaartje',65],['pennen','pen',95]]);
     const n=pick([3,4,5,6,8]),price=p+pick([0,5,10,20,25]),total=price*n;
     if(t==='stuk'){
       say(6,'Voor '+n+' '+many+' betaal ik samen '+E(total)+'.');
       lines(66,[['Bewerking',E(total)+' : '+n+' = '+E(price)],['Antwoord','Eén '+one+' kost '+E(price)+'.']]);
       return finish(170);
     }
     const delta=pick([10,15,20,25,30]);
     say(4,'Eén '+one+' kost normaal '+E(price+delta)+'. In de actie kosten '+n+' '+many+' '+E(total)+'.');
     lines(66,[['Prijs per stuk',E(total)+' : '+n+' = '+E(price)],['Verschil',E(price+delta)+' − '+E(price)+' = '+E(delta)],['Antwoord','Ik bespaar '+E(delta)+' per '+one+'.']]);
     return finish(222);
   }
   if(t==='ramen'){
     const n=pick([3,4,5,6]),a=pick([375,425,585,620]),b=pick([295,395,410]);
     const budget=pick([500,1500]),est=Math.round(a/100)+Math.round(b/100);
     const qs=mix([
       ['Ik heb '+E(budget)+'. Een boek kost '+E(a)+' en een pen '+E(b)+'.','Heb ik zeker genoeg om beide te kopen?','Schatten','ongeveer € '+Math.round(a/100)+' + € '+Math.round(b/100)+' = € '+est,est<budget/100?'Ja, ik heb genoeg.':'Nee, ik heb te weinig.'],
       ['Voor de klas koop ik '+n+' mappen van '+E(a)+' per stuk.','Hoeveel moet ik precies betalen?','Precies rekenen',n+' × '+E(a)+' = '+E(n*a),'Ik betaal '+E(n*a)+'.']
     ]);
     qs.forEach(([q,r,kind,calc,res],i)=>{
       const y=17+268*i;put('panel',3,y-14,674,246);say(y,q);say(y+31,r);
       lines(y+76,[['Mijn keuze',kind],['Berekening',calc],['Antwoord',res]]);
     });
     return finish(524);
   }
   if(['kortingdeel','kortingnetto','stijging','daling'].includes(t)){
     const change=t==='stijging'||t==='daling',up=t==='stijging',sign=up?1:-1;
     const percent=pick(change?[10,15,20,25,30,35]:[10,20,25,50]);
     const start=pick([40,60,80,120,140,160,180]),delta=start*percent/100,end=start+sign*delta;
     const part=up?'Stijging':'Korting';
     say(4,'Een jas kost € '+start+'. '+(up?'De prijs stijgt met ':'Je krijgt ')+percent+' %'+(up?'.':' korting.'));
     const rows=change?[
       ['Oude prijs (€)',100,10,start],[part+' (€)',percent,percent/10,delta],
       ['Nieuwe prijs (€)',100+sign*percent,(100+sign*percent)/10,end]
     ]:[['Korting (€)',percent,percent/10,delta],['Prijs zonder korting (€)',100,10,start]];
     if(!change)rows.forEach((row,i)=>row.unshift(i?'Geheel':'Deel'));
     const y=92,base=y+rows.length*54;
     table(y,change?[270,130,130,130]:[82,234,114,114,116],rows.map(row=>row.map(v=>String(v).replace('.',','))),()=>true,54,'left');
     for(const above of [true,false]){
       const yy=above?y-15:base+15;
       const x=change?345:383,w=change?130:114;
       arrow(x,yy,w,': 10',above);arrow(x+w,yy,w,'× '+start/10,above);
     }
     const a=base+76;
     if(change){
       lines(a,[['Met een breuk',(100+sign*percent)+'/100 × € '+start+' = € '+end],['Controle','€ '+end+(up?' − ':' + ')+'€ '+delta+' = € '+start],['Antwoord','De nieuwe prijs is € '+end+'.']]);
       return finish(a+156);
     }
     if(t==='kortingdeel'){answer(a,'Antwoord','Ik krijg € '+delta+' korting.');return finish(a+50)}
     lines(a,[['Berekening','€ '+start+' − € '+delta+' = € '+end],['Antwoord','Ik betaal € '+end+'.']]);return finish(a+105);
   }
   if(t==='pakken'||t==='inhoud'){
     const [unit,item,base]=units[t].find(([u])=>u===unitChoice)||pick(units[t]);
     const n=pick([3,4,5]),m=pick([6,8,10,12]),p=base+pick([0,5,10,20]),q=p+pick([-15,-10,5,20]);
     if(t==='pakken'){
       say(4,'A bevat '+n+' '+item+' voor '+E(n*p)+'. B bevat '+m+' '+item+' voor '+E(m*q)+'.');
       lines(62,[['A per '+unit,E(n*p)+' : '+n+' = '+E(p)],['B per '+unit,E(m*q)+' : '+m+' = '+E(q)],['Verschil',E(Math.max(p,q))+' − '+E(Math.min(p,q))+' = '+E(Math.abs(p-q))],['Antwoord',(p<q?'A':'B')+' is '+E(Math.abs(p-q))+' goedkoper per '+unit+'.']]);
       return finish(276);
     }
     say(4,n+' '+item+' kost '+E(n*p)+'. Hoeveel kost '+m+' '+item+'?');
     paper(100,[['Aantal '+unit,n,1,m],['Prijs (€)',E(n*p),E(p),E(m*p)]],[180,160,160,160],60);
     for(const above of [true,false]){
       arrow(270,above?85:235,160,': '+n,above);arrow(430,above?85:235,160,'× '+m,above);
     }
     line(12,294,656,'Voor '+m+' '+item+' betaal ik '+E(m*p)+'.');return finish(344);
   }
   if(t==='tank'){
     const rate=pick([1655,1725,1815,1755]),litres=pick([20,24,30,32,36]),after=litres+pick([4,7,11,14]);
     const total=rate*litres/10,fee='€ '+(rate/1000).toFixed(3).replace('.',',');
     say(4,'Ik tank voor '+E(total)+' tegen '+fee+' per liter.');
     say(36,'Na het tanken zit er '+after+' liter in de tank.');
     lines(90,[['Getankt',E(total)+' : '+fee+' = '+litres+' liter'],['Daarvoor',after+' − '+litres+' = '+(after-litres)+' liter'],['Antwoord','Er zat nog '+(after-litres)+' liter in de tank.']]);return finish(248);
   }
   if(t==='actie'){
     const p=pick([120,135,150,165,180]),n=pick([12,18,24,30]);
     const a=p*5*n/6,b=a+pick([-20,15,-15,20])*n/3;
     say(0,'Ik koop '+n+' flessen. In winkel A kost één fles '+E(p)+'.');
     say(32,'Bij elke zes flessen is er één gratis.');
     say(64,'In winkel B kost een pak van drie flessen '+E(b*3/n)+'.');
     lines(120,[['Winkel A',n/6+' × 5 × '+E(p)+' = '+E(a)],['Winkel B',n/3+' × '+E(b*3/n)+' = '+E(b)],['Antwoord','Bij '+(a<b?'A':'B')+' bespaar ik '+E(Math.abs(a-b))+'.']]);
     return finish(280);
   }
   if(t==='opeenvolgend'){
     const a=pick([50,100,150,200,250]),first=pick([10,20,30]),second=pick([10,20,30]);
     const b=a*(100+first)/100,c=b*(100-second),pct=Math.round(Math.abs(c-a*100)/a);
     say(4,'Een jas kost € '+a+'. De prijs stijgt eerst met '+first+' %.');
     say(38,'Daarna krijg je '+second+' % korting op de verhoogde prijs.');
     lines(98,[['Na stijging','€ '+a+' × '+(100+first)+'/100 = € '+b],['Na korting','€ '+b+' × '+(100-second)+'/100 = '+E(c)],['Verschil',E(Math.abs(c-a*100))+' : € '+a+' × 100 = '+pct+' %'],['Antwoord','De jas is '+pct+' % '+(c<a*100?'goedkoper':'duurder')+'.']]);
     return finish(312);
   }
   if(t==='inkopen'){
     const goods=['Bloem','Eieren','Boter','Suiker','Chocolade'];
     const a=[310,465,690,240,875].map(v=>v+pick([0,5,20,30,45]));
     const b=a.map(v=>v+pick([-30,-10,5,35]));
     const sum=arr=>arr.reduce((x,y)=>x+y,0);
     if(sum(a)===sum(b))b[0]+=15;
     const low=Math.min(sum(a),sum(b)),n=pick([24,32,40,48]),sales=n*100;
     say(4,'We kopen alle ingrediënten bij één leverancier en bakken koekjes.');
     say(36,'We verkopen '+n+' zakjes voor € 1 per stuk. Er zijn geen andere kosten.');
     table(84,[252,204,204],[['Ingrediënten','Leverancier A','Leverancier B'],...goods.map((g,i)=>[g,E(a[i]),E(b[i])]),['Totaal',E(sum(a)),E(sum(b))]],(r,c)=>r===6&&c>0,45);
     lines(426,[['Ik koop bij',sum(a)<sum(b)?'Leverancier A':'Leverancier B'],['Berekening',E(Math.max(low,sales))+' − '+E(Math.min(low,sales))+' = '+E(Math.abs(sales-low))],['Antwoord','We maken '+E(Math.abs(sales-low))+(sales>low?' winst.':' verlies.')]]);
     return finish(586);
   }
   if(t==='handel'||t==='verkoop'){
     const n=pick([15,20,25,30,40]),p=pick([800,1200,1600,2000]),pct=pick([-25,-10,10,15,20,25]);
     const sale=p*(100+pct)/100,kind=pct>0?'winst':'verlies',diff=Math.abs(sale-p)*n;
     say(4,'Een winkel koopt '+n+' spellen in voor '+E(p)+' per spel.');
     if(t==='verkoop'){
       say(38,'Bij de verkoop van alle spellen wil de winkel '+E(diff)+' winst maken.');
       lines(98,[['Inkoopprijs',n+' × '+E(p)+' = '+E(n*p)],['Verkoopprijs',E(n*p)+' + '+E(diff)+' = '+E(n*p+diff)],['Per spel',E(n*p+diff)+' : '+n+' = '+E(p+diff/n)],['Antwoord','De winkel vraagt '+E(p+diff/n)+' per spel.']]);return finish(314);
     }
     say(38,'De winkel verkoopt alle spellen voor '+E(sale)+' per stuk.');
     lines(94,[['Inkoopprijs',n+' × '+E(p)+' = '+E(n*p)],['Verkoopprijs',n+' × '+E(sale)+' = '+E(n*sale)],['Verschil',E(Math.max(p,sale)*n)+' − '+E(Math.min(p,sale)*n)+' = '+E(diff)],['Percentage',E(diff)+' : '+E(n*p)+' × 100 = '+Math.abs(pct)+' %'],['Antwoord','De winkel maakt '+E(diff)+' '+kind+' ('+Math.abs(pct)+' %).']]);return finish(368);
   }
   const capital=pick([1200,2000,2400,3000,4000,5000]),rate=pick([2,2.5,3,3.5,4,5]);
   const pct=String(rate).replace('.',',')+' %',interest=capital*rate/100,repay=capital+interest;
   if(t==='bank'){
     const fee=capital/200+pick([-4,6,9,-3]),other=interest-capital/200+fee;
     say(4,'Ik leen € '+capital+' voor één jaar en betaal alles op het einde terug.');
     say(36,'Bank A vraagt '+pct+' rente en geen kosten.');
     say(68,'Bank B vraagt '+String(rate-.5).replace('.',',')+' % rente en € '+fee+' dossierkosten.');
     lines(124,[['Kosten A',pct+' van € '+capital+' = € '+interest],['Rente B',String(rate-.5).replace('.',',')+' % van € '+capital+' = € '+(interest-capital/200)],['Kosten B','€ '+(interest-capital/200)+' + € '+fee+' = € '+other],['Antwoord','Bij bank '+(interest<other?'A':'B')+' betaal ik € '+Math.abs(interest-other)+' minder.']]);return finish(340);
   }
   say(4,'Ik leen € '+capital+' voor één jaar. Er zijn geen andere kosten.');
   if(t==='rentevoet'){
     say(36,'Na één jaar betaal ik in één keer € '+repay+' terug.');
     lines(94,[['Interest','€ '+repay+' − € '+capital+' = € '+interest],['Berekening','€ '+interest+' : € '+capital+' × 100 = '+pct],['Antwoord','De rentevoet is '+pct+'.']]);return finish(254);
   }
   say(36,'De rentevoet is '+pct+'. Ik betaal alles na één jaar terug.');
   lines(94,[['Kapitaal','€ '+capital],['Rentevoet',pct],['Interest',pct+' van € '+capital+' = € '+interest],['In totaal','€ '+capital+' + € '+interest+' = € '+repay],['Antwoord','Ik betaal in totaal € '+repay+' terug.']]);return finish(370);
 }
 return {levels,tasks,years,make,units};
})();
