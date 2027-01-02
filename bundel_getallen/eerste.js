document.addEventListener('DOMContentLoaded',()=>{
 const $=s=>document.querySelector(s), sheet=$('#sheet'),side=$('.sidebar');
 const sets={
  'Tellen':[
   ['tel','Verspreide figuren tellen','Tel de figuren. Schrijf het aantal op.','Tel elke figuur één keer. Een leeg vak betekent nul.'],
   ['veld','Getalbeeld herkennen','Hoeveel vakjes zijn gevuld? Schrijf het getal op.','Een volle rij telt vijf vakjes.'],
   ['teken','Zelf tekenen op een tienveld','Teken het juiste aantal stippen in het tienveld.','Vul eerst de bovenste rij van links naar rechts.']],
  'Vergelijken':[
   ['paar','Eén voor één verbinden','Schrijf bij elke rij hoeveel figuren je telt. Verbind één voor één. Zet een kruisje bij de grootste groep.','Iedere figuur krijgt één partner. In de langste rij blijven figuren over.'],
   ['bij','Evenveel bijtekenen','Teken onderaan verder tot je evenveel figuren hebt als bovenaan.','Kijk waar onder een figuur nog een plaats leeg is.'],
   ['weg','Doorstrepen tot evenveel','Streep onderaan figuren door tot er evenveel overblijven als bovenaan.','Vergelijk per twee. Streep alleen de extra figuren door.'],
   ['beeld','Gelijke of ongelijke beelden','Tel beide groepen. Schrijf de aantallen op en vul = of ≠ in.','Evenveel schrijf je met =. Niet evenveel schrijf je met ≠.'],
   ['beeldvgl','Groepen vergelijken met <, > of =','Tel beide groepen. Schrijf de aantallen op en vul <, > of = in.','Tel de figuren in elke groep. De open kant wijst naar de groep met de meeste figuren.'],
   ['gelijk','Gelijke of ongelijke getallen','Vul = of ≠ in tussen de getallen.','Vergelijk de getallen. Zijn ze verschillend? Schrijf dan ≠.'],
   ['tekenvgl','Kleiner, groter of gelijk','Schrijf <, > of = tussen de getallen.','De open kant wijst naar het grootste getal.']],
  'Bundelen':[
   ['bundel','Groepjes van tien maken','Omring telkens tien figuren. Noteer de tientallen en de eenheden en schrijf het getal.','Tien eenheden vormen één tiental. Schrijf de losse eenheden bij E.'],
   ['beschrijf','Van groepjes naar T en E','Omring groepjes van tien. Vul het schema en de zin aan.','T staat voor tientallen en E voor eenheden. In 34 zitten 3 tientallen en 4 eenheden.'],
   ['lager','Terug naar het vorige tiental','Hoeveel moet er weg? Vul aan tot het vorige tiental.','Neem de losse eenheden weg. De tientallen blijven over.']],
  'Turven':[
   ['soort','Turven per soort','Turf per soort. Schrijf er telkens het aantal naast.','De vijfde streep gaat schuin door de eerste vier. Begin daarna een nieuw groepje.'],
   ['leesturf','Turven lezen','Tel de turven. Schrijf het aantal in het vak.','Tel de groepjes van vijf en daarna de losse streepjes.'],
   ['turven','Zelf turven','Stel elk getal voor met turven.','Zet vier streepjes naast elkaar. Trek de vijfde er schuin door.']],
  'Onder nul':[
   ['lift','Verdieping aflezen','Op welke verdieping stopt de lift? Schrijf het getal met het juiste teken.','Het gelijkvloers is verdieping 0. Tel vanaf daar naar beneden tot aan de donkere liftkooi.'],
   ['temp','Temperatuur aflezen','Lees de thermometer af. Noteer de temperatuur met °C.','Elk streepje is één graad. Onder nul schrijf je een minteken.'],
   ['kou','Extra · Twee temperaturen vergelijken','Lees beide thermometers af. Vul de temperaturen en <, > of = in.','Hoe hoger de vloeistof staat, hoe warmer het is.']],
  'Verzamelingen':[
   ['zoek','Extra · Figuren omringen','Omring alle figuren met het gevraagde kenmerk.','Let op de vorm of op de grootte.'],
   ['kenmerk','Extra · Kenmerk kiezen','Wat hebben de omringde figuren gemeen? Omring het juiste kenmerk.','Kijk wat bij alle omringde figuren hetzelfde is.'],
   ['deel','Verzameling en deelverzameling','Geef de grote en de kleine verzameling elk een naam.','De kleine kring bevat een deel van de grote verzameling.']]
 };
 const list=n=>Array.from({length:n},(_,i)=>i),rand=(l,h)=>l+Math.floor(Math.random()*(h-l+1)),pick=a=>a[rand(0,a.length-1)];
 function shuffle(a){for(let i=a.length-1;i>0;i--){let j=rand(0,i);[a[i],a[j]]=[a[j],a[i]]}return a}
 const fmt=n=>String(n).replace('-','−'), blue='#0465ac', ink='#24475c';
 const svg=(w,h,s)=>`<svg viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" xmlns="http://www.w3.org/2000/svg" fill="none" stroke="${ink}" stroke-width="1.6" stroke-linecap="round">${s}</svg>`;
 const path=(d,c=ink)=>`<path d="${d}" stroke="${c}"/>`;
 const text=(x,y,t,c=ink,size=15)=>`<text x="${x}" y="${y}" fill="${c}" stroke="none" font-family="Arial" font-size="${size}" text-anchor="middle">${t}</text>`;
 const shape=(x,y,k=0,r=7,c=ink)=>`<g stroke="${c}" transform="translate(${x} ${y})">${k===0?`<circle r="${r}"/>`:k===1?`<rect x="${-r}" y="${-r}" width="${2*r}" height="${2*r}"/>`:`<path d="M0 -${r+1} L${r} ${r} H-${r} Z"/>`}</g>`;
 const sol=s=>`<g class="j-sol">${s}</g>`;
 const box=(v,w=48)=>`<span class="j-box" style="width:${w}px"><span class="j-sol">${v}</span></span>`;
 const row=(...v)=>`<div class="j-row">${v.join(' ')}</div>`;
 const many=(n,fn)=>list(n).map(fn).join('');
 const field=(n,draw,structure=5)=>svg(202,82,many(10,i=>{
  const col=i%5,line=Math.floor(i/5),x=1+col*40,y=1+line*40;
  const rank=structure===2?2*col+line:i;
  const dot=`<circle cx="${x+20}" cy="${y+20}" r="11" stroke="none" fill="${draw?blue:ink}"/>`;
  return `<rect x="${x}" y="${y}" width="40" height="40" stroke="#7595ab"/>`+(rank<n?(draw?sol(dot):dot):'');
 }));
 const tally=(n,draw)=>{let lines=many(n,i=>{let x=10+Math.floor(i/5)*43;return path(i%5===4?`M${x-4} 27 l30 -21`:`M${x+i%5*7} 5 v23`,draw?blue:ink)});return svg(draw?178:Math.ceil(n/5)*43+5,34,draw?sol(lines):lines)};
 function gauge(n,lift){
  const rechthoek=(x,y,w,h,r,kleur,rand='none',dikte=1)=>'<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+r+'" fill="'+kleur+'" stroke="'+rand+'" stroke-width="'+dikte+'"/>';
  const label=(x,y,v,groot=14)=>'<text x="'+x+'" y="'+y+'" text-anchor="middle" font-family="Arial" font-weight="bold" font-size="'+groot+'" fill="#19384a" stroke="none">'+v+'</text>';
  if(lift){
   const raam=(x,y)=>rechthoek(x,y,11,11,1.5,'#c7e9f4',ink,1.1)+path('M'+(x+5.5)+' '+y+'v11',ink);
   const gebouw=rechthoek(15,27,84,198,2,'#fff2d6',ink,2)+rechthoek(16,135,82,89,0,'#e1e9ed')+
    rechthoek(79,9,10,17,1,'#efa889',ink,1.5)+
    '<polygon points="7,27 57,4 107,27" stroke-linejoin="round" fill="#ec9577" stroke="#1b4355" stroke-width="2"/>'+
    '<circle cx="57" cy="17" r="4" fill="white"/>'+rechthoek(42,28,30,196,0,'white',ink,1.4);
   const etages=many(11,j=>{
    const y=27+j*18;
    const lijn=j?path('M16 '+y+'H98','#608196'):'';
    if(j===5)return lijn+rechthoek(17,y+1,24,16,2,'white')+label(29,y+14,0)+rechthoek(79,y+3,13,15,1,'#b3dfdb',ink,1.3)+rechthoek(87,y+10,2,2,1,ink);
    return lijn+(j<5?raam(23,y+3.5)+raam(80,y+3.5):
      rechthoek(24,y+6,10,6,1,'#fafcfd','#708998')+rechthoek(80,y+6,10,6,1,'#fafcfd','#708998'));
   });
   const straat=rechthoek(1,134,41,3,1,ink)+rechthoek(72,134,41,3,1,ink)+
    '<path d="M2 133Q0 125 5 125Q9 112 13 126V133Z M101 133V124Q105 117 108 126Q114 126 112 133Z" fill="#91cdaa" stroke="#386b5a" stroke-width="1.2"/>';
   const y=118-18*n;
   const kooi=rechthoek(44,y,26,16,2,'#116a72','#123747',1.6)+rechthoek(56,y+1,2,14,0,'white')+
    rechthoek(48,y+4,5,5,1,'#fff6bc')+rechthoek(61,y+4,5,5,1,'#fff6bc');
   return svg(114,230,gebouw+etages+straat+kooi);
  }
  const niveau=101-13*n;
  const omhulsel=rechthoek(7,3,84,224,24,'#edf7fa','#45758b',1.8)+rechthoek(13,9,72,212,19,'white')+label(49,26,'°C',16);
  const glas='<path d="M30 33 A10 10 0 0 1 50 33 V180 A17 17 0 1 1 30 180 Z" transform="translate(0 10) scale(1 .96)" stroke="#21495d" stroke-width="2" fill="#e1eff4"/>';
  const schaal=many(11,j=>{
   const y=36+13*j;
   return rechthoek(51,y-(j===5?1.5:1),j%5===0?13:8,j===5?3:2,0.7,ink)+(j%5===0?label(74,y+5,fmt(5-j),14):'');
  });
  const vloeistof=rechthoek(33,niveau,14,197-niveau,0,'#d43440')+
   '<circle cx="40" cy="196" r="14" fill="#d43440" stroke="none"/><circle cx="35" cy="200" r="3" fill="#ffa7a0" stroke="none"/>'+
   rechthoek(35,niveau+2,2,184-niveau,1,'#ffb4a9')+rechthoek(32,niveau-0.8,16,1.6,0.7,'#8a2938');
  return svg(98,230,omhulsel+glas+schaal+vloeistof);
 }
 const figuren=[
  '<path fill="#ffdb74" stroke="#885411" d="M0 -15 4 -5 15 -4 7 4 9 15 0 9 -9 15 -7 4 -15 -4 -4 -5Z"/>',
  '<path fill="#ffa8ad" stroke="#993b52" d="M0 14C-28 -5 -10 -21 0 -9C10 -21 28 -5 0 14Z"/>',
  '<path fill="#a2e3ce" stroke="#206653" d="M-1 -5Q-10 -11 -14 -3Q-17 5 -10 13Q-7 16 0 13Q7 16 10 13Q17 5 14 -3Q10 -11 1 -5Z"/><path stroke="#206653" d="M0 -5Q1 -11 -3 -15M1 -8Q2 -16 11 -14Q9 -7 1 -8" fill="#68c290"/>',
  '<path fill="#c6bcf7" stroke="#554289" d="M-5 -9C-5 -18 5 -18 5 -9C14 -14 19 -4 10 0C19 4 14 14 5 9C5 18 -5 18 -5 9C-14 14 -19 4 -10 0C-19 -4 -14 -14 -5 -9Z"/><circle r="4.5" stroke="#554289" fill="#ffe893"/>'
 ];
 const turfPrenten=[...figuren,
  '<path fill="#9adcf5" stroke="#255574" d="M-16 0Q-5 -16 9 -3L16 -9V9L9 3Q-5 16 -16 0Z"/><circle cx="-8" cy="-1" r="1.5" fill="#255574"/>',
  '<path fill="#ffd29a" stroke="#8f4c18" d="M-14 3Q-15 -15 0 -15Q15 -15 14 3Z"/><path d="M-7 3V10Q-7 15 0 15Q7 15 7 10V3Z" fill="#fff5df" stroke="#8f4c18"/><circle cx="-5" cy="-5" r="2" fill="white"/><circle cx="4" cy="-9" r="2" fill="white"/>',
  '<path d="M-13 12Q-17 -12 14 -14Q15 12 -13 12Z" stroke="#36613b" fill="#c1e39a"/><path stroke="#36613b" d="M-15 15L8 -8M-5 5V-4M0 0H8"/>',
  '<path d="M-14 -1L0 -14L14 -1V14H-14Z" fill="#ffd3aa" stroke="#714b3d"/><path d="M-16 0L0 -15L16 0" stroke="#ad493c" stroke-width="3"/><path d="M-4 14V3H4V14Z" fill="white" stroke="#714b3d"/>'
 ];
 let turfIndex=0,beeldIndex=0,bundelIndex=0;
 const paren=[[0,1],[2,3],[4,5],[6,7],[1,4],[3,6],[0,5],[2,7]];
 const prentje=(x,y,n,schaal)=>'<g transform="translate('+x+' '+y+') scale('+schaal+')" stroke-linejoin="round">'+turfPrenten[n]+'</g>';
 function groepBeeld(n,p){
  const kolommen=n<=6?3:n<=8?4:5;
  const rijen=Math.max(1,Math.ceil(n/kolommen));
  const stap=kolommen===5?21:kolommen===4?25:31;
  return svg(108,66,many(rijen,r=>{
   const aantal=Math.floor(n/rijen)+(r<n%rijen?1:0);
   return many(aantal,j=>prentje(54+(j-(aantal-1)/2)*stap,33+(r-(rijen-1)/2)*31,p,stap/39));
  }));
 }
 function turfKaart(n,m,i){
  const paar=paren[i%8];
  const items=shuffle(list(n).map(j=>+(j<m)));
  const rows=Math.ceil(n/6),cols=Math.ceil(n/rows);
  const prent=(x,y,j)=>'<g transform="translate('+x+' '+y+') scale(.82)" stroke-linejoin="round">'+turfPrenten[paar[j]]+'</g>';
  let start=0;
  const beelden=many(rows,r=>{
   const aantal=Math.floor(n/rows)+(r<n%rows?1:0);
   return many(aantal,j=>prent((cols-aantal)*18+18+j*36,18+r*36,items[start++]));
  });
  return '<div class="j-turfbeelden">'+svg(cols*36,rows*36,beelden)+'</div><div class="j-turflijst">'+
    [n-m,m].map((v,j)=>svg(30,30,prent(15,15,j))+box(tally(v,true),182)+box(v,42)).join('')+'</div>';
 }
 function telbeeld(n,k){
  const rows=Math.max(1,Math.ceil(n/5)), h=rows===1?68:rows*40;
  const body=many(rows,r=>{
   const count=Math.floor(n/rows)+(r<n%rows?1:0);
   return many(count,j=>{
    const x=110+(j-(count-1)/2)*(count>4?42:49);
    const y=rows===1?34+(count===1?0:(j%2?9:-9)):20+r*40+(j%2?2:-2);
    return '<g transform="translate('+x+' '+y+')" stroke-linejoin="round">'+(k<4?figuren[k]:shape(0,0,k-4,11))+'</g>';
   });
  });
  return '<div class="j-telbeeld">'+svg(220,h,body)+'</div>'+row('Aantal',box(n,56));
 }
 function vergelijken(o,i,h,l){
  const paar=o.type==='paar',weg=o.type==='weg';
  const top=weg||(paar&&rand(0,1))?l:h,bottom=top===h?l:h;
  const streep=(x,y)=>path('M'+(x-12)+' '+(y+12)+'l24 -24',blue);
  const k=i%4, boven=[1,2,3,0][k];
  const fig=(x,y,v,c)=>v===3?path('M'+(x-8)+' '+y+'h16 M'+x+' '+(y-8)+'v16',c):shape(x,y,v,8,c);
  if(paar||!o.groepering){
   const x=j=>17+j*29,w=34+(h-1)*29;
   if(paar){
    const lijnen=many(l,j=>path('M'+x(j)+' 30v35',blue));
    const aantal=v=>'<div>'+box(v,40)+box(v===h?'×':'',31)+'</div>';
    return '<div class="j-partners">'+svg(w,98,many(top,j=>fig(x(j),19,boven,ink))+many(bottom,j=>fig(x(j),76,k,ink))+sol(lijnen))+'<div>'+aantal(top)+aantal(bottom)+'</div></div>';
   }
   const antwoord=many(h-l,j=>weg?streep(x(l+j),76):fig(x(l+j),76,k,blue));
   return svg(w,98,many(top,j=>fig(x(j),19,boven,ink))+many(bottom,j=>fig(x(j),76,k,ink))+sol(antwoord));
  }
  const vak=(y,aantal,v,onder)=>{
   const x=j=>21+40*(o.groepering===2?Math.floor(j/2):j%5);
   const cy=j=>y+20+40*(o.groepering===2?j%2:Math.floor(j/5));
   const antwoord=j=>weg?streep(x(j),cy(j)):fig(x(j),cy(j),v,blue);
   return '<g stroke="#91aabb" stroke-width="1.1"><rect x="1" y="'+y+'" width="200" height="80"/>'+
    many(4,j=>path('M'+(41+j*40)+' '+y+'v80','#91aabb'))+path('M1 '+(y+40)+'h200','#91aabb')+'</g>'+
    many(aantal,j=>fig(x(j),cy(j),v,ink))+(onder?sol(many(h-l,j=>antwoord(l+j))):'');
  };
  return svg(202,180,vak(1,top,boven,false)+vak(99,bottom,k,true));
 }
 const tweede=maakTweedeGraad({list,rand,pick,shuffle,fmt,blue,ink,svg,path,text,shape,sol,box,row,many,gauge});
 const derde=maakDerdeGraad({rand,pick,shuffle,list,box,row,svg,text,path,sol,blue,ink,getal:tweede.getal});
 const denk=maakDenkwerk({rand,pick,shuffle,list,box});
 Object.assign(sets,tweede.sets,derde.sets,denk.sets);
 function render(o,i){
  if(denk.types.has(o.type))return denk.render(o,i);
  if(derde.types.has(o.type))return '<div class="t-oefening d-oefening">'+derde.render(o,i)+'</div>';
  if(tweede.types.has(o.type))return '<div class="t-oefening">'+tweede.render(o,i)+'</div>';
  const {type:t,max,goal,zero}=o;
  let n=goal!==''?+goal:rand(zero&&['tel','veld','teken'].includes(t)?0:1,max),m=rand(0,max),a=rand(0,2);
  if(t==='tel')return telbeeld(n,o.klassiek?4+i%3:i%4);
  if(t==='veld'||t==='teken')return row(field(n,t==='teken',t==='veld'?o.structure:5))+row(t==='veld'?box(n):'Teken er '+n+'.');
  if(['bij','weg','paar'].includes(t)){
   const h=o.demo?Math.min(max,7):rand(2,max);
   return vergelijken(o,i,h,o.demo?3:rand(1,h-1));
  }
  if(['beeld','beeldvgl','gelijk','tekenvgl'].includes(t)){
   const visueel=t==='beeld'||t==='beeldvgl';
   if(visueel)m=rand(1,max);
   if(i%3===1)m=n;else if(n===m)m=visueel?n%max+1:(n+1)%(max+1);
   const teken=n===m?'=':t==='beeldvgl'||t==='tekenvgl'?(n<m?'&lt;':'&gt;'):'≠';
   if(!visueel)return row(n,box(teken,40),m);
   const [links,rechts]=paren[i%paren.length];
   return '<div class="j-vergelijk">'+groepBeeld(n,links)+'<span></span>'+groepBeeld(m,rechts)+'</div>'+row(box(n,40),box(teken,40),box(m,40));
  }
  if(t==='bundel'||t==='beschrijf'){
   n=rand(10,Math.min(max,99));let T=Math.floor(n/10),E=n%10;
   return svg(264,Math.ceil(n/10)*24+4,many(n,j=>prentje(15+j%10*26,14+Math.floor(j/10)*24,[0,2,1,6,3,7,4,5][i%8],.49))+many(T,j=>`<rect class="j-sol hulp-ring ${j===0?'eerste-ring':''}" x="2" y="${3+j*24}" width="260" height="22" rx="11" stroke="${blue}"/>`))+
    row('T',box(T),'E',box(E),'→',box(n,66))+(t==='beschrijf'?row(box(T,36),'tiental(len) en',box(E,36),'eenheden'):'');
  }
  if(t==='lager'){n=rand(1,max/10-1)*10+rand(1,9);return row(n,'−',box(n%10),'=',n-n%10)}
  if(t==='leesturf')return row(tally(n,false),box(n));
  if(t==='turven')return row(n,box(tally(n,true),184));
  if(t==='soort'){
   n=rand(3,max);m=rand(1,n-1);
   return turfKaart(n,m,i);
  }
  if(t==='lift'||t==='temp'){n=t==='temp'?rand(-5,5):-rand(1,5);return row(gauge(n,t==='lift'),box(fmt(n)+(t==='temp'?' °C':''),t==='temp'?84:48))}
  if(t==='kou'){n=rand(-5,-1);m=rand(-5,5);if(rand(0,1))[m,n]=[n,m];return row(gauge(n,false),gauge(m,false))+row(box(fmt(n)+' °C',73),box(n===m?'=':n<m?'&lt;':'&gt;',38),box(fmt(m)+' °C',73))}
  const names=['cirkels','vierkanten','driehoeken'];
  if(t==='deel')return svg(268,117,`<ellipse cx="134" cy="58" rx="131" ry="55"/><ellipse cx="92" cy="59" rx="68" ry="31"/>`+many(3,j=>shape(51+j*40,59,a,10))+shape(192,38,(a+1)%3,10)+shape(219,72,(a+2)%3,10))+row('Grote kring',box('figuren',166))+row('Kleine kring',box(names[a],166));
  let size=t==='zoek'&&rand(0,1),what=size?'grote figuren':names[a],items=shuffle(list(9).map(j=>[j%3,Math.floor(j/3)]));
  return (t==='zoek'?row('Omring de '+what+'.'):'')+svg(254,142,many(9,j=>{
   let x=40+j%3*86,y=23+Math.floor(j/3)*47,[k,r]=items[j],ring=`<circle cx="${x}" cy="${y}" r="21" stroke="${t==='zoek'?blue:ink}"/>`;
   return shape(x,y,k,r===0?12:6)+((size?r===0:k===a)?t==='zoek'?sol(ring):ring:'');
  }))+(t==='kenmerk'?row(...names.map((v,j)=>`<span class="${j===a?'j-mark':''}">${v}</span>`)):'');
 }

 const panel=document.createElement('div');panel.className='sidebar-content';panel.id='jong';
 ($('.zt-dock')||$('.sidebar-footer')).before(panel);
 const tientallen=['Zelf omringen','Eerste tiental omringd','Alle tientallen omringd'];
 const verdeel=['Zelf tekenen','Ruitjesrooster','Schema voorgedrukt'];
 const hulpmiddelen={
  bundel:tientallen,beschrijf:tientallen,deelgetal:verdeel,heel:verdeel,
  verhouding:['Lege tabel','Met benamingen','Met benamingen en pijl'],
  verhoudG:['Zelf tekenen','Ruitjesrooster','Lege tabel','Tabel met benamingen'],
  asB:['Zelf de tienden invullen','Tienden gegeven']
 };
 const state={};let serial=0;
 function build(name){
  const options=sets[name],st=state[name]??={type:options[0][0],count:4,zero:true};
  panel.innerHTML=`<div class="sectie-titel">${name}</div><div class="config-kaart j-options">
   <strong>Wat wil je oefenen?</strong><div class="j-types">${options.map(([k,label])=>`<button type="button" data-type="${k}" aria-pressed="${k===st.type}">${label}</button>`).join('')}</div>
   <div id="j-bereik"></div></div>
   <div class="config-kaart j-preview"><strong>Voorbeeld met oplossing</strong><p>Wat blauw is, vullen de kinderen zelf in of tekenen ze.</p><div id="j-sample"></div><button id="j-zoom">Vergroot voorbeeld</button></div>
   <div class="config-kaart j-options">
   <label>Aantal oefeningen <input type="number" min="1" max="24" id="j-count" value="${st.count}"></label>
   <label><input id="j-tip" type="checkbox" ${st.tip?'checked':''}> Uitlegkader toevoegen</label>
   <label><input id="j-voorbeeld" type="checkbox" ${st.example?'checked':''}> Eerste oefening als uitgewerkt voorbeeld</label>
   <label for="j-title">Opdrachtzin</label><textarea rows="3" id="j-title"></textarea></div>
   <button class="btn-toevoegen" id="j-add">＋ Voeg toe aan de bundel</button>`;
  const type=st.type,[,label,title,help]=options.find(x=>x[0]===type);
  const steun=hulpmiddelen[type];
  if(steun){
   st.hulp??=type==='verhoudG'?1:0;
   const gebied=document.createElement('div');gebied.className='j-hulp';
   gebied.innerHTML='<strong>Hulpmiddelen</strong><div class="j-types"></div>';
   $('#j-bereik').after(gebied);
   const preview=$('#jong .j-preview'),kop=preview.querySelector('strong');
   const wissel=document.createElement('button');wissel.id='j-leerling';wissel.type='button';
   $('#j-zoom').before(wissel);
   function toon(antwoord){
    $('#j-sample .j-card')?.classList.toggle('j-example',antwoord);
    kop.textContent=antwoord?'Voorbeeld met oplossing':'Zo ziet de leerling het';
    preview.querySelector('p').hidden=!antwoord;
    wissel.textContent=antwoord?'Toon leerlingblad':'Toon oplossing';
   }
   wissel.onclick=()=>toon(!$('#j-sample .j-card').classList.contains('j-example'));
   steun.forEach((v,index)=>{
    const b=document.createElement('button');b.type='button';b.textContent=v;b.dataset.hulp=index;
    b.setAttribute('aria-pressed',index===st.hulp);
    b.onclick=()=>{
     st.hulp=index;
     gebied.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));
     $('#j-sample .j-card').dataset.hulp=index;
     const aangepast=({bundel:'Vul de tientallen, de eenheden en het getal in.',beschrijf:'Vul het schema en de zin aan.',deelgetal:'Vul het verdeelschema in. Schrijf de tussenstap en de uitkomst op.',heel:'Vul het verdeelschema in. Bereken het geheel en schrijf je berekening op.',verhoudG:'Vul de verhoudingstabel in. Beantwoord de vragen en vereenvoudig de breuk.',verhouding:'Vul de verhoudingstabel en de bewerking bij de pijl in. Bereken het aantal en schrijf de verhouding als breuk.',asB:'Schrijf de waarde van de pijl als kommagetal, breuk op 100, percentage en eenvoudigste breuk.'})[type];
     if(!st.eigenTitel){
      st.title=index>=(type==='asB'?1:2)?aangepast:title;
      $('#j-title').value=st.title;
      if(preview.querySelector('.t-vraag'))preview.querySelector('.t-vraag').textContent=st.title;
     }
     toon(false);
    };
    gebied.lastChild.append(b);
   });
  }
  const ranges=tweede.ranges[type]||({tel:[5,6,10,20],veld:[5,6,10],teken:[5,6,10],paar:[5,10],bij:[5,10],weg:[5,10],beeld:[5,10],beeldvgl:[5,10],gelijk:[5,10,20,100],tekenvgl:[5,10,20,100],bundel:[20,100],beschrijf:[20,100],lager:[20,100],soort:[5,10,20],turven:[5,10,20],leesturf:[5,10,20]})[type];
  if(tweede.types.has(type)&&ranges?.includes(1000))st.max??=1000;
  const target=['tel','veld','teken'].includes(type);
  st.max??=type==='beschrijf'||type==='lager'?100:type==='tel'?5:ranges?.at(-1)??10;
  st.goal??='';st.title??=title;
  $('#j-title').value=st.title;
  $('#j-bereik').innerHTML=(ranges?`<strong>Oefenen tot</strong><div class="j-types">${ranges.map(n=>`<button data-max="${n}" aria-pressed="${st.max===n}">${n}</button>`).join('')}</div>`:'')+(target?`<label>Doelgetal <select id="j-goal"><option value="">Afwisselend</option>${many(st.max+1,j=>`<option>${j}</option>`)}</select></label><label><input type="checkbox" id="j-zero" ${st.zero?'checked':''}> Ook nul bij afwisselen</label>`:'');
  if(derde.keuzes[type]){
   const [label,waarden]=derde.keuzes[type];
   const parent=$('#j-bereik');
   parent.innerHTML='<strong>'+label+'</strong><div class="j-types"></div>';
   for(const v of ['',...waarden]){
    const b=document.createElement('button');b.type='button';b.textContent=v||'Afwisselend';
    b.setAttribute('aria-pressed',v===(st.keuze||''));
    b.onclick=()=>{st.keuze=v;parent.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',x===b));sample()};
    parent.lastChild.append(b);
   }
  }
  if(denk.types.has(type)){
   panel.querySelector('.sectie-titel').textContent='★ Verdieping · Denkwerk voor de '+['','1ste','2de','3de'][denk.types.get(type).g]+' graad';
   if(!st.aantalGekozen)$('#j-count').value=st.count=denk.breedtes[type]<=200?3:2;
   const keuzes=panel.querySelector('.j-types');
   keuzes.classList.add('dk-keuzes');
   const onderdelen={wissel:'Plaatswaarde',kaarten:'Cijferkaartjes',speur:'Speuren en verklaren',verander:'Getallen en sprongen'};
   const kies=document.createElement('select');kies.id='dk-groep';kies.setAttribute('aria-label','Soort denkwerk');
   let groep;
   for(const knop of keuzes.children){
    const id=denk.types.get(knop.dataset.type).id;
    if(onderdelen[id]){groep=id;kies.add(new Option(onderdelen[id],id))}
    knop.dataset.groep=groep;
    if(knop.dataset.type===type)kies.value=groep;
   }
   keuzes.before(kies);
   for(const knop of keuzes.children)knop.hidden=knop.dataset.groep!==kies.value;
   kies.onchange=()=>keuzes.querySelector('[data-groep="'+kies.value+'"]').click();
   if(type.endsWith('_verander')){
    const label=document.createElement('label');
    label.innerHTML='<input id="dk-brug" type="checkbox"> Met rangoverschrijding';
    keuzes.after(label);
    label.firstChild.checked=!!st.brug;
    label.firstChild.onchange=e=>{st.brug=e.target.checked;sample()};
   }
  }
  if(denk.types.has(type)||tweede.types.has(type)||derde.types.has(type)){
   panel.querySelectorAll('[data-max]').forEach(b=>b.textContent=tweede.getal(+b.dataset.max));
   $('#jong .j-preview p').textContent=['open','bedenk','schat','ruw','symbolen','heel','deelgetal','ontbreekt','snede'].includes(type)?'Blauw toont een mogelijk antwoord.':'Wat blauw is, vullen de kinderen zelf in of duiden ze aan.';
   const opdracht=document.createElement('p');opdracht.className='t-vraag';opdracht.textContent=st.title;
   $('#j-sample').before(opdracht);
   $('#j-title').addEventListener('input',e=>opdracht.textContent=e.target.value||title);
  }
  if(type==='tel'){
   $('#j-bereik').insertAdjacentHTML('beforeend','<label>Figuren <select id="j-figuren"><option>Speels</option><option>Basisvormen</option></select></label>');
   $('#j-figuren').selectedIndex=+!!st.klassiek;
   $('#j-figuren').onchange=e=>{st.klassiek=e.target.selectedIndex===1;sample()};
  }
  if(type==='veld'){
   st.structure??=5;
   $('#j-bereik').insertAdjacentHTML('afterbegin','<strong>Welke structuur?</strong><div class="j-types j-structuur" role="group" aria-label="Structuur van het getalbeeld">'+[2,5].map(k=>
    `<button type="button" data-structuur="${k}" aria-pressed="${k===st.structure}">${k}-structuur${field(Math.min(st.max,7),false,k)}</button>`).join('')+'</div>');
   const keuzes=panel.querySelectorAll('[data-structuur]');
   keuzes.forEach(b=>b.onclick=()=>{
    st.structure=Number(b.dataset.structuur);
    keuzes.forEach(k=>k.setAttribute('aria-pressed',k===b));
    sample();
   });
  }
  if(type==='bij'||type==='weg'){
   const keuzes=[0,2,5];
   st.groepering=st['groep_'+type]??0;
   $('#j-bereik').insertAdjacentHTML('beforeend','<strong>Hoe staan de figuren?</strong><div class="j-types" role="group" aria-label="Schikking van de figuren">'+keuzes.map(k=>
    `<button type="button" data-groep="${k}" aria-pressed="${k===st.groepering}">${k?k+'-structuur':'In een rij'}</button>`).join('')+'</div>');
   const knoppen=panel.querySelectorAll('[data-groep]');
   knoppen.forEach(b=>b.onclick=()=>{
    st.groepering=st['groep_'+type]=Number(b.dataset.groep);
    knoppen.forEach(k=>k.setAttribute('aria-pressed',k===b));
    sample();
   });
  }
  function sample(){
   const demo={...st,demo:true};if(target&&st.goal==='')demo.goal=String(Math.min(8,st.max));
   const leerling=steun&&$('#j-leerling').textContent==='Toon oplossing';
   $('#j-sample').innerHTML=`<div class="j-card j-example" data-hulp="${st.hulp||0}">${render(demo,0)}</div>`;
   if(leerling)$('#j-sample .j-card').classList.remove('j-example');
  }
  panel.querySelectorAll('button[data-type]').forEach(b=>b.onclick=()=>{if(b.dataset.type===type)return;Object.assign(st,{type:b.dataset.type,keuze:'',hulp:null,eigenTitel:false,goal:'',max:null,title:null});build(name)});
  panel.querySelectorAll('[data-max]').forEach(b=>b.onclick=()=>{st.max=+b.dataset.max;st.goal='';build(name)});
  if(target){
   $('#j-goal').value=st.goal;
   $('#j-goal').onchange=e=>{st.goal=e.target.value;sample()};
   $('#j-zero').onchange=e=>st.zero=e.target.checked;
  }
  $('#j-count').onchange=e=>{st.aantalGekozen=true;e.target.value=st.count=Math.min(24,Math.max(1,Math.floor(+e.target.value)||1));};
  $('#j-tip').onchange=e=>st.tip=e.target.checked;
  $('#j-voorbeeld').onchange=e=>st.example=e.target.checked;
  $('#j-title').oninput=e=>{st.title=e.target.value;st.eigenTitel=!!e.target.value.trim()};
  $('#j-zoom').onclick=()=>{
   const dlg=document.createElement('dialog');dlg.className='j-dialog';
   dlg.innerHTML='<form method="dialog"><button>Sluiten</button></form><strong>Voorbeeld met oplossing</strong><p></p>'+$('#j-sample').innerHTML;
   dlg.querySelector('strong').textContent=$('#jong .j-preview strong').textContent;dlg.querySelector('p').textContent=st.title||title;document.body.append(dlg);dlg.onclose=()=>dlg.remove();dlg.showModal();
  };
  $('#j-add').onclick=()=>{
   let uitleg=help;
   if(type==='veld'&&st.structure===2)uitleg='Tel de volle kolommen per twee. Tel de losse stip erbij als er nog één overblijft.';
   if(type==='weg'&&st.groepering)uitleg=st.groepering===2?'Vergelijk de twee tienvelden kolom per kolom. Streep onderaan de figuren door die bovenaan geen partner hebben.':'Vergelijk eerst de bovenste rij van beide tienvelden en dan de onderste rij. Streep in het tweede tienveld de extra figuren door.';
   if(type==='bij'&&st.groepering)uitleg=st.groepering===2?'Vul per kolom eerst het bovenste en dan het onderste vakje. Kijk goed waar je moet stoppen.':'Vul de bovenste rij van links naar rechts. Ga daarna verder op de onderste rij.';
   add({...st,offset:rand(0,derde.keuzes[type]?derde.keuzes[type][1].length-1:3),title:st.title.trim()||title,help:uitleg});
  };
  sample();
 }
 for(const name of Object.keys(sets)){
  const tab=document.createElement('button');tab.className='sidebar-tab';tab.textContent=name;tab.dataset.jong=name;
  if(denk.sets[name])tab.dataset.denk=denk.types.get(sets[name][0][0]).g;
  if(derde.sets[name])tab.dataset.derde='1';
  if(tweede.sets[name])tab.dataset.tweede='1';
  tab.onclick=()=>{build(name);panel.scrollTop=0};
  if(tab.dataset.denk)$('#sidebarTabs').append(tab);else $('#sidebarTabs .tab-sprongen').before(tab);
 }
 const routes={
  getalbeelden:['Tellen','veld','Tienvelden tot 5, 6 of 10'],
  gemengd:['Vergelijken','beeld','Vergelijk twee beelden met = of ≠'],
  mab:['Bundelen','bundel','Maak zelf groepjes van tien'],
  plaatswaarde:['Bundelen','beschrijf','Vul T, E en de zin aan'],
  vulaanvol:['Bundelen','lager','Terug naar het vorige tiental'],
  pictogrammen:['Turven','soort','Turf per soort']
 };
 for(const [id,[name,type,label]] of Object.entries(routes)){
  const b=document.createElement('button');b.type='button';b.className='j-link';b.textContent=label+' →';
  b.onclick=()=>{
   const st=state[name]??={count:4,zero:true};
   Object.assign(st,{type,title:null,max:null,goal:''});
   [...document.querySelectorAll('#vakken button')].find(el=>el.textContent===name)?.click();
  };
  $('#tab-'+id+' .sectie-titel')?.after(b);
 }
 for(const [id,ids] of Object.entries({sprongen:['jumpStart','jumpStep'],getallenrij:['seqStart','seqEnd'],getallenlijn:['start','end','unit']})){
  const sample=document.createElement('div');sample.className='j-mini';
  const show=()=>{
   const [a,b,c]=ids.map(k=>+$('#'+k).value);
   const step=id==='sprongen'?b:id==='getallenrij'?Math.sign(b-a):c;
   const end=id==='sprongen'?a+step*Math.min(4,+$('#jumpCount').value):b;
   const len=step?Math.min(5,Math.floor((end-a)/step)+1):0;
   sample.textContent=len>0?'Voorbeeld   '+list(len).map(j=>a+j*step).join('   ·   ')+(a+(len-1)*step!==end?'   …':''):'Kies een passend begin, einde en stap.';
  };
  $('#tab-'+id+' .config-kaart').append(sample);
  $('#tab-'+id).addEventListener('input',show);
  $('#tab-'+id).addEventListener('change',()=>queueMicrotask(show));show();
 }
 function add(o){
  const api=window.GI_BasisBridge,key='jong_'+ ++serial;
  api.title(sheet,key,o.title);
  const head=sheet.querySelector('[data-title-key="'+key+'"]').closest('.title-row');
  if(denk.types.has(o.type))head.classList.add('dk-titel');
  const block=document.createElement('div');block.className='basis-block j-block';block.dataset.titleKey=key;
  if(o.tip){
   const note=document.createElement('div');note.className='j-tip';note.textContent=o.help;
   const remove=document.createElement('button');remove.className='row-delete-btn';remove.title='Uitleg verwijderen';remove.textContent='×';remove.onclick=()=>note.remove();note.append(remove);block.append(note);
  }
  const grid=document.createElement('div');grid.className='j-grid';block.append(grid);sheet.append(block);
  grid.dataset.vormtype=o.type;grid.dataset.hulp=o.hulp||0;
  const breedtes={...derde.breedtes,...denk.breedtes,
   tel:202,veld:198,teken:204,paar:204,bij:204,weg:204,beeld:204,beeldvgl:204,gelijk:144,tekenvgl:144,
   bundel:244,beschrijf:275,lager:204,soort:275,leesturf:204,turven:204,lift:174,temp:196,kou:234,
   zoek:204,kenmerk:249,deel:275,functie:204,zelfde:326,bedenk:342,symbolen:204,open:204,
   grenzen:275,schat:275,ruw:270,rond10:238,rond100:238,rond1000:238,groep:204,deelgetal:280,
   noemer:182,stroken:204,simpel:204,gelijkmaak:275,heel:280,verhouding:264,koppel:275,terug:275,
   tabel:275,staaf:275,aflees:275,aanvul:275
  };
  if(o.max===10000&&['rond10','rond100','rond1000','open','grenzen'].includes(o.type)){
   grid.classList.add('j-groot-getal','j-twee');
   breedtes[o.type]=310;
  }
  if(denk.types.has(o.type)&&breedtes[o.type]>200)grid.classList.add('j-twee');
  grid.style.setProperty('--vak-min',(breedtes[o.type]||306)+'px');
  if(['tel','teken','bij','weg','paar','bundel','beschrijf','soort','zelfde','bedenk','schat','ruw','deelgetal','heel','verhouding','koppel','tabel','staaf','aflees','aanvul'].includes(o.type))grid.classList.add('j-twee');
  const sync=()=>{window.GI_Toets.scanEnVoeg();window.GI_Toets.updateScoreVakken()};
  function insert(old){
   const i=old?[...grid.children].indexOf(old):grid.children.length;
   const example=old?old.classList.contains('j-example'):i===0&&o.example;
   const card=document.createElement('div');card.className='basis-card row-delete-wrap keep-together j-card'+(example?' j-example':'');
   let html;
   if(o.type==='tel'){
    const aantallen=list(o.max+1).filter(v=>(v||o.zero)&&v!==old?._aantal);
    const gebruikt=[...grid.children].filter(c=>c!==old).map(c=>c._aantal);
    const frequentie=v=>gebruikt.filter(n=>n===v).length;
    const min=Math.min(...aantallen.map(frequentie));
    const n=o.goal===''?pick(aantallen.filter(v=>frequentie(v)===min)):+o.goal;
    card._aantal=n;
    card._vorm=old?old._vorm+1:i;
    html=render({...o,goal:String(n)},card._vorm);
   }else if(['beeld','beeldvgl','bundel','beschrijf'].includes(o.type)){
    const beelden=o.type.startsWith('beeld');
    const volgende=()=>beelden?beeldIndex++:bundelIndex++;
    let nr=volgende();
    if(old&&old._prent===nr%8)nr=volgende();
    card._prent=nr%8;
    html=render(o,nr);
   }else if(o.type==='soort'){
    if(old&&old._turf===turfIndex%8)turfIndex++;
    card._turf=turfIndex++%8;
    html=render(o,card._turf);
   }else for(let j=0;j<35;j++){
    if(['bij','weg','paar'].includes(o.type)){
     card.dataset.vorm=old?Number(old.dataset.vorm)+1:sheet.querySelectorAll('[data-vorm]').length;
    }
    const positie=o.type==='schat'?i+j+(old?1:0):Number(card.dataset.vorm??i);
    html=render(o,positie);
    if(old&&html===old._html)continue;
    if(![...grid.children].some(el=>el._html===html))break;
   }
   card.dataset.hulp=o.hulp||0;card._html=html;card.innerHTML=html;
   const tools=document.createElement('div');tools.className='basis-tools j-tools';
   for(const [text,tip,fn] of [['↻','Vernieuw oefening',()=>insert(card)],['×','Verwijder oefening',()=>{
    card.remove();if(!grid.children.length)head.querySelector('.title-delete-btn').click();sync();
   }]]){
    const b=document.createElement('button');b.title=tip;b.setAttribute('aria-label',tip);b.textContent=text;b.onclick=fn;tools.append(b);
   }
   card.append(tools);if(old)old.replaceWith(card);else grid.append(card);
   sync();
  }
  api.register(key,()=>insert());
  for(let i=0;i<o.count;i++)insert();
 }
 // Keep the new item in view, including additions grouped beneath an existing title.
 let added=false;
 document.addEventListener('click',e=>{
  if(e.target.closest('.btn-toevoegen,.title-add-btn,.zt-dock,.zt-menu button'))added=true;
  else if(!e.target.closest('.sidebar'))added=false;
 },true);
 new MutationObserver(records=>{
  if(!added||document.documentElement.classList.contains('exporting'))return;
  const items=records.flatMap(r=>[...r.addedNodes]).filter(n=>n.nodeType===1&&n.isConnected&&n.matches('.title-row,.exercise,.gi4-block,.basis-block,[data-title-key],.row-delete-wrap,.jump-row,.seq-row,.mix-item,.rekentaal-item'));
  if(!items.length)return;
  added=false;
  requestAnimationFrame(()=>{
    const first=items[0];first.scrollIntoView({block:'nearest',inline:'nearest'});
    if(first.classList.contains('title-row'))first.scrollIntoView({block:'start',inline:'nearest'});
  });
 }).observe(sheet,{childList:true,subtree:true});
 const grade3=$('input[name="grade3-type"]');if(grade3&&!$('input[name="grade3-type"]:checked'))grade3.checked=true;
});
