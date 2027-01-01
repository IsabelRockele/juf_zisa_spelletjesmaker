'use strict';
function derdeGraad({add,range,line,pic,tower}){
 const fmt=x=>typeof x==='number'?String(+x.toFixed(7)).replace('.',','):x;
 const ans=(s,x,w=90)=>line(s,fmt(x),w);
 const fields=(s,...rows)=>'<div class="ans">'+rows.map(([q,x,u='',w=93])=>'<div><span>'+q+'</span>'+ans(s,x,w)+'<span>'+u+'</span></div>').join('')+'</div>';
 const title=x=>'<strong>'+x+'</strong>';
 const table=(heads,rows)=>'<table class="seniorTable"><thead><tr>'+heads.map(h=>'<th>'+h+'</th>').join('')+'</tr></thead><tbody>'+rows.map(r=>'<tr>'+r.map(x=>'<td>'+x+'</td>').join('')+'</tr>').join('')+'</tbody></table>';
 const fill=(s,x)=>'<b class="thirdKey">'+(s?fmt(x):'')+'</b>';
 const calc=(s,x,q='Berekening')=>'<div class="thirdWork">'+q+ans(s,x,0)+'</div>';
 const sets={length:'km hm dam m dm cm mm',mass:'kg hg dag g dg cg mg',volume:'kl hl dal l dl cl ml',area:'km² hm² dam² m² dm² cm² mm²',solid:'m³ dm³ cm³ mm³'};
 for(const [t,list] of Object.entries(sets)){
  const units=list.split(' '),step=t==='area'?2:t==='solid'?3:1,base=10**step;
  add(t,'metric_'+t,'Maattabel met kommagetallen','Zet de cijfers op de juiste plaats in de tabel. Herleid daarna naar de gevraagde maat.',[305,702,164,580,403,260,941,620,905,213,804,159].map((n,i)=>[n,i]),([n,i],s,c)=>{
   const end=step===1?2+i%5:1+i%(units.length-1),from=i%2?end:end-1,to=i%2?end-1:end;
   const digits=String(n).padStart((end+1)*step,'0');
   const heads=units.map((u,j)=>c.heads==='all'||(c.heads!=='none'&&(j+i)%2===0)?u:fill(s,u));
   const cells=units.map((_,j)=>range(step).map(k=>{const idx=j*step+k;return '<span>'+fill(s,idx<digits.length-3&&!(step===3&&idx===digits.length-4)||idx>=digits.length?'':digits[idx])+'</span>'}).join(''));
   return title(fmt(n/base**(end-from))+' '+units[from])+ '<div class="places">'+table(heads,[cells])+'</div>= '+ans(s,n/base**(end-to),158)+' '+units[to]
  },1);
 }
 for(const [t,units] of [['length',['km','hm','dam','m','dm','cm','mm']],['mass',['kg','hg','dag','g','dg','cg','mg']],['volume',['kl','hl','dal','l','dl','cl','ml']],['area',sets.area.split(' ')]]){
  add(t,'reason_'+t,'Wat verandert bij het herleiden?','Vul de herleiding aan. Schrijf telkens hoeveel keer groter of kleiner de eenheid en het maatgetal worden.',range(10),(i,s)=>{
   const a=i%5,b=a+1+i%2,down=i%4<2,f=(t==='area'?100:10)**(b-a),n=(i+1)*1.5;
   return title(fmt(down?n:n*f)+' '+units[down?a:b]+' = ')+ans(s,down?n*f:n,116)+' '+units[down?b:a]+fields(s,['Eenheid',f+' × '+(down?'kleiner':'groter'),'',176],['Maatgetal',f+' × '+(down?'groter':'kleiner'),'',176])
  });
 }
 for(const [t,units] of [['length',['m','dm','cm','mm']],['mass',['g','dg','cg','mg']],['volume',['l','dl','cl','ml']]]){
  add(t,'compose_'+t,'Van vier maten naar één','Tel de maten samen. Schrijf als kommagetal en daarna in de kleinste eenheid.',[3015,2064,1503,4708,5125,8091,6512,2356],(n,s)=>title([...String(n)].map((d,i)=>d+' '+units[i]).join(' + '))+fields(s,[ '=',n/1000,units[0],130],['=',n,units[3],130]));
 }
 add('length','mapScale','Afstand op een kaart','Meet de route van A tot B in cm. Bereken de echte afstand in meter en daarna in kilometer.',[[4,25000],[6,50000],[5,20000],[3,50000],[5,10000],[6,25000]],([n,k],s)=>title('Schaal 1 : '+k/1000+' 000')+'<div class="segment" style="width:'+n+'cm"><span>A</span><span>B</span></div>'+fields(s,['Op de kaart',n,'cm'],['In het echt',n*k/100,'m'],['Dat is',n*k/100000,'km']));
 add('mass','tiny','Van milligram tot ton','Kies de passende maat uit mg, cg, dg, g, kg en ton.',[['Een vitaminepil bevat 80','mg','vitamine C.'],['Een paperclip weegt 1','g','.'],['Een fiets weegt 14','kg','.'],['Een volle vrachtwagen weegt 26','ton','.'],['Een zakje van 10 g bevat 100','dg','.'],['Een kraal van 0,25 g weegt 25','cg','.']],([q,a,u],s)=>q+' '+ans(s,a,64)+(u==='.'?'':' ')+u);
 add('volume','bigLiquid','Grote inhoudsmaten','Herleid naar liter. Bereken hoeveel volle vaten of flessen je kunt vullen.',[['regenwater',3,'kl',200],['appelsap',8,'hl',2],['melk',12,'dal',1],['water',5,'kl',250],['olie',3,'hl',5],['sap',15,'dal',2]],([q,n,u,b],s)=>{
  const l=n*({kl:1000,hl:100,dal:10})[u];
  return title(n+' '+u+' '+q)+'<br>'+ (b>5?'Vaten':'Flessen')+' van '+b+' l'+fields(s,['Inhoud',l,'l'],['Aantal',l/b])
 });
 const massHeaders=['Bruto','Netto','Tarra'];
 const names=['Brutomassa','Nettomassa','Tarramassa'];
 add('mass','recognisePack','Wat is bruto, netto of tarra?','Schrijf bij elke prent het juiste woord. Kies uit brutomassa, nettomassa en tarramassa.',[[57,'Blik met koekjes',0],[16,'De appel zonder zak',1],[58,'De lege doos',2],[9,'De lege emmer',2],[59,'Alleen de bananen',1],[10,'Vol blikje frisdrank',0]],([id,q,i],s)=>pic(id,92)+q+'<br>'+ans(s,names[i],220));
 add('mass','massRows','Verpakkingen in kg en g','Herleid eerst naar gram. Vul de ontbrekende massa in elke rij in.',range(6),(i,s)=>table(massHeaders,range(3).map(j=>{
  const net=1100+150*i+250*j,tare=50+25*(i+j),m=(i+j)%3;
  return [net+tare,net,tare].map((x,k)=>k===m?fill(s,x+' g'):k===(m+1)%3?fmt(x/1000)+' kg':x+' g')
 })),1);
 add('mass','freight','Verpakkingen en procenten','Vul het schema in. Bereken de massa van de verpakking en van de inhoud.',[['kist peren',20,15],['doos boeken',8,5],['mand appels',12,10],['krat tomaten',16,25]],([q,n,p],s)=>'Een '+q+' weegt bruto '+n+' kg. De verpakking weegt '+p+' % van dat totaal.'+table(massHeaders,[[fill(s,n+' kg'),fill(s,fmt(n*(100-p)/100)+' kg'),fill(s,fmt(n*p/100)+' kg')]])+calc(s,p+' % van '+n+' kg = '+fmt(n*p/100)+' kg','Tarra')+calc(s,n+' kg − '+fmt(n*p/100)+' kg = '+fmt(n*(100-p)/100)+' kg','Netto'),1);

 const ink='#183f59',red='#c03545',green='#087653',blue='#1163ab';
 const svg=(w,h,body,width='250px')=>'<svg width="'+width+'" viewBox="0 0 '+w+' '+h+'" class="thirdDrawing" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="'+ink+'" stroke-width="0.5" stroke-linejoin="round">'+body+'</svg>';
 const seg=(x,y,X,Y,color=ink,dash=false)=>'<line x1="'+x+'" y1="'+y+'" x2="'+X+'" y2="'+Y+'" stroke="'+color+'" stroke-width="0.65" '+(dash?'stroke-dasharray="1.5 1"':'')+'/>';
 const poly=p=>'<polygon points="'+p+'"/>';
 const ellipse=(x,y,a,b)=>'<ellipse cx="'+x+'" cy="'+y+'" rx="'+a+'" ry="'+b+'"/>';
 const plane=[[4,2],[5,3],[3,2],[5,2],[4,3],[6,3]];
 for(const tri of [false,true]){
  add('area',tri?'triangleBase':'shear',tri?'Driehoek verdubbelen':'Van parallellogram naar rechthoek',tri?'Teken een tweede, gelijke driehoek zodat je een parallellogram krijgt. Duid in de eerste driehoek de basis rood en de hoogte groen aan. Meet en bereken de oppervlakte van één driehoek.':'Duid de onderste basis rood aan. Teken vanuit de linkerbovenhoek de hoogte groen. Teken rechts met stippellijnen de verplaatste driehoek. Meet en bereken de oppervlakte.',plane,([b,h],s)=>{
   const x=10*b,y=h*10,r=x+10;
   return svg(76,42,'<g transform="translate('+((66-x)/2)+' '+((42-y)/2)+')">'+poly('0,'+y+' '+x+','+y+' '+(tri?'':r+',0 ')+'10,0')+(s?seg(0,y,x,y,red)+seg(10,0,10,y,green)+(tri?seg(10,0,r,0,blue,true)+seg(r,0,x,y,blue,true):seg(r,0,r,y,blue,true)+seg(x,y,r,y,blue,true)):'')+'</g>','76mm')+
    fields(s,['Basis',b,'cm'],['Hoogte',h,'cm'],['Formule',tri?'b × h : 2':'b × h','',150],['Oppervlakte',b*h/(tri?2:1),'cm²'])
  });
 }
 add('area','rhombus','Ruit en diagonalen','Teken de diagonalen. Meet ze en bereken de oppervlakte van de ruit.',plane.filter(([a,b])=>a!==b),([a,b],s)=>svg(70,40,poly('35,'+(20-b*5)+' '+(35+a*5)+',20 35,'+(20+b*5)+' '+(35-a*5)+',20')+(s?seg(35-a*5,20,35+a*5,20,red)+seg(35,20-b*5,35,20+b*5,green):''),'70mm')+fields(s,['Lange diagonaal',a,'cm'],['Korte diagonaal',b,'cm'])+calc(s,a+' × '+b+' : 2 = '+fmt(a*b/2)+' cm²'));
 add('area','trapezium3','Een trapezium meten','Meet de twee evenwijdige zijden. Teken en meet de hoogte. Bereken de oppervlakte.',plane,([a,h],s)=>svg(70,42,poly('5,36 '+(5+a*10)+',36 '+(a*10-5)+','+(36-h*10)+' 15,'+(36-h*10))+(s?seg(15,36-h*10,15,36,green):''),'70mm')+fields(s,['Grote basis',a,'cm'],['Kleine basis',a-2,'cm'],['Hoogte',h,'cm'])+calc(s,'('+a+' + '+(a-2)+') × '+h+' : 2 = '+(a-1)*h+' cm²'));
 add('area','regular3','Een regelmatige veelhoek verdelen','Verbind het middelpunt met alle hoekpunten. Bereken eerst de oppervlakte van één driehoek en dan die van de hele figuur. Gebruik de gegeven afgeronde maten.',[5,6,7,8,9,10],(n,s)=>{
  const pts=range(n).map(i=>[35+30*Math.sin((2*i+1)*Math.PI/n),35+30*Math.cos((2*i+1)*Math.PI/n)]),h=Math.round(20/Math.tan(Math.PI/n))/10;
  return svg(70,70,poly(pts.join(' '))+'<circle cx="35" cy="35" r="0.7" fill="'+ink+'"/>'+(s?pts.map(([x,y])=>seg(35,35,x,y,blue)).join('')+seg(35,35,35,pts[0][1],green,true):''),'165px')+'Zijde 4 cm · hoogte van één driehoek '+fmt(h)+' cm'+fields(s,['Driehoeken',n],['Eén driehoek',2*h,'cm²'],['Hele figuur',2*h*n,'cm²'])
 });
 add('area','round3','Omtrek en oppervlakte van de cirkel','Meet de straal. Vul de diameter in. Bereken de omtrek en de oppervlakte met π ≈ 3,14.',[1,1.5,2,2.5,3],(r,s)=>svg(66,66,ellipse(33,33,10*r,10*r)+seg(33,33,33+r*10,33,red)+'<circle cx="33" cy="33" r=".6" fill="'+ink+'"/>','66mm')+fields(s,['Straal',r,'cm'],['Diameter',2*r,'cm'],['Omtrek',6.28*r,'cm'],['Oppervlakte',3.14*r*r,'cm²']));
 add('area','land3','Perceel in hectare, are en centiare','Bereken de oppervlakte van het rechthoekige perceel. Splits daarna in landmaten. Vul ook nullen in.',[[125,96],[170,75],[245,88],[152,102],[180,64],[236,72]],([a,b],s)=>title('Perceel van '+a+' m bij '+b+' m')+calc(s,a+' × '+b+' = '+a*b+' m²')+table(['ha','a','ca'],[[10000,100,1].map(f=>fill(s,Math.floor(a*b/f)%100))])+fields(s,['Samen',a*b/10000,'ha',138]));
 add('area','landEq','Landmaten herleiden','Schrijf dezelfde oppervlakte in de twee gevraagde maten.',[[2.6,'ha',260,'a',26000,'m²'],[3.5,'a',350,'ca',350,'m²'],[0.8,'km²',80,'ha',8000,'a'],[72,'ca',72,'m²',0.72,'a'],[15400,'m²',154,'a',1.54,'ha'],[42,'a',4200,'m²',0.42,'ha']],([a,u,b,v,c,w],s)=>title(fmt(a)+' '+u)+fields(s,['=',b,v,128],['=',c,w,128]));

 function box(a,b,h){
  const x=45*a/Math.max(a,h,b),y=x*h/a,d=x*b/a*.44;
  return svg(x+d+5,y+d+5,'<g transform="translate(2 2)">'+poly('0,'+d+' '+d+',0 '+(d+x)+',0 '+(d+x)+','+y+' '+x+','+(y+d)+' 0,'+(y+d))+seg(0,d,x,d)+seg(x,d,x+d,0)+seg(x,d,x,d+y)+seg(0,d+y,d,y,blue,true)+seg(d,0,d,y,blue,true)+seg(d,y,x+d,y,blue,true)+'</g>','170px')
 }
 for(const cube of [true,false]){
  add('solid',cube?'cube3':'beam3',cube?'Kubus onderzoeken':'Balk onderzoeken','Bereken de totale oppervlakte en het volume. Schrijf telkens eerst de formule.',[[4,3,2],[5,4,3],[6,2,4],[8,5,4],[7,4,5]],([a,b,h],s)=>{
   if(cube)b=h=a;
   return box(a,b,h)+title(cube?'Ribbe '+a+' cm':a+' cm × '+b+' cm × '+h+' cm')+calc(s,cube?'6 × z × z':'2 × (l × b + l × h + b × h)','Formule oppervlakte')+fields(s,['Oppervlakte',2*(a*b+a*h+b*h),'cm²'])+calc(s,cube?'z × z × z':'l × b × h','Formule volume')+fields(s,['Volume',a*b*h,'cm³'])
  });
 }
 const cylinder=(r,h)=>{const a=r*6,y=h*6;
 return svg(2*a+6,y+22,ellipse(a+3,10,a,7)+seg(3,10,3,y+10)+seg(2*a+3,10,2*a+3,y+10)+seg(a+3,10,2*a+3,10,red)+'<path d="M3 '+(y+10)+' a'+a+' 7 0 0 0 '+2*a+' 0"/><path stroke-dasharray="1 1" d="M3 '+(y+10)+' a'+a+' 7 0 0 1 '+2*a+' 0"/>','145px')};
 const cyl=[[3,7],[4,6],[5,8],[2,5],[6,9],[4,8]];
 add('solid','cylinderNet','Van cilinder naar ontvouwing','Teken de twee grondvlakken bij de mantel. Gebruik je passer. Bereken de lengte van de mantel en de oppervlakte van één grondvlak met π ≈ 3,14.',[1,1.5,2,2.5],(r,s)=>{
  const w=62.8*r,x=(166-w)/2,y=20*r+5;
  return title('Straal '+fmt(r)+' cm · hoogte 3 cm')+svg(166,y*2+30,poly(x+','+y+' '+(x+w)+','+y+' '+(x+w)+','+(y+30)+' '+x+','+(y+30))+(s?'<g stroke="#087653">'+ellipse(83,y-r*10,r*10,r*10)+ellipse(83,y+30+r*10,r*10,r*10)+'</g>':''),'166mm')+fields(s,['Lengte van de mantel',6.28*r,'cm'],['Oppervlakte van één grondvlak',3.14*r*r,'cm²'])
 },1);
 add('solid','skin','Mantel en totale oppervlakte','Denk de mantel van de gesloten cilinder open als een rechthoek. Bereken de maten en de oppervlakte. Gebruik π ≈ 3,14.',cyl,([r,h],s)=>cylinder(r,h)+title('Straal '+r+' cm · hoogte '+h+' cm')+fields(s,['Lengte mantel',6.28*r,'cm'],['Breedte mantel',h,'cm'],['Mantel',6.28*r*h,'cm²'],['Twee cirkels',6.28*r*r,'cm²'],['Totaal',6.28*r*(h+r),'cm²']));
 add('solid','cylinderV','Volume van een cilinder','Bereken het grondvlak en het volume. Hoeveel liter past erin? Gebruik π ≈ 3,14. De maten zijn binnenmaten.',cyl,([r,h],s)=>cylinder(r,h)+title('Straal '+r+' dm · hoogte '+h+' dm')+calc(s,'π × r × r × h','Formule volume')+fields(s,['Grondvlak',3.14*r*r,'dm²'],['Volume',3.14*r*r*h,'dm³'],['Inhoud',3.14*r*r*h,'l']));
 add('solid','layer3','Samengesteld bouwsel','Je ziet het vooraanzicht. Het bouwsel is twee blokjes diep. De achterste rij is precies gelijk aan de voorste. Elke kubus heeft een ribbe van 2 cm. Bereken het volume van het hele bouwsel.',[[2,2,3,4],[3,3,1],[4,3,2,1],[1,3,3,1],[3,2,2]],(v,s)=>{
  const n=v.reduce((x,y)=>x+y);
  return tower(v)+fields(s,['Vooraan',n,'blokjes'],['In totaal',2*n,'blokjes'],['Eén blokje',8,'cm³'],['Bouwsel',n*16,'cm³'])
 });
 add('solid','aquarium','Waterpeil stijgt','De bak is 30 cm hoog. Bereken het volume water en de inhoud in liter. Hoeveel liter moet erbij om het waterpeil te laten stijgen?',[[50,20,12,4],[40,30,15,3],[60,25,18,5],[45,20,14,2]],([a,b,h,d],s)=>title('Bodem '+a+' cm × '+b+' cm')+'<br>Waterhoogte '+h+' cm<br>Stijging '+d+' cm'+calc(s,a+' × '+b+' × '+h+' = '+a*b*h+' cm³')+fields(s,['Eerst',a*b*h/1000,'l'],['Erbij',a*b*d/1000,'l']));
 add('solid','density','Water en andere stoffen','Een liter water weegt ongeveer 1 kg. Bereken de massa van hetzelfde volume water en van de andere stof. Welke is zwaarder?',[['olie',0.92,5],['honing',1.4,2],['zand',1.6,4],['melk',1.03,3],['kurk',0.24,6]],([q,x,n],s)=>title(n+' dm³ '+q)+'<br>1 dm³ '+q+' weegt '+fmt(x)+' kg.'+fields(s,[ 'Inhoud',n,'l'],['Water',n,'kg'],['Andere stof',x*n,'kg'],['Zwaarder',x>1?q:'water']));
 add('solid','litres3','Van kubieke maten naar liter','Herleid het volume. Vul beide inhoudsmaten in.',[[2500,'cm³',2.5],[3.6,'dm³',3.6],[0.12,'m³',120],[485,'cm³',0.485],[0.025,'m³',25],[15,'dm³',15]],([x,u,n],s)=>title(fmt(x)+' '+u)+fields(s,['=',n,'l',143],['=',n*1000,'ml',143]));
 add('temp','crossZero','Via het vriespunt','Vul in hoeveel graden de temperatuur per sprong verandert. Bereken het verschil. Schrijf of de temperatuur stijgt of daalt.',[[-6,8],[4,-9],[-3,11],[10,-5],[2,-7],[-8,2]],([a,b],s)=>title(a+' °C → 0 °C → '+b+' °C')+fields(s,['Tot 0 °C',Math.abs(a),'°C'],['Vanaf 0 °C',Math.abs(b),'°C'],['Verschil',Math.abs(a-b),'°C'],['Het kwik',a<b?'stijgt':'daalt']));
 add('temp','mean3','Gemiddelde temperatuur','Bereken de gemiddelde temperatuur van de vier metingen. Schrijf je berekening op.',[[4,8,12,6],[-4,2,7,3],[6,10,15,11],[-3,1,6,2],[-7,-1,2,-2]],(v,s)=>table(['6 u','10 u','14 u','18 u'],[v.map(x=>x+' °C')])+calc(s,'('+v.map((x,i)=>i?(x<0?' − '+Math.abs(x):' + '+x):x).join('')+') : 4')+fields(s,['Gemiddeld',v.reduce((a,b)=>a+b)/4,'°C']));

 add('time','speedTable','Afstand, tijd en snelheid','Vul in elke rij het ontbrekende gegeven in. Let op de eenheden.',range(9),(i,s,c)=>{
  const km=c.speed!=='ms';
  return table(['Afstand ('+(km?'km':'m')+')','Tijd ('+(km?'u':'s')+')','Snelheid ('+(km?'km/u':'m/s')+')'],range(3).map(j=>{
   const v=(km?12:3)+2*i+4*j,t=km?[0.5,2,1.5][j]:3+j+i;
   return [v*t,t,v].map((x,k)=>k===(i+j)%3?fill(s,x):fmt(x))
  }))
 },1);
 add('time','pace','Gemiddelde snelheid','Vul de verhoudingstabel aan. Bereken de gemiddelde snelheid per uur.',[['Noor fietst',12,45],['Sam wandelt',6,90],['De trein rijdt',70,30],['De bus rijdt',18,20],['Lies loopt',8,40],['Cas fietst',15,50]],([q,d,t],s)=>{
  const m=[30,15,10,5].find(x=>t%x===0&&x<t);
  return title(q+' '+d+' km in '+t+' minuten.')+table(['Tijd in minuten',t,m,60],[['Afstand in km',d,fill(s,d*m/t),fill(s,d*60/t)]])+fields(s,['Gemiddelde snelheid',d*60/t,'km/u'])
 },1);
 add('time','speedChange','Van km/u naar m/s','Vul de verhoudingstabel aan. Zet eerst de afstand om naar meter. Bereken hoeveel meter per seconde dat is.',[18,36,72,90,108,144],(v,s)=>title(v+' km/u')+table(['Tijd','1 uur','1 minuut','1 seconde'],[['Afstand',fill(s,v*1000+' m'),fill(s,v*1000/60+' m'),fill(s,fmt(v/3.6)+' m')]])+fields(s,['Snelheid',v/3.6,'m/s']),1);
 add('time','journey','Reistijd met de fiets','Bereken de rijtijd. Tel de pauze erbij en bepaal het aankomstuur.',[[8,15,18,12,10],[9,40,30,20,20],[13,50,24,16,15],[10,35,15,12,25],[14,20,21,14,30]],([h,m,d,v,p],s)=>{
  const t=d*60/v,end=h*60+m+t+p;
  return 'Je vertrekt om '+h+' u. '+m+' min. Je fietst '+d+' km met een gemiddelde snelheid van '+v+' km/u tijdens het rijden. Onderweg rust je '+p+' minuten.'+fields(s,['Rijtijd',t,'min'],['Met pauze',t+p,'min'],['Aankomst',Math.floor(end/60)+' u. '+String(end%60).padStart(2,'0')+' min.','',160])
 });
}
