/* Mean two-body teaching model. Days are 86400 s; angles are radians.
   Sources, conventions and deliberate omissions: BEWEGINGEN.md. */
(function(root){'use strict';
const TAU=2*Math.PI,rad=Math.PI/180;
// Sidereal periods, signed sidereal rotation, eccentricity, orbit inclination,
// obliquity. Negative rotation uses the north-pole convention (no double flip).
const planets=[null,
 {period:87.969,spin:1407.6,e:.2056,inc:7.004,tilt:.034},
 {period:224.701,spin:-5832.6,e:.0068,inc:3.395,tilt:177.36},
 {period:365.256,spin:23.9345,e:.0167,inc:0,tilt:23.44},
 {period:686.980,spin:24.6229,e:.0935,inc:1.848,tilt:25.19},
 {period:4332.589,spin:9.925,e:.0487,inc:1.304,tilt:3.13},
 {period:10755.699,spin:10.656,e:.052,inc:2.486,tilt:26.73},
 {period:30685.4,spin:-17.24,e:.0469,inc:.770,tilt:97.77},
 {period:60189.018,spin:16.11,e:.0097,inc:1.770,tilt:28.32}];
const moon={period:27.3217,a:384400,e:.0549,inc:5.145,radius:1737.4};
const earthRadius=6371,sunRadius=695700,AU=149597870.7;
const wrap=x=>((x%TAU)+TAU)%TAU;
function eccentric(M,e){M=wrap(M);let E=M;for(let i=0;i<12;i++){const d=(E-e*Math.sin(E)-M)/(1-e*Math.cos(E));E-=d;if(Math.abs(d)<1e-13)break;}return E;}
function orbit(body,days,phase=0){const mean=phase+TAU*days/body.period,E=eccentric(mean,body.e),x=Math.cos(E)-body.e,y=Math.sqrt(1-body.e**2)*Math.sin(E);return {x,y:y*Math.cos(body.inc*rad),z:y*Math.sin(body.inc*rad),mean,E,r:1-body.e*Math.cos(E),angle:Math.atan2(y,x)};}
function spin(body,days){return TAU*days*24/body.spin;}
function moonState(days,phase=230*rad){
 const q=orbit(moon,days,phase),sunAngle=TAU*days/planets[3].period,c=Math.cos(sunAngle),s=Math.sin(sunAngle);
 // Perigee points towards the Sun at t=0. Co-rotating display keeps Sun left.
 const x=-q.x*moon.a,y=-q.y*moon.a,z=-q.z*moon.a;
 return {x:x*c+y*s,y:-x*s+y*c,z,mean:q.mean,spin:q.mean-sunAngle,
  earthSpin:spin(planets[3],days)-sunAngle,r:q.r*moon.a,sunAngle};
}
function eclipse(days,kind){
 const m=moonState(days,kind==='solar'?0:Math.PI),solar=kind==='solar';
 // Distances and cone radii in km, independent of display sizes.
 const distance=solar?-m.x:m.x,transverse=Math.hypot(m.y,m.z);
 const sourceDistance=solar?AU+m.x:AU,blocker=solar?moon.radius:earthRadius;
 const umbra=blocker-distance*(sunRadius-blocker)/sourceDistance;
 const penumbra=blocker+distance*(sunRadius+blocker)/sourceDistance;
 const target=solar?earthRadius:moon.radius;
 const hit=distance>0&&transverse<penumbra+target;
 const core=distance>0&&transverse<Math.abs(umbra)+target;
 return {...m,distance,transverse,umbra,penumbra,target,hit,core,
  total:!solar&&umbra>target&&transverse<umbra-target};
}
const api={TAU,rad,planets,moon,earthRadius,sunRadius,AU,wrap,eccentric,orbit,spin,moonState,eclipse};
root.Astronomy=api;if(typeof module!=='undefined'&&module.exports)module.exports=api;
})(globalThis);
