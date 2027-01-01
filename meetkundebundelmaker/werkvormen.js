// Werkvormen met gescheiden gegevens, leerlingwerk en modelantwoorden.
function meetWerkvormen({ink,green,blue,gray,line,tx,dot,rect,svg,pick,repeat,shape}){
 const modes={},tasks={},unit=680/17.8;
 function add(type,scope,tab,label,options,help,model,prompt,draw){
  modes[type]=[tab,label,options,'',help,scope];tasks[type]={model,prompt,draw};
 }
 const panel=(x,y,w,h)=>rect(x,y,w,h,10,'#b3c9d7');
 const group=(x,y,s)=>`<g transform="translate(${x} ${y})">${s}</g>`;
 const poly=(ps,c=ink,f='none')=>`<polygon points="${ps.join(' ')}" fill="${f}" stroke="${c}" stroke-width="2.2" stroke-linejoin="round"/>`;
 const grid=(x,y,w,h,l)=>repeat(w+1,i=>line(x+i*l,y,x+i*l,y+h*l,'#aac1d2',1))+repeat(h+1,i=>line(x,y+i*l,x+w*l,y+i*l,'#aac1d2',1));
 const box=(x,y,w,s,color=blue)=>rect(x-w/2,y-20,w,40,6,'#68869e')+tx(x,y+6,s??'',17,color);
 const field=(x,y,w,s)=>line(x-w/2,y,x+w/2,y,gray,1.6)+tx(x,y-6,s??'',17,blue);
 const pair=(H,fn)=>svg(H+10,repeat(2,i=>group(171+338*i,4,panel(-162,0,324,H)+fn(i))));
 const fmt=x=>String(+x.toFixed(3)).replace('.',',');
 const classes=['driehoek','vierhoek','vijfhoek','zeshoek','zevenhoek','achthoek'];
 add('formRouteCode','1','space','Door het park met de robot',['Lees de code','Schrijf de code'],'Eerste rij voordoen',
  ()=>[n(2,3),n(2,4),n(1,2),n(1,3),2,n(0,1),n(0,5)],
  m=>m?'Breng de robot naar de ster. Teken in elk wit vak een pijl. Tel de stappen tot je draait. Schrijf het aantal en de pijl in de tabel.':'Volg de code van boven naar beneden. Teken in elk wit vak de pijl waarmee de robot dat vak binnenkomt.',
  (a,m,h,sol)=>{
   let x=a[5]?7:0,y=7;
   const route=new Map(),dx=a[5]?-1:1,dirs=['↑',dx===1?'→':'←','↑',dx===1?'→':'←','↑'];
   for(let j=0;j<5;j++)for(let k=0;k<a[j];k++){
    if(j%2)x+=dx;else y--;
    route.set(x+','+y,j);
   }
   // Eén transparant PNG-vel. De vensters tonen de originele prenten zonder herschaling van het bronbestand.
   const sprite=(id,size)=>{
    const col=id%4,row=Math.floor(id/4),left=[0,313,632,942,1254],top=[0,316,619,935,1254];
    return '<svg x="'+(-size/2)+'" y="'+(-size/2)+'" width="'+size+'" height="'+size+'" overflow="hidden" viewBox="'+[left[col],top[row],left[col+1]-left[col],top[row+1]-top[row]].join(' ')+'"><image href="https://zisa-meetkunde-park.pages.dev/park-lokaal/park.png" width="1254" height="1254"/></svg>'
   };
   const park=[
    [0,-1,6,1,1,-1,2,7],
    [7,8,-1,1,-1,4,0,-1],
    [-1,3,7,-1,11,6,-1,3],
    [2,-1,4,6,-1,0,9,7],
    [7,5,-1,15,2,-1,1,-1],
    [1,-1,11,3,-1,10,7,0],
    [0,14,7,-1,6,1,-1,6]
   ];
   const board=repeat(7,r=>repeat(8,c=>{
    const j=route.get(c+','+r),end=c===x&&r===y,k=park[(r+a[6])%7][a[5]?7-c:c];
    const path=j!==undefined||end;
    const art=k<0?'':sprite(k,[6,7,8,9,10,11,14,15].includes(k)?35:46);
    return group(41+c*49,24+r*49,'<rect x="-24.5" y="-23.5" width="49" height="49" fill="'+(end?'#fff5ce':path?'white':'#eff7de')+'" stroke="'+(path?'#78969f':'#d5e6bf')+'" stroke-width="1"/>'+
     (!path?art:end?sprite(13,44):sol||h&&j===0?tx(0,10,dirs[j],32,h&&j===0?green:blue):''))
   }));
   return svg(418,group(0,5,board)+group(a[5]?384:41,383,sprite(12,61))+
    '<rect x="456" y="5" width="212" height="44" rx="10" fill="#d9f3ea"/>'+tx(515,33,'Stappen',17,green)+tx(619,33,'Pijl',17,green)+
    repeat(5,i=>group(0,79+i*60,rect(456,-30,212,60,0,gray)+line(569,-30,569,30,gray,1.4)+(!m||sol||h&&!i?tx(514,8,a[i],21,m&&!(h&&!i)?blue:ink)+tx(618,9,dirs[i],29,m&&!(h&&!i)?blue:ink):''))))
  });

 add('formMeter','1','lines','Meten met een meterstrook',['Hoe vaak in één meter?','Hoeveel meter lang?'],'Meettip tonen',
  m=>pick(m?['de deur','het bord','de klas','de gang','de speelplaats']:['een potlood','een gom','een lijmstift','een kleurpotlood','een speelkaart','een schrift'],3),
  m=>m?'Werk per twee. Schat de lengte van elke plek of elk voorwerp. Meet met een meterstrook en rond af op hele meters. Omkring of je goed schatte.':'Leg een meterstrook op tafel. Schat hoe vaak elk voorwerp in de lengte op de strook past. Leg het telkens verder en tel alleen hele keren. Omkring of je goed schatte.',
  (a,m,h,sol)=>svg(h?282:251,tx(262,22,'Ik schat')+tx(413,22,'Ik meet')+tx(581,22,'Goed geschat?')+
   a.map((name,i)=>group(0,59+60*i,meetPrent(name,30,0,54)+tx(125,6,name,15)+[262,413].map(x=>box(x-18,0,85,'')+tx(x+48,6,m?'m':'keer')).join('')+tx(581,6,'ja    /    nee'))).join('')+
   (h?tx(340,268,'Begin bij de rand en laat geen ruimte tussen twee metingen.',16,green):'')+
   (sol?tx(340,234,'Eigen antwoorden. Controleer de meting met de meterstrook.',16,blue):'')));
 add('formDissect','2','area','Veelhoeken verdelen',['In rechthoeken','In driehoeken en vierhoeken'],'Eerste knippunt tonen',
  ()=>pick([0,1,2,3],3),
  m=>m?'Verdeel elke figuur met zo weinig mogelijk rechte lijnen in driehoeken en vierhoeken.':'Teken in elke figuur zo weinig mogelijk lijnen zodat je alleen rechthoeken krijgt. Een vierkant mag ook.',
  (a,m,h,sol)=>svg(198,a.map((k,i)=>{
   const [points,segments]=(m?[
    [[[-74,51],[-74,-12],[0,-73],[74,-12],[74,51]],[[[-74,-12],[74,-12]]]],
    [[[-86,0],[-46,-60],[46,-60],[86,0],[46,60],[-46,60]],[[[-86,0],[86,0]]]],
    [[[-74,-55],[32,-55],[86,0],[32,55],[-74,55]],[[[32,-55],[32,55]]]],
    [[[-82,52],[-44,-38],[0,-72],[44,-38],[82,52]],[[[-44,-38],[44,-38]]]]
   ]:[
    [[[-75,-62],[-15,-62],[-15,0],[75,0],[75,62],[-75,62]],[[[-15,0],[-75,0]]]],
    [[[-78,-56],[78,-56],[78,-8],[27,-8],[27,64],[-27,64],[-27,-8],[-78,-8]],[[[-27,-8],[27,-8]]]],
    [[[-76,-60],[-28,-60],[-28,10],[28,10],[28,-60],[76,-60],[76,60],[-76,60]],[[[-28,10],[-76,10]],[[28,10],[76,10]]]],
    [[[-77,57],[-77,-8],[0,-8],[0,-57],[77,-57],[77,57]],[[[0,-8],[0,57]]]]
   ])[k];
   return group(114+226*i,100,poly(points)+(sol?segments.map(([u,v])=>line(...u,...v,blue,3)).join(''):h?dot(...segments[0][0],4,green):''))
  }).join('')));
 add('formLArea','23','area','Oppervlakte in twee delen',['Op ruitjes van 1 cm','Zelf meten en verdelen'],'Verdeellijn tonen',
  ()=>[n(6,9),n(4,5),n(2,4),n(1,3)],
  m=>(m?'Meet de nodige lengtes. ':'Elk hokje is 1 cm². ')+'Verdeel de figuur in twee rechthoeken. Bereken beide oppervlakten en tel ze samen.',
  ([w,h,x,y],m,help,sol)=>{
   const l=unit,points=[[0,0],[x,0],[x,y],[w,y],[w,h],[0,h]].map(([u,v])=>[u*l,v*l]);
   return svg(448,group(340-w*l/2,12,(!m?grid(0,0,w,h,l):'')+poly(points)+
    (help||sol?line(x*l,y*l,x*l,h*l,help?green:blue,2,'6 4')+tx(x*l/2,h*l/2+6,'A')+tx((w+x)*l/2,(h+y)*l/2+6,'B'):''))
    +['Deel A','Deel B','Samen'].map((word,i)=>tx(95,258+70*i,word)+field(392,266+70*i,466,sol?[
      x+' × '+h+' = '+x*h+' cm²',(w-x)+' × '+(h-y)+' = '+(w-x)*(h-y)+' cm²',x*h+' + '+(w-x)*(h-y)+' = '+(x*h+(w-x)*(h-y))+' cm²'
    ][i]:'')).join(''))
  });
 add('formTriangleCheck','2','angles','Wat kan bij een driehoek?',['Waar of niet waar?','Ook fouten verbeteren'],'Eén uitspraak voordoen',
  ()=>[...pick([0,2,4],2),...pick([1,3,5],2)].sort(()=>Math.random()-.5),
  m=>'Schrijf bij elke zin waar of niet waar.'+(m?' Verbeter de foute zinnen.':''),
  (a,m,h,sol)=>svg(m?382:215,a.map((k,i)=>{
   const [q,f]=[['Een driehoek heeft drie hoeken.'],['Een driehoek kan twee rechte hoeken hebben.','Er kan maar één rechte hoek zijn.'],['Een driehoek heeft minstens twee scherpe hoeken.'],['Een stomphoekige driehoek heeft twee stompe hoeken.','Er is één stompe hoek.'],['Een driehoek kan drie scherpe hoeken hebben.'],['Elke driehoek heeft een rechte hoek.','Ook een driehoek met drie scherpe hoeken kan.']][k];
   const show=sol||h&&!i;
   return group(0,30+i*(m?94:51),tx(16,3,q,16).replace('anchor="middle"','anchor="start"')+box(588,0,153,show?(f?'niet waar':'waar'):'')+(m?field(340,52,640,show&&f?f:''):''))
  }).join('')));
 add('formFamilies','23','sort','Vierhoeken in deelverzamelingen',['Rechthoeken en vierkanten','Ook ruiten en parallellogrammen','Ook trapezia'],'Naam van groep A geven',
  m=>pick(m===0?[0,1,1,2,2,0]:[0,1,2,3,4,5],6),
  m=>'Schrijf elke groepsnaam één keer in het schema. Schrijf bij elke figuur de letter van de kleinste groep waarin ze past.'+(m?' In groep '+(m===1?'C':'D')+' hebben alle figuren vier even lange zijden.':'')+(m===2?' Een trapezium heeft minstens één paar evenwijdige zijden.':''),
  (a,m,h,sol)=>{
   const names=['vierhoeken','trapezia','parallellogrammen','ruiten','rechthoeken','vierkanten'];
   const active=m===0?[0,4,5]:m===1?[0,2,3,4,5]:[0,1,2,3,4,5];
   const label=(k,x,y,w)=>tx(x-w/2-14,y-6,'ABCDEF'[active.indexOf(k)],16,ink)+field(x,y,w,sol||h&&k===0?names[k]:'');
   const y=m===2?136:84;
   let s=rect(6,5,475,436,30,green)+label(0,245,48,210);
   if(m===2)s+=rect(22,61,443,363,28,ink)+label(1,246,100,196);
   if(m){
    s+=rect(39,y-20,409,282,25,ink)+label(2,248,y+18,238)+
     rect(58,y+34,369,141,54,green)+rect(58,y+109,369,137,54,'#7959a5')+
     label(3,248,y+81,186)+label(5,248,y+150,186)+label(4,248,y+219,186);
   }else s+=rect(47,77,394,332,36,ink)+label(4,247,143,212)+rect(85,188,316,167,42,green)+label(5,247,284,186);
   const shapes=[[[ -37,21],[-24,-24],[33,-15],[39,17]], [[-41,20],[-22,-20],[22,-20],[41,20]], [[-42,20],[-24,-20],[42,-20],[24,20]], [[-42,0],[0,-24],[42,0],[0,24]],[[-39,-21],[39,-21],[39,21],[-39,21]],[[-24,-24],[24,-24],[24,24],[-24,24]]];
   const woorden=[4,3,5,0,2,1].filter(k=>active.includes(k)).map(k=>names[k]);
   const boven=m?78:48;
   const bank=tx(340,24,woorden.slice(0,3).join('     ·     '),18,green)+(m?tx(340,54,woorden.slice(3).join('     ·     '),18,green):'');
   return svg(453+boven,bank+group(0,boven,s+a.map((k,i)=>{
    const v=m?k:active[k],ans=v===1&&m===1?0:v;
    return group(549,39+i*73,'<g transform="rotate('+(i%2?12:0)+')">'+poly(shapes[v])+'</g>'+box(90,0,49,sol?'ABCDEF'[active.indexOf(ans)]:''))
   }).join('')))
  });
 add('formWheel','3','angles','Gelijke hoeken rond een punt',['Hoek berekenen','Ook een tweede verdeling vergelijken'],'Volledige draai geven',
  ()=>pick([4,5,6,8,9,10,12,15,18,20],2),
  m=>'Een wiel heeft gelijk verdeelde spaken. Bereken de hoek tussen twee opeenvolgende spaken.'+(m?' Doe dat voor beide wielen. Bij welk wiel is die hoek het kleinst?':''),
  (a,m,h,sol)=>svg(m?340:235,a.slice(0,m+1).map((v,i)=>group(340+(m?(i?167:-167):0),88,
    '<circle r="77" fill="white" stroke="'+ink+'" stroke-width="2"/>'+repeat(v,k=>line(0,0,77*Math.cos(2*k*Math.PI/v),77*Math.sin(2*k*Math.PI/v),ink,1.8))+
    dot(0,0,4,ink)+tx(0,104,(m?(i?'B':'A')+' · ':'')+v+' spaken')+field(0,140,302,sol?'360° : '+v+' = '+(360/v)+'°':'')
   )).join('')+(m?tx(292,279,'De kleinste hoek vind ik bij wiel')+box(470,273,54,sol?(a[0]>a[1]?'A':'B'):''):'')+(h?tx(m?340:118,m?325:82,'Volledige draai = 360°',16,green):'')));
 add('formEstimate','12','lines','Schatten en meten',['In centimeter','Met lijnstukletters'],'',()=>pick([3,4,5,6,7,8,9,10,11,12],2),
 m=> 'Schat eerst de lengte. Meet dan met je lat. '+(m?'Schrijf zelf de maateenheid bij je meting. ':'')+'Omkring hoe je had geschat.',
 (a,m,h,sol)=>svg(378,a.map((v,i)=>group(10,8+188*i,
  panel(0,0,660,174)+line(60,33,60+unit*v,33)+dot(60,33,3,ink)+dot(60+unit*v,33,3,ink)+
  (m?tx(43,39,'AC'[i])+tx(77+unit*v,39,'BD'[i]):'')+
  tx(70,91,'Ik schat')+box(180,85,108,sol?'eigen idee':'')+tx(260,91,'cm')+tx(387,91,'Ik meet')+box(512,85,126,sol?v+(m?' cm':''):'')+(m?'':tx(600,91,'cm'))+
  ['te weinig','ongeveer juist','te veel'].map((word,k)=>tx(130+200*k,150,word,17)).join(''))).join('')));
 add('formConstructAngle','3','angles','Hoek tekenen en benoemen',['Scherp','Recht','Stomp','Gemengd'],'Eerste been geven',
 m=>{const k=m===3?n(0,2):m;return [[n(25,80),90,n(100,155)][k],pick('ABCDEFGHKLPRST'.split(''),3)]},
 ()=>'Noteer de soort hoek. Teken de hoek met je geodriehoek. Zet de letters bij de punten en duid de hoek aan met een boogje of winkelhaakje.',
 ([deg,[a,b,c]],m,h,sol)=>{
  const u=deg*Math.PI/180,x=Math.cos(u),y=-Math.sin(u);
  return svg(323,tx(144,26,'Hoek '+a+b+c+' van '+deg+'°')+tx(338,26,'Soort')+field(520,33,270,sol?(deg===90?'rechte hoek':deg<90?'scherpe hoek':'stompe hoek'):'')+
   group(332,273,grid(-288,-216,24,10,24)+
    (sol||h?line(0,0,192,0,h?ink:blue,2.4)+tx(204,6,a,16,h?ink:blue)+tx(0,21,b,16,h?ink:blue):'')+
    (sol?line(0,0,x*180,y*180,blue,2.4)+tx(x*197,y*197+5,c,16,blue)+(deg===90?winkelhaak(0,0,18,0,0,-18,blue):'<path d="M32 0 A32 32 0 0 0 '+32*x+' '+32*y+'" fill="none" stroke="'+blue+'" stroke-width="2"/>'):'')))
 });
 add('formSplitAngle','23','angles','Een hoek verdelen',['Twee scherpe hoeken','Recht en scherp','Stomp en scherp'],'Hoekpunt markeren',
 m=>[n(12,16)*10,n(0,1)],
 m=>'Teken vanuit het hoekpunt één extra been. Maak zo '+['twee scherpe hoeken','een rechte en een scherpe hoek','een stompe en een scherpe hoek'][m]+'. Duid beide hoeken aan.',
 ([deg,rev],m,h,sol)=>{
  const at=(d,r)=>[r*Math.cos(d*Math.PI/180),-r*Math.sin(d*Math.PI/180)];
  const split=[deg/2,90,100][m];
  const arc=(a,b)=>b-a===90?winkelhaak(0,0,18,0,0,-18,blue):
   '<path d="M'+at(a,30)+' A30 30 0 0 0 '+at(b,30)+'" stroke="'+blue+'" stroke-width="2" fill="none"/>';
  return svg(249,group(340,212,'<g transform="scale('+(rev?-1:1)+' 1)">'+line(0,0,196,0)+line(0,0,...at(deg,185))+(h?dot(0,0,5,green):'')+(sol?line(0,0,...at(split,180),blue)+arc(0,split)+arc(split,deg):'')+'</g>'))
 });
 add('formEdges','23','solids','Ribben van een balk onderzoeken',['Evenwijdige ribben','Loodrechte ribben'],'Eén ribbe voordoen',
 ()=>[n(0,2),n(0,1),n(115,160)],
 m=>'Overtrek met groen alle ribben die '+(m?'loodrecht op de rode ribbe staan en ze raken':'evenwijdig zijn met de rode ribbe')+'. Tel ze. Tel ook alle ribben van de balk.',
 ([axis,flip,w],m,h,sol)=>{
  const pts=Array.from({length:8},(_,i)=>[38+(i&1)*w+(i&4?65:0),96+(i&2?111:0)-(i&4?59:0)])
  const ref=flip?7:0,end=ref^(1<<axis);
  let count=0,s='';
  for(let d=0;d<3;d++)for(let i=0;i<8;i++){
   const j=i^(1<<d);if(j<i)continue;
   const red=d===axis&&[i,j].includes(ref);
   const match=!red&&(m?d!==axis&&[i,j].some(x=>x===ref||x===end):d===axis);
   const show=match&&(sol||h&&count===0);
   if(match)count++;
   s+=line(...pts[i],...pts[j],red?'#c22837':show?'#00834d':ink,red||show?4:2,[i,j].includes(6)?'6 4':'')
  }
  return svg(254,s+tx(441,94,'Groene ribben')+box(600,88,85,sol?count:'')+tx(441,169,'Alle ribben')+box(600,163,85,sol?12:''))
 });
 add('formDice','3','solids','Een dobbelsteen openvouwen',['Vul de stippen aan','Teken zelf een net','Net met versprongen vlakken'],'Eén extra vlak tonen',
 ()=>[...pick([1,2,3],3),n(0,1)],
 m=>m===2?'Teken vier vierkanten naast elkaar, één boven het laatste en één onder het eerste. Elk vlak is 4 bij 4 hokjes. Vul de ogen van 1 tot 6 in. Tegenover elkaar staan samen 7 ogen.':m?'Teken een net van een dobbelsteen. Elk vlak is 4 bij 4 hokjes. Teken de stippen. Op twee tegenoverliggende vlakken staan samen 7 ogen.':'Vul de stippen aan. Gebruik elk aantal van 1 tot 6 één keer. Op twee tegenoverliggende vlakken staan samen 7 ogen.',
 ([a,b,c,flip],m,h,sol)=>{
  const pos=[[0,1],[1,1],[2,1],[3,1],[m===2?3:1,0],[m===2?0:1,2]],nums=[a,b,7-a,7-b,flip?7-c:c,flip?c:7-c];
  const face=(v,col)=>[[0,0],[-21,-21],[21,21],[21,-21],[-21,21],[-21,0],[21,0]].map(([x,y],i)=>(i===0?v%2:i<=v-v%2)?dot(x,y,5,col):'').join('');
  return svg(318,group(148,15,(m?grid(0,0,16,12,24):'')+pos.map(([x,y],i)=>{
    const given=m?h&&i===1:[0,1,4].includes(i)||h&&i===2;
    return group(96*x+48,96*y+48,(!m||given||sol?rect(-48,-48,96,96,0,m&&!given?blue:ink):'')+(given||sol?face(nums[i],given?ink:blue):''))
  }).join('')))
 });
 add('formCount','12','flat','Figuren in een tekening tellen',['Aantal noteren','Aantal turven en noteren'],'Eén soort voordoen',
 ()=>[n(1,4),n(1,4),n(1,3)],
 m=>'Tel alleen de gekleurde vormen van de drie wagons. De locomotief telt niet mee. '+(m?'Turf per vorm en schrijf het aantal op.':'Schrijf bij elke vorm het aantal.'),
 ([w,q,r],m,h,sol)=>{
  const prent=(i,x,y,b,d)=> {
   const vak=['46 661 530 553','943 782 297 299','637 784 299 297','627 227 616 287','10 43 590 571'][i];
   return `<svg x="${x-b/2}" y="${y-d/2}" width="${b}" height="${d}" overflow="hidden" viewBox="${vak}" preserveAspectRatio="none"><image href="https://zisa-meetkunde-park.pages.dev/park-lokaal/trein.png" width="1254" height="1254"/></svg>`
  };
  const trein=prent(4,92,97,177,171)+repeat(3,i=>{
    const x=266+163*i;
    return prent(3,x,107,153,80)+prent(0,x-45,162,43,43)+prent(0,x+45,162,43,43)+
    (i<r?prent(2,x,39,66,59):'')+(i===2?repeat(w,j=>prent(0,x+34*(j-(w-1)/2),107,29,29)):
     repeat(Math.max(0,Math.min(2,q-i*2)),j=>prent(1,x+(q-i*2===1?0:j?34:-34),107,43,43)))
  });
  return svg(m?311:266,trein+[6+w,q,r,3].map((v,i)=>group(90+166*i,209,prent(i,-40,21,i===3?54:39,i===3?28:39)+box(24,21,58,sol||h&&!i?v:'')+
    (m?panel(-70,51,140,44)+(sol||h&&!i?repeat(v,j=>j%5===4?line(-59+Math.floor(j/5)*64,84,-10+Math.floor(j/5)*64,60,blue):line(-53+j*13,60,-53+j*13,85,blue)):''):'') )).join(''))
 });
 add('formSort','12','solids','Vormen en ruimtefiguren benoemen',['Nummers sorteren','Ook de namen invullen','Ook deelgroepen en namen','Tien figuren in deelgroepen','Benoemen, omringen en doorkruisen'],'Eén voorbeeld tonen',
 m=>m===4?pick([0,1,2,3,6,7,9,10,11,12],10):m===3?pick([0,1,2,3,4,5,6,8,13,14],10):pick([0,1,2,3,4,5,6,7],8),
 m=>m===4?'Benoem de figuren. Omring de ruimtefiguren. Zet een kruis door elke vlakke figuur die geen veelhoek is.':m>=2?'Benoem elke figuur. Schrijf elk nummer één keer in het schema. Zet de nummers van de andere vlakke figuren buiten de twee kleine vakken.':'Schrijf elk nummer bij de juiste groep.'+(m?' Schrijf onder elke figuur de naam.':''),
 (a,m,h,sol)=>{
  const labels=['cirkel','vierkant','driehoek','rechthoek','bol','kubus','cilinder','balk','ruit','piramide','ovaal','kegel','zevenhoek','trapezium','driehoek'];
  const pic=k=>{
   const dash=(...p)=>line(...p,gray,1.6,'4 3');
   if(k===8)return poly([[0,-34],[24,0],[0,34],[-24,0]]);
   if(k===9)return poly([[-35,30],[14,30],[35,14],[0,-35]])+line(0,-35,14,30)+dash(-35,30,-14,14)+dash(-14,14,35,14)+dash(-14,14,0,-35);
   if(k===10)return '<ellipse rx="39" ry="22" stroke="'+ink+'" fill="none" stroke-width="2"/>';
   if(k===11)return line(0,-35,-30,23)+line(0,-35,30,23)+'<path d="M-30 23a30 9 0 0 0 60 0" fill="none" stroke="'+ink+'" stroke-width="2"/><path d="M-30 23a30 9 0 0 1 60 0" fill="none" stroke="'+gray+'" stroke-dasharray="4 3"/>';
   if(k===12)return poly(Array.from({length:7},(_,i)=>[34*Math.sin(i*2*Math.PI/7),-34*Math.cos(i*2*Math.PI/7)]));
   if(k===13)return poly([[-37,24],[37,24],[15,-24],[-15,-24]]);
   if(k===14)return poly([[-35,25],[35,25],[-35,-25]]);
   if(k<4)return shape(k,0,0,55);
   if(k===4)return '<circle r="31" fill="white" stroke="#203e58" stroke-width="2"/><ellipse rx="31" ry="9" stroke="#637d90" fill="none" stroke-dasharray="4 3"/>';
   if(k===6)return '<g fill="white" stroke="#203e58" stroke-width="2"><path d="M-23 -26V25A23 8 0 0 0 23 25V-26Z"/><ellipse cy="-26" rx="23" ry="8"/><path d="M-23 25A23 8 0 0 1 23 25" stroke-dasharray="4 3" fill="none"/></g>';
   const w=k===5?23:37,l=k===5?23:16;
   return rect(-w-8,6-l,2*w,2*l,0,ink)+poly([[-w-8,6-l],[-w+8,-6-l],[w+8,-6-l],[w-8,6-l]])+poly([[w-8,6-l],[w+8,-6-l],[w+8,l-6],[w-8,l+6]])+dash(-w+8,-6-l,-w+8,l-6)+dash(-w+8,l-6,w+8,l-6)+dash(-w-8,l+6,-w+8,l-6)
  };
  if(m===4)return svg(294,a.map((k,i)=>group(68+136*(i%5),54+146*Math.floor(i/5),
   dot(-53,-35,12,'#e1f3ee')+tx(-53,-30,i+1,14)+pic(k)+field(0,77,122,sol||h&&!i?labels[k]:'')+
   (sol||h&&!i?[6,7,9,11].includes(k)?'<ellipse rx="56" ry="44" stroke="'+(sol?blue:green)+'" stroke-width="2.5" fill="none"/>':[0,10].includes(k)?line(-35,-32,35,32,sol?blue:green,3)+line(35,-32,-35,32,sol?blue:green,3):'':''))).join(''));
  if(m===2||m===3){
   const cols=m===3?5:4,span=680/cols;
   const nums=f=>a.flatMap((k,j)=>f(k)&&(sol||h&&!j)?[j+1]:[]).join(', ');
   return svg(487,a.map((k,i)=>group(span*(.5+i%cols),50+135*Math.floor(i/cols),dot(-52,-29,13,'#e1f3ee')+tx(-52,-24,i+1,15)+pic(k)+field(0,67,span-20,sol?labels[k]:''))).join('')+
    panel(6,270,427,206)+tx(219,299,'Vlakke figuren')+
    repeat(2,i=>group(117+i*205,315,panel(-96,0,192,87)+tx(0,26,i?'Vierhoeken':'Driehoeken')+field(0,70,152,nums(k=>i?[1,3,8,13].includes(k):k===2||k===14))))+
    field(219,452,168,nums(k=>k===0))+panel(447,270,227,206)+tx(560,299,'Ruimtefiguren')+field(560,378,185,nums(k=>k>=4&&k<=7)))
  }
  const step=m?135:96;
  return svg(2*step+130,a.map((k,i)=>group(85+170*(i%4),50+step*Math.floor(i/4),dot(-58,-26,13,'#e1f3ee')+tx(-58,-21,i+1,15)+pic(k)+(m?field(0,67,145,sol?labels[k]:''):'') )).join('')+
    repeat(2,i=>group(171+i*338,step*2+10,panel(-160,0,320,111)+tx(0,31,i?'Ruimtefiguren':'Vlakke figuren')+field(0,86,268,a.flatMap((k,j)=>Number(k>=4)===i&&(sol||h&&!j)?[j+1]:[]).join(', ')))))
 });
 add('formPoly','23','flat','Veelhoeken onderzoeken',['Benoem en tel','Ook diagonalen benoemen'],'Eén rij voordoen',
 m=>pick(m?[3,4,5,6]:[3,4,5,6,7,8],3),
 m=>'Geef de naam en het aantal zijden en hoeken.'+(m?' Teken alle diagonalen en schrijf hun namen op.':''),
 (a,m,h,sol)=>svg(m?710:493,a.map((k,j)=>{
  const show=sol||h&&!j,points=Array.from({length:k},(_,i)=>[105+68*Math.sin(i*2*Math.PI/k),92-63*Math.cos(i*2*Math.PI/k)]);
  const names=[];let diag='';
  if(m)points.forEach(([x,y],i)=>{
   diag+=tx(105+(x-105)*1.17,97+(y-92)*1.19,'ABCDEF'[i],15);
   for(let b=i+2;b<k;b++)if(i||b!==k-1){
    names.push('['+'ABCDEF'[i]+'ABCDEF'[b]+']');if(show)diag+=line(x,y,...points[b],blue,1.6)
   }
  });

  return group(0,3+j*(m?239:167),panel(4,0,672,m?224:151)+group(0,m?0:-16,poly(points)+diag)+tx(247,42,'Naam')+field(463,49,323,show?classes[k-3]:'')+tx(248,93,'Zijden')+box(338,87,68,show?k:'')+tx(469,93,'Hoeken')+box(563,87,68,show?k:'')+(m?tx(258,146,'Diagonalen',15)+field(485,155,347,show?names.slice(0,5).join(' ')||'geen':'')+field(485,205,347,show?names.slice(5).join(' '):''):''))
 }).join('')));
 add('formAngle','23','angles','Hoekgrootte vergelijken en meten',['Vergelijk met <, > of =','Rangschik van klein naar groot','Soort en aantal graden'],'Een rechte hoek als hulp tonen',
 m=>m===0?[n(3,14)*10,n(3,14)*10]:pick([30,45,60,75,90,105,120,135,150],3),
 m=>['Vergelijk de hoeken. Schrijf <, > of = in het vak.','Schrijf de letters van de hoeken in volgorde van klein naar groot.','Schrijf telkens de soort hoek. Meet ook de hoek en noteer het aantal graden.'][m],
 (a,m,h,sol)=>{
  const pics=a.map((d,i)=>{
   const u=d*Math.PI/180,r=87;
   return group(m?108+i*226:156+i*365,132,(h?line(0,0,0,-103,green,1.5,'4 4'):'')+line(0,0,r,0)+line(0,0,r*Math.cos(u),-r*Math.sin(u))+
    (sol&&d===90?winkelhaak(0,0,16,0,0,-16,'#0068b4'):`<path d="M23 0 A23 23 0 0 0 ${23*Math.cos(u)} ${-23*Math.sin(u)}" stroke="${ink}" fill="none" stroke-width="2"/>`)+tx(-9,21,'ABC'[i])+
    (m===2?field(5,77,204,sol?(d===90?'rechte hoek':d<90?'scherpe hoek':'stompe hoek'):'')+box(0,125,94,sol?d+'°':''):''))
  }).join('');
  return svg([173,235,291][m],pics+(m===0?box(340,92,64,sol?(a[0]===a[1]?'=':a[0]<a[1]?'&lt;':'&gt;'):''):m===1?field(340,219,362,sol?[0,1,2].sort((x,y)=>a[x]-a[y]).map(i=>'ABC'[i]).join('   &lt;   '):''):''))
 });

 // Elk punt is een echte hoek. Het laatste punt sluit aan op A.
 const tekeningen=[
  [[1,1],[9,1],[9,6],[5,9],[1,6]], // huis
  [[1,4],[4,4],[4,9],[8,5],[5,5],[5,4],[9,4],[7,2],[3,2]], // zeilboot
  [[1,8],[4,6],[6,8],[9,5],[6,2],[4,4],[1,2]], // vis
  [[2,2],[1,8],[4,5],[5,9],[6,5],[9,8],[8,2]], // kroon
  [[1,6],[5,6],[5,9],[9,5],[5,1],[5,4],[1,4]], // pijl
  [[5,1],[1,5],[1,7],[3,9],[5,7],[7,9],[9,7],[9,5]], // hart
  [[5,9],[6,6],[9,6],[7,4],[8,1],[5,3],[2,1],[3,4],[1,6],[4,6]], // ster
  [[4,9],[8,9],[6,6],[9,6],[3,1],[4,4],[1,4]], // bliksem
  [[1,9],[4,7],[6,7],[9,9],[9,4],[7,2],[3,2],[1,4]], // kat
  [[4,1],[4,7],[1,7],[1,9],[9,9],[9,7],[6,7],[6,1]], // letter T
  [[1,9],[5,6],[9,9],[8,5],[9,1],[5,4],[1,1],[2,5]], // vlinder
  [[4,1],[4,3],[1,3],[3,6],[2,6],[5,9],[8,6],[7,6],[9,3],[6,3],[6,1]] // den
 ];
 function volgendeTekening(existing=[],previous){
  const aantal=tekeningen.map(()=>0);
  for(const ex of existing)if(ex.type==='formPlot'&&ex.mode<3&&ex.data.length===1)aantal[ex.data[0]]++;
  const min=Math.min(...aantal);
  let opties=aantal.map((_,i)=>i).filter(i=>aantal[i]===min);
  if(opties.length>1)opties=opties.filter(i=>i!==previous);
  return [pick(opties,1)[0]];
 }
 add('formPlot','23','position','Punten verbinden op een assenstelsel',['Van coördinaten naar figuur','Van figuur naar coördinaten','Verbinden en benoemen','Verschillende veelhoeken benoemen','De richting van de lijn bepalen'],'Eerste punt voordoen',
 m=>m<3?volgendeTekening():[n(1,4),n(1,3),n(3,5),n(2,4),n(1,2)],
 m=>m===4?'Zet de vier punten op het rooster en verbind ze in volgorde. Schrijf hoe de lijn loopt en wat je opmerkt aan de coördinaten.':m===3?'Plaats de punten in volgorde. Verbind ook het laatste punt met het eerste. Geef de figuur de meest passende naam.':m===2?'Plaats de punten en schrijf de letters erbij. Verbind ze in alfabetische volgorde en sluit de figuur bij A. Benoem de veelhoek volgens het aantal zijden.':m?'Noteer alle coördinaten. Lees eerst af op de horizontale as.':'Plaats de punten en schrijf de letters erbij. Verbind ze in alfabetische volgorde. Verbind het laatste punt met A.',
 ([x,y,w,b,z],m,h,sol)=>{
  if(m>=3){
   const k=w-3,open=m===4;
   const list=open?Array.from({length:4},(_,i)=>k===0?[x,y+i*z]:k===1?[y+i*z,x]:[y+i*z,y+i*z]):
    (k===0?[[0,0],[4,0],[5,b],[1,b]]:k===1?[[0,0],[5,0],[4,b],[1,b]]:[[0,2],[1,0],[4,0],[5,2],[4,4],[1,4]]).map(([u,v])=>[x+u,y+v]);
   const ps=list.map(([u,v])=>[41+34*u,363-34*v]);
   const name=open?['verticaal','horizontaal','schuin omhoog'][k]:['parallellogram','gelijkbenig trapezium','zeshoek'][k];
   return svg(open?478:406,grid(41,23,10,10,34)+repeat(11,i=>tx(41+34*i,388,i,15)+(i?tx(22,368-i*34,i,15):''))+
    (sol?(open?line(...ps[0],...ps[3],blue):poly(ps,blue)):'')+
    list.map((pair,i)=>tx(528,52+i*45,'('+pair.join(', ')+')')+(sol||h&&!i?dot(...ps[i],4,h&&!i?green:blue):'')).join('')+
    tx(528,330,open?'Richting':'Naam van de figuur')+field(528,379,250,sol?name:'')+
    (open?field(340,453,630,sol?['Het eerste getal blijft gelijk.','Het tweede getal blijft gelijk.','De twee getallen van elk paar zijn gelijk.'][k]:''):''))
  }
  const list=tekeningen[x],read=m===1;
  const ps=list.map(([u,v])=>[41+34*u,363-34*v]);
  const gap=Math.min(62,350/list.length),top=196-gap*(list.length-1)/2;
  const namen=['','','','driehoek','vierhoek','vijfhoek','zeshoek','zevenhoek','achthoek','negenhoek','tienhoek','elfhoek'];
  return svg(m===2?455:406,grid(41,23,10,10,34)+repeat(11,i=>tx(41+34*i,388,i,15)+(i?tx(22,368-i*34,i,15):''))+
   (sol||read?poly(ps,read?ink:blue):'')+ps.map(([u,v],i)=>{
    const l='ABCDEFGHIJK'[i],answer='('+list[i].join(', ')+')',show=sol||h&&!i;
    // Plaats de letter tussen de twee lijnstukken op voldoende afstand van beide.
    const richting=j=>{const [a,b]=ps[(i+j+ps.length)%ps.length];return Math.atan2(b-v,a-u)};
    const t=richting(-1),delta=(richting(1)-t+2*Math.PI)%(2*Math.PI);
    const hoek=t+delta/2+(delta<Math.PI?Math.PI:0);
    const kleur=read?ink:h&&!i?green:blue;
    return (read||show?dot(u,v,4,kleur)+tx(u+16*Math.cos(hoek),v+16*Math.sin(hoek)+5,l,15,kleur):'')+
     tx(447,top+i*gap,l)+(read?field(558,top+6+i*gap,161,show?answer:''):tx(558,top+i*gap,answer))
   }).join('')+(m===2?tx(155,431,'Naam van de veelhoek')+field(453,439,343,sol?namen[list.length]:''):''))
 });
 add('formBlock','23','blocks','Grondplan en aanzichten combineren',['Plan en vooraanzicht','Met rechterzijaanzicht','Met linkerzijaanzicht','Aanzichten zelf benoemen','Alle vier de aanzichten'],'Eén hoogte voordoen',
 ()=>{
  const side=n(0,2),middle=Array.from({length:3},(_,i)=>i===side?2:n(1,2));
  return [middle.map(v=>n(v+1,3)),middle,middle.map((_,i)=>i===side?1:0)]
 },
  m=>'Vul het grondplan in, ook de nullen. '+(m===4?'Kleur het bovenaanzicht, het vooraanzicht en beide zijaanzichten.':m===3?'Kleur de drie aanzichten en benoem ze. Kijk achtereenvolgens van voren, van rechts en van boven.':'Kleur het vooraanzicht'+(m?(m===2?', het linkerzijaanzicht':', het rechterzijaanzicht')+' en het bovenaanzicht':'')+'.')+' De pijl wijst de voorkant aan.',
 (a,m,h,sol)=>{
  const map=a;
  const top=map.map(r=>r.map(Boolean)),front=[3,2,1].map(z=>map[0].map((_,i)=>map.some(r=>r[i]>=z))),right=[3,2,1].map(z=>map.map(r=>Math.max(...r)>=z).reverse());
   return svg(m?483:285,blockBuildSVG(map,1,true).replace('<svg ','<svg x="12" y="12" width="270" height="261" ')+
    [[map,'Grondplan'],[front,'Vooraan'],[m===2?right.map(r=>r.slice().reverse()):right,m===2?'Links':'Rechts'],[top,'Bovenaan'],[right.map(r=>r.slice().reverse()),'Links']].slice(0,m===4?5:m?4:2).map(([v,label],k)=>{
     const x=m===4?[315,277,502,510,52][k]:m?[445,52,277,502][k]:[308,523][k],y=(m===4?k===0||k===3:m?k===0:k<2)?75:335,l=42;
    return group(x,y,(m===3&&k?field(63,-18,207,sol?['','vooraanzicht','rechterzijaanzicht','bovenaanzicht'][k]:''):tx(63,-26,label))+(k?'':line(63,163,63,137)+line(56,145,63,137)+line(70,145,63,137))+
     v.map((r,j)=>r.map((e,i)=>k?(sol&&e?`<rect x="${i*l}" y="${j*l}" width="42" height="42" fill="#85c8ed"/>`:''):sol||h&&!i&&!j?tx(i*l+21,j*l+27,e,19,h&&!i&&!j?ink:blue):'').join('')).join('')+grid(0,0,3,3,l))
   }).join(''))
 });
 add('formCompass','3','circles','Cirkels tekenen en aanduiden',['Twee cirkels met een gemeenschappelijk deel','Middelpunt en straal benoemen'],'',
 m=>[n(3,5)/2,n(4,6)/2,pick('ABCDEFGHKLPRST'.split(''),4)],
 (m,[a,b,[A,B,C,D]])=>m?'Teken twee cirkels met de gegeven diameter. Duid de middelpunten '+A+' en '+C+' aan. Teken en benoem de stralen ['+A+B+'] en ['+C+D+'].':
 'Teken een cirkel rond '+A+' met straal '+fmt(a)+' cm en een cirkel rond '+B+' met straal '+fmt(b)+' cm. Kleur het gebied dat binnen beide cirkels ligt.',
 ([a,b,[A,B,C,D]],m,h,sol)=>{
   const r=a*unit,s=b*unit,d=r+s-unit,x=340-d/2,y=x+d;
   const k=(r*r-s*s+d*d)/(2*d),q=Math.sqrt(r*r-k*k);
   const ring=(x,r)=>`<circle cx="${x}" cy="0" r="${r}" fill="none" stroke="${blue}" stroke-width="2"/>`;
   const center=(x,t,c)=>dot(x,0,3,c)+tx(x,-10,t,16,c);
   if(m)return pair(303,i=>{
    const size=i?s:r;
    return tx(0,29,'Diameter '+fmt(2*(i?b:a))+' cm')+(sol?group(0,166,ring(0,size)+center(0,i?C:A,blue)+line(0,0,size,0,blue)+dot(size,0,3,blue)+tx(size+13,5,i?D:B,16,blue)):'')
   });
   return svg(290,group(0,145,(sol?`<path d="M${x+k} ${-q} A${r} ${r} 0 0 1 ${x+k} ${q} A${s} ${s} 0 0 1 ${x+k} ${-q}Z" fill="#99d7ed"/>`+ring(x,r)+ring(y,s):'')+center(x,A,ink)+center(y,B,ink)))
 });
 add('formCircleData','3','circles','Van cirkelmaten naar oppervlakte',['Tabel aanvullen','Terugrekenen vanuit de omtrek'],'Formules tonen',
  m=>m?[n(3,24),n(0,2)]:pick([2,3,4,5,7,9,10,12,15,20],3),
  m=>m?'Bereken eerst de diameter van het ronde grasveld. Bereken daarna de straal en de oppervlakte. Noteer je berekeningen. Gebruik 3,14 voor π.':'Vul de ontbrekende maten in. Schrijf de berekening en de oppervlakte met de juiste eenheid. Gebruik 3,14 voor π.',
  (a,m,h,sol)=>{
   if(m){
    const r=a[0]+a[1]/2,d=2*r,o=fmt(d*3.14),area=fmt(3.14*r*r);
    return svg(304,meetPrent('passer',622,28,54)+tx(340,25,'De omtrek van het grasveld is '+o+' m.',19)+
     ['Diameter','Straal','Oppervlakte'].map((name,i)=>tx(83,86+i*74,name)+field(406,94+i*74,490,sol?[o+' : 3,14 = '+d+' m',d+' : 2 = '+fmt(r)+' m','3,14 × '+fmt(r)+' × '+fmt(r)+' = '+area+' m²'][i]:'')).join('')+
     (h?tx(340,287,'omtrek = π × diameter      ·      oppervlakte = π × straal × straal',16,green):''))
   }
   return svg(324,rect(5,6,670,269,0,gray)+line(131,6,131,275,gray)+line(269,6,269,275,gray)+
    tx(68,34,'Straal')+tx(200,34,'Diameter')+tx(471,34,'Oppervlakte')+
    a.map((r,i)=>{
     const u=['cm','mm','dm'][i],y=90+i*76;
     return line(5,y-43,675,y-43,gray)+
      (i!==1||sol?tx(68,y,r+' '+u,17,i===1?blue:ink):'')+
      (i===1||sol?tx(200,y,2*r+' '+u,17,i===1?ink:blue):'')+
      (sol?tx(471,y,'3,14 × '+r+' × '+r+' = '+fmt(3.14*r*r)+' '+u+'²',17,blue):'')
    }).join('')+(h?tx(340,306,'diameter = 2 × straal      ·      oppervlakte = π × straal × straal',16,green):''))
  });
 add('formCircle','3','circles','Meten en rekenen met cirkels',['Omtrek','Oppervlakte','Omtrek en oppervlakte','Halve cirkel'],'Formules tonen',
 ()=>[n(2,7)/2,n(0,1),n(0,3)],
 m=>m===3?'Meet de diameter. Bereken de straal, de lengte van de halve cirkelboog en de volledige omtrek. Gebruik 3,14 voor π. Duid het rechte deel van de omtrek aan.':'Meet het getekende lijnstuk. Noteer de straal en de diameter. Schrijf de formule bij elke berekening. Bereken '+['de omtrek','de oppervlakte','de omtrek en de oppervlakte'][m]+'. Gebruik 3,14 voor π.'+(m?' Rond de oppervlakte zo nodig af op een honderdste.':''),
 ([r,d,k],m,h,sol)=>{
  const l=r*unit,u=Math.PI*k/4,x=l*Math.cos(u),y=l*Math.sin(u);
  if(m===3)return svg(329,group(158,161,'<path d="M-'+l+' 0 A'+l+' '+l+' 0 0 1 '+l+' 0Z" fill="none" stroke="'+ink+'" stroke-width="2"/>'+dot(0,0,3,ink)+(sol?line(-l,0,l,0,blue,4):''))+
   tx(397,68,'Diameter')+box(532,62,106,sol?fmt(2*r):'')+tx(616,68,'cm')+tx(397,135,'Straal')+box(532,129,106,sol?fmt(r):'')+tx(616,135,'cm')+
   (h?tx(340,195,'Halve boog = π × r     ·     Omtrek = halve boog + diameter',16,green):'')+
   tx(91,241,'Halve boog')+field(408,247,480,sol?'3,14 × '+fmt(r)+' = '+fmt(3.14*r)+' cm':'')+tx(91,303,'Omtrek')+field(408,309,480,sol?fmt(3.14*r)+' + '+fmt(2*r)+' = '+fmt(5.14*r)+' cm':''));
  return svg(394,group(153,154,`<circle r="${l}" stroke="${ink}" stroke-width="2" fill="none"/>`+dot(0,0,3,ink)+line(d?-x:0,d?-y:0,x,y))+
   tx(397,75,'Straal')+box(532,69,106,sol?fmt(r):'')+tx(616,75,'cm')+tx(397,142,'Diameter')+box(532,136,106,sol?fmt(2*r):'')+tx(616,142,'cm')+
   (h?tx(480,224,['O = 2 × π × r','A = π × r × r','O = 2 × π × r     A = π × r × r'][m],16,green):'')+
   (m===2?[0,1]:[m]).map((v,i)=>tx(85,322+i*55,v?'Oppervlakte':'Omtrek')+field(408,328+i*55,486,sol?(!h?(v?'π × r × r = ':'2 × π × r = '):'')+(v?'3,14 × '+fmt(r)+' × '+fmt(r)+' = '+fmt(3.14*r*r)+(r%1?' ≈ '+fmt(Math.round(314*r*r)/100):'')+' cm²':'2 × 3,14 × '+fmt(r)+' = '+fmt(6.28*r)+' cm'):'')).join(''))
 });
 add('formMeasure','23','area','Meten, aanduiden en berekenen',['Rechthoek','Vierkant','Driehoek','Parallellogram','Trapezium','Ruit','Driehoek met hoogte buiten de figuur'],'Hulplijn tekenen',
 m=>m===1?[0,n(4,8)/2,0]:[n(5,9),n(2,4),m===6?-n(1,3):[2,4].includes(m)?n(2,4):0],
 m=>m===5?'Teken de grote diagonaal (D) in het groen en de kleine (d) in het rood. Meet beide diagonalen. Noteer de lengtes en de formule en bereken de oppervlakte.':m===1?'Meet de zijde. Schrijf de formules en berekeningen voor de omtrek en de oppervlakte.':
 (m===4?'Duid de grote basis (B) in het rood aan, de kleine basis (b) in het blauw en de hoogte (h) in het groen. Meet ze.':'Duid de horizontale basis en de hoogte aan. Meet ze.')+([2,6].includes(m)?' Zet b bij de basis en h bij de hoogte. Zet een winkelhaakje aan de voet van de hoogte en benoem de driehoek volgens de hoeken.':'')+' Schrijf de formule en bereken de oppervlakte.'+(!m?' Bereken ook de omtrek.':''),
 ([a,b,c],m,h,sol)=>{
  if(m===6)m=2;
  const l=m===1?b:a,w=b,short=a-c;
  const pts=[[[0,0],[l,0],[l,-w],[0,-w]],[[0,0],[l,0],[l,-w],[0,-w]],[[0,0],[l,0],[c,-w]],[[0,0],[l,0],[l+2,-w],[2,-w]],[[0,0],[l,0],[short+1,-w],[1,-w]],[[0,-w/2],[l/2,0],[l,-w/2],[l/2,-w]]][m];
  const pt=([x,y])=>[340+(x-(l+(m===3?2:0))/2)*unit,195+y*unit];
  const u=[0,0,c,2,1,l/2][m];
  const red='#bf3535';
  const base=(m===5?line(...pt([0,-w/2]),...pt([l,-w/2]),green,3):line(...pt([0,0]),...pt([l,0]),m===4?red:blue,3))+(m===4?line(...pt([1,-w]),...pt([short+1,-w]),blue,3):'');
  const labels=[['Basis','Hoogte'],['Zijde'],['Basis','Hoogte'],['Basis','Hoogte'],['Grote basis','Kleine basis','Hoogte'],['Grote diagonaal','Kleine diagonaal']][m];
  const vals=m===4?[l,short,w]:[l,w],expr=m===1?fmt(l)+' × '+fmt(l):m===4?'('+l+' + '+short+') × '+w+' : 2':l+' × '+w+([2,5].includes(m)?' : 2':'');
  const area=[l*w,l*w,l*w/2,l*w,(l+short)*w/2,l*w/2][m];
  const formula=['b × h','z × z','(b × h) : 2','b × h','(B + b) × h : 2','(D × d) : 2'][m];
  const guide=sol&&m===5?red:h||m===4?green:blue;
  return svg(461,poly(pts.map(pt))+(h&&m===1?line(...pt([0,0]),...pt([l,0]),green,3):'')+(sol&&m!==1?base:'')+((h||sol)&&m!==1?line(...pt([u,0]),...pt([u,-w]),guide,2.5,sol&&m>=4?'':'5 3'):'')+
   (sol&&m===4?tx(...pt([l/2,.55]),'B',16,red)+tx(...pt([1+short/2,-w-.24]),'b',16,blue)+tx(...pt([1.35,-w/2]),'h',16,green):'')+
   (sol&&m===5?tx(...pt([l*.32,-w/2-.16]),'D',16,green)+tx(...pt([l/2+.34,-w*.22]),'d',16,red):'')+
   (m===2&&(sol||h)&&c<0?line(...pt([c,0]),...pt([0,0]),h?green:blue,1.8,'4 3'):'')+
   (m===2&&sol?group(...pt([c,0]),winkelhaak(0,0,10,0,0,-10,blue)+tx(-13,5-w*unit/2,'h',15,blue)+tx(l*unit/2-c*unit,21,'b',15,blue)):'')+
   labels.map((s,i)=>group(680*(i+.5)/labels.length,257,tx(-43,6,s,16)+box(50,0,59,sol?fmt(vals[i]):'')+tx(98,6,'cm',15))).join('')+
   (m===2?tx(92,319,'Soort driehoek')+field(414,325,461,sol?(c<0?'stomphoekig':w*w===c*(l-c)?'rechthoekig':w*w>c*(l-c)?'scherphoekig':'stomphoekig'):''):'')+
   (m<=1?tx(92,319,'Omtrek')+field(414,325,461,sol?(m?'4 × z = 4 × '+fmt(l):'2 × (b + h) = 2 × ('+l+' + '+w+')')+' = '+(2*l+2*w)+' cm':''):'')+
   tx(92,376,'Formule')+field(414,382,461,sol?formula:'')+tx(92,433,'Oppervlakte')+field(414,439,461,sol?expr+' = '+fmt(area)+' cm²':''))
 });
 add('formConnect','12','flat','Vorm en naam verbinden',['Verbind','Schrijf zelf de namen'],'Eén voorbeeld voordoen',
 ()=>[pick([0,1,2,3],4),pick([0,1,2,3],4)],
 m=>m?'Schrijf onder elke figuur de juiste naam.':'Verbind elke figuur met de juiste naam.',
 ([seq,order],m,h,sol)=>{
  const names=['cirkel','vierkant','driehoek','rechthoek'];
  return svg(m?158:224,seq.map((k,i)=>{
   const x=85+170*i,show=sol||h&&!i;
   return shape(k,x,48,69)+(m?field(x,137,156,show?names[k]:''):
    dot(x,99,3,ink)+dot(x,178,3,ink)+tx(x,209,names[order[i]])+
    (show?line(x,99,85+170*order.indexOf(k),178,h&&!i?green:blue):''))
  }).join(''))
 });
 const letterShapes={
  A:['M-37 52L0 -52L37 52M-21 7H21','v'],M:['M-40 52V-52L0 8L40 -52V52','v'],
  T:['M-40 -52H40M0 -52V52','v'],U:['M-36 -52V20Q-36 52 0 52Q36 52 36 20V-52','v'],
  C:['M34 -36C-48 -108 -48 108 34 36','h'],D:['M-34 -52V52C62 52 62 -52 -34 -52Z','h'],
  E:['M34 -52H-34V52H34M-34 0H19','h'],H:['M-36 -52V52M36 -52V52M-36 0H36','vh'],
  F:['M34 -52H-34V52M-34 0H19',''],L:['M-34 -52V52H34','']
 };
 add('formLetterAxes','23','mirror','Spiegelassen in blokletters',['Eén spiegelas','Ook twee of geen spiegelassen'],'Eerste letter voordoen',
 m=>{const basic=Object.keys(letterShapes).filter(k=>letterShapes[k][1].length===1);
  return m?[...pick(basic,2),...pick(['H',...pick(['F','L'],1)],2)]:pick(basic,4)},
 m=>'Teken alle spiegelassen van de letters op het rooster.'+(m?' Heeft een letter geen spiegelas? Laat die dan zo.':''),
 (a,m,h,sol)=>svg(198,a.map((k,i)=>{
  const [path,axes]=letterShapes[k],color=h&&!i?green:blue;
  return group(85+i*170,99,grid(-75,-90,10,12,15)+
    `<path d="${path}" stroke="${ink}" stroke-width="3" fill="none" stroke-linejoin="round"/>`+
    (sol||h&&!i?[...axes].map(dir=>dir==='v'?line(0,-84,0,84,color,3,'7 3'):line(-70,0,70,0,color,3,'7 3')).join(''):''))
 }).join('')));
 add('formLetters','12','lines','Punten en lijnstukken noteren',['Verbind en benoem','Schrijf alle lijnstukken'],'Eerste lijnstuk voordoen',
 ()=>pick([...'ABCDEFGHKLMNPRST'],4),
 m=>m?'Noteer de vier getekende lijnstukken met de juiste tekens.':'Verbind de punten in de aangegeven volgorde. Schrijf daarna de vier lijnstukken met de juiste tekens.',
 (a,m,h,sol)=>{
  const p=[[60,69],[252,43],[300,182],[108,211]];
  return svg(256,repeat(4,i=>{
   const j=(i+1)%4,show=sol||h&&!i;
   return (show||m?line(...p[i],...p[j],m?ink:h&&!i?green:blue):'')+
     dot(...p[i],4,ink)+tx(p[i][0]+(i===0||i===3?-16:16),p[i][1]+6,a[i])+
     field(505,74+54*i,196,show?'['+a[i]+a[j]+']':'')
  })+tx(505,27,m?'Lijnstukken':[...a,a[0]].join(' → '),18))
 });
 add('formNameTurn','23','motion','De draaiing beschrijven',['Kwartslag of halve slag','Ook de draairichting noteren'],'Keuzewoorden tonen',
 ()=>[n(0,3),n(1,3)],
 m=>m?'Beschrijf de kortste draai van A naar B. Noteer bij een kwartslag ook de richting.':'Schrijf of de pijl een kwartslag of een halve slag draait. Kies de kortste draai.',
 ([a,d],m,h,sol)=>svg(282,repeat(2,i=>group(183+i*314,105,tx(0,-82,i?'B':'A')+grid(-66,-66,6,6,22)+
  '<path d="M-11 0 V-30 H-25 L0 -57 L25 -30 H11 V0Z" fill="#d2eeea" stroke="'+ink+'" stroke-width="2" transform="rotate('+90*(a+i*d)+')"/>'+dot(0,0,4,ink)))+
  (h?tx(340,212,'kwartslag   ·   halve slag'+(m?'   ·   links   ·   rechts':''),16,green):'')+
  field(340,261,570,sol?d===2?'halve slag':'kwartslag'+(m?d===1?' naar rechts':' naar links':''):''))
 );
 add('formParts','23','angles','Hoekpunt en benen noteren',['Met letters','Met letters en soort hoek'],'Eén notatie geven',
 ()=>pick([...'ABCDEFGHKLMNPRST'],6),
 m=>'Noteer het hoekpunt en de twee benen als halfrechten.'+(m?' Benoem ook de soort hoek.':''),
 (a,m,h,sol)=>pair(m?376:315,i=>{
  const [A,B,C]=a.slice(i*3,i*3+3),d=a[i*3].charCodeAt(0)%3,x=[44,-50,-118][d];
  return line(-50,137,128,137)+line(-50,137,x,28)+
   [[-50,137,B],[89,137,C],[-50+.8*(x+50),50,A]].map(([u,v,label],j)=>dot(u,v,4,ink)+tx(u+(j===2?21:0),v+(j===2?4:24),label)).join('')+
   tx(-81,211,'Hoekpunt')+field(58,217,135,sol||h?B:'')+
   tx(-81,276,'Benen')+field(58,282,135,sol?'['+B+A+' en ['+B+C:'')+
   (m?tx(-98,341,'Soort')+field(36,347,199,sol?['scherpe hoek','rechte hoek','stompe hoek'][d]:''):'')
 }));
 add('formFace','23','solids','Onderdelen van een balk',['Benoem de aangeduide delen','Duid de delen zelf aan'],'Keuzewoorden tonen',
 ()=>pick([0,1,2],3),
 m=>m?'Schrijf elk nummer bij het juiste deel van de balk. Kies zelf een passend voorbeeld.':'Hoe heet elk aangeduid deel van de balk? Schrijf de namen bij de nummers.',
 (a,m,h,sol)=>{
  const labels=['hoekpunt','ribbe','zijvlak'];
  const num=(x,y,j,c)=>dot(x,y,15,'#e1f3ee')+tx(x,y+6,j+1,17,c);
  return svg(292,(h?tx(340,24,m?'Kijk naar een punt, een lijnstuk en een vlak.':labels.join('   ·   '),16,green):'')+
   poly([[56,104],[232,104],[232,232],[56,232]])+poly([[56,104],[119,53],[295,53],[232,104]])+
   poly([[232,104],[295,53],[295,181],[232,232]])+line(119,53,119,181,gray,1.4,'4 4')+line(119,181,56,232,gray,1.4,'4 4')+line(119,181,295,181,gray,1.4,'4 4')+
   a.map((k,i)=>{
    const [x,y,u,v]=[[28,69,56,104],[149,266,149,232],[350,136,265,136]][k];
    return (sol||!m?num(x,y,i,m?blue:ink)+line(x,y+Math.sign(v-y)*15,u,v,m?blue:ink)+dot(u,v,4,m?blue:ink):'')+
     num(405,75+76*i,i,ink)+(m?tx(537,81+76*i,labels[k]):field(536,89+76*i,193,sol?labels[k]:''))
   }).join(''))
 });
 add('formOnce','12','patterns','Patroon één keer verder tekenen',['Met vormen','Met kleuren','Groeiend patroon'],'Eerste eenheid afbakenen',
 m=>pick([0,1,2,3],3),
 m=>'Zet een streep na de eerste patrooneenheid. '+(m===2?'Teken de volgende groep. Er komt telkens één figuur bij van de tweede soort.':'Teken de eenheid nog één keer.'),
 (a,m,h,sol)=>{
  const colors=['#dd6f55','#1f85b1','#308658','#e8ac36'];
  const seq=m===2?[0,1,0,1,1,0,1,1,1]:[0,1,2,0,1,2];
  const next=m===2?[0,1,1,1,1]:[0,1,2],step=m===2?46:68;
  return svg(116,group(340-step*(seq.length+next.length-1)/2,56,
   seq.concat(next).map((v,i)=>(i>=seq.length?rect(i*step-step/2, -27,step,54,0,gray):'')+
     (i<seq.length||sol?shape(m===1?0:a[v],step*i,0,m===2?30:41,m===1?colors[a[v]]:'white',i<seq.length?ink:blue):'')).join('')+
   (sol||h?line(step*(m===2?1.5:2.5),-45,step*(m===2?1.5:2.5),45,h?green:blue,3):'')))
 });
 add('formPoints','1','lines','Punten bij een cirkel',['Binnen en buiten','Ook op de cirkel','Drie kleuren'],'',()=>pick([2,3,4,5,6],3),
 (m,a)=>m===2?`Teken ${a[0]} blauwe stippen binnen de cirkel, ${a[1]} groene stippen erbuiten en ${a[2]} rode stippen op de cirkel.`:'Teken '+a[0]+' stippen in de cirkel en '+a[1]+' erbuiten.'+(m?' Zet ook '+a[2]+' stippen op de cirkel.':''),
 (a,m,h,sol)=>svg(282,panel(6,4,668,272)+dot(340,140,109,'white').replace('/>',' stroke="'+ink+'" stroke-width="2"/>')+
 (sol?a.slice(0,m?3:2).map((k,j)=>repeat(k,i=>{const t=i*2*Math.PI/k,r=[59,185,109][j];return dot(j===1?(i%2?108:572):340+r*Math.cos(t),j===1?57+72*Math.floor(i/2):140+r*Math.sin(t),5,m===2?[blue,green,'#cb3030'][j]:blue)})).join(''):''))
 );
 add('formLengths','23','lines','Lijnstukken tot op de millimeter',['Zelf meten','Zelf tekenen'],'Eerste maat voordoen',
 ()=>[pick([23,34,41,46,52,58,62,69,71,77,83],3),pick([...'ABCDEFGHKLMNPRST'],6)],
 m=>m?'Teken vanaf elke stip het lijnstuk naar rechts. Schrijf de letters erbij en vul de maat aan.':'Meet de lijnstukken. Schrijf elke lengte in centimeter en millimeter en daarna in millimeter.',
 ([ns,ls],m,h,sol)=>svg(366,ns.map((mm,i)=>{
   const l=ls[2*i],r=ls[2*i+1],show=sol||h&&!i,c=!m?ink:h&&!i?green:blue,end=27+unit*mm/10;
   return group(0,120*i,panel(5,3,670,108)+
    (m?tx(166,29,'['+l+r+'] van '+mm+' mm',16):'')+dot(27,65,3,ink)+
    (!m||show?line(27,65,end,65,c)+dot(end,65,3,c)+tx(27,92,l,16,c)+tx(end,92,r,16,c):'')+
    box(394,60,55,show?Math.floor(mm/10):'')+tx(442,66,'cm')+box(491,60,53,show?mm%10:'')+tx(546,66,'mm')+
    (m?'':tx(576,66,'=')+box(612,60,52,show?mm:'')+tx(655,66,'mm')))
  }).join(''))
 );
 add('formSides','23','perimeter','Zijden meten en de omtrek berekenen',['In centimeter','In millimeter'],'Eerste zijde voordoen',
 m=>[n(4,7)*10+(m?n(1,9):0),n(2,3)*10+(m?n(1,9):0),pick([...'ABCDEFHKLMNP'],4)],
 ()=>'Benoem de figuur. Meet elk van de vier zijden en schrijf de lengtes op. Noteer de formule en bereken de omtrek.',
 ([l,w,names],m,h,sol)=>{
   const u=m?'mm':'cm',a=m?l:l/10,b=m?w:w/10,L=unit*l/10,H=unit*w/10,x=180-L/2,y=135-H/2;
   const pts=[[x,y],[x+L,y],[x+L,y+H],[x,y+H]];
   return svg(421,poly(pts)+pts.map(([xx,yy],i)=>tx(xx,yy+(i<2?-10:24),names[i])+tx(430,54+i*57,'|'+names[i]+names[(i+1)%4]+'| =')+
     box(548,48+i*57,103,sol||h&&!i?i%2?b:a:'')+tx(627,54+i*57,u)).join('')+
    tx(74,288,'Figuur')+field(355,294,402,sol?'rechthoek':'')+
    tx(74,344,'Formule')+field(407,350,506,sol?'2 × (basis + hoogte)':'')+
    tx(74,400,'Omtrek')+field(407,406,506,sol?'2 × ('+a+' '+u+' + '+b+' '+u+') = '+2*(a+b)+' '+u:''))
 });
 add('formComplete','23','flat','Vierhoeken afwerken',['Vanuit twee zijden','Vanuit de diagonalen','Vanuit de diagonalen met eigenschappen'],'Eén hoekpunt aanduiden',
 ()=>pick(pick([2,3,4],2).map((w,i)=>[w,i?w:w+1,n(0,1)]),2),
 m=>m?'Verbind de uiteinden van de diagonalen tot een vierhoek. Schrijf de meest passende naam onder de figuur.'+(m===2?' Beschrijf de lengte, de verdeling en de onderlinge stand van de diagonalen.':''):
 'Vul de figuren aan. Teken beide diagonalen. Trek de onderste zijde rood over en de rechterzijde groen.',
 (a,m,h,sol)=>pair(m===2?476:334,i=>{
   const [w,l,flip]=a[i],s=unit,x=Math.floor((7-l)/2)*s,y=Math.floor((6-w)/2)*s;
   const p=[[x,y],[x+l*s,y],[x+l*s,y+w*s],[x,y+w*s]];
   const edge=(i,j,c,width=2.3)=>line(...p[i],...p[j],c,width);
   const name=w===l?'vierkant':'rechthoek',given=flip?[0,3]:[1,2];
   return (m?field(0,314,255,sol?name:''):tx(0,30,name))+
    (m===2?tx(0,345,'De diagonalen …',17)+
      ['zijn even lang.','halveren elkaar.',w===l?'staan loodrecht op elkaar.':'staan niet loodrecht op elkaar.'].map((v,k)=>field(0,381+38*k,282,sol?v:'')).join(''):'')+
    group(-3.5*s,49,grid(0,0,7,6,s)+
    (m||sol?edge(0,2,m?ink:blue)+edge(1,3,m?ink:blue):'')+
    (m?'':given.map(k=>edge(k,(k+1)%4,ink)).join(''))+
    (sol?repeat(4,k=>edge(k,(k+1)%4,m?blue:k===2?'#c83232':k===1?green:given.includes(k)?ink:blue,3)):'')+
    (h?dot(...p[flip?2:0],4,green):''))
 }));
 add('formQuad','23','flat','Een vierhoek onderzoeken',['Markeren en benoemen','Eigenschappen met ja of nee','Zelf eigenschappen opschrijven','Alleen tekenen en benoemen'],'Eerste diagonaal tonen',
 ()=>[n(0,3),n(78,100),n(51,67)],
 m=>'Teken de diagonalen. Benoem de vierhoek zo precies mogelijk.'+(m===3?'':m===1?' Onderzoek de diagonalen. Schrijf telkens ja of nee.':' Trek even lange diagonalen over in het oranje. Markeer even lange delen met dezelfde streepjes. Zet een winkelhaakje als de diagonalen loodrecht op elkaar staan.'+(m===2?' Schrijf drie eigenschappen van de diagonalen op.':'')),
 ([k,w,z],m,h,sol)=>{
  const v=k===0?w:z,d=k===3?39:0,p=k===2?[[0,-z],[w,0],[0,z],[-w,0]]:[[-w+d,-v],[w+d,-v],[w-d,v],[-w-d,v]];
  const equal=k<2,perp=k===0||k===2;
  const ticks=p.map(([x,y],i)=>{
    const a=Math.hypot(x,y),u=x/a,v=y/a;
    return repeat(equal||i%2===0?1:2,j=>group(x/2+4*j*u,y/2+4*j*v,line(-5*v,5*u,5*v,-5*u,blue,2)))
  }).join('');
  const marks=perp?(k===2?winkelhaak(0,0,10,0,0,-10,blue):winkelhaak(0,0,-9,-9,9,-9,blue)):'';
  const mark=sol&&(m===0||m===2),diag=mark&&equal?'#d56812':blue;
  return svg(277,group(158,133,poly(p)+((h||sol)?line(...p[0],...p[2],h&&!sol?green:diag):'')+(sol?line(...p[1],...p[3],diag):'')+(mark?ticks+marks:''))+
    tx(484,39,'Naam van de vierhoek')+field(489,87,321,sol?['vierkant','rechthoek','ruit','parallellogram'][k]:'')+
    (m===2?['Ze zijn '+(equal?'':'niet ')+'even lang.','Ze staan '+(perp?'':'niet ')+'loodrecht op elkaar.','Ze delen elkaar middendoor.'].map((l,i)=>field(489,143+i*54,339,sol?l:'')).join(''):m===1?['Even lang?','Loodrecht?','Halveren ze elkaar?'].map((l,i)=>tx(432,137+54*i,l)+box(602,131+54*i,92,sol?([k<2,k===0||k===2,true][i]?'ja':'nee'):'')).join(''):''))
 });
 add('formTrace','1','lines','Punten, lijnen en vlakken',['Vakjes kleuren','Lijnen overtrekken'],'Eén voorbeeld tonen',
 m=>m?pick([0,1,2,3,4,5],6):pick([0,1,2,3,4,5,6,7,8,9],10),
 m=>m?'Trek over. Gebruik blauw voor rechte lijnen, rood voor gebogen lijnen en groen voor gebroken lijnen.':'Kleur de vakjes volgens de kleurcode.',
 (a,m,h,sol)=>{
  const paths=['M-42 24L42 -24','M-44 0Q-25 -45 0 0T44 0','M-46 20L-22 -19 6 22 42 -26','M0 -32V32','M-37 18Q0 -62 37 18','M-42 18H0V-18H42'];
  const colors=['#92d8a5','#9edff7','#ffd37b'];
  return svg(m?213:259,(m?'':repeat(3,j=>group(144+j*196,25,'<rect x="-85" y="-19" width="170" height="38" rx="6" fill="'+colors[j]+'"/>'+tx(0,6,['punten','lijnen','vlakken'][j]))))+
   a.map((k,i)=>{
    const done=sol||h&&!i;
    const path=(c,w)=>'<path d="'+paths[k]+'" fill="none" stroke="'+c+'" stroke-width="'+w+'" stroke-linejoin="round"/>';
    if(m)return group(115+225*(i%3),54+104*Math.floor(i/3),path(ink,1.8)+(done?path([blue,'#c13437',green][k%3],4):''));
    return group(76+132*(i%5),105+96*Math.floor(i/5),'<rect x="-66" y="-48" width="132" height="96" stroke="'+ink+'" fill="'+(done?colors[k<4?1:k<6?0:2]:'white')+'"/>'+(k<4?path(ink,2):k<6?dot(0,0,5,ink):shape(k-6,0,0,60)));
   }).join(''))
 });
 add('formTriMarks','2','angles','Driehoeken volgens hun hoeken',['Hoeken aanduiden en nummeren','Zelf tekenen op een rooster'],'Eén driehoek voordoen',
 m=>m?pick([0,1,2],3):pick([0,1,2,3,4,5,6],7),
 m=>(m?'Teken telkens de gevraagde driehoek. Geef de hoekpunten de juiste letters. ':'Schrijf in elke driehoek 1 voor scherphoekig, 2 voor rechthoekig of 3 voor stomphoekig. ')+'Duid elke scherpe hoek aan met een groen boogje, elke rechte hoek met een rode winkelhaak en elke stompe hoek met een blauw boogje.',
 (a,m,h,sol)=>{
  function marks(ps){
   return ps.map(([x,y],j)=>{
    const vec=d=>{const [u,v]=ps[(j+d)%3],l=Math.hypot(u-x,v-y);return [(u-x)/l,(v-y)/l]};
    const [u,v]=vec(1),[p,q]=vec(2),cos=u*p+v*q;
    return group(x,y,Math.abs(cos)<1e-6?winkelhaak(0,0,16*u,16*v,16*p,16*q,'#c13437',2.6):
     '<path d="M'+[19*u,19*v]+' A19 19 0 0 '+(u*q-v*p>0?1:0)+' '+[19*p,19*q]+'" stroke="'+(cos>0?green:blue)+'" stroke-width="2.5" fill="none"/>')
   }).join('')
  }
  return svg(m?308:350,a.map((k,i)=>{
   const done=sol||h&&!i;
   if(m){
    const ps=[[36,144],[[90,36],[90,90],[90,108]][k],[144,144]];
    const abc=['ABC','DEF','KLM'][i];
    return group(24+226*i,0,tx(90,22,abc+' · '+['scherphoekig','rechthoekig','stomphoekig'][k],16)+
     (k?tx(90,49,(k===1?'Rechte':'Stompe')+' hoek bij '+abc[1],15):'')+
     group(0,82,grid(0,0,10,10,18)+(done?poly(ps,blue)+marks(ps)+ps.map(([x,y],j)=>tx(x,y+(j===1?-8:19),abc[j],15,blue)).join(''):'')))
   }
   const ps=[[-68,56],[[0,-63],[-68,-57],[0,9],[22,-59],[68,-54],[-34,10],[28,14]][k],[68,56]];
   return group(i<4?86+i*169:170+(i-4)*170,i<4?84:253,poly(ps)+(done?marks(ps)+tx(ps[1][0]/3,(112+ps[1][1])/3+5,[1,2,3,1,2,3,3][k],16,blue):''))
  }).join(''))
 });
 add('formClockTurn','1','motion','Draaien op een wijzerplaat',['Cijfers aanvullen','Draaien vanaf een getal'],'De 12 of de eerste uitkomst tonen',
 ()=>[n(1,11),...pick([1,2,3,4,5,6,7,8,9,10,11,12],3)],
 m=>m?'Start bij het gegeven getal. Draai in wijzerzin. Schrijf waar je komt.':'Vul alle ontbrekende getallen in. Teken een pijl die de wijzerzin aangeeft.',
 ([start,...a],m,h,sol)=>{
  const dial='<circle r="116" stroke="'+ink+'" fill="none" stroke-width="2"/>'+repeat(12,i=>{
   const t=i*Math.PI/6,x=Math.sin(t),y=-Math.cos(t),v=i||12,given=m||v===start||h&&!i;
   return line(109*x,109*y,116*x,116*y)+(given||sol?tx(90*x,90*y+6,v,18,given?ink:blue):'')
  });
  const arrow='<path d="M-84 -101A131 131 0 0 1 84 -101l-16 -2M84 -101l-4 -15" fill="none" stroke="'+(m?ink:blue)+'" stroke-width="3"/>';
  return svg(275,group(m?151:340,146,dial+(m||sol?arrow:''))+(m?a.map((v,i)=>tx(428,70+i*73,'Van '+v+' · '+['een kwartslag','een halve slag','drie kwartslagen'][i])+box(609,64+i*73,68,sol||h&&!i?(v+3*(i+1)-1)%12+1:'')).join(''):''))
 });
 add('formUnitTable','2','area','Vierkante maten',['Namen en symbolen','Omzetten met pijlen'],'Eerste antwoord tonen',
 ()=>[n(1,8),n(1,8),n(1,8)],
 m=>m?'Vul de ontbrekende maten in. Teken bij elke stap een pijl heen en terug. Noteer telkens de bewerking.':'Schrijf de ontbrekende naam of het symbool op.',
 (a,m,h,sol)=>{
  const units=['m²','dm²','cm²'];
  if(!m)return svg(206,repeat(3,i=>group(0,39+63*i,tx(111,6,a[i]+' '+(i===1?'vierkante decimeter':units[i]),16)+tx(238,6,'=')+field(453,12,350,sol||h&&!i?a[i]+' '+['vierkante meter','dm²','vierkante centimeter'][i]:''))));
  return svg(326,repeat(2,i=>group(0,84+i*155,box(105,0,124,i?sol?a[i]+' dm²':'':a[i]+' m²',i?blue:ink)+box(566,0,124,i?a[i]*100+' cm²':sol||h?a[i]*100+' dm²':'',i?ink:blue)+(sol?conversionArrows(200,475,0,'× 100',': 100'):''))))
 });
 function conversionArrows(x,y,mid,top,bottom){
  return [top,bottom].map((s,i)=>{
   const reverse=i&&top!==bottom,u=reverse?y:x,v=reverse?x:y,w=reverse?10:-10,l=mid+(i?1:-1)*(top===bottom?45:27);
   return line(u,l,v,l,blue)+line(v,l,v+w,l-6,blue)+line(v,l,v+w,l+6,blue)+tx((x+y)/2,l+(i?24:-10),s,17,blue)
  }).join('')
 }
 add('formCapacity','3','measure3','Volume en inhoud in een verhaal',['Tank aanvullen','Waterverplaatsing','Massa vergelijken','Van dm³ naar liter'],'Verband tussen eenheden tonen',
 m=>m===3?[n(3,8),n(10,25)*100]:m===0?[n(3,9),n(4,16)]:m===1?[n(3,4)*50,n(2,5)*50]:pick([780,900,1000,1030,1100,1250,1600],2),
 m=>['Onderstreep de gegevens en markeer de vraag. Bereken het verschil. Maak een verhoudingstabel met twee pijlen en factoren. Schrijf een antwoordzin.','Lees beide waterstanden af. Schrijf je berekening en antwoord in cm³.','Vul de massa’s aan. Vergelijk bij hetzelfde volume met lichter dan of zwaarder dan.','Onderstreep de gegevens en markeer de vraag. Bereken het verschil. Teken een verhoudingstabel met twee pijlen en factoren. Schrijf een antwoordzin.'][m],
 ([a,b],m,h,sol)=>{
  if(m===2)return svg(290,meetPrent('weegschaal',37,34,63)+tx(340,29,'Een liter van stof A weegt '+a+' g. Een liter van stof B weegt '+b+' g.')+
    (h?tx(340,57,'1 dm³ = 1 l     ·     1 kg = 1 000 g',16,green):'')+[a,b].map((v,i)=>group(0,98+64*i,tx(120,5,'1 dm³ van stof '+(i?'B':'A'))+box(302,0,122,sol?fmt(v/1000):'')+tx(409,5,'kg =')+box(526,0,116,sol?v:'')+tx(610,5,'g'))).join('')+tx(132,244,'1 dm³ van stof A is')+field(340,251,197,sol?a>b?'zwaarder dan':'lichter dan':'')+tx(544,244,'1 dm³ van stof B.'));
  if(m===1)return svg(364,tx(340,24,'Een metalen blokje gaat helemaal onder water. Hoe groot is het volume?')+
   [a,a+b].map((v,i)=>group(173+334*i,228,'<rect x="-68" y="'+(-v*.33)+'" width="136" height="'+v*.33+'" fill="#bce2ef"/>'+(i?'<rect x="-63" y="-'+(b*.33*136/100)+'" width="100" height="'+(b*.33*136/100)+'" fill="#556e86"/>':'')+
    line(-68,-180,-68,0)+line(-68,0,68,0)+line(68,0,68,-180)+repeat(11,j=>line(68,-16.5*j,j%2?54:42,-16.5*j)+ (j%2?'':tx(101,5-16.5*j,50*j+' ml',14))))).join('')+
   (h?tx(340,255,'1 ml = 1 cm³',16,green):'')+field(340,298,601,sol?(a+b)+' ml − '+a+' ml = '+b+' ml = '+b+' cm³':'')+field(340,347,601,sol?'Het volume van het blokje is '+b+' cm³.':''));
  if(m===3)a*=100;
  const volumeUnit=m===3?' dm³':' m³',factor=m===3?1:1000;
  return svg(437,meetPrent('tank',40,45,75)+tx(211,27,'De regenput van de school bevat')+tx(400,27,a+volumeUnit+'.',15)+tx(477,27,'Vol is dat',14)+tx(558,27,(a+b)+volumeUnit+'.',15)+
    (sol?line(364,34,436,34,blue)+line(516,34,600,34,blue)+ '<rect x="144" y="46" width="392" height="26" fill="#fff1a7"/>':'')+
    tx(340,65,'Hoeveel liter water kan er nog bij?')+field(340,122,604,sol?(a+b)+volumeUnit+' − '+a+volumeUnit+' = '+b+volumeUnit:'')+
    (h?tx(340,157,m===3?'1 dm³ = 1 l':'1 m³ = 1 000 l',16,green):'')+rect(64,171,552,173,6,gray)+
    (sol?group(0,258,rect(102,-36,476,72,0,blue)+line(102,0,578,0,blue)+line(277,-36,277,36,blue)+line(423,-36,423,36,blue)+
     [['Volume in'+volumeUnit,1,b],['Inhoud in l',factor,b*factor]].map((row,i)=>row.map((v,j)=>tx([189,350,501][j],-12+36*i,v,16,blue)).join('')).join('')+
     conversionArrows(350,501,0,'× '+b,'× '+b)):'')+
     field(340,405,604,sol?'Er kan nog '+b*factor+' liter water bij.':''))
 });
 add('formIso','23','flat','Gelijkbenige driehoek met merktekens',['Rechte tophoek','Stompe tophoek','Gelijke basishoeken'],'Basis geven',
 m=>[n(3,5),pick(['KLM','PQR','ABC','STU','DEF'],1)[0]],
 (m,[v,abc])=>'Teken driehoek '+abc+'. '+abc[0]+abc[1]+' en '+abc[0]+abc[2]+' zijn elk '+v+' cm lang. '+['De hoek bij '+abc[0]+' is recht.','De hoek bij '+abc[0]+' is groter dan 120° en kleiner dan 180°.','De hoeken bij '+abc[1]+' en '+abc[2]+' zijn even groot.'][m]+' Benoem de hoekpunten. Markeer de gelijke zijden en hoeken. '+(m===2?'Benoem je driehoek volgens de zijden en de hoeken.':'Teken de hoogte op de basis. Zet b bij de basis en h bij de hoogte.'),
 ([v,abc],m,h,sol)=>{
  const t=[45,65,52][m]*Math.PI/180,r=v*unit,w=r*Math.sin(t),z=r*Math.cos(t),y=45+z;
  const half=(sign)=>{
   const x=sign*w,u=x/r,q=z/r;
   const a=Math.atan2(z,w)/2,dx=-sign*Math.cos(a),dy=-Math.sin(a);
   return line(0,-z,x,0,blue)+tx(x+sign*16,9,abc[sign<0?1:2],16,blue)+
    repeat(2,i=>{const b=r/2+i*6-3;return line(u*b-7*q,q*b-z+7*u,u*b+7*q,q*b-z-7*u,blue)})+
    '<path d="M'+[x-sign*28,0]+' A28 28 0 0 '+(sign>0?1:0)+' '+[x-u*28,-q*28]+'" fill="none" stroke="'+blue+'" stroke-width="2"/>'+
    line(x+22*dx,22*dy,x+34*dx,34*dy,blue)
  };
  const top=m===0?winkelhaak(0,-z,-12,12,12,12,blue):
    '<path d="M'+[-24*w/r,-z+24*z/r]+' A24 24 0 0 0 '+[24*w/r,-z+24*z/r]+'" fill="none" stroke="'+blue+'" stroke-width="2"/>';
  return svg(325,group(340,y,grid(-15*unit/2,-unit*Math.floor((y-10)*2/unit)/2,30,12,unit/2)+
   (h||sol?line(-w,0,w,0,h?ink:blue):'')+
   (sol?half(-1)+half(1)+top+tx(0,-z-9,abc[0],17,blue)+
    (m===2?'':line(0,-z,0,0,green)+tx(14,-z/2+6,'h',16,green)+tx(0,20,'b',16,blue)+winkelhaak(0,0,10,0,0,-10,green)):''))
   +(m===2?field(340,306,595,sol?'Een gelijkbenige stomphoekige driehoek.':''):''))
 });
 add('formRectDiag','2','flat','Tekenen met diagonalen',['Met maten in hokjes','Vanuit een zijde'],'Eén diagonaal voordoen',
 ()=>[n(2,4),n(4,5),n(2,5),n(4,5)],
 m=>(m?'Vervolledig elk vierkant en elke rechthoek vanaf de gegeven zijde.':'Teken de vierhoeken volgens de maten in hokjes.')+' Teken in elke figuur beide diagonalen.',
 (a,m,h,sol)=>svg(423,a.map((v,i)=>{
   const w=30*v,z=30*(i%2?6-v:v),x=-30*Math.floor(v/2),y=170-z;
   return group(171+338*(i%2),6+208*Math.floor(i/2),tx(0,16,(i%2?'Rechthoek':'Vierkant')+' · '+v+' bij '+z/30+' hokjes',16)+grid(-120,50,8,5,30)+
    (sol?rect(x,y+30,w,z,0,blue):'')+(m?line(x,200,x+w,200,ink,3):'')+(sol||h?line(x,y+30,x+w,200,h?green:blue):'')+(sol?line(x+w,y+30,x,200,blue):''))
 }).join('')));
 add('formInterior','3','angles','Binnenhoeken onderzoeken',['Hoekensom meten','Ontbrekende hoek berekenen','Zeshoek construeren'],'Eerste stap tonen',
 ()=>[n(8,12)*5,n(11,17)*5,n(5,7)/2],
 (m,[a,b,s])=>['Meet alle hoeken. Noteer bij elke letter het aantal graden. Bereken voor beide figuren de som van de hoeken.','Bereken de ontbrekende hoek zonder te meten. Schrijf je berekening op en benoem de driehoek volgens de hoeken.','Teken een regelmatige zeshoek met zijden van '+fmt(s)+' cm. Noteer de lengte bij elke zijde. Teken in elke hoek een boogje en schrijf erbij hoeveel graden de hoek meet.'][m],
 ([a,b,s],m,h,sol)=>{
  if(m===2){
   const r=s*unit,ps=Array.from({length:6},(_,i)=>[r*Math.cos(i*Math.PI/3),r*Math.sin(i*Math.PI/3)]);
   return svg(334,group(340,167,grid(-16*unit/2,-8*unit/2,32,16,unit/2)+(h?line(...ps[4],...ps[5],ink,3):'')+
     (sol?poly(ps,blue)+ps.map(([x,y],i)=>{
      const [u,v]=ps[(i+1)%6],near=j=>[x+(ps[j][0]-x)*19/r,y+(ps[j][1]-y)*19/r];
      const label=tx((x+u)*(.5+13/r),(y+v)*(.5+13/r)+5,fmt(s)+' cm',15,blue)+tx(x*(1-38/r),y*(1-38/r)+5,'120°',14,blue);
      return '<path d="M'+near((i+1)%6)+' A19 19 0 0 1 '+near((i+5)%6)+'" fill="none" stroke="'+blue+'" stroke-width="2"/>'+label.replaceAll('<text ','<text style="paint-order:stroke;stroke:white;stroke-width:3px" ')
     }).join(''):'')))
  }
  return pair(339,i=>{
   const quad=!m&&i,t=(i?b:a)*Math.PI/180,x=84*Math.cos(t),y=84*Math.sin(t);
   const ps=quad?[[-72-x/2,y/2],[72-x/2,y/2],[72+x/2,-y/2],[-72+x/2,-y/2]]:[[-76,58],[76,58],[0,58-76*Math.tan((i?b-25:a)*Math.PI/180)]];
   const alpha=i?b-25:a,values=quad?[b,180-b,b,180-b]:[alpha,alpha,180-2*alpha],letters=i?'DEFG':'ABC';
   const pts=ps.map(([u,v])=>[u,v-(ps[0][1]+ps[2][1])/2]);
   const labels=pts.map(([u,v],j)=>tx(u+(u===0?0:Math.sign(u)*15),v+(v>0?16:-7),letters[j],16)).join('');
   const heading=group(0,115,poly(pts)+labels);
   if(m)return heading+tx(0,232,letters[0]+' = '+alpha+'°      '+letters[1]+' = '+alpha+'°      '+letters[2]+' = ?')+
    field(0,278,294,sol?'180° − '+alpha+'° − '+alpha+'° = '+values[2]+'°':h?'180° − … − … = …':'')+
    field(0,324,294,sol?(values[2]===90?'Rechthoekige':values[2]>90?'Stomphoekige':'Scherphoekige')+' driehoek':'');
   return heading+repeat(values.length,j=>group((j-(values.length-1)/2)*(quad?77:98),0,tx(0,235,letters[j],15)+field(0,275,65,sol||h&&!j?values[j]+'°':'')))+
    tx(-111,318,'Som')+field(30,324,223,sol?(quad?'360°':'180°'):'')
  })
 });
 add('formRay','23','angles','Een hoek groter maken',['Aanvullen tot een rechte hoek','Aanvullen tot een stompe hoek'],'Hoekpunt markeren',
 ()=>[n(3,6)*10,n(11,15)*10,pick('ABCDEFGHKLMNPRST'.split(''),4)],
 (m,[d,k,[A,B,C,D]])=>'Teken vanuit '+B+' een extra been buiten de hoek '+A+B+C+'. Zet er een punt '+D+' op. Maak de hoek '+A+B+D+' '+(m?'stomp en duid hem aan met een boogje.':'recht en markeer hem met een winkelhaak.'),
 ([d,k,[A,B,C,D]],m,h,sol)=>{
   const at=(a,r)=>[r*Math.cos(Math.PI*a/180),-r*Math.sin(Math.PI*a/180)],target=m?k:90;
   const ray=(a,t,c)=>line(0,0,...at(a,192),c)+dot(...at(a,151),3,c)+tx(at(a,151)[0]+(a>70?-16:13),at(a,151)[1]+(a? -6:20),t,16,c);
   return svg(261,group(320,218,ray(0,A,ink)+ray(d,C,ink)+dot(0,0,4,h?green:ink)+tx(-8,24,B)+
    (sol?ray(target,D,blue)+(m?'<path d="M37 0 A37 37 0 0 0 '+at(target,37)+'" stroke="'+blue+'" stroke-width="2" fill="none"/>':winkelhaak(0,0,24,0,0,-24,blue)):'')))
 });
 add('formGridLines','12','lines','Punten en lijnen op een rooster',['Tekenen en benoemen','Evenwijdige rechten overtrekken'],'Eerste stap tonen',
 ()=>[n(5,8),n(2,4),pick('ABCDEFGHKLMNPRST'.split(''),6),n(0,1)],
 (m,[l,u,[A,B,C,D,E,H]])=>m?'Trek alle evenwijdige rechten groen over. Zoek drie paren.':
  'Teken ['+A+B+'] horizontaal, '+l+' hokjes lang. Zet '+E+' op dit lijnstuk. Teken een langer lijnstuk ['+C+D+']. Teken een verticale rechte p en een schuine rechte q die p snijdt. Zet '+H+' op q. Schrijf alle letters erbij.',
 ([l,u,[A,B,C,D,E,H],flip],m,h,sol)=>{
  const background=grid(20,15,16,9,40);
  if(m){
   const lines=[[45,45,330,45],[93,103,360,103],[445,35,445,348],[510,60,510,318],[155,167,325,313],[230,148,400,294],[43,236,139,145],[48,309,151,275],[543,42,583,343],[632,51,598,255]];
   return svg(390,background+'<g transform="'+(flip?'translate(680 0) scale(-1 1)':'translate(0 0)')+'">'+lines.map((p,i)=>line(...p,ink,2)+(sol&&i<6||h&&i<2?line(...p,green,5):'')).join('')+'</g>')
  }
  const point=(x,y,t,c=blue)=>dot(x,y,4,c)+tx(x-9,y-9,t,16,c),start=60+40*flip,end=start+40*l,c=h?ink:blue;
  return svg(390,background+((h||sol)?line(start,55,end,55,c)+point(start,55,A,c)+point(end,55,B,c):'')+
   (sol?point(start+40*u,55,E)+line(100,135,580,135,blue)+point(100,135,C)+point(580,135,D)+line(300,165,300,362,blue)+tx(285,190,'p',17,blue)+line(140,195,620,355,blue)+tx(604,333,'q',17,blue)+point(500,315,H):''))
 });
 add('formSymbols','3','solids','Tekens op een kubusnet',['Van drie aanzichten naar het net'],'Bovenste vlak voordoen',
 ()=>pick([0,1,2,3,4,5],6),
 ()=>'Je ziet dezelfde kubus drie keer. Het teken op het voorvlak van de eerste kubus staat al in het net. Teken de vijf ontbrekende tekens.',
 (a,m,h,sol)=>{
  const mark=(k,c)=>'<g fill="none" stroke="'+c+'" stroke-width="2.6" stroke-linecap="round">'+[
   '<circle r="19"/>','<path d="M-17 -17L17 17M-17 17L17 -17"/>','<path d="M-19 0H19M0 -19V19"/>',
   '<rect x="-16" y="-16" width="32" height="32"/>','<path d="M-21 0L0 -21 21 0 0 21Z"/>','<circle r="10"/><circle r="20"/>'
  ][k]+'</g>';
  const cube=(x,f,r,t)=>group(x,71,rect(-39,-39,78,78,0,ink)+poly([[-39,-39],[-5,-68],[73,-68],[39,-39]])+poly([[39,-39],[73,-68],[73,10],[39,39]])+
   mark(a[f],ink)+'<g transform="matrix(1 0 -.436 .372 17 -53.5)">'+mark(a[t],ink)+'</g><g transform="matrix(.436 -.372 0 1 56 -14.5)">'+mark(a[r],ink)+'</g>');
  return svg(406,cube(99,1,2,4)+cube(318,0,1,4)+cube(534,3,2,5)+
   group(209,264,[[0,0],[1,0],[2,0],[3,0],[1,-1],[1,1]].map(([x,y],i)=>group(x*88,y*88,rect(-44,-44,88,88,0,ink)+
    (i===1||h&&i===4||sol?mark(a[i],i===1||h&&i===4?ink:blue):''))).join('')))
 });
 add('formRecipe','3','circles','Een constructie uitleggen',['Vijfhoek','Zeshoek','Achthoek'],'Eerste stap voordoen',
 m=>[[5,6,8][m]],
 m=>'Teken een regelmatige '+['vijfhoek','zeshoek','achthoek'][m]+' in de cirkel. Begin bovenaan met A. Benoem de hoekpunten, teken de stralen en markeer de middelpuntshoeken met hun grootte. Leg uit wat een regelmatige veelhoek is en hoe je de figuur tekent.',
 ([k],m,h,sol)=>{
  const pos=(i,r)=>[r*Math.sin(i*2*Math.PI/k),-r*Math.cos(i*2*Math.PI/k)],p=Array.from({length:k},(_,i)=>pos(i,107));
  const steps=['Alle zijden zijn even lang en alle hoeken zijn even groot.','Ik gebruik een cirkel met middelpunt M.','Ik kies punt A op de cirkel en teken de straal [MA].','Ik bereken de hoek bij M. 360° : '+k+' = '+360/k+'°.','Ik pas die hoek '+k+' keer af en teken de stralen.','Ik verbind de opeenvolgende hoekpunten en sluit de figuur.'];
  return svg(601,group(340,142,grid(-300,-130,30,13,20)+'<circle r="107" fill="none" stroke="'+ink+'" stroke-width="2"/>'+dot(0,0,3,ink)+
   (sol?poly(p,blue)+p.map(([x,y],i)=>line(0,0,x,y,blue)+tx(pos(i,122)[0],pos(i,122)[1]+5,'ABCDEFGH'[i],16,blue)+
    '<path d="M'+pos(i,32)+'A32 32 0 0 1 '+pos(i+1,32)+'" fill="none" stroke="'+blue+'" stroke-width="2"/>'+tx(pos(i+.5,60)[0],pos(i+.5,60)[1]+5,360/k+'°',15,blue)).join(''):'')+tx(0,17,'M',15,ink)).replaceAll('<text ','<text style="paint-order:stroke;stroke:white;stroke-width:3px" ')+
   steps.map((v,i)=>tx(67,330+i*50,i?'Stap '+i:'Kenmerken',16)+field(389,336+i*50,541,sol||h&&i===1?v:'')).join(''))
 });
 add('formCompareSize','1','flat','Grootte en lengte vergelijken',['Grootste en kleinste','Linten kleuren','In drie figuren tegelijk','Overlappende potloden tellen'],'Een voorbeeld of tip tonen',
 m=>m===3?[n(5,9),n(0,20)]:m===2?pick([1,2,3,4,5,6,7,8,9],9):m?pick([2,3,4,4,6],5):pick([0,1,2,3],4).map(k=>[k,...pick([25,39,54,70],4)]),
 m=>['Omkring in de eerste twee rijen de grootste figuur. Omkring in de laatste twee rijen de kleinste.','Kleur het kortste lint blauw en het langste rood. Kleur de twee even lange linten groen. Laat het andere lint wit.','Welk getal ligt tegelijk in het vierkant, de cirkel en de driehoek?','Tel de potloden. Kruis het juiste aantal aan.'][m],
 (a,m,h,sol)=>{
  if(m===3)return svg(370,group(340,151,repeat(a[0],i=>'<g transform="rotate('+(a[1]+180*i/a[0]+180*(i%2))+')"><path d="M-132 -8H109L132 0L109 8H-132Z" stroke="'+ink+'" fill="'+['#ffcd72','#97d8ca','#feb190'][i%3]+'" stroke-width="2"/><path d="M109 -8L132 0L109 8Z" fill="white" stroke="'+ink+'"/><path d="M121 -4L132 0L121 4Z" fill="'+ink+'"/>'+line(-118,-8,-118,8)+'</g>'))+
   (h?tx(340,307,'Tel alleen de punten van de potloden.',16,green):'')+
   repeat(5,i=>group(157+i*90,344,rect(-15,-15,30,30,4,gray)+tx(32,6,i+5)+(sol&&a[0]===i+5?line(-11,-11,11,11,blue,3)+line(11,-11,-11,11,blue,3):''))));
  if(m===2)return svg(306,rect(145,48,203,203,0,ink)+'<circle cx="363" cy="112" r="104" fill="none" stroke="'+ink+'" stroke-width="2"/>'+poly([[255,128],[549,64],[406,258]])+
    [[315,144],[191,92],[296,89],[367,56],[410,154],[504,101],[406,229],[214,205],[501,210]].map(([x,y],i)=>tx(x,y,a[i],19)).join('')+
    (h?tx(340,22,'Zoek eerst de getallen in het vierkant.',15,green):'')+tx(285,291,'Het getal is')+box(400,285,80,sol?a[0]:''));
  if(m)return svg(292,a.map((v,i)=>{
   const w=v*87,x=(680-w)/2,y=15+i*56,fill=sol||h&&v===2?({2:'#5da7e0',4:'#65c792',6:'#f3766e'}[v]||'white'):'white';
   return poly([[x,y],[x+w,y],[x+w-11,y+16],[x+w,y+32],[x,y+32],[x+11,y+16]],ink,fill)
  }).join(''));
  return svg(457,a.map(([k,...sizes],i)=>group(0,59+113*i,tx(73,5,i<2?'Grootste':'Kleinste',16)+sizes.map((v,j)=>group(201+132*j,0,shape(k,0,0,v)+((sol||h&&!i)&&v===(i<2?70:25)?rect(-54,-48,108,96,26,h&&!i?green:blue):''))).join(''))).join(''))
 });
 add('formWalk','2','lines','Een kilometer stappen',['Schatten en meten in groep'],'Rekenhulp tonen',
 ()=>[1],
 ()=>'Werk buiten met je klas. Kies samen een vertrekpunt. Schat eerst. Meet daarna de afstand en de tijd. Noteer je eigen bevindingen.',
 (a,m,h,sol)=>{
  const items=[['Waar denk je na 1 km te zijn?','Aan de vijver'],['Hoe lang denk je dat dit duurt?','15 min'],['Waarmee meet je afstand en tijd?','Meetwiel en stopwatch']];
  return svg(535,meetPrent('stappen',32,460,60)+items.map(([q,v],i)=>tx(158,35+i*51,q,16)+field(490,42+i*51,335,sol?v:'')).join('')+
    rect(10,165,660,189,4,gray)+line(130,165,130,354,gray)+line(443,165,443,354,gray)+
    [['Afstand','Waar ben je?','Tijd vanaf de start'],['10 m','Bij de poort','8 s'],['100 m','Bij de bocht','1 min 12 s'],['1 km','Aan de brug','12 min']].map(([d,p,t],i)=>
     tx(70,194+i*47,d)+tx(286,194+i*47,!i||sol?p:'',17,i?blue:ink)+tx(551,194+i*47,!i||sol?t:'',17,i?blue:ink)+(i?line(10,165+i*47,670,165+i*47,gray):'')).join('')+
    tx(340,391,h?'Zelfde tempo · 5 keer de tijd voor 1 km · 60 min delen door de tijd voor 1 km':'Stel dat je even snel blijft stappen.',16,green)+
    tx(169,444,'Hoe lang duurt 5 km?')+field(474,451,371,sol?'5 × 12 min = 60 min':'')+tx(169,501,'Hoe ver kom je in één uur?')+field(474,508,371,sol?'60 : 12 = 5, dus 5 km':''))
 });
 add('formTwoWays','23','perimeter','De omtrek uitwerken',['Rechthoek op twee manieren','Vierkant op twee manieren','Ruit op twee manieren','Van mm naar cm en mm'],'Eerste maat tonen',
 m=>[n(3,5),n(2,3),n(2,4)],
 m=>m===3?'Meet de vier zijden in millimeter. Tel ze op. Schrijf de omtrek ook in centimeter en millimeter.':'Meet de zijden in centimeter. Tel de vier lengtes op. Gebruik daarna de verkorte formule. Schrijf beide berekeningen op.',
 ([k,b,v],m,h,sol)=>{
  const L=m===3?10*k+v:m?k:k+1,H=m===3?12*b:m?k:b,unitName=m===3?' mm':' cm',u=m===3?unit/10:unit;
  const dx=m===2?L*.5:0,dy=m===2?L*Math.sqrt(.75):H;
  const ext=m===3?5*b:0;
  const points=[[dx,0],[L+dx,0],[L+ext,dy],[0,dy]].map(([x,y])=>[340+u*(x-(L+dx+ext)/2),34+u*y]);
  const sides=m===3?[L,13*b,L+ext,H]:[L,H,L,H],total=sides.reduce((a,b)=>a+b,0),sum=sides.map(v=>v+unitName).join(' + ')+' = '+total+unitName;
  const short=m===3?Math.floor(total/10)+' cm en '+total%10+' mm':m?'4 × '+L+' cm = '+total+' cm':'('+L+' cm + '+H+' cm) × 2 = '+(L+H)+' cm × 2 = '+total+' cm';
  const bottom=34+u*dy;
  return svg(bottom+136,poly(points)+points.map(([x,y],i)=>tx(x+(i===0||i===3?-15:15),y+5,'ABCD'[i])).join('')+
    (h?tx(340+(dx-ext)*u/2,23,L+unitName,16,green):'')+
    tx(85,bottom+48,'Alle zijden')+field(409,bottom+55,490,sol?sum:'')+tx(85,bottom+108,m===3?'In cm en mm':'Korter')+field(409,bottom+115,490,sol?short:''))
 });
 add('formAnglePlan','3','angles','Werkwijze bij een hoek',['Scherpe hoek','Rechte hoek','Stompe hoek'],'Eerste stap voordoen',
 m=>[[n(6,16)*5,90,n(20,30)*5][m],pick(['D','K','R','S'],1)[0]],
 (m,[d,p])=>'Teken met de geodriehoek een hoek van '+d+'° met hoekpunt '+p+'. Beschrijf in acht stappen hoe je dat doet en hoe je de hoek controleert.',
 ([d,p],m,h,sol)=>{
  const a=d*Math.PI/180,pt=r=>[r*Math.cos(a),-r*Math.sin(a)],kind=['scherpe','rechte','stompe'][m];
  const steps=['Ik verwacht een '+kind+' hoek.','Ik teken één been met beginpunt '+p+'.','Ik zet het nulpunt van de geodriehoek precies op '+p+'.','Ik leg de lange rand langs het eerste been.','Vanaf 0° op dat been zet ik een stip bij '+d+'°.','Ik trek vanuit '+p+' door de stip het tweede been.',m===1?'Ik markeer de rechte hoek met een haakje.':'Ik geef de hoek aan met een boogje.','Ik meet opnieuw. De hoek is '+d+'° en dus '+['scherp','recht','stomp'][m]+'.'];
  return svg(665,panel(15,4,650,210)+(sol?group(333,182,line(0,0,175,0,blue)+line(0,0,...pt(155),blue)+dot(...pt(128),3,blue)+tx(0,22,p,17,blue)+
    (m===1?winkelhaak(0,0,20,0,0,-20,blue):'<path d="M37 0 A37 37 0 0 0 '+pt(37)+'" fill="none" stroke="'+blue+'" stroke-width="2"/>')):'')+
   steps.map((v,i)=>tx(46,262+i*54,'Stap '+(i+1),16)+field(374,269+i*54,581,sol||h&&!i?v:'')).join(''))
 });
 return {modes,volgendeTekening,model:(t,m)=>tasks[t].model(m),prompt:e=>tasks[e.type].prompt(e.mode,e.data),draw:(e,sol)=>tasks[e.type].draw(e.data,e.mode,e.help,sol)};
}
