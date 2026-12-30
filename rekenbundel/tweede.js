const Tweede=(()=>{
const R=eRand,K=eKies;
const routes={
 optellen:['Gewone sommen','Dubbele brug tot 10 000'],
 aftrekken:['Gewone sommen','Dubbele brug tot 10 000'],
 gemengd:['Optellen en aftrekken','Vier bewerkingen'],
 maal:['Via de tafels','Splitsen','Handig rekenen'],
 deel:['Via de tafels','Splitsen','Handig rekenen','Met of zonder rest'],
 cijferen:['Gewoon cijferen','Gericht inwisselen'],
 rekenrelaties:['Familie, rooster en kader','Haakjes'],
 schatten:['Optellen en aftrekken','Vermenigvuldigen','Delen'],
 breuken:['Bewerkingen','Deel van een geheel','Geheel terugzoeken','Breuken omvormen'],
 vraagstukken:['Vraagstukken per leerjaar','Aanpak oefenen','Verhoudingstabel']
};
const instructies={
 brug:'Reken in stappen. Schrijf ook de tussenuitkomsten op.',
 mix:'Let op het teken en reken uit.',
 tafel:'Schrijf de kleine tafeloefening en daarna de grote bewerking.',
 splits:'Kies twee handige stukken. Reken apart en tel de uitkomsten op.',
 handig:'Reken via 10 of 100. Vul ook de correctie in.',
 rest:'Deel en controleer. Een rest is altijd kleiner dan de deler.',
 cijfer:'Schat op tientallen, cijfer en controleer met de omgekeerde bewerking.',
 haak:'Plaats haakjes zodat de gelijkheid klopt.',
 vergelijk:'Reken beide sommen uit. Wat verandert er door de haakjes?',
 schatmaal:'Rond de eerste factor af op een tiental. Schat het product.',
 schatdeel:'Kies een dichtbij gelegen deelbaar getal en schat het quotiënt.',
 breuk:'Kleur de gevraagde delen. Bereken eerst één deel en daarna de breuk.',
 geheel:'Vul de strook aan. Bereken eerst één deel en daarna het geheel.',
 factor:'Maak de breuken gelijkwaardig. Vul de factor en de breuk aan.',
 teller:'Vul de ontbrekende teller in.',noemer:'Vul de ontbrekende noemer in.',
 omzet:'Schrijf als een gemengd getal. Vereenvoudig indien nodig.',
 patroon:'Ontdek de regel. Vul het patroon aan en beantwoord de vraag.',
 elim:'Gebruik de tips. Zet een kruisje bij wat niet kan en een plusje bij wat klopt.',
 strook:'Vul de stroken aan en schrijf je berekening en antwoord op.',
 combi:'Vul alle combinaties in. Hoeveel mogelijkheden zijn er?',
 verhouding:'Vul de tabel en de pijlen in. Noteer je berekeningen en je antwoord.'
};
function vraag(c,i){
 const {type:t,max:m,tab,keus:k}=c, maal=tab==='maal',op=maal?'×':':';
 let a,b,n,x,y,z,r,teken,extra={};
 if(t==='brug'||t==='cijfer'){
  teken=tab==='aftrekken'||k==='Aftrekken'?'−':'+';
  const brug=t==='brug'?'Beide':c.wissel;
  const E=brug!=='T',T=brug!=='E';
  const u=R(2,8),v=R(2,7);
  a=R(1,m/200-1)*100+v*10+u;
  b=R(1,m/200-1)*100+10*(T?R(10-v,9):R(1,9-v-Number(E)))+(E?R(10-u,9):R(1,9-u));
  if(m===100){a%=100;b%=100;}
  if(t==='brug'){
   b=R(1,8)*100+(k==='Compenseren'?99:R(10-v,9)*10+R(10-u,9));
   if(a+b>=m||a<1000||a%1000+b>=1000)return;
  }
  n=a+b;if(n>=m||t==='cijfer'&&a%1000+b%1000>=1000)return;
  if(teken==='−')[a,n]=[n,a];
  extra={teken,E,T};
 }else if(t==='mix'){
  const reeks=c.reeks;
  teken=reeks[i%reeks.length];extra={teken};
  if(teken==='+'||teken==='−'){
   a=R(12,Math.floor(m*.7));b=R(5,m-a);if(c.hulp==='In stappen'&&(b<11||b%10===0))return;n=a+b;if(teken==='−')[a,n]=[n,a];
  }else{
   b=R(2,9);a=R(2,Math.floor(m/b));if(c.hulp==='In stappen'&&(a<11||a%10===0))return;n=a*b;if(teken===':')[a,n]=[n,a];
  }
 }else if(t==='tafel'){
  const f=+k||K([10,100]);x=R(2,10);y=R(2,9);
  if(!+k&&m===1000&&f===100)return;
  if(+k){a=maal?R(1,m/f):R(1,m/f)*f;b=f;n=maal?a*f:a/f;x=maal?a:a/f;y=1;}
  else{if(x*y*f>m)return;a=(maal?x:x*y)*f;b=y;n=maal?a*b:a/b;}
  extra={x,y,f,op};
 }else if(t==='splits'){
  b=k.includes('twee cijfers')?R(11,29):R(2,9);
  if(b%10===0)return;
  const lo=k.startsWith('Vier')?1000:k.startsWith('Drie')?100:10,hi=lo*10-1;
  a=maal?R(lo,Math.min(hi,Math.floor(m/b))):R(Math.max(2,Math.ceil(lo/b)),Math.floor(hi/b));
  if(a*b>m||a*b>hi&&!maal||a%10===0||maal&&a<lo)return;
  n=a*b;if(!maal)[a,n]=[n,a];extra={op};
 }else if(t==='handig'){
  b=+k;a=R(maal?2:1,Math.floor(m/(2*b)))*(maal?1:2);n=a*b;if(!maal)[a,n]=[n,a];extra={op};
 }else if(t==='rest'){
  b=c.deler==='Twee cijfers'?R(11,Math.min(25,m/4)):R(2,9);
  r=k==='Met rest'?R(1,b-1):0;n=R(2,Math.floor((m-r)/b));a=b*n+r;extra={r};
 }else if(t==='haak'||t==='vergelijk'){
  b=R(2,9);z=R(2,8);a=R(3,Math.floor(m/z)-b);
  n=(a+b)*z;extra={z};
 }else if(t==='schatmaal'||t==='schatdeel'){
  b=R(3,9);x=R(2,Math.floor((m-10)/(10*b)))*10;
  a=t==='schatmaal'?x+K([-4,-3,-2,2,3,4]):x*b+K([-1,1])*R(1,Math.floor((b-1)/2));
  n=t==='schatmaal'?x*b:x;extra={x};
 }else if(['breuk','geheel','factor','teller','noemer','omzet'].includes(t)){
  b=R(3,9);a=R(t==='geheel'&&k!=='Verdeelschema'?2:1,b-1);x=R(2,k==='Verzameling'?5:10);
  if(t==='omzet')x=R(1,8);
  n=x*b;extra={x};
 }else if(t==='patroon'){a=R(3,40);b=R(3,12);n=a+6*b;}
 else if(t==='elim'){
  a=K(['Lio','Nora','Sam','Bo']);b=K(['Mila','Lou','Sep','Kato']);n=K(['Jan','Tess','Nina','Ali']);
  extra={volg:K(['012','021','102','120','201','210'])};
 }else if(t==='strook'){a=R(12,75);b=R(4,28);n=a*2+b;}
 else if(t==='combi'){a=K(['rood','geel','paars','blauw']);b=K(['groen','wit','zwart','roze']);n=K(['ster','maan','zon']);extra={sym:K(['kat','vis','vos'])};}
 else{a=R(2,8);b=R(2,12);x=R(3,12);if(a===x)return;n=b*x;extra={x};}
 return {a,b,n,...extra,key:JSON.stringify([a,b,n,extra])};
}
function teken(c,o,show,voorbeeld){
 const {a,b,n,x,y,z,teken:s,op,r}=o,{type:t,keus:k}=c,items=[];
 const kort=t==='mix'&&c.hulp==='Kort';
 const smal=['brug','splits','tafel','handig','rest','schatmaal','schatdeel','factor','teller','noemer','omzet','haak','geheel'].includes(t)||t==='breuk'&&k!=='Verzameling';
 const w=kort?(c.max<=100?160:c.max<=1000?216:330):smal?330:660;
 let h=16;
 const ink='#203e58',blue='#0066b2';
 const text=(u,v,str,size=17,mid=false,color=ink)=>items.push(['t',u,v,String(str),size,mid,color]);
 const box=(u,v,l,d,bg='#ffffff',lijn='#a9c5d5',round=false)=>items.push([round?'vak':'cel',u,v,l,d,bg,lijn]);
 const ans=(u,v,str,size=18)=>{if(show)text(u,v,str,size,true,blue)};
 const rij=(label,value,extra='')=>{
  if(t==='brug'||t==='splits'||t==='omzet'){
   text(18,h+13,label,14);box(18,h+19,286,35,'#ffffff','#b4cbd8',true);
   ans(161,h+42,value,Math.min(17,272/(String(value).length*.55)));h+=63;return;
  }
  if(smal){
   const links=Math.max(66,Math.min(154,Math.ceil(label.length*8.3)+18));
   const lengte=314-links;
   text(12,h+22,label,Math.min(16,(links-16)/(label.length*.55)));
   box(links,h,lengte,34,'#ffffff','#b4cbd8',true);
   ans(links+lengte/2,h+23,value,Math.min(17,(lengte-8)/(String(value).length*.55)));
   h+=46;return;
  }
  text(22,h+23,label,17);
  if(extra&&['patroon','elim','strook','combi','verhouding'].includes(t)){
   const links=34+label.length*8.6;
   // A4: 660 tekeneenheden over 182 mm. Reserveer 7 mm per cijfer, 4 mm per groepsspatie.
   const delen=String(value).replace(/\s/g,'').split(',');
   const cijfers=Math.max(delen[0].length,String(c.max||0).length);
   const mm=5+7*cijfers+4*Math.floor((cijfers-1)/3)+(delen[1]?4+7*delen[1].length:0);
   const breedte=t==='elim'?150:Math.ceil(Math.max(17,mm)*660/182);
   box(links,h,breedte,34,'#ffffff','#b4cbd8',true);
   ans(links+breedte/2,h+23,value);
   text(links+breedte+9,h+23,extra);
   h+=47;return;
  }
  const start=Math.max(152,Math.ceil(label.length*9.5)+34);
  const len=610-start-extra.length*9;
  box(start,h,len,34,'#ffffff','#b4cbd8',true);
  ans(start+len/2,h+23,value,Math.min(18,(len-12)/(String(value).length*.58)));
  if(extra)text(start+len+9,h+23,extra);
  h+=47;
 };
 const zin=str=>{
  for(const regel of Bovenbouw.zinsregels(str,w-52)){text(22,h+20,regel,17);h+=24;}
  h+=6;
 };
 const kop=str=>{box(12,h,w-32,36,'#e1f4ef','#e1f4ef',true);text(28,h+25,str,19);h+=49};
 function tabel(data,basis=0){
  const l=606/data[0].length;
  data.forEach((row,i)=>{
   row.forEach((v,j)=>{
    const u=24+l*j;
    box(u,h,l,38,j===0||i<basis?'#ebf3fb':'#ffffff');
    if(Array.isArray(v))ans(u+l/2,h+25,v[0],16);else text(u+l/2,h+25,v,16,true);
   });h+=38;
  });h+=14;
 }
 const maal=op==='×',som=a+' '+(s||op||':')+' '+b;
 if(t==='brug'){
  kop(som);
  const sign=s==='+'?1:-1;
  if(!show&&c.kort)rij('Uitkomst',n);
  else if(k==='Compenseren'){
   rij('Rond af',b+' + 1 = '+(b+1));
   rij('Reken',a+' '+s+' '+(b+1)+' = '+(n+sign));
   rij('Verbeter', (n+sign)+(sign===1?' − 1':' + 1')+' = '+n);
  }else{
   let v=a;
   for(const [naam,d] of [['Honderdtallen',b-b%100],['Tientallen',b%100-b%10],['Eenheden',b%10]]){
    rij(naam,v+' '+s+' '+d+' = '+(v+sign*d));v+=sign*d;
   }
  }
 }else if(t==='cijfer'){
  kop(som);
  const p=Math.round(a/10)*10,q=Math.round(b/10)*10,sch=s==='+'?p+q:p-q;
  rij('Mijn schatting',p+' '+s+' '+q+' = '+sch);
  const cols=c.max===100?2:c.max===1000?3:4,l=49;
  const get=(v,j)=>String(v).padStart(cols,' ')[j];
  const grid=(u,vv,ww,rr,sign,controle)=>{
   text(u,h+19,controle?'Controle':'Cijfer',17);
   text(u,h+145,sign,20);
   for(let j=0;j<cols;j++){
    const left=u+24+j*l,plaats=cols-1-j;
    if(c.uitzicht!==2){
     box(left,h+29,l,28,c.uitzicht===1?['#ffefb6','#cdebdc','#d5e7ff','#f8d8e6'][plaats]:'#edf6fc');text(left+l/2,h+49,'ETHD'[plaats],16,true);
    }
    for(let i=0;i<4;i++)box(left,h+57+i*32,l,32);
    const mid=left+l/2;
    if(sign==='+'){
     if((plaats===1&&o.E)||(plaats===2&&o.T))ans(mid,h+79,1,16);
    }else{
     const r=CijferNotatie.rangen(vv,ww,c.notatie)[plaats];
     if(r?.boven)ans(mid,h+(r.onder?70:79),r.boven,r.onder?12:16);
     if(r?.onder)ans(mid,h+84,r.onder,12);
     if(r?.streep&&show)items.push(['l',mid-8,h+97,mid+8,h+112,ink,2]);
    }
    [vv,ww,rr].forEach((v,i)=>{
     const yy=h+112+i*32;
     if(i===2||controle||c.rooster==='Leeg')ans(mid,yy,get(v,j));else text(mid,yy,get(v,j),18,true);
    });
   }
   items.push(['l',u+20,h+153,u+24+l*cols,h+153,ink,2]);
  };
  grid(50,a,b,n,s,false);grid(362,n,b,a,s==='+'?'−':'+',true);h+=201;
  rij('Vergelijk met je schatting',n===sch?'Evenveel':Math.abs(n-sch)+(n>sch?' meer':' minder'));
 }else if(t==='mix'){
  if(c.hulp==='In stappen'){
   const d=a-a%10,part=b-b%10;
   let stap=s==='×'?d+' × '+b+' + '+a%10+' × '+b:s===':'?(n-n%10)*b+' : '+b+' + '+n%10*b+' : '+b:a+' '+s+' '+part+' '+s+' '+b%10;
   const delen=s==='×'?[d*b,(a%10)*b]:s===':'?[n-n%10,n%10]:[s==='+'?a+part:a-part,b%10];
   kop(som);rij(s===':'?'Splits het deeltal':s==='×'?'Splits de eerste factor':'Splits de tweede term',stap);
   rij('Tussenuitkomsten',delen.join(s==='−'?' − ':' + '));
  }
  if(kort){
   const breed=w===160?46:w===216?60:76;
   text(9,h+22,som+' =',16);box(w-breed-10,h,breed,34,'#ffffff','#adc6d4',true);
   ans(w-breed/2-10,h+23,n,16);h+=45;
  }else rij('Uitkomst',n);
 }else if(t==='tafel'){
  kop(som);
  rij(+k?'Reken met 1':'Kleine tafel',(+k?x:maal?x:x*y)+' '+op+' '+y+' = '+(+k?x:maal?x*y:x));
  rij('Grote bewerking',som+' = '+n);
 }else if(t==='splits'){
  kop(som);
  const links=maal&&b>10,d=links?b:maal?a:n,f=d<10?Math.ceil(d/2):d-d%10,g=d-f;
  rij('Splits',links?a+' × ('+f+' + '+g+')':maal?'('+f+' + '+g+') × '+b:'('+f*b+' + '+g*b+') : '+b);
  for(const [i,v] of [f,g].entries())rij('Deel '+(i+1),(links?a+' × '+v:maal?v+' × '+b:v*b+' : '+b)+' = '+(maal?v*(links?a:b):v));
  rij('Tel samen',f*(maal?links?a:b:1)+' + '+g*(maal?links?a:b:1)+' = '+n);
 }else if(t==='handig'){
  kop(som);
  const v=maal?a*b*2:a/(2*b);
  rij('Via '+b*2,a+(maal?' × ':' : ')+b*2+' = '+v);
  rij(maal?'Halveer':'Verdubbel',v+(maal?' : 2':' × 2')+' = '+n);
 }else if(t==='rest'){
  rij(som+' =',n+(r?' rest '+r:''));
  rij('Controle',n+' × '+b+(r?' + '+r:'')+' = '+a);
 }else if(t==='haak'||t==='vergelijk'){
  const str=a+' + '+b+' × '+z,met='('+a+' + '+b+') × '+z;
  if(t==='haak'){kop(str+' = '+n);rij('Met haakjes',met+' = '+n);}
  else{rij(str+' =',a+' + '+b*z+' = '+(a+b*z));rij(met+' =',(a+b)+' × '+z+' = '+n);rij('Wat reken je eerst uit?','Zonder haakjes maal, met haakjes plus.');}
 }else if(t.startsWith('schat')){
  const keer=t==='schatmaal';kop(a+(keer?' × ':' : ')+b);
  rij(keer?'Rond af':'Kies een passend deeltal',keer?x:x*b);rij('Mijn schatting',(keer?x+' × ':x*b+' : ')+b+' = '+n);
 }else if(t==='breuk'||t==='geheel'){
  const terug=t==='geheel';
  kop(a+'/'+b+(terug?' van het geheel is '+a*x: ' van '+n));
  if(k==='Verdeelschema'){
   const model={n:a,d:b,deelPerBreuk:x,geheel:n,zoekGeheel:terug};
   box(15,h,300,140);
   for(let j=1;j<12;j++)items.push(['l',15+j*25,h,15+j*25,h+140,'#d7e3e8',1]);
   for(let j=1;j<6;j++)items.push(['l',15,h+j*140/6,315,h+j*140/6,'#d7e3e8',1]);
   if(show)for(const item of VerdeelSchema.breuk(model)){
    item[1]+=15;item[2]+=h;
    if(item[0]==='l'){item[3]+=15;item[4]+=h;}
    items.push(item);
   }
   h+=150;
   for(const stap of VerdeelSchema.berekening(model)){
    box(15,h,300,36,'#ffffff','#adc6d4',true);
    ans(165,h+24,stap,Math.min(16,284/(stap.length*.56)));h+=46;
   }
   return {w,h:h+3,items,voorbeeld};
  }
  if(terug||k!=='Getal'){
   const l=(w-48)/b;
   for(let j=0;j<b;j++){
    const u=24+j*l;
    if(k==='Verzameling'&&!terug){
     for(let i=0;i<x;i++)items.push(['c',u+l/2,h+11+22*i,8,show&&j<a?blue:'#c1d1dc']);
    }else{
     box(u,h,l,44,j<a&&(terug||show)?'#bde7f5':'#ffffff');
     if(terug)ans(u+l/2,h+28,x);
    }
   }h+=k==='Verzameling'&&!terug?x*22+13:59;
  }
  rij('1/'+b, (terug?a*x+' : '+a:n+' : '+b)+' = '+x);
  if(terug||a>1)rij((terug?b:a)+'/'+b,x+' × '+(terug?b:a)+' = '+(terug?n:x*a));
 }else if(t==='omzet'){
  let deler=a;while(b%deler||a%deler)deler--;
  kop((x*b+a)+'/'+b);
  rij('Gemengd getal',x+' en '+a+'/'+b+(deler>1?' = '+x+' en '+a/deler+'/'+b/deler:''));
 }else if(['factor','teller','noemer'].includes(t)){
  if(t==='factor'){kop(a+'/'+b+' = ?/'+n);rij('Vermenigvuldig met',x);rij('Nieuwe breuk',a*x+'/'+n);}
  else rij(a+'/'+b+' = '+(t==='teller'?'?/'+n:a*x+'/?'),t==='teller'?a*x:n);
 }else if(t==='patroon'){
  zin('In rij 1 staan '+a+' stoelen. Elke volgende rij krijgt er evenveel bij.');
  tabel([['Rij',1,2,3,4,5,6,7],['Stoelen',a,a+b,a+2*b,...[3,4,5,6].map(j=>[a+j*b])]],1);
  rij('De regel','Tel er telkens '+b+' bij.');rij('In rij 7 staan',n,'stoelen.');
 }else if(t==='elim'){
  const dieren=['kat','hond','vis'],d=[...o.volg].map(j=>dieren[j]);
  zin('Elk kind heeft een ander dier. '+a+' heeft een '+d[0]+'. '+b+' heeft geen '+d[2]+'.');
  tabel([['Kind',...dieren],...[a,b,n].map((v,j)=>[v,...dieren.map(m=>[m===d[j]?'+':'×'])])],1);
  rij(n+' heeft een',d[2],'.');
 }else if(t==='strook'){
  zin('Noor en Kas hebben samen '+n+' stickers. Kas heeft er '+b+' meer dan Noor.');
  for(let j=0;j<2;j++){text(24,h+24,j?'Kas':'Noor');box(107,h,310,36,'#ebf5fb');ans(262,h+24,a);if(j){box(417,h,114,36,'#fff2d6');ans(474,h+24,b);}h+=43;}
  rij('Berekening','('+n+' − '+b+') : 2 + '+b+' = '+(a+b)+'  of  ('+n+' + '+b+') : 2 = '+(a+b));rij('Kas heeft',a+b,'stickers.');
 }else if(t==='combi'){
  zin('Kies voor je kaart één kleur en één tekening.');
  tabel([['Kleur',n,o.sym],...[a,b].map(v=>[v,[v+' + '+n],[v+' + '+o.sym]])],1);
  rij('Ik kan',4,'kaarten maken.');
 }else{
  const geheel=k==='Geheel',deel=k==='Deel';
  zin(a+' boekjes kosten samen '+a*b+' euro.');
  zin(geheel?'Hoeveel boekjes krijg je voor '+n+' euro?':deel?'Hoeveel kosten '+x+' boekjes?':'Hoeveel keer zoveel boekjes kan je voor '+n+' euro kopen als voor '+b+' euro?');
  for(const [j,label] of [': '+a,'× '+x].entries()){
   const u=250+j*151;
   box(u,h,91,31,'#ffffff','#acc9d4',true);ans(u+45,h+22,label);
   items.push(['l',u-24,h+35,u+115,h+35,ink,1.4],['l',u+105,h+30,u+115,h+35,ink,1.4],['l',u+105,h+40,u+115,h+35,ink,1.4]);
  }h+=46;
  tabel([['Boekjes',a,[1],deel?x:[x]],['Euro',a*b,[b],deel?[n]:n]]);
  rij('Berekeningen',a*b+' : '+a+' = '+b+'   →   '+(deel?b+' × '+x+' = '+n+(x===b?'':'   of   '+x+' × '+b+' = '+n):n+' : '+b+' = '+x+'   of   '+x+' × '+b+' = '+n));
  rij(geheel?'Ik krijg':deel?'Ik betaal':'Ik koop',deel?n:x,geheel?'boekjes.':deel?'euro.':'keer zoveel.');
 }
 return {w,h:h+3,items,voorbeeld};
}
const geheugen={};
function toon(tab,g,p){
 document.querySelectorAll('.t-menu,.t-inhoud').forEach(el=>el.remove());
 document.querySelectorAll('.t-actief').forEach(el=>el.classList.remove('t-actief'));
 if(g!==2||!routes[tab]||!p)return;
 const opties=routes[tab],eigen=['maal','deel'].includes(tab);
 const bar=document.createElement('div'),form=document.createElement('div');
 bar.className='config-kaart t-menu';form.className='t-inhoud config-kaart e-form';
 p.prepend(bar,form);
 bar.innerHTML='<div class="kaart-titel">Wat wil je oefenen?</div><div class="k-rij">'+opties.map((v,i)=>'<button data-route="'+i+'">'+v+'</button>').join('')+'</div>';
 function kies(i){
  geheugen[tab]=i;
  for(const btn of bar.querySelectorAll('button'))btn.setAttribute('aria-pressed',String(+btn.dataset.route===i));
  const actief=eigen||i>0;p.classList.toggle('t-actief',actief);form.hidden=!actief;if(tab==='cijferen'&&!actief)CijferKeuze.update();
  p.scrollTop=0;form.replaceChildren();if(!actief)return;
  const type=({optellen:'brug',aftrekken:'brug',gemengd:'mix',cijferen:'cijfer',maal:['tafel','splits','handig'][i],deel:['tafel','splits','handig','rest'][i],rekenrelaties:'haak',schatten:i===1?'schatmaal':'schatdeel',breuken:['','breuk','geheel','factor'][i],vraagstukken:i===1?'patroon':'verhouding'})[tab];
  const veld=id=>form.querySelector('[data-t="'+id+'"]'),val=id=>veld(id)?.value;
  const kiesveld=(key,label,waarden)=>'<label>'+label+'<select data-t="'+key+'">'+waarden.map(v=>'<option>'+v+'</option>').join('')+'</select></label>';
  const varianten={
   brug:['Doorrekenen','Compenseren'],cijfer:['Optellen','Aftrekken'],tafel:['Ronde getallen','10','100'],
   splits:['Twee cijfers en één cijfer','Drie cijfers en één cijfer','Twee cijfers en twee cijfers','Drie cijfers en twee cijfers','Vier cijfers en één cijfer',...(tab==='deel'?['Vier cijfers en twee cijfers']:[])],
   handig:['5','50'],rest:['Zonder rest','Met rest'],haak:['Haakjes plaatsen','Met en zonder haakjes'],
   breuk:['Strook','Verzameling','Getal','Verdeelschema'],geheel:['Verdeelschema','Strook'],factor:['Factor zoeken','Teller invullen','Noemer invullen','Gemengd getal'],
   patroon:['Patroon','Elimineren','Strokenmodel','Combinatietabel'],verhouding:['Deel','Geheel','Verhoudingsgetal']
  }[type];
  const bereiken=type==='rest'||type==='mix'||type==='cijfer'?[100,1000,10000]:['cijfer','splits','tafel','handig','schatmaal','schatdeel'].includes(type)?[1000,10000]:[];
  form.innerHTML=(bereiken.length?kiesveld('max','Rekenen tot',bereiken):'')+
   (varianten?kiesveld('k',{tafel:tab==='maal'?'Vermenigvuldigen met':'Delen door',handig:tab==='maal'?'Vermenigvuldigen met':'Delen door',verhouding:'Wat ontbreekt?',splits:tab==='maal'?'Eerste en tweede factor':'Deeltal en deler',cijfer:'Bewerking'}[type]||'Oefenvorm',varianten):'')+
   (type==='rest'?kiesveld('deler','Deler',['Eén cijfer','Twee cijfers']):'')+
   (type==='brug'?kiesveld('stappen','Op het werkblad',['Alle stappen invullen','Alleen de uitkomst']):'')+
   (type==='cijfer'?kiesveld('wissel','Waar wissel je in?',['Eenheden en tientallen','Tientallen en honderdtallen','Op beide plaatsen'])+kiesveld('uitzicht','Uitzicht van het cijferschema',['Vertrouwd schema','Gekleurde rangletters','Eenvoudig ruitjesrooster'])+kiesveld('rooster','Rooster',['Getallen ingevuld','Leeg']):'')+
   (type==='mix'?'<div class="t-keeraantal"><strong>Hoeveel oefeningen per bewerking?</strong><small>Kies ‘Geen’ om een bewerking weg te laten.</small><div class="t-mix">'+['Optellen','Aftrekken','Vermenigvuldigen','Delen'].map((s,j)=>kiesveld('n'+j,s,[0,1,2,3,4,5,6])).join('')+'</div><p class="t-totaal" aria-live="polite"></p></div>'+kiesveld('hulp','Uitwerking',['Kort','In stappen']):'')+
   '<div class="t-proef"><div class="kaart-titel">Voorbeeld met oplossing</div><div class="e-demo"></div><small>Wat blauw is, vullen de kinderen zelf in.</small></div>'+
   (type==='mix'?'':kiesveld('aantal','Aantal oefeningen',[1,2,3,4,5,6,8,10,12]))+
   '<label class="e-vb"><input type="checkbox" data-t="vb"> Eerste oefening voordoen</label><label>Opdrachtzin<textarea rows="2" data-t="zin"></textarea></label><button class="btn-toevoegen">＋ Voeg toe aan de bundel</button>';
  if(veld('aantal'))veld('aantal').value=4;
  if(type==='mix')veld('max').value=1000;
  if(type==='mix'){
   for(const option of veld('max').options){
     option.value=option.textContent;
     option.textContent='Tot '+Number(option.value).toLocaleString('nl-BE').replaceAll('.',' ');
   }
   veld('max').value=1000;
   veld('max').parentElement.firstChild.textContent='Getalbereik';
   for(let j=0;j<4;j++){
    const select=veld('n'+j);
    for(const option of select.options){
      option.value=option.textContent;
      option.textContent=option.value==='0'?'Geen':option.value+(option.value==='1'?' oefening':' oefeningen');
    }
    select.value=2;
   }
  }
  let c,aantal;
  function update(reset){
   const max=Number(val('max'))||(type==='brug'?10000:100);
   if(type==='splits'){
    const opts=veld('k').options;
    for(let j=3;j<opts.length;j++){
     opts[j].disabled=opts[j].hidden=max===1000&&(j>3||tab==='maal');
    }

    if(veld('k').selectedOptions[0].disabled)veld('k').selectedIndex=0;
   }
   const keus=val('k'),j=veld('k')?.selectedIndex;
   const variant=({haak:['haak','vergelijk'],factor:['factor','teller','noemer','omzet'],patroon:['patroon','elim','strook','combi']})[type]?.[j]||type;
   if(type==='cijfer'){
    const [e,t,dubbel]=veld('wissel').options;
    t.disabled=dubbel.disabled=max===100;
    if(max===100)veld('wissel').selectedIndex=0;
    veld('wissel').closest('label').classList.toggle('g-weg',max===100);
    e.textContent=keus==='Optellen'?'Eenheden naar tientallen':'Tientallen naar eenheden';
    t.textContent=keus==='Optellen'?'Tientallen naar honderdtallen':'Honderdtallen naar tientallen';
   }
   const reeks=['+','−','×',':'].flatMap((s,l)=>Array(+val('n'+l)||0).fill(s));
   if(veld('aantal')){
    const cap=max===1000&&type==='handig'&&keus==='50'?(tab==='maal'?9:10):max===1000&&type==='tafel'&&keus==='100'?10:12;
    for(const option of veld('aantal').options)option.disabled=+option.value>cap;
    if(+val('aantal')>cap)veld('aantal').value=8;
   }
   aantal=type==='mix'?reeks.length:+val('aantal');
   if(type==='mix')form.querySelector('.t-totaal').textContent=aantal?'Totaal · '+aantal+(aantal===1?' oefening':' oefeningen')+(new Set(reeks).size>1?' door elkaar':' in totaal'):'Kies minstens één oefening.';
   veld('vb').disabled=!aantal;
   const zin=keus==='Verdeelschema'?'Teken het verdeelschema. Omring de gevraagde of gegeven delen. Schrijf je berekening op.':val('stappen')==='Alleen de uitkomst'?'Reken uit.':type==='tafel'&&+keus?'Reken eerst met 1. Schrijf daarna de bewerking met '+keus+'.':variant==='breuk'&&keus==='Getal'?'Bereken eerst één deel en daarna de gevraagde breuk.':instructies[variant];
   if(reset)veld('zin').value=zin;
   c={notatie:CijferNotatie.kies(),tab,type:variant,max,keus,kort:val('stappen')==='Alleen de uitkomst',wissel:['E','T','ET'][veld('wissel')?.selectedIndex],rooster:val('rooster'),uitzicht:veld('uitzicht')?.selectedIndex,deler:val('deler'),hulp:val('hulp'),reeks,groep:'tweede',titel:opties[i]+(keus?' · '+keus:''),bereik:bereiken.length||type==='brug'};
   form.querySelector('.btn-toevoegen').disabled=!aantal;
   const demo=aantal&&eBlok(c,1).oefeningen[0];
   const vak=form.querySelector('.e-demo');
   if(type==='mix'){
    vak.classList.add('bk-mix-demo');
    vak.innerHTML=[...new Set(reeks)].map(s=>eSvg(teken(c,eBlok({...c,reeks:[s]},1).oefeningen[0],true,false))).join('');
    vak.classList.toggle('bk-kort',c.hulp==='Kort'&&max<=1000);
   }else vak.innerHTML=demo?eSvg(teken(c,demo,true,false)):'';
   form.querySelector('.t-proef').hidden=!aantal;
  }
  form.onchange=e=>{if(e.target.tagName==='SELECT')update(e.target===veld('k')||e.target===veld('stappen'));};
  form.querySelector('.btn-toevoegen').onclick=()=>{
   if(!aantal)return;
   const reeks=c.reeks.slice();
   for(let j=reeks.length-1;j>0;j--){const l=R(0,j);[reeks[l],reeks[j]]=[reeks[j],reeks[l]];}
   const blok=eBlok({...c,reeks,voorbeeld:veld('vb').checked,zin:val('zin').trim()||instructies[c.type]},aantal);
   if(blok.oefeningen.length)App.voegDerdeToe(blok);
   if(blok.oefeningen.length<aantal)App.toonToast(blok.oefeningen.length+' verschillende oefeningen mogelijk.');
  };
  update(true);
 }
 bar.onclick=e=>{if(e.target.dataset.route!==undefined)kies(+e.target.dataset.route)};
 if(tab==="cijferen")return cijferMenu(p,bar,kies,2);
 kies(geheugen[tab]??(tab==='breuken'&&new URLSearchParams(location.search).get('vorm')==='schema'?2:0));
}
return {toon,vraag,teken};
})();
