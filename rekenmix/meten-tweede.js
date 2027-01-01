'use strict';
function tweedeGraad({add,range,line,choice,test,pic,own,tower,tiles,sum}){
 const scene=n=>'<div class="trail"><img crossorigin="anonymous" src="https://zisa-meten.pages.dev/routes.png" alt="" style="left:-'+(n%3)*100+'%;top:-'+Math.floor(n/3)*100+'%"></div>';
 const row=(s,x)=>'<div class="ans">'+x.map(([l,v,u='',w=82])=>'<div><span>'+l+'</span>'+line(s,v,w)+'<span>'+u+'</span></div>').join('')+'</div>';
 const len='length',mass='mass',vol='volume',area='area',temp='temp',time='time';
 const number=(s,v,w=56)=>line(s,v,w);
 const strip=(n,visible=true)=>'<div class="segment" style="width:'+n+'mm;visibility:'+(visible?'visible':'hidden')+'"><span>A</span><span>B</span></div>';
 const parts=(s,n)=>number(s,Math.floor(n/10))+' cm '+number(s,n%10)+' mm';
 const lengths=[23,46,57,38,61,72,65,41,54,32,28,69];
 add(len,'dual','Meten in cm en mm','Meet van punt A tot punt B. Schrijf de lengte op twee manieren.',lengths,(n,s)=>strip(n)+parts(s,n)+'<br>= '+line(s,n)+' mm');
 add(len,'pencil','Een lijnstuk vanuit A','Teken vanaf A een lijnstuk naar rechts. Zet B bij het eindpunt.',lengths,(n,s)=>'<div class="target">'+(n%2?n+' mm':Math.floor(n/10)+' cm '+n%10+' mm')+'</div><div class="startA">'+(s?strip(n):'<div class="segment emptyA"><span>A</span></div>')+'</div>');
 add(len,'three','Meter, decimeter en centimeter','Splits elke lengte. Vul ook een nul in waar dat nodig is.',[247,306,120,586,431,604,753,805,970,165],(n,s)=>n+' cm =<br>'+['m','dm','cm'].map((u,i)=>number(s,String(n)[i])+' '+u).join(' '));
 add(len,'proper','Kies de lengtemaat','Vul in met km, m, dm, cm of mm.',[[0,'Een potlood is 17','cm'],[1,'Een deur is 2','m'],[6,'Een schrift is ongeveer 2','dm'],[18,'De draad van een paperclip is ongeveer 1','mm'],[7,'De bus rijdt van dorp naar dorp. De rit is 12','km'],[3,'Een gom is 4','cm']],([id,q,a],s)=>pic(id,82)+q+' '+number(s,a)+'.');
 add(len,'walk','Samen een kilometer stappen','Kies samen een route van 1 km. Schat hoelang je erover doet. Stap de route met je klas en meet de tijd.',[['schoolpoort',15,14],['speelplaats',12,13],['klasdeur',16,15]],([q,x,y],s)=>scene(['schoolpoort','speelplaats','klasdeur'].indexOf(q))+'<strong>Vertrek '+(q==='speelplaats'?'op':'aan')+' de '+q+'.</strong>'+row(s,[['1 km =',1000,'m'],['Ik schat',x,'min'],['Ik meet',y,'min']])+own(s));
 add(len,'distance','Hoe ver nog tot 1 km?','Je wandelt 1 km. Tel de twee stukken samen. Hoe ver moet je nog wandelen?',[[350,250],[425,175],[180,420],[300,450],[270,110],[500,125]],([a,b],s)=>scene(3+[350,425,180,300,270,500].indexOf(a))+'<strong>'+a+' m en '+b+' m</strong>'+row(s,[['Samen',a+b,'m'],['Nog',1000-a-b,'m']]));
 add(mass,'combo','Gewichten combineren','Tel de gewichten samen. Vul het totaal in gram in.',[[500,200,100,50],[200,200,50,20],[500,100,100,20],[200,100,50,50],[500,200,200,100],[100,100,20,10]],(v,s)=>'<div class="weights">'+v.map(x=>'<span>'+x+' g</span>').join('')+'</div>'+row(s,[['Samen',sum(v),'g']]));
 add(mass,'kilo','Aanvullen tot 1 kg','Welke massa ontbreekt op de rechter schaal? Vul aan tot de balans in evenwicht is.',[750,320,500,450,125,640,950,825],(n,s)=>'<div class="massPans"><b>1 kg</b><b>'+n+' g<br>+ '+number(s,1000-n,65)+' g</b></div><img class="kgBal" width="300" height="100" alt="Balans" crossorigin="anonymous" src="https://zisa-meten.pages.dev/balance.png">'+row(s,[['', '1000 − '+n+' = '+(1000-n),'g',220]]));
 add(mass,'hecto','Kilogram, hectogram, decagram en gram','Schrijf de massa in de tabel. Vul ook de nullen in.',[1350,2480,3090,636,805,523,1526,4760],(n,s)=>'<strong>'+n+' g</strong>'+test([['kg','hg','dag','g'],[...String(n).padStart(4,'0')].map((d,i)=>i?d:line(s,d,48))],s));
 add(mass,'checkMass','Eerst schatten, dan wegen','Schat en weeg. Noteer in gram. Omkring hoe je schatting was.',[[59,'een tros bananen',680,720],[60,'een brood',800,750],[57,'een koekjesdoos',400,400],[58,'een pakje',650,600]],([id,q,a,b],s)=>pic(id,76)+q+row(s,[['Ik schat',a,'g'],['Ik weeg',b,'g']])+choice(s,['te licht','juist','te zwaar'],a<b?'te licht':a>b?'te zwaar':'juist')+own(s));
 const svg=(w,h,body)=>{
  const src='<svg xmlns="http://www.w3.org/2000/svg" width="'+w*3+'" height="'+h*3+'" viewBox="0 0 '+w+' '+h+'" font-family="Arial" font-size="18.67" text-anchor="middle" fill="#163956">'+body+'</svg>';
  return '<img class="instrument" width="'+w+'" height="'+h+'" alt="" src="data:image/svg+xml;base64,'+btoa(src)+'">';
 };
 function dial(n,max){
  const pt=(k,r)=>[100+r*Math.sin((k-10)*Math.PI*.075),100-r*Math.cos((k-10)*Math.PI*.075)];
  const ticks=range(21).map(k=>{
   const [x,y]=pt(k,94),[u,v]=pt(k,k%5?85:79),[a,b]=pt(k,59);
   return '<path d="M'+x+' '+y+' L'+u+' '+v+'" stroke="#214962" stroke-width="'+(k%5?1.8:3)+'"/>'+(k%5?'':'<text x="'+a+'" y="'+(b+6)+'">'+k*max/20+'</text>');
  }).join('');
  const face=svg(200,200,'<circle cx="100" cy="100" r="99" fill="white"/>'+ticks+'<text x="100" y="174" font-weight="bold">g</text><path d="M100 100 L'+pt(n,92).join(' ')+'" stroke="#bd192a" stroke-width="3"/><circle cx="100" cy="100" r="6"/>');
  return '<div class="berryScale"><img crossorigin="anonymous" src="https://zisa-meten.pages.dev/bessen.png" alt="Keukenweegschaal met blauwe bessen">'+face+'</div>';
 }
 function closeup(max){
  return svg(290,96,'<path d="M30 43H260" stroke="#1b4357" stroke-width="2"/>'+range(6).map(i=>'<path d="M'+(30+i*46)+' 43v'+(i%5?12:20)+'" stroke="#1b4357" stroke-width="2"/>').join('')+'<text x="30" y="86">0 g</text><text x="255" y="86">'+max/4+' g</text><path fill="#a93809" d="M117 3h10v20h8l-13 17-13-17h8z M163 3h10v20h8l-13 17-13-17h8z"/>');
 }
 const steps=[13,7,9,16,11,4,18,8,2,6,14,17,19,3,12];
 add(mass,'scaleChoice','Welke weegschaal kies je?','Kruis in elke rij aan welke weegschaal je het best gebruikt.',[[59,'Een tros bananen',0],[20,'Een kind',1],[16,'Een appel',0],[17,'Een pakje boter',0],[60,'Een brood',0],[46,'Een pennenzak',0],[45,'Een volle boekentas',1]],([id,name,answer],s)=>
 '<table class="scaleTable"><colgroup><col style="width:39%"><col style="width:29%"><col style="width:32%"></colgroup><thead><tr><th>Wat wil je wegen?</th><th>Keukenweegschaal</th><th>Personenweegschaal</th></tr></thead><tbody><tr><th scope="row"><div>'+pic(id,64)+'<span>'+name+'</span></div></th>'+[0,1].map(i=>'<td><span class="scaleBox">'+(s&&answer===i?'×':'')+'</span></td>').join('')+'</tr></tbody></table>',1);
 add(mass,'dial','De weegschaal aflezen','Hoeveel wegen de blauwe bessen? Lees af en vul in.',steps,(n,s,c)=>{
  const max=+c.capacity;
  return dial(n,max)+row(s,[['De bessen wegen',n*max/20,'g']])+(c.mark?'<div class="enlargedTicks"><strong>Vergrote schaal</strong>'+closeup(max)+row(s,[['Verschil',max/20,'g']])+'</div>':'');
 });
 function jug(n,max,unit,mark){
 const y=233-n*8;
 return svg(298,247,'<g transform="translate(56 0)"><path d="M183 41 Q248 28 227 115 L182 165" fill="none" stroke="#5288a1" stroke-width="9"/>'+
 (n?'<rect x="35" y="'+y+'" width="147" height="'+n*8+'" fill="#b9e6f8"/><path d="M35 '+y+'H182" stroke="#00758c" stroke-width="3"/>':'')+
 '<path d="M35 13 L14 13 L35 35 V233 H182 V13 Z" fill="none" stroke="#234665" stroke-width="3"/>'+
 (mark?'<path d="M12 49h20l-5 -3m5 3 -5 3 M12 57h20l-5 -3m5 3 -5 3" fill="none" stroke="#006a56" stroke-width="2"/>':'')+range(26).map(i=>'<path d="M35 '+(233-i*8)+'h'+(i%5?17:35)+'" stroke="#183d5a" stroke-width="2"/>'+(i%5?'':'<text x="-1" y="'+(239-i*8)+'">'+max*i/25+'</text>')).join('')+'<text x="146" y="36">'+unit+'</text></g>');
 }
 for(const draw of [false,true])add(vol,draw?'fillJug':'readJug',draw?'De maatbeker vullen':'De maatbeker aflezen',draw?'Kleur tot de gevraagde hoeveelheid. Hoeveel kan er nog bij tot de bovenste maatstreep?':'Lees af hoeveel er in de maatbeker zit. Hoeveel kan er nog bij tot de bovenste maatstreep?',steps,(n,s,c)=>{
 const [mx,u]=c.jug.split(' '),m=+mx,a=m*n/25;
 return (draw?'<strong>Kleur tot '+a+' '+u+'.</strong>':'')+jug(draw&&!s?0:n,m,u,c.mark)+row(s,[...(c.mark?[['Tussen de pijltjes',m/25,u]]:[]),...draw?[]:[['In de beker',a,u]],['Nog erbij',m-a,u]]);
 });
 add(vol,'share','Drank verdelen','Verdeel de drank eerlijk. Schrijf de deling en vul de antwoordzin aan.',[[75,3],[60,5],[90,6],[80,4],[100,5],[48,4]],([a,b],s)=>pic(24,68)+'Je verdeelt '+a+' cl sap over '+b+' glazen.<br>'+line(s,a+' : '+b+' = '+a/b,245)+'<br>In elk glas zit '+line(s,a/b)+' cl.');
 add(vol,'realJug','Zelf afmeten','Neem een maatbeker. Schat eerst. Giet over, meet en vergelijk. Noteer de maateenheid bij elk getal.',[[56,'een kopje',15,18,'cl'],[8,'een drinkbus',5,6,'dl'],[12,'een glas',250,230,'ml'],[23,'een beker',20,25,'cl']],([id,q,a,b,u],s)=>'<div class="objects">'+pic(id,80)+' → '+pic(30,80)+'</div>'+q+' in '+u+row(s,[['Ik schat',a+' '+u],['Ik meet',b+' '+u]])+choice(s,['te weinig','juist','te veel'],a<b?'te weinig':'te veel')+own(s));

 const rects=[[4,3],[6,2],[5,4],[5,3],[3,3],[6,4],[4,4],[5,2]];
 function rectangle(w,h,grid=false){
 return '<div class="trueRect '+(grid?'squares':'')+'" style="width:'+w+'cm;height:'+h+'cm"></div>';
 }
 add(area,'measurePer','De omtrek meten','Meet de zijden in cm. Bereken de omtrek en schrijf je berekening op.',rects,([w,h],s)=>rectangle(w,h)+row(s,[['Lengte',w,'cm'],['Breedte',h,'cm'],['','2 × ('+w+' + '+h+') = '+2*(w+h),'cm',222],['Omtrek',2*(w+h),'cm']]));
 add(area,'surface','Oppervlakte in cm²','Meet de basis en de hoogte in cm. Bereken de oppervlakte.',rects,([w,h],s)=>rectangle(w,h)+row(s,[['Basis',w,'cm'],['Hoogte',h,'cm'],['',w+' × '+h+' = '+w*h,'cm²',210]]));
 add(area,'samePer','Dezelfde omtrek, andere oppervlakte','Elk hokje is 1 cm². Vul de tabel in. Omkring de figuur met de grootste oppervlakte.',[[6,2],[5,1],[6,1],[5,2],[6,3]],([w,h],s)=>{
 const v=[[w,h],[w-1,h+1]];if(w%2)v.reverse();
 return '<div class="objects">'+v.map(([a,b],i)=>'<div class="'+(s&&a*b>v[1-i][0]*v[1-i][1]?'ring':'')+'">'+'AB'[i]+rectangle(a,b,true)+'</div>').join('')+'</div>'+test([['Figuur','Omtrek in cm','Oppervlakte in cm²'],...v.map(([a,b],i)=>['AB'[i],2*(a+b),a*b])],s);
 },1);
 add(area,'countArea','Eerst schatten, dan tellen','Schat de oppervlakte. Tel daarna de gekleurde hokjes. Twee halve hokjes vormen samen één heel hokje.',[[4,2],[3,2],[2,4],[1,4],[2,2],[1,2]],([w,h],s)=>{
 const shape=svg(214,148,'<path d="M12 12 h'+w*30+' l'+h*30+' '+h*30+' H12Z" fill="#b9e2d9"/>'+range(7).map(i=>'<path d="M'+(12+30*i)+' 12v120" stroke="#698da2"/>').join('')+range(5).map(i=>'<path d="M12 '+(12+i*30)+'h180" stroke="#698da2"/>').join(''));
 return shape+row(s,[['Ik schat',w*h+h,'hokjes'],['Ik tel',w*h+h*h/2,'hokjes']])+'<div class="eigen">Je schatting mag anders zijn.</div>';
 });
 add(area,'squareUnits','cm², dm² en m²','Zet de oppervlakte om. Eén grote vierkante maat bevat 100 van de eerstvolgende kleinere maat.',range(16),(i,s)=>{
 const [a,b]=i%2?['m²','dm²']:['dm²','cm²'],n=1+Math.floor(i/2);
 return i%4<2?n+' '+a+' = '+line(s,n*100,105)+' '+b:n*100+' '+b+' = '+line(s,n)+' '+a;
 });
 add(area,'cubes','Volume vergelijken met blokjes','Elk blokje is even groot. Er staan geen blokjes achter. Noteer de aantallen en vul <, > of = in.',[[[4,3,2],[3,3,3]],[[2,2,2],[4,3,1]],[[4,4,2],[3,2,1]],[[2,3,2],[4,1,2]],[[2,1,3],[3,3,2]]],([a,b],s)=>'<div class="objects">'+tower(a)+tower(b)+'</div>'+line(s,sum(a))+' '+number(s,sum(a)===sum(b)?'=':sum(a)<sum(b)?'&lt;':'&gt;')+' '+line(s,sum(b)));
 add(temp,'ice','Water en temperatuur','Vul in. Gebruik 0 °C of 100 °C.',[[37,'Water bevriest bij',0],[38,'Bij normale luchtdruk kookt water bij',100],[37,'IJs smelt bij',0]],([id,q,a],s)=>pic(id,85)+q+' '+line(s,a)+' °C.');
 add(temp,'rise','Temperatuurverschil aanduiden','Teken een boog van de ochtendtemperatuur naar de middagtemperatuur. Hoeveel graden warmer is het?',[[4,12],[9,17],[2,14],[7,19],[3,15],[11,16]],([a,b],s)=>{
 const x=22+14*a,y=22+14*b;
 return 'Ochtend '+a+' °C · middag '+b+' °C'+svg(324,100,'<path d="M22 62H302" stroke="#234665" stroke-width="2"/>'+range(21).map(i=>'<path d="M'+(22+i*14)+' 55v14" stroke="#234665"/>'+(i%5?'':'<text x="'+(22+i*14)+'" y="90">'+i+'</text>')).join('')+(s?'<path d="M'+x+' 54 Q'+(x+y)/2+' -32 '+y+' 54 l-12 -6 m12 6 l1 -13" fill="none" stroke="#087953" stroke-width="3"/>':''))+'Het is '+line(s,b-a)+' °C warmer.';
 });
 add(temp,'below','Rond het nulpunt','Vul de ontbrekende temperaturen in. Tel telkens met dezelfde stap verder.',[1,2,3,4,5,10],(n,s)=>'In °C<div class="sequence">'+[-2,-1,0,1,2].map((k,i)=>i===0||i===3?k*n:number(s,k*n,48)).join(' ')+'</div>');
 function watch(sec,analog){
 const c=document.createElement('canvas');c.width=520;c.height=550;
 const pad=x=>String(x).padStart(2,'0');
 if(analog)Toestel.analogeStopwatch(c.getContext('2d'),260,280,428,sec);
 else Toestel.stopwatch(c.getContext('2d'),260,280,428,pad(Math.floor(sec/60))+':'+pad(sec%60));
 return '<img crossorigin="anonymous" src="'+c.toDataURL()+'" alt="Chronometer" width="172" height="182" style="display:block;margin:auto">';
 }
 add(time,'chrono','Digitale stopwatch','Lees de stopwatch af. Links staan de minuten en rechts de seconden. Zet ook om naar seconden.',[125,94,185,248,112,65,215,308,156,76],(n,s)=>watch(n,false)+number(s,Math.floor(n/60))+' min '+number(s,n%60)+' s<br>= '+line(s,n)+' s');
 add(time,'seconds','Analoge chronometer','Hoeveel seconden zijn er voorbij? Begin bovenaan bij 0.',[12,27,42,53,8,31,16,24,47,38],(n,s)=>watch(n,true)+line(s,n)+' seconden');
 const clock=n=>Math.floor(n/60)+' u. '+String(n%60).padStart(2,'0');
 add(time,'bridge','Tijdsduur via het hele uur','Vul de twee sprongen aan. Tel de minuten samen en schrijf de duur ook in uren en minuten.',[[520,615],[575,635],[622,710],[794,867],[871,953],[1010,1075]],([a,b],s)=>{
 const t=Math.ceil(a/60)*60;
 return '<div class="timejump">'+clock(a)+' → '+clock(t)+' → '+clock(b)+'</div>'+number(s,t-a)+' min + '+number(s,b-t)+' min'+row(s,[['Samen',b-a,'min']])+number(s,Math.floor((b-a)/60))+' uur '+number(s,(b-a)%60)+' min';
 });
 add(time,'timer','Zelf een tijd meten','Werk per twee. Gebruik een chronometer. Voer de opdracht om de beurt uit. Noteer beide tijden en omcirkel de kortste tijd.',[['Leg tien potloden in je pennenzak.',46,12,15],['Schrijf de cijfers van 1 tot 20 op een blad.',0,18,16],['Stap van de deur naar het bord en terug.',54,14,13]],([q,id,x,y],s)=>pic(id,70)+q+'<div class="pick">'+[x,y].map((n,i)=>'<span class="'+(s&&n===Math.min(x,y)?'ring':'')+'">'+(i?'Maatje':'Ik')+' '+number(s,n,48)+' s</span>').join('')+'</div>'+own(s));
}
