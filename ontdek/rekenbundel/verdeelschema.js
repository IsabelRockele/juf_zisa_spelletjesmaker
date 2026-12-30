'use strict';
const VerdeelSchema=(()=>{
 const blauw='#0066b2',groen='#086752',rand='#426884';
 // Eén model voor de getekende vertakkingen in de preview en de afdruk.
 function figuur(geheel,delen,aantal){
  const n=delen.length,stap=Math.min(54,280/n),start=150-(n-1)*stap/2;
  const items=[],tekst=(x,y,v,k=blauw)=>items.push(['t',x,y,String(v),16,true,k]);
  const vak=(x,y,w,h,k)=>items.push(['vak',x,y,w,h,'#ffffff',k]);
  const lijn=(x,y,x2,y2,k=rand)=>items.push(['l',x,y,x2,y2,k,1.6]);
  delen.forEach((v,i)=>lijn(150+(i-(n-1)/2)*5,32,start+i*stap,76));
  vak(119,4,62,29,rand);tekst(150,24,geheel);
  if(aantal){
   const links=start-stap/2+1,breedte=aantal*stap-2;
   vak(links,71,breedte,30,groen);
   const mid=links+breedte/2;
   lijn(mid,101,mid,111,groen);
   const x=Math.max(84,mid);
   vak(x-80,111,160,25,groen);
   tekst(x,129,aantal+'/'+n+' van '+geheel+' = '+delen[0]*aantal,groen);
  }
  delen.forEach((v,i)=>{
   const x=start+i*stap;
   if(i>=aantal)vak(x-Math.min(18,stap/2-2),72,Math.min(36,stap-4),28,rand);
   tekst(x,92,v,i<aantal?groen:blauw);
  });
  return items;
 }
 function breuk(o){return figuur(o.geheel,Array(o.d).fill(o.deelPerBreuk),o.n);}
 function berekening(o){
  const {n,d,deelPerBreuk:x,geheel:g,zoekGeheel:zoek}=o;
  const deel=n*x;
  const regels=zoek
   ? [n===1?'1/'+d+' van het geheel = '+x:'1/'+d+' van het geheel = '+deel+' : '+n+' = '+x,d+'/'+d+' van het geheel = '+d+' × '+x+' = '+g]
   : ['1/'+d+' van '+g+' = '+g+' : '+d+' = '+x,...(n===1?[]:[n+'/'+d+' van '+g+' = '+n+' × '+x+' = '+deel])];
  if(zoek)regels.push(n+'/'+d+' van '+g+' = '+deel);
  if(n>1)regels.push('of  '+(zoek?deel+' × '+d+' : '+n+' = '+g:g+' × '+n+' : '+d+' = '+deel));
  return regels;
 }
 function som(inst){
  const getallen=inst?.brugsom?.vraag?.match(/\d+/g)?.map(Number);
  if(getallen?.length!==2)return null;
  const [a,b]=getallen,v=Number(inst.brugsom.antwoord);
  if(v===a+b)return figuur(v,[a,b],0);
  if(v===a-b)return figuur(a,[v,b],0);
  return null;
 }
 function svg(items){
  return '<svg viewBox="0 0 300 140" style="position:absolute;inset:0;width:100%;height:100%;font-family:Arial,sans-serif" aria-label="Verdeelschema">'+items.map(([t,x,y,a,b,k,d])=>{
   if(t==='l')return '<line x1="'+x+'" y1="'+y+'" x2="'+a+'" y2="'+b+'" stroke="'+k+'" stroke-width="'+d+'"/>';
   if(t==='t')return '<text x="'+x+'" y="'+y+'" text-anchor="middle" fill="'+d+'" font-size="'+b+'" font-weight="bold">'+a+'</text>';
   return '<rect x="'+x+'" y="'+y+'" width="'+a+'" height="'+b+'" rx="9" stroke="'+d+'" stroke-width="1.6" fill="white"/>';
  }).join('')+'</svg>';
 }
 function pdf(doc,items,x,y,w,h){
  const s=Math.min(w/300,h/140);
  x+=(w-300*s)/2;y+=(h-140*s)/2;
  doc.saveGraphicsState();
  doc.setFont('helvetica','bold');doc.setFillColor(255,255,255);
  for(const [t,u,v,a,b,k,d] of items){
   const X=x+u*s,Y=y+v*s;
   if(t==='l'){doc.setDrawColor(k);doc.setLineWidth(d*s);doc.line(X,Y,x+a*s,y+b*s);}
   else if(t==='t'){doc.setTextColor(d);doc.setFontSize(b*s*72/25.4);doc.text(a,X,Y,{align:'center'});}
   else{doc.setFillColor(255,255,255);doc.setDrawColor(d);doc.setLineWidth(1.6*s);doc.roundedRect(X,Y,a*s,b*s,9*s,9*s,'FD');}
  }
  doc.restoreGraphicsState();
 }
 return {breuk,berekening,som,svg,pdf};
})();
