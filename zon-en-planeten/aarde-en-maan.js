/* Educational schematics, not an ephemeris or a scale model. */
(()=>{'use strict';
const $=id=>document.getElementById(id),svg=$('scene'),land=topojson.feature(WORLD,WORLD.objects.countries),tau=Math.PI*2;
let mode='day',playing=false,turn=135,orbit=230,moment=50,last=0;
const lessons={
 day:{title:'Waarom wordt het nacht?',text:'De zon geeft licht. De kant van de aarde naar de zon heeft dag. Aan de andere kant is het nacht. De aarde draait: zo komt een plek om de beurt in het licht en in het donker.',question:'Volg het witte stipje. Wanneer wordt het daar nacht?'},
 solar:{title:'De maan staat ertussen',text:'Soms staan de zon, de maan en de aarde precies op één lijn. De maan houdt dan zonlicht tegen. Haar schaduw valt op een klein deel van de aarde. Daar zien mensen een zonsverduistering.',question:'Welk hemellichaam houdt hier het zonlicht tegen?'},
 lunar:{title:'De aarde staat ertussen',text:'Soms staan de zon, de aarde en de maan precies op één lijn. De maan gaat dan door de schaduw van de aarde. Dat is een maansverduistering. De maan kan dan roodachtig lijken.',question:'Van wie is de schaduw die op de maan valt?'}
};
const circle=(x,y,r,fill,extra='')=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${fill}" ${extra}/>`;
const text=(x,y,t,extra='')=>`<text x="${x}" y="${y}" text-anchor="middle" ${extra}>${t}</text>`;
function half(x,y,r,angle){const a=angle-Math.PI/2,b=angle+Math.PI/2;return `M${x+r*Math.cos(a)},${y+r*Math.sin(a)} A${r},${r} 0 0 1 ${x+r*Math.cos(b)},${y+r*Math.sin(b)} Z`;}
function cone(s,b,rs,rb,length,penumbra=false){let dx=b.x-s.x,dy=b.y-s.y,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d,px=-uy,py=ux;const tip=penumbra?length:Math.min(length,rb*d/(rs-rb));const far=penumbra?rb+tip*(rs+rb)/d:Math.max(0,rb-tip*(rs-rb)/d);return `M${b.x+px*rb},${b.y+py*rb} L${b.x+ux*tip+px*far},${b.y+uy*tip+py*far} L${b.x+ux*tip-px*far},${b.y+uy*tip-py*far} L${b.x-px*rb},${b.y-py*rb} Z`;}
function render(){
 const mobile=$('drawing').clientWidth<600,W=mobile?420:1000,H=mobile?600:560,S={x:mobile?210:100,y:mobile?90:280},E={x:mobile?210:640,y:mobile?340:280},rs=mobile?50:72,re=mobile?44:64,rm=mobile?18:25,R=mobile?112:170;
 const dx=E.x-S.x,dy=E.y-S.y,d=Math.hypot(dx,dy),ux=dx/d,uy=dy/d,px=-uy,py=ux,angle=Math.atan2(dy,dx),phase=orbit*Math.PI/180;
 const offset=(moment/100-.5)*re*3.6;
 const M=mode==='day'?{x:E.x+Math.cos(phase)*R,y:E.y+Math.sin(phase)*R}:{x:E.x+ux*R*(mode==='solar'?-1:1)+px*offset,y:E.y+uy*R*(mode==='solar'?-1:1)+py*offset};
 svg.setAttribute('viewBox',`0 0 ${W} ${H}`);svg.dataset.mode=mode;svg.dataset.turn=turn.toFixed(2);svg.dataset.moment=moment.toFixed(2);
 const labels=$('labels').checked,fs=mobile?18:23;
 let out=`<title id="scene-title">${lessons[mode].title}</title><desc id="scene-description">${lessons[mode].text}</desc><defs><clipPath id="earth-clip">${circle(E.x,E.y,re,'white')}</clipPath><clipPath id="moon-clip">${circle(M.x,M.y,rm,'white')}</clipPath><radialGradient id="sun-fill"><stop stop-color="#fff5b4"/><stop offset=".7" stop-color="#ffcd53"/><stop offset="1" stop-color="#f29c35"/></radialGradient></defs>`;
 // A few restrained stars leave the instructional diagram uncluttered.
 for(let i=0;i<32;i++)out+=circle((i*137+34)%W,(i*97+21)%H,1,'#b7d5e0','opacity=".35"');
 for(const a of [-.5,0,.5]){const start={x:S.x+ux*(rs+18)+px*rs*a,y:S.y+uy*(rs+18)+py*rs*a},end={x:E.x+ux*re+px*rs*a,y:E.y+uy*re+py*rs*a};out+=`<path d="M${start.x},${start.y} L${end.x},${end.y}" stroke="#ffe49a" stroke-width="2" opacity=".55"/>`;const ax=start.x+(end.x-start.x)*.36,ay=start.y+(end.y-start.y)*.36;out+=`<path d="M${ax-ux*10+px*5},${ay-uy*10+py*5} L${ax},${ay} L${ax-ux*10-px*5},${ay-uy*10-py*5}" fill="none" stroke="#ffe49a" stroke-width="2"/>`;}
 let shadow='';
 if(mode==='day')out+=circle(E.x,E.y,R,'none','stroke="#b9d1df" stroke-dasharray="5 8" opacity=".35"');
 else{const blocker=mode==='solar'?M:E,br=mode==='solar'?rm:re;shadow=cone(S,blocker,rs,br,1100);out+=`<path d="${cone(S,blocker,rs,br,1100,true)}" fill="#020714" opacity=".25"/><path d="${shadow}" fill="#00030c" opacity=".8" stroke="#8694b3" stroke-width="1"/>`;}
 out+=circle(S.x,S.y,rs+9,'#ffd979','opacity=".12"')+circle(S.x,S.y,rs,'url(#sun-fill)');
 const projection=d3.geoOrthographic().scale(re).translate([E.x,E.y]).rotate(mode==='day'?[turn,-90]:[15,0]).clipAngle(90),geo=d3.geoPath(projection);
 out+=circle(E.x,E.y,re,'#398dbb')+`<path d="${geo(land)}" fill="#a8d09a" stroke="#478d89" stroke-width=".35"/>`;
 out+=`<path d="${half(E.x,E.y,re,angle)}" fill="#061327" opacity=".85"/>`;
 if(mode==='solar')out+=`<path d="${shadow}" fill="#050714" opacity=".9" clip-path="url(#earth-clip)"/>`;
 out+=circle(E.x,E.y,re,'none','stroke="#acd8e9" stroke-width="1.5"');
 out+=circle(M.x,M.y,rm,'#d7d9d5');
 for(const [a,b,r] of [[-.35,-.3,.16],[.3,.2,.22],[-.2,.45,.12]])out+=circle(M.x+a*rm,M.y+b*rm,r*rm,'#a4aaa8');
 const moonAngle=Math.atan2(M.y-S.y,M.x-S.x);out+=`<path d="${half(M.x,M.y,rm,moonAngle)}" fill="#10172a" opacity=".85"/>`;
 if(mode==='lunar')out+=`<path d="${shadow}" fill="#7d3527" opacity=".95" clip-path="url(#moon-clip)"/>`;
 if(labels){out+=text(S.x,mobile?Math.max(26,S.y-rs-15):S.y+rs+38,'Zon',`font-size="${fs}" class="sun-text"`);out+=text(E.x,E.y+re+30,'Aarde',`font-size="${fs}"`);const labelX=mobile?M.x+(M.x<E.x?-28:28):M.x;out+=text(labelX,M.y-rm-16,'Maan',`font-size="${fs}"`);}
 if(mode==='day'){
  const a=turn*Math.PI/180,qx=Math.cos(a),qy=-Math.sin(a),isDay=qx*ux+qy*uy<0;
  out+=circle(E.x+qx*re*.74,E.y+qy*re*.74,5,'#fff','stroke="#152334" stroke-width="2"');
  const status=isDay?'Het witte stipje heeft dag.':'Het witte stipje heeft nacht.';
  out+=text(W/2,H-46,status,`font-size="${fs}"`);
  if($('observation').textContent!==status)$('observation').textContent=status;
 }else{
  const centered=Math.abs(moment-50)<12;
  const status=centered?(mode==='solar'?'De schaduw van de maan valt op de aarde.':'De maan staat in de schaduw van de aarde.'):'Verschuif de maan. Zoek waar de schaduw terechtkomt.';
  if($('observation').textContent!==status)$('observation').textContent=status;
  out+=text(W/2,H-40,mode==='solar'?'Zon → maan → aarde':'Zon → aarde → maan',`font-size="${fs}"`);
 }
 svg.innerHTML=out;
}
function pause(){playing=false;$('play').textContent='▶ Laat bewegen';$('play').setAttribute('aria-pressed','false');}
function sync(){ $('earth-turn').value=turn;$('moon-turn').value=orbit;$('moment').value=moment;render();}
function select(next){mode=next;pause();turn=135;orbit=230;moment=50;for(const b of document.querySelectorAll('button[data-mode]'))b.setAttribute('aria-pressed',String(b.dataset.mode===mode));$('earth-control').hidden=$('moon-control').hidden=mode!=='day';$('eclipse-control').hidden=mode==='day';$('lesson-title').textContent=lessons[mode].title;$('explanation').textContent=lessons[mode].text;$('question').textContent=lessons[mode].question;sync();}
document.querySelectorAll('button[data-mode]').forEach(b=>b.onclick=()=>select(b.dataset.mode));
$('play').onclick=()=>{if(playing)return pause();if(mode!=='day'&&moment>=99)moment=0;playing=true;last=performance.now();$('play').textContent='Ⅱ Pauzeer';$('play').setAttribute('aria-pressed','true');};
$('reset').onclick=()=>select(mode);$('labels').onchange=render;
$('earth-turn').oninput=e=>{pause();turn=Number(e.target.value);sync();};$('moon-turn').oninput=e=>{pause();orbit=Number(e.target.value);sync();};$('moment').oninput=e=>{pause();moment=Number(e.target.value);sync();};
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen();}catch{$('fullscreen').textContent='Volledig scherm niet beschikbaar';}};
document.addEventListener('fullscreenchange',()=>{$('fullscreen').textContent=document.fullscreenElement?'Verlaat volledig scherm':'Volledig scherm';});
document.addEventListener('visibilitychange',()=>{last=performance.now();});
new ResizeObserver(render).observe($('drawing'));
function frame(now){const dt=Math.min((now-last)/1000,.05);last=now;if(playing&&!document.hidden){if(mode==='day'){turn=(turn+dt*22)%360;orbit=(orbit-dt*1.6+360)%360;}else{moment=Math.min(100,moment+dt*7);if(moment===100)pause();}sync();}requestAnimationFrame(frame);}select('day');requestAnimationFrame(frame);
})();
