/* Eerste graad. Elke opdracht bewaart haar eigen gegevens voor blad en sleutel. */
const GeldBasis=(()=>{
 const el=id=>document.getElementById(id);
 const pick=a=>a[Math.floor(Math.random()*a.length)];
 function mix(a){
   const b=[...a];
   for(let i=b.length-1;i>0;i--){
     const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]];
   }
   return b;
 }
 const levels=[
   {label:'1ste leerjaar',name:'Tot € 20',max:20,values:[20,10,5,2,1]},
   {label:'2de leerjaar',name:'Tot € 100',max:100,values:[100,50,20,10,5,2,1]},
   {label:'2de leerjaar',name:'Tot 100 cent',max:100,values:[50,20,10,5,2,1],cent:true},...GeldTweede.levels,...GeldDerde.levels
 ];
 const tasks={...GeldTweede.tasks,...GeldExtra.tasks,
   waarde:['Waarde invullen','Schrijf onder elke munt of elk biljet hoeveel het waard is.'],
   volgorde:['Waarden rangschikken','Schrijf de waarden van klein naar groot.'],
   tel:['Van groot naar klein tellen','Tel van groot naar klein. Schrijf telkens op hoeveel je al hebt.'],
   verbind:['Evenveel verbinden','Verbind elk bedrag links met evenveel geld rechts.'],
   betaal:['Gepast betalen','Omkring het geld waarmee je precies het bedrag betaalt.'],
   ruil:['Geld wisselen','Wissel in. Schrijf hoeveel gelijke munten of biljetten je krijgt.'],
   euro:['100 cent is 1 euro','Vul in. Omkring in elk vak de munten die samen 1 euro waard zijn.'],
   viergroepen:['Vier manieren om te verdelen','Maak in elk vak andere groepjes. Schrijf de verdeling, de herhaalde aftrekking en daarna de deling.'],
   groepjes:['Geld in groepjes verdelen','Omkring in elk vak even grote groepjes. Kies rechts een andere groepsgrootte dan links. Schrijf telkens hoe je verdeelt, de herhaalde aftrekking en daarna de deling.'],
   deel:['Extra · Eerlijk verdelen met een tabel','Geef elk kind evenveel geld. Zet in elke kolom één kruisje bij het kind dat het geld krijgt. Schrijf de deling.'],
   koop:['Kooptabel invullen','Tel de prijzen op. Vul in hoeveel je terugkrijgt.'],
   terug:['Wisselgeld omringen','Tel de prijzen op. Omkring het wisselgeld en schrijf de bewerking.']
 };
 let level=0,task='waarde',gradeId='1';
 const memory=new Map(),templates=new Set(),units=new Map();
 function changeGrade(id){
   memory.set(gradeId,{level,task});
   gradeId=id;
   ({level,task}=memory.get(id)||(id==='3'?{level:5,task:'kassa'}:id==='2'?{level:3,task:'sparen'}:{level:0,task:'waarde'}));
   menu();
 }
 function current(){return {...levels[level],guided:templates.has(task),unitChoice:units.get(task)}}
 const sum=a=>a.reduce((s,n)=>s+n,0);
 const money=(l,n)=>l.cent?n+' cent':'€ '+n;
 const src=(l,n)=>geldPrent(n+(l.cent?'cent':'euro')+'.png');
 function pieces(l,total){
   const result=[];
   for(const v of l.values)while(total>=v){result.push(v);total-=v}
   return result;
 }
 function make(l,t,hulp=false){
   const {values:v,max,cent}=l;
   const fmt=n=>money(l,n);
   const shapes=[];
   const put=(kind,x,y,w,h,extra={})=>shapes.push({kind,x,y,w,h,...extra});
   const label=(x,y,w,text,key=false,heading=false)=>put('text',x,y,w,26,{text,key,heading});
   const line=(x,y,w,answer)=>{put('line',x,y+27,w,0);label(x,y,w,String(answer),true)};
   const frame=(x,y,w,h)=>put('frame',x,y,w,h);
   const img=(x,y,w,h,url,alt)=>put('img',x,y,w,h,{url,alt});
   if(GeldExtra.tasks[t])return GeldExtra.make(l,t,{pick,mix,put,label,line,frame,coins,img,shapes,hulp});
   if(l.jaar)return GeldTweede.make(l,t,{pick,mix,put,label,line,frame,coins,shapes});
   function coins(a,x,y,w,chosen=[],key=false){
     // Biljetten staan op een vierkant transparant doek. Reserveer de zichtbare hoogte.
     const centWidths={1:34,2:38,5:43,10:41,20:46,50:50};
     const sizes=a.map(n=>cent?centWidths[n]:n>=5?96:n===2?42:38);
     const step=w/a.length, gap=(chosen.length||['omruilen','tweekeer','alleen'].includes(t))?16:9;
     const fixed=Math.max(...sizes)+gap<=step;
     const scale=Math.min(1,(w-a.length*gap)/sum(sizes));
     let left=x+(w-scale*sum(sizes)-a.length*gap)/2;
     a.forEach((n,i)=>{
       const note=!cent&&n>=5;
       const width=sizes[i]*scale;
       const cx=fixed?x+step*(i+.5):left+(width+gap)/2;
       left+=width+gap;
       const height=note?width*.58:width;
       const top=y+24-height/2;
       put('img',cx-width/2,top,width,height,{url:src(l,n),alt:fmt(n),key,note});
       if(chosen.includes(i))put(note?'outline':'ring',cx-width/2-4,top-4,width+8,height+8,{key:true});
     });
   }
   function stock(answer,x,y,w){
     const data=mix([...answer.map(n=>({n,yes:true})),...mix(v.filter(n=>n<max)).slice(0,Math.min(3,8-answer.length)).map(n=>({n}))]);
     coins(data.map(d=>d.n),x,y,w,data.flatMap((d,i)=>d.yes?[i]:[]));
   }
   let title=tasks[t][1],h=112;
   if(t==='waarde'||t==='volgorde'){
     const a=mix(v).slice(0,5);
     coins(a,0,6,680);
     const answers=t==='waarde'?a:[...a].sort((a,b)=>a-b);
     answers.forEach((n,i)=>{
       line(136*i+14,70,108,fmt(n));
       if(t==='volgorde'&&i<4)label(136*i+122,70,28,'<');
     });
     if(cent&&t==='waarde')title='Schrijf onder elke munt hoeveel cent ze waard is.';
   }
   if(t==='tel'||t==='betaal'){
     const a=[];
     const count=pick([3,4,5]);
     for(let i=0;i<count;i++)a.push(pick(v.filter(n=>n<=max-sum(a)-(count-i-1))));
     a.sort((a,b)=>b-a);
     if(t==='tel'){
       coins(a,0,6,680);
       const step=680/count;
       a.forEach((n,i)=>line(i*step+12,70,step-24,fmt(sum(a.slice(0,i+1)))));
     }else{
       label(0,26,158,'Betaal '+fmt(sum(a)));stock(a,165,14,515);h=80;
     }
   }
   if(t==='verbind'){
     const pool=max===20?[3,4,6,7,8,9,11,12,15,20]:[12,15,21,22,25,30,40,51,52,60,70];
     const a=mix(pool).slice(0,3),b=pick([[a[1],a[2],a[0]],[a[2],a[0],a[1]],[a[2],a[1],a[0]]]);
     a.forEach((n,i)=>{
       const y=15+i*88;
       frame(2,y-13,240,74);
       frame(438,y-13,240,74);
       coins(pieces(l,n),6,y,232);
       const other=pieces(l,b[i]),first=other.shift();
       const half=first===50?[20,20,10]:first===5?[2,2,1]:[first/2,first/2];
       coins([...half,...other],442,y,232);
       for(const x of [256,424])put('dot',x-4,y+20,8,8);
       put('line',256,y+24,168,(b.indexOf(n)-i)*88,{key:true});
     });h=254;
   }
   if(t==='ruil'){
     const choices=v.flatMap(n=>v.filter(d=>n>d&&n%d===0&&n/d<=10).map(d=>[n,d]));
     mix(choices).slice(0,2).forEach(([n,d],i)=>{
       const x=340*i;
       coins([n],x,9,99);label(x+99,20,24,'=');line(x+126,19,66,n/d);
       label(x+196,20,28,'×');coins([d],x+226,9,99);
     });h=70;
   }
   if(t==='euro'){
     img(24,6,46,48,geldPrent('1euro.png'),'1 euro');
     label(94,16,30,'=');line(126,15,85,100);label(217,16,48,'cent');
     // Zes munten per vak, telkens precies één deelverzameling van 100 cent.
     mix([
       [[50,50],[20,10,5,5]],
       [[50,20,20,10],[5,2]],
       [[20,20,20,20,20],[10]],
       [[50,20,10,10,10],[5]],
       [[50,20,20,5,5],[2]]
     ]).slice(0,3).forEach(([answer,extra],i)=>{
       const x=228*i+3;
       const bag=mix([...answer,...extra].map((n,j)=>({n,yes:j<answer.length})));
       frame(x,68,218,150);
       for(let r=0;r<2;r++){
         const row=bag.slice(3*r,3*r+3);
         coins(row.map(d=>d.n),x+4,85+68*r,210,row.flatMap((d,j)=>d.yes?[j]:[]));
       }
     });h=228;
   }
   if(t==='viergroepen'){
     const unit=cent?'cent':'euro',cols=6,rows=pick([2,3]),total=cols*rows;
     const sizes=mix([[1,rows],[cols,1],[2,rows===2?2:1],[3,rows===3?3:1]]);
     sizes.forEach(([w,d],i)=>{
       const x=4+i%2*344,y=4+Math.floor(i/2)*310,base=y+153;
       frame(x,y,328,296);
       for(let r=0;r<rows;r++)for(let c=0;c<cols;c++)
         img(x+28+c*48,y+13+r*46,32,32,src(l,1),fmt(1));
       for(let r=0;r<rows;r+=d)for(let c=0;c<cols;c+=w)
         put('outline',x+22+c*48,y+8+r*46,48*w-4,46*d-4,{key:true});
       const size=w*d;
       line(x+8,base,312,total+' '+unit+' in groepjes van '+size+' '+unit);
       line(x+8,base+46,312,total+((total/size>6?'−':' − ')+size).repeat(total/size));
       line(x+8,base+92,312,total+' : '+size);
     });h=620;
   }
   if(t==='groepjes'){
     // Dezelfde munten in beide vakken. Alleen de sleutel toont een mogelijke indeling.
     const [cols,rows]=pick([[4,2],[5,2],[6,2],[4,3],[5,3],[6,3],[5,4]]);
     const total=cols*rows,unit=cent?'cent':'euro';
     const dx=50,dy=50,base=rows*dy+17;
     const verticalFirst=pick([true,false]);
     title='Verdeel het geld op twee manieren. Omkring in elk vak even grote groepjes. Schrijf hoe je verdeelt, de herhaalde aftrekking en daarna de deling.';
     for(let i=0;i<2;i++){
       const x=4+i*344,left=x+(328-cols*dx)/2;
       const vertical=i===0?verticalFirst:!verticalFirst;
       const size=vertical?rows:cols,count=total/size;
       frame(x,3,328,base+139);
       for(let r=0;r<rows;r++)for(let c=0;c<cols;c++){
         img(left+c*dx+7,17+r*dy,36,36,src(l,1),fmt(1));
       }
       for(let j=0;j<count;j++){
         put('outline',left+2+(vertical?dx*j:0),12+(vertical?0:dy*j),
           (vertical?1:cols)*dx-4,(vertical?rows:1)*dy-4,{key:true});
       }
       line(x+12,base+4,304,total+' '+unit+' in groepjes van '+size+' '+unit);
       line(x+12,base+50,304,total+((total/size>6?'−':' − ')+size).repeat(count));
       line(x+12,base+96,304,total+' : '+size);
     }
     h=base+147;
   }
   if(t==='deel'){
     const groups=pick([2,3,4]);
     const names=mix(['Noor','Sam','Lio','Fien','Mo','Lena','Bo','Mila']).slice(0,groups);
     const part=pick([7,12,15,20,25,30,40].filter(n=>groups*n<=max));
     const total=part*groups;
     const share=pieces(l,part);
     const bag=names.flatMap((_,id)=>{
       // Ook verschillende aantallen munten kunnen evenveel waard zijn.
       const values=part===20?(id===0?[10,5,5]:[10,10]):part===40&&id===1?[20,10,10]:share;
       return values.map(value=>({value,id}));
     });
     const order=mix(bag).sort((a,b)=>b.value-a.value);
     const step=560/order.length, bottom=110+groups*41;
     label(0,3,680,'Verdeel '+fmt(total)+' over '+groups+' kinderen.');
     put('head',5,38,670,72);frame(5,38,670,bottom-38);
     label(5,61,110,'Wie?',false,true);
     names.forEach((name,j)=>{
       put('line',5,110+41*j,670,0);
       label(5,117+41*j,110,name);
     });
     order.forEach(({value,id},i)=>{
       const x=115+i*step;
       put('line',x,38,0,bottom-38);
       coins([value],x,50,step);
       label(x,117+41*id,step,'×',true);
     });
     label(0,bottom+23,105,'Deling');line(110,bottom+21,244,total+' : '+groups+' = '+part);
     label(361,bottom+23,145,'Elk kind krijgt');line(509,bottom+21,151,fmt(part));h=bottom+60;
   }
   if(t==='koop'||t==='terug'){
     // Kies eerst een betaalbaar winkelmandje, daarna het betaalmiddel.
     const shop=cent?'schoolwinkel':pick(max===20
       ?['bakker','supermarkt','schoolwinkel','speelgoed']
       :['speelgoed','kledingwinkel']);
     const schoolCent={Potlood:[20,25,30,35,40],Gum:[25,30,35,40,45],Liniaal:[45,50,55,60],Plakband:[55,60,65]};
     const items=winkelData[shop].filter(p=>!cent||schoolCent[p.naam]).map(p=>({
       ...p,price:cent?pick(schoolCent[p.naam]):Math.max(1,Math.round(p.basisPrijs))
     }));
     const pairs=items.flatMap((p,i)=>items.slice(i+1).filter(q=>p.price+q.price<max).map(q=>[p,q]));
     const products=mix(pick(pairs));
     const [a,b]=products.map(p=>p.price);
     const total=a+b;
     const paid=(cent?[50,100]:[5,10,20,50,100]).find(n=>n>total&&n<=max);
     const change=paid-total;
     ['Ik koop','Samen','Ik geef','Ik krijg terug'].forEach((s,i)=>{
       const x=[0,237,371,505][i],w=[237,134,134,175][i];
       put('head',x,4,w,36);frame(x,4,w,134);label(x,9,w,s,false,true);put('line',x,40,w,0);
     });
     products.forEach((p,i)=>{img(12+i*115,44,88,54,productAfbeelding(p),p.naam);label(i*115+5,102,110,fmt([a,b][i]))});
     line(249,82,110,fmt(total));label(372,83,132,fmt(paid));line(522,82,142,fmt(change));h=148;
     if(t==='terug'){
       label(0,168,158,'Wisselgeld');stock(pieces(l,change),160,154,520);
       label(0,222,158,'Bewerking');line(164,220,500,paid+' − '+total+' = '+change+'   of   '+total+' + '+change+' = '+paid);h=260;
     }
   }
   if(hulp&&['groepjes','viergroepen','ruil'].includes(t)){
     for(const s of shapes){
       s.y+=46;
       if(s.x<340&&s.key&&(t!=='viergroepen'||s.y<350))s.example=true;
     }
     put('badge',106,5,128,32,{text:'Voorbeeld'});
     label(340,8,340,'Nu jij');
     title=t==='viergroepen'?'Kijk linksboven. Maak in de drie andere vakken andere groepjes. Schrijf de verdeling, de herhaalde aftrekking en daarna de deling.':t==='groepjes'?'Kijk naar het voorbeeld links. Verdeel het geld rechts op een andere manier. Schrijf hoe je verdeelt, de herhaalde aftrekking en daarna de deling.':'Kijk links hoe je wisselt. Vul rechts het aantal in.';
     h+=46;
   }
   return {title,h,shapes,topLeftOnly:t==='viergroepen',leftExample:hulp&&['groepjes','viergroepen','ruil'].includes(t)};
 }
 function render(data){
   const board=document.createElement('div');
   const width=data.width||680;
   board.className='geldbord'+(data.leftExample?' voorbeeld-links':'');board.style.aspectRatio=width+'/'+data.h;
   board.geldData=data;
   for(const s of data.shapes){
     const n=document.createElement(s.kind==='img'?'img':'span');
     n.className='gb-'+s.kind+(s.heading?' gb-heading':'')+(s.light?' gb-light':'')+(s.key?' gb-key':'')+(s.example?' gb-shown':'');
     Object.assign(n.style,{left:s.x*100/width+'%',top:s.y/data.h*100+'%',width:s.w*100/width+'%',height:s.h/data.h*100+'%'});
     if(s.kind==='text'||s.kind==='badge')n.textContent=s.text;
     if(s.trace)n.style.color='#b7c8da';
     if(s.kind==='fill')n.style.background=s.color;
     if(s.kind==='img'){n.src=s.url;n.alt=s.alt;if(s.note)n.style.objectFit='cover'}
     if(s.kind==='line'){
       n.style.width=Math.hypot(s.w,s.h)*100/width+'%';
       n.style.height='0';n.style.transform='rotate('+Math.atan2(s.h,s.w)+'rad)';
     }
     board.append(n);
   }
   return board;
 }
 function btn(name,fn){
   const b=document.createElement('button');b.type='button';b.textContent=name;b.onclick=fn;return b;
 }
 function add(grade,count){
   const l=current(),type=task;
   const hulp=el('ingevuldVoorbeeld').checked;
   const section=document.createElement('div');
   section.className='oefening-sectie basisblok';
   section.dataset.graad=grade;section.dataset.type='basis-'+type;
   section.innerHTML='<span contenteditable="true" class="sectie-titel"></span><div class="kaders-grid"></div><div class="sectie-controls no-print"></div>';
   const grid=section.querySelector('.kaders-grid'),controls=section.lastChild;
   function append(old){
     const row=document.createElement('div');
     row.className='oefening-kader';
     let data;
     for(let i=0;i<30;i++){
       data=make(l,type,hulp);
       if(!l.jaar&&!GeldExtra.tasks[type])break;
       const signature=JSON.stringify(data.shapes);
       if(signature!==section.exampleSignature&&![...grid.children].some(r=>r.signature===signature))break;
     }
     row.signature=JSON.stringify(data.shapes);
     if(!section.firstChild.textContent)section.firstChild.textContent=data.title;
     const edit=document.createElement('div');edit.className='basis-edit no-print';
     const renew=btn('↻',()=>append(row)),del=btn('×',()=>grid.childElementCount===1?section.remove():row.remove());
     renew.title='Oefening vernieuwen';del.title='Oefening verwijderen';
     edit.append(renew,del);row.append(edit,render(data));
     if(old)old.replaceWith(row);else grid.append(row);
   }
   const key=btn('Toon oplossing',()=>{key.textContent=section.classList.toggle('met-sleutel')?'Toon werkblad':'Toon oplossing'});
   key.dataset.key='';controls.append(btn('+ Oefening',()=>append()),key,btn('Verwijder blok',()=>section.remove()));
   for(let i=0;i<count;i++)append();
   if(hulp&&!['groepjes','viergroepen','ruil','omruilen','tweekeer'].includes(type)){
     let sample;
     for(let i=0;i<40;i++){
       sample=make(l,type);
       if(![...grid.children].some(r=>r.signature===JSON.stringify(sample.shapes)))break;
     }
     section.exampleSignature=JSON.stringify(sample.shapes);
     example(section,null,null,sample);
   }
   el('secties-container').append(section);
   section.scrollIntoView({block:'nearest'});
 }
 const dialog=document.createElement('dialog');dialog.className='basis-dialog no-print';
 document.body.append(dialog);
 function example(section,row,avoid,data){
   const type=section.dataset.type;
   const width=row?320:680;
   const shapes=[];
   const text=(x,y,w,value,key=true)=>shapes.push({kind:'text',x,y,w,h:26,text:value,key});
   shapes.push({kind:'badge',x:(width-128)/2,y:2,w:128,h:32,text:'Voorbeeld'});
   let h=44;
   if(data){
     for(const s of data.shapes)shapes.push({...s,y:s.y+h});
     h+=data.h;
   }else{
     const {max,centen,metSchatten}=JSON.parse(section.dataset.instellingen);
     const fmt=n=>'€ '+n.toFixed(centen?2:0).replace('.',',');
     const say=(value,key=true)=>{text(0,h,width,value,key);h+=32};
     const showMoney=(values,selected=[])=>{
       const step=Math.min(100,width/values.length);
       values.forEach((v,i)=>{
         const note=v>=5,w=Math.min(note?86:44,step-13),height=note?w*.58:w;
         const x=width/2+(i-(values.length-1)/2)*step-w/2,y=h+32-height/2;
         const url=geldPrent(v<1?Math.round(v*100)+'cent.png':v+'euro.png');
         shapes.push({kind:'img',x,y,w,h:height,url,note,alt:fmt(v)});
         if(selected.includes(i))shapes.push({kind:note?'outline':'ring',x:x-4,y:y-4,w:w+8,h:height+8,key:true});
       });
       h+=66;
     };
     if(row){
       const options=centen?[[2,.5,.2],[1,.5],[.5,.2],[.5,.1]]:[[10,2,1],[5,2,1],[2,1],[2],[1]];
       const valid=options.filter(a=>sum(a)<=max&&Math.abs(sum(a)-avoid)>.001);
       const varied=valid.filter(a=>sum(a)!==section.lastDemo);
       const pool=varied.length?varied:valid;
       const multiple=pool.filter(a=>a.length>1);
       const values=pick(multiple.length?multiple:pool)||[1];
       section.lastDemo=sum(values);
       if(type==='tellen'){
         showMoney(values);
         say('Totaal: '+fmt(sum(values)));
       }else{
         say('Bedrag: '+fmt(sum(values)),false);
         const extra=centen?.1:1;
         showMoney([extra,...values,extra],values.map((_,i)=>i+1));
       }
     }else if(type==='twee_manieren'){
       const unit=centen ? .5 : 1;
       say('Betaal '+fmt(unit*2)+' op twee manieren.',false);
       showMoney([unit*2]);showMoney([unit,unit]);
     }else if(type==='winkel_korting'){
       const pct=Number(section.dataset.kortingPercent),base=max>=40?40:20;
       const discount=base*pct/100,now=base-discount;
       const subtype=section.dataset.kortingSubtype;
       if(subtype==='korting_hoeveel'){
         say('Van € '+base+' naar € '+now+'. Hoeveel procent korting?',false);
         say('('+base+' − '+now+') : '+base+' × 100 = '+pct+' %');
       }else if(subtype==='korting_origineel'){
         say('Na '+pct+' % korting betaal ik € '+now+'.',false);
         say(now+' : '+(100-pct)+' × 100 = '+base+'   De oude prijs is € '+base+'.');
       }else{
         say('Ik krijg '+pct+' % korting op € '+base+'.',false);
         say(pct+' % van '+base+' = '+discount+'     Ik betaal '+base+' − '+discount+' = € '+now+'.');
       }
     }else if(type==='winkel_vergelijk'){
       const a=Math.min(8,max),b=a-(centen?1.5:1);
       say('Winkel A: '+fmt(a)+'       Winkel B: '+fmt(b),false);
       say('Winkel B is goedkoper.   '+fmt(a)+' − '+fmt(b)+' = '+fmt(a-b));
     }else if(type==='winkel_terug'){
       const paid=Math.min(10,Math.floor(max)),a=paid>=5?2:1,b=paid>=5?(centen?2.5:1):0;
       say('Ik koop voor '+fmt(a)+(b?' en '+fmt(b):'')+'. Ik geef '+fmt(paid)+'.',false);
       if(metSchatten)say('Ik schat dat ik '+fmt(Math.round(paid-a-b))+' terugkrijg.');
       if(b)say('Samen: '+fmt(a)+' + '+fmt(b)+' = '+fmt(a+b));
       say('Terug: '+fmt(paid)+' − '+fmt(a+b)+' = '+fmt(paid-a-b));
     }else{
       const products=[...section.querySelectorAll('.prijskaartje')].map((node,i)=>({
         n:i+1,v:Number(node.textContent.replace('€','').replace(',','.').trim())
       })).sort((a,b)=>a.v-b.v);
       const [a,b]=products,total=Math.round((a.v+b.v)*100)/100;
       const paid=Math.min(max,Math.ceil(total+1));
       if(type==='winkel_exact')say('Ik wil precies '+fmt(total)+' uitgeven.',false);
       if(type==='winkel_kiezen')say('Ik heb '+fmt(paid)+'.',false);
       if(metSchatten)say('Ik schat de prijs op ongeveer '+fmt(Math.round(total))+'.');
       say('Ik koop nummer '+a.n+' en '+b.n+'.   '+fmt(a.v)+' + '+fmt(b.v)+' = '+fmt(total));
       if(type==='winkel_kiezen')say('Over: '+fmt(paid)+' − '+fmt(total)+' = '+fmt(paid-total));
     }
   }
   const box=document.createElement('div');
   box.className='geld-hulp met-sleutel';
   box.append(render({width,shapes,h:h+4}));
   if(row)row.append(box);else section.querySelector('.kaders-grid').before(box);
 }
 function helpText(type=task){
   el('voorbeeld-plek').textContent=type==='viergroepen'?'Eén voorbeeld linksboven, drie vakken zelf maken':['groepjes','viergroepen','ruil','omruilen','tweekeer','tellen','weinig_mogelijk'].includes(type)
     ?'Elke rij links een voorbeeld, rechts zelf oefenen':'Eén extra voorbeeld boven de oefeningen';
 }
 function menu(){
   helpText();
   const l=current(),options=el('basis-keuze'),levelsBox=el('basis-niveau');
   levelsBox.replaceChildren();options.replaceChildren();
   levelsBox.dataset.grade=gradeId;
   levels.forEach((v,i)=>{
     if(gradeId==='1'&&v.jaar||gradeId==='2'&&(i===0||v.jaar>4)||gradeId==='3'&&!(v.jaar>=5))return;
     const b=btn(v.name,()=>{level=i;
       if(v.jaar){task=GeldTweede.years[v.jaar][0];menu();return}
       if(GeldTweede.tasks[task]||GeldExtra.tasks[task])task='waarde';
       if((i!==2&&task==='euro')||(i===0&&['groepjes','viergroepen','deel'].includes(task)))task='waarde';menu()});
     b.prepend(Object.assign(document.createElement('small'),{textContent:gradeId==="2"&&!v.jaar?"Herhaling":v.label}));
     b.setAttribute('aria-pressed',String(level===i));levelsBox.append(b);
   });
   const ids=l.jaar?[...GeldTweede.years[l.jaar],...GeldExtra.years[l.jaar]]:[
     ...Object.keys(tasks).filter(id=>!GeldTweede.tasks[id]&&!GeldExtra.tasks[id]),
     ...(!l.cent?GeldExtra.first:[]),...(level===1?['zakgeld','bewerking']:[])
   ];
   for(const id of ids){
     const [name]=tasks[id];
     if((id==='euro'&&!l.cent)||(['groepjes','viergroepen','deel'].includes(id)&&level===0))continue;
     const active=id===task;
     const heading=btn(name,()=>{task=id;menu()});
     heading.setAttribute('aria-pressed',String(active));heading.dataset.basis=id;
     options.append(heading);
     if(!active)continue;
     const box=document.createElement('div');box.className='basis-voorbeeld';
     const data=make(l,id,el('ingevuldVoorbeeld').checked);
     const show=btn('Vergroot voorbeeld',()=>{
       const toggle=btn('Toon oplossing',()=>{toggle.textContent=dialog.classList.toggle('met-sleutel')?'Toon werkblad':'Toon oplossing'});
       dialog.classList.remove('met-sleutel');
       dialog.replaceChildren(Object.assign(document.createElement('p'),{textContent:data.title}),render(data),toggle,btn('Sluiten',()=>dialog.close()));
       dialog.showModal();
     });
     if(GeldDerde.units[id]){
       const wrap=document.createElement('label'),select=document.createElement('select');
       select.add(new Option('Gemengd',''));
       for(const [unit] of GeldDerde.units[id])select.add(new Option(unit==='stift'?'Per stuk':'Per '+unit,unit));
       select.value=l.unitChoice||'';
       select.onchange=()=>{units.set(id,select.value);menu()};
       wrap.className='geld-eenheid';wrap.append('Eenheid',select);box.append(wrap);
     }
     if(GeldTweede.tables.includes(id)){
       const wrap=document.createElement('label'),check=document.createElement('input');
       check.type='checkbox';check.checked=l.guided;check.id='tabelhulp';
       check.onchange=()=>{check.checked?templates.add(id):templates.delete(id);menu()};
       wrap.style.display='block';wrap.append(check,' Lege tabel als hulp in plaats van ruitjes');box.append(wrap);
     }
     box.append(data.title,render(data),show);
     options.append(box);
   }
 }
 el('ingevuldVoorbeeld').addEventListener('change',()=>{if(activeTab==='basis')menu()});
 menu();
 function state(){return {level,task,guided:templates.has(task),unit:units.get(task)||''}}
 function restore(c){
   if(!levels[c.level]||!Object.hasOwn(tasks,c.task))throw Error('Kies een geldopdracht.');
   level=c.level;task=c.task;
   if(c.guided)templates.add(task);else templates.delete(task);
   units.set(task,c.unit||'');menu();
 }
 return {add,example,helpText,changeGrade,state,restore};
})();
