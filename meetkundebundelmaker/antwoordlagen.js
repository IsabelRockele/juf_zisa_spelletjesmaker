// Bewaar de gegeven figuren en vul alleen in de sleutel de ontbrekende delen aan.
(()=>{
 const color='#0068b4';
 const path=d=>`<path d="${d}" style="stroke:${color};stroke-width:2.5;fill:none"/>`;
 function lines(base,parallel){
  return function(type,v){
   const html=base(type,v),d=document.createElement('div');
   d.innerHTML=html;
   const pics=[...d.querySelectorAll('svg')];
   if(type.endsWith('Find')){
    // In één beeld snijden de twee rechten elkaar zonder een rechte hoek te vormen.
    if(state.solutionMode)pics.forEach((s,i)=>{
     if(i!==(parallel?2:1))s.querySelector('path').style.cssText='stroke:'+color+';stroke-width:4';
    });
   }else if(type.endsWith('Statements')){
    if(!parallel){
     pics[0].insertAdjacentHTML('beforeend','<text x="12" y="146">f</text>');
     d.querySelectorAll('label')[2].lastChild.textContent='d en f zijn evenwijdig.';
    }
    if(state.solutionMode)d.querySelectorAll('.box').forEach((b,i)=>{
     if((parallel?[1,3]:[2]).includes(i)){b.textContent='×';b.style.cssText='text-align:center;line-height:1;color:'+color}
    });
   }else if(!state.solutionMode)return html;
   else if(type.endsWith('Judge')){
    d.querySelectorAll('.yes-no').forEach((row,i)=>{
     const answer=row.children[+(i!==0)];
     answer.querySelector('.box').textContent='×';answer.style.color=color;
    });
   }else if(type.endsWith('ThroughPoint')||type.endsWith('ThroughLine')){
    const marks=parallel?[type.endsWith('ThroughLine')?'M45 95L560 65M45 145L560 115M315 8V164':
     'M45 127.864L560 97.864M45 147.427L560 117.427']:
     ['M65 6V92M65 65H75V75','M122.593 2L83.482 98','M105 7V96M105 60H115V70'];
    pics.forEach((s,i)=>s.insertAdjacentHTML('afterbegin',path(marks[i])));
   }else{
    d.querySelectorAll('.cm-grid').forEach((el,i)=>{
     const a=i?'c':'a',b=i?'d':'b';
     const level=parallel?!i:i;
     el.innerHTML=`<svg viewBox="0 0 220 140" style="width:100%;height:100%">${path(level?'M25 35H204M25 98H204':parallel?'M25 30L199 113M25 110L199 27':'M25 75H205M115 15V125M115 62H128V75')}<g font-size="16" fill="${color}"><text x="9" y="${level||parallel?36:78}">${a}</text><text x="${level||parallel?9:125}" y="${level?103:parallel?115:22}">${b}</text></g></svg>`;
    });
   }
   return d.innerHTML
  }
 }
 parallelSheet=lines(parallelSheet,true);
 perpendicularSheet=lines(perpendicularSheet,false);
 const scenes=perpendicularFindScenes;
 perpendicularFindScenes=function(){
  const html=scenes();
  if(!state.solutionMode)return html;
  const marks=['M60 8V82 M8 45H112','','M18 8V25H112','M60 10V80 M12 45H108'];
  let i=0;
  return html.replace(/<\/svg>/g,()=>{const mark=marks[i++];return (mark?path(mark):'')+'</svg>'});
 };
 const sort=triangleSortHTML;
 triangleSortHTML=function(v=0){
  const d=document.createElement('div');d.innerHTML=sort(v);
  // Exacte types in plaats van driehoeken die bijna recht of gelijkzijdig lijken.
  const shapes=['35,135 145,25 145,135','210,95 320,45 345,112','420,114 480,10.077 540,114','65,165 175,225 230,205','275,210 390,135 400,238','450,165 560,195 450,225'];

  d.querySelectorAll('.triangle-sort-figures polygon').forEach((p,i)=>p.setAttribute('points',shapes[i]));
  if(state.solutionMode){
   const sets=[[],[],[],[],[],[]];
   shapes.forEach((str,i)=>{
    const pts=str.split(' ').map(p=>p.split(',').map(Number)),id=(v+i)%6+1;
    const [a,b,c]=pts.map(([x,y],j)=>Math.round((x-pts[(j+1)%3][0])**2+(y-pts[(j+1)%3][1])**2)).sort((a,b)=>a-b);
    sets[a+b>c?0:a+b===c?1:2].push(id);
    sets[3+(a===b)+(b===c)].push(id)
   });
   d.querySelectorAll('.triangle-sort-tables td').forEach((cell,i)=>{cell.style.color=color;cell.textContent=sets[i].sort().join(', ')||'—'})
  }
  return d.innerHTML
 };
 const puzzle=puzzleApplicationHTML;
 puzzleApplicationHTML=function(t,v=0){
  if(t==='tetrisLine'){
   const html=puzzle(t,v);
   if(!state.solutionMode)return html;
   const d=document.createElement('div');d.innerHTML=html;
   const cells=[...d.querySelectorAll('rect')].slice(56);
   cells.forEach((c,j)=>{if((Math.floor(j/4)+v)%6<3)c.setAttribute('fill','#88c9ee')});
   return d.innerHTML
  }
  if(!['pieceIdentify','pieceBuild'].includes(t))return puzzle(t,v);
  const names=['driehoek','rechthoek','vierkant'];
  const pieces=[
   ['0,43 40,0 80,43','0,0 80,0 110,32.25 -30,32.25'],
   ['0,0 37,0 63,60 0,60','0,0 69,0 69,60 26,60'],
   ['0,0 29,0 55,84 0,84','0,0 55,0 55,84 26,84']
  ];
  return '<div class="compare">'+[v%3,(v+1)%3].map(k=>{
   const fig=pieces[k].map((points,j)=>`<polygon points="${points}" transform="translate(${j?(k?143:133):15} ${k?12:30})" fill="#f8d79b" stroke="#475569" stroke-width="2"/>`).join('');
   const ans=names.map((name,i)=>`<span style="color:${state.solutionMode&&i===k?color:'inherit'}"><i class="box">${state.solutionMode&&i===k?'×':''}</i>${name}</span>`).join(' ');
   return `<div><svg viewBox="0 0 250 110" style="width:100%">${fig}</svg><div class="piece-options">${ans}</div></div>`
  }).join('')+'</div>'
 };
})();
