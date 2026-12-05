"use strict";
const $=id=>document.getElementById(id);
const regions=[
 {name:'Europa',key:'Europe',color:'#f6ce7c',at:[18,48],label:[20,51],text:'In Europa ligt België. Ook Nederland, Frankrijk en Duitsland horen bij Europa.'},
 {name:'Afrika',key:'Africa',color:'#f1a383',at:[20,4],label:[18,3],text:'In Afrika ligt de Sahara, een heel grote woestijn. Je vindt er ook savannes en tropische regenwouden.'},
 {name:'Azië',key:'Asia',color:'#b8c892',at:[94,33],label:[92,42],text:'Azië is het grootste werelddeel. Hier liggen onder andere China, India en Japan.'},
 {name:'Noord-Amerika',key:'North America',color:'#c6b5df',at:[-103,37],label:[-103,43],text:'Canada, de Verenigde Staten en Mexico liggen in Noord-Amerika. Ook Groenland hoort geografisch bij dit werelddeel.'},
 {name:'Zuid-Amerika',key:'South America',color:'#e4a9b9',at:[-60,-18],label:[-60,-15],text:'In Zuid-Amerika ligt een groot deel van het Amazonewoud. Langs de westkant ligt het Andesgebergte.'},
 {name:'Oceanië',key:'Oceania',color:'#8ed1c4',at:[137,-22],label:[137,-23],text:'Bij Oceanië horen Australië, Nieuw-Zeeland en veel eilanden in de Grote Oceaan.'},
 {name:'Antarctica',key:'Antarctica',color:'#e5eff5',at:[0,-83],label:[0,-83],text:'Antarctica ligt rond de Zuidpool. Het is er heel koud en bijna al het land is bedekt met ijs.'}
];
const oceans=[['Atlantische Oceaan',[-32,12]],['Grote Oceaan',[-153,0]],['Grote Oceaan',[165,6]],['Indische Oceaan',[80,-28]],['Noordelijke IJszee',[0,82]],['Zuidelijke Oceaan',[55,-61]]];
const seas=[['Middellandse Zee',[18,35.5]],['Noordzee',[3,56]],['Oostzee',[19.5,57]],['Zwarte Zee',[34,43]],['Rode Zee',[38.5,20]],['Caribische Zee',[-75,15]],['Arabische Zee',[65,15]],['Zuid-Chinese Zee',[114,13]]];
let labelBoxes=[];
const countries=topojson.feature(WORLD,WORLD.objects.countries).features;
const canvas=$('globe'),ctx=canvas.getContext('2d');
const projection=d3.geoOrthographic().clipAngle(90).precision(.4);
const path=d3.geoPath(projection,ctx),graticule=d3.geoGraticule10();
const equator={type:'LineString',coordinates:d3.range(-180,181,2).map(x=>[x,0])};
let width=0,height=0,zoom=1,rotation=[-12,-18,0],selected=null,selectedAt=null,spinning=false,flight=null,dirty=true,last=0;
const pointers=new Map();let start=null,moved=false,down=null;
function showInfo(kicker,title,text,extra){if(document.body.classList.contains('globe-wide')){document.body.classList.toggle('info-open',kicker!=='ONZE PLANEET');if(document.body.classList.contains('choices-open'))$('choices').click();}$('info-kicker').textContent=kicker;$('info-title').textContent=title;$('info-text').textContent=text;$('info-extra').textContent=extra;updateCapital();}
const capitalBox=document.createElement('div');capitalBox.id='capital-info';capitalBox.style.cssText='margin-top:16px;line-height:1.55;font-size:1.1rem';$('info-text').after(capitalBox);
function capitalData(c){return c?CAPITALS[c.id||c.properties.name]:null;}
function updateCapital(){
 const data=capitalData(selected);capitalBox.replaceChildren();capitalBox.hidden=!selected||!$('capitals').checked;
 if(!selected){$('country-select').value='';return;}
 $('info-extra').textContent=$('capitals').checked?'Het rode stipje toont de hoofdstad. De stadsnaam staat ernaast.':'Vink ‘Toon hoofdsteden’ aan als je de hoofdstad wilt zien.';
 const title=document.createElement('strong');title.textContent=data?.cities.length?(data.cities.length>1?'Hoofdsteden: ':'Hoofdstad: ')+data.cities.map(c=>c.name).join(', '):'Geen hoofdstad';capitalBox.append(title);
 if(data?.note){const note=document.createElement('p');note.textContent=data.note;note.style.cssText='margin:8px 0 0;font-size:.95rem';capitalBox.append(note);}
}
function selectCountry(c,at){selected=c;selectedAt=at||capitalData(c)?.cities.find(city=>city.at)?.at||d3.geoCentroid(c);activeRegion('');const reg=regions.find(r=>r.key===c.properties.continent);$('country-select').value=String(countries.indexOf(c));showInfo('LAND OF GEBIED',c.properties.nl||c.properties.name,reg?'Dit ligt in '+reg.name+'.':'Ontdek deze plek op de wereldbol.','Een stip bij het gekozen land toont de hoofdstad als de ligging beschikbaar is.');dirty=true;}
countries.map((c,index)=>({c,index})).sort((a,b)=>(a.c.properties.nl||a.c.properties.name).localeCompare(b.c.properties.nl||b.c.properties.name,'nl')).forEach(({c,index})=>{const option=document.createElement('option');option.value=index;option.textContent=c.properties.nl||c.properties.name;$('country-select').append(option);});
$('country-select').onchange=()=>{if($('country-select').value==='')return;const c=countries[Number($('country-select').value)];selectCountry(c);focus(capitalData(c)?.cities.find(city=>city.at)?.at||d3.geoCentroid(c),1.6);};
$('capitals').onchange=()=>{updateCapital();dirty=true;};
function activeRegion(key){document.querySelectorAll('[data-region]').forEach(b=>{const on=b.dataset.region===key;b.classList.toggle('active',on);b.setAttribute('aria-pressed',String(on));});}
regions.forEach(r=>{const b=document.createElement('button');b.dataset.region=r.key;b.setAttribute('aria-pressed','false');const s=document.createElement('span');s.className='swatch';s.style.background=r.color;b.append(s,document.createTextNode(r.name));b.onclick=()=>{selected=null;activeRegion(r.key);focus(r.at);showInfo('WERELDDEEL',r.name,r.text,'Tik op een land om de naam te ontdekken.');};$('continents').append(b);});
function stopSpin(){spinning=false;$('spin').textContent='▶ Laat draaien';$('spin').setAttribute('aria-pressed','false');}
function focus(at,z=zoom){stopSpin();const target=[-at[0],-at[1],0];target[0]=rotation[0]+((target[0]-rotation[0]+540)%360)-180;if(matchMedia('(prefers-reduced-motion: reduce)').matches){rotation=target;setZoom(z);flight=null;dirty=true;}else flight={from:[...rotation],to:target,z0:zoom,z1:z,t:performance.now()};}
function setZoom(z){zoom=Math.max(.75,Math.min(3,z));$('zoomlevel').textContent=Math.round(zoom*100)+'%';dirty=true;}
function resize(){const box=$('viewport').getBoundingClientRect();width=box.width;height=box.height;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;}
new ResizeObserver(resize).observe($('viewport'));
function visible(at){return d3.geoDistance(at,projection.invert([width/2,height/2]))<Math.PI/2-.08;}
function label(text,at,color,font){if(!visible(at))return;const p=projection(at);ctx.save();ctx.font=font;const w=ctx.measureText(text).width+8,box={x:p[0]-w/2,y:p[1]-10,w,h:20};if(box.x<4||box.y<4||box.x+w>width-4||box.y+20>height-4||labelBoxes.some(b=>box.x<b.x+b.w&&box.x+box.w>b.x&&box.y<b.y+b.h&&box.y+box.h>b.y)){ctx.restore();return;}labelBoxes.push(box);ctx.textAlign='center';ctx.textBaseline='middle';ctx.lineJoin='round';ctx.lineWidth=3.5;ctx.strokeStyle='rgba(12,46,61,.64)';ctx.strokeText(text,p[0],p[1]);ctx.fillStyle=color;ctx.fillText(text,p[0],p[1]);ctx.restore();}
// Place names and city markers separately: the red point is always the city coordinate.
function selectionLabels(){
 if(!selected)return;
 const cities=$('capitals').checked?(capitalData(selected)?.cities||[]):[];
 const points=cities.filter(c=>c.at&&visible(c.at)).map(c=>({...c,p:projection(c.at)})).filter(c=>c.p[0]>=6&&c.p[0]<=width-6&&c.p[1]>=6&&c.p[1]<=height-6);
 for(const city of points){const [x,y]=city.p;labelBoxes.push({x:x-8,y:y-8,w:16,h:16});ctx.beginPath();ctx.arc(x,y,6,0,Math.PI*2);ctx.fillStyle='#dc2626';ctx.fill();ctx.strokeStyle='#fff';ctx.lineWidth=2;ctx.stroke();}
 function name(text,p,isCountry){
  ctx.save();ctx.font=`bold ${isCountry?17:15}px Arial`;const w=ctx.measureText(text).width+14,h=26;
  const offsets=isCountry?[[0,38],[0,-38],[0,64],[0,-64],[w/2+18,36],[-w/2-18,36]]:[[w/2+12,-18],[w/2+12,18],[-w/2-12,-18],[-w/2-12,18],[0,-38],[0,38]];
  let box=null;for(const [dx,dy] of offsets){const b={x:Math.max(4,Math.min(width-w-4,p[0]+dx-w/2)),y:Math.max(4,Math.min(height-h-4,p[1]+dy-h/2)),w,h};if(!labelBoxes.some(a=>b.x<a.x+a.w+3&&b.x+b.w+3>a.x&&b.y<a.y+a.h+3&&b.y+b.h+3>a.y)){box=b;break;}}
  if(box){labelBoxes.push(box);{ctx.beginPath();ctx.moveTo(p[0],p[1]);ctx.lineTo(Math.max(box.x,Math.min(box.x+w,p[0])),Math.max(box.y,Math.min(box.y+h,p[1])));ctx.strokeStyle=isCountry?'#67440a':'#dc2626';ctx.lineWidth=1.5;ctx.stroke();}ctx.fillStyle=isCountry?'#fff5b2':'#fff';ctx.fillRect(box.x,box.y,w,h);ctx.fillStyle=isCountry?'#493823':'#991b1b';ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(text,box.x+w/2,box.y+h/2);}
  ctx.restore();
 }
 points.forEach(city=>name(city.name,city.p,false));
 const at=selectedAt||d3.geoCentroid(selected);if(visible(at)){const p=projection(at);if(p[0]>=0&&p[0]<=width&&p[1]>=0&&p[1]<=height)name(selected.properties.nl||selected.properties.name,p,true);}
}

function draw(){if(!width||!height)return;dirty=false;labelBoxes=[];const radius=Math.min(width,height)*.48*zoom;projection.translate([width/2,height/2]).scale(radius).rotate(rotation);ctx.clearRect(0,0,width,height);
 // The sphere is projected geographically; D3 clips polygons at its horizon.
 const ocean=ctx.createRadialGradient(width*.38,height*.32,0,width/2,height/2,radius*1.25);ocean.addColorStop(0,'#5caac5');ocean.addColorStop(.7,'#307f9f');ocean.addColorStop(1,'#19516c');ctx.save();ctx.shadowColor='#69b4d44a';ctx.shadowBlur=25;ctx.beginPath();path({type:'Sphere'});ctx.fillStyle=ocean;ctx.fill();ctx.restore();
 for(const c of countries){ctx.beginPath();path(c);ctx.fillStyle=c===selected?'#fff5b2':(regions.find(r=>r.key===c.properties.continent)?.color||'#c4d6b8');ctx.fill();if($('borders').checked||c===selected){ctx.strokeStyle=c===selected?'#67440a':'#496f6c';ctx.lineWidth=c===selected?2:.55;ctx.stroke();}}
 if($('grid').checked){ctx.beginPath();path(graticule);ctx.strokeStyle='#e3f2f65c';ctx.lineWidth=.65;ctx.stroke();}
 if($('equator').checked){ctx.beginPath();path(equator);ctx.strokeStyle='#713b13';ctx.lineWidth=3.5;ctx.stroke();ctx.beginPath();path(equator);ctx.setLineDash([6,5]);ctx.strokeStyle='#ffe2a0';ctx.lineWidth=2;ctx.stroke();ctx.setLineDash([]);}
 const shade=ctx.createRadialGradient(width/2-radius*.3,height/2-radius*.4,radius*.15,width/2,height/2,radius);shade.addColorStop(0,'#ffffff08');shade.addColorStop(.75,'#032b3700');shade.addColorStop(1,'#03233266');ctx.beginPath();path({type:'Sphere'});ctx.fillStyle=shade;ctx.fill();ctx.strokeStyle='#9dd3e4a0';ctx.lineWidth=1.5;ctx.stroke();
 selectionLabels();
 const small=width<500;
 if($('water-names').checked){if(zoom>=1.5)[...seas].sort((a,b)=>d3.geoDistance(a[1],projection.invert([width/2,height/2]))-d3.geoDistance(b[1],projection.invert([width/2,height/2]))).forEach(([n,p])=>label(n,p,'#e1f3fc',`italic ${small?12:14}px Arial`));oceans.forEach(([n,p])=>label(n,p,'#e1f3fc',`italic ${small?11:13}px Arial`));}
 if($('names').checked)regions.forEach(r=>label(r.name,r.label,'#fff',`bold ${small?12:15}px Arial`));

 if(!selected&&visible([4.47,50.5])){const p=projection([4.47,50.5]);ctx.beginPath();ctx.arc(p[0],p[1],5,0,Math.PI*2);ctx.fillStyle='#ffed9a';ctx.fill();ctx.strokeStyle='#493823';ctx.lineWidth=2;ctx.stroke();ctx.font='bold 12px Arial';ctx.textAlign='right';ctx.fillStyle='white';ctx.lineWidth=3;ctx.strokeStyle='#103a4c';ctx.strokeText('België',p[0]-10,p[1]+4);ctx.fillText('België',p[0]-10,p[1]+4);}
}
function animate(t){const dt=Math.min(40,t-last||16);last=t;if(flight){const p=Math.min(1,(t-flight.t)/850),e=d3.easeCubicInOut(p);rotation=flight.from.map((v,i)=>v+(flight.to[i]-v)*e);setZoom(flight.z0+(flight.z1-flight.z0)*e);if(p===1)flight=null;dirty=true;}if(spinning&&pointers.size===0){rotation[0]+=.009*dt;dirty=true;}if(dirty)draw();requestAnimationFrame(animate);}requestAnimationFrame(animate);
function pick(x,y){const p=projection.invert([x,y]);if(!p||Math.hypot(x-width/2,y-height/2)>projection.scale())return;const c=countries.find(c=>d3.geoContains(c,p));selected=c||null;activeRegion('');if(c)selectCountry(c,p);else{ $('country-select').value='';showInfo('WATER OP AARDE','Een oceaan of zee','Het grootste deel van het aardoppervlak is bedekt met water.','De oceanen zijn met elkaar verbonden.');}dirty=true;}
function local(e){const b=canvas.getBoundingClientRect();return [e.clientX-b.left,e.clientY-b.top];}
function beginGesture(){const pts=[...pointers.values()];start={pts:pts.map(p=>[...p]),rot:[...rotation],z:zoom,dist:pts.length>1?Math.hypot(pts[1][0]-pts[0][0],pts[1][1]-pts[0][1]):0};}
canvas.addEventListener('pointerdown',e=>{stopSpin();flight=null;canvas.setPointerCapture(e.pointerId);pointers.set(e.pointerId,local(e));if(pointers.size===1){down=local(e);moved=false;}else moved=true;beginGesture();});
canvas.addEventListener('pointermove',e=>{if(!pointers.has(e.pointerId))return;const p=local(e);pointers.set(e.pointerId,p);if(down&&Math.hypot(p[0]-down[0],p[1]-down[1])>5)moved=true;const pts=[...pointers.values()];if(pts.length>1&&start.dist){setZoom(start.z*Math.hypot(pts[1][0]-pts[0][0],pts[1][1]-pts[0][1])/start.dist);}else if(pts.length===1){const k=70/projection.scale();rotation=[start.rot[0]+(p[0]-start.pts[0][0])*k,Math.max(-90,Math.min(90,start.rot[1]-(p[1]-start.pts[0][1])*k)),0];dirty=true;}});
function endPointer(e){if(!pointers.has(e.pointerId))return;const canPick=!moved&&pointers.size===1&&e.type==='pointerup';const p=local(e);pointers.delete(e.pointerId);if(canPick)pick(...p);if(pointers.size)beginGesture();else start=null;}
canvas.addEventListener('pointerup',endPointer);canvas.addEventListener('pointercancel',endPointer);canvas.addEventListener('lostpointercapture',endPointer);
canvas.addEventListener('wheel',e=>{e.preventDefault();flight=null;setZoom(zoom*Math.exp(-e.deltaY*.001));},{passive:false});
canvas.addEventListener('keydown',e=>{const keys=['ArrowLeft','ArrowRight','ArrowUp','ArrowDown','+','=','-'];if(!keys.includes(e.key))return;e.preventDefault();stopSpin();flight=null;if(e.key==='ArrowLeft')rotation[0]-=8;if(e.key==='ArrowRight')rotation[0]+=8;if(e.key==='ArrowUp')rotation[1]=Math.max(-90,rotation[1]-8);if(e.key==='ArrowDown')rotation[1]=Math.min(90,rotation[1]+8);if(e.key==='+'||e.key==='=')setZoom(zoom*1.15);if(e.key==='-')setZoom(zoom/1.15);dirty=true;});
$('in').onclick=()=>{flight=null;setZoom(zoom*1.2);};$('out').onclick=()=>{flight=null;setZoom(zoom/1.2);};
$('spin').onclick=()=>{flight=null;spinning=!spinning;$('spin').textContent=spinning?'Ⅱ Stop draaien':'▶ Laat draaien';$('spin').setAttribute('aria-pressed',String(spinning));};
$('reset').onclick=()=>{$('capitals').checked=false;selected=null;activeRegion('');focus([12,18],1);showInfo('ONZE PLANEET','De aarde','Op onze aarde is land en water. De grote stukken land noemen we werelddelen. De grote wateren noemen we oceanen.','Tik op een land om de naam te ontdekken.');};
$('belgium').onclick=()=>{selectCountry(countries.find(c=>c.id==='056'));activeRegion('Europe');focus([4.47,50.5],1.6);showInfo('HIER WONEN WIJ','België','België ligt in Europa.','Onze buurlanden zijn Nederland, Duitsland, Luxemburg en Frankrijk.');};
['names','water-names','borders','equator','grid'].forEach(id=>$(id).onchange=()=>dirty=true);
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else if(document.documentElement.requestFullscreen){largeMap(true);await document.documentElement.requestFullscreen();}else showInfo('TIP','Groter bekijken','Draai je toestel horizontaal om de wereldbol groter te bekijken.','Deze browser ondersteunt de knop voor volledig scherm niet.');}catch(e){showInfo('TIP','Groter bekijken','Open dit bestand rechtstreeks in je browser om volledig scherm te gebruiken.','Je kunt de wereldbol ook met de plusknop vergroten.');}};
document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'Verlaat volledig scherm':'Volledig scherm';resize();});

function wholeEarth(){flight=null;setZoom(1);}
function largeMap(on){const info=document.querySelector('.info');if(on)document.querySelector('main').append(info);else $('map-choices').insertBefore(info,document.querySelector('.settings'));document.body.classList.toggle('info-open',on&&!!selected);document.body.classList.toggle('globe-wide',on);document.body.classList.remove('choices-open');$('expand').textContent=on?'Kleinere kaart':'Grotere wereldbol';$('expand').setAttribute('aria-pressed',String(on));$('choices').setAttribute('aria-expanded','false');$('choices').textContent='Keuzes tonen';wholeEarth();resize();}
$('fit').onclick=wholeEarth;
$('expand').onclick=()=>largeMap(!document.body.classList.contains('globe-wide'));
$('choices').onclick=()=>{const on=document.body.classList.toggle('choices-open');$('choices').setAttribute('aria-expanded',String(on));$('choices').textContent=on?'Keuzes sluiten':'Keuzes tonen';};
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!document.fullscreenElement){if(document.body.classList.contains('choices-open'))$('choices').click();else if(document.body.classList.contains('globe-wide'))largeMap(false);}});

const closeInfo=document.createElement('button');closeInfo.className='info-close';closeInfo.type='button';closeInfo.textContent='×';closeInfo.setAttribute('aria-label','Landinfo sluiten');closeInfo.onclick=()=>document.body.classList.remove('info-open');document.querySelector('.info').prepend(closeInfo);
