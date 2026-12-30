const DerdeGraad = (() => {
  const rand=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
  const kies=l=>l[rand(0,l.length-1)];
  const fmt=n=>n.toFixed(5).replace(/0+$/,'').replace(/\.$/,'').replace('.',',').replace(/^\d+(?=,|$)/,s=>s.replace(/\B(?=(\d{3})+(?!\d))/g,' '));
  const gcd=(a,b)=>b?gcd(b,a%b):a;
  function breuk(a,b) {
    const d=gcd(a,b);
    return b===d?String(a/d):`${a/d}/${b/d}`;
  }
  const reken=(a,op,b)=>({'+':a+b,'−':a-b,'×':a*b,':':a/b})[op];
  const term=(a,op,b)=>[a,op,b].map(n=>typeof n==='number'?fmt(n):n).join(' ');
  // Accolades markeren invulruimte in het voorbeeld en op papier.
  const vak=n=>`{${typeof n==='number'?fmt(n):n}}`;
  const som=(vraag,...stappen)=>[[vraag,...stappen.map(vak)].join(' = ')];
  function compenseer(a,op,rond,verschil){
    const tussen=reken(a,op,rond),correctie=op==='+'?'−':'+';
    return [term(a,op,rond-verschil)+' = '+vak(reken(tussen,correctie,verschil)),
      'Eerst   '+vak(term(a,op,rond)+' = '+fmt(tussen)),
      'Dan     '+vak(term(tussen,correctie,verschil)+' = '+fmt(reken(tussen,correctie,verschil)))];
  }
  const lessen=[];
  function les(tab,blok,naam,zin,maak){lessen.push({blok,naam,zin,maak,tab});}
  function hoofd(op,max){
    const b=rand(2,9),t=rand(1,Math.floor((max/b-9)/10))*10,a=t+rand(1,9);
    if(op==='×') return som(term(b,op,a),term(b*t,'+',b*(a-t)),a*b);
    if(op===':') return som(term(a*b,op,b),term(t,'+',a-t),a);
    const x=rand(max/2,max*.7),r=rand(1,Math.floor(max*.29/10))*10,v=r+rand(1,9);
    return som(term(x,op,v),term(reken(x,op,r),op,v-r),reken(x,op,v));
  }
  for(const max of [100,10000]) for(const op of max===100?['+','−']:['+','−','×',':'])
    les('rekenrelaties',1,`${op} tot ${fmt(max)}`,'Splits en reken uit. Schrijf ook de tussenstap.',()=>hoofd(op,max));
  les('rekenrelaties',1,'Compenseren bij + en −','Reken via het volgende honderdtal en compenseer.',()=>{
    const a=rand(3000,7000),b=rand(2,19)*100,c=rand(1,9),op=kies(['+','−']);
    return compenseer(a,op,b,c);
  });
  les('rekenrelaties',1,'Volgorde en haakjes','Werk eerst de haakjes uit. Let op de volgorde.',()=>{
    const a=rand(4,29),b=rand(2,9),c=rand(2,9),d=rand(2,8);
    return som(`${a} + ${b} × (${c+d} − ${d})`,`${a} + ${b} × ${c}`,`${a} + ${b*c}`,a+b*c);
  });
  function verkort(t,n){
    const basis=t+'/'+n,uit=breuk(t,n);
    return basis===uit?basis:basis+' = '+uit;
  }
  function breuksom(op,gelijk){
    const b=rand(3,10),d=gelijk?b:b*rand(2,4),a=rand(gelijk?2:1,b-1),c=rand(1,op==='+'?d-1:a*d/b-1);
    const t=a*d/b,u=reken(t,op,c);
    return som(`${a}/${b} ${op} ${c}/${d}`,...(gelijk?[]:[`${t}/${d} ${op} ${c}/${d}`]),verkort(u,d));
  }
  for(const op of ['+','−']) les('breuken',1,`Gelijknamige breuken ${op}`,'Bereken en vereenvoudig indien mogelijk.',()=>breuksom(op,true));
  function komma(op,s){
    const a=rand(3*s,12*s-1),b=rand(1,299)*s/100;
    return som(term(a/s,op,b/s),`(${term(a,op,b)}) : ${fmt(s)}`,reken(a,op,b)/s);
  }
  les('komma',1,'Kommagetallen tot op h','Reken via honderdsten.',()=>komma(kies(['+','−']),100));
  les('vraagstukken',1,'Verhoudingen','Bereken eerst de prijs per stuk.',()=>{
    const a=rand(3,9),b=rand(10,24),c=rand(2,12);
    return [`${a} schriften kosten ${a*c} euro. Hoeveel betaal je voor ${b} schriften?`,
      `Per stuk   ${vak(`${a*c} : ${a} = ${c}`)} euro       Samen   ${vak(b+' × '+c+' = '+b*c+(b===c?'':' of '+c+' × '+b+' = '+b*c))} euro`];
  });
  function cijfer(op,v){
    let a=rand(1200,5899),b=rand(103,1199);
    const rijen=[],rechts=(n,einde=7)=>String(n).padStart(einde);
    const schat=n=>Math.round(n/100)*100;
    if(op===':'){
      b=v==='groot'?rand(11,29):rand(3,9);
      const r=v==='exact'?0:rand(1,b-1),q=rand(110,Math.floor((9999-r)/b));
      a=q*b+r;
      const s=schat(q),cijfers=String(a);
      let rest=0,gestart=false;
      rijen.push(rechts(a,5)+' | '+b);
      for(let i=0;i<cijfers.length;i++){
        const deel=rest*10+Number(cijfers[i]),digit=Math.floor(deel/b),eind=6-cijfers.length+i;
        if(gestart) rijen.push(rechts(deel,eind));
        rest=deel%b;
        if(!gestart&&!digit) continue;
        rijen.push(rechts('−'+digit*b,eind)+(gestart?'':' '.repeat(6-eind)+' | '+q));
        gestart=true;
      }
      rijen.push(rechts(r,5));
      return [`${term(a,op,b)} = ${vak(q)} rest ${vak(r)}`,`Schatting   ${vak(`${term(s*b,op,b)} = ${s}`)}`,{rijen,cijfer:op==='−'?[a,b]:null},`Controle   ${vak(`${b} × ${q} + ${r} = ${fmt(a)}`)}`];
    }
    if(op==='×'){
      b=v==='TE'?rand(12,39):rand(2,8);
      if(v==='TE') a=rand(101,Math.floor(9999/b));
      if(v==='meer') a=rand(1000,Math.floor(9999/b));
      if(v==='zonder'||v==='eens'){
        b=rand(2,4);
        const max=Math.floor(9/b);
        a=rand(1,max)*1000+rand(0,max)*100+rand(0,max-1)*10+(v==='eens'?rand(max+1,9):rand(1,max));
      }
    }
    const x=schat(a),z=op==='×'?b:schat(b),uit=reken(a,op,b);
    const controle=term(uit,({'+':'−','−':'+','×':':'})[op],b);
    rijen.push('',rechts(a),op+rechts(b,6),'-------');
    if(op==='×'&&b>=10) rijen.push(rechts(a*(b%10)),'+'+rechts(a*(b-b%10),6),'-------');
    rijen.push(rechts(uit));
    return [`${term(a,op,b)} = ${vak(uit)}`,`Schatting   ${vak(`${term(x,op,z)} = ${fmt(reken(x,op,z))}`)}`,{rijen,cijfer:op==='−'?[a,b]:null},`Controle   ${vak(`${controle} = ${fmt(a)}`)}`];
  }
  const cijferzin='Schat, cijfer en controleer met de omgekeerde bewerking.';
  for(const [op,v,naam] of [['+','','Optellen'],['−','','Aftrekken'],['×','zonder','× zonder inwisselen'],['×','eens','× één keer inwisselen'],['×','meer','× met één cijfer'],['×','TE','× met twee cijfers']])
    les('cijferen',1,'Cijferen · '+naam,cijferzin,()=>cijfer(op,v));
  for(const [v,naam] of [['exact','opgaand'],['rest','met rest'],['groot','deler boven 10']])
    les('cijferen',2,'Staartdeling · '+naam,cijferzin,()=>cijfer(':',v));
  les('cijferen',2,'Quotiënt, rest en controle','Bepaal het quotiënt en de rest. Controleer de deling.',()=>{
    const b=rand(3,25),q=rand(15,360),r=rand(0,b-1),a=b*q+r;
    return [`${term(a,':',b)} = ${vak(q)} rest ${vak(r)}`,`Controle   ${vak(b)} × ${vak(q)} + ${vak(r)} = ${fmt(a)}`];
  });
  les('breuken',2,'Een breuk van een getal','Bereken eerst één breukdeel.',()=>{
    const b=rand(3,12),a=rand(2,b-1),n=rand(4,99);
    return som(`${a}/${b} van ${n*b}`,`${n} × ${a}`,a*n);
  });
  les('breuken',2,'Breuken vereenvoudigen','Vereenvoudig tot de kleinste termen.',()=>{
    const b=rand(3,15),a=rand(1,b-1),k=rand(2,9);
    return som(`${a*k}/${b*k}`,breuk(a,b));
  });


  for(const op of ['×',':']) les('tafels',1,`Compenseren bij ${op} 5 of 50`,'Reken via 10 of 100. Compenseer daarna.',()=>handig(op,kies([5,50])));
  function handig(op,b){
    const f=b===25?4:2,a=rand(11,190)*(op===':'?b:1);
    const tussen=reken(a,op,b*f);
    return [term(a,op,b)+' = '+vak(reken(a,op,b)),
      'Eerst   '+vak(term(a,op,b*f)+' = '+fmt(tussen)),
      'Dan     '+vak(term(tussen,op===':'?'×':':',f)+' = '+fmt(reken(a,op,b)))];
  }
  for(const op of ['+','−','×',':']){
    les(['×',':'].includes(op)?'tafels':'rekenrelaties',3,`${op} met ronde getallen tot 1 miljoen`,'Reken eerst met kleinere getallen. Vul de uitkomst aan.',()=>{
      const k=kies([1000,10000]),b=rand(2,9),a=rand(10,Math.floor(1000000/k/b));
      const x=op===':'?a*b:a,y=op==='×'||op===':'?b:b*k;
      return som(term(x*k,op,y),`(${term(x,op,b)}) × ${fmt(k)}`,reken(x*k,op,y));
    });
    les('rekenrelaties',3,`Eigenschappen van ${op}`,'Herschik of verander de getallen. Behoud de waarde.',()=>{
      const a=rand(12,89),b=rand(2,24),c=rand(1,9);
      if(op==='+')return som(`${a} + ${b} + ${100-a}`,`100 + ${b}`,100+b);
      if(op==='−')return som(`${a+100} − ${100-c}`,`${a+100+c} − 100`,a+c);
      if(op==='×')return som(`25 × ${a} × 4`,`100 × ${a}`,100*a);
      return som(`${a*b*5} : ${b*5}`,`${a*b} : ${b}`,a);
    });
  }
  for(const op of ['×',':']){
    les('tafels',3,`${op} met 5, 25 of 50`,'Werk via 10 of 100 en compenseer.',()=>handig(op,kies([5,25,50])));
    les('tafels',4,`${op} met 4 of 8`,'Verdubbel of halveer in stappen.',()=>{
      const b=kies([4,8]),a=rand(11,490)*(op===':'?b:1),t=reken(a,op,2);
      return som(term(a,op,b),term(t,op,b/2),reken(a,op,b));
    });
    les('komma',4,`${op} met 10 tot 10 000`,'Bereken de uitkomst. Let op de komma.',()=>{
      const b=kies([10,100,1000,10000]),n=rand(11,9999)/1000,a=op===':'?n*b:n;
      return som(term(a,op,b),reken(a,op,b));
    });
  }
  les('rekenrelaties',3,'Deelbaarheid door 4 en 25','Gebruik de laatste twee cijfers. Bepaal de rest.',()=>{
    const a=rand(1000,99999),b=kies([4,25]);
    return [`${term(a,':',b)}      Laatste twee cijfers   ${vak(String(a).slice(-2))}      Rest   ${vak(a%b)}`];
  });
  les('rekenrelaties',4,'Kgv en ggd','Zoek het kleinste gemeenschappelijke veelvoud en de grootste gemeenschappelijke deler.',()=>{
    const k=rand(2,9),a=rand(2,8)*k,b=rand(9,15)*k,g=gcd(a,b);
    return [`${a} en ${b}       kgv   ${vak(a*b/g)}       ggd   ${vak(g)}`];
  });
  for(const op of ['+','−'])les('breuken',4,`Ongelijknamige breuken ${op}`,'Maak gelijknamig. Reken uit en vereenvoudig.',()=>breuksom(op,false));
  for(const [i,naam] of ['Getal × breuk','Breuk × getal','Breuk × breuk','Breuk : getal','Getal : stambreuk','Stambreuk : stambreuk'].entries()){
    les('breuken',4,naam,i<3?'Bereken het product en vereenvoudig als dat kan.':'Bereken het quotiënt. Vereenvoudig als dat kan en controleer.',()=>{
      const b=rand(2,10),a=rand(1,b-1),d=rand(2,10),c=rand(1,d-1),n=rand(2,12);
      const f=`${a}/${b}`,g=`${c}/${d}`;
      if(i<2)return som(i?`${f} × ${n}`:`${n} × ${f}`,verkort(a*n,b));
      if(i===2)return som(`${f} × ${g}`,verkort(a*c,b*d));
      const [x,y,t,u]=i===3?[f,n,`${a}/${b*n}`,breuk(a,b*n)]:i===4?[n,`1/${b}`,`${n} × ${b}`,n*b]:[`1/${b}`,`1/${b*n}`,`1/${b} × ${b*n}`,n];
      return [...som(term(x,':',y),...(i===3?[verkort(a,b*n)]:[t,u])),`Controle   ${vak(`${u} × ${y} = ${x}`)}`];
    });
  }
  les('vraagstukken',4,'Bruto, netto en tarra','Bereken de totale massa en trek de verpakking af.',()=>{
    const a=rand(4,20),b=rand(300,900),c=rand(10,90);
    return [`${a} potten wegen elk ${b} g, waarvan ${c} g glas. Hoeveel gram inhoud is dat samen?`,
      `Bruto   ${vak(a*b)} g      Tarra   ${vak(a*c)} g      Netto   ${vak(`${a*b} − ${a*c} = ${a*(b-c)}`)} g`];
  });
  for(const op of ['+','−']){
    les('komma',5,`${op} tot op duizendsten`,'Reken via duizendsten en noteer de uitkomst als kommagetal.',()=>komma(op,1000));
  }
  for(const op of ['×',':']){
    les('komma',5,op==='×'?'Natuurlijk getal × kommagetal':'Kommagetal : natuurlijk getal','Zet het kommagetal om in een breuk. Reken uit.',()=>{
      const s=kies([10,100,1000]),a=rand(2,9),b=rand(11,199),n=op==='×'?b:b*a;
      return som(op==='×'?term(a,op,n/s):term(n/s,op,a),op==='×'?`${a} × ${n}/${s}`:`${n}/${s} : ${a}`,`${op==='×'?a*b:b}/${s}`,op==='×'?a*b/s:b/s);
    });
    les('komma',5,op==='×'?'Keerhandeling met kommagetallen':'Verdelen in gelijke delen','Schrijf de bewerking en de uitkomst.',()=>{
      const n=rand(2,9),p=rand(11,399)/100;
      return op==='×'?[`Een lint is ${fmt(p)} m lang. Hoe lang zijn ${n} zulke linten samen?`,`${vak(term(n,op,p))} = ${vak(n*p)} m`]:
        [`Verdeel ${fmt(n*p)} l sap gelijk over ${n} kannen. Hoeveel krijgt elke kan?`,`${vak(term(n*p,op,n))} = ${vak(p)} l`];
    });
    les('komma',6,`${op} met 0,1 · 0,01 · 0,001 · 0,2 · 0,5`,'Schrijf het kommagetal als stambreuk. Reken handig.',()=>{
      const a=rand(2,799),b=kies([10,100,1000,5,2]);
      return som(term(a,op,1/b),`${a} ${op} 1/${b}`,term(a,op==='×'?':':'×',b),reken(a,op,1/b));
    });
  }
  les('rekenrelaties',5,'Gemiddelde','Tel de waarden op en deel door het aantal.',()=>{
    const a=rand(12,55),b=rand(2,11),c=rand(2,10);
    return [`${a-b}  ·  ${a+c}  ·  ${a+b}  ·  ${a-c}      Gemiddelde   ${vak(`${4*a} : 4`)} = ${vak(a)}`];
  });
  les('rekenrelaties',5,'Mediaan','Orden de getallen en bepaal de mediaan.',()=>{
    const r=Array.from({length:kies([4,5])},()=>rand(1,70)),s=[...r].sort((a,b)=>a-b);
    return [r.join('   ·   '),`In volgorde   ${vak(s.join('  ·  '))}     Mediaan   ${vak(s.length===5?s[2]:(s[1]+s[2])/2)}`];
  });
  les('rekenrelaties',5,'Afstand over nul','Bereken het temperatuurverschil.',()=>{
    const a=rand(1,19),b=rand(1,29);
    return [`Van −${a} °C tot ${b} °C       Verschil   ${vak(`${a} + ${b}`)} = ${vak(a+b)} °C`];
  });
  for(const blok of [1,6])les('schatten',blok,blok===1?'Schatten met ronde getallen':'Schatten door compenseren',blok===1?'Rond de getallen af en schat de uitkomst.':'Schat door te compenseren. Er zijn meerdere goede schattingen.',()=>{
    const op=kies(['+','−','×',':']),b=rand(2,9)*10,a=op===':'?b*rand(3,15):rand(11,35)*10;
    const k=blok===1?1:0.1,x=a+rand(1,4)*k,y=b+(op==='−'||op===':'?1:-1)*rand(1,4)*k;
    return [`${term(x,op,y)}  ≈  ${vak(term(a,op,b))} = ${vak(reken(a,op,b))}`];
  });
  les('vraagstukken',6,'Problemen in twee stappen','Schrijf twee bewerkingen en een antwoordzin.',()=>{
    const a=rand(4,12),b=rand(12,29),c=rand(9,37);
    return [`Er zijn ${a} dozen met elk ${b} krijtjes. De klas gebruikt ${c} krijtjes. Hoeveel blijven er over?`,
      `Stap 1   ${vak(a+' × '+b+' = '+a*b+(a===b?'':' of '+b+' × '+a+' = '+a*b))}     Stap 2   ${vak(a*b+' − '+c+' = '+(a*b-c)+' of '+c+' + '+(a*b-c)+' = '+a*b)}`,`Antwoord   ${vak(`Er blijven ${a*b-c} krijtjes over.`)}`];
  });
  les('percentages',6,'Breuk, kommagetal en procent','Schrijf als kommagetal en als procent.',()=>{
    const p=rand(1,99);
    return [`${breuk(p,100)} = ${vak(p/100)} = ${vak(p)} %`];
  });
  for(const soort of ['deel','geheel','percentage'])les('percentages',6,`Procenten · zoek het ${soort}`,`Bereken het ${soort} via 1 %.`,()=>{
    const p=rand(2,95),n=rand(2,36),d=p*n,g=n*100;
    if(soort==='percentage')return [`${d} van ${fmt(g)} is ${vak(p)} %`, `1 % is ${vak(`${fmt(g)} : 100 = ${n}`)}     Aantal procent   ${vak(`${d} : ${n} = ${p}`)}`];
    const geheel=soort==='geheel',a=geheel?d:g,b=geheel?p:100,c=geheel?100:p;
    return [`${p} % van ${geheel?vak(g):fmt(g)} is ${geheel?fmt(d):vak(d)}`,`1 % is ${vak(`${fmt(a)} : ${b} = ${n}`)}      ${c} % is ${vak(`${n} × ${c} = ${fmt(n*c)}`)}`];
  });


  function voegToe(blok,index=blok.oefeningen.length){
    const les=lessen[blok.config.les];
    for(let i=0;i<500;i++){
      const regels=les.maak(index,blok.config.start),vraag=regels[0].replace(/\{[^}]*\}/g,'_');
      if(!blok.oefeningen.some(o=>o.vraag===vraag)){
        blok.oefeningen.push({vraag,regels});
        return true;
      }
    }
    return false;
  }
  function maakBlok(index,aantal){
    const les=lessen[index];
    const blok={id:`blok-l5-${Date.now()}`,bewerking:'derde',niveau:les.max||'5',opdrachtzin:les.zin,config:{les:index,start:rand(0,1)},hulpmiddelen:[],oefeningen:[]};
    for(let i=0;i<aantal;i++)if(!voegToe(blok))break;
    return blok;
  }

  // Voor de bestaande keuzeknoppen van Graad 3.
  for(const max of [100000,1000000]){
    for(const soort of ['optellen','aftrekken','gemengd']){
      for(const manier of ['Ronde getallen','Splitsen','Compenseren']){
        const zin=manier==='Ronde getallen'?'Reken eerst met kleinere getallen. Vul de uitkomst aan.':
          manier==='Splitsen'?'Splits het tweede getal en reken in stappen.':'Reken via het volgende duizendtal en compenseer.';
        les('niveau',3,manier,zin,(index=0,start=0)=>{
          const op=soort==='gemengd'?((index+start)%2?'−':'+'):soort==='optellen'?'+':'−';
          const k=manier==='Ronde getallen'?kies([100,1000,max/100]):1000;
          const grens=max/k;
          const a=rand(Math.floor(grens*.36),Math.floor(grens*.69))*k,b=rand(2,Math.floor(grens*.29))*k;
          if(manier==='Ronde getallen'){
            const klein=reken(a/k,op,b/k);
            return [term(a,op,b)+' = '+vak(klein*k),
              'Eerst   '+vak(term(a/k,op,b/k)+' = '+fmt(klein)),
              'Dan     '+vak(term(klein,'×',k)+' = '+fmt(klein*k))];
          }
          const x=a+rand(1,k-1),v=rand(1,99);
          if(manier==='Compenseren')return compenseer(x,op,b,v);
          const rest=rand(1,k-1);
          const tussen=reken(x,op,b);
          return [term(x,op,b+rest)+' = '+vak(reken(x,op,b+rest)),
            'Splits   '+vak(fmt(b+rest)+' = '+term(b,'+',rest)),
            'Eerst   '+vak(term(x,op,b)+' = '+fmt(tussen)),
            'Dan     '+vak(term(tussen,op,rest)+' = '+fmt(reken(tussen,op,rest)))];
        });
        Object.assign(lessen.at(-1),{max,soort});
      }
    }
  }
  function paneel(indices){
    const box=document.getElementById('l5-model').content.firstElementChild.cloneNode(true);
    const veld=naam=>box.querySelector('[data-veld="'+naam+'"]');
    const keuze=veld('les');
    for(const i of indices){
      const l=lessen[i];
      keuze.add(new Option((l.max||l.graad===2?'':`Blok ${l.blok} · `)+l.naam,i));
    }
    const stap=document.createElement('label');
    stap.innerHTML='Op het werkblad<select data-stappen><option>Alle stappen invullen</option><option>Alleen de uitkomst</option></select>';
    keuze.closest('label').after(stap);
    const kort=()=>!stap.hidden&&stap.lastChild.selectedIndex===1;
    const zetZin=()=>veld('zin').value=kort()?'Reken uit.':lessen[keuze.value].zin;
    stap.onchange=zetZin;
    keuze.onchange=()=>{
      const l=lessen[keuze.value];
      stap.hidden=!(l.max||l.naam.startsWith('Compenseren')||l.naam.includes('met 5, 25 of 50'));zetZin();
      const oef=l.maak();
      const voorbeeld=()=>veld('voorbeeld').innerHTML=html(oef,true,{notatie:CijferNotatie.kies()});
      if(l.tab==='cijferen')box.verversVoorbeeld=voorbeeld;
      voorbeeld();
    };
    keuze.onchange();
    const vb=document.createElement('label');
    vb.innerHTML='<input type="checkbox"> Eerste oefening als voorbeeld';
    veld('toe').before(vb);
    veld('toe').onclick=()=>{
      const blok=maakBlok(Number(keuze.value),Number(veld('aantal').value));
      blok.config.notatie=CijferNotatie.kies();blok.config.cijferMin=blok.oefeningen.some(o=>o.regels.some(r=>r.cijfer));blok.config.kort=kort();blok.config.voorbeeld=vb.firstChild.checked;blok.opdrachtzin=veld('zin').value.trim()||blok.opdrachtzin;
      App.voegDerdeToe(blok);
    };
    return box;
  }
  function niveau(soort,max){
    const kaart=document.querySelector(soort==='gemengd'?'[name="gem-niveau"]':'[name="niveau"]').closest('.config-kaart');
    kaart.parentElement.querySelector('.dg-niveau')?.remove();
    if(max<100000)return;
    const box=paneel(lessen.flatMap((l,i)=>l.max===max&&l.soort===soort?[i]:[]));
    box.classList.add('dg-niveau');
    kaart.after(box);
  }
  for(const l of lessen){
    if(['tafels','rekenrelaties'].includes(l.tab)&&/^[×:]|^Compenseren bij [×:]|^Eigenschappen van [×:]/.test(l.naam))
      l.verhuis=l.naam.includes('×')?'maal':'deel';
  }
  for(const max of [1000,10000]){
    for(const soort of ['maal','deel']){
      const maal=soort==='maal',op=maal?'×':':';
      for(const type of maal?['Splitsen','Via de tafels']:['Splitsen','Via de tafels','Met rest']){
        const zin=type==='Met rest'?'Bereken het quotiënt en de rest. Controleer je deling.':type==='Splitsen'?'Splits en reken in stappen.':'Gebruik de tafels en reken uit.';
        les(soort,0,type+' tot '+fmt(max),zin,()=>{
          const b=rand(2,9),k=max/100,c=rand(2,10);
          if(type==='Via de tafels')return som(term((maal?c:c*b)*k,op,b),'('+term(maal?c:c*b,op,b)+') × '+fmt(k),maal?c*k:c*k);
          const n=rand(1,Math.floor((max/b-10)/10))*10+rand(1,9);
          if(type==='Met rest'){
            const r=rand(1,b-1),a=b*n+r;
            return [term(a,':',b)+' = '+vak(n)+' rest '+vak(r),'Controle   '+vak(term(b,'×',n)+' + '+r+' = '+fmt(a))];
          }
          const t=n-n%10;
          const x=maal?t:b*t,y=maal?n-t:b*(n-t);
          return som(term(x+y,op,b),'('+term(x,op,b)+') + ('+term(y,op,b)+')',term(maal?t*b:t,'+',maal?(n-t)*b:n-t),maal?n*b:n);
        });
        Object.assign(lessen.at(-1),{verhuis:soort,graad:2,bereik:max});
      }
    }
  }


  function init(){
    for(const tab of ['komma','rekenrelaties','cijferen','schatten','breuken','percentages','vraagstukken']){
      const parent=document.getElementById('tab-'+tab);
      const indices=lessen.flatMap((l,i)=>l.tab===tab&&!l.verhuis?[i]:[]).sort((a,b)=>lessen[a].blok-lessen[b].blok);
      const details=document.createElement('details');
      details.className='dg-meer config-kaart';
      details.innerHTML='<summary>Graad 3 · 5de leerjaar</summary>';
      details.append(paneel(indices));
      parent.prepend(details);
    }
  }

  function delen(regel){
    return regel.split(/(\{[^}]+\})/).filter(Boolean).map(s=>{
      const invul=s.startsWith('{'),tekst=invul?s.slice(1,-1):s;
      return {invul,tekst,stukken:tekst.split(/(\d+\/\d+)/).filter(Boolean)};
    });
  }
  function html(regels,sleutel=false,cfg={}){
    return regels.map(r=>{
      if(r.rijen)return `<div class="dg-raster">${r.rijen.map((s,ri)=>`<div>${[...s.padEnd(12)].map((c,j)=>{
       const v=sleutel&&r.cijfer&&CijferNotatie.rangen(...r.cijfer,cfg.notatie)[6-j];
       return '<i style="'+(ri===1&&v?.streep?'text-decoration:line-through;':'')+(ri===0&&v?.onder?'font:10px/11px Arial;':'')+'">'+(sleutel?ri===0&&v?v.boven+(v.onder?'<br>'+v.onder:''):c:'')+'</i>'
      }).join('')}</div>`).join('')}</div>`;
      return `<div class="dg-regel">${delen(r).map(({invul,stukken})=>{
        const inhoud=stukken.map(s=>s.includes('/')?`<span class="dg-breuk">${s.replace('/','<br>')}</span>`:s).join('');
        return invul?`<span class="dg-vak"><span style="visibility:${sleutel?'visible':'hidden'}">${inhoud}</span></span>`:`<span>${inhoud}</span>`;
      }).join('')}</div>`;
    }).join('');
  }
  function kolommen(blok){
    if(lessen[blok.config.les]?.tab==='vraagstukken')return 1;
    const breed=Math.max(...blok.oefeningen.flatMap(o=>o.regels.map(r=>r.rijen?96:delen(r).reduce((sum,v)=>sum+Math.max(v.invul?23:0,[...v.tekst].reduce((n,c)=>n+(c===' '?1.18:2.35),0)+(v.invul?9:0)),0))));
    return Math.max(1,Math.min(4,Math.floor(186/(breed+6))));
  }
  function werkblad(blok,sleutel){
    if(sleutel||!blok.config.kort)return blok;
    return {...blok,oefeningen:blok.oefeningen.map((o,i)=>i===0&&blok.config.voorbeeld?o:{...o,regels:o.regels.slice(0,1)})};
  }
  function render(blok,zin,sleutel){
    blok=werkblad(blok,sleutel);
    const div=document.createElement('div'),l=lessen[blok.config.les];
    div.className='preview-blok';div.dataset.id=blok.id;
    div.innerHTML=`<div class="preview-blok-header dg-kop"><span class="blok-type-badge">${l.max?'Tot '+fmt(l.max):l.graad===2?'2de graad':'5de · Blok '+l.blok}</span><span>${l.soort?l.soort+' · ':''}${l.naam}</span><div class="spacer"></div><button class="btn-blok-actie verwijder" aria-label="Verwijder blok" onclick="App.verwijderBlok('${blok.id}')">✕</button></div>
      <div class="preview-blok-body"><div class="opdrachtzin-wrapper" id="zin-wrapper-${blok.id}">${zin}</div>
      <div class="bk-grid" style="--kol:${kolommen(blok)}">${blok.oefeningen.map((o,i)=>`<div class="dg-som"><button aria-label="Verwijder oefening" onclick="App.verwijderOefening('${blok.id}',${i})">×</button>${html(o.regels,sleutel||blok.config.voorbeeld&&i===0,blok.config)}</div>`).join('')}</div></div>
      <div class="preview-blok-footer"><span>${blok.oefeningen.length} oefeningen</span><button class="btn-add-oef" onclick="App.voegOefeningToe('${blok.id}')">+ Oefening</button></div>`;
    return div;
  }
  function pdf(blok,doc,y,{ML,CW,onder,nieuw,sleutel}){
    blok=werkblad(blok,sleutel);
    const blauw=[0,102,181],zwart=[26,47,63];
    const font=(vet=false,grootte=12)=>{doc.setFont('helvetica',vet?'bold':'normal');doc.setFontSize(grootte);};
    font(true);
    const kop=doc.splitTextToSize(blok.opdrachtzin,CW);
    const verhaal=r=>lessen[blok.config.les]?.tab==='vraagstukken'&&typeof r==='string'&&!r.includes('{');
    const regels=r=>{font();return doc.splitTextToSize(r,CW-5);};
    const hoogte=r=>verhaal(r)?regels(r).length*6+5:r.rijen?r.rijen.length*7+3:r.includes('/')?17:13;
    const tekst=s=>s.replaceAll('−','-');
    function regel(r,linksCel,breedCel,los){
      if(verhaal(r)){
        doc.setTextColor(...zwart);
        for(const zin of regels(r)){y+=6;doc.text(zin,linksCel,y);}
        y+=5;return;
      }
      if(r.rijen){
        font();
        const rr=r.cijfer?CijferNotatie.rangen(...r.cijfer,blok.config.notatie):[];r.rijen.forEach((s,ri)=>{
          doc.setDrawColor(157,181,198);doc.setTextColor(...blauw);
          [...s.padEnd(12)].forEach((c,j)=>{
            const x=linksCel+7*j;
            doc.rect(x,y,7,7);
            if(los&&ri===1&&rr[6-j]?.streep)doc.line(x+1,y+1,x+6,y+6);
            if(los&&ri===0&&rr[6-j]?.boven){
              const v=rr[6-j];doc.setFontSize(v.onder?8:11);doc.text(v.boven,x+3.5,y+(v.onder?3:5),{align:'center'});
              if(v.onder)doc.text(v.onder,x+3.5,y+6,{align:'center'});font();
            }else if(los)doc.text(tekst(c),x+3.5,y+5,{align:'center'});
          });
          y+=7;
        });
        y+=3;return;
      }
      const midden=y+hoogte(r)/2;
      const velden=delen(r);
      function breedte(s){return s.includes('/')?Math.max(...s.split('/').map(t=>doc.getTextWidth(t)))+3:doc.getTextWidth(tekst(s).replace('≈','~'));}
      let x=linksCel;
      font(true);
      const totaal=velden.reduce((w,v)=>w+Math.max(v.invul?23:0,v.stukken.reduce((n,s)=>n+breedte(s),0)+(v.invul?9:0)),0);
      const schaal=Math.min(1,(breedCel-3)/totaal);
      for(const v of velden){
        font(v.invul,12*schaal);
        const lengte=v.stukken.reduce((n,s)=>n+breedte(s),0);
        const w=v.invul?Math.max(23*schaal,lengte+9*schaal):lengte;
        if(v.invul){
          doc.setDrawColor(97,136,157);doc.line(x,y+hoogte(r)-1.5,x+w,y+hoogte(r)-1.5);
        }
        if(!v.invul||los){
          let pos=x+(w-lengte)/2;
          const kleur=v.invul?blauw:zwart;
          doc.setTextColor(...kleur);doc.setDrawColor(...kleur);
          for(const s of v.stukken){
            const breed=breedte(s);
            if(s.includes('/')){
              const [a,b]=s.split('/');
              doc.text(a,pos+breed/2,midden-1,{align:'center'});
              doc.line(pos+.5,midden,pos+breed-.5,midden);
              doc.text(b,pos+breed/2,midden+4.4,{align:'center'});
            }else if(s.includes('≈')){
              const [links,rechts]=s.split('≈');
              doc.text(tekst(links),pos,midden+1.4);
              const start=pos+doc.getTextWidth(tekst(links));
              for(const dy of [-1,.4])doc.text('~',start,midden+1.4+dy);
              doc.text(rechts,start+doc.getTextWidth('~'),midden+1.4);
            }else doc.text(tekst(s),pos,midden+1.4);
            pos+=breed;
          }
        }
        x+=w;
      }
      y+=hoogte(r);
    }
    doc.setLineWidth(.25);
    const cols=kolommen(blok),breed=(CW+5)/cols-5;
    for(let i=0;i<blok.oefeningen.length;i+=cols){
      const rij=blok.oefeningen.slice(i,i+cols);
      const h=Math.max(...rij.map(o=>o.regels.reduce((n,r)=>n+hoogte(r),6)));
      const nieuwBlad=y+h+(i?0:kop.length*6+5)>onder;
      if(nieuwBlad)y=nieuw();
      if(!i||nieuwBlad){
        font(true);doc.setTextColor(...zwart);
        if(window.ZisaOpdracht){ZisaOpdracht.pdf(doc,blok.opdrachtzin,ML,y,CW,kop.length*6+2);y+=kop.length*6;}else kop.forEach(s=>{y+=6;doc.text(s,ML,y);});y+=3;
      }
      const top=y;
      rij.forEach((o,j)=>{
        y=top+1;
        const x=ML+j*(breed+5),vb=blok.config.voorbeeld&&i+j===0;
        if(vb){doc.setFillColor('#fff8df');doc.setDrawColor('#df9e32');doc.setLineWidth(.65);doc.roundedRect(x,top,breed,h-3,2,2,'FD');doc.setLineWidth(.25);}
        o.regels.forEach(r=>regel(r,x+1.5,breed-3,sleutel||vb));
      });
      y=top+h;
    }
    return y+4;
  }
  return {lessen,maakBlok,voegToe,init,niveau,render,pdf,paneel};

})();
