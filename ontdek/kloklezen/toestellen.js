'use strict';
const Toestel=(()=>{
 const donker='#153b4d';
 function rect(c,x,y,w,h,r,bg,rand=donker,d=2){
  c.beginPath();c.roundRect(x,y,w,h,r);c.fillStyle=bg;c.fill();if(d){c.lineWidth=d;c.strokeStyle=rand;c.stroke()}
 }
 function wekker(c,x,y,w,s,hulp,kleur){
  c.save();c.translate(x,y);c.scale(w/200,w/200);
  rect(c,-29,-55,58,14,6,'#ffb661');rect(c,46,-51,20,10,4,'#567788');
  for(const z of [-71,49])rect(c,z,32,22,18,5,donker);
  rect(c,-98,-44,196,87,20,kleur||'#319297');
  rect(c,-98,-46,196,82,19,kleur||'#9bdfdb');
  rect(c,-84,-33,168,56,11,'white',donker,3);
  c.textAlign='center';c.textBaseline='middle';c.fillStyle='#000';
  c.font='bold '+(s.length>5?33:43)+'px Arial';
  if(hulp?.uur&&s.length===5){
   c.fillStyle=hulp.uur;c.fillText(s.slice(0,2),-34,-3);c.fillStyle=donker;c.fillText(':',0,-5);
   c.fillStyle=hulp.minuut;c.fillText(s.slice(-2),34,-3)
  }else c.fillText(s,0,-3,152);
  c.restore()
 }
 function behuizing(c,x,y,w){
  c.save();c.translate(x,y);c.scale(w/200,w/200);
  const rand='#122c39';
  function verloop(x1,y1,x2,y2,...kleuren){
   const g=c.createLinearGradient(x1,y1,x2,y2);
   kleuren.forEach((v,i)=>g.addColorStop(i/(kleuren.length-1),v));return g
  }
  function kast(schaal,dy,vulling,lijn,dikte){
   c.save();c.translate(0,dy);c.scale(schaal,schaal);
   c.beginPath();c.moveTo(0,-85);
   c.bezierCurveTo(55,-85,91,-58,91,-8);
   c.bezierCurveTo(91,38,53,79,20,79);
   c.lineTo(-20,79);c.bezierCurveTo(-53,79,-91,38,-91,-8);
   c.bezierCurveTo(-91,-58,-55,-85,0,-85);
   c.closePath();c.fillStyle=vulling;c.fill();
   c.strokeStyle=lijn;c.lineWidth=dikte;c.stroke();c.restore()
  }
  // Drukknoppen met een metalen hals en afgeronde rubberen kap.
  for(const a of [-.67,0,.67]){
   c.save();c.rotate(a);
   rect(c,-13,-98,26,22,3,verloop(-13,0,13,0,'#647786','#eef5fa','#536a78'),rand,3);
   rect(c,-21,-107,42,16,5,a?verloop(0,-107,0,-91,'#879ca7','#405764','#1f333c'):verloop(0,-107,0,-91,'#ffd484','#ff952b','#c55710'),rand,3);
   rect(c,-16,-105,32,2,1,'#ffffff90',rand,0);c.restore()
  }
  rect(c,-16,69,32,23,8,rand);
  rect(c,-9,80,18,6,3,'white',rand,0);
  kast(1,3,verloop(-90,0,90,0,'#456677','#152e3b','#0a1e2b'),rand,3);
  kast(.99,-2,verloop(-46,-78,36,68,'#77ede1','#27b8b2','#088481','#046064'),rand,2);
  kast(.94,-3,'transparent','#ffffff68',1.8);
  for(const z of [-1,1]){
   c.save();c.scale(z,1);
   c.beginPath();c.moveTo(83,8);c.quadraticCurveTo(77,42,40,65);
   c.quadraticCurveTo(58,38,62,27);c.lineTo(83,8);
   c.fillStyle='#153746';c.fill();c.restore()
  }
  return {rand,verloop}
 }
 function analogeStopwatch(c,x,y,w,seconden){
  const {rand,verloop}=behuizing(c,x,y,w);
  c.translate(0,-4);
  function cirkel(r,kleur){
   c.fillStyle=kleur;c.beginPath();c.arc(0,0,r,0,Math.PI*2);c.fill()
  }
  cirkel(75,rand);
  cirkel(73.5,verloop(-34,-65,38,64,'#d7f0f3','#536b77','#e4fbfa'));
  cirkel(71.5,rand);cirkel(70,'white');
  const stap=Math.PI/30;
  for(let i=0;i<60;i++){
   c.save();c.rotate(i*stap);c.fillStyle=rand;
   if(i%5===0)c.fillRect(-1.35,-68,2.7,11);
   else c.fillRect(-.72,-68,1.44,6);
   c.restore()
  }
  // De punt stopt vlak voor het bijbehorende streepje.
  const punt=seconden%5===0?57:62;
  c.save();c.rotate(seconden*stap);
  c.fillStyle='#cc2431';
  c.beginPath();c.moveTo(-2.2,12);c.lineTo(-1.55,-punt+5);
  c.lineTo(-2.65,-punt+5);c.lineTo(0,-punt);
  c.lineTo(2.65,-punt+5);c.lineTo(1.55,-punt+5);c.lineTo(2.2,12);
  c.closePath();c.fill();c.restore();
  // Een witte uitsparing houdt de cijfers leesbaar als de wijzer eronder loopt.
  c.font='bold 14.5px Arial';c.textAlign='center';c.textBaseline='middle';
  c.strokeStyle='white';c.lineJoin='round';c.lineWidth=2.6;c.fillStyle=rand;
  for(let i=5;i<=60;i+=5){
   const afstand=i===15||i===45?42:44;
   const dx=Math.sin(i*stap)*afstand,dy=-Math.cos(i*stap)*afstand+.6;
   c.strokeText(String(i),dx,dy);c.fillText(String(i),dx,dy)
  }
  cirkel(5,rand);cirkel(3,'#dbe6ea');cirkel(1.6,'#526976');
  c.restore()
 }
 function stopwatch(c,x,y,w,s){
  const {rand,verloop}=behuizing(c,x,y,w);
  // Verzonken lcd met een smalle lichtreflectie langs de bovenkant.
  rect(c,-77,-48,154,80,17,verloop(0,-48,0,32,'#071c28','#45616b','#b5ece5'),rand,2);
  rect(c,-73,-44,146,72,14,'#233c46',rand,2);
  rect(c,-67,-38,134,60,9,verloop(0,-38,0,22,'#acbfb2','#e1ece0','#f4f8e9'),rand,2);
  rect(c,-20,44,40,10,5,'#085558','#459f9b',1.5);
  for(const i of [-11,0,11])rect(c,i-2,47,4,4,2,rand,rand,0);
  // Zevensegmentencijfers. De komma en dubbele punt blijven apart leesbaar.
  const segmenten=['abcdef','bc','abdeg','abcdg','bcfg','acdfg','acdefg','abc','abcdefg','abcdfg'];
  const breedte=v=>v===':'||v===','?10:25;
  const lengte=[...s].reduce((n,v)=>n+breedte(v),0);
  c.translate(0,-8);c.scale(116/lengte,s.length>5?.93:1.04);c.translate(-lengte/2,0);
  c.fillStyle='#101e20';
  function streep(x,y,l,hoek){
   c.save();c.translate(x,y);c.rotate(hoek);c.beginPath();
   c.moveTo(-l/2,0);c.lineTo(-l/2+2,-2.1);c.lineTo(l/2-2,-2.1);
   c.lineTo(l/2,0);c.lineTo(l/2-2,2.1);c.lineTo(-l/2+2,2.1);c.closePath();c.fill();c.restore()
  }
  for(const v of s){
   if(v===':'){for(const yy of [-9,5])c.fillRect(2,yy,6,5)}
   else if(v===','){c.fillRect(1,13,6,6);c.beginPath();c.moveTo(7,18);c.lineTo(1,24);c.lineTo(2,18);c.fill()}
   else for(const z of segmenten[v]){
    if('adg'.includes(z))streep(12.5,z==='a'?-17:z==='d'?17:0,15,0);
    else streep('bc'.includes(z)?20.5:4.5,'bf'.includes(z)?-8.5:8.5,16,Math.PI/2)
   }
   c.translate(breedte(v),0)
  }
  c.restore()
 }
 function beeld(s,hulp,kleur){
  const c=document.createElement('canvas');c.width=800;c.height=456;
  wekker(c.getContext('2d'),400,228,785,s,hulp,kleur);c.style.cssText='display:block;width:82%;margin:10px auto';return c
 }
 return {beeld,wekker,stopwatch,analogeStopwatch};
})();
