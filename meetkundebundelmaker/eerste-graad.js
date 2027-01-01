(() => {
 const ink='#203e58',blue='#0068b4',green='#117966',gray='#96adc1';
 const colors=['#d95454','#2880cf','#e9b019','#209369'],words=['rode','blauwe','gele','groene'];
 const shapes=['cirkel','vierkant','driehoek','rechthoek','bol','kubus','cilinder','balk'];
 const objectNames=['bal','dobbelsteen','blikje','doos'];
 const modes={
  juniorGrid:['sort','Rooster met twee kenmerken',['Vorm en grootte','Vorm en kleur','Welke vorm hoort links?','Vormen en kleurcodes aanvullen'],'Teken in elk vak de juiste vorm. Kijk links voor de vorm en bovenaan voor de grootte.','Eén vakje voordoen'],
  juniorSort:['sort','Plat of ruimtelijk?',['6 tekeningen','6 tekeningen · vormen benoemen','4 tekeningen','6 tekeningen · voorwerpen benoemen'],'Schrijf elk nummer bij de juiste groep.','Eén nummer voordoen'],
  juniorSet:['sort','Groepjes zoeken',['Vorm','Vorm en kleur','Grootte','Vorm en grootte'],'',''],
  juniorLines:['lines','Overtrekken en zelf tekenen',['Rechte lijnen','Gebogen lijnen','Gebroken lijnen','Door elkaar'],'Trek de stippellijnen over. Teken elke lijn ernaast na.','Startpunten tonen'],
  juniorCorners:['angles','Hoeken ontdekken',['Hoeken aanduiden','Aanduiden en tellen','Kruisjes in de hoeken','Boogjes in de hoeken'],'Zet een stip op elk hoekpunt.','Eén aanduiding voordoen'],
  juniorArms:['angles','Hoekpunt en benen',['Aanduiden','Benoemen','Hoekpunt, benen en boogje'],'Zet een rode stip op het hoekpunt. Trek beide benen over in het blauw.',''],
  juniorHalf:['mirror','Maak de figuur heel',['Verticale spiegelas','Horizontale spiegelas'],'Teken de andere helft van elke figuur. De stippellijn is de spiegelas.','Hulppunten tonen']
 };
 const openAnswer=t=>['formLArea','formDissect','formTriangleCheck','formMeter','formWalk','formAnglePlan','formRecipe','formGridLines','formRay','formIso','formTriMarks','formCapacity','formCompass','formEstimate','formSplitAngle','formDice','formPoints','formFace','formLetters','formMeasure','upperNested','juniorPuzzle','juniorFamily','midSides','midRule','upperDefine','upperRead','midTriangle','midQuad','midGrow','midCircle','midParts','upperAngle','upperWhy','upperMake','upperFinish','upperResize','upperWrap'].includes(t);
 const owns=t=>Object.hasOwn(modes,t);
 const pick=(a,k)=>{a=a.slice();return Array.from({length:k},()=>a.splice(n(0,a.length-1),1)[0])};
 const line=(x,y,u,v,col=ink,w=2,d='')=>`<line x1="${x}" y1="${y}" x2="${u}" y2="${v}" stroke="${col}" stroke-width="${w}" stroke-dasharray="${d}"/>`;
 const dot=(x,y,r=4,c=blue)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`;
 const tx=(x,y,s,size=17,col=ink)=>`<text x="${x}" y="${y}" font-family="Arial,sans-serif" font-size="${size}" fill="${col}" text-anchor="middle">${s}</text>`;
 const rect=(x,y,w,h,r=7,c=gray)=>`<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" stroke="${c}" stroke-width="1.5" fill="none"/>`;
 const svg=(h,s)=>`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 680 ${h}" width="680" height="${h}">${s}</svg>`;
 const repeat=(k,fn)=>Array.from({length:k},(_,i)=>fn(i)).join('');

 function shape(t,x,y,size,fill='white',stroke=ink){
  if(t>=4)return meetPrent(['bal','dobbelsteen','blikje','doos'][t-4],x,y,size*1.16);
  const body=[
   '<circle r="23"/>','<rect x="-20" y="-20" width="40" height="40"/>','<path d="M0 -23 L25 20 H-25 Z"/>','<rect x="-27" y="-16" width="54" height="32"/>',
  ][t];
  return `<g transform="translate(${x} ${y}) scale(${size/50})" fill="${fill}" stroke="${stroke}" stroke-width="2.1" stroke-linejoin="round">${body}</g>`
 }
 const halves=[
 [[0,0],[4,3],[3,3],[3,6],[0,6]],
 [[0,1],[1,0],[3,0],[4,1],[4,3],[0,6]],
 [[0,0],[3,3],[1,3],[4,5],[1,5],[1,6],[0,6]],
 [[0,0],[2,2],[2,4],[3,5],[3,6],[0,5]],
 [[0,2],[2,0],[4,0],[3,3],[4,6],[2,6],[0,4]],
 [[0,0],[1,2],[4,2],[2,4],[3,6],[0,5]],
 [[0,1],[3,1],[3,3],[4,3],[2,6],[0,6]],
 [[0,0],[4,2],[2,2],[3,4],[1,4],[1,6],[0,6]]
 ];
 function model(t,m){
  if(upper.modes[t])return upper.model(t,m);
  if(work.modes[t])return work.model(t,m);
  if(extra.modes[t])return extra.model(t,m);
  if(middle.modes[t])return middle.model(t,m);
  const a=pick([0,1,2,3],3),b=pick([0,1,2,3],3);
  switch(t){
   case 'juniorGrid':return [a,m?b:pick([0,1,2],3)];
   case 'juniorSort':if(m===2){const k=n(1,3);return [pick([0,4,k,k+4],4)]}return [pick([...a,...b.map(x=>x+4)],6)];
   case 'juniorSet':{
    if(m>=2){
     const big=n(0,1);
     return [[a[0],big],pick(a.flatMap(v=>[0,1,2,3].map(i=>[v,b[i%3],i%2])),12)]
    }
    const goal=[a[0],b[0]],other=a.slice(1).flatMap(x=>b.map(y=>[x,y]));
    const all=[goal,m?goal:[a[0],b[1]],m?goal:[a[0],b[2]],[a[1],b[0]],[a[2],b[0]],...pick(other,5),...(m?[[a[0],b[1]],[a[0],b[2]]]:other.slice(1,3))];
    if(n(0,1))all[9]=goal;
    return [goal,pick(all,12)]
   }
   case 'juniorLines':return [m===3?pick([0,1,2],3):[m,m,m],pick([0,1,2,3,4,5],3)];
   case 'juniorCorners':return [pick([0,1,2,3,4,5],4)];
   case 'juniorArms':return [pick([0,1,2,3,4,5],m===1?2:3)];
   case 'juniorHalf':return [pick(halves,2)];
  }
 }
 function prompt(ex){
  if(upper.modes[ex.type])return upper.prompt(ex);
  if(work.modes[ex.type])return work.prompt(ex);
  if(extra.modes[ex.type])return extra.prompt(ex);
  if(middle.modes[ex.type])return middle.prompt(ex);
  const {type:t,mode:m,data:[a]}=ex;
  if(t==='juniorGrid'&&m===3)return 'Teken links van elke rij de vorm zonder kleur. Geef boven elke kolom de drie kleuren aan, van buiten naar binnen.';
  if(t==='juniorGrid'&&m===2)return 'Kijk naar de gekleurde figuren in elke rij. Teken de vorm zonder kleur in het lege vak links.';
  if(t==='juniorGrid'&&m)return 'Teken in elk vak de juiste vorm. Kijk links voor de vorm en bovenaan voor de kleur.';
  if(t==='juniorSort'&&m===1)return 'Schrijf onder elke tekening de naam van de vlakke figuur of de ruimtefiguur. Schrijf daarna de nummers bij de juiste groep.';
  if(t==='juniorSort'&&m===3)return 'Schrijf onder elke tekening de naam van de vlakke figuur of het voorwerp. Schrijf daarna de nummers bij de juiste groep.';
  if(t==='juniorSet')return 'Omkring alle '+(m>=2?(a[1]?'grote ':'kleine '):m?words[a[1]]+' ':'')+(m===2?'figuren':['cirkels','vierkanten','driehoeken','rechthoeken die geen vierkant zijn'][a[0]])+'.';
  if(t==='juniorCorners'&&m===3)return 'Teken in elke hoek een boogje. Laat figuren zonder hoeken leeg.';
  if(t==='juniorCorners'&&m===2)return 'Zet in elke hoek een kruisje. Laat figuren zonder hoeken leeg.';
  if(t==='juniorCorners'&&m)return 'Zet een stip op elk hoekpunt. Schrijf het aantal hoeken onder elke figuur.';
  if(t==='juniorArms'&&m===2)return 'Zet een rode stip op het hoekpunt. Trek beide benen groen over. Teken een blauw boogje tussen de benen.';
  if(t==='juniorArms'&&m)return 'Schrijf bij de pijlen het juiste woord. Kies uit hoekpunt en been.';
  return modes[t][3]
 }
 function draw(ex,sol){
  if(upper.modes[ex.type])return upper.draw(ex,sol);
  if(work.modes[ex.type])return work.draw(ex,sol);
  if(extra.modes[ex.type])return extra.draw(ex,sol);
  if(middle.modes[ex.type])return middle.draw(ex,sol);
  const {type:t,mode:m,help:h,data:[a,b]}=ex;
  let s='';
  if(t==='juniorGrid'){
   const cx=i=>225+144*i,cy=i=>85+65*i;
   if(m===3)return svg(349,repeat(4,i=>repeat(4,j=>{
    const x=103+158*j,y=44+86*i;
    const frame=rect(x-79,y-43,158,86,0,gray);
    if(!i&&!j)return frame;
    const palette=l=>colors[b[(j-1+l)%3]];
    if(!i)return frame+repeat(3,l=>dot(x+34*(l-1),y,12,sol||h&&j===1?palette(l):'white')+rect(x+34*(l-1)-14,y-14,28,28,14,gray));
    if(!j)return frame+(sol||h&&i===1?shape(a[i-1],x,y,55,'white',h&&i===1?ink:blue):'');
    return frame+repeat(3,l=>shape(a[i-1],x,y,65-21*l,palette(l)));
   })));
   s=rect(38,3,548,245)+repeat(3,i=>line(cx(i)-72,3,cx(i)-72,248,gray,1.3)+line(38,cy(i)-32,586,cy(i)-32,gray,1.3)
    +(m?dot(cx(i),28,13,colors[b[i]]):tx(cx(i),34,['klein','middelgroot','groot'][b[i]]))
    +(m===2
       ? ((sol||h&&i===0?shape(a[i],95,cy(i),34,'white',h&&i===0?ink:blue):'')+repeat(3,j=>shape(a[i],cx(j),cy(i),39,colors[b[j]])))
       : shape(a[i],95,cy(i),34)+repeat(3,j=>sol||h&&!i&&!j?shape(a[i],cx(j),cy(i),m?39:[18,33,50][b[j]],m?colors[b[j]]:'white',!i&&!j&&h?ink:blue):'')));
   return svg(253,'<g transform="translate(28 0)">'+s+'</g>')
  }
  if(t==='juniorSort'){
   const benoemen=m===1||m===3,cols=benoemen?3:a.length,step=660/cols,top=benoemen?292:107;
   s=a.map((v,i)=>{
    const x=10+step*(i%cols)+step/2,y=43+Math.floor(i/cols)*142;
    return shape(v,x,y,53)+dot(x-40,y-24,12,'#e1f3ee')+tx(x-40,y-19,i+1,15)+(benoemen?line(x-92,y+77,x+92,y+77,gray,1.6)+tx(x,y+70,sol?(m===3&&v>=4?objectNames[v-4]:shapes[v]):'',18,blue):'')
   }).join('');
   return svg(top+87,s+repeat(2,k=>{
    const x=175+k*330;let nums=a.map((v,i)=>+(v>=4)===k?i+1:null).filter(Boolean);
    const start=x-(nums.length-1)*41;return rect(x-155,top,310,81)+tx(x,top+24,['Vlakke figuren',m===3?'Voorwerpen':'Ruimtefiguren'][k])+repeat(nums.length,j=>line(start-25+j*82,top+68,start+25+j*82,top+68,gray,1.6)+tx(start+j*82,top+61,sol||h&&nums[j]===1?nums[j]:'',21,h&&nums[j]===1?ink:blue))
   }))
  }
  if(t==='juniorSet'){
   return svg(158,b.map(([v,c,big],i)=>{
    const x=65+i%6*110,y=44+Math.floor(i/6)*70;
    const match=(m===2||v===a[0])&&(!m||(m===1?c:big)===a[1]);
    return shape(v,x,y,m<2?36:big?45:21,colors[c])+(sol&&match?`<ellipse cx="${x}" cy="${y}" rx="39" ry="31" fill="none" stroke="${blue}" stroke-width="3"/>`:'')
   }).join(''))
  }
  if(t==='juniorLines'){
   return svg(212,a.map((v,i)=>{
    const y=38+i*69,q=b[i],dy=(q%2?1:-1)*(12+q*2);
    const d=['M0 '+dy+' L232 '+(-dy),'M0 0 Q58 '+(2*dy)+' 116 0 T232 0','M0 0 L58 '+dy+' 116 '+(-dy)+' 174 '+dy+' 232 0'][v];
    const path=(x,stroke,dash)=>`<path d="${d}" transform="translate(${x},${y})" stroke="${stroke}" stroke-width="3" stroke-linejoin="round" stroke-dasharray="${dash}" stroke-linecap="round" fill="none"/>`;
    return rect(10,y-32,300,63)+rect(369,y-32,300,63)+tx(340,y+6,'→',25,green)+path(44,sol?blue:ink,sol?'':'2 7')+(sol?path(403,blue,''):'')+(h?dot(403,y+(v?0:dy),4,green):'')
   }).join(''))
  }
  if(t==='juniorCorners'){
   const corners=[[],[[-48,36],[0,-39],[48,36]],[[-46,-32],[46,-32],[46,32],[-46,32]],[[0,-42],[46,-8],[31,39],[-31,39],[-46,-8]],[[-47,-35],[0,-35],[0,0],[47,0],[47,35],[-47,35]],[[-50,35],[-28,-35],[42,-35],[50,35]]];
   let done=false;
   return svg(m===1?166:108,a.map((v,i)=>{
    const x=85+170*i,pts=corners[v].map(([u,y])=>[u+x,53+y]);
    return (v?`<polygon points="${pts.join(' ')}" fill="#eef8f7" stroke="${ink}" stroke-width="2.4"/>`:`<circle cx="${x}" cy="53" r="41" fill="#eef8f7" stroke="${ink}" stroke-width="2.4"/>`)+pts.map(([u,y],k)=>{
     const example=h&&!done;
     if(!example&&!sol)return '';
     done=true;
     const color=example?green:blue;
     if(m<2)return dot(u,y,5,color);
     const [a,b]=pts[(k+pts.length-1)%pts.length], [c,d]=pts[(k+1)%pts.length];
     const l=Math.hypot(a-u,b-y),r=Math.hypot(c-u,d-y);
     if(m===3){
      // De punten lopen in wijzerzin. Bij een inspringende hoek hoort de grote boog.
      const large=(a-u)*(d-y)-(b-y)*(c-u)>0?1:0;
      const radius=13;
      return `<path d="M${u+radius*(a-u)/l} ${y+radius*(b-y)/l} A13 13 0 ${large} 0 ${u+radius*(c-u)/r} ${y+radius*(d-y)/r}" stroke="${color}" stroke-width="2.2" fill="none"/>`;
     }
     const shift=((a-u)*(d-y)-(b-y)*(c-u)>0?-1:1)*9*l*r/Math.abs((a-u)*(d-y)-(b-y)*(c-u));
     const X=u+shift*((a-u)/l+(c-u)/r),Y=y+shift*((b-y)/l+(d-y)/r);
     return line(X-4,Y-4,X+4,Y+4,color,2)+line(X-4,Y+4,X+4,Y-4,color,2)
    }).join('')+(m===1?rect(x-25,114,50,42)+tx(x,142,sol?pts.length:'',21,blue):'')
   }).join(''))
  }
  if(t==='juniorArms'){
   return svg(m===1?245:143,a.map((q,i)=>{
    const x=m===1?170+340*i:112+228*i,y=m===1?114:70,dx=q%2?-1:1;
    const u=x-dx*46,v=x+dx*(q<2?54:q<4?-46:-82),end=x+dx*(q>=4?40:57);
    const points=[[v,y-51],[u,y],[end,y+46]];
    let pic=`<polyline points="${points.join(' ')}" stroke="${sol&&!m?blue:ink}" stroke-width="3.3" fill="none" stroke-linecap="round"/>`;
    if(m===2){
     const at=(px,dy)=>{const k=25/Math.hypot(px-u,dy);return [u+k*(px-u),y+k*dy].join(' ')};
     return sol?pic.replace(ink,green)+dot(u,y,5,'#cb3030')+`<path d="M${at(v,-51)} A25 25 0 0 ${dx>0?1:0} ${at(end,46)}" fill="none" stroke="${blue}" stroke-width="2.5"/>`:pic
    }
    if(!m)return pic+(sol?dot(u,y,6,'#cb3030'):'');
    const arrow=(x1,y1,x2,y2)=>{
     const rot=Math.atan2(y2-y1,x2-x1)*180/Math.PI;
     return line(x1,y1,x2,y2,green,1.8)+`<path d="M0 0 L-9 -4 V4Z" fill="${green}" transform="translate(${x2} ${y2}) rotate(${rot})"/>`
    };
    return pic+arrow(x+dx*20,39,(u+v)/2,y-31)+arrow(x-dx*64,195,u-dx*4,y+4)+arrow(x+dx*95,195,(u+end)/2,y+29)
     +line(x-75,33,x+75,33,gray)+tx(x,27,sol?'been':'',17,blue)+repeat(2,k=>{
      const cx=x+(k?98:-63)*dx,half=k?53:86;
      return line(cx-half,232,cx+half,232,gray)+tx(cx,226,sol?(k?'been':'hoekpunt'):'',17,blue)
     })
   }).join(''))
  }
  if(t==='juniorHalf'){
   return svg(m?260:220,a.map((points,i)=>{
    const x=170+i*340,y=m?130:110,step=m?23:26,w=(m?4:5)*step,l=(m?5:4)*step;
    const coords=(side)=>points.map(([u,v])=>m?[x+(v-3)*step,y+side*u*step]:[x+side*u*step,y+(v-3)*step]);
    const path=(side,col)=>`<polyline points="${coords(side).join(' ')}" stroke="${col}" stroke-width="3.3" stroke-linejoin="round" fill="none"/>`;
    return repeat(2*w/step+1,j=>line(x-w+j*step,y-l,x-w+j*step,y+l,'#b3c9d6',1))+repeat(2*l/step+1,j=>line(x-w,y-l+j*step,x+w,y-l+j*step,'#b3c9d6',1))
    +(m?line(x-w,y,x+w,y,'#b03650',2.4,'7 4'):line(x,y-l,x,y+l,'#b03650',2.4,'7 4'))+path(-1,ink)+(sol?path(1,blue):'')+(h?coords(1).slice(1,-1).map(([xx,yy])=>dot(xx,yy,3.8,green)).join(''):'')
   }).join(''))
  }
 }
 const tab=document.createElement('button');tab.className='tab';tab.dataset.tab='sort';tab.textContent='Sorteren';
 $('#tabs').prepend(tab);
 const panel=document.createElement('div');panel.className='tab-panel';panel.dataset.panel='sort';
 $('.tab-panel').before(panel);
 if(location.hash==='#sorteren'){$('.tab.active')?.classList.remove('active');tab.classList.add('active')}
 const options=t=>{
  const box=$('#count-'+t).closest('.group');
  return {mode:+box.dataset.mode,help:!!box.querySelector('[type=checkbox]')?.checked}
 };
 function create(type,setting){
  const {mode,help}=setting||options(type);
  return {id:uid(),type,mode,help,data:model(type,mode)}
 }
 const tips={space:'Volg de route eerst met je vinger. Tel hoeveel vakjes je in dezelfde richting opschuift.',sort:'Laat een kind een echte bal en een cirkel op papier vergelijken. Wat kan je laten rollen?',lines:'Maak eerst een lijn met een touwtje. Leg het recht of buig het.',angles:'Laat met twee strookjes papier een hoek maken. Houd één uiteinde samen en beweeg het andere.',mirror:'Zet een spiegeltje rechtop op de stippellijn. Kijk eerst wat er aan de andere kant verschijnt.',similarity:'Knip twee figuren uit en leg ze op elkaar. Probeer ook te schuiven, te draaien en om te keren.'};
 const upper=meetDerde({ink,green,blue,gray,line,tx,dot,rect,svg,pick,repeat});
 const work=meetWerkvormen({ink,green,blue,gray,line,tx,dot,rect,svg,pick,repeat,shape});
 const extra=meetAanvulling({ink,green,blue,gray,line,tx,dot,rect,svg,pick,repeat});
 const middle=meetTweede({ink,green,blue,gray,line,tx,dot,rect,svg,pick,repeat});
 const grades=[['1',tips,{...modes}],['2',{
  flat:'Gebruik de rechte hoek van je geodriehoek om elke hoek te controleren. Meet de zijden met je lat.',
  position:'Leg eerst een pion in een vak. Verplaats die dan naar een snijpunt. Wat is het verschil?',
  motion:'Trek de figuur over op doorzichtig papier en beweeg het papier. Houd bij het draaien het draaipunt vast.',
  circles:'Meet de opening van de passer van punt tot potlood. Druk af op ware grootte en controleer de lijn van 5 cm.',
  mirror:'Vouw de figuur langs de getekende as. Vallen de twee helften precies op elkaar?',
  area:'Tel de gekleurde hokjes rij per rij. Zie je ook halve hokjes? Neem er dan telkens twee samen.',
  similarity:'Vergelijk telkens dezelfde zijde op het kleine en op het grote rooster.',
  blocks:'Bouw de stapels na met blokjes. Kijk van bovenaf voor je het bouwplan invult.',
  patterns:'Laat een klasgenoot de volgende stap tekenen met jouw groeiregel.'
 },{...middle.modes}],['3',{...upper.tips},{...upper.modes}]];
 for(const [type,def] of Object.entries({...extra.modes,...work.modes})){
  const [,info,catalog]=grades[Number(def[5][0])-1];
  catalog[type]=def;
  info[def[0]]??=({perimeter:'Laat een kind met een vinger langs de rand gaan. Begin bij een hoekpunt en stop zodra je daar weer bent. Tel elke zijde één keer mee.',lines:'Leg de nul van de meetlat op het beginpunt van het lijnstuk. Lees bij het eindpunt eerst de centimeters en dan de extra millimeters af.',patterns:'Laat de kinderen het stukje dat zich herhaalt omringen en hardop zeggen voor ze verder tekenen.',solids:'Wijs bij een voorwerp het platte vlak aan. Hoe ziet dat vlak eruit?',angles:'Vergelijk de opening van de hoeken, ook als de benen niet even lang zijn.',flat:'Gebruik de zeven stukken van een tangram. Draai of keer een stuk tot het past.',views:'Bekijk je klas van bovenaf. Teken het bord eerst en hou het plan in dezelfde richting.',motion:'Leg de figuur na met papier. Probeer te schuiven, draaien of om te keren.',sort:'Zoek samen een voorbeeld dat de uitspraak weerlegt.',area:'Verbind het middelpunt met alle hoekpunten.'})[def[0]];
 }
 Object.assign(modes,...grades.map(g=>g[2]));
 for(const [level,info,catalog] of grades)for(const [key,tip] of Object.entries(info)){
  const container=$('[data-panel="'+key+'"]');
  const start=document.createElement('div');start.className='junior-options';
  start.dataset.level=level;container.prepend(start);
  for(const [type,[category,label,choices,,help]] of Object.entries(catalog)){
   if(category!==key)continue;
   const box=document.createElement('div');box.className='group exercise-picker junior-picker';
   box.dataset.scope=catalog[type][5]||"";
   box.innerHTML=`<div class="group-title" role="button" aria-expanded="false" tabindex="0">${label}</div><div class="junior-settings">

    ${help?'<label class="junior-check"><input type="checkbox">'+help+'</label>':''}
    <div class="junior-demo"><strong>Voorbeeld met oplossing</strong><p></p><div></div><button type="button">Vergroot voorbeeld</button></div>
    <label class="junior-qty">Aantal ${type==='juniorHalf'?'rijen van 2':'opdrachten'}<input type="number" min="1" max="10" value="0" id="count-${type}"></label></div>`;
   start.append(box);
   const head=box.firstElementChild,qty=box.querySelector('[type=number]'),demo=box.querySelector('.junior-demo');
   let sample;
   const refresh=()=>{
    const opt=options(type);
    qty.max=({upperSolid:[6,10],upperWrap:[4,10],formMeasure:[10,5],formFace:[6,6],formOnce:[10,10,10],formBlock:[10,10],upperNet:[8,8,10],juniorPuzzle:[10,10]})[type]?.[opt.mode]||10;
    if(+qty.value>+qty.max)qty.value=qty.max;
    box.querySelectorAll('.jr-modes button').forEach(el=>el.setAttribute('aria-pressed',String(+el.dataset.mode===opt.mode)));
    if(!sample||sample.mode!==opt.mode)sample=create(type,opt);
    sample.help=opt.help;
    demo.querySelector('p').textContent=prompt(sample);
    demo.querySelector('strong').textContent=openAnswer(type)?'Een mogelijke oplossing':'Voorbeeld met oplossing';
    const showAid=sample.help;
    if(showAid)demo.querySelector('strong').textContent='Voorbeeld met hulp';
    demo.querySelector('div').innerHTML=draw(sample,!showAid);
    demo.querySelector('button').textContent=showAid?'Bekijk oefening en oplossing':'Vergroot voorbeeld';
   };
   box.dataset.mode=type==='juniorSort'?'2':'0';
   const buttons=document.createElement('div');buttons.className='jr-modes';
   buttons.setAttribute('role','group');buttons.setAttribute('aria-label','Wat wil je oefenen?');
   for(const [i,label] of choices.entries()){
    const btn=document.createElement('button');btn.type='button';btn.textContent=label;btn.dataset.mode=i;
    btn.onclick=()=>{box.dataset.mode=i;refresh()};buttons.append(btn);
   }
   if(type==='juniorSort')buttons.prepend(buttons.lastChild);

   box.querySelector('.junior-settings').prepend(buttons);
   const toggle=()=>{
    const on=box.classList.toggle('selected');head.setAttribute('aria-expanded',String(on));qty.value=on?1:0;
    if(on)refresh()
   };
   head.onclick=toggle;head.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();toggle()}};
   box.onchange=e=>{if(e.target===qty)qty.value=Math.min(+qty.max,Math.max(1,Math.floor(+qty.value)));else refresh()};
   demo.querySelector('button').onclick=()=>{
    const d=document.createElement('dialog');d.className='junior-dialog';
    d.innerHTML=`<form method="dialog"><strong>${label}</strong><button>Sluiten</button></form><p>${prompt(sample)}</p>${draw(sample,false)}<strong>${openAnswer(type)?'Mogelijke oplossing':'Oplossing'}</strong>${draw(sample,true)}`;
    d.onclose=()=>d.remove();document.body.append(d);d.showModal()
   };
   $('#addType').add(new Option(label,type))
  }
  if(tip)start.dataset.tip=tip;
 }
 const prevMake=make,prevKey=exerciseKey,prevDesired=desired,prevTitle=titleFor,prevRender=renderEx,prevBind=bindEdit;
 make=function(type,forced={}){return owns(type)?create(type,forced.mode!==undefined?forced:undefined):prevMake(type,forced)};
 const eerdereUniekeOefening=makeUnique;
 makeUnique=function(type,forced={},existing=state.exercises){
  if(type==='juniorPlan'){
   const {mode,help}=forced.mode===undefined?options(type):forced;
   return {id:uid(),type,mode,help,data:extra.volgendPlan(existing,forced.data?.[0])};
  }
  if(type!=='formPlot')return eerdereUniekeOefening(type,forced,existing);
  const instelling=forced.mode===undefined?options(type):forced;
  if(instelling.mode>=3)return eerdereUniekeOefening(type,forced,existing);
  return {id:uid(),type,mode:instelling.mode,help:instelling.help,data:work.volgendeTekening(existing,forced.data?.[0])};
 };
 exerciseKey=ex=>owns(ex.type)?JSON.stringify([ex.type,ex.mode,ex.data]):prevKey(ex);
 titleFor=t=>owns(t)?modes[t][1]:prevTitle(t);
 desired=function(){
  const out=prevDesired();
  for(const t of Object.keys(modes)){
   const qty=Math.min(10,Math.floor(+$('#count-'+t).value));
   for(let i=0;i<qty;i++){
    const ex=makeUnique(t,options(t),state.exercises.concat(out));if(ex)out.push(ex)
   }
  }
  return out
 };
 renderEx=function(ex,index){
  if(!owns(ex.type))return prevRender(ex,index);
  const number=meetkundeAssignmentGroups().findIndex(g=>g.includes(ex))+1;
  return `<section class="exercise junior-task" data-id="${ex.id}"><div class="editbar no-print">
   <button data-act="up" title="Omhoog">↑</button><button data-act="down" title="Omlaag">↓</button><button data-act="replace" title="Vernieuwen">↻</button><button data-act="addsame">+ Oefening</button><button data-act="delete" title="Wissen">×</button></div>
   <h3>${number||index+1}. ${titleFor(ex.type)}${state.solutionMode&&openAnswer(ex.type)?' · Mogelijke oplossing':''}</h3><p class="prompt" contenteditable="${!state.solutionMode}">${escapeHtml(ex.zin||prompt(ex))}</p>${draw(ex,state.solutionMode)}</section>`
 };
 bindEdit=function(){
  prevBind();
  for(const section of $$('#pages .junior-task')){
   const ex=state.exercises.find(e=>e.id===section.dataset.id);
   if(!ex)continue;
   const p=section.querySelector('.prompt');p.oninput=()=>ex.zin=p.textContent;
   for(const action of ['replace','addsame'])section.querySelector('[data-act="'+action+'"]').onclick=()=>{
    const fresh=makeUnique(ex.type,ex,state.exercises);if(!fresh)return;
    if(ex.zin&&prompt(ex)===prompt(fresh))fresh.zin=ex.zin;
    const i=state.exercises.indexOf(ex);
    if(action==='replace')state.exercises.splice(i,1,fresh);else state.exercises.splice(i+1,0,fresh);
    render()
   }
  }
 };
})();
