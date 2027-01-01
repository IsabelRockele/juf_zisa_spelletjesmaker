// Aanvullingen uit de werkboeken en de leerlijnen. Het laatste veld bepaalt de zichtbare graden.
function meetAanvulling({ink,green,blue,gray,line,tx,dot,rect,svg,pick,repeat}){
 const modes={
  upperUnits:['measure3','Maten herleiden',['Oppervlakte','Hectare en m²','Volume en inhoud'],'','Verband tonen','3'],
  juniorPlan:['views','Plattegrond van de klas',['Lees het plan','Vul het plan aan'],'','Links en rechts aangeven','12'],
  juniorPuzzle:['flat','Tangram met zeven stukken',['Nabouwen met lijnen','Nabouwen met een silhouet'],'','Eén stuk aanduiden','12'],
  upperEye:['views','Waar staat de kijker?',['Twee kijklijnen verlengen','Van doel naar kijkplaats'],'','Eén lijn doortrekken','23'],
  juniorFamily:['sort','Verzamelingen benoemen',['Benoem beide groepen','Teken de deelverzameling','Vul beide groepen aan'],'','Keuzewoorden tonen','12'],
  midPick:['sort','Groepjes zoeken met meetkundige kenmerken',['Eén kenmerk · rechte hoek','Eén kenmerk · gelijke zijden','Twee kenmerken · zijden en hoek'],'','Tip bij het onderzoeken','23'],
  juniorMarks:['angles','Hoeken in veelhoeken',['Overstaande hoeken','Alle hoeken aanduiden','Kleur volgens de soort hoek'],'','Een voorbeeld voordoen','12'],
  juniorMotion:['motion','Wat is er veranderd?',['Schuiven of draaien','Ook spiegelen'],'','Woorden tonen','123'],
  midShift:['motion','Hoe ver en in welke richting?',['Horizontaal','Verticaal','Gemengd'],'','Richtingen tonen','23'],
  midSides:['flat','Een driehoek tekenen volgens de zijden',['Gelijkzijdig','Gelijkbenig','Ongelijkzijdig','Gemengd'],'','Basis geven','23'],
  midRule:['sort','Juist of fout over groepen',['Verbeter wat fout is','Leg elk antwoord uit'],'','Eén uitspraak voordoen','2'],
  upperRead:['lines','Notatie en betekenis',['Schrijf in woorden','Schrijf met tekens'],'','Eén voorbeeld geven','23'],
  upperDefine:['circles','Begrippen van de cirkel',['Benoem','Leg uit in eigen woorden'],'','Keuzewoorden tonen','3'],
  upperScale:['mapscale','De schaal zelf bepalen',['Met twee afstanden','Van lijnschaal naar breukschaal'],'','Tussenstap in cm','3'],
  upperCylinder:['measure3','Cilinder',['Mantel','Totale oppervlakte','Volume','Inhoud in liter'],'','Formule tonen','3'],
  upperPolyArea:['area','Oppervlakte van een regelmatige veelhoek',['Vijfhoek','Zeshoek','Zevenhoek','Achthoek','Vijfhoek ook in mm²','Zeshoek ook in mm²','Zevenhoek ook in mm²','Achthoek ook in mm²'],'','Eén driehoek tonen','3']
 };
 const colors=['#dd6f55','#1f85b1','#308658'],names=['rode','blauwe','groene'],shapes=['driehoeken','vierkanten','cirkels'];
 const poly=(ps,c=ink,f='none')=>`<polygon points="${ps.join(' ')}" fill="${f}" stroke="${c}" stroke-width="2.3"/>`;
 const group=(x,y,s)=>`<g transform="translate(${x} ${y})">${s}</g>`;
 const field=(x,y,w,s)=>line(x-w/2,y,x+w/2,y,gray,1.4)+tx(x,y-6,s||'',17,blue);
 const pair=(H,fn)=>svg(H,group(170,0,fn(0))+line(340,6,340,H-5,gray,1)+group(510,0,fn(1)));
 const unit=680/17.8,num=x=>String(+x.toFixed(5)).replace('.',',');
 const word=['straal','middellijn','middelpunt','cirkel'];
 const def=['Een lijnstuk van het middelpunt naar een punt op de cirkel.','Een lijnstuk door het middelpunt met beide eindpunten op de cirkel.','Het punt dat even ver van elk punt op de cirkel ligt.','Alle punten op dezelfde afstand van een vast punt in het vlak.'];
 // Vier herkenbare hoeken, elk met een ander voorwerp.
 const hoeken=['mat','plant','zitbank','kast'];
 const plannen=hoeken.flatMap(a=>hoeken.filter(b=>b!==a).flatMap(b=>
  hoeken.filter(c=>c!==a&&c!==b).map(c=>[a,b,c,hoeken.find(d=>![a,b,c].includes(d))])));
 function volgendPlan(existing=[],vorig){
  const aantal=plannen.map(()=>0);
  for(const ex of existing)if(ex.type==='juniorPlan'&&Number.isInteger(ex.data[0]))aantal[ex.data[0]]++;
  let keuze=plannen.map((_,i)=>i).filter(i=>i!==vorig);
  const min=Math.min(...keuze.map(i=>aantal[i]));
  keuze=keuze.filter(i=>aantal[i]===min);
  const groepen=Array.from({length:6},(_,k)=>aantal.reduce((s,n,i)=>s+(i%6===k?n:0),0));
  const laagste=Math.min(...keuze.map(i=>groepen[i%6]));
  return [pick(keuze.filter(i=>groepen[i%6]===laagste),1)[0],n(0,3)];
 }
 function klasplan([id,vraag],m,h,sol){
  const namen=plannen[id], sleutel=m&&sol;
  const meubels={
   tafel:[14,57,482,412,120,100], mat:[514,138,523,321,121,74],
   plant:[1070,67,434,418,74,71], bank:[66,602,365,379,60,62],
   zitbank:[519,662,478,217,122,55], kast:[1044,684,477,205,126,54]
  };
  function prent(naam,x,y,draai=0){
   const [u,v,w,d,b,l]=meubels[naam];
   let teken='';
   if(sleutel&&naam==='tafel')teken=line(-6,6,20,32,blue,4)+line(-6,32,20,6,blue,4);
   if(sleutel&&naam==='mat')teken=dot(0,0,8,blue);
   if(sleutel&&naam==='kast')teken='<rect x="-57" y="-21" width="114" height="37" fill="#86cafa"/>';
   return `<g transform="translate(${x} ${y}) rotate(${draai})"><svg x="${-b/2}" y="${-l/2}" width="${b}" height="${l}" overflow="hidden" viewBox="${u} ${v} ${w} ${d}" preserveAspectRatio="none"><image href="https://zisa-meetkunde-park.pages.dev/park-lokaal/klasmeubels.png" width="1536" height="1024"/></svg>${teken}</g>`
  }
  const opstellingen=[
   [[235,167],[340,167],[445,167],[235,251],[340,251],[445,251]],
   [[222,168],[286,168],[394,168],[458,168],[222,248],[286,248],[394,248],[458,248]],
   [[216,158,90],[216,226,90],[464,158,-90],[464,226,-90],[305,266],[375,266]],
   [[222,166,180],[286,166,180],[222,230],[286,230],[394,166,180],[458,166,180],[394,230],[458,230]],
   [[260,160],[420,160],[209,248],[296,248],[384,248],[471,248]],
   [[340,160],[264,207],[416,207],[189,257],[340,257],[491,257]]
  ];
  const links=id%2===1;
  const kader=`<g transform="${links?'translate(680 0) scale(-1 1)':''}" stroke="#394450" fill="white">
   <path d="M616 230V376H64V8H616V154" stroke-width="4" fill="none"/>
   <path d="M616 154h-72v4h72Z M544 158A72 72 0 0 0 616 230" fill="none" stroke-width="1.7"/>
   <rect x="60" y="65" width="8" height="100"/><rect x="60" y="214" width="8" height="100"/>
   <rect x="226" y="10" width="228" height="10" stroke-width="2"/></g>`;
  const begin=[vraag,3-vraag];
  const plekken=['Linksboven','Rechtsboven','Linksonder','Rechtsonder'];
  return svg(m?386:450,kader+prent('tafel',[340,280,400][Math.floor(id/2)%3],76)+
   namen.map((naam,i)=>prent(naam,i%2?538:142,i<2?64:326,naam==='kast'&&i>=2?180:0)).join('')+
   opstellingen[id%6].map(p=>prent('bank',...p)).join('')+
   (h?tx(30,196,'links',15,green)+tx(650,196,'rechts',15,green):'')+
   (m?'':begin.map((v,i)=>tx(78+340*i,421,plekken[v],16)+field(235+340*i,430,180,sol?namen[v]:'')).join('')))
 }
 function model(t,m){
  switch(t){
   case 'upperUnits':return pick([2,3,4,5,6,7,8,9,12,15,20,25,30,50,75],4);
   case 'juniorPlan':return volgendPlan();
   case 'juniorPuzzle':return [n(0,3),n(0,1),n(0,1)];
   case 'upperEye':return [n(70,206),n(119,170),n(39,69)];
   case 'midRule':{
    const ids=claims.map((_,i)=>i);
    const yes=rnd(ids.filter(i=>claims[i][1])),no=rnd(ids.filter(i=>!claims[i][1]));
    return pick([yes,no,rnd(ids.filter(i=>i!==yes&&i!==no))],3)
   }
   case 'midPick':return pick([0,1,2,3,4,5,6,7],8).map(i=>[i,n(0,3)*90]);
   case 'juniorFamily':return [n(0,2),n(0,2),pick([0,1,2,3,4,5],6),n(0,1)];
   case 'juniorMarks':return pick([0,1,2,3,4],3);
   case 'juniorMotion':return [pick(m?[0,1,2]:[0,1],2),n(0,3),n(0,3)];
   case 'midShift':return [n(3,6),n(3,6),n(0,1),n(0,1)];
   case 'midSides':return [pick([3,3.5,4,4.5,5],2),m===3?pick([0,1,2],2):[m,m]];
   case 'upperRead':return [pick([...'ABCDEFGHKLMN'],3),pick([...'abcdfghkmnp'],2)];
   case 'upperDefine':return pick([0,1,2,3],3);
   case 'upperScale':return [rnd([2,4,5,10,20,25,50,100]),n(2,6)];
   case 'upperCylinder':return [n(2,8),n(5,14),n(0,1)];
   case 'upperPolyArea':return [n(3,12),n(0,4)];
  }
 }
 function prompt({type:t,mode:m,data:a}){
  return {
   midPick:['Omkring alle vierhoeken met minstens één rechte hoek.','Omkring alle vierhoeken met vier even lange zijden.','Omkring alle vierhoeken met vier even lange zijden én minstens één rechte hoek.'][m],
   upperUnits:'Vul de ontbrekende getallen in. Let op de eenheden.',
   juniorPlan:m?'Teken een kruis op de tafel van de leerkracht. Zet een stip op de mat. Kleur de kast in.':'Het bord staat bovenaan. Wat zie je in de aangeduide hoeken van de klas? Kies uit plant, kast, zitbank en mat.',
   juniorPuzzle:'Gebruik de zeven stukken van het knipblad achteraan. Leg de figuur rechts vol. Til de stukken één voor één op en teken de lijnen.',
   upperEye:'De kijker ziet de twee sterren precies langs de uiteinden van de muur. '+(m?'Trek door elke ster en het dichtstbijzijnde uiteinde een rechte. ':'Verleng beide kijklijnen. ')+'Zet een stip waar de kijker staat en schrijf O erbij.',
   juniorFamily:['Geef de verzameling en de deelverzameling elk een passende naam.','Teken één gesloten lijn rond alle '+names[a[1]]+' '+shapes[a[0]]+'. Geef de verzameling en de deelverzameling elk een naam.','Benoem beide groepen. Teken in elk leeg vak een figuur die daar past.'][m],
   juniorMarks:m===2?'Teken in elke hoek een boogje. Gebruik groen voor een scherpe hoek, rood voor een rechte hoek en blauw voor een stompe hoek.':m?'Teken in elke hoek van de figuur een boogje.':'Teken in elke hoek een boogje. Gebruik dezelfde kleur voor overstaande hoeken en een andere kleur voor het andere paar.',
   juniorMotion:'Wat is er met de figuur gebeurd? Schrijf het onder de tekeningen.',
   midShift:'Van zwart naar groen. Vul in hoeveel hokjes de figuur is verschoven en in welke richting.',
   midSides:'Teken de gevraagde driehoek. Geef de hoekpunten de letters A, B en C. Geef even lange zijden hetzelfde merkteken.',
   midRule:'Schrijf bij elke zin juist of fout.'+(m?' Leg ook uit waarom.':' Verbeter elke foute zin of geef een tegenvoorbeeld.'),
   upperRead:m?'Schrijf met meetkundige tekens en letters.':'Schrijf in woorden wat elke notatie betekent.',
   upperDefine:m?'Leg de begrippen uit in je eigen woorden.':'Welk begrip hoort bij elke omschrijving?',
   upperScale:'Bepaal de breukschaal. Herleid de afstanden eerst tot dezelfde eenheid.',
   upperCylinder:['Bereken de oppervlakte van de mantel.','Bereken de totale oppervlakte met beide grondvlakken.','Bereken het volume in cm³.','Bereken het volume in dm³ en de inhoud in liter.'][m]+' Gebruik 3,14 voor π. Schrijf je berekening op.',
   upperPolyArea:'Verdeel de regelmatige veelhoek vanuit het middelpunt in gelijke driehoeken. Teken in één driehoek de hoogte op de buitenzijde en duid de rechte hoek aan. Bereken de oppervlakte van één driehoek en daarna van de hele figuur. Gebruik de gegeven maten.'+(m>=4?' Zet de totale oppervlakte ook om naar mm².':'')
  }[t]
 }
 const claims=[
  ['Alle vierkanten hebben vier gelijke zijden.',true,'Een vierkant heeft per definitie vier even lange zijden.'],
  ['Elke vierhoek is een rechthoek.',false,'Een ruit met twee scherpe hoeken is geen rechthoek.'],
  ['Een vierkant hoort ook bij de rechthoeken.',true,'Het heeft vier rechte hoeken.'],
  ['Een rechthoek heeft altijd vier gelijke zijden.',false,'Een rechthoek van 3 cm bij 5 cm heeft twee langere zijden.'],
  ['Er zijn driehoeken met een rechte hoek.',true,'Een geodriehoek heeft de vorm van een rechthoekige driehoek.'],
  ['Elke ruit heeft vier rechte hoeken.',false,'Een ruit kan twee scherpe en twee stompe hoeken hebben.'],
  ['Alle zijden van een ruit zijn even lang.',true,'Vier even lange zijden zijn een kenmerk van een ruit.'],
  ['Geen enkele driehoek heeft twee gelijke zijden.',false,'Een driehoek met zijden van 4 cm, 4 cm en 6 cm kan wel.'],
  ['Een vijfhoek heeft meer zijden dan hoeken.',false,'Een vijfhoek heeft vijf zijden en vijf hoeken.'],
  ['Alle rechthoeken hebben twee paar evenwijdige zijden.',true,'De overstaande zijden zijn telkens evenwijdig.']
 ];
 function answerRow(y,i,statement,yes,reason,show,explain,correct){
  const left=(x,y,s,c=ink)=>tx(x,y,s,17,c).replace('text-anchor="middle"','text-anchor="start"');
  return dot(26,y,15,'#e1f3ee')+tx(26,y+6,i+1,16,green)+left(53,y+6,statement)+
   rect(525,y-21,136,42,7,'#68869e')+tx(593,y+6,show?(yes?'juist':'fout'):'',18,blue)+
   (explain?left(53,y+59,correct?'Verbeter':'Waarom?',green)+line(143,y+65,661,y+65,'#68869e',1.5)+
    left(148,y+59,show?(correct&&yes?'—':reason):'',blue):'')
 }
 function draw({type:t,mode:m,data:a,help:h},sol){
  if(t==='midPick'){
   // Vierhoeken met en zonder rechte hoek en met en zonder vier gelijke zijden.
   const figures=[
    [[[-32,-32],[32,-32],[32,32],[-32,32]],true,true],
    [[[0,-40],[40,0],[0,40],[-40,0]],true,true],
    [[[-44,-23],[44,-23],[44,23],[-44,23]],true,false],
    [[[-40,-28],[12,-28],[40,28],[-40,28]],true,false],
    [[[0,-26],[46,0],[0,26],[-46,0]],false,true],
    [[[-39,-22],[16,-22],[49,22],[-6,22]],false,true],
    [[[-46,-20],[22,-20],[46,20],[-22,20]],false,false],
    [[[-21,-30],[21,-30],[44,30],[-44,30]],false,false]
   ];
   const tip=['Controleer elke hoek met de rechte hoek van je geodriehoek.','Vergelijk de vier zijden met je lat.','Vergelijk eerst de vier zijden. Controleer daarna de hoeken.'][m];
   return svg(h?298:266,a.map(([i,angle],j)=>{
    const [points,right,equal]=figures[i],match=[right,equal,right&&equal][m];
    return group(85+j%4*170,67+132*(j>>2),'<g transform="rotate('+angle+')">'+poly(points,ink,'white')+'</g>'+
     (sol&&match?'<circle r="60" stroke="'+blue+'" stroke-width="3" fill="none"/>':''))
   }).join('')+(h?tx(340,286,tip,17,green):''))
  }
  if(t==='midRule')return svg(355,a.map((k,i)=>group(0,0,answerRow(29+i*121,i,...claims[k],sol||h&&!i,true,!m))).join(''));
  if(t==='upperUnits'){
   const pairs=[[['m²','dm²',100],['dm²','cm²',100]],[['ha','m²',10000],['ha','m²',10000]],[['m³','l',1000],['dm³','l',1]]][m];
   return svg(231,(h?tx(340,22,[...new Set(pairs.map(([u,v,f])=>'1 '+u+' = '+f+' '+v))].join('     ·     '),17,green):'')+a.map((q,i)=>{
    const [u,v,f]=pairs[i>>1],rev=i%2,y=73+i*47;
    return tx(215,y,(rev?q*f:q).toLocaleString('fr-FR')+' '+(rev?v:u)+' =')+field(398,y+5,186,sol?(rev?q:q*f).toLocaleString('fr-FR'):'')+tx(533,y,rev?u:v)
   }).join(''))
  }
  if(t==='juniorPlan')return klasplan(a,m,h,sol);
  if(t==='juniorPuzzle'){
   const A=[0,0],B=[4,0],C=[4,4],D=[0,4],O=[2,2],E=[3,1],F=[1,3],G=[4,2],H=[2,4],I=[3,3];
   const pieces=[[A,B,O],[A,O,D],[G,C,H],[B,G,E],[E,G,I,O],[O,I,F],[F,I,H,D]];
   if(a[2])pieces[2]=[G,[6,2],B];
   return pair(314,i=>{
    const transform=([x,y])=>[(x-(a[2]?3:2))*43*(a[1]?-1:1),(y-2)*43];
    const contour=a[2]?[A,B,[6,2],G,H,D]:[A,B,C,D];
    const example=!i&&!m;
    return tx(0,22,i?'Jouw tangram':'Voorbeeld')+group(0,167,`<g transform="rotate(${a[0]*90})">`+poly(contour.map(transform),ink,i?'white':'#d7efe9')+pieces.map((ps,k)=>example||i&&(sol||h&&!k)?poly(ps.map(transform),example?ink:h&&!k?green:blue):'').join('')+'</g>')
   })
  }
  if(t==='upperEye'){
   const [x,y,b]=a;
   return svg(294,rect(10,6,660,279,0,ink)+line(350,y-b,350,y+b,ink,7)+[-1,1].map((s,i)=>{
    const X=350+(350-x)*.35,Y=y+s*b*1.35;
    return (!m?line(350,y+s*b,X,Y):'')+(sol||h&&!i?line(x,y,X,Y,h&&!i?green:blue):'')+tx(X,Y+7,'★',23,ink)
   }).join('')+(sol?dot(x,y,5,blue)+tx(x-18,y+6,'O',18,blue):''))
  }
  if(t==='juniorFamily'){
   const [k,c,order,flip]=a,cy=flip?89:176;
   const item=(v,x,y,color,size=1)=>group(x,y,'<g transform="scale('+size+')">'+
    (v===0?poly([[0,-22],[23,19],[-23,19]],ink,colors[color]):v===1?'<rect x="-19" y="-19" width="38" height="38" fill="'+colors[color]+'" stroke="'+ink+'" stroke-width="2"/>':dot(0,0,21,colors[color]))+'</g>');
   const small=(m!==1||sol)?rect(126,cy-36,284,72,26,m===1?blue:'#7857a7'):'';
   const items=repeat(m===2?2:3,i=>item(k,171+95*i,cy,c,.72+order[i]*.05))+
    repeat(m===2?3:4,i=>item(k,108+98*i,265-cy,(c+1+(order[0]+i)%2)%3,.7+order[i]*.05));
   const extra=m===2?[[362,cy,c],[402,265-cy,(c+1)%3]].map(([x,y,col])=>rect(x-29,y-29,58,58,4,gray)+(sol?item(k,x,y,col,.8):'')).join(''):'';
   const before=rect(57,24,413,219,34,green)+small+item((k+1)%3,1,93,c,.85)+item((k+2)%3,527,179,(c+1)%3,.9);
   const labels=tx(170,277,'Verzameling',17,green)+field(170,326,295,sol?shapes[k]:'')+
    tx(510,277,'Deelverzameling',17,m===1?blue:'#7857a7')+field(510,326,295,sol?names[c]+' '+shapes[k]:'');
   return svg(h?373:338,group(77,-8,before+items+extra)+labels+(h?tx(340,359,'Kies uit driehoeken, vierkanten en cirkels. Kijk ook naar de kleur.',16,green):''))
  }
  if(t==='juniorMarks')return svg(201,repeat(3,i=>{
   const show=sol||h&&!i;
   const shape=[
    [[-65,52],[61,52],[61,-52],[-65,-52]],
    [[-79,45],[55,45],[79,-45],[-55,-45]],
    [[-78,48],[78,48],[45,-48],[-45,-48]],
    [[-75,0],[0,62],[75,0],[0,-62]],
    [[-53,53],[53,53],[53,-53],[-53,-53]]
   ][a[i]];
   const arc=(x,y,r,u,v,col)=>`<path d="M${x+r*Math.cos(u)} ${y+r*Math.sin(u)} A${r} ${r} 0 0 1 ${x+r*Math.cos(v)} ${y+r*Math.sin(v)}" fill="none" stroke="${col}" stroke-width="3"/>`;
   if(m&&a[i]%2)shape.splice(2,2,[0,-58]);
   return group(113+226*i,94,`<g transform="rotate(${a[i]*12})">`+poly(shape)+(show?shape.map(([x,y],j)=>{
    const dir=d=>{const [u,v]=shape[(j+d+shape.length)%shape.length];return Math.atan2(v-y,u-x)};
    const u=dir(-1),v=dir(1),cos=Math.cos(v-u);
    const color=m===2?(Math.abs(cos)<1e-8?'#cb3030':cos>0?green:blue):(m||j%2?blue:'#b83755');
    return arc(x,y,21,u,v,color)
   }).join(''):'')+'</g>')
  }));

  if(t==='juniorMotion')return pair(215,i=>{
   const k=a[0][i],angle=a[i+1]*90;
   const fig=poly([[-39,33],[39,33],[-39,-22]],ink,'#d7efe9');
   const pic=z=>`<g transform="rotate(${angle}) ${z}">${fig}</g>`;
   return group(-82,71,pic(''))+tx(0,79,'→',25)+group(82,71,pic(['','rotate(90)','scale(-1 1)'][k]))+(h?tx(0,149,'verschoven · gedraaid'+(m?' · gespiegeld':''),15,green):'')+field(0,193,253,sol?['verschoven','gedraaid','gespiegeld'][k]:'')
  });
  if(t==='midShift')return pair(307,i=>{
   const v=m===2?i:m,d=a[i],rev=a[i+2];
   const fig=(j,c)=>group(-110+(v?66:22*d*j),51+(v?22*d*j:66),poly([[0,0],[44,44],[0,44]],c,c));
   return repeat(13,j=>line(-132+j*22,7,-132+j*22,271,'#c4d2de',1)+line(-132,7+j*22,132,7+j*22,'#c4d2de',1))+fig(rev,'#111')+fig(1-rev,green)+field(-123,300,48,sol?d:'')+tx(-54,294,'hokjes')+field(72,300,159,sol?['naar rechts','naar links','omlaag','omhoog'][2*v+rev]:h?(v?'omhoog / omlaag':'links / rechts'):'')
  });
  if(t==='midSides')return pair(293,i=>{
   const k=a[1][i],L=a[0][i]*unit,p=[[-L/2,255],[L/2,255],[k===2?-L*.25:0,255-L*[Math.sqrt(3)/2,.68,.74][k]]];
   const mark=([x,y],[u,v])=>line((x+u)/2+(y-v)*.05,(y+v)/2+(u-x)*.05,(x+u)/2-(y-v)*.05,(y+v)/2-(u-x)*.05,blue,2.4);
   return tx(0,22,['Gelijkzijdig','Gelijkbenig, niet gelijkzijdig','Ongelijkzijdig'][k])+rect(-150,39,300,247)+(sol?poly(p,blue)+p.map(([x,y],j)=>tx(x,y+(j===2?-6:20),'ABC'[j],16,blue)).join(''):'')+(h?line(...p[0],...p[1]):'')+(sol&&k!==2?mark(p[1],p[2])+mark(p[0],p[2])+(!k?mark(p[0],p[1]):''):'')
  });
  if(t==='upperRead'){
   const [[A,B,C],[u,v]]=a;
   const rows=[[A,'het punt '+A],[u,'de rechte '+u],['['+A+B,'de halfrechte met beginpunt '+A+' door '+B],['['+A+C+']','het lijnstuk met eindpunten '+A+' en '+C],[u+' ⟂ '+v,'de rechte '+u+' staat loodrecht op de rechte '+v],[u+' ∥ '+v,'de rechte '+u+' is evenwijdig met de rechte '+v]];
   return svg(304,rows.map((r,j)=>tx(m?230:78,33+50*j,r[m],17)+field(m?555:397,39+j*50,m?190:509,sol||h&&!j?r[1-m]:'')).join(''))
  }
  if(t==='upperDefine')return svg(324,(h?tx(340,22,m?'Denk aan de afstand, het middelpunt en de eindpunten.':word.join(' · '),16,green):'')+a.map((k,j)=>tx(340,56+j*96,m?word[k]:def[k],17)+field(340,104+j*96,m?650:295,sol?(m?def[k]:word[k]):'')).join(''));
  if(t==='upperScale'){
   const [v,d]=a,L=d*unit;
   const given=m?line(340-L/2,60,340+L/2,60)+repeat(d+1,j=>line(340-L/2+j*unit,53,340-L/2+j*unit,68)+tx(340-L/2+j*unit,43,j*v,15))+tx(370+L/2,43,'m'):tx(340,49,d+' cm op de kaart komt overeen met '+v*d+' m in werkelijkheid.');
   return svg(247,given+(h?tx(219,111,v*d+' m =')+field(340,116,125,sol?v*d*100:'')+tx(432,111,'cm'):field(340,116,620,sol?v*d+' m = '+v*d*100+' cm':''))+field(340,172,620,sol?v*d*100+' : '+d+' = '+v*100:'')+tx(167,223,'Breukschaal')+field(410,228,295,sol?'1 : '+v*100:''))
  }
  if(t==='upperCylinder'){
   const [r,z,d]=a,unit=m===3?'dm':'cm',cap=3.14*r*r*z;
   const expr=['2 × 3,14 × '+r+' × '+z,'2 × 3,14 × '+r+' × ('+z+' + '+r+')','3,14 × '+r+' × '+r+' × '+z][Math.min(2,m)];
   const value=num([2*3.14*r*z,2*3.14*r*(r+z),cap,cap][m]);
   const pic=`<ellipse cx="113" cy="50" rx="72" ry="25" stroke="${ink}" stroke-width="2" fill="none"/><path d="M41 50V180 A72 25 0 0 0 185 180V50" stroke="${ink}" stroke-width="2" fill="none"/><path d="M41 180A72 25 0 0 1 185 180" stroke="${gray}" stroke-dasharray="4 3" fill="none"/>`;
   return svg(275,pic+line(d?41:113,50,185,50)+dot(113,50,3,ink)+tx(430,32,(d?'Diameter '+2*r:'Straal '+r)+' '+unit+' · hoogte '+z+' '+unit)+(h?tx(430,75,['2 × π × r × h','2 × π × r × h + 2 × π × r × r','π × r × r × h','π × r × r × h  ·  1 dm³ = 1 l'][m],17,green):'')+field(438,123,441,sol&&d?'r = '+r+' '+unit:'')+field(438,182,441,sol?expr:'')+field(438,241,441,sol?value+' '+unit+(m<2?'²':'³')+(m===3?' = '+value+' l':''):''))
  }
  if(t==='upperPolyArea'){
   const k=5+m%4,s=a[0],height=+(s/2/Math.tan(Math.PI/k)).toFixed(1),area=s*height/2;
   const ps=Array.from({length:k},(_,i)=>{const u=(2*i+a[1]/4)*Math.PI/k;return [110*Math.cos(u),110*Math.sin(u)]});
   const [x,y]=ps[0].map((v,i)=>(v+ps[1][i])/2),len=Math.hypot(x,y),u=x*12/len,v=y*12/len,c=h?green:blue;
   const square=winkelhaak(x,y,-u,-v,-v,u,c);
   return svg(m>=4?337:301,group(131,146,poly(ps)+dot(0,0,4,ink)+ps.map((p,i)=>sol||h&&i<2?line(0,0,...p,h&&i<2?green:blue):'').join('')+(h||sol?line(0,0,x,y,c,2,'4 3')+square:''))+tx(465,33,'Zijde '+s+' cm · hoogte driehoek ≈ '+num(height)+' cm',16)+tx(465,83,'Eén driehoek')+field(465,136,380,sol?num(s)+' × '+num(height)+' : 2 ≈ '+num(area)+' cm²':'')+tx(465,196,'Hele veelhoek')+field(465,250,380,sol?k+' × '+num(area)+' ≈ '+num(area*k)+' cm²':'')+(m>=4?tx(194,303,'In mm²')+field(439,310,394,sol?num(area*k)+' × 100 = '+num(area*k*100)+' mm²':''):''))
  }
 }
 return {modes,model,prompt,draw,volgendPlan}
}
