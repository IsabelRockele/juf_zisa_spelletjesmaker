// De originele PNG blijft intact. Elk venster toont precies één prent.
function meetPrent(naam,x,y,maat){
 const school=['bal','dobbelsteen','blikje','doos','een potlood','een gom','een lijmstift','een kleurpotlood','een speelkaart','een schrift','de deur','het bord','de klas','de gang','de speelplaats','stappen'];
 const wereld=['kast','tafel','mat','plant','bank','tuin','dierenweide','speelplaats','terras','marktplein','tank','weegschaal','kaart','molen','passer','school'];
 const isSchool=school.includes(naam), i=(isSchool?school:wereld).indexOf(naam);
 if(i<0)return '';
 const links=isSchool?[0,316,622,932,1254]:[0,313,627,939,1254];
 const boven=isSchool?[0,321,617,920,1254]:[0,318,628,939,1254];
 const c=i%4,r=Math.floor(i/4);
 const venster=[links[c],boven[r],links[c+1]-links[c],boven[r+1]-boven[r]].join(' ');
 return `<svg aria-hidden="true" x="${x-maat/2}" y="${y-maat/2}" width="${maat}" height="${maat}" overflow="hidden" viewBox="${venster}"><image href="https://zisa-meetkunde-park.pages.dev/park-lokaal/${isSchool?'school':'wereld'}.png" width="1254" height="1254"/></svg>`;
}

// Een SVG in de pdf kan een externe afbeelding niet zelfstandig ophalen.
async function meetAfdruk(pages){
 const files=new Map();
 const copies=pages.map(page=>page.cloneNode(true));
 await Promise.all(copies.flatMap(page=>Array.from(page.querySelectorAll('svg image[href]'),async image=>{
  const href=image.getAttribute('href');
  if(!href||href.startsWith('#')||href.startsWith('data:'))return;
  if(!files.has(href))files.set(href,(async()=>{
   const r=await fetch(href);
   if(!r.ok||!r.headers.get('Content-Type')?.startsWith('image/'))throw Error('Een meetkundeprent kon niet worden geladen.');
   const blob=await r.blob();
   return new Promise((resolve,reject)=>{
    const reader=new FileReader();
    reader.onload=()=>resolve(reader.result);
    reader.onerror=()=>reject(reader.error);
    reader.readAsDataURL(blob);
   });
  })());
  image.setAttribute('href',await files.get(href));
 })));
 return copies;
}
