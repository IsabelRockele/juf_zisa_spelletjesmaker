// Werkvormen voor leerjaar 1 en 2. Het nummer verwijst naar de prent in de lokale reeks.
function eersteGraad(pic){
 const step=(i,title,fields)=>'<div class="phase"><strong>'+i+' · '+title+'</strong>'+fields+'</div>';
 const route=q=>{
 const [x,y]=({'Van je stoel naar de deur':[55,1],'Van de deur naar het bord':[1,51],'Van je bank naar het raam':[21,53],'Van de ene klasmuur naar de andere':[5,5],'Van je bank tot de kast':[21,52],'Van de deur tot het raam':[1,53],'Van het bord tot je stoel':[51,55]})[q];
 return '<div class="objects">'+pic(x,68)+pic(54,56)+'→'+pic(y,68)+'</div>';
 };
 const pair=(x,y)=>'<div class="objects">'+pic(x,78)+pic(y,78)+'</div>';
 const sets={}, ids={}, range=n=>Array.from({length:n},(_,i)=>i);
 function add(topic,id,name,task,pool,draw,columns=2){
  (ids[topic]??=[]).push(id);
  sets[id]={name,task,pool,draw,columns};
 }
 const shuffle=a=>{a=[...a];for(let i=a.length-1;i;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]]}return a};
 const line=(s,v,w=64)=>'<b class="meetInvul" style="min-width:'+w+'px">'+(s?v:'')+'</b>';
 const choice=(s,options,answer)=>'<div class="pick">'+options.map(x=>'<span class="'+(s&&answer===x?'ring':'')+'">'+x+'</span>').join('')+'</div>';
 const trio=(s,list,correct)=>'<div class="objects">'+list.map(x=>'<div class="'+(s&&correct.includes(x)?'ring':'')+'">'+pic(x,68)+'</div>').join('')+'</div>';
 const test=(rows,s)=>'<table class="test">'+rows.map((r,i)=>'<tr>'+r.map((v,j)=>i?'<td>'+(j?line(s,v,68):v)+'</td>':'<th>'+v+'</th>').join('')+'</tr>').join('')+'</table>';
 const own=s=>'<div class="eigen">'+(s?'Voorbeeld. Jouw resultaat kan verschillen.':'Vul je eigen resultaten in.')+'</div>';
 const tools=[
 ['de lengte van een schrift',4,30,31],['de breedte van de klas',32,30,34],['de hoogte van een deur',35,31,29],
 ['de massa van een appel',34,32,30],['hoe zwaar je zelf bent',31,29,30],['de massa van een brooddoos',34,4,36],
 ['de inhoud van een beker',30,29,31],['hoeveel water in een fles past',30,34,32],['de inhoud van een kan',30,35,34],
 ['hoe warm het in de klas is',36,4,30],['je lichaamstemperatuur',33,32,34],['hoe koud het buiten is',29,35,31]];
 for(const [i,t] of ['length','mass','volume','temp'].entries()){
  add(t,'tool'+i,'Waarmee meet je dit?','Omkring het meetinstrument dat je hiervoor gebruikt.',tools.slice(i*3,i*3+3).map(([q,a,b,c])=>[q,a,shuffle([a,b,c])]),([q,a,opts],s)=>'<strong>'+q+'</strong>'+trio(s,opts,[a]));
 }
 add('length','feet','Met kleine en grote stappen','Schat eerst. Stap daarna hetzelfde traject twee keer af. Tel je stappen en vul de tabel in.',[
 ['Van je stoel naar de deur',12,6],['Van de deur naar het bord',10,5],['Van je bank naar het raam',8,4],['Van de ene klasmuur naar de andere',18,9]],
 ([q,n,m],s)=>'<strong>'+q+'</strong>'+route(q)+test([['Stappen','Ik schat','Ik tel'],['Kleine',n+1,n],['Grote',m,m]],s)+'Wanneer heb je minder stappen nodig?<br>'+line(s,'bij grote stappen',200)+own(s));
 add('length','bricks','Met gelijke blokjes meten','Hoeveel blokjes lang is de strook? Kijk naar de rij eronder. Vul het aantal in.',[3,4,5,6,7,8,9,10],(n,s)=>'<div class="strip" style="width:'+n*28+'px"><i></i>'+range(n).map(()=>'<span></span>').join('')+'</div>'+line(s,n)+' blokjes');
 const ref=[
 ['length','1 m','Meet','Ik meet',['de hoogte van de deur','de lengte van je potlood','de breedte van je bank','de lengte van een bordlat'],[2,0,0,1]],
 ['mass','1 kg','Weeg','Ik weeg',['je volle boekentas','je gom','je pennenzak','een pak suiker'],[2,0,0,0]],
 ['volume','1 l','Meet','Ik meet',['een glas','een volle emmer','een melkpak','een drinkbeker'],[0,2,1,0]]];
 for(const [t,u,verb,label,things,values] of ref){
 const opts=['&lt; '+u,'= '+u,'&gt; '+u];
 add(t,'ref'+t,'Vergelijken met '+u,'Schat eerst. '+verb+' daarna'+(t==='volume'?' hoeveel erin past':'')+'. Omkring telkens wat past.',range(4), (i,s)=>'<strong>'+things[i]+'</strong>'+pic(({length:[1,0,21,48],mass:[45,3,46,47],volume:[12,9,43,23]})[t][i],84)+step(1,'Ik schat',choice(s,opts,opts[values[i]]))+step(2,label,choice(s,opts,opts[values[i]]))+own(s));
 }
 add('length','repeat','Hoe vaak in één meter?','Leg een meterstok klaar. Schat eerst. Pas het voorwerp daarna af zonder tussenruimte. Tel alleen hele keren.',[['je gom',20,25],['je potlood',5,6],['je voet',5,5],['je schrift',4,4]],([q,a,b],s)=>'<strong>'+q+'</strong>'+pair({'je gom':3,'je potlood':0,'je voet':49,'je schrift':6}[q],48)+test([['','Aantal keren'],['Ik schat',a],['Ik tel',b]],s)+own(s));
 add('length','zero','Beginnen bij de nulstreep','Omkring de letter van de meetlat die goed ligt. De lijn moet beginnen bij 0.',[3,4,5,6,7,8],(n,s)=>[0,1].map((r)=>'<div class="rulerrow '+(s&&r===n%2?'ring':'')+'">'+'AB'[r]+'<div><i style="left:'+(r===n%2?10:4)+'%;width:'+((n%3+2)*16)+'%"></i>'+range(6).map(j=>'<span>'+j+(j<5?range(9).map(k=>'<i style="left:'+ (k+1)+'mm;height:'+(k===4?8:5)+'px"></i>').join(''):'')+'</span>').join('')+'</div></div>').join(''));
 add('length','both','Meter en centimeter','Vul het getal of de maateenheid in.',[['1 m',100,'cm'],['100 cm',1,'m'],['1 meter',1,'m'],['1 centimeter',1,'cm']],([q,n,u],s)=>pic(48,72)+q+' = '+(q.includes('meter')?n+' '+line(s,u):line(s,n)+' '+u));
 add('length','estimateLine','Eerst schatten, dan je meetlat','Schat de lengte. Leg de nulstreep bij het beginpunt en meet. Omkring hoe je schatting was.',[2,3,4,5,6,7],(n,s)=>pic(4,58)+'<div class="realLine" style="width:'+n+'cm"></div>'+test([['Ik schat','Ik meet'],[(n+(n%3)-1)+' cm',n+' cm']].map((r,i)=>[i?'Lengte':'',...r]),s)+choice(s,['te kort','juist','te lang'],['te kort','juist','te lang'][n%3])+own(s));
 // Alleen de arm en de schalen bewegen. Het voetstuk blijft vlak.
 function balance(a,b,tilt){
 const img='<img crossorigin="anonymous" src="https://zisa-meten.pages.dev/balance.png" alt="">';
 const pan=(x,right)=>'<div class="pan" style="left:'+(right?193:0)+'px;top:'+(right?tilt:-tilt)+'px"><div>'+x+'</div><span>'+img+'</span><i>'+img+'</i></div>';
 return '<div class="bal"><div class="bar" style="transform:rotate('+Math.atan(tilt/96)+'rad)"></div>'+pan(a,false)+pan(b,true)+'<div class="foot">'+img+'</div></div>';
 }
 add('mass','balance','De balans aflezen','Kijk naar de balans. Omkring wat het zwaarst is of kies ‘even zwaar’.',[[16,3,-17],[18,6,17],[16,16,0],[6,0,-17],[18,16,17],[42,42,0],[42,18,-17],[3,6,17]],([a,b,t],s)=>balance(pic(a,57),pic(b,57),t)+choice(s,['links','even zwaar','rechts'],t<0?'links':t>0?'rechts':'even zwaar'));
 add('mass','equal','Wegen met gelijke blokjes','De balans staat in evenwicht. Hoeveel blokjes weegt het voorwerp?',[[16,5],[0,2],[6,6],[3,3],[42,7],[12,4]],([a,n],s)=>balance(pic(a,57),'<div class="pile">'+range(n).map(()=>'<i></i>').join('')+'</div>',0)+line(s,n)+' blokjes');
 add('mass','bags','Drie boekentassen wegen','Werk met drie. Nummer jullie boekentassen. Schat en weeg in kg. Schrijf ook de nummers van licht naar zwaar.',[[2,4,3],[3,2,4],[4,3,2],[2,3,4]],(v,s)=>pic(25,92)+test([['Boekentas','Ik schat','Ik weeg'],...v.map((n,i)=>[i+1,(i===0?3:n)+' kg',n+' kg'])],s)+[2,3,4].map(n=>line(s,v.indexOf(n)+1)).join(' → ')+own(s));
 add('mass','weighOrder','Van licht naar zwaar','Schat eerst. Geef de lichtste 1, de zwaarste 3. Weeg daarna en vul de tweede rij in.',[[18,16,6],[16,3,18],[6,0,16],[3,6,18]],(v,s)=>test([['',...v.map(id=>pic(id,54))],['Ik schat',...[...v].map(id=>[18,0,3,6,16].filter(x=>v.includes(x)).indexOf(id)+1)],['Ik weeg',...v.map(id=>[18,3,0,16,6].filter(x=>v.includes(x)).indexOf(id)+1)]],s)+own(s),1);
 add('mass','hundred','Gewichten van 100 g','Tel de gewichten. Vul in hoeveel gram ze samen wegen.',[2,3,4,5,6,7,8,9,10],(n,s)=>pic(34,66)+'<div class="weights">'+range(n).map(()=>'<span>100 g</span>').join('')+'</div>'+line(s,n)+' × 100 g = '+line(s,n*100,78)+' g');
 add('mass','half','Een halve of een hele kilogram','Vul aan. Denk aan de gewichten van 100 g.',[['Een halve kg',5],['1 kg',10],['500 g',5],['1000 g',10]],([q,n],s)=>pic(n===5?17:47,74)+q+' = '+line(s,n)+' × 100 g');
 add('volume','pour','Overgieten en vergelijken','Neem beide voorwerpen. Schat waar het meest in past. Giet water over om te controleren. Omkring je keuze in elke rij.',[['glas','emmer',12,9],['kan','beker',24,23],['gieter','glas',13,12],['beker','emmer',23,9]],([a,b,x,y],s)=>'<div class="objects">'+pic(x,75)+pic(y,75)+'</div>'+['Ik schat','Ik controleer'].map((v,i)=>step(i+1,v,choice(s,[a,b],x===9||x===24||x===13?a:b))).join('')+own(s));
 add('volume','cups','Bekertjes in een kan','Alle bekertjes zijn vol. Je giet ze leeg in een lege kan. Hoeveel centiliter zit er dan in de kan?',[[4,20],[5,10],[3,20],[2,25],[5,20],[4,25],[6,10],[3,25]],([n,v],s)=>'<div class="cups">'+range(n).map(()=>pic(23,33)).join('')+' → '+pic(24,56)+'</div>Elk bekertje bevat '+v+' cl.<br>'+line(s,n,48)+' × '+v+' cl = '+line(s,n*v)+' cl');
 add('volume','litre','Hoe vaak uit één liter?','Neem 1 l water. Schat hoeveel keer je het voorwerp helemaal kunt vullen. Giet over en tel.',[['een beker',23,4],['een glas',12,5],['je drinkbus',8,2],['een klein kopje',56,8]],([q,id,n],s)=>pic(id,70)+q+test([['','Aantal keren'],['Ik schat',n+1],['Ik tel',n]],s)+own(s));
 add('volume','cl','Liter en centiliter','Vul het ontbrekende getal in.',[[1,100],[2,50],[4,25],[5,20],[10,10],[100,1]],([n,v],s)=>pic(30,84)+(n===1?'1 l = '+line(s,100)+' cl':'1 l = '+line(s,n)+' × '+v+' cl'));
 add('temp','recognise','Thermometers herkennen','Omkring alle thermometers.',[[29,31,30],[32,33,36],[34,29,33],[36,30,4],[35,33,31],[29,34,36]],(v,s)=>trio(s,v,[29,33,36]));
 add('temp','sense','Koud, lauw of warm','Omkring het woord dat bij de prent en de zin past.',[[37,'IJs uit de diepvries',0],[38,'Pas gekookte soep',2],[39,'Badwater dat een beetje warm is',1],[40,'Sneeuw in de winter',0],[23,'Water dat een beetje warm is',1],[24,'Water uit de koelkast',0]],([id,q,i],s)=>pic(id,80)+q+choice(s,['koud','lauw','warm'],['koud','lauw','warm'][i]));
 add('temp','thermowords','Woorden bij de thermometer','Omkring het woord of teken dat de zin juist maakt.',[['Als het warmer wordt, gaat de vloeistof …','omhoog','omlaag'],['Als het kouder wordt, gaat de vloeistof …','omlaag','omhoog'],['Temperatuur schrijf ik in …','°C','cm'],['Bij 0 °C kan water …','bevriezen','koken'],['Water kookt bij ongeveer …','100 °C','10 °C']],([q,a,b],s)=>pic(29,88)+q+choice(s,q.length%2?[a,b]:[b,a],a));

 function tiles(rows,show=true){
 return '<div class="tilegrid">'+rows.map(n=>'<div>'+range(n).map(()=>'<i class="'+(show?'':'unfilled')+'"></i>').join('')+'</div>').join('')+'</div>';
 }
 const sum=v=>v.reduce((a,b)=>a+b,0);
 add('area','cover','Bedekken met tegeltjes','Kleur elk vakje. Laat geen gaatjes. Tel hoeveel tegeltjes je nodig hebt.',[[4,4,2],[5,3],[2,4,4,2],[5,5,5],[2,2,5],[6,4,3]],(v,s)=>tiles(v,s)+line(s,sum(v))+' tegeltjes');
 const pairs=[[[4,4],[3,3,2]],[[3,3],[4,4]],[[5,4],[3,3]],[[4,3,2],[3,3,3]],[[2,2,1],[3,3]],[[4,4],[2,2,2]]];
 function compare(a,b,s,render,words){
 const x=sum(a),y=sum(b);
 return '<div class="objects">'+[a,b].map((v,i)=>'<div>'+['A','B'][i]+render(v)+line(s,sum(v))+'</div>').join('')+'</div>'+choice(s,words,words[x===y?1:x>y?0:2]);
 }
 add('area','surfaces','Welke figuur is groter?','Tel de vakjes en schrijf de aantallen op. Omkring de grootste oppervlakte of kies ‘even groot’.',pairs,([a,b],s)=>compare(a,b,s,v=>tiles(v),['A','even groot','B']));
 function tower(v){
 return '<div class="tower">'+v.map(n=>'<div>'+range(n).map(()=>'<i></i>').join('')+'</div>').join('')+'</div>';
 }
 add('area','blocks','Blokkenbouwsels vergelijken','Tel de blokken en vul in. Er staan geen blokken achter. Welk bouwsel heeft meer blokken? Omkring je keuze.',pairs,([a,b],s)=>compare(a,b,s,tower,['A','evenveel','B']));
 add('area','build','Evenveel blokken, anders gebouwd','Bouw met evenveel blokken een andere vorm. Teken die op het rooster. Kleur één vakje per blok. Begin onderaan.',[[3,2,1],[2,2],[3,1,1],[2,2,2],[3,3,2],[2,1]],(a,s)=>{
 const n=sum(a),b=[Math.ceil(n/2),Math.floor(n/2)];
 if(a.length===2)b.splice(0,2,1,1,n-2);
 return '<div class="objects">'+tower(a)+'<div class="build">'+range(16).map(i=>'<i class="'+(s&&4-Math.floor(i/4)<=b[i%4]?'filled':'')+'"></i>').join('')+'</div></div>'+line(s,n)+' blokken';
 });
 add('mass','tryBalance','Zelf wegen met de balans','Leg het voorwerp op één schaal. Schat hoeveel gelijke blokjes je nodig hebt. Leg ze op de andere schaal tot de balans in evenwicht is. Vul de aantallen in.',[[3,3,4],[0,2,2],[16,8,7],[6,9,10]],([id,a,b],s)=>balance(pic(id,56),'',-17)+test([['Blokjes','Ik schat','Ik tel'],['Aantal',a,b]],s)+own(s));
 add('mass','referenceG','Van 1 g tot 1 kg','Omkring de massa die het best past.',[[18,'een paperclip',0],[16,'een kleine appel',1],[17,'een pakje boter van een halve kg',2],[8,'een volle drinkbus van één liter',3]],([id,q,i],s)=>pic(id,76)+q+choice(s,['1 g','100 g','500 g','1 kg'],['1 g','100 g','500 g','1 kg'][i]));
 add('length','partners','Samen meten','Meet hetzelfde traject met twee kinderen. Zet voet voor voet zonder ruimte ertussen. Schat en tel. Bespreek waarom de aantallen kunnen verschillen.',[['Van je bank tot de kast',12,13],['Van de deur tot het raam',20,18],['Van het bord tot je stoel',15,16]],([q,x,y],s)=>'<strong>'+q+'</strong>'+route(q)+test([['Voeten','Ik schat','Ik tel'],['Ik',x+1,x],['Maatje',y+1,y]],s)+own(s));
 add('volume','realcups','De kan vullen','Gebruik telkens hetzelfde bekertje. Schat en tel hoeveel volle bekertjes je in de lege kan kunt gieten zonder dat ze overloopt.',[[23,5,6],[12,4,4]],([id,a,b],s)=>'<div class="objects">'+pic(id,72)+' → '+pic(24,72)+'</div>'+test([['','Aantal keren'],['Ik schat',a],['Ik tel',b]],s)+own(s));
 const second={};
 tweedeGraad({add:(topic,id,...args)=>{add(topic,id,...args);ids[topic].pop();(second[topic]??=[]).push(id)},range,line,choice,test,pic,own,tower,tiles,sum});
 const third={};
 derdeGraad({add:(topic,id,...args)=>{add(topic,id,...args);ids[topic].pop();(third[topic]??=[]).push(id)},range,line,pic,tower});
 leerplanMeten({sets,ids,second,third,pic,range,balance,own,line,choice,test,tower});
 // Houd de tijdsoefeningen buiten de keuzelijsten van Meten, ook bij Alle graden.
 delete ids.time;
 delete second.time;
 third.time=['speedMeaning','referentie3time','speedTable','pace','speedChange','journey'];
 return {ids,second,third,sets,make(c,prev){
 const pool=sets[c.mode].pool;
 const left=pool.filter(x=>!prev.some(p=>p.value===x));
 const recent=prev.slice(1-pool.length);
 const value=shuffle(left.length?left:pool.filter(x=>!recent.some(p=>p.value===x)))[0];
 return {value};
 }};
}
