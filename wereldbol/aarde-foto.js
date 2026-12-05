'use strict';
// Photographic materials are illustrative. All radial boundaries are computed,
// using the same normalized radius on all three projected cut faces.
const EARTH_IMAGE='https://zisa-drukknopprenten.pages.dev/wereldorientatie/aarde-lagen-realistisch.png';
const PHOTO_CENTER=[656,612];
const PHOTO_FACES=[
 [[656,44],[532,116],[432,428],[432,742]],
 [[656,44],[957,60],[1198,326],[1198,640]],
 [[432,742],[666,836],[1076,764],[1198,640]]
];
function photoPoint(p,r){return p.map((v,i)=>PHOTO_CENTER[i]+r*(v-PHOTO_CENTER[i]));}
function photoFacePath(face,r){const p=face.map(v=>photoPoint(v,r));return `M${PHOTO_CENTER} L${p[0]} C${p[1]} ${p[2]} ${p[3]} Z`;}
// Original material boundaries are used only as texture coordinates. Their
// geometry does not determine the displayed scientific layer boundaries.
const MATERIAL_FACES=[
 [[[656,278],[574,302],[519,492],[522,677]],[[656,471],[619,494],[604,564],[606,630]]],
 [[[656,278],[824,294],[954,463],[953,622]],[[656,471],[716,481],[761,550],[764,611]]],
 [[[522,677],[670,691],[878,659],[953,622]],[[606,630],[654,635],[744,629],[764,611]]]
];
function curvePoint(c,t){const u=1-t;return [0,1].map(k=>u*u*u*c[0][k]+3*u*u*t*c[1][k]+3*u*t*t*c[2][k]+t*t*t*c[3][k]);}
function mixPoint(a,b,t){return a.map((v,k)=>v+(b[k]-v)*t);}
function textureMatrix(s,d){
 const ux=s[1][0]-s[0][0],uy=s[1][1]-s[0][1],vx=s[2][0]-s[0][0],vy=s[2][1]-s[0][1],det=ux*vy-vx*uy;
 if(Math.abs(det)<1e-8)return null;
 const dx=d[1][0]-d[0][0],dy=d[1][1]-d[0][1],ex=d[2][0]-d[0][0],ey=d[2][1]-d[0][1];
 const a=(dx*vy-ex*uy)/det,b=(dy*vy-ey*uy)/det,c=(ex*ux-dx*vx)/det,e=(ey*ux-dy*vx)/det;
 return [a,b,c,e,d[0][0]-a*s[0][0]-c*s[0][1],d[0][1]-b*s[0][0]-e*s[0][1]];
}
function mapMaterial(node,defs,face,f,i,rs){
 const group=node('g',{'pointer-events':'none','aria-hidden':'true'}),outer=rs[i],inner=rs[i+1]||0;
 const bounds=[face.map(p=>photoPoint(p,.982)),...MATERIAL_FACES[f]];
 const sourceOuter=bounds[i-1],sourceInner=i===3?Array(4).fill(PHOTO_CENTER):bounds[i];
 const at=(t,v)=>({s:mixPoint(curvePoint(sourceOuter,t),curvePoint(sourceInner,t),v),d:photoPoint(curvePoint(face,t),outer+(inner-outer)*v)});
 const add=(tri,id)=>{const s=tri.map(p=>p.s),d=tri.map(p=>p.d),matrix=textureMatrix(s,d);if(!matrix)return;
  // A subpixel overlap prevents hairline cracks between texture triangles.
  // The enclosing exact layer clip still fixes the geological boundary.
  const center=d[0].map((_,k)=>(d[0][k]+d[1][k]+d[2][k])/3);
  const points=d.map(p=>{const len=Math.hypot(p[0]-center[0],p[1]-center[1]);return p.map((v,k)=>v+(v-center[k])*.45/len);});
  const clip=node('clipPath',{id});clip.append(node('polygon',{points:points.map(p=>p.join(',')).join(' ')}));defs.append(clip);
  const tile=node('g',{'clip-path':`url(#${id})`});tile.append(node('use',{href:'#original-earth-material',transform:`matrix(${matrix.join(' ')})`}));group.append(tile);
 };
 for(let a=0;a<24;a++)for(let v=0;v<3;v++){
  const p=[at(a/24,v/3),at((a+1)/24,v/3),at((a+1)/24,(v+1)/3),at(a/24,(v+1)/3)];
  add([p[0],p[1],p[2]],`material-${f}-${i}-${a}-${v}-a`);add([p[0],p[2],p[3]],`material-${f}-${i}-${a}-${v}-b`);
 }
 return group;
}
function drawEarthPhoto(rs,selected,onChoose){
 const root=document.getElementById('earth-photo'),ns='http://www.w3.org/2000/svg';
 const node=(tag,attrs,text)=>{const n=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))n.setAttribute(k,v);if(text)n.textContent=text;return n;};
 root.replaceChildren();const defs=node('defs',{});root.append(defs);

 defs.append(node('image',{id:'original-earth-material',href:EARTH_IMAGE,x:0,y:0,width:1312,height:1199}));
 root.append(node('image',{href:EARTH_IMAGE,x:0,y:0,width:1312,height:1199,'aria-hidden':'true'}));
 PHOTO_FACES.forEach((face,f)=>{
  rs.forEach((r,i)=>{const group=node('g',{'data-photo-layer':LAYERS[i].id,'data-face':f,'data-radius':r,role:'button',tabindex:f===1?0:-1,'aria-label':LAYERS[i].name,'aria-pressed':String(i===selected)});
   group.append(node('path',{d:photoFacePath(face,r),fill:LAYERS[i].color}));
   if(i>0){const id=`material-layer-${f}-${i}`,clip=node('clipPath',{id});clip.append(node('path',{d:photoFacePath(face,r)}));defs.append(clip);const texture=mapMaterial(node,defs,face,f,i,rs);texture.setAttribute('clip-path',`url(#${id})`);group.append(texture);}
   group.onclick=()=>onChoose(i);group.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onChoose(i);root.querySelector(`[data-face="${f}"][data-photo-layer="${LAYERS[i].id}"]`).focus();}};root.append(group);
  });
 });
 // Direct labels belong to one visible face and are separate from the thin
 // crust target. Larger sidebar buttons remain available at every screen size.
 const angle=.78,face=PHOTO_FACES[1],a=face[0],b=face[3],ys=[180,380,600,820];
 LAYERS.forEach((layer,i)=>{const r=i===3?rs[3]*.45:(rs[i]+rs[i+1])/2;
  const x=656+r*((a[0]-656)*Math.cos(angle)+(b[0]-656)*Math.sin(angle));
  const y=612+r*((a[1]-612)*Math.cos(angle)+(b[1]-612)*Math.sin(angle));
  const g=node('g',{'data-photo-label':layer.id,tabindex:0,role:'button','aria-label':'Bekijk '+layer.name});
  root.append(node('path',{d:`M${x} ${y} L1250 ${ys[i]} L1280 ${ys[i]}`,fill:'none',stroke:'#eefbff','stroke-width':2,'pointer-events':'none'}),node('circle',{cx:x,cy:y,r:5,fill:'#fff','pointer-events':'none'}));
  g.append(node('rect',{x:1270,y:ys[i]-31,width:290,height:62,rx:14,fill:i===selected?'#fff5cf':'#183e50',stroke:i===selected?'#f4cc68':'#91b6c4','stroke-width':2}),node('text',{x:1285,y:ys[i]+10,'font-size':32,'font-weight':700,fill:i===selected?'#493823':'#fff'},`${i+1} ${layer.name}`));
  g.onclick=()=>onChoose(i);g.onkeydown=e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();onChoose(i);root.querySelector(`[data-photo-label="${layer.id}"]`).focus();}};root.append(g);
 });
}
