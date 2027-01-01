// Elk voorbeeld, leerlingblad en correctieblad gebruikt hetzelfde bewaarde model.
function meetDerde({ink,green,blue,gray,line,tx,dot,rect,svg,pick,repeat}){
 const modes={
  upperGroup:['sort','Ruimtefiguren indelen',['Veelvlak of niet-veelvlak','Indelen en benoemen'],'','Eén figuur voordoen'],
  upperNested:['sort','Zelf verzamelingen tekenen',['Veelhoeken en vierhoeken','Rechthoeken en vierkanten'],'','Buitenste lijn geven'],
  upperNotation:['lines','Meetkundige notatie',['Punten, rechten en lijnstukken','Lengte van een lijnstuk'],'','Eén notatie voordoen'],
  upperAngle:['angles','Hoeken noteren',['Van tekening naar naam','Van naam naar hoekboog'],'','Hoekpunt benadrukken'],
  upperWhy:['flat','Klopt de uitspraak?',['Driehoeken','Vierhoeken'],'','Begin van de antwoordzin'],
  upperSets:['flat','Vierhoeken in verzamelingen',['Zijden en hoeken','Diagonalen'],'','Eén nummer plaatsen'],
  upperDiag:['flat','Diagonalen onderzoeken',['Tekenen en onderzoeken','Alleen onderzoeken'],'','Snijpunt tonen'],
  upperMake:['flat','Construeren met passer en geodriehoek',['Drie zijden gegeven','Rechthoek','Ruit met diagonalen'],'','Eerste lijnstuk geven'],
  upperRegular:['circles','Regelmatige veelhoeken',['Driehoek','Vierkant','Zeshoek','Vijfhoek','Achthoek','Twaalfhoek'],'','Hulpcirkel tonen'],
  upperSight:['views','Kijklijnen en zichtbaarheid',['Wat zie je?','Zichtbaar gebied kleuren'],'','Eén grenslijn geven'],
  upperCoords:['position','Coördinaten combineren',['Aflezen en plaatsen','Vierhoek afwerken'],'','Eerste getallenpaar invullen'],
  upperSolid:['solids','Ruimtefiguren onderzoeken',['Vlakken, ribben en hoekpunten','Platte en gebogen oppervlakken'],'','Namen van de figuren geven'],
  upperNet:['solids','Ontvouwingen herkennen',['Kubus of balk','Cilinder of piramide','Door elkaar','Kies de juiste ontvouwing'],'','Namen of een zoektip geven'],
  upperFinish:['solids','Ontvouwingen tekenen',['Kubus afwerken','Balk afwerken','Zelf een kubus ontvouwen','Zelf een balk ontvouwen'],'','Extra hulp bij de vlakken'],
  upperMap:['mapscale','Van plan naar werkelijkheid',['Breukschaal','Lijnschaal'],'','Tussenstap geven'],
  upperPlan:['mapscale','Van werkelijkheid naar plan',['Breukschaal','Lijnschaal'],'','Tussenstap geven'],
  upperResize:['similarity','Vergroten en verkleinen',['Vergroten 2 : 1','Verkleinen 1 : 2'],'','Eerste zijde tekenen'],
  upperAxis:['mirror','Alle symmetrieassen tekenen',['Regelmatige veelhoeken','Verschillende figuren'],'','Eén as voordoen'],
  upperWrap:['measure3','De mantel tekenen',['Kubus','Balk'],'','Start van de mantel geven'],
  upperTotal:['measure3','Totale oppervlakte',['Kubus','Balk'],'','Berekening per soort vlak'],
  upperVolume:['measure3','Volume berekenen',['Kubus','Balk','Kubus in stappen','Balk in stappen'],'','Formule tonen']
 };
 const tips={
  sort:'Bekijk elk oppervlak. Een veelvlak is helemaal begrensd door vlakke veelhoeken. Eén gebogen oppervlak is al genoeg om een figuur uit te sluiten.',
  flat:'Gebruik de tekendriehoek om een rechte hoek te controleren. Een figuur kan in meer dan één verzameling horen.',
  circles:'Verander de passeropening niet als je de straal afpast op de cirkel.',
  angles:'De middelste letter in de naam van een hoek is het hoekpunt.',
  lines:'Gebruik een hoofdletter voor een punt. Maak onderscheid tussen een lijnstuk en de lengte ervan.',
  views:'Kijk op het plan vanuit het oog. Leg je lat langs elk uiteinde van de muur.',
  position:'Lees eerst de horizontale as en daarna de verticale as.',
  solids:'Knip een ontvouwing uit en test of je ze kunt dichtvouwen.',
  mapscale:'Druk af op ware grootte. Controleer de lijn van 5 cm onderaan voor je begint te meten.',
  similarity:'Controleer of elke zijde met dezelfde factor is vergroot of verkleind.',
  mirror:'Gebruik een spiegel of vouw de figuur om elke as te controleren.',
  measure3:'Neem een doos. Wijs de vier zijvlakken van de mantel aan en zoek daarna het grondvlak en het bovenvlak.'
 };
 for(const [key,name] of [['mapscale','Schaal'],['measure3','Oppervlakte en volume']]){
  const tab=document.createElement('button');tab.className='tab';tab.dataset.tab=key;tab.textContent=name;
  $('#tabs [data-tab="flat"]').before(tab);
  const el=document.createElement('div');el.className='tab-panel';el.dataset.panel=key;$('.add-selection').before(el);
 }
 const unit=680/17.8,all=k=>Array.from({length:k},(_,i)=>i),choose=(k,j)=>pick(all(k),j);
 const group=(x,y,v)=>`<g transform="translate(${x} ${y})">${v}</g>`;
 const poly=(ps,c=ink,f='none',w=2.3)=>`<polygon points="${ps.join(' ')}" fill="${f}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
 const oval=(x,y,a,b,c=ink,f='none',d='')=>`<ellipse cx="${x}" cy="${y}" rx="${a}" ry="${b}" stroke="${c}" fill="${f}" stroke-width="2" stroke-dasharray="${d}"/>`;
 const grid=(x,y,w,h,l)=>repeat(w+1,i=>line(x+i*l,y,x+i*l,y+h*l,'#aac1d2',1))+repeat(h+1,i=>line(x,y+i*l,x+w*l,y+i*l,'#aac1d2',1));
 const field=(x,y,w,ans='')=>line(x-w/2,y,x+w/2,y,gray,1.6)+tx(x,y-6,ans,17,blue);
 const pair=(height,fn)=>svg(height,group(170,0,fn(0))+line(340,6,340,height-5,'#cddce6',1)+group(510,0,fn(1)));
 const three=(height,fn)=>svg(height,repeat(3,i=>group(114+226*i,0,fn(i))));
 const regular=(k,r,theta=0)=>all(k).map(i=>[Math.cos(theta+2*i*Math.PI/k)*r,Math.sin(theta+2*i*Math.PI/k)*r]);
 const fmt=v=>String(v).replace('.',',');
 const fig=[
  [[-49,-49],[49,-49],[49,49],[-49,49]],
  [[-77,-40],[77,-40],[77,40],[-77,40]],
  [[-79,0],[0,-44],[79,0],[0,44]],
  [[-85,39],[-45,-39],[85,-39],[45,39]],
  [[-86,40],[-46,-40],[46,-40],[86,40]],
  [[0,-65],[48,-14],[0,65],[-48,-14]]
 ];
 const properties=[[1,1,1],[1,0,1],[0,1,1],[0,0,1],[1,0,0],[0,1,0]];
 const statements=[
  [
   ['Elke gelijkzijdige driehoek is scherphoekig.',true,'Alle drie de hoeken zijn 60°.'],
   ['Een driehoek kan twee rechte hoeken hebben.',false,'Twee rechte hoeken zijn al 180°. Er blijft geen derde hoek over.'],
   ['Een gelijkbenige driehoek kan rechthoekig zijn.',true,'Een driehoek met hoeken van 45°, 45° en 90° is een voorbeeld.'],
   ['Elke rechthoekige driehoek heeft drie ongelijke zijden.',false,'De twee rechthoekszijden kunnen even lang zijn.'],
   ['Een driehoek kan twee stompe hoeken hebben.',false,'Twee stompe hoeken zijn samen al meer dan 180°.'],
   ['Een driehoek heeft minstens twee scherpe hoeken.',true,'Er is plaats voor hoogstens één rechte of stompe hoek.']
  ],[
   ['Elk vierkant is een rechthoek.',true,'Een vierkant heeft vier rechte hoeken.'],
   ['Elke ruit is een vierkant.',false,'Een ruit hoeft geen rechte hoeken te hebben.'],
   ['Elke rechthoek is een parallellogram.',true,'De overstaande zijden zijn telkens evenwijdig.'],
   ['Elke rechthoek heeft vier gelijke zijden.',false,'Een rechthoek van 3 cm bij 5 cm heeft niet vier gelijke zijden.'],
   ['Elk vierkant is een ruit.',true,'Een vierkant heeft vier even lange zijden.'],
   ['Elke vierhoek met gelijke diagonalen is een rechthoek.',false,'Ook een gelijkbenig trapezium kan gelijke diagonalen hebben.']
  ]
 ];
 const solids=['kubus','balk','piramide met vierkant grondvlak','cilinder','kegel','bol'];
 const forms=[[[0,0],[3,0],[3,1],[1,1],[1,2],[0,2]],[[0,2],[0,1],[2,0],[3,2]],[[0,0],[3,0],[2,2],[0,2]],[[0,2],[0,0],[1,1],[2,0],[3,2]],[[0,1],[1,0],[3,0],[3,2],[1,2]],[[0,0],[3,2],[0,2]]];
 function model(t,m){
  const letters=pick([...'ABCDEFGHKLMNPRSTUV'],6);
  switch(t){
   case 'upperGroup':return pick([...pick([0,1,2,6,7],n(2,4)),...pick([3,4,5],3)],5);
   case 'upperNested':return pick([0,1,2,3,4,5],6);
   case 'upperNotation':return [letters,pick([1,1.5,2,2.5,3,3.5,4],3)];
   case 'upperAngle':return [letters,n(0,2),n(0,2)];
   case 'upperWhy':return choose(6,2);
   case 'upperSets':return choose(m?6:4, m?6:4);
   case 'upperDiag':return choose(6,3);
   case 'upperMake':return m===0?[n(5,7),n(4,5),n(4,6)]:m===1?[n(5,8),n(2,4)]:[n(6,10),n(3,5)];
   case 'upperRegular':return [rnd([2,2.5,3,3.5]),rnd([0,30,45,90])];
   case 'upperSight':return [n(235,295),n(42,64),n(117,152),pick([...'ABCDEF'],6)];
   case 'upperCoords':{
    const x=n(1,4),y=n(1,3),w=n(4,6),h=n(3,5);
    return m?[[x,y],[x+w,y],[x+w,y+h],[x,y+h]]:pick([1,2,3,4,5,6,7,8,9,10],4).map((u,i)=>[u,n(1,2)+2*i])
   }
   case 'upperSolid':return m?pick([3,4,5,n(0,2)],3):choose(3,3);
   case 'upperNet':return m===3?[choose(4,3),n(0,3),n(0,2)]:[m===2?pick([0,1,2,3],3):pick(m?[2,3]:[0,1],2),n(0,3)];
   case 'upperFinish':return [m%2?n(3,5):0,m%2?2:n(2,4),m%2?n(2,3):0,n(0,3),n(0,1)];
   case 'upperMap':case 'upperPlan':return [rnd([5,10,20,25,50,100]),pick([2,3,4,5,6],2)];
   case 'upperResize':return [choose(forms.length,2),n(0,1)];
   case 'upperAxis':return m?choose(6,3):pick([3,4,5,6,8],3);
   case 'upperWrap':case 'upperTotal':case 'upperVolume':{
    const l=n(3,t==='upperWrap'?6:12);return m%2?[l,n(2,l-1),n(2,5)]:[l,l,l]
   }
  }
 }
 function prompt({type:t,mode:m,data:a}){
  return {
   upperGroup:'Schrijf de nummers bij de juiste groep. Leg uit hoe je een veelvlak herkent.'+(m?' Schrijf ook de naam onder elke figuur.':''),
   upperNested:'Teken de verzameling van de '+(m?'rechthoeken met daarin de vierkanten':'veelhoeken met daarin de vierhoeken')+'. Schrijf de namen bij de lijnen. Plaats elk nummer binnen of buiten de verzamelingen.',
   upperNotation:m?'Meet elk lijnstuk. Schrijf de lengte met de juiste notatie in cm.':'Noteer van links naar rechts het punt, de rechte en het lijnstuk met hun letters.',
   upperAngle:m?'Teken een boogje bij de gevraagde hoek.':'Geef de aangeduide hoek een naam met drie letters.',
   upperWhy:'Schrijf juist of fout. Leg telkens uit waarom of geef een tegenvoorbeeld.',
   upperSets:'Schrijf elk nummer op de juiste plaats in het diagram. Welke van deze figuren vind je in de doorsnede?',
   upperDiag:(m?'':'Teken de twee diagonalen. ')+'Onderzoek ze met je geodriehoek en schrijf telkens ja of nee.',
   upperMake:['Construeer driehoek ABC met je passer en lat. Laat de passerbogen staan.','Teken een rechthoek met de opgegeven maten. Gebruik je geodriehoek.','Construeer een ruit met de gegeven diagonalen. Laat de diagonalen staan.'][m],
   upperRegular:'Construeer een '+['gelijkzijdige driehoek','vierkant','regelmatige zeshoek','regelmatige vijfhoek','regelmatige achthoek','regelmatige twaalfhoek'][m]+' met alle hoekpunten op de cirkel met middelpunt M door A. Geef alle hoekpunten in volgorde een letter vanaf A. Bereken de middelpuntshoek. Teken alle stralen naar de hoekpunten. Duid elke middelpuntshoek aan met een boogje en noteer de grootte.' ,
   upperSight:'Kijk vanuit O. De dikke lijn is een muur. Trek vanuit O de twee grenslijnen langs de uiteinden van de muur tot aan de rand. '+(m?'Kleur het zichtbare gebied.':'Welke punten zie je? Schrijf de letters op.'),
   upperCoords:m?'Lees de coördinaten van A en B af. Plaats C. Teken D zodat ABCD een rechthoek is. Vul ook de coördinaten van D in.':'Lees de coördinaten van A en B af. Plaats C en D en schrijf de letters erbij.',
   upperSolid:m?'Benoem de ruimtefiguren. Tel de platte vlakken en de gebogen oppervlakken.':'Benoem de ruimtefiguren. Tel de vlakken, ribben en hoekpunten.',
   upperNet:m===3?'Omkring de ontvouwing van de '+['kubus','balk','piramide','cilinder'][a[0][a[2]]]+'.':'Welke ruimtefiguur kun je van elke ontvouwing maken? Schrijf de naam eronder.',
   upperFinish:m>=2?'Teken een volledige ontvouwing van de '+(m===2?'kubus':'balk')+'. Gebruik de maten in hokjes.':'Teken het ontbrekende vlak zodat je de ontvouwing van een '+(m?'balk':'kubus')+' krijgt.',
   upperMap:'Meet elk lijnstuk op het plan. Bereken de werkelijke afstand in meter.',
   upperPlan:'Bereken de afstand op het plan in cm. Teken telkens een lijnstuk van die lengte vanaf de stip.',
   upperResize:'Teken de figuur rechts op schaal '+(m?'1 : 2. Halveer':'2 : 1. Verdubbel')+' elke lengte.',
   upperAxis:'Teken alle symmetrieassen. Noteer hoeveel er zijn. Soms is er geen.',
   upperWrap:'Teken de vier zijvlakken naast elkaar als één mantel. Begin met het voorvlak. Eén hokje stelt 1 cm bij 1 cm voor. Bereken de oppervlakte van de mantel.',
   upperTotal:'Noteer de formule. Bereken de totale oppervlakte, met het grondvlak en het bovenvlak erbij.',
   upperVolume:m>=2?'Bereken de oppervlakte van het grondvlak. Noteer de hoogte. Schrijf de formule en bereken het volume met de juiste eenheid.':'Noteer de formule. Bereken het volume. Schrijf de berekening en de juiste eenheid op.'
  }[t]
 }
 function body(ex,sol){
  const {type:t,mode:m,help:h,data:a}=ex;
  if(t==='upperNotation')return three(154,i=>{
   const l=a[0][i*2],r=a[0][i*2+1],x=m?a[1][i]*unit/2:58;
   const ans=m?'|'+l+r+'| = '+fmt(a[1][i])+' cm':[l,l+r,'['+l+r+']'][i];
   const draw=!m&&!i?dot(0,53,4,ink)+tx(15,41,l):line(!m&&i===1?-96:-x,53,!m&&i===1?96:x,53)+dot(-x,53,4,ink)+dot(x,53,4,ink)+tx(-x,38,l)+tx(x,38,r);
   return draw+field(0,122,191,sol||h&&!i?ans:'')
  });
  if(t==='upperAngle')return pair(202,i=>{
   const [l,b,r]=a[0].slice(3*i,3*i+3),x=[-60,-5,57][a[1+i]],other=i?"Y":"X";
   const ang=Math.atan2(-102,x+70);
   const name=l+b+'\u0302'+r;
   return (m?line(-70,132,-135,54)+dot(-135,54,3,ink)+tx(-135,42,other):'')+line(-70,132,100,132)+line(-70,132,x,30)+dot(-70,132,4,h?green:ink)+dot(x,30,3,ink)+dot(72,132,3,ink)+tx(x,19,l)+tx(-85,151,b,18,h?green:ink)+tx(72,153,r)+
    (!m||sol?`<path d="M-39 132 A31 31 0 0 0 ${-70+31*Math.cos(ang)} ${132+31*Math.sin(ang)}" fill="none" stroke="${m?blue:green}" stroke-width="3"/>`:'')+
    (m?tx(0,190,name,19):field(0,192,178,sol?name+' of '+r+b+'\u0302'+l:''))
  });
  if(t==='upperWhy')return svg(364,a.map((k,i)=>{
   const [statement,yes,why]=statements[m][k];
   return group(0,184*i,rect(5,3,670,168,11,'#b3c9d7')+dot(32,29,15,'#e1f3ee')+tx(32,35,i?'B':'A',17,green)+
    tx(57,35,statement,17).replace('anchor="middle"','anchor="start"')+
    tx(95,81,'Juist of fout?',17)+field(240,88,150,sol?(yes?'juist':'fout'):'')+
    tx(80,116,'Waarom?',17)+field(340,153,608,sol?why:h?'Ik denk dat dit zo is omdat ...':''))
  }).join(''));
  if(t==='upperSets'){
   const names=m?['Gelijke diagonalen','Loodrechte diagonalen']:['Vier rechte hoeken','Vier even lange zijden'];
   const bins=[[],[],[],[]];
   const cards=a.map((k,i)=>{
    const bin=m?properties[k][0]+2*properties[k][1]:[3,1,2,0][k];
    if(sol||h&&i===0)bins[bin].push(i+1);
    return group((i+.5)*680/a.length,45,poly(fig[k].map(([x,y])=>[x*.55,y*.55]))+tx(0,57,i+1,17,green))
   }).join('');
   return svg(367,cards+rect(8,112,664,198)+oval(244,214,177,82,green)+oval(436,214,177,82,'#774fa0')+tx(207,163,names[0],15)+tx(470,163,names[1],15)+
   [[59,290],[189,225],[493,225],[340,225]].map(([x,y],j)=>tx(x,y,bins[j].join(', '),21,blue)).join('')+tx(149,349,'In de doorsnede zitten')+field(451,356,346,sol?'alleen vierkanten':''))
  }
  if(t==='upperDiag')return svg(339,a.map((k,i)=>group(226*i+113,77,poly(fig[k])+
   (sol||m?line(...fig[k][0],...fig[k][2],m?ink:blue)+line(...fig[k][1],...fig[k][3],m?ink:blue):'')+
   (h?dot(0,k===5?-14:k===4?40-80*86/132:0,4,green):'')+tx(0,94,'Figuur '+(i+1),16))).join('')+
   repeat(3,j=>tx(167,231+j*43,['Even lang?','Loodrecht op elkaar?','Delen ze elkaar middendoor?'][j],16)+repeat(3,i=>field(377+i*112,237+j*43,85,sol?(properties[a[i]][j]?'ja':'nee'):'')))+repeat(3,i=>tx(377+i*112,207,'Figuur '+(i+1),14,green)));
  if(t==='upperMake'){
   const [u,v,w]=a,L=u*unit,H=v*unit;
   let y=318,x=340-L/2,ps,extra='',note;
   if(!m){
    const R=w*unit,S=H,dx=(L*L+R*R-S*S)/(2*L),dy=Math.sqrt(R*R-dx*dx);
    ps=[[x,y],[x+L,y],[x+dx,y-dy]];
    const arc=(cx,r)=>{const angle=Math.atan2(-dy,x+dx-cx);
     return `<path d="M${cx+r*Math.cos(angle-.19)} ${y+r*Math.sin(angle-.19)} A${r} ${r} 0 0 1 ${cx+r*Math.cos(angle+.19)} ${y+r*Math.sin(angle+.19)}" fill="none" stroke="${blue}" stroke-width="1.7"/>`};
    extra=arc(x,R)+arc(x+L,S)+tx(x+dx,y-dy-21,'C',18,blue);
    note='|AB| = '+u+' cm       |BC| = '+v+' cm       |AC| = '+w+' cm';
   }else if(m===1){
    ps=[[x,y],[x+L,y],[x+L,y-H],[x,y-H]];note='Lengte '+u+' cm · breedte '+v+' cm';
   }else{
    y=205;ps=[[x,y],[340,y-H/2],[x+L,y],[340,y+H/2]];
    note='Diagonalen van '+u+' cm en '+v+' cm';
    extra=line(340,y-H/2,340,y+H/2,blue,1.8)+dot(340,y,3);
   }
   return svg(370,tx(340,22,note,18)+rect(8,38,664,325)+(sol?poly(ps,blue)+extra:'')+(h||sol&&(m===2||!m)?line(x,y,x+L,y,h?ink:blue):'')+(!m&&(h||sol)?tx(x,y+24,'A',18,h?ink:blue)+tx(x+L,y+24,'B',18,h?ink:blue):''))
  }
  if(t==='upperRegular'){
   const r=a[0]*unit,count=[3,4,6,5,8,12][m],ps=regular(count,r,a[1]*Math.PI/180);
   const sector=i=>{
    const angle=(a[1]*Math.PI/180)+i*2*Math.PI/count;
    const at=(step,l)=>[l*Math.cos(angle+step*2*Math.PI/count),l*Math.sin(angle+step*2*Math.PI/count)];
    const [x,y]=at(.5,count===12?(r<100?r+44:78):count===8?(r<85?r+39:59):count===3?40:count===4?45:50);
    const radius=count===3?20:count===4?25:32;
    return '<path d="M'+at(0,radius)+' A'+radius+' '+radius+' 0 0 1 '+at(1,radius)+'" fill="none" stroke="'+blue+'" stroke-width="1.5"/>'+tx(x,y+4,360/count+'°',12,blue).replace('<text ','<text style="paint-order:stroke;stroke:white;stroke-width:2px" ');
   };
   return svg(413,tx(141,390,'Middelpuntshoek')+field(438,396,377,sol?'360° : '+count+' = '+360/count+'°':'')+tx(340,19,'Straal = '+fmt(a[0])+' cm')+group(340,189,(h||sol?oval(0,0,r,r,h?ink:blue,'none','5 3'):'')+(sol?poly(ps,blue)+ps.map(([x,y],i)=>line(0,0,x,y,blue,1.3)+sector(i)+(i?tx(x*(1+17/r),y*(1+17/r)+5,'ABCDEFGHIJKL'[i],15,blue):'')).join(''):'')+dot(0,0,3,ink)+tx(0,15,'M',12).replace('<text ','<text style="paint-order:stroke;stroke:white;stroke-width:4px" ')+dot(...ps[0],4,ink)+tx(ps[0][0]*1.14,ps[0][1]*1.14+4,'A')))
  }
  if(t==='upperSight'){
   const [x,b,y]=a,dx=x-43;
   const ends=[-1,1].map(s=>{const t=Math.min(616/dx,(s===1?290-y:y-10)/b);return [43+dx*t,y+s*b*t]});
   const pts=[[121,61],[x+77,y-7],[x+30,30],[584,y+30],[x-57,242],[x+32,269]];
   let seen='';
   const points=pts.map(([u,v],j)=>{
    const visible=u<x||Math.abs(v-y)*dx>b*(u-43),name=a[3][j];
    if(visible)seen+=name+' ';
    return dot(u,v,4,ink)+tx(u+15,v+6,name,17,ink)
   }).join('');
   const region=poly([[21,10],...(ends[0][1]>10.1?[[659,10]]:[]),ends[0],[x,y-b],[x,y+b],ends[1],...(ends[1][1]<289.9?[[659,290]]:[]),[21,290]],'none','#c9eee1');
   return svg(m?301:351,(m&&sol?region:'')+rect(21,10,638,280,0,ink)+line(x,y-b,x,y+b,ink,8)+dot(43,y,5,green)+tx(43,y+24,'O')+ends.map((p,j)=>sol||h&&!j?line(43,y,...p,h&&!j?green:blue,2):'').join('')+(m?'':points+tx(183,335,'Vanuit O zie ik')+field(442,340,330,sol?seen.trim().split(' ').sort().join(', '):'')))
  }
  if(t==='upperCoords'){
   const xy=([x,y])=>[37+32*x,316-32*y];
   return svg(356,grid(37,28,11,9,32)+repeat(12,i=>tx(37+32*i,339,i,15))+repeat(9,i=>tx(17,290-32*i,i+1,15))+
    (sol&&m?poly(a.map(xy),blue):'')+a.map((p,i)=>{
     const [x,y]=xy(p),given=i===2||(!m&&i===3),name='ABCD'[i],answer='('+p.join(', ')+')',cy=76+i*65;
     return (i<2||sol?dot(x,y,4.6,i<2?ink:blue)+tx(x+12,y-8,name,16,i<2?ink:blue):'')+
     tx(451,cy,name,18)+ (given||h&&!i?tx(553,cy,answer,18):field(553,cy+6,150,sol?answer:''))
    }).join(''))
  }
  if(t==='upperNested'){
   const names=m?['rechthoeken','vierkanten']:['veelhoeken','vierhoeken'];
   const groups=[[],[],[]];
   const top=a.map((k,i)=>{
    groups[(m?[2,1,0,0,0,2]:[2,2,2,1,0,1])[k]].push(i+1);
    const pic=k===4?oval(0,0,31,31):k===5?poly(regular(m?4:5,39,-Math.PI/2)):k===3?poly(regular(3,38,-Math.PI/2)):poly(fig[k].map(([x,y])=>[x*.57,y*.57]));
    return group(57+113*i,44,pic+tx(0,62,i+1,17,ink))
   }).join('');
   return svg(419,top+rect(6,123,668,285,8,gray)+(h||sol?oval(293,267,255,124,h?ink:blue):'')+
    (sol?oval(293,302,161,67,blue)+tx(293,178,names[0],17,blue)+tx(293,271,names[1],17,blue)+
     tx(293,213,groups[1].join(', '),20,blue)+tx(293,325,groups[2].join(', '),20,blue)+tx(607,258,groups[0].join(', '),18,blue):''))
  }
  if(t==='upperGroup'){
   const names=['kubus','balk','piramide','cilinder','kegel','bol','prisma','piramide'];
   const y=m?227:175;
   const figures=a.map((k,i)=>group(68+i*136,0,dot(0,18,14,'#e1f3ee')+tx(0,24,i+1,16,ink)+
    '<g transform="translate(0 93) scale(.74)">'+solid(k)+'</g>'+(m?field(0,177,124,sol||h&&!i?names[k]:''):''))).join('');
   const rows=['Veelvlakken','Niet-veelvlakken'].map((name,j)=>{
    const ids=a.flatMap((k,i)=>Number(k>=3&&k<=5)===j&&(sol||h&&!i)?[i+1]:[]);
    return tx(102,y+j*48,name)+field(406,y+j*48+6,480,ids.join(', '))
   }).join('');
   return svg(y+179,figures+rows+tx(165,y+108,'Hoe herken je een veelvlak?')+
    field(340,y+159,625,sol?'Alle vlakken zijn veelhoeken. Er is geen gebogen oppervlak.':''))
  }
  if(t==='upperSolid'){
   const labels=m?['Platte vlakken','Gebogen delen']:['Vlakken','Ribben','Hoekpunten'];
   const counts=[[6,12,8],[6,12,8],[5,8,5],[2,1],[1,1],[0,1]];
   const height=m?318:364;
   return three(height,i=>{
    const k=a[i],name=k===2?'piramide':solids[k];
    const hint=m&&k<3?[counts[k][0],0]:counts[k];
    const label=(y,text)=>tx(-94,y,text,18,ink).replace('text-anchor="middle"','text-anchor="start"');
    const card=`<rect x="-107" y="3" width="214" height="${height-7}" rx="11" fill="white" stroke="#9bb6c9" stroke-width="1.4"/>`;
    return card+group(0,84,solid(k))+
     label(188,'Naam')+line(-33,193,94,193,gray,1.6)+(h||sol?tx(30,188,name,18,h?ink:blue):'')+
     line(-106,210,106,210,'#d7e4eb',1.2)+
     labels.map((v,j)=>label(244+46*j,v)+field(71,249+46*j,46,sol?hint[j]:'')).join('')
   })
  }
  if(t==='upperNet'){
   const [list,r,target]=a;
   const names=['kubus','balk','piramide','cilinder'];
   const tip=m===3?['Zoek zes even grote vierkanten.','Zoek drie paren van gelijke rechthoeken zonder vierkanten.','Zoek een vierkant met vier driehoeken.','Zoek twee cirkels en een rechthoek.'][list[target]]:'Kies uit kubus, balk, piramide en cilinder.';
   return svg((h?264:230)-(m===3?25:0),(h?tx(340,21,tip,16,green):'')+list.map((k,i)=>group(680*(i+.5)/list.length,h?136:102,`<g transform="rotate(${(r+i)%4*90})">${net(k)}</g>`+(m===3?(sol&&i===target?oval(0,0,103,95,blue):''):field(0,115,192,sol?names[k]:'')))).join(''))
  }
  if(t==='upperFinish'){
   const [l,b,v,j,rev]=a,z=v||b,u=m%2?l:b;
   const widths=[u,b,u,b],w=2*(u+b),cell=20,X=340-w*cell/2;
   const y=15+Math.floor((15-z)/2)*cell;
   if(m>=2){
    const desc=m===2?'Elke ribbe meet '+b+' hokjes.':'Lengte '+l+' hokjes · breedte '+b+' hokjes · hoogte '+z+' hokjes';
    const strip=widths.map((w,i)=>sol||h&&!i?rect(X+widths.slice(0,i).reduce((s,w)=>s+w,0)*cell,y,w*cell,z*cell,0,h&&!i?ink:blue):'').join('');
    return svg(367,tx(340,25,desc)+group(0,32,grid(40,15,30,15,cell)+strip+(sol?rect(X,y-b*cell,u*cell,b*cell,0,blue)+rect(X,y+z*cell,u*cell,b*cell,0,blue):'')))
   }
   const face=(idx,up,c)=>{
    const x=X+widths.slice(0,idx).reduce((s,w)=>s+w,0)*cell,ww=widths[idx]*cell,hh=widths[(idx+1)%4]*cell;
    return rect(x,up?y-hh:y+z*cell,ww,hh,0,c)
   };
   const front=!rev;
   const size=u+' bij '+b+' hokjes';
   return svg(351,grid(40,15,30,15,cell)+widths.map((w,i)=>rect(X+widths.slice(0,i).reduce((s,w)=>s+w,0)*cell,y,w*cell,z*cell,0,ink)).join('')+face(j,front,ink)+(sol?face((j+1)%4,!front,blue):'')+(h?tx(340,341,'Het ontbrekende vlak meet '+size+'.',16,green):''))
  }
  if(t==='upperMap'||t==='upperPlan'){
   const [v,ds]=a,plan=t==='upperPlan';
   let top=m?line(340-2*unit,49,340+2*unit,49,ink,3)+repeat(5,j=>line(340+(j-2)*unit,39,340+(j-2)*unit,55)+tx(340+(j-2)*unit,28,j*v,15))+tx(446,28,'m',16):tx(340,34,'Schaal 1 : '+(v*100).toLocaleString('nl-BE').replaceAll('.',' '),20);
   const base=h?110:78;
   return svg(base+343,meetPrent('kaart',55,33,64)+top+(h?tx(340,83,'1 cm op het plan komt overeen met '+v+' m in werkelijkheid.',16,green):'')+repeat(2,i=>{
    const d=ds[i],end=60+d*unit,y=base+68;
    const eq=plan?d*v+' : '+v+' = '+d+' cm':d+' × '+v+' = '+d*v+' m';
    return '<g data-mg-row transform="translate(0 '+(180*i)+')">'+rect(5,y-66,670,152,11,'#b3c9d7')+dot(32,y-39,15,'#e1f3ee')+tx(32,y-33,i?'B':'A',17,green)+
     tx(180,y-33,plan?'Werkelijke afstand '+d*v+' m':'Afstand op het plan')+dot(60,y,3,ink)+
     (!plan||sol?line(60,y,end,y,plan?blue:ink,2.1)+dot(end,y,3,plan?blue:ink):'')+
     tx(403,y,'Op het plan')+field(520,y+5,91,sol?d:'')+tx(596,y,'cm')+tx(88,y+59,'Berekening')+field(393,y+65,477,sol?eq:'')+'</g>'
   }))
  }
  if(t==='upperResize')return svg(411,a[0].map((k,i)=>{
   const p=forms[k].map(([x,y])=>[a[1]?3-x:x,y]);
   const pts=(x,f)=>p.map(([u,v])=>[x+20*(u*f+(f===2?2:3)),20*(v*f+2)]);
   const q=pts(387,m?1:2);
   return group(0,i*215+17,rect(5,-15,670,190,10,'#b3c9d7')+grid(37,0,12,8,20)+grid(387,0,12,8,20)+poly(pts(37,m?2:1),ink,'#e6f4f0')+tx(332,91,'→',28,green)+(sol?poly(q,blue):'')+(h?line(...q[0],...q[1],green,3):''))
  }).join(''));
  if(t==='upperAxis')return three(241,i=>{
   const k=a[i],points=m?fig[k]:regular(k,70,-Math.PI/2);
   const angles=m?[[0,45,90,135],[0,90],[0,90],[],[90],[90]][k]:all(k).map(j=>-90+j*180/k);
   return group(0,98,poly(points)+angles.map((deg,j)=>{
    const x=89*Math.cos(deg*Math.PI/180),y=89*Math.sin(deg*Math.PI/180);
    return sol||h&&!j?line(-x,-y,x,y,h&&!j?green:blue,2.1,'6 4'):''
   }).join('')+tx(-34,126,'Aantal')+field(39,132,65,sol?angles.length:''))
  });

  const [l,b,z]=a;
  if(t==='upperVolume'&&m>=2){
   const cube=m===2;
   return svg(322,group(105,96,solid(cube?0:1))+tx(442,34,cube?'Ribbe '+l+' cm':'Lengte '+l+' cm · breedte '+b+' cm · hoogte '+z+' cm')+
    tx(301,93,'Opp. grondvlak',16)+field(520,99,270,sol?l+' × '+b+' = '+l*b+' cm²':'')+
    tx(301,146,'Hoogte',16)+field(520,152,270,sol?z+' cm':'')+
    tx(80,216,'Formule')+field(406,222,500,sol||h?'oppervlakte grondvlak × hoogte':'')+
    tx(80,279,'Volume')+field(406,285,500,sol?l*b+' cm² × '+z+' cm = '+l*b*z+' cm³':''))
  }
  const dims=m?'Lengte '+l+' cm · breedte '+b+' cm · hoogte '+z+' cm':'Ribbe '+l+' cm';
  if(t==='upperWrap'){
   const step=24;
   let x=52;
   const faces=[l,b,l,b].map((w,i)=>{
    const side=sol||h&&!i?rect(x,54,w*step,z*step,0,h&&!i?ink:blue):'';
    x+=w*step;return side
   }).join('');
   return svg(304,tx(340,22,dims)+grid(28,54,26,7,step)+faces+tx(86,277,'Oppervlakte')+
    field(407,284,500,sol?'2 × ('+l+' + '+b+') × '+z+' = '+2*(l+b)*z+' cm²':''))
  }
  const vol=t==='upperVolume';
  const formula=vol?(m?'lengte × breedte × hoogte':'ribbe × ribbe × ribbe'):'';
  const result=vol?[l,b,z].join(' × ')+' = '+l*b*z+' cm³':m?
   '2 × ('+l+' × '+b+' + '+l+' × '+z+' + '+b+' × '+z+') = '+2*(l*b+l*z+b*z)+' cm²':
   '6 × '+l+' × '+l+' = '+6*l*l+' cm²';
  const sides=m?['Voorvlak','Zijvlak','Grondvlak']:['Eén vlak'];
  return svg(269,group(105,90,solid(m))+tx(442,42,dims)+
   (h?(vol?tx(445,102,formula,17,green):sides.map((s,i)=>tx(272,80+i*40,s,16)+field(494,86+i*40,296,sol?[l*z,b*z,l*b][i]+' cm²':'')).join('')):'')+
   field(340,204,644,sol?(vol?formula:m?'2 × (lengte × breedte + lengte × hoogte + breedte × hoogte)':'6 × ribbe × ribbe'):'')+field(340,252,644,sol?result:''))
 }
 function solid(k){
  const pale='#edf7f6',shade='#c6e5e3',hidden=(...p)=>line(...p,gray,1.5,'5 4');
  if(k===6){
   const A=[-74,58],B=[23,58],C=[-26,-31],D=[-23,27],E=[74,27],F=[25,-62];
   return poly([A,B,C],ink,pale)+poly([B,C,F,E],ink,shade)+hidden(...A,...D)+hidden(...D,...F)+hidden(...D,...E)
  }
  if(k===7){
   const A=[-70,25],B=[10,62],C=[68,14],D=[-6,-65];
   return poly([A,B,D],ink,pale)+poly([D,B,C],ink,shade)+hidden(...A,...C)
  }
  if(k<3){
   const w=k===1?68:44,H=k===1?29:44;
   const A=[-w-16,H+12],B=[w-16,H+12],C=[w+16,H-12],D=[-w+16,H-12];
   const up=([x,y])=>[x,y-2*H],P=k===2?[0,-62]:up(A),Q=k===2?P:up(B),R=k===2?P:up(C);
   return poly([A,B,Q,P],ink,pale)+poly([B,C,R,Q],ink,shade)+(k===2?'':poly([P,Q,R,up(D)],ink,'white'))+
    hidden(...A,...D)+hidden(...D,...C)+hidden(...D,...(k===2?P:up(D)))
  }
  if(k===5)return oval(0,0,58,58,ink,pale)+oval(0,0,58,16,gray,'none','4 4');
  return `<path d="M-50 43 A50 15 0 0 0 50 43 L${k===3?'50 -43 H-50':'0 -62'} Z" fill="${pale}" stroke="${ink}" stroke-width="2"/>
   <path d="M-50 43 A50 15 0 0 1 50 43" fill="none" stroke="${gray}" stroke-dasharray="5 4" stroke-width="1.5"/>`+(k===3?oval(0,-43,50,15,ink,'white'):'')
 }
 function net(k){
  if(k===3)return rect(-25*Math.PI,-30,50*Math.PI,60,0,ink)+oval(0,-55,25,25)+oval(0,55,25,25);
  if(k===2)return rect(-29,-29,58,58,0,ink)+repeat(4,i=>`<g transform="rotate(${i*90})">${poly([[-29,-29],[0,-84],[29,-29]])}</g>`);
  const u=k?56:40,v=k?25:40,z=k?48:40;
  return repeat(2,i=>rect((i-1)*(u+v),-z/2,u,z,0,ink)+rect((i-1)*(u+v)+u,-z/2,v,z,0,ink))+
   rect(0,-z/2-v,u,v,0,ink)+rect(0,z/2,u,v,0,ink)
 }
 return {modes,tips,model,prompt,draw:body}
}
