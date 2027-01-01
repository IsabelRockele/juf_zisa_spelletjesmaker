// Dezelfde gegevens sturen het voorbeeld, het werkblad en de sleutel aan.
function meetTweede({ink,green,blue,gray,line,tx,dot,rect,svg,pick,repeat}){
 const modes={
  midClass:['flat','Driehoeken indelen',['Volgens de hoeken','Volgens de zijden','Hoeken én zijden'],'','Keuzewoorden tonen'],
  midTriangle:['flat','Een driehoek tekenen',['Scherphoekig','Rechthoekig','Stomphoekig','Gemengd','Gemengd met kleurcode'],'','De basis al tekenen'],
  midQuad:['flat','Vierhoeken met voorwaarden',['Rechte hoeken','Evenwijdige zijden','Even lange zijden','Gemengd'],'','De eerste zijde tekenen'],
  midDiag:['flat','Diagonalen tekenen en tellen',['Vierhoeken','Vijfhoeken','Zeshoeken','Gemengd'],'','Eén diagonaal voordoen'],
  midCircle:['circles','Cirkels tekenen met de passer',['Straal gegeven','Middellijn gegeven','Gemengd','In millimeter'],'','Middelpunt M al tekenen'],
  midParts:['circles','Delen van de cirkel',['Straal tekenen','Middellijn tekenen','Middelpunt zoeken','Overtrekken en benoemen','Kiezen uit meerdere lijnen'],'','Lengtes als hulp tonen'],
  midAxes:['mirror','Spiegelassen in een figuur',['Minstens één as','Ook zonder spiegelas'],'','Eén spiegelas voordoen'],
  midMove:['motion','Een figuur verschuiven',['Horizontaal of verticaal','Schuin'],'','Het nieuwe startpunt aanduiden'],
  midTurn:['motion','Een kwartslag of halve slag draaien',['Kwartslag rechts','Kwartslag links','Kwartslag gemengd','Halve slag'],'','Eén gedraaid hoekpunt tonen'],
  midCells:['position','Vakken op een rooster',['Lees het vak','Teken in het vak'],'','De eerste plaats voordoen'],
  midPoints:['position','Punten op een rooster',['Lees de coördinaten','Plaats de punten'],'','Het eerste punt voordoen'],
  midBuild:['blocks','Hoogtes en totaal aantal blokken',['2 bij 2','3 bij 2'],'','Eén hoogte invullen'],
  midArea:['area','Oppervlakte in hokjes',['Hele hokjes','Hele en halve hokjes','Herverdelen'],'','Een telhulp tonen'],
  midScale:['similarity','Vergroten op een rooster',['Dubbel zo groot','Drie keer zo groot'],'','Startpunt tonen'],
  midGrow:['patterns','Een eigen groeiregel bedenken',['Met stippen','Met vierkantjes'],'','Een zin om aan te vullen']
 };
 const topics={position:'Roosters',circles:'Cirkels',motion:'Verschuiven en draaien'};
 for(const [key,name] of Object.entries(topics)){
  const tab=document.createElement('button');tab.className='tab';tab.dataset.tab=key;tab.textContent=name;
  $('#tabs [data-tab="flat"]').before(tab);
  const el=document.createElement('div');el.className='tab-panel';el.dataset.panel=key;$('.add-selection').before(el);
 }
 const names=['scherphoekige','rechthoekige','stomphoekige'];
 const tasks=['een rechthoek van 6 bij 3 hokjes','een vierkant met zijde 4 hokjes','een vierhoek met precies één paar evenwijdige zijden','een parallellogram zonder rechte hoeken','een ruit zonder rechte hoeken','een vierhoek met vier gelijke zijden en vier rechte hoeken'];
 const paths=[[[0,0],[6,0],[6,-3],[0,-3]],[[0,0],[4,0],[4,-4],[0,-4]],[[0,0],[6,0],[4,-3],[1,-3]],[[0,0],[4,0],[6,-3],[2,-3]],[[0,0],[3,-2],[6,0],[3,2]],[[0,0],[4,0],[4,-4],[0,-4]]];
 const tiles=[[[0,0],[2,0],[0,1]],[[0,0],[2,0],[2,1],[1,1],[1,2],[0,2]],[[0,0],[1,0],[2,2],[0,2]],[[0,0],[1,0],[2,1],[1,2],[0,2]],[[0,0],[2,1],[0,2]],[[0,0],[2,0],[2,2],[1,1],[0,2]]];
 const poly=(ps,c=ink,fill='none',w=2.6)=>`<polygon points="${ps.join(' ')}" fill="${fill}" stroke="${c}" stroke-width="${w}" stroke-linejoin="round"/>`;
 const grid=(x,y,nx,ny,l)=>repeat(nx+1,i=>line(x+i*l,y,x+i*l,y+ny*l,'#aac1d2',1))+repeat(ny+1,i=>line(x,y+i*l,x+nx*l,y+i*l,'#aac1d2',1));
 const group=(x,y,v)=>`<g transform="translate(${x} ${y})">${v}</g>`;
 const arrow=(x,y,a,b)=>line(x,y,a,b,green,3)+`<path d="M0 0 L-11 -5 V5Z" fill="${green}" transform="translate(${a} ${b}) rotate(${Math.atan2(b-y,a-x)*180/Math.PI})"/>`;
 const blank=(x,y,w,ans)=>line(x-w/2,y,x+w/2,y,gray,1.6)+tx(x,y-5,ans,18,blue);
 const pair=(height,fn)=>svg(height,group(170,0,fn(0))+line(340,6,340,height-5,'#cddce6',1)+group(510,0,fn(1)));
 const cm=680/17.8,num=x=>String(x).replace('.',',');
 const tri=[
  [[-64,37],[64,37],[0,-74]], [[-65,39],[65,39],[0,-47]], [[-66,40],[62,40],[-24,-52]],
  [[-50,-50],[-50,50],[50,50]], [[-62,-40],[-62,40],[62,40]],
  [[-74,24],[74,24],[0,-24]], [[-75,25],[75,25],[-33,-21]]
 ];
 const angle=['scherphoekig','scherphoekig','scherphoekig','rechthoekig','rechthoekig','stomphoekig','stomphoekig'];
 const sides=['gelijkzijdig','gelijkbenig','ongelijkzijdig','gelijkbenig','ongelijkzijdig','gelijkbenig','ongelijkzijdig'];
 tri[0][2][1]=37-64*Math.sqrt(3);

 const sym=[
  [[-50,-50],[50,-50],[50,50],[-50,50]],[[-73,-40],[73,-40],[73,40],[-73,40]],
  [[-79,0],[0,-42],[79,0],[0,42]],[[0,-59],[44,-20],[0,62],[-44,-20]],
  [[0,-59],[70,48],[-70,48]],[[-77,38],[-46,-38],[77,-38],[46,38]],tri[2]
 ];
 const axes=[[0,90,45,135],[0,90],[0,90],[90],[90],[],[]];
 function randomPair(fn){
  const first=fn(0);let second=fn(1);
  for(let tries=0;tries<40&&JSON.stringify(first)===JSON.stringify(second);tries++)second=fn(1);
  return [first,second]
 }
 function model(t,m){
  switch(t){
   case 'midClass':return pick([0,1,2,3,4,5,6],3);
   case 'midTriangle':{
    const kinds=pick([0,1,2],2),widths=pick([4,5,6],2);
    return randomPair(i=>[m>=3?kinds[i]:m,widths[i],n(0,1)])
   }
   case 'midQuad':return (m===3?pick([0,1,2,3,4,5],2):pick([m*2,m*2+1],2)).map(k=>[k,n(0,1),n(0,2)]);
   case 'midDiag':{
    const sides=pick([4,5,6],2),widths=pick([5,6,7,8],2);
    return randomPair(i=>[m===3?sides[i]:m+4,n(0,10),widths[i]])
   }
   case 'midCircle':case 'midParts':return pick([1,1.5,2,2.5,3],2);
   case 'midAxes':return m?pick([...pick([0,1,2,3,4],2),n(5,6)],3):pick([0,1,2,3,4],3);
   case 'midMove':return randomPair(i=>[n(0,5),m||i===0?rnd([-1,1])*n(4,6):0,m||i===1?rnd([-1,1])*n(3,5):0]);
   case 'midTurn':return randomPair(i=>[n(0,5),m===2?i:m,n(0,3)]);
   case 'midCells':case 'midPoints':return pick([0,1,2,3,4,5],4).map((x,i)=>[x,(n(0,1)+i*2)%6]);
   case 'midBuild':return randomPair(()=>{const back=Array.from({length:m+2},()=>n(2,3));return [back,back.map(h=>n(1,h-1))]});
   case 'midArea':return randomPair(()=>[n(3,5),n(2,4),m===2?0:n(0,1)]);
   case 'midScale':return pick(tiles,2);
   case 'midGrow':return [n(1,6),n(1,3)];
  }
 }
 function prompt({type:t,mode:m}){
  return {
   midClass:['Benoem elke driehoek volgens de grootte van de hoeken.','Benoem elke driehoek volgens de lengte van de zijden.','Benoem elke driehoek eerst volgens de hoeken en dan volgens de zijden.'][m],
   midTriangle:'Teken de gevraagde driehoek en geef de hoekpunten de letters A, B en C. '+(m===4?'Teken een groen boogje bij een scherpe hoek, een blauw boogje bij een stompe hoek en een rood winkelhaakje bij een rechte hoek.':'Duid de hoeken aan met boogjes. Gebruik een winkelhaakje voor een rechte hoek.'),
   midQuad:'Teken in elk rooster de gevraagde vierhoek.',
   midDiag:'Teken alle diagonalen in elke veelhoek. Hoeveel zijn er?',
   midCircle:'Teken de cirkel met je passer. Duid het middelpunt M aan en noteer de straal en de middellijn.',
   midParts:['Teken een straal vanuit M. Vul de lengte van de straal en de middellijn in.','Teken een middellijn door M. Vul de lengte van de middellijn en de straal in.','Zoek het midden van de getekende middellijn. Zet daar een stip en schrijf M. Vul de lengtes in.','Overtrek de middellijn met rood en de losse straal met groen. Schrijf M bij het middelpunt. Meet en noteer beide lengtes.','Overtrek één middellijn met blauw en één losse straal met groen. Schrijf M bij het middelpunt. Meet en noteer beide lengtes.'][m],
   midAxes:'Teken alle spiegelassen in elke figuur. Schrijf het aantal eronder.'+(m?' Soms is er geen.':''),
   midMove:'De pijl toont hoeveel hokjes je de figuur verschuift. Teken de figuur op de nieuwe plaats.',
   midTurn:m===3?'Draai de figuur een halve slag rond de rode stip. Teken de nieuwe figuur.':'Draai de figuur een kwartslag rond de rode stip. Teken de nieuwe figuur.',
   midCells:m?'Teken elk teken in het juiste vak. Lees eerst de letter en dan het nummer.':'Schrijf bij elk teken de letter en het nummer van het vak.',
   midPoints:m?'Zet de vier punten op het rooster en schrijf de letters erbij. Ga eerst naar rechts en dan omhoog.':'Noteer de coördinaten van elk punt. Lees eerst naar rechts en dan omhoog.',
   midBuild:'Vul de hoogte van elke stapel in op het bouwplan. Tel dan alle blokken. De pijl wijst de voorkant aan.',
   midArea:['Tel de gekleurde hokjes. Noteer de oppervlakte in hokjes.','Tel de hele en halve hokjes. Hoeveel hele hokjes zijn dat samen?','Knip in gedachten de driehoek links af. Teken die rechts bij zodat je een rechthoek krijgt. Bepaal de oppervlakte.'][m],
   midScale:'Vergroot de figuur. Maak elke zijde '+(m?'drie':'twee')+' keer zo lang. Gebruik het lege rooster.',
   midGrow:'Kies hoeveel '+(m?'vierkantjes':'stippen')+' er telkens bij komen (1, 2 of 3). Teken drie stappen verder en schrijf je groeiregel op.'
  }[t]
 }
 function draw({type:t,mode:m,help:h,data:a},sol){
  if(t==='midClass'){
   const hints=['scherphoekig · rechthoekig · stomphoekig','gelijkzijdig · gelijkbenig · ongelijkzijdig'];
   const rows=m===2?[0,1]:[m],top=h?rows.length*23:0;
   return svg(144+rows.length*43+top,(h?rows.map((r,j)=>tx(340,17+23*j,hints[r],16,green)).join(''):'')+a.map((k,i)=>group(113+227*i,top,poly(tri[k].map(([x,y])=>[x,81+y]))+rows.map((r,j)=>blank(0,180+j*43,207,sol?(r?sides:angle)[k]:'')).join(''))).join(''))
  }
  if(t==='midTriangle'||t==='midQuad')return pair(235,i=>{
   const [k,v,z]=a[i],tri=t==='midTriangle';
   const pts=tri?[[0,0],[v,0],[k===0?2:k===1?0:-2,-4]]:paths[k];
   const sign=(tri?z:v)?-1:1;
   const p=pts.map(([x,y])=>[sign*(x-2+(tri?0:z-1))*23,(k===4?120:166)+y*23]);
   const marks=tri&&sol?p.map(([x,y],i)=>{const ray=j=>{const [u,v]=p[(i+j)%3],d=Math.hypot(u-x,v-y);return [13*(u-x)/d,13*(v-y)/d]};const [a,b]=ray(1),[c,d]=ray(2),prod=a*c+b*d;const color=m!==4?blue:Math.abs(prod)<.01?"#cb3030":prod>0?green:blue;return Math.abs(prod)<.01?winkelhaak(x,y,a,b,c,d,color):group(x,y,`<path d="M${a} ${b} A13 13 0 0 ${a*d>b*c?1:0} ${c} ${d}" fill="none" stroke="${color}" stroke-width="2"/>`)}).join(''):'';
   const label=tri?names[k]+' driehoek':tasks[k];
   const words=label.split(' ');let first=words.shift();
   while(words.length&&first.length+words[0].length<30)first+=' '+words.shift();
   return tx(0,19,first,16)+tx(0,39,words.join(' '),16)+grid(-138,51,12,7,23)+(sol?poly(p,blue):'')+(h?line(...p[0],...p[1],ink,3):'')+marks+(tri&&sol?p.map(([x,y],j)=>tx(x,y+(j===2?-6:18),'ABC'[j],15,blue)).join(''):'')
  });
  if(t==='midDiag')return pair(219,i=>{
   const [count,rot,w]=a[i];
   const p=Array.from({length:count},(_,j)=>{const u=(j/count+rot/40)*Math.PI*2;return [Math.cos(u)*w*15,83+Math.sin(u)*74]});
   let s=poly(p),total=0;
   for(let j=0;j<count;j++)for(let k=j+2;k<count;k++){
    if(!j&&k===count-1)continue;
    if(sol||h&&!total)s+=line(...p[j],...p[k],h&&!total?green:blue,2);
    total++;
   }
   return s+tx(-34,204,'Diagonalen',17)+blank(62,209,59,sol?total:'')
  });
  if(t==='midCircle'||t==='midParts')return pair(343,i=>{
   const r=a[i],len=cm*r,build=t==='midCircle',given=m>=2?i:m,scale=m===3?10:1,suffix=m===3?'mm':'cm';
   const circle=`<circle cx="0" cy="145" r="${len}" fill="none" stroke="${build?blue:ink}" stroke-width="2.2"/>`;
   let s=build?tx(0,20,(given?'Middellijn = ':'Straal = ')+num(scale*(given?2*r:r))+' '+suffix)+rect(-152,26,304,240):'';
   if(!build||sol)s+=circle;
   if(!build&&m>=3){
    const sign=i?-1:1;
    if(m===4){
     s+=line(-.8*sign*len,145-.6*len,.8*sign*len,145+.6*len,ink,1.6)+
        line(0,145,-.8*sign*len,145+.6*len,ink,1.6);
    }
    s+=line(-len,145,len,145,sol?(m===4?blue:'#ac2344'):ink,sol?4:1.6)+
       line(0,145,sign*.6*len,145-.8*len,sol?'#006a48':ink,sol?4:1.6)+dot(0,145,3,ink);
    if(sol)s+=tx(0,166,'M',16,blue)
   }
   const center=build?h:m!==2;
   if((build||m<3)&&(center||sol))s+=dot(0,145,3.8,center?ink:blue)+tx(0,166,'M',16,center?ink:blue);
   if(!build&&m<3&&(m===2||sol))s+=line(m?-len:0,145,len,145,m===2?ink:blue,2.3);
   if(build)return s+repeat(2,k=>tx(-65,295+35*k,k?'Middellijn':'Straal')+blank(34,300+35*k,74,sol?num(scale*(k?2*r:r)):'')+tx(100,295+35*k,suffix));
   return s+repeat(2,k=>{
    const given=h&&k===+(m!==0);
    return tx(-65,295+35*k,k?'Middellijn':'Straal')+(given?tx(34,295+35*k,num(k?2*r:r),18):blank(34,300+35*k,74,sol?num(k?2*r:r):''))+tx(100,295+35*k,'cm')
   })
  });
  if(t==='midAxes')return svg(219,a.map((k,i)=>group(113+i*227,92,poly(sym[k])+axes[k].map((deg,j)=>{
   const u=deg*Math.PI/180,x=90*Math.cos(u),y=90*Math.sin(u);
   return sol||h&&!j?line(-x,-y,x,y,h&&!j?green:blue,2.4,'7 4'):''
  }).join('')+tx(-27,113,'Aantal')+blank(40,118,55,sol?axes[k].length:''))).join(''));
  if(t==='midMove'||t==='midTurn')return pair(263,i=>{
   const [k,v,z]=a[i],turn=t==='midTurn';
   const rot=([x,y],q)=>[[x,y],[-y,x],[-x,-y],[y,-x]][(q+4)%4];
   const xy=([x,y])=>[x*22,145+y*22];
   const start=tiles[k].map(([x,y])=>turn?rot([x+1,y+1],z):[x+(v>0?-5:v<0?3:-1),y+(z>0?-4:z<0?2:-1)]);
   const end=start.map(p=>turn?rot(p,m===3?2:v?-1:1):[p[0]+v,p[1]+z]);
   const p=start.map(xy),q=end.map(xy);
   const desc=turn?(m===3?'Halve slag':v?'Naar links ↶':'Naar rechts ↷'):[v?Math.abs(v)+' naar '+(v>0?'rechts':'links'):'',z?Math.abs(z)+' '+(z>0?'omlaag':'omhoog'):''].filter(Boolean).join(' en ');
   const idx=turn?0:start.reduce((best,[x,y],j)=>x*v+y*z>start[best][0]*v+start[best][1]*z?j:best,0);
   const guide=turn?dot(0,145,5,'#c9314c'):v&&z
    ?arrow(...p[idx],...q[idx])
    :v?arrow(p[idx][0],79,q[idx][0],79):arrow(-88,p[idx][1],-88,q[idx][1]);
   return tx(0,20,desc,17,green)+grid(-132,35,12,10,22)+poly(p,ink,'#ddf1e9')+(sol?poly(q,blue,'#e1f3ff88'):'')+guide+(h?dot(...p[idx],4,green)+dot(...q[idx],4,green):'')
  });
  if(t==='midCells'||t==='midPoints'){
   const points=t==='midPoints',x0=53,y0=268,unit=39;
   const symbol=(j,x,y,c)=>[dot(x,y,9,c),poly([[x-10,y+8],[x,y-10],[x+10,y+8]],c),rect(x-9,y-9,18,18,0,c),line(x-8,y-8,x+8,y+8,c,3)+line(x-8,y+8,x+8,y-8,c,3)][j];
   let s=grid(x0,y0-unit*6,6,6,unit);
   if(points)s+=arrow(x0,y0,318,y0)+arrow(x0,y0,x0,9);
   s+=repeat(points?7:6,j=>tx(x0+(points?j:j+.5)*unit,294,points?j:'ABCDEF'[j],17)+tx(28,y0-(points?j:j+.5)*unit+5,points?j:j+1,17));
   return svg(304,s+a.map(([u,v],j)=>{
    const x=x0+(u+(points?1:.5))*unit,y=y0-(v+(points?1:.5))*unit,cy=56+j*65;
    const label=points?'ABCD'[j]:'',ans=points?'('+(u+1)+', '+(v+1)+')':'ABCDEF'[u]+(v+1);
    const example=h&&!j,col=example?green:m?blue:ink;
    return (!m||sol||example?(points?dot(x,y,5,col)+tx(x+13,y-8,label,17,col):symbol(j,x,y,col)):'')+(points?tx(405,cy+6,label,20):symbol(j,405,cy,ink))+(m?tx(518,cy+6,ans,19):blank(518,cy+12,135,example||sol?ans:''))
   }).join(''))
  }
  if(t==='midBuild')return pair(234,i=>{
   const map=a[i],l=m?37:45,left=90-(m+2)*l/2;
   let s=blockBuildSVG(map,i,true).replace('<svg ','<svg x="-166" y="0" width="172" height="170" ');
   s+=grid(left,48,m+2,2,l)+arrow(90,169,90,145);
   map.forEach((row,y)=>row.forEach((k,x)=>{if(sol||h&&!x&&!y)s+=tx(left+(x+.5)*l,54+(y+.5)*l,k,19,h&&!x&&!y?ink:blue)}));
   return s+tx(-70,214,'Samen')+blank(9,220,68,sol?blockTotal(map):'')+tx(91,214,'blokken')
  });
  if(t==='midArea')return pair(256,i=>{
   const [w,b,rev]=a[i],l=30;
   const xy=([x,y])=>[(rev&&m!==2?1:-1)*(3-x)*l,159-y*l];
   const p=m===0?[[0,0],[w,0],[w,b-1],[w-2,b-1],[w-2,b],[0,b]]:m===1?[[0,0],[w,0],[w,b-1],[w-1,b],[1,b],[0,b-1]]:[[0,0],[w,0],[w+1,b],[1,b]];
   const area=w*b-[2,1,0][m];
   let s=poly(p.map(xy),ink,'#c4e7de',2)+grid(-120,9,8,5,l)+poly(p.map(xy),ink,'none',1.8);
   if(m===2){
    if(h||sol)s+=line(...xy([1,0]),...xy([1,b]),green,2.4,'6 4');
    if(sol)s+=poly([[w,0],[w+1,b],[w+1,0]].map(xy),blue,'#b3d9fc')+arrow(...xy([.7,.5]),...xy([w+.5,.5]));
   }
   if(m===1&&(sol||h))s+=tx(0,182,sol?(area-1)+' hele + 2 halve':'2 halve = 1 heel hokje',15,green);
   if(m===0&&(sol||h))s+=tx(0,182,sol?(b-1)+' × '+w+' + '+(w-2):'Tel per rij.',15,green);
   return s+tx(-79,228,'Oppervlakte',16)+blank(17,233,62,sol?area:'')+tx(94,228,'hokjes',16)
  });
  if(t==='midScale')return pair(218,i=>{
   const l=21,f=m+2;
   const mapped=a[i].map(([x,y])=>[-28+x*l*f,43+y*l*f]);
   return grid(-153,43,4,4,l)+poly(a[i].map(([x,y])=>[-132+x*l,64+y*l]),ink,'#e6f4f0')+grid(-49,22,8,8,l)+(sol?poly(mapped,blue):'')+(h?dot(...mapped[0],4,green):'')
  });
  if(t==='midGrow'){
   const [k,d]=a;
   const row=repeat(4,j=>{
    const x=86+169*j;
    return rect(x-78,4,156,120)+tx(x,150,'Stap '+(j+1),16)+(!j||sol?repeat(k+j*d,i=>{
     const u=x-54+27*(i%5),y=29+32*Math.floor(i/5),c=j?blue:ink;
     return m?rect(u-9,y-9,18,18,1,c):dot(u,y,8,c)
    }):'')
   });
   return svg(222,row+blank(340,207,640,sol?'Er komen telkens '+d+' '+(m?(d===1?'vierkantje':'vierkantjes'):(d===1?'stip':'stippen'))+' bij.':h?'Er komen telkens  ..........  '+(m?'vierkantjes':'stippen')+' bij.':''))
  }
 }
 return {modes,model,prompt,draw}
}
