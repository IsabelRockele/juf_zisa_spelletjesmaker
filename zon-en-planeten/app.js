'use strict';
const $=id=>document.getElementById(id);
const planets=[
 {name:'Zon',kind:'Een ster',color:'#ffbb43',size:40,diameter:'Ongeveer 109 keer zo breed als de aarde',intro:'De zon is onze ster. Ze geeft ons licht en warmte. De acht planeten draaien rond haar.',look:'Een hete, lichtgevende gasbol',temperature:'Veel heter dan alle planeten',question:'Welke planeet is ons thuis?'},
 {name:'Mercurius',kind:'Rotsplaneet',color:'#b8b0a5',size:9,diameter:'Kleiner dan de aarde · de kleinste planeet',intro:'Mercurius staat het dichtst bij de zon. Op zijn grijze oppervlak zie je veel kraters.',look:'Grijs, met kraters',temperature:'Overdag heel heet, ’s nachts heel koud',question:'Zie je de ronde kuiltjes op Mercurius?'},
 {name:'Venus',kind:'Rotsplaneet',color:'#e4bc73',size:14,diameter:'Bijna even groot als de aarde',intro:'Venus zit verstopt onder dikke wolken. Haar luchtlaag houdt heel veel warmte vast.',look:'Lichte, geelwitte wolken',temperature:'De warmste planeet',question:'Mercurius staat dichter bij de zon. Waarom is Venus toch warmer?'},
 {name:'Aarde',kind:'Rotsplaneet · ons thuis',color:'#428fc6',size:15,diameter:'Onze planeet om mee te vergelijken',intro:'Dit is onze blauwe planeet. Er zijn oceanen, land en lucht. Hier leven mensen, dieren en planten.',look:'Blauw water, land en witte wolken',temperature:'Op veel plaatsen kan water vloeibaar zijn',question:'Wat maakt de aarde zo bijzonder voor ons?'},
 {name:'Mars',kind:'Rotsplaneet',color:'#c76e4d',size:11,diameter:'Ongeveer half zo breed als de aarde',intro:'Mars noemen we de rode planeet. Het roestkleurige stof geeft hem zijn kleur.',look:'Roodbruin, met rotsen en stof',temperature:'Meestal veel kouder dan op aarde',question:'Welke kleur helpt je om Mars te herkennen?'},
 {name:'Jupiter',kind:'Gasreus',color:'#d6ad88',size:30,diameter:'Ongeveer 11 keer zo breed als de aarde · de grootste',intro:'Jupiter is de grootste planeet. Je ziet banden van wolken en een grote storm: de Grote Rode Vlek.',look:'Wolkenbanden en een grote stormvlek',temperature:'Koud boven in de wolken',rings:'Ja, heel dun en moeilijk te zien',question:'Welke planeet is groter: Jupiter of de aarde?'},
 {name:'Saturnus',kind:'Gasreus',color:'#d8c28c',size:26,diameter:'Ongeveer 9 keer zo breed als de aarde',intro:'Saturnus herken je aan zijn opvallende ringen. Ze bestaan uit heel veel stukjes ijs en steen.',look:'Lichtgeel, met brede ringen',temperature:'Koud boven in de wolken',rings:'Ja, heel duidelijk zichtbaar',question:'Waaruit bestaan de ringen van Saturnus?'},
 {name:'Uranus',kind:'IJsreus',color:'#9bd8d9',size:20,diameter:'Ongeveer 4 keer zo breed als de aarde',intro:'Uranus is een lichtblauwe ijsreus. Hij draait bijna op zijn zij. Zijn luchtlaag is heel koud.',look:'Lichtblauw tot blauwgroen',temperature:'Een van de twee buitenste, heel koude planeten',rings:'Ja, smalle, donkere ringen',question:'Welke planeet lijkt qua kleur een beetje op Uranus?'},
 {name:'Neptunus',kind:'IJsreus',color:'#6599cf',size:19,diameter:'Bijna 4 keer zo breed als de aarde',intro:'Neptunus is de verste van de acht planeten. In zijn blauwe luchtlaag waaien heel sterke winden.',look:'Blauw, met wolken',temperature:'Heel koud, ver van de zon',rings:'Ja, dunne ringen',question:'Welke planeet staat het verst van de zon?'}
];
const A=Astronomy;
const canvas=$('universe'),ctx=canvas.getContext('2d');
const earthLand=topojson.feature(WORLD,WORLD.objects.countries);
let width=0,height=0,mode='orbits',selected=3,running=false,elapsed=0,last=0,dirty=true;
const starts=[0,-1.7,.3,2.2,-.7,1.1,3.8,2.7,-.3];
const buttons=[],pickers=[];let frameDays=0;let lastClockUpdate=-Infinity;
function updateClock(force=false){const now=performance.now();if(!force&&running&&now-lastClockUpdate<1000)return;const text=mode==='rotation'?'Verstreken: '+(elapsed*24).toLocaleString('nl-BE',{maximumFractionDigits:2})+' uur':'Verstreken: '+Math.floor(elapsed).toLocaleString('nl-BE')+' dagen ('+(elapsed/365.256).toLocaleString('nl-BE',{minimumFractionDigits:2,maximumFractionDigits:2})+' aardjaar)';const output=$('time-readout');if(output.textContent!==text)output.textContent=text;lastClockUpdate=now;}

const spinSelect=document.createElement('select');spinSelect.id='spin-select';spinSelect.setAttribute('aria-label','Kies een planeet om de asrotatie te bekijken');planets.slice(1).forEach((p,j)=>spinSelect.add(new Option(p.name,j+1)));spinSelect.value=3;spinSelect.hidden=true;$('space').before(spinSelect);spinSelect.onchange=()=>choose(Number(spinSelect.value));
function sphere(c,p,x,y,r){
 c.save();
 if(p.name==='Zon'){const glow=c.createRadialGradient(x,y,r*.2,x,y,r*1.65);glow.addColorStop(0,'#ffd56ba0');glow.addColorStop(1,'#ffb63d00');c.fillStyle=glow;c.beginPath();c.arc(x,y,r*1.65,0,Math.PI*2);c.fill();}
 if(p.rings){c.save();c.translate(x,y);c.rotate(-.35);c.strokeStyle=p.name==='Saturnus'?'#d7c6a5':'#9aadb066';c.lineWidth=r*(p.name==='Saturnus'?.24:.045);c.beginPath();c.ellipse(0,0,r*1.55,r*.48,0,Math.PI,Math.PI*2);c.stroke();c.restore();}
 c.beginPath();c.arc(x,y,r,0,Math.PI*2);c.clip();c.fillStyle=p.color;c.fillRect(x-r,y-r,r*2,r*2);
 if(['Jupiter','Saturnus','Venus','Neptunus'].includes(p.name))for(let i=0;i<11;i++){c.fillStyle=i%2?'#ffffff23':'#704e391f';c.beginPath();c.ellipse(x,y-r+i*r*.2,r*1.2,r*.07,-.12,0,Math.PI*2);c.fill();}
 if(p.name==='Jupiter'){c.fillStyle='#aa6549';c.beginPath();c.ellipse(x+r*.36,y+r*.3,r*.26,r*.14,-.12,0,Math.PI*2);c.fill();}
 if(p.name==='Mercurius'||p.name==='Mars')for(let i=0;i<18;i++){const a=i*2.399,rr=r*Math.sqrt((i+.5)/18)*.9;c.beginPath();c.arc(x+Math.cos(a)*rr,y+Math.sin(a)*rr,r*(.035+(i%3)*.035),0,Math.PI*2);c.fillStyle='#513e3333';c.fill();c.strokeStyle='#ffffff22';c.lineWidth=r*.012;c.stroke();}
 if(p.name==='Aarde'){
  c.fillStyle='#83b787';const projection=d3.geoOrthographic().translate([x,y]).scale(r).rotate([-12,-18]).clipAngle(90);c.beginPath();d3.geoPath(projection,c)(earthLand);c.fill();
  c.strokeStyle='#ffffffaa';c.lineWidth=r*.065;for(let i=0;i<3;i++){c.beginPath();c.ellipse(x+(i-1)*r*.3,y+(i-1)*r*.5,r*.5,r*.12,-.25,0,Math.PI*.9);c.stroke();}
 }
 const shade=c.createRadialGradient(x-r*.35,y-r*.4,r*.05,x+r*.15,y+r*.1,r*1.15);shade.addColorStop(0,'#ffffff45');shade.addColorStop(.5,'#ffffff00');shade.addColorStop(1,'#06101cbb');c.fillStyle=shade;c.fillRect(x-r,y-r,r*2,r*2);c.restore();
 if(p.rings){c.save();c.translate(x,y);c.rotate(-.35);c.strokeStyle=p.name==='Saturnus'?'#e1cfaa':'#a8b8b866';c.lineWidth=r*(p.name==='Saturnus'?.24:.045);c.beginPath();c.ellipse(0,0,r*1.55,r*.48,0,0,Math.PI);c.stroke();c.restore();}
}
function choose(i){if(mode==='rotation'&&i===0)i=3;selected=i;spinSelect.value=i||3;$('quarter').disabled=i===0||mode==='lineup';const p=planets[i];$('planet-name').textContent=p.name;$('kind').textContent=p.kind;$('intro').textContent=p.intro;$('wonder').textContent=p.question;$('facts').replaceChildren();
 for(const [label,text] of [['Plaats vanaf de zon',i?String(i)+' van de 8 planeten':'In het midden van ons zonnestelsel'],['Zo herken je mij',p.look],['Grootte',p.diameter],['Warm of koud?',p.temperature],...(i?[["Eén rondje rond de zon",A.planets[i].period.toLocaleString('nl-BE')+' aarddagen'],['Eén draai om de as',Math.abs(A.planets[i].spin).toLocaleString('nl-BE')+' uur'+(A.planets[i].spin<0?' · tegengestelde richting':'')]]:[]),...(i?[['Ringen',p.rings||'Nee']]:[])]){const div=document.createElement('div'),dt=document.createElement('dt'),dd=document.createElement('dd');dt.textContent=label;dd.textContent=text;div.append(dt,dd);$('facts').append(div);}
 const portrait=$('portrait'),c=portrait.getContext('2d');c.clearRect(0,0,600,420);sphere(c,p,300,210,p.rings?118:160);
 buttons.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));pickers.forEach((b,j)=>b.setAttribute('aria-pressed',String(i===j)));dirty=true;
}
planets.forEach((p,i)=>{
 const button=document.createElement('button');button.className='planet-target';button.setAttribute('aria-label',p.name+' bekijken');const span=document.createElement('span');span.className='model-label';span.textContent=p.name;button.append(span);button.onclick=()=>choose(i);$('planet-targets').append(button);buttons.push(button);
 const pick=document.createElement('button');pick.className='pick-planet';const icon=document.createElement('canvas');icon.width=124;icon.height=112;icon.setAttribute('aria-hidden','true');sphere(icon.getContext('2d'),p,62,56,p.rings?29:36);pick.append(icon,document.createTextNode(p.name));pick.onclick=()=>choose(i);$('planet-list').append(pick);pickers.push(pick);
});
function resize(){const box=$('space').getBoundingClientRect();width=box.width;height=box.height;const dpr=Math.min(devicePixelRatio||1,2);canvas.width=Math.round(width*dpr);canvas.height=Math.round(height*dpr);ctx.setTransform(dpr,0,0,dpr,0,0);dirty=true;}
new ResizeObserver(resize).observe($('space'));
function draw(){if(!width)return;dirty=false;ctx.clearRect(0,0,width,height);
 for(let i=0;i<85;i++){const x=((i*137.508)%997)/997*width,y=((i*73.19)%541)/541*height;ctx.fillStyle=i%5?'#c5deef45':'#fff9ce88';ctx.beginPath();ctx.arc(x,y,i%5?.7:1.3,0,Math.PI*2);ctx.fill();}
 const cx=width/2,cy=height/2-12,rx=Math.max(110,width/2-65),ry=height/2-65;
 if(mode==='rotation'){buttons.forEach(b=>b.hidden=true);drawRotation(ctx,planets[selected],A.planets[selected],cx,cy,Math.min(width*.26,height*.29),elapsed);updateClock(!running);return;}
 updateClock(!running);
 const point=(i,t)=>{const a=A.planets[i],q=A.orbit(a,t,starts[i]),f=(.18+i*.102)/(1+a.e);return {x:cx+q.x*rx*f,y:cy-q.y*ry*f-q.z*rx*f*.5};};
 for(let i=1;i<9&&mode==='orbits';i++){ctx.beginPath();for(let j=0;j<=180;j++){const v=point(i,A.planets[i].period*j/180);if(j)ctx.lineTo(v.x,v.y);else ctx.moveTo(v.x,v.y);}ctx.strokeStyle='#7393af55';ctx.lineWidth=1;ctx.stroke();}
 planets.forEach((p,i)=>{let x,y,r;
  if(mode==='lineup'){
   if(width<600){const row=Math.floor(i/3),col=i%3;x=(col+.5)*width/3;y=70+row*(height-120)/3;r=i===0?30:Math.max(11,p.size*.8);}
   else{x=(i+.55)*width/9;y=cy+(i%2?40:-40);r=i===0?28:Math.max(8,p.size*.85);}
  }else{const pos=i?point(i,elapsed):{x:cx,y:cy};x=pos.x;y=pos.y;r=i?Math.max(7,p.size*(width<600?.55:.75)):width<600?24:32;}
  const hidden=mode==='orbits'&&i>0&&running&&A.TAU*frameDays/A.planets[i].period*Math.sqrt(1+A.planets[i].e)/Math.pow(1-A.planets[i].e,1.5)>.15;buttons[i].hidden=hidden;if(hidden)return;
  sphere(ctx,p,x,y,r);const b=buttons[i];b.style.left=x+'px';b.style.top=y+'px';b.style.width=Math.max(44,r*2)+'px';b.style.height=Math.max(44,r*2)+'px';
  const label=b.firstElementChild,above=mode==='orbits'&&i>0&&y<cy;label.style.top=above?'auto':'100%';label.style.bottom=above?'100%':'auto';label.style.marginTop=above?'0':'8px';label.style.marginBottom=above?'8px':'0';
 });
}
function setMotion(value){running=value;dirty=true;$('motion').textContent=value?'Pauzeren':'Laat bewegen';$('motion').setAttribute('aria-pressed',String(value));}
function setMode(value){mode=value;setMotion(false);elapsed=0;frameDays=0;spinSelect.hidden=value!=='rotation';$('motion').disabled=value==='lineup';$('speed').disabled=value==='lineup';for(const id of ['orbits','rotation','lineup'])$(id).setAttribute('aria-pressed',String(value===id));$('speed').replaceChildren();const options=value==='rotation'?[[.01,'0,24 uur per seconde'],[.05,'1,2 uur per seconde'],[.5,'12 uur per seconde']]:[[2,'2 dagen per seconde'],[20,'20 dagen per seconde'],[365.256,'1 aardjaar per seconde']];for(const [v,t] of options)$('speed').add(new Option(t,v));$('speed').selectedIndex=1;$('advance').textContent=value==='rotation'?'1 aarddag verder':'1 aardjaar verder';$('quarter').textContent=value==='rotation'?'¼ draai van gekozen planeet':'¼ omloop van gekozen planeet';$('advance').disabled=value==='lineup';$('quarter').disabled=value==='lineup'||selected===0;$('motion-note').textContent=value==='rotation'?'De witte stip volgt één plek. De draaiing gebruikt de echte gemiddelde rotatieperiode. Bij gasreuzen is dit een denkbeeldige plek; wind en wolken kunnen anders bewegen. De asrichting is schematisch weergegeven.':'Eén klok voor alle planeten, met hun echte gemiddelde omlooptijden. Groottes en afstanden zijn niet op schaal. Kies een lager tempo als snelle bolletjes tijdelijk verdwijnen. De bolletjes zelf zijn symbolen; bekijk de asrotatie apart.';if(value==='rotation'&&selected===0)choose(3);dirty=true;}
$('motion').onclick=()=>setMotion(!running);$('orbits').onclick=()=>setMode('orbits');$('rotation').onclick=()=>setMode('rotation');$('lineup').onclick=()=>setMode('lineup');
$('advance').onclick=()=>{setMotion(false);elapsed+=mode==='rotation'?1:365.256;dirty=true;};
$('quarter').onclick=()=>{setMotion(false);const body=A.planets[selected||3];elapsed+=mode==='rotation'?Math.abs(body.spin)/24/4:body.period/4;dirty=true;};
$('names').onchange=()=>{document.querySelectorAll('.model-label').forEach(label=>label.hidden=!$('names').checked);dirty=true;};
$('reset').onclick=()=>{elapsed=0;$('speed').value='0.7';$('names').checked=true;$('names').onchange();setMode('orbits');choose(3);};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{$('fullscreen').textContent='Gebruik de schermvullende browserstand';}};
document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'Verlaat volledig scherm':'Volledig scherm';resize();});
document.addEventListener('visibilitychange',()=>{last=0;});
function animate(t){const dt=last?Math.min((t-last)/1000,.05):0;last=t;if(running&&!document.hidden){frameDays=dt*Number($('speed').value);elapsed+=frameDays;dirty=true;}if(dirty)draw();requestAnimationFrame(animate);}
setMode('orbits');choose(3);requestAnimationFrame(animate);

// Surface landmarks rotate on a sphere, rather than turning a flat picture.
function drawRotation(c,p,body,x,y,r,days){
 const degrees=A.spin(body,days)/A.rad,tilt=body.tilt>90?180-body.tilt:body.tilt;
 const projection=d3.geoOrthographic().translate([x,y]).scale(r).rotate([degrees%360,-15]).angle(tilt).clipAngle(90),path=d3.geoPath(projection,c);
 c.save();c.translate(x,y);c.rotate(-tilt*A.rad);if(p.rings){c.strokeStyle=p.name==='Saturnus'?p.color:'#a8b8b877';c.lineWidth=r*(p.name==='Saturnus'?.11:.025);c.beginPath();c.ellipse(0,0,r*1.5,r*.4,0,Math.PI,2*Math.PI);c.stroke();}c.strokeStyle='#aac2d8';c.setLineDash([5,5]);c.beginPath();c.moveTo(0,-r*1.35);c.lineTo(0,r*1.35);c.stroke();c.restore();
 c.save();c.beginPath();c.arc(x,y,r,0,A.TAU);c.clip();c.fillStyle=p.color;c.fill();
 if(p.name==='Aarde'){c.beginPath();path(earthLand);c.fillStyle='#8cbd8c';c.fill();}else if(p.rings||p.name==='Venus'){for(let lat=-60;lat<=60;lat+=20){c.beginPath();path(d3.geoCircle().center([0,90]).radius(90-lat)());c.fillStyle=lat%40===0?'#ffffff18':'#40312e12';c.fill();}}
 c.beginPath();path(d3.geoGraticule().step([45,30])());c.strokeStyle='#ffffff38';c.lineWidth=1;c.stroke();
 function spot(lon,lat,radius,color){c.beginPath();path(d3.geoCircle().center([lon,lat]).radius(radius)());c.fillStyle=color;c.fill();}
 if(p.name==='Mars'||p.name==='Mercurius')for(let j=0;j<20;j++)spot(j*137.5%360,-65+(j*31)%130,3+j%3,'#49392855');
 if(p.name==='Jupiter')spot(40,-22,12,'#ac654b');spot(0,12,4,'#ffffff');
 const shade=c.createRadialGradient(x-r*.3,y-r*.3,0,x,y,r);shade.addColorStop(0,'#ffffff12');shade.addColorStop(.8,'#00112800');shade.addColorStop(1,'#00112866');c.fillStyle=shade;c.fillRect(x-r,y-r,2*r,2*r);c.restore();
 if(p.rings){c.save();c.translate(x,y);c.rotate(-tilt*A.rad);c.strokeStyle=p.name==='Saturnus'?p.color:'#a8b8b877';c.lineWidth=r*(p.name==='Saturnus'?.11:.025);c.beginPath();c.ellipse(0,0,r*1.5,r*.4,0,0,Math.PI);c.stroke();c.restore();}
 c.textAlign='center';c.fillStyle='#edf6fb';c.font='bold 18px Arial';if($('names').checked)c.fillText(p.name,x,32);c.font='15px Arial';c.fillText((body.spin<0?'Tegengestelde draaiing · ':'')+'1 draai: '+Math.abs(body.spin).toLocaleString('nl-BE')+' uur',x,height-25);
 canvas.dataset.days=String(days);canvas.dataset.spin=String(A.spin(body,days));canvas.dataset.planet=String(selected);
}
