const Puzzels=(()=>{
  const names={cirkel:'Rekencirkel',rooster:'Rekenrooster',vierkant:'Rekenvierkant',weg:'Rekenweg',piramide:'Rekenpiramide',driehoek:'Rekendriehoek'};
  const plus={optellen:'Optellen',aftrekken:'Aftrekken',gemengd:'Plus en min'};
  const modes={
    cirkel:{som:'Optellen – zoek een term',zoekSom:'Optellen – zoek de som',maaltafel:'Maaltafel'},
    rooster:{'+':'Optellen','-':'Aftrekken',mixpm:'Optellen én aftrekken',x:'Vermenigvuldigen',mixall:'Plus, min en maal'},
    vierkant:{...plus,maal:'Vermenigvuldigen (tafels)','maal-groot':'Vermenigvuldigen grote getallen','maaldeel-gemengd':'Maal en delen gemengd'},weg:{...plus,eigen:'Zelf een pad tekenen'},piramide:{optellen:'Optellen',vermenigvuldigen:'Vermenigvuldigen'},
    driehoek:{klassiek:'Klassiek',magisch:'Magisch',mengeling:'Mengeling'}
  };
  function bridge(a,b,op='+'){
    while(a||b){
      if(op==='-'||op==='−'?a%10<b%10:a%10+b%10>=10)return true;
      a=Math.floor(a/10);b=Math.floor(b/10);
    }
    return false;
  }
  function fits(flags,mode,all=false){
    if(mode==='zonder')return !flags.includes(true);
    if(mode==='met')return all?flags.every(Boolean):flags.includes(true);
    return flags.includes(true)&&flags.includes(false);
  }
  function fillCircle(data,c){
    const sum=data.solution.center,groups=[[],[]];
    for(let n=1;n<sum;n++)groups[+bridge(n,sum-n)].push(n);
    const pool=c.brug==='beide'?groups.flat():groups[+(c.brug==='met')];
    if(pool.length<6||c.brug==='beide'&&groups.some(g=>!g.length))return null;
    data.display.pairs.forEach((pair,j)=>{
      const options=c.brug==='beide'&&j<2?groups[j]:pool;
      const given=options[Math.floor(Math.random()*options.length)];
      pool.splice(pool.indexOf(given),1);
      const inner=pair.inner==='?'?sum-given:given;
      data.solution.pairs[j]={inner,outer:sum-inner};
      if(pair.inner!=='?')pair.inner=inner;
      if(pair.outer!=='?')pair.outer=sum-inner;
    });
    return data;
  }
  const alleTafels=Array.from({length:10},(_,i)=>i+1);
  const kies=arr=>arr[Math.floor(Math.random()*arr.length)];
  function grid(c){
    const decimalen=c.decimalen||0,n=c.size-1,tafels=c.tafels||alleTafels;
    const cfg={op:c.mode,grid:c.size,bereik:c.max,soort:decimalen?'komma':'natuurlijk',decimalen,tafels,type:c.variant,brug:c.brug};
    if(c.mode==='x'){
      if(tafels.length<n)throw Error('Kies minstens '+n+' tafels voor dit rooster.');
      return PuzzelBron.rooster.maakPuzzel(cfg);
    }
    const sub=c.mode==='-',met=c.brug==='met';
    // Gebruik de oorspronkelijke roosterindeling, ook bij ontbrekende startgetallen.
    if(c.brug==='beide'){
      const data=PuzzelBron.rooster.maakPuzzel(cfg);
      if(data)return data;
    }
    const factor=10**decimalen;
    const scale=decimalen?1:10**Math.floor(Math.random()*(1+Math.floor(Math.log10(c.max/(met?20:10)))));
    const pick=(low,high)=>{
      const values=Array.from({length:high-low+1},(_,i)=>i+low);
      return Array.from({length:n},()=>values.splice(Math.floor(Math.random()*values.length),1)[0]);
    };
    let cols=met?pick(5,9):pick(1,5);
    let rows=met?(sub?pick(10,14):pick(5,9)):(sub?pick(5,9):pick(1,5));
    if(c.brug==='beide'){cols=pick(1,5);rows=sub?pick(8,12):pick(4,8)}
    if(!met&&c.brug!=='beide'&&!sub&&Math.max(...cols)+Math.max(...rows)>=10){
      if(n===5){cols=pick(0,4);rows=pick(1,5)}
      else cols=pick(1,4);
    }
    if(decimalen){
      const eenheid=10**decimalen;
      // Vul hogere posities apart zodat de gekozen brug ook bij honderdsten klopt.
      const hoog=10**Math.floor(Math.log10(c.max)-1)*eenheid;
      const prefix=(start)=>hoog*(start+Math.floor(Math.random()*2));
      if(n===5&&!met&&c.brug==='zonder'&&!sub)cols=[1,2,3,4,11];
      const boven=prefix(1),links=prefix(sub?6:3);
      cols=cols.map(x=>boven+x);
      rows=rows.map(x=>links+x);
    }
    const val=x=>x*scale/factor;
    const data=PuzzelBron.rooster.maakPuzzel({...cfg,op:'x',tafels:alleTafels});
    const full=[[c.mode,...cols.map(val)],...rows.map(a=>[val(a),...cols.map(b=>val(sub?a-b:a+b))])];
    data.solution=full;data.op=c.mode;
    data.display=data.display.map((row,r)=>row.map((v,j)=>v===''?'':full[r][j]));
    return data;
  }
  // Elke rij én kolom moet kloppen. Een omgekeerde som geeft een aftrekking
  // (of een deling) zonder de kruisingen van het vierkant te verbreken.
  function vierkant(c){
    const n=c.size===7?3:2,z=2*n+1,bron=PuzzelBron.vierkant;
    const maal=c.mode.startsWith('maal');
    let full;
    if(maal){
      const tafels=c.tafels||alleTafels;
      if(tafels.length<2)throw Error('Kies minstens twee tafels voor het rekenvierkant.');
      const mix=c.mode==='maaldeel-gemengd',groot=c.mode==='maal-groot';
      if(mix){
        const gemengd=bron.genereerMaalDeelGrid(z,z,'gemengd','tafels',tafels);
        if(gemengd&&gemengd.flat().includes('x')&&gemengd.flat().includes(':')){
          return {full:gemengd,display:bron.maakDisplayGrid(gemengd,z,z)};
        }
      }
      const opties=[];
      for(const a of tafels)for(const d of tafels)for(let b=1;b<=(groot?50:10);b++){
        if(a*d*b>(groot?500:100)||b*a>(groot?50:10)||b*d>(groot?50:10))break;
        opties.push([a,b,d]);
      }
      const passend=opties.filter(([a,b,d])=>a!==d&&(!groot||a*d*b>100));
      const [a,b,d]=kies(passend.length?passend:opties);
      let matrix=[[a,b,a*b],[1,d,d],[a,b*d,a*b*d]];
      if(c.positie==='rechts')matrix=[[d,1,d],[b,a,a*b],[b*d,a,a*b*d]];
      if(mix)matrix=[[a*d,d,a],[d,d,1],[a,1,a]];
      full=Array.from({length:5},(_,r)=>Array.from({length:5},(_,j)=>
        r%2?(j%2?'':r===3?'=':mix&&j<4?':':'x'):j%2?(j===3?'=':mix&&r<4?':':'x'):matrix[r/2][j/2]));
    }else{
      const gemengd=c.mode==='gemengd';
      const sub=c.mode==='aftrekken';
      const origineel=bron.genereerPlusMinGrid(z,z,c.max,c.mode,c.brug==='beide'?'gemengd':c.brug);
      if(origineel&&valid(c,{full:origineel})&&origineel.flat().every(v=>typeof v!=='number'||v<=c.max))full=origineel;
      for(let poging=0;poging<160&&!full;poging++){
        const grens=c.brug==='zonder'?9:c.max;
        const schaal=c.brug==='zonder'?10**Math.floor(Math.random()*(1+Math.floor(Math.log10(c.max/9)))):1;
        const getallen=Array.from({length:n},()=>Array.from({length:n},()=>schaal));
        const extra=Math.floor(Math.random()*(grens-n*n+1));
        for(let i=0;i<extra;i++)kies(getallen)[Math.floor(Math.random()*n)]+=schaal;
        const som=rij=>rij.reduce((a,b)=>a+b,0);
        getallen.forEach(rij=>rij.push(som(rij)));
        getallen.push(getallen[0].map((_,j)=>som(getallen.map(rij=>rij[j]))));
        const minRij=sub||gemengd&&Math.random()<.5,minKol=sub||gemengd&&!minRij;
        if(minRij)for(const rij of getallen)[rij[0],rij[n]]=[rij[n],rij[0]];
        if(minKol)[getallen[0],getallen[n]]=[getallen[n],getallen[0]];
        const g=Array.from({length:z},(_,r)=>Array.from({length:z},(_,j)=>
          r%2?(j%2?'':r===z-2?'=':minKol?'-':'+'):j%2?(j===z-2?'=':minRij?'-':'+'):getallen[r/2][j/2]));
        if(valid(c,{full:g}))full=g;
      }
    }
    if(!full)throw Error('Kies een ander bereik of een andere brug voor het vierkant.');
    return {full,display:bron.maakDisplayGrid(full,z,z)};
  }
  function valid(c,a){
    if(!c.brug)return true;
    const flags=[];
    if(c.kind==='weg'){
      for(let j=0;j<16;j+=4)flags.push(bridge(a[j],a[j+2],a[j+1]));
    }else if(c.kind==='vierkant'){
      const g=a.full;
      for(let j=0;j<g.length;j+=2){
        for(const rij of [g[j],g.map(r=>r[j])]){
          let v=rij[0];
          for(let k=1;k<g.length-2;k+=2){
            flags.push(bridge(v,rij[k+1],rij[k]));
            v+=rij[k]==='+'?rij[k+1]:-rij[k+1];
          }
        }
      }
    }else if(c.kind==='piramide'){
      for(const row of a.rijen)for(let j=1;j<row.length;j++)flags.push(bridge(row[j-1],row[j]));
    }else if(c.kind==='driehoek'){
      if(a.type==='magisch')return true;
      const {a:x,b:y,c:z}=a.waarden;
      return fits([bridge(x,y),bridge(x,z),bridge(y,z)],c.brug,true);
    }else return true;
    return fits(flags,c.brug);
  }
  function path(c){
    if(c.brug==='zonder'){
      const scale=10**Math.floor(Math.random()*(1+Math.floor(Math.log10(c.max/9))));
      return path({...c,max:9,brug:null}).map(v=>typeof v==='number'?v*scale:v);
    }
    const random=(a,b)=>a+Math.floor(Math.random()*(b-a+1));
    let n=c.mode==='aftrekken'?random(5,c.max):random(1,c.max-4);
    const cells=[n];
    for(let i=0;i<4;i++){
      const add=c.mode==='optellen'||(c.mode==='gemengd'&&(n<=1||n<c.max&&Math.random()<.5));
      const reserve=c.mode==='gemengd'?0:3-i;
      const k=random(1,(add?c.max-n:n)-reserve);
      n+=add?k:-k;
      cells.push(add?'+':'−',k,'=',n);
    }
    return cells;
  }
  function generate(c){
    if(c.mode==='eigen')return {cfg:c,data:c.pad};
    let data;
    const {cirkel,piramide}=PuzzelBron;
    for(let attempt=0;attempt<80&&!data;attempt++){
      switch(c.kind){
        case 'cirkel':{
          data=cirkel.generateCircle({type:c.mode,niveau:c.max,tafel:c.table,brug:'beide'});
          if(data&&c.mode!=='maaltafel')data=fillCircle(data,c);
          if(c.mode==='maaltafel'&&c.table===0)data.display.pairs=data.solution.pairs.map(p=>({inner:p.inner,outer:'?'}));
          break;
        }
        case 'rooster':
          data=grid(c);break;
        case 'vierkant':data=vierkant(c);break;
        case 'weg':data=rekenpad(c);break;
        case 'piramide':
          data=piramide.genereerSet({aantal:1,hoogte:c.size,maxTop:c.max,brug:c.brug,type:c.variant,bewerking:c.mode,tafels:c.tafels||alleTafels})[0];
          if(c.mode==='vermenigvuldigen'){
            const basis=data.rijen[0];
            if(basis.slice(1).some((v,j)=>!c.tafels.includes(v)&&!c.tafels.includes(basis[j]))){data=null;break}
            if(!data.leeg.flat().some(Boolean))data.leeg.at(-1)[0]=true;
          }
          if(c.mode==='optellen'&&c.brug==='zonder'&&c.size>=4&&c.max>=100){
            // Verdeel eenheden en tientallen over de basis, zonder overdracht.
            const base=c.size===5?[1,10,1,10,1]:[1,10,10,1];
            const gewichten=c.size===5?[1,4,6,4,1]:[1,3,3,1];
            for(const plek of [1,10,100]){
              const som=()=>base.reduce((t,v,i)=>t+v*gewichten[i],0);
              for(let j=0;j<6;j++){
                const k=Math.floor(Math.random()*base.length),delta=gewichten[k]*plek;
                if(som()+delta<=c.max&&Math.floor(som()/plek)%10+gewichten[k]<10)base[k]+=plek;
              }
            }
            if(Math.random()<.5)base.reverse();
            data.rijen=[base];
            while(data.rijen.at(-1).length>1){
              const prev=data.rijen.at(-1);
              data.rijen.push(prev.slice(1).map((v,j)=>prev[j]+v));
            }
          }
          if(c.mode==='optellen'&&data.rijen.at(-1)[0]>c.max)data=null;
          break;
        case 'driehoek':data=RekendriehoekGenerator.genereerDriehoek({type:c.mode,niveau:c.max,magischMax:c.magischMax||c.max,brug:c.brug});break;
      }
      if(data&&!valid(c,data))data=null;
    }
    if(!data)throw Error('Kies voor de puzzel '+names[c.kind].toLowerCase()+' een ander bereik of formaat.');
    return {cfg:c,data};
  }
  function title(c){
    const hint={
      cirkel:c.mode==='maaltafel'?'Vermenigvuldig van binnen naar buiten.':'Samen vormen de twee getallen de som in het midden.',
      rooster:c.variant==='omgekeerd'?'Zoek de startgetallen en vul aan.':({'+':'Tel het getal links en het getal bovenaan op.','-':'Trek het bovenste getal af van het getal links.',x:'Vermenigvuldig het getal links met het getal bovenaan.'})[c.mode],
      vierkant:c.kader?'Gebruik de getallen boven het rooster.':'Reken van links naar rechts en van boven naar beneden.',
      weg:c.mode==='eigen'?'Vul de lege vakjes in.':'Volg de weg en vul de uitkomsten in.',
      piramide:c.mode==='optellen'?'Tel twee buren op. Schrijf de som erboven.':'Vermenigvuldig twee buren. Schrijf het product erboven.',
      driehoek:c.mode==='magisch'?'Maak op elke zijde dezelfde som.':'Tel de twee getallen langs elke zijde op.'
    };
    return hint[c.kind];
  }
  function padCanvas(c,a){
    const grid=Array.from({length:15},()=>Array(20).fill(null));
    const pad=c.mode==='eigen'?a:[0,1,2,3,4,9,14,13,12,11,10,15,20,21,22,23,24].map((p,i)=>({
      row:Math.floor(p/5),col:p%5,waarde:String(a[i]),leeg:i>0&&i%4===0
    }));
    const x=Math.min(...pad.map(v=>v.col)),y=Math.min(...pad.map(v=>v.row));
    for(const v of pad)grid[v.row][v.col]={...v,value:v.leeg&&!answers?'':v.waarde};
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    const w=1+Math.max(...pad.map(v=>v.col))-x,h=1+Math.max(...pad.map(v=>v.row))-y;
    canvas.width=w*80+4;canvas.height=h*80+4;
    ctx.scale(2,2);ctx.translate(1-40*x,1-40*y);
    MixTekst.teken(ctx,()=>PuzzelBron.tekenPad(ctx,grid));
    canvas.style.maxWidth=Math.min(100,100*w/h)+'%';
    return canvas;
  }
  function draw({cfg:c,data:a}){
    if(c.kind==='piramide')return PuzzelBron.preview.renderPiramide(a,1,answers);
    if(c.kind==='driehoek')return RekendriehoekPreview.renderDriehoek(a,1,answers);
    if(c.kind==='weg')return padCanvas(c,a);
    const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');
    const kader=c.kader&&!answers?a.full.flatMap((rij,i)=>rij.filter((_,j)=>a.display[i][j]==='___')):[];
    canvas.width=1008;canvas.height=1008+(kader.length?212:0);ctx.scale(2,2);
    MixTekst.teken(ctx,()=>{
    if(c.kind==='cirkel')PuzzelBron.cirkel.drawSingleCircle(ctx,answers?a.solution:a.display,252,252,250);
    if(c.kind==='rooster')PuzzelBron.rooster.draw(ctx,a,{grid:c.size,soort:c.decimalen?'komma':'natuurlijk',decimalen:c.decimalen},answers);
    if(c.kind==='vierkant'){
      const y=kader.length?PuzzelBron.vierkant.tekenAntwoordKader(ctx,kader,2,2,500):0;
      const n=a.full.length;
      PuzzelBron.vierkant.tekenGrid(ctx,a.full,a.display,2,2+y,500/n,500/n,n,n,answers);
      canvas.dataset.kader=y;
    }
    });
    return canvas;
  }
  function tekenEigenPad(pad,klaar){
    const dlg=document.createElement('dialog');dlg.className='padEditor';
    dlg.innerHTML='<iframe title="Rekenweg tekenen"></iframe><div><button type="button">Annuleren</button><span role="alert"></span><button type="button" class="primary">Gebruik dit pad</button></div>';
    const frame=dlg.querySelector('iframe');
    dlg.querySelector('button').onclick=()=>dlg.close();
    dlg.querySelector('.primary').onclick=()=>{
      try{klaar(structuredClone(frame.contentWindow.rekenmixPad.lees()));dlg.close()}
      catch(e){dlg.querySelector('span').textContent=e.message}
    };
    dlg.onclose=()=>dlg.remove();
    frame.onload=()=>{if(pad)frame.contentWindow.rekenmixPad.herstel(structuredClone(pad))};
    frame.srcdoc=PuzzelBron.wegHtml;
    document.body.append(dlg);dlg.showModal();
  }
  function button(label,html,fn){
    const btn=document.createElement('button');btn.type='button';btn.title=label;btn.setAttribute('aria-label',label);
    btn.innerHTML=html;btn.onclick=e=>{e.stopPropagation();fn()};return btn;
  }
  function item(b,items){
    return {...b,count:items.length,source:{items}};
  }
  function update(b,i){change(()=>state.blocks[i]=b,i)}
  function refresh(b,i,side){
    try{update(item(b,b.source.items.map((p,j)=>side==null||side===j?generate(p.cfg):p)),i)}
    catch(e){Bundel.notice(e.message)}
  }
  function place(b,i,page){
    const row=makeBlock(b,i),host=row.querySelector('.native'),items=b.source.items;
    host.classList.add('puzzelRij');
    items.forEach((p,j)=>{
      const card=document.createElement('div');card.className='puzzelKaart';
      const line=document.createElement('div');line.className='puzzelNaam';
      line.textContent=names[p.cfg.kind];
      if(p.cfg.mode==='eigen'){
        line.append(button('Pas je rekenweg aan','✎',()=>tekenEigenPad(p.data,pad=>{
          const next=items.slice();next[j]=generate({...p.cfg,pad});update(item(b,next),i);
        })));
        if(items.length===1)card.classList.add('breedPad');
      }else line.append(button('Vernieuw '+names[p.cfg.kind],icon('refresh'),()=>refresh(b,i,j)));
      if(items.length>1)line.append(button('Verwijder '+names[p.cfg.kind],'×',()=>update(item(b,[items[1-j]]),i)));
      const hint=document.createElement('div');hint.className='puzzelHint';hint.textContent=title(p.cfg);
      const body=document.createElement('div');body.className='puzzelTekening';body.append(draw(p));
      if(body.firstChild.tagName==='CANVAS'){
        const download=button('Bewaar '+names[p.cfg.kind]+' als PNG','↓',()=>{
          const link=document.createElement('a');
          link.download=names[p.cfg.kind]+(answers?' - oplossing':'')+'.png';
          link.href=body.firstChild.toDataURL('image/png');link.click();
        });
        line.append(download);
      }
      if(p.cfg.kind==='vierkant'&&!answers){
        const canvas=body.firstChild;
        const pen=button('Vakjes leegmaken of herstellen','✎',()=>{
          const aan=canvas.classList.toggle('vakjesBewerken');
          pen.setAttribute('aria-pressed',String(aan));pen.textContent=aan?'✓':'✎';
          hint.textContent=aan?'Klik op een getal om het te verbergen of terug te zetten.':title(p.cfg);
        });
        line.append(pen);
        canvas.onclick=e=>{
          if(!canvas.classList.contains('vakjesBewerken'))return;
          e.stopPropagation();
          const rect=canvas.getBoundingClientRect(),n=p.data.full.length;
          const x=(e.clientX-rect.left)*504/rect.width-2,y=(e.clientY-rect.top)*canvas.height/2/rect.height-Number(canvas.dataset.kader)-2;
          const r=Math.floor(y*n/500),col=Math.floor(x*n/500);
          if(r<0||r>=n||col<0||col>=n||r%2||col%2)return;
          const next=structuredClone(items),a=next[j].data;
          a.display[r][col]=a.display[r][col]==='___'?a.full[r][col]:'___';
          update(item(b,next),i);
          document.querySelector('[data-block="'+i+'"]').querySelectorAll('.puzzelKaart')[j].querySelector('[title="Vakjes leegmaken of herstellen"]').click();
        };
      }
      card.append(line,hint,body);host.append(card);
    });
    const plus=button(items.length===1?'Puzzel ernaast':'Extra rij met dezelfde keuzes',items.length===1?'+ Puzzel ernaast':'+ Rij',()=>{
      if(items.length===1){configure(b,i);$('puzzelRechts').value=items[0].cfg.kind==='rooster'?'cirkel':'rooster';$('puzzelRechts').onchange();$('puzzelRechts').focus();return}
      try{
        const next=item({...b,newPage:false},items.map(p=>generate(p.cfg)));
        change(()=>state.blocks.splice(i+1,0,next),i+1);
      }catch(err){Bundel.notice(err.message)}
    });
    plus.className='extraOef';row.querySelector('h3').append(plus);
    page.append(row);
      MixTekst.pasAan(row);
    if(volgensBlad(page.querySelector('.block')!==row&&(b.newPage||row.offsetTop+row.offsetHeight>1058))){
      page=makePage();page.append(row);
    }
    return page;
  }


  function open(b,i,renew){
    if(renew&&b.source)return refresh(b,i);
    document.body.classList.add('editing');fit();
    const form=$('settings'),old=b.source?.items||[];
    $('library').hidden=true;document.querySelector('.intro').hidden=true;form.hidden=false;
    form.innerHTML=`<button type="button" id="back">${icon('back')} Alle onderdelen</button>
      <h2>Rekenpuzzels</h2><small>Kies per kant een puzzel en het aantal. Klik op een rij in de preview om die apart aan te passen.</small>
      <div id="puzzelKeuzes"></div>
      <label>Opdrachtzin<input id="task" maxlength="90" required></label>
      <label><input id="break" type="checkbox" style="display:inline;width:auto"> Begin op een nieuwe pagina</label>
      <div class="apply"><small id="error" role="alert"></small><button class="primary">${icon(i<0?'plus':'check')}${i<0?'Voeg toe aan werkblad':'Wijzigingen toepassen'}</button></div>`;
    $('back').onclick=library;
    $('task').value=b.source?b.task:'Vul de ontbrekende getallen in.';
    $('break').checked=!!b.newPage;
    const readers=['Links','Rechts'].map((side,j)=>{
      const box=document.createElement('fieldset'),legend=document.createElement('legend');
      legend.textContent=side;box.append(legend);$('puzzelKeuzes').append(box);
      function choice(parent,label,options,value){
        const wrap=document.createElement('label'),select=document.createElement('select');
        wrap.textContent=label;wrap.append(select);parent.append(wrap);
        select.setAttribute('aria-label',label+' '+side.toLowerCase());
        if(['Opdracht','Getallen','Weergave'].includes(label))wrap.style.gridColumn='1/-1';
        for(const [k,v] of Object.entries(options))select.add(new Option(v,k));
        if(Object.hasOwn(options,value))select.value=value;
        return select;
      }
      const initial=old[j]?.cfg;
      const kind=choice(box,'Puzzel',j?{'':'Geen tweede puzzel',zelfde:'Dezelfde keuzes als links',...names}:names,initial?.kind??(j?(old.length?'':'rooster'):'cirkel'));
      kind.id='puzzel'+side;
      const preview=document.createElement('img');
      preview.alt='';preview.className='puzzelPrent';
      kind.parentElement.className='puzzelKop';
      kind.parentElement.append(preview);
      const details=document.createElement('div');box.append(details);
      let read;
      kind.onchange=()=>{
        details.replaceChildren();
        const k=kind.value;
        preview.hidden=!k||k==='zelfde';
        if(k==='zelfde'){
          const uitleg=document.createElement('small');uitleg.textContent='Voor elke puzzel links maak je rechts een nieuwe met dezelfde instellingen.';
          details.append(uitleg);read=()=>readers[0]();return;
        }
        if(!k){read=()=>null;return}
        const key={cirkel:'12-Rekencirkel',rooster:'13-Rekenrooster',driehoek:'11-Rekendriehoek',piramide:'10-Rekenpiramide',vierkant:'09-Rekenvierkant',weg:'08-Rekenweg'}[k];
        preview.onerror=()=>{preview.onerror=null;preview.src='../drukknop_afbeeldingen_v3/reken'+k+'.png'};
        preview.src='https://zisa-startprenten.pages.dev/tools/1-Rekenoefeningen/'+key+'.webp';
        const cfg=initial?.kind===k?initial:{};
        const mode=choice(details,'Oefenvorm',modes[k],cfg.mode);
        const extra=document.createElement('div');box.dataset.kies=k;details.append(extra);
        const aantal=choice(details,'Aantal',Object.fromEntries(Array.from({length:15},(_,j)=>[j+1,j+1])),1);
        aantal.id='aantal'+side;
        mode.onchange=()=>{
          extra.replaceChildren();
          const m=mode.value;
          const nums=list=>Object.fromEntries(list.map(n=>[n,'Tot '+n.toLocaleString('nl-BE')]));
          const kiesVeld=(label,opts,v)=>choice(extra,label,opts,v);
          const reeks=['mengeling','mixpm','mixall'].includes(m);
          aantal.value=m==='mixall'?3:reeks?2:1;
          aantal.parentElement.hidden=m==='eigen';
          const maal=m.startsWith('maal')||m==='vermenigvuldigen'||m==='x';
          let max,size,variant,table,brug,decimalen,kader,positie,magischMax,tafels,pad=cfg.pad;
          if(m==='eigen'){
            const btn=button('Teken je eigen rekenweg',pad?'Pad aanpassen':'Teken je pad',()=>tekenEigenPad(pad,v=>{
              pad=v;btn.textContent='Pad aanpassen';info.textContent=v.length+' vakjes, waarvan '+v.filter(x=>x.leeg).length+' leeg.';
            }));
            btn.className='padKnop';
            const info=document.createElement('small');info.textContent='Teken een pad, vul het in en maak antwoordvakjes leeg.';
            extra.append(btn,info);
          }else if(m==='maaltafel'){
            table=kiesVeld('Tafel',Object.fromEntries([0,...alleTafels].map(n=>[n,'Tafel van '+n])),cfg.table??2);
          }else if(!maal){
            const levels=m==='magisch'?[20,100,1000]:k==='driehoek'?[10,20,100,1000]:k==='piramide'?[10,20,50,100,200,500,1000]:k==='rooster'?[10,20,100,1000,10000]:[10,20,100,1000];
            max=kiesVeld(m==='mengeling'?'Klassiek':k==='piramide'?'Maximale top':'Getalbereik',nums(levels),cfg.max||20);
          }
          if(m==='mengeling')magischMax=kiesVeld('Magisch',nums([20,100,1000]),cfg.magischMax||20);
          if(k==='rooster'){
            size=kiesVeld('Formaat',{3:'3 × 3',4:'4 × 4',5:'5 × 5',6:'6 × 6'},cfg.size||4);
            variant=kiesVeld('Opdracht',{klassiek:'Vul uitkomsten in',omgekeerd:'Zoek startgetallen'},cfg.variant);
            if(!maal&&m!=='mixall'){
              decimalen=kiesVeld('Getallen',{0:'Hele getallen',1:'1 cijfer na de komma',2:'2 cijfers na de komma'},cfg.decimalen||0);
            }
          }
          if(k==='vierkant'){
            size=kiesVeld('Formaat',maal?{5:'5 × 5'}:{5:'5 × 5',7:'7 × 7'},cfg.size||5);
            if(!maal)kader=kiesVeld('Weergave',{nee:'Klassiek',ja:'Antwoordkader'},cfg.kader?'ja':'nee');
            if(m==='maal'||m==='maal-groot')positie=kiesVeld('Tafelgetal',{links:'Links (5 × 3)',rechts:'Rechts (3 × 5)'},cfg.positie);
          }
          if(k==='piramide'){
            size=kiesVeld('Hoogte',maal?{2:'2 rijen',3:'3 rijen'}:{3:'3 rijen',4:'4 rijen',5:'5 rijen'},cfg.size||3);
            variant=kiesVeld('Moeilijkheid',{makkelijk:'Makkelijk',gemengd:maal?'Gemengd':'Middelmatig',moeilijk:'Moeilijk'},cfg.variant);
          }
          if(max&&m!=='magisch'){
            brug=kiesVeld('Brug',{beide:'Gemengd',zonder:'Zonder brug',met:'Met brug'},cfg.brug);
            brug.id='brug'+side;
            const note=document.createElement('small');extra.append(note);
            let preferred=brug.value;
            function sync(){
              const dec=Number(decimalen?.value||0);
              if(decimalen){
                for(const opt of max.options)opt.disabled=!!dec&&[20,10000].includes(+opt.value);
                if(max.selectedOptions[0]?.disabled)max.value='10';
              }
              if(kader)kader.parentElement.hidden=size.value!=='7';
              const small=max.value==='10'&&!dec;
              const high=k==='piramide'&&size.value==='5'&&+max.value<100;
              if(high&&small)max.value='20';
              for(const opt of brug.options)opt.disabled=+max.value===10&&!dec?opt.value!=='zonder':high&&opt.value==='zonder';
              brug.value=+max.value===10&&!dec?'zonder':high&&preferred==='zonder'?'beide':preferred;
              note.textContent=high?'Voor vijf rijen zonder brug kies je minstens 100.':small?'Tot 10 oefen je zonder brug.':
                brug.value==='met'&&['vierkant','weg','piramide'].includes(k)?'Minstens één bewerking in de puzzel heeft een brug.':'';
              note.hidden=!note.textContent;
            }
            brug.onchange=()=>{preferred=brug.value;sync()};
            max.onchange=sync;if(size)size.onchange=sync;if(decimalen)decimalen.onchange=sync;sync();
          }
          if((k==='piramide'&&maal)||(k==='rooster'&&['x','mixall'].includes(m))||(k==='vierkant'&&maal)){
            const group=document.createElement('div');group.className='puzzelTafels';
            const tekst=document.createElement('strong');tekst.textContent='Tafels';
            const set=aan=>group.querySelectorAll('input').forEach(inp=>inp.checked=aan);
            group.append(tekst,button('Alle tafels','Alles',()=>set(true)),button('Geen tafels','Geen',()=>set(false)));
            const gekozen=cfg.tafels||(k==='piramide'?[2,3,4,5]:k==='vierkant'?[2,5]:alleTafels.slice(1));
            const chips=document.createElement('div');
            for(const n of alleTafels){
              const label=document.createElement('label'),inp=document.createElement('input');
              inp.type='checkbox';inp.value=n;inp.checked=gekozen.includes(n);
              label.append(inp,String(n));chips.append(label);
            }
            group.append(chips);extra.append(group);
            tafels=()=>[...group.querySelectorAll('input:checked')].map(e=>Number(e.value));
          }
          read=()=>{
            if(m==='eigen'&&!pad)throw Error('Teken eerst je rekenweg.');
            if(tafels&&!tafels().length)throw Error('Kies minstens één tafel.');
            const n=+aantal.value;
            const reeks={mengeling:['klassiek','magisch'],mixpm:['+','-'],mixall:['+','-','x']}[m];
            if(reeks&&n<reeks.length)throw Error('Kies minstens '+reeks.length+' puzzels voor deze mengeling.');
            return Array.from({length:n},(_,nr)=>{
              const mode=reeks?reeks[nr%reeks.length]:m;
              const c={kind:k,mode,max:Number(max?.value||0),size:Number(size?.value||0),variant:variant?.value,table:Number(table?.value||0),brug:brug?.value};
              if(mode==='magisch'){c.max=Number(magischMax?.value||max.value);c.brug=undefined}
              if(mode==='x'){c.max=0;c.brug=undefined}
              if(decimalen&&+decimalen.value)c.decimalen=+decimalen.value;
              if(kader&&c.size===7)c.kader=kader.value==='ja';
              if(positie)c.positie=positie.value;
              if(tafels&&(!reeks||mode==='x'))c.tafels=tafels();
              if(mode==='eigen')c.pad=pad;
              return c;
            });
          };
        };
        mode.onchange();
      };
      kind.onchange();return ()=>read();
    });
    form.onsubmit=e=>{
      e.preventDefault();
      try{
        const [links,rechts]=readers.map(fn=>fn());
        const rijen=[];
        for(let nr=0;nr<Math.max(links.length,rechts?.length||0);nr++){
          const items=[links[nr],rechts?.[nr]].flatMap((cfg,j)=>{
            if(!cfg)return [];
            return [i>=0&&nr===0&&JSON.stringify(cfg)===JSON.stringify(old[j]?.cfg)?old[j]:generate(cfg)];
          });
          rijen.push(item({...b,task:$('task').value.trim()||'Vul aan.',newPage:nr===0&&$('break').checked},items));
        }
        const idx=i<0?state.blocks.length:i;
        change(()=>state.blocks.splice(idx,i<0?0:1,...rijen),idx,true);
        i=-1;$('break').checked=false;$('error').textContent='';
        form.querySelector('.primary').innerHTML=icon('plus')+'Voeg toe aan werkblad';
      }catch(err){$('error').textContent=err.message}
    };
    form.parentElement.scrollTop=0;
  }
  function example(){
    return item({...block(10),task:'Vul de ontbrekende getallen in.'},[
      generate({kind:'cirkel',mode:'som',max:20,size:0,table:0,brug:'beide'}),
      generate({kind:'rooster',mode:'+',max:20,size:4,variant:'klassiek',table:0,brug:'beide'})
    ]);
  }
  function rekenpad(c){
    for(let i=0;i<100;i++){
      const values=path(c);
      if(valid(c,values))return values;
    }
    throw Error('Kies een ander bereik voor het rekenpad.');
  }
  return {open,place,example,path:rekenpad};
})();
