
'use strict';
const eersteKeuzes={
  splits:['T-schema met getalbeeld',[
    ['lees','Van getalbeeld naar T-schema','Tel de stippen. Noteer blauw links en rood rechts. Vul de zinnen in.'],
    ['teken','Van T-schema naar getalbeeld','Teken eerst de blauwe en dan de rode stippen. Vul de splitszinnen in.'],
    ['alle','Alle splitsingen','Vul alle splitsingen aan. Begin met het hele getal links.']]],
  verhaal:['Rekenverhalen tot 10',[
    ['vergelijk','Vergelijken','Maak de aantallen gelijk. Teken of streep door. Schrijf één passende bewerking.'],
    ['verander','Erbij of eraf','Lees het verhaal. Kies het juiste teken en schrijf de bewerking.'],
    ['delen','Deel en geheel','Zoek het geheel of het ontbrekende deel. Schrijf de bewerking.'],
    ['familie','Vier bewerkingen bij een getalbeeld','Schrijf twee optellingen en twee aftrekkingen bij de stippen.']]],
  rekenrelaties:['Wisselen en omkeren',[
    ['wissel','Wisseleigenschap','Los op. Wissel de termen en schrijf de nieuwe optelling.'],
    ['omkeer','Omgekeerde bewerking','Los op en schrijf de omgekeerde bewerking.'],
    ['herken','Welke regel herken je?','Vul aan. Kies uit wisseleigenschap of omgekeerde bewerking.']]],
  halveren:['Splitsen en verder rekenen',[
    ['half','Halveren via een splitsing','Splits in twee even getallen. Halveer elk deel en tel de helften op.'],
    ['dubbel','Verdubbelen via een splitsing','Splits het getal. Verdubbel elk deel en tel de dubbels op.'],
    ['mix','Halveren en verdubbelen','Splits het getal. Bereken elk deel en tel je uitkomsten op.']]],
  tafels:['Tafelstrategieën',[
    ['meer','Eén groep meer','Begin met een bekende tafeluitkomst. Tel er één groep bij.'],
    ['minder','Eén groep minder','Begin met een bekende tafeluitkomst. Trek er één groep af.'],
    ['dubbelen','Verdubbelen','Bereken eerst de helft van het aantal groepen. Verdubbel de uitkomst.'],
    ['halveren','Halveren','Bereken eerst dubbel zoveel groepen. Halveer de uitkomst.'],
    ['omwisselen','Factoren wisselen','Wissel de factoren en vul beide producten in.'],
    ['terug','Van maal naar deel','Los de maaltafel op en schrijf de twee bijbehorende delingen.']]],
  vraagstukken:['Vraagstukken met materiaal of een schets',[
    ['materiaal','Leg het met materiaal','Leg de aantallen met blokjes. Teken wat je gelegd hebt en los op.'],
    ['schets','Maak een schets','Maak een eenvoudige schets. Schrijf de bewerking en de antwoordzin.'],
    ['som','Schrijf de bewerking','Lees het vraagstuk. Schrijf zelf de bewerking en de antwoordzin.']]]
};
const eRand=(min,max)=>min+Math.floor(Math.random()*(max-min+1));
const eKies=l=>l[eRand(0,l.length-1)];
const eReeks=(n,v=1)=>Array.from({length:n},(_,i)=>v+i);
const eNamen=['Sam','Noor','Mo','Mia','Pim','Lien','Fien','Bo','Lou','Tess','Jan','Els','Tim','Lies','Tom','Kim','Lars','Sien','Ben','Mila','Max','Eva','Sep','Isa','Roos','Sem','Luk','Saar','Ali','Jos','An','Vic'];
function eVraag(c,i,lijst=[]){
  if(c.groep==='bovenbouw')return Bovenbouw.vraag(c,i);
  if(c.groep==='tweede')return Tweede.vraag(c,i);
  const {type,max,groep}=c;
  let a,b,n,op=c.op==='mix'?((i+c.start)%2?'+':'−'):c.op;
  if(groep==='splits'){
    n=c.vast?max:eRand(2,max);
    a=eRand(0,n); b=n-a;
    return {n,a,b,key:type==='alle'?String(n):[a,b].join(',')};
  }
  if(groep==='halveren'){
    const half=type==='half'||type==='mix'&&(i+c.start)%2===0;
    n=c.tientallen?eRand(1,half?10:5)*10:eRand(11,50)*(half?2:1);
    a=Math.floor(n/10)*10;
    if(n===a)a=half?(n===100?80:n%20===0?n/2:n-10):n/2;
    if(!a)a=n===10?4:2;
    b=n-a;
    return {n,a,b,half,key:half+'-'+n};
  }
  if(groep==='tafels'){
    b=c.tafel||eRand(2,10);
    const basis=type==='meer'?(c.steun||eRand(1,9)):type==='minder'?(c.steun||eRand(2,10)):0;
    a=type==='meer'?basis+1:type==='minder'?basis-1:type==='dubbelen'?2*eRand(1,5):type==='halveren'?eRand(1,5):eRand(1,10);
    if((type==='terug'||type==='omwisselen')&&a===b)return null;
    return {a,b,basis,n:a*b,key:a+'x'+b};
  }
  n=eRand(Math.max(3,Math.floor(max*.4)),max);a=eRand(1,n-1);b=n-a;
  if(groep==='rekenrelaties'){
    if(a===b)return null;
    const wissel=type==='wissel'||type==='herken'&&(i+c.start)%2===0;
    return {a,b,n,wissel,op:wissel||eRand(0,1)?'+':'−',key:[a,b,wissel].join(',')};
  }
  if(type==='familie'&&a===b)return null;
  const gebruikt=new Set(lijst.flatMap(o=>[o.naam,o.ander]));
  const vrij=eNamen.filter(n=>!gebruikt.has(n));
  const pool=vrij.length>=2?vrij:eNamen;
  const naam=eKies(pool),ander=eKies(pool.filter(n=>n!==naam));
  const [ding,een]=eKies([['knikkers','knikker'],['stickers','sticker'],['blokjes','blokje'],['kaarten','kaart'],['schelpen','schelp']]);
  const aantal=x=>x+' '+(x===1?een:ding);
  const plus=op==='+',x=plus?a:n,y=plus?n:a;
  const vorm=groep==='vraagstukken'?c.context:type;
  let regels,antwoord;
  if(vorm==='vergelijk'){
    regels=[naam+' heeft '+aantal(x)+'. '+ander+' heeft '+aantal(y)+'.',naam+' wil er evenveel als '+ander+'. Hoeveel '+(plus?'komen erbij?':'moeten er weg?')];
    antwoord=naam+(plus?' krijgt ':' geeft ')+aantal(b)+(plus?' erbij.':' weg.');
  }else if(vorm==='delen'){
    regels=plus?['In een doos zitten '+aantal(a)+' en in een zakje '+aantal(b)+'.','Hoeveel '+ding+' zijn dat samen?']:
      ['Er zijn '+aantal(n)+'. In het zakje zitten er '+b+'.','De rest zit in de doos. Hoeveel zitten er in de doos?'];
    antwoord=(plus?'Samen zijn er ':'In de doos '+(y===1?'zit ':'zitten '))+aantal(y)+'.';
  }else{
    regels=[naam+' heeft '+aantal(x)+'. '+naam+(plus?' krijgt ':' geeft ')+aantal(b)+(plus?' erbij.':' weg.'),'Hoeveel '+ding+' heeft '+naam+' nu?'];
    antwoord=naam+' heeft nu '+aantal(y)+'.';
  }
  return {a,b,n,x,y,op,naam,ander:vorm==='vergelijk'?ander:undefined,regels,antwoord,vergelijk:vorm==='vergelijk',key:type==='familie'?[a,b].join(','):[x,b,op,naam,ding].join(',')};
}
function eVoeg(blok,index=blok.oefeningen.length){
  const {oefeningen:lijst,config:c}=blok;
  for(let i=0;i<350;i++){
    const o=eVraag(c,index,lijst);
    if(o&&!lijst.some(v=>v.key===o.key)){lijst.push(o);return true;}
  }
  return false;
}


// Eén tekening in vaste coördinaten voor de voorvertoning en het drukwerk.
function eTekening(c,o,oplossing,voorbeeld=false){
  if(c.groep==='cijferschema')return CijferKeuze.teken(c,o,oplossing,voorbeeld);
  if(c.groep==='bovenbouw')return Bovenbouw.teken(c,o,oplossing,voorbeeld);
  if(c.groep==='tweede')return Tweede.teken(c,o,oplossing,voorbeeld);
  const {groep,type}=c;
  const {a,b,n,op}=o;
  const breed=groep==='vraagstukken'||groep==='verhaal'&&type!=='familie';
  const w=breed?680:330;
  const h=groep==='splits'?(type==='alle'?111+31*(c.max+1):324):
    groep==='vraagstukken'?(type==='som'?188:286):groep==='verhaal'?(type==='familie'?250:190):
    groep==='halveren'?246:groep==='tafels'?200:type==='herken'?193:119;
  const items=[],inkt='#203e52',blauw='#0066b2',rand='#628499',rood='#c64338';
  const lijn=(x,y,x2,y2,k=rand,d=1.3)=>items.push(['l',x,y,x2,y2,k,d]);
  const tekst=(x,y,t,size=17,mid=false,k=inkt)=>items.push(['t',x,y,String(t),size,mid,k]);
  const kader=(x,y,b,h,k=rand)=>items.push(['r',x,y,b,h,k]);
  const stip=(x,y,r,k)=>items.push(['c',x,y,r,k]);
  const ant=(x,y,t,s=18,mid=true)=>{if(oplossing)tekst(x,y,t,s,mid,blauw);};
  function invul(x,y,b,t,s=17){lijn(x,y,x+b,y);ant(x+b/2,y-6,t,s);}
  function beeld(x,y,kleur,leeg=false){
    for(let i=0;i<10;i++){
      const v=x+Math.floor(i/2)*24,u=y+i%2*24;
      kader(v,u,24,24);
      if(i<n&&(!leeg||oplossing))stip(v+12,u+12,8,i<a?kleur:rood);
    }
  }
  function formule(x,y,l,teken,r,som){
    const v=c.max>=100?100:76;
    invul(x,y,v,l);kader(x+v+10,y-29,33,33);ant(x+v+26,y-6,teken,22);
    invul(x+v+53,y,v,r);tekst(x+2*v+70,y-6,'=',20,true);invul(x+2*v+87,y,v,som);
  }
  if(groep==='splits'){
    const om=type==='teken',alle=type==='alle';
    if(alle){
      tekst(165,32,n,22,true);lijn(69,44,261,44,inkt,2);lijn(165,44,165,52+(n+1)*31,inkt,2);
      for(let j=0;j<=n;j++){
        const y=70+j*31;
        if(!c.zelf||!j)tekst(114,y,n-j,18,true);else invul(88,y+4,52,n-j);
        invul(191,y+4,52,j);
      }
      tekst(165,87+31*(n+1),'Hoeveel splitsingen?',15,true);
      invul(252,93+31*(n+1),44,n+1);
    }else{
      // De kleuren van de vakken volgen de stippen. De tweede zin keert de delen om.
      const rond=(x,y,w,h,vulling,rand)=>items.push(['vak',x,y,w,h,vulling,rand]);
      rond(78,15,174,76,'#e1f4ef','#e1f4ef');
      for(const kant of [-1,1]){
        for(const j of [-1,0,1]){
          lijn(165+kant*96,53+j*12,165+kant*(j?104:109),53+j*18,'#62a79d',2.4);
        }
      }
      for(let j=0;j<10;j++){
        const x=95+28*Math.floor(j/2),y=25+28*(j%2);
        items.push(['cel',x,y,28,28,'#ffffff','#658493']);
        if(j<n&&(!om||oplossing))stip(x+14,y+14,9.3,j<a?'#1e537e':'#c94242');
      }
      stip(165,116,18,'#ffecb7');
      tekst(165,123,n,21,true);
      lijn(69,142,261,142,inkt,2);
      lijn(165,142,165,197,inkt,2);
      for(const [x,v,vlak,boord] of [[85,a,'#ffffff','#7aaace'],[185,b,'#ffffff','#db9183']]){
        rond(x,154,60,40,vlak,boord);
        if(om)tekst(x+30,181,v,20,true);
        else ant(x+30,181,v,20);
      }
      for(const [j,l,r] of [[0,a,b],[1,b,a]]){
        const y=243+j*57;
        tekst(18,y-5,'Ik splits',17);
        invul(83,y,46,n,18);
        tekst(140,y-5,'in',17);
        invul(165,y,48,l,18);
        tekst(224,y-5,'en',17);
        invul(253,y,48,r,18);
        tekst(305,y-4,'.',18);
      }
    }
  }else if(type==='familie'){
    beeld(105,14,'#174973');
    [a+' + '+b+' = '+n,b+' + '+a+' = '+n,n+' − '+a+' = '+b,n+' − '+b+' = '+a].forEach((t,j)=>invul(30,104+41*j,270,t,19));
  }else if(groep==='verhaal'||groep==='vraagstukken'){
    const plus=op==='+';
    const regels=o.regels.flatMap(s=>Bovenbouw.zinsregels(s,w-42));
    regels.forEach((s,j)=>tekst(16,28+26*j,s,17));
    const begin=items.length;
    function bewerking(x,y){
      formule(x,y,o.x,op,b,o.y);
      // Bij gelijkmaken mag je ook het verschil berekenen. Eén bewerking volstaat.
      if(!oplossing)return;
      const ook=o.vergelijk ? (plus?n+' − '+a+' = '+b:a+' + '+b+' = '+n)
        : plus ? (a!==b?b+' + '+a+' = '+n:'')
        : b+' + '+a+' = '+n;
      if(ook){
        const einde=x+3*(c.max>=100?100:76)+87;
        tekst(einde+20,y-6,'of',16,true);
        ant(einde+40,y-6,ook,17,false);
      }
    }
    if(groep==='verhaal'){
      if(o.vergelijk){
        for(let j=0;j<2;j++){
          const getal=j?o.y:o.x;
          const naam=j?o.ander:o.naam;
          if(naam)tekst(17,87+j*28,naam,17);
          for(let i=0;i<10;i++){
            const x=76+i*24,y=69+j*28;
            kader(x,y,24,24);
            if(i<getal)stip(x+12,y+12,7,'#23475f');
            if(!j&&oplossing&&i>=a&&i<n){
              if(plus)stip(x+12,y+12,7,blauw);
              else{lijn(x+3,y+3,x+21,y+21,rood,2);lijn(x+21,y+3,x+3,y+21,rood,2);}
            }
          }
        }
        tekst(350,100,plus?'Hoeveel erbij?':'Hoeveel eraf?',16);invul(478,105,76,b);
      }else if(type==='delen'){
        kader(18,70,200,58);lijn(18,99,218,99);lijn(118,99,118,128);
        if(plus)ant(118,92,n);else tekst(118,92,n,17,true);
        if(plus)tekst(68,121,a,17,true);else ant(68,121,a);
        tekst(168,121,b,17,true);
      }else{
        tekst(18,99,'Eerst',15);tekst(250,99,plus?'Erbij':'Eraf',15);
        for(let j=0;j<o.x;j++)stip(78+j*15,94,6,inkt);
        for(let j=0;j<b;j++)stip(305+j*15,94,6,plus?'#247358':rood);
      }
      tekst(18,163,'Bewerking',16);bewerking(132,166);
    }else{
      const schets=type!=='som';
      if(schets){
        kader(17,70,644,95);
        if(oplossing){
          const balk=(x,y,w,getal)=>{kader(x,y,w,30,blauw);tekst(x+w/2,y+21,getal,16,true,blauw);};
          if(type==='materiaal'){
            for(let j=0;j<n;j++){
              const x=39+(j%10)*29+(j>=a?13:0),y=82+Math.floor(j/10)*36;
              kader(x,y,22,22,j<a?inkt:blauw);
              if(!plus&&j>=a)lijn(x,y+22,x+22,y,rood,2);
            }
          }else{
            const w=Math.max(38,Math.min(502,540*a/n));
            balk(65,82,540,n);balk(65,122,w,a);balk(65+w,122,540-w,b);
          }
        }
      }
      const y=schets?208:105;
      tekst(17,y-5,'Bewerking',16);bewerking(138,y);
      tekst(17,y+44,'Antwoord',16);invul(126,y+49,531,o.antwoord);
    }
    const extra=Math.max(0,regels.length-2)*26;
    if(extra){
      for(const item of items.slice(begin)){
        item[2]+=extra;
        if(item[0]==='l')item[4]+=extra;
      }
      return {w,h:h+extra,items,voorbeeld};
    }
  }else if(groep==='rekenrelaties'){
    const plus=op==='+',l=plus?a:n,r=plus?n:a;
    if(type==='herken'){
      tekst(165,31,l+' '+op+' '+b+' = '+r,20,true);
      if(o.wissel){invul(63,80,54,b);tekst(128,74,'+ '+a+' = '+n,19);}
      else{tekst(66,74,r+' '+(plus?'−':'+')+' '+b+' =',19);invul(199,80,65,l);}
    }else{
      tekst(71,39,l+' '+op+' '+b+' =',20);invul(186,44,71,r);
      invul(32,99,266,o.wissel?b+' + '+a+' = '+n:r+(plus?' − ':' + ')+b+' = '+l,19);
    }
    if(type==='herken'){
      tekst(165,135,'Hoe heet deze regel?',15,true);
      invul(22,172,286,o.wissel?'wisseleigenschap':'omgekeerde bewerking',16);
    }
  }else if(groep==='halveren'){
    const factor=o.half?0.5:2,t=o.half?'De helft van ':'Het dubbel van ';
    tekst(165,28,t+n,18,true);
    kader(142,39,46,31);tekst(165,61,n,18,true);
    lijn(165,70,94,96);lijn(165,70,236,96);
    for(const [x,v] of [[94,a],[236,b]]){
      kader(x-33,96,66,34);ant(x,120,v);
      tekst(x,153,o.half?': 2':'× 2',16,true);
      invul(x-36,192,72,v*factor);
    }
    tekst(165,182,'+',20,true);tekst(24,225,t+n+' is',16);invul(208,231,96,n*factor);
  }else{
    const p=(j,y)=>{tekst(21,y-6,j+' × '+b+' =',18);invul(125,y,80,j*b);};
    if(type==='terug'||type==='omwisselen'){
      p(a,49);invul(20,105,289,type==='terug'?n+' : '+a+' = '+b:b+' × '+a+' = '+n,19);
      if(type==='terug')invul(20,163,289,n+' : '+b+' = '+a,19);
      else{tekst(20,142,'Wat blijft gelijk?',16);invul(20,181,289,'het product',17);}
    }else{
      const j=o.basis||(type==='dubbelen'?a/2:a*2);
      tekst(20,32,a+' × '+b+' =',20);invul(140,38,151,n,19);
      p(j,91);
      if(o.basis){
        tekst(21,127,'1 × '+b+' =',18);invul(125,133,80,b);
        invul(21,181,69,j*b);tekst(101,176,a>j?'+':'−',18);invul(124,181,65,b);
      }else{
        invul(21,181,69,j*b);tekst(106,176,type==='dubbelen'?'× 2':': 2',18);
        tekst(20,129,type==='dubbelen'?'Verdubbel de uitkomst.':'Halveer de uitkomst.',16);
      }
      tekst(205,176,'=',18);invul(232,181,76,n);
    }
  }
  return {w,h,items,voorbeeld};
}


function eRandKleur(vulling,rand){
  return vulling==='#ffffff'?'#557184':rand;
}
function eSvg({w,h,items,voorbeeld}){
  const delen=items.map(([vorm,x,y,a,b,k,d])=>{
    if(vorm==='vak'||vorm==='cel')return `<rect x="${x}" y="${y}" width="${a}" height="${b}" rx="${vorm==='vak'?9:0}" fill="${k}" stroke="${eRandKleur(k,d)}" stroke-width="1.45"/>`;
    if(vorm==='t')return `<text x="${x}" y="${y}" fill="${d}" font-size="${b}" text-anchor="${k?'middle':'start'}">${a}</text>`;
    if(vorm==='c')return `<circle cx="${x}" cy="${y}" r="${a}" fill="${b}"/>`;
    if(vorm==='l')return `<line x1="${x}" y1="${y}" x2="${a}" y2="${b}" stroke="${k}" stroke-width="${d}"/>`;
    return `<rect x="${x}" y="${y}" width="${a}" height="${b}" stroke="${k}" fill="none"/>`;
  });
  return `<svg viewBox="0 0 ${w} ${h}" xmlns="http://www.w3.org/2000/svg" font-family="Arial,sans-serif"><rect x="1" y="1" width="${w-2}" height="${h-2}" rx="7" stroke="${voorbeeld?'#e1ae48':'#c6d6de'}" fill="${voorbeeld?'#fff9e6':'white'}"/>${delen.join('')}</svg>`;
}
function eKolommen(w){return w<=160?4:w<=216?3:w<=340?2:1;}
function eRender(blok,zin,sleutel){
  const div=document.createElement('div'),c=blok.config;
  div.className='preview-blok';div.dataset.id=blok.id;
  const cols=eKolommen(eTekening(c,blok.oefeningen[0],false).w);
  div.innerHTML=`<div class="preview-blok-header dg-kop"><span class="blok-type-badge">${c.groep==='bovenbouw'?'3de':c.groep==='tweede'?'2de':'1ste'} graad</span><span>${['bovenbouw','tweede'].includes(c.groep)&&!c.bereik?'':(c.groep==='splits'&&c.vast?'Getal ':'Tot ')+String(c.max).replace(/\B(?=(\d{3})+(?!\d))/g,' ')}</span><span>${c.titel}</span><div class="spacer"></div><button class="btn-blok-actie verwijder" aria-label="Verwijder blok" onclick="App.verwijderBlok('${blok.id}')">✕</button></div>
    <div class="preview-blok-body"><div class="opdrachtzin-wrapper" id="zin-wrapper-${blok.id}">${zin}</div>
    <div class="e-kaarten bk-grid" style="--kol:${cols}">${blok.oefeningen.map((o,i)=>{
      const vb=c.voorbeeld&&i===0;
      return `<div><button aria-label="Verwijder oefening" onclick="App.verwijderOefening('${blok.id}',${i})">×</button>${eSvg(eTekening(c,o,sleutel||vb,vb))}</div>`;
    }).join('')}</div></div>
    <div class="preview-blok-footer"><span>${blok.oefeningen.length} oefeningen</span><button class="btn-add-oef" onclick="App.voegOefeningToe('${blok.id}')">+ Oefening</button></div>`;
  return div;
}
function ePdf(blok,doc,y,{ML,CW,onder,nieuw,sleutel}){
  const c=blok.config;
  const kaarten=blok.oefeningen.map((o,i)=>eTekening(c,o,sleutel||c.voorbeeld&&i===0,c.voorbeeld&&i===0));
  const cols=eKolommen(kaarten[0].w),breed=(CW-(cols-1)*5)/cols,sc=breed/kaarten[0].w;
  doc.setFont('helvetica','bold');doc.setFontSize(12);
  const titel=doc.splitTextToSize(blok.opdrachtzin,CW-2);
  for(let i=0;i<kaarten.length;i+=cols){
    const h=Math.max(...kaarten.slice(i,i+cols).map(kaart=>kaart.h))*sc;
    const volgende=y+h+(i?0:titel.length*6+4)>onder;
    if(volgende)y=nieuw();
    if(i===0||volgende){
      doc.setTextColor('#193950');doc.setFont('helvetica','bold');doc.setFontSize(12);
      if(window.ZisaOpdracht){ZisaOpdracht.pdf(doc,blok.opdrachtzin,ML,y,CW,titel.length*6+2);y+=titel.length*6;}else for(const regel of titel){y+=6;doc.text(regel,ML,y);}
      y+=4;
    }
    kaarten.slice(i,i+cols).forEach(({items,voorbeeld},j)=>{
      const x0=ML+j*(breed+5);
      doc.setLineWidth(voorbeeld?.7:.3);doc.setDrawColor(voorbeeld?'#dfa139':'#c1d0da');doc.setFillColor(voorbeeld?'#fff9e6':'#ffffff');
      if(voorbeeld||document.getElementById('somkaders')?.checked!==false)doc.roundedRect(x0,y,breed,h,2,2,'FD');
      for(const [vorm,u,v,a,b,k,d] of items){
        const x=x0+sc*u,z=y+sc*v;
        if(vorm==='vak'||vorm==='cel'){
          doc.setFillColor(k);doc.setDrawColor(eRandKleur(k,d));doc.setLineWidth(Math.max(.35,1.35*sc));
          if(vorm==='vak')doc.roundedRect(x,z,a*sc,b*sc,9*sc,9*sc,'FD');
          else doc.rect(x,z,a*sc,b*sc,'FD');
        }else if(vorm==='t'){
          doc.setTextColor(d);doc.setFont('helvetica',d==='#0066b2'?'bold':'normal');doc.setFontSize(b*sc*72/25.4);
          doc.text(a.replaceAll('−','-'),x,z,{align:k?'center':'left'});
        }else if(vorm==='c'){
          doc.setFillColor(b);doc.circle(x,z,a*sc,'F');
        }else{
          doc.setDrawColor(k);doc.setLineWidth((d||1)*sc);
          if(vorm==='l')doc.line(x,z,x0+sc*a,y+sc*b);
          else doc.rect(x,z,sc*a,sc*b);
        }
      }
    });
    y+=h+5;
  }
  doc.setLineWidth(.25);
  return y+3;
}
function eBlok(config,aantal){
  const blok={id:'eerste-'+Date.now()+'-'+eRand(0,9999),bewerking:'derde',niveau:config.max,opdrachtzin:config.zin,config:{...config,eersteGraad:true,start:eRand(0,1)},hulpmiddelen:[],oefeningen:[]};
  for(let i=0;i<aantal;i++)if(!eVoeg(blok))break;
  return blok;
}
function ePaneel(tab,groep){
  const [naam,varianten]=eersteKeuzes[groep];
  const d=document.createElement('details');
  d.className='e-keuze config-kaart';
  const opties=(lijst)=>lijst.map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
  const rij=(label,key,waarden)=>`<label>${label}<select data-e="${key}">${opties(waarden)}</select></label>`;
  const bereik=groep==='splits'?[5,6,7,8,9,10]:groep==='vraagstukken'?[10,20,100]:groep==='rekenrelaties'?[10,20]:[5,6,7,8,9,10];
  const max=[...bereik].reverse().map(n=>[n,'Tot '+n]);
  d.innerHTML=`<summary>${naam}</summary><div class="e-form">
    ${rij('Oefenvorm','type',varianten)}
    ${['splits','vraagstukken','rekenrelaties','verhaal'].includes(groep)?rij('Bereik','max',max):''}
    ${groep==='splits'?rij('Getallen','vast',[['nee','Afwisselen'],['ja','Alleen het gekozen getal']])+rij('Eerste kolom','zelf',[[0,'Al ingevuld'],[1,'Zelf invullen']]):''}
    ${groep==='halveren'?rij('Getallen','tientallen',[[1,'Eerst de tientallen'],[0,'Ook andere getallen tot 100']]):''}
    ${groep==='vraagstukken'?rij('Verhaal','context',[['verander','Erbij of eraf'],['vergelijk','Evenveel maken'],['delen','Deel en geheel']]):''}
    ${tab==='gemengd'||groep==='vraagstukken'?rij('Bewerking','op',[['mix','Optellen en aftrekken'],['+','Optellen'],['−','Aftrekken']]):''}
    ${groep==='tafels'?rij('Tafel','tafel',[[0,'Verschillende tafels'],...eReeks(10).map(i=>[i,'Tafel van '+i])])+rij('Steunpunt','steun',[[0,'Afwisselen'],[2,'2 groepen'],[5,'5 groepen'],[10,'10 groepen']]):''}
    ${rij('Aantal oefeningen','aantal',[1,2,3,4,5,6,8,10,12].map(i=>[i,i]))}
    <label class="e-vb"><input type="checkbox" data-e="voorbeeld"> Eerste oefening voordoen</label>
    <label>Opdrachtzin<textarea data-e="zin" rows="3"></textarea></label>
    <button class="btn-toevoegen" type="button">＋ Voeg toe aan de bundel</button>
    <p class="e-uitleg">Voorbeeld met oplossing</p><div class="e-demo"></div>
    <p class="e-noot"></p></div>`;
  const veld=k=>d.querySelector('[data-e="'+k+'"]');
  const waarde=k=>veld(k)?.value;
  const zichtbaar=(k,ja)=>{if(veld(k))veld(k).closest('label').hidden=!ja;};
  if(groep==='splits'){
    veld('max').closest('label').before(veld('vast').closest('label'));
    veld('vast').options[0].textContent='Verschillende getallen';
    veld('vast').options[1].textContent='Eén vast getal';
  }
  veld('aantal').value=4;
  function config(){
    const type=waarde('type'),variant=varianten.find(v=>v[0]===type);
    return {groep,type,max:Number(waarde('max'))||(groep==='verhaal'?10:100),
      op:waarde('op')||(tab==='aftrekken'?'−':'+'),vast:waarde('vast')==='ja',zelf:waarde('zelf')==='1',
      tientallen:waarde('tientallen')==='1',tafel:Number(waarde('tafel')),steun:Number(waarde('steun')),
      context:waarde('context'),voorbeeld:veld('voorbeeld').checked,zin:waarde('zin').trim()||variant[2],titel:variant[1]};
  }
  function update(reset){
    const type=waarde('type');
    if(reset)veld('zin').value=varianten.find(v=>v[0]===type)[2];
    if(groep==='splits'){
      const vast=waarde('vast')==='ja';
      veld('max').closest('label').firstChild.textContent=vast?'Welk getal?':'Tot welk getal?';
      for(const opt of veld('max').options)opt.textContent=(vast?'Getal ':'Tot ')+opt.value;
    }
    zichtbaar('zelf',type==='alle');zichtbaar('op',type!=='familie');
    zichtbaar('steun',['meer','minder'].includes(type));
    if(veld('steun')){
      veld('steun').lastElementChild.disabled=type==='meer';
      if(type==='meer'&&waarde('steun')==='10')veld('steun').value=0;
    }
    if(veld('max')&&groep==='vraagstukken'){
      veld('max').firstElementChild.disabled=type==='materiaal';
      if(type==='materiaal'&&waarde('max')==='100')veld('max').value=20;
    }
    const c=config();
    let limiet=12;
    if(type==='familie'&&c.max===5)limiet=8;
    if(type==='alle')limiet=c.vast?1:c.max-1;
    if(type==='herken'||type==='omkeer'||type==='wissel')limiet=c.max===10?10:12;
    if(groep==='splits'&&c.vast&&type!=='alle')limiet=c.max+1;
    if(groep==='halveren'&&c.tientallen)limiet=type==='dubbel'?5:10;
    if(groep==='tafels'){
      if(type==='meer'||type==='minder')limiet=c.steun?(c.tafel?1:9):c.tafel?9:12;
      else if(c.tafel)limiet=['halveren','dubbelen'].includes(type)?5:9;
    }
    const aantal=veld('aantal');
    for(const o of aantal.options)o.disabled=Number(o.value)>limiet;
    if(Number(aantal.value)>limiet)aantal.value=[...aantal.options].filter(o=>!o.disabled).at(-1).value;


    const demo=eBlok(c,1);
    d.querySelector('.e-demo').innerHTML=eSvg(eTekening(c,demo.oefeningen[0],true));
    d.querySelector('.e-noot').textContent=type==='teken'?'Op het werkblad blijft het tienraam leeg.':type==='lees'?'Links komt het aantal blauwe stippen, rechts het aantal rode stippen.':type==='alle'?'Eén schema per getal.':limiet===1?'Deze keuze geeft één unieke oefening.':groep==='vraagstukken'?'De sleutel toont één mogelijke uitwerking.':'Blauw toont wat de leerling zelf invult.';
  }
  d.addEventListener('toggle',()=>d.classList.toggle('e-open',d.open));
  d.addEventListener('change',e=>{if(e.target.tagName==='SELECT')update(e.target===veld('type'));});
  d.querySelector('.btn-toevoegen').onclick=()=>{
    const aantal=Number(waarde('aantal')),blok=eBlok(config(),aantal);
    if(!blok.oefeningen.length)return;
    App.voegDerdeToe(blok);
    if(blok.oefeningen.length<aantal)App.toonToast('Alle '+blok.oefeningen.length+' verschillende oefeningen toegevoegd.');
  };
  update(true);
  return d;
}
const ePanelen=new Map();
function eToon(k,g){
  const groep=['optellen','aftrekken','gemengd'].includes(k)?'verhaal':k;
  for(const d of ePanelen.values()){d.open=false;d.remove();}
  if(![0,1].includes(g)||!eersteKeuzes[groep])return;
  const id=['splits','optellen','aftrekken'].includes(k)?'hoofdrekenen':k;
  const parent=document.querySelector('#tab-'+id);
  if(!ePanelen.has(k))ePanelen.set(k,ePaneel(k,groep));
  parent.prepend(ePanelen.get(k));
}
window.EersteGraad={toon:eToon,render:eRender,voegToe:eVoeg,pdf:ePdf};
