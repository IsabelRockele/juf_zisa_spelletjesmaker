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
function drawEarthPhoto(rs,selected,onChoose){
 const root=document.getElementById('earth-photo'),ns='http://www.w3.org/2000/svg';
 const node=(tag,attrs,text)=>{const n=document.createElementNS(ns,tag);for(const[k,v]of Object.entries(attrs))n.setAttribute(k,v);if(text)n.textContent=text;return n;};
 root.replaceChildren();const defs=node('defs',{});root.append(defs);
 // Mirrored photographic swatches avoid hard tile seams. No raster is resized
 // on disk; the original Cloudflare asset is retained at full resolution.
 const crops=[[946,270,120],[778,446,80],[678,526,48]];
 crops.forEach(([x,y,size],i)=>{const pat=node('pattern',{id:'photo-material-'+i,width:size*2,height:size*2,patternUnits:'userSpaceOnUse'});
  for(let row=0;row<2;row++)for(let col=0;col<2;col++){
   const clipId=`photo-tile-${i}-${row}-${col}`;const clip=node('clipPath',{id:clipId});clip.append(node('rect',{x:0,y:0,width:size,height:size}));defs.append(clip);
   const cell=node('g',{transform:`translate(${col?2*size:0} ${row?2*size:0}) scale(${col?-1:1} ${row?-1:1})`});const cropped=node('g',{'clip-path':`url(#${clipId})`});cropped.append(node('image',{href:EARTH_IMAGE,x:-x,y:-y,width:1312,height:1199}));cell.append(cropped);pat.append(cell);
  }defs.append(pat);
 });
 const shade=node('radialGradient',{id:'photo-depth',cx:'48%',cy:'25%',r:'80%'});shade.append(node('stop',{'stop-color':'#fff2c2','stop-opacity':'.18'}),node('stop',{offset:'1','stop-color':'#24150b','stop-opacity':'.27'}));defs.append(shade);
 for(const [id,light,dark]of [['outer','#f8c46b','#a55c13'],['inner','#fff4ba','#c8a448']]){const grad=node('radialGradient',{id:'photo-metal-'+id,cx:'40%',cy:'35%',r:'75%'});grad.append(node('stop',{'stop-color':light}),node('stop',{offset:1,'stop-color':dark}));defs.append(grad);}
 root.append(node('image',{href:EARTH_IMAGE,x:0,y:0,width:1312,height:1199,'aria-hidden':'true'}));
 PHOTO_FACES.forEach((face,f)=>{
  rs.forEach((r,i)=>{const group=node('g',{'data-photo-layer':LAYERS[i].id,'data-face':f,'data-radius':r,role:'button',tabindex:f===1?0:-1,'aria-label':LAYERS[i].name,'aria-pressed':String(i===selected)});
   group.append(node('path',{d:photoFacePath(face,r),fill:i===0?'#74452c':i===1?'url(#photo-material-0)':`url(#photo-metal-${i===2?'outer':'inner'})`}));
   if(i>=2)group.append(node('path',{d:photoFacePath(face,r),fill:`url(#photo-material-${i-1})`,opacity:i===2?.22:.1,'pointer-events':'none'}));
   group.append(node('path',{d:photoFacePath(face,r),fill:'url(#photo-depth)','pointer-events':'none'}));
   group.append(node('path',{d:photoFacePath(face,r),fill:f===0?'#130b04':'#fff4c9',opacity:f===0?.34:f===2?.12:0,'pointer-events':'none'}));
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
