/* Bedragen met een komma worden intern in hele centen berekend. */
const GeldTweede=(()=>{
 const levels=[3,4].map(jaar=>({jaar,label:jaar+'de leerjaar',name:jaar===3?'Sparen en betalen':'Kopen en vergelijken',values:[]}));
 const tasks={...GeldDerde.tasks,
   sparen:['Spaarbedragen vergelijken','Lees de tabel. Schrijf bij elke vraag de bewerking en de uitkomst met het euroteken.'],
   onmogelijk:['Welk bedrag kan niet?','Kruis het bedrag aan dat je niet kunt maken. Gebruik telkens precies het gevraagde aantal biljetten.'],
   biljetten:['Betalen op verschillende manieren','Maak het bedrag op drie verschillende manieren. Vul telkens beide aantallen in. Ook nul mag.'],
   schat:['Wat kan het kosten?','Schat de prijs. Omkring de meest waarschijnlijke prijs. Controleer je keuze met de betaling en het wisselgeld.'],
   notatie:['Euro en cent verbinden','Verbind de bedragen die evenveel waard zijn.'],
   omzetten:['Bedragen met een nul','Schrijf elk bedrag op twee andere manieren. Let op de nullen.'],
   genoeg:['Heb ik genoeg geld?','Rond elke prijs af op de dichtstbijzijnde euro. Schat het totaal en reken daarna precies.'],
   verhaal:['Wisselgeld berekenen','Onderstreep de gegevens. Omkring de vraag. Schrijf de berekening en een volledige antwoordzin.'],
   bon:['Kasticket aanvullen','Vul het kasticket aan. Schrijf de berekening van het wisselgeld en een antwoordzin.'],
   opties:['Alle mogelijkheden zoeken','Maak een tabel met de producten, hun prijzen, de aantallen en het totaal. Hoeveel mogelijkheden zijn er? Schrijf je antwoord in een zin.'],
   perstuk:['Via één stuk','Maak een verhoudingstabel. Reken via één stuk. Teken de pijlen, schrijf de bewerkingen erbij en antwoord met een zin. Wat gebeurt er met de prijs als je meer koopt?'],
   goedkoop:['Welke verpakking is voordeliger?','Maak twee verhoudingstabellen. Bereken met pijlen de prijs per stuk. Antwoord met een zin.']
 };
 const tables=['inhoud','opties','perstuk','goedkoop'];
 const years={...GeldDerde.years,3:['sparen','onmogelijk','biljetten','schat','notatie','omzetten','genoeg'],4:['verhaal','bon','opties','perstuk','goedkoop','notatie','omzetten','genoeg','schat']};
 const euro=n=>'€ '+(n/100).toFixed(2).replace('.',',');
 function make(l,t,{pick,mix,put,label,line,frame,coins,shapes}){
   let title=tasks[t][1],h;
   const say=(y,msg,key=false)=>label(0,y,680,msg,key);
   const answer=(y,name,value,w=155)=>{label(0,y,w,name);line(w+8,y,660-w,value)};
   const stroke=(x,y,w,d,key=true)=>put('line',x,y,w,d,{key});
   function table(y,widths,rows,hidden=()=>false,step=44,side='top'){
     let x=10;
     widths.forEach((w,c)=>{
       rows.forEach((row,r)=>{
         const top=y+r*step;
         const heading=side==='left'?c===0:r===0;
         if(heading)put('head',x,top,w,step);
         frame(x,top,w,step);
         label(x,top+(step-26)/2,w,String(row[c]),hidden(r,c),heading);
       });x+=w;
     });
   }
   function paper(y,rows,widths,step){
     const height=rows.length*step;
     if(!l.guided){
       for(let i=0;i<=660;i+=20)put('line',10+i,y,0,height,{light:true});
       for(let i=0;i<=height;i+=20)put('line',10,y+i,660,0,{light:true});
     }
     let x=10;
     widths.forEach((w,c)=>{
       rows.forEach((row,r)=>{
         const heading=t==='opties'?r===0:c===0;
         if(heading)put('head',x,y+r*step,w,step,{key:!l.guided});
         put('frame',x,y+r*step,w,step,{key:!l.guided});
         label(x,y+r*step+(step-26)/2,w,String(row[c]),true,heading);
       });x+=w;
     });
   }
   if(GeldDerde.tasks[t])return GeldDerde.make(t,{unitChoice:l.unitChoice,pick,mix,put,label,line,say,answer,stroke,table,paper,euro,shapes});
   if(t==='sparen'){
     const names=mix(['Lina','Mats','Sam','Aya','Noor','Lou']).slice(0,5);
     const v=mix([70,120,190,240,310].map(n=>n+pick([5,12,23,37])));
     table(6,Array(5).fill(132),[names,v.map(n=>'€ '+n)]);
     let y=110;
     for(const [a,b] of [[0,1],[2,3],[4,0],[1,3],[2,4]]){
       const [i,j]=v[a]>v[b]?[a,b]:[b,a],more=y===194||y===362;
       say(y,more?'Hoeveel meer heeft '+names[i]+' gespaard dan '+names[j]+'?':'Hoeveel hebben '+names[i]+' en '+names[j]+' samen gespaard?');
       line(40,y+35,600,'€ '+v[i]+(more?' − ':' + ')+'€ '+v[j]+' = € '+(more?v[i]-v[j]:v[i]+v[j]));y+=84;
     }h=y;
   }else if(t==='onmogelijk'){
     const n=pick([4,5,6,7,8]),bad=n*5+15*pick([1,2,3])+pick([5,10]);
     say(0,'Gebruik '+n+' biljetten van € 5 of € 20. Je mag beide soorten combineren.');
     coins([5,20],206,42,268);
     mix([...mix(Array.from({length:n+1},(_,i)=>5*n+15*i)).slice(0,3),bad]).forEach((a,i)=>{
       const x=34+i*166;frame(x,119,24,24);label(x+28,118,98,'€ '+a);
       if(a===bad){stroke(x+4,123,16,16);stroke(x+4,139,16,-16)}
     });h=165;
   }else if(t==='biljetten'){
     const a=pick([40,45,50,55,60,65,70,75]);
     say(2,'Ik betaal € '+a+' met biljetten van € 5 en € 20.');
     coins([5,20],10,48,660);
     for(let i=0;i<3;i++){
       const y=118+i*52;
       label(0,y,130,'Manier '+(i+1));
       line(145,y,76,(a-20*i)/5);label(221,y,125,'× € 5    +');
       line(347,y,76,i);label(424,y,190,'× € 20   =   € '+a);
     }
     h=272;
   }else if(t==='schat'){
     const [item,v]=pick([['een nieuwe fiets',32000],['een brood',280],['een rugzak',3500],['een appel',45],['een potlood',65],['een paar sportschoenen',5600]]);
     say(6,'Wat betaal je ongeveer voor '+item+'?');
     mix([v,Math.round(v/10),v*10]).forEach((a,i)=>{
       label(10+220*i,58,220,euro(a));if(a===v)put('outline',42+220*i,48,156,46,{key:true});
     });
     const given=[100,200,500,1000,2000,5000,10000,50000].find(n=>n>v);
     say(119,'Ik geef '+euro(given)+' en krijg '+euro(given-v)+' terug.');
     answer(166,'Controle',euro(given)+' − '+euro(given-v)+' = '+euro(v));h=216;
   }else if(t==='notatie'||t==='omzetten'){
     const base=pick([2,3,4,5,6,7,8]);
     const vals=mix([base*100+5,base*100+50,base*100,(base+1)*100+5]);
     const formats=[euro,n=>Math.floor(n/100)+' euro en '+n%100+' cent',n=>n+' cent'];
     if(t==='omzetten'){
       table(4,[166,310,184],[['Bedrag','Euro en cent','Cent'],...vals.map(n=>formats.map(f=>f(n)))],(r,c)=>r>0&&c!==(r-1)%3,54);h=282;
     }else{
       const cols=[vals,mix(vals),mix(vals)];
       const dots=[100,244,436,580];
       cols.forEach((list,c)=>list.forEach((n,i)=>{
         const y=10+59*i;
         label([0,252,590][c],y,[90,176,90][c],formats[c](n));
         if(c)put('dot',dots[2*c-1]-4,y+9,8,8);
         if(c<2){
           const x=dots[2*c];
           put('dot',x-4,y+9,8,8);
           stroke(x,y+13,dots[2*c+1]-x,(cols[c+1].indexOf(n)-i)*59);
         }
       }));h=236;
     }
   }else if(t==='genoeg'){
     const a=pick([599,675,720,805]),b=pick([195,285,320,345]),s=a+b;
     say(4,'Ik heb € 10. Ik wil een boek van '+euro(a)+' en een pen van '+euro(b)+' kopen.');
     answer(59,'Ik schat','€ '+Math.round(a/100)+' + € '+Math.round(b/100)+' = € '+(Math.round(a/100)+Math.round(b/100)));
     answer(117,'Precies',euro(a)+' + '+euro(b)+' = '+euro(s));
     answer(175,'Genoeg geld?',s>1000?'Nee, ik kom '+euro(s-1000)+' tekort.':'Ja, ik houd '+euro(1000-s)+' over.');h=226;
   }else if(t==='verhaal'){
     const a=pick([625,675,780,825,950,1195]),b=pick([0,0,219,345]),s=a+b;
     const r=Math.ceil(a/100)*100;
     say(6,'Ik koop een boek voor '+euro(a)+(b?' en een pen voor '+euro(b):'')+'.');
     say(46,'Ik betaal met € 20.');say(92,'Hoeveel geld krijg ik terug?');
     stroke(340-(b?220:128),34,b?440:256,0);stroke(252,74,176,0);
     put('outline',196,85,288,42,{key:true});
     answer(154,'Berekening',b?euro(a)+' + '+euro(b)+' = '+euro(s):'€ 20 − '+euro(a)+' = € 20 − € '+r/100+' + '+euro(r-a));
     line(163,205,497,b?'€ 20 − '+euro(s)+' = '+euro(2000-s):'= '+euro(2000-s));
     answer(267,'Antwoord','Ik krijg '+euro(2000-s)+' terug.');h=315;
   }else if(t==='bon'){
     const a=pick([135,175,205,225]),b=pick([69,85,95]),n=pick([2,3,4]),s=a*n+b*3;
     table(6,[180,128,180,172],[['Artikel','Aantal','Per stuk','Samen'],['Schrift',n,euro(a),euro(a*n)],['Potlood',3,euro(b),euro(3*b)],['Totaal','','',euro(s)],['Betaald','','','€ 20']],(i,j)=>i>0&&i<4&&j===3,48);
     answer(274,'Berekening','€ 20 − '+euro(s)+' = '+euro(2000-s));
     answer(329,'Antwoord','Ik krijg '+euro(2000-s)+' terug.');h=376;
   }else if(t==='opties'){
     const [a,b,c,total]=pick([[2,3,5,12],[2,4,5,12],[2,3,4,10],[3,4,5,15],[2,3,5,14],[3,4,6,18]]);
     say(2,'Een pen kost € '+a+', een stift € '+b+' en een map € '+c+'. Ik besteed precies € '+total+'.');
     say(36,'Ik mag van elk artikel nul, één of meer stuks kopen.');
     const rows=[['Pen (€ '+a+')','Stift (€ '+b+')','Map (€ '+c+')','Totaal']];
     for(let i=0;i*a<=total;i++)for(let j=0;j*b+i*a<=total;j++){
       const rest=total-i*a-j*b;
       if(rest%c===0)rows.push([i,j,rest/c,'€ '+total]);
     }
     const n=rows.length-1;
     while(rows.length<9)rows.push(['','','','']);
     paper(84,rows,[160,160,160,180],40);
     line(24,464,632,'Ik vind '+n+' mogelijkheden.');h=510;
   }else{
     const compare=t==='goedkoop',n=pick([3,4,5]),m=pick([6,8,10]),u=pick([45,65,75,85,95,115]),v=u+pick([-10,5,15]);
     function ratio(y,k,p,extra){
       const values=extra?[k,1,m]:[k,1];
       paper(y,[['Aantal',...values],['Prijs',...values.map(q=>euro(q*p))]],extra?[180,160,160,160]:[220,220,220],60);
       for(const top of [true,false]){
         const yy=top?y-15:y+135;
         for(let j=0;j<values.length-1;j++){
           const x=extra?270+160*j:340,w=extra?160:220;
           stroke(x,yy,w,0);stroke(x+w,yy,-10,-6);stroke(x+w,yy,-10,6);
           label(x,top?yy-30:yy+3,w,j?'× '+m:': '+k,true);
         }
       }
     }
     if(compare){
       say(0,'Pak A bevat '+n+' pennen voor '+euro(n*u)+'. Pak B telt '+m+' pennen voor '+euro(m*v)+'.');
       say(30,'In welk pak kost één pen het minst?');
       ratio(110,n,u,false);ratio(330,m,v,false);
       line(20,508,640,'In pak '+(u<v?'A':'B')+' is één pen het goedkoopst.');h=550;
     }else{
       say(4,n+' schriften kosten samen '+euro(n*u)+'. Hoeveel kosten '+m+' schriften?');
       ratio(90,n,u,true);line(30,282,620,m+' schriften kosten samen '+euro(m*u)+'.');answer(346,'Besluit','Hoe meer schriften, hoe hoger de prijs.');h=400;
     }
   }
   return {title,h,shapes};
 }
 return {levels,tasks,tables,years,make};
})();
