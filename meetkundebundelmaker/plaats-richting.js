/* Original PNG artwork, deterministic exercises and shared print/preview markup. */
(() => {
  const asset = new URL('ruimte/robot-en-voorwerpen.png', document.currentScript.src).href;
  // Original PNG verified byte-for-byte on the free static Cloudflare Pages host.
  const extraAsset = 'https://meetkunde.pages.dev/ruimte-extra/ontdekrobot.png';
  const types = {
    spaceBoard: ['Tekenen vanuit een kijkplaats', 'Kijk vanuit de robot naast het rooster. Teken in de juiste vakken.'],
    spaceOpposite: ['Kijken vanaf de andere kant', 'De robot staat aan de andere kant. Teken de tekens zodat hij dezelfde opstelling voor zich ziet.'],
    spaceBirds: ['Welke kant kijkt de vogel?', 'Omkring vogels die naar links kijken blauw en vogels die naar rechts kijken rood.'],
    spaceWalls: ['Een weg langs hindernissen', 'Teken een weg van de robot naar de schatkist. Ga van vak naar vak en steek geen muur over.'],
    spacePlace: ['Waar ligt de bal?', 'Kijk vanuit de robot. Omkring het juiste antwoord.'],
    spaceDraw: ['Teken op de juiste plaats', 'Kijk vanuit de robot en teken de gevraagde tekens.'],
    spaceObjects: ['Plaats op het blad benoemen', 'Waar ligt de bal ten opzichte van de rugzak? Schrijf het juiste woord.'],
    spaceRoute: ['Een route tekenen', 'Teken een weg van de robot naar de rugzak. Ga langs de stip. Loop horizontaal of verticaal van vak naar vak.'],
    spaceTurn: ['De robot draait', 'De robot draait een kwartslag naar rechts (met de klok mee). Verplaats de stippen mee: ze blijven op dezelfde plaats ten opzichte van de robot.']
  };
  const directions = [[0,-1],[1,0],[0,1],[-1,0],[-1,-1],[1,-1],[-1,1],[1,1]];
  const relativeCell = (facing,rel) => {let [x,y]=directions[rel];for(let i=0;i<facing;i++)[x,y]=[-y,x];return cell(x,y);};
  // For an object seen by an outside observer, "voor" is on the near side.
  // Left/right follow the observer; depth is the reverse of robot movement.
  const observerCell = (facing,rel) => {let [x,y]=directions[rel];y=-y;for(let i=0;i<facing;i++)[x,y]=[-y,x];return cell(x,y);};
  const relative = ['voor','rechts van','achter','links van','schuin links voor','schuin rechts voor','schuin links achter','schuin rechts achter'];
  const gradeOf=ex=>Number(ex?.spaceGrade??state.spaceGrade??1)===2?2:1;
  const relation=(ex,rel)=>gradeOf(ex)===1&&rel>=4?'schuin van':relative[rel];
  function drawingModel(ex,facing,rel,other,mapper) {
    if(gradeOf(ex)===1){rel=rel>=4?4:rel;other=other>=4?4:other;if(rel===4&&other===4)other=0;}
    const options=r=>gradeOf(ex)===1&&r>=4?[0,2,6,8]:[mapper(facing,r)];
    const firstOptions=options(rel),secondOptions=options(other);
    return {facing,rel,other,first:firstOptions[0],second:secondOptions[0],firstOptions,secondOptions};
  }
  const drawingAnswers=m=>Object.fromEntries([...m.firstOptions.map(i=>[i,'○']),...m.secondOptions.map(i=>[i,'×'])]);
  const drawingNote=(ex,m)=>state.solutionMode&&gradeOf(ex)===1&&(m.rel>=4||m.other>=4)?'<p class="space-note space-alternatives">Bij schuin zijn de vier hoekvakken mogelijk. Kies één vak voor dat teken; je hoeft het niet vier keer te tekenen.</p>':'';
  const cell = (x,y) => (y+1)*3+x+1;
  const xy = i => [i%3-1,Math.floor(i/3)-1];
  const turn = i => { const [x,y]=xy(i); return cell(-y,x); };
  const sprite = id => {
    const index={front:0,back:1,left:2,right:3,bag:4,ball:5}[id];
    const label=id==='bag'?'rugzak':id==='ball'?'bal':'robot';
    // An actual image also prints when browser background graphics are disabled.
    return `<svg class="space-sprite space-${id}" viewBox="${index%3*512} ${Math.floor(index/3)*512} 512 512" role="img" aria-label="${label}" style="overflow:hidden"><image href="${asset}" width="1536" height="1024"/></svg>`;
  };
  const pose = ['back','right','front','left'];
  const arrow = ['↑','→','↓','←'];
  function model(ex) {
    const v=ex.spaceVariant||0, facing=v%4;
    if(ex.type==='spaceBoard') {const rel=Math.floor(v/4)%8,other=(rel+3)%8;return drawingModel(ex,facing,rel,other,observerCell);}
    if(ex.type==='spaceOpposite') return {facing, cells:[v%9,(v+2)%9,(v+5)%9]};
    if(ex.type==='spaceBirds') return {birds:Array.from({length:8},(_,i)=>((v+1)>>(i%6))%2)};
    if(ex.type==='spaceWalls') {
      const rotate=i=>{for(let k=0;k<facing;k++)i=turn(i);return i;};
      const difficulty=Math.floor(v/4)%3;
      const layouts=[
        {walls:[[2,5],[3,6],[7,8]],path:[6,7,4,5,8]},
        {walls:[[6,7],[3,4],[4,5],[1,4]],path:[6,3,0,1,2,5,8]},
        {walls:[[6,3],[7,4],[4,1],[5,2]],path:[6,7,8,5,4,3,0]}
      ];
      const layout=layouts[difficulty],path=layout.path.map(rotate);
      const [x,y]=xy(path[0]),[nx,ny]=xy(path[1]);
      const startFacing=directions.findIndex(([dx,dy])=>dx===nx-x&&dy===ny-y);
      return {a:path[0],b:path.at(-1),facing:startFacing,difficulty,walls:layout.walls.map(p=>p.map(rotate)),path};
    }
    // Interleave straight and diagonal positions, including diagonally behind.
    const rel=[0,6,1,4,2,7,3,5][Math.floor(v/4)%8];
    const other=(Math.floor(v/32)%2+3+rel)%8;
    if(ex.type==='spaceObjects') {
      const a=Math.floor(v/8)%9, b=(a+1+v%8)%9;
      const [ax,ay]=xy(a),[bx,by]=xy(b);
      const diagonal=ax!==bx&&ay!==by;
      return {a,b,answer:diagonal?(gradeOf(ex)===1?'schuin van':`schuin ${bx<ax?'links':'rechts'}${by<ay?'boven':'onder'}`):[by<ay?'boven':by>ay?'onder':'',bx<ax?'links van':bx>ax?'rechts van':''].filter(Boolean).join(' en ')};
    }
    if(ex.type==='spaceRoute') {
      const a=Math.floor(v/8)%9,b=(a+1+v%8)%9;
      const free=Array.from({length:9},(_,i)=>i).filter(i=>i!==a&&i!==b);
      const via=free[Math.floor(v/72)%7],next=routeVia(a,via,b)[1];
      const [x,y]=xy(a),[nx,ny]=xy(next);
      const startFacing=directions.findIndex(([dx,dy])=>dx===nx-x&&dy===ny-y);
      return {a,b,via,facing:startFacing};
    }
    const first=relativeCell(facing,rel), second=relativeCell(facing,other);
    if(ex.type==='spaceTurn') {
      const offsets=Math.floor(v/32)%2?[0,2,4,6]:[0,1,3,5];
      const colors=['#d63c35','#2878c8','#27934b','#efb522'];
      return {facing,dots:offsets.map((offset,i)=>({cell:relativeCell(facing,(rel+offset)%8),color:colors[i]}))};
    }
    if(ex.type==='spaceDraw')return drawingModel(ex,facing,rel,other,relativeCell);
    return {facing,rel,other,first,second};
  }
  function grid(items,ex,key='main',solvedPath='') {
    const paths=state.solutionMode?'':(ex.spacePaths?.[key]||[]).map(points=>`<polyline points="${points}"/>`).join('');
    return `<div class="space-grid">${Array.from({length:9},(_,i)=>`<div class="space-cell">${items[i]||''}</div>`).join('')}<svg class="space-ink" data-grid="${key}" viewBox="0 0 300 300" aria-label="Tekenveld">${solvedPath}${paths}</svg></div>`;
  }
  const dot = (color,label='') => `<span class="space-dot" style="background:${color}">${label}</span>`;
  const robot = facing => sprite(pose[facing]);
  function route(a,b) {
    const points=[a]; let [x,y]=xy(a); const [tx,ty]=xy(b);
    while(x!==tx){x+=Math.sign(tx-x);points.push(cell(x,y));}
    while(y!==ty){y+=Math.sign(ty-y);points.push(cell(x,y));}
    return points;
  }
  function routeVia(a,via,b) {
    // Find a simple route: pass the dot before reaching the bag, without retracing.
    const queue=[[a]];
    for(let head=0;head<queue.length;head++) {
      const path=queue[head],last=path[path.length-1];
      if(last===b)return path;
      const [x,y]=xy(last);
      for(const [dx,dy] of directions.slice(0,4)) {
        const nx=x+dx,ny=y+dy;
        if(Math.abs(nx)>1||Math.abs(ny)>1)continue;
        const next=cell(nx,ny);
        if(path.includes(next)||(next===b&&!path.includes(via)))continue;
        queue.push([...path,next]);
      }
    }
    throw new Error('Geen geldige route langs de stip gevonden.');
  }

  function art(id,x,y,w=42,h=48,flip=false) {
    const col=id%3,row=Math.floor(id/3);
    return `<svg x="${x}" y="${y}" width="${w}" height="${h}" viewBox="${col*512} ${row*512} 512 512" style="overflow:hidden"><g ${flip?`transform="translate(${col*1024+512} 0) scale(-1 1)"`:''}><image href="${extraAsset}" width="1536" height="1024"/></g></svg>`;
  }
  const point=(c,r)=>[65+c*70+(3-r)*28,60+r*45];
  const center=i=>point(i%3+.5,Math.floor(i/3)+.5);
  function board(items,ex,key,facing=null,walls=[],path=[]) {
    const line=(a,b,cls='')=>`<line x1="${a[0]}" y1="${a[1]}" x2="${b[0]}" y2="${b[1]}" class="${cls}"/>`;
    let drawing=Array.from({length:4},(_,i)=>line(point(i,0),point(i,3))+line(point(0,i),point(3,i))).join('');
    const scene=walls.map(([a,b])=>{
      const c=Math.min(a%3,b%3),r=Math.min(Math.floor(a/3),Math.floor(b/3));
      const [p,q]=a%3===b%3?[point(c,r+1),point(c+1,r+1)]:[point(c+1,r),point(c+1,r+1)];
      const top=v=>[v[0],v[1]-26],back=v=>[v[0]+4,v[1]-3];
      const polygon=(points,fill)=>`<polygon points="${points.map(v=>v.join(',')).join(' ')}" fill="${fill}" stroke="#193d50" stroke-width="1.2" stroke-linejoin="round"/>`;
      return {depth:(p[1]+q[1])/2,html:`<g class="space-wall" role="img" aria-label="Rechtopstaande muur">${polygon([p,q,top(q),top(p)],'#24769a')}${polygon([q,back(q),back(top(q)),top(q)],'#16465e')}${polygon([top(p),top(q),back(top(q)),back(top(p))],'#70abc4')}</g>`};
    });
    scene.push(...Object.entries(items).map(([i,value])=>{const [x,y]=center(+i);return {depth:y,html:typeof value==='number'?art(value,x-32,y-52,64,64):`<text x="${x}" y="${y+6}" text-anchor="middle" class="space-symbol">${value}</text>`};}));
    if(state.solutionMode&&walls.length&&path.length)drawing+=`<polyline class="space-route-solution" points="${path.map(i=>center(i).join(',')).join(' ')}" fill="none" stroke="#247c62" stroke-width="3" stroke-linejoin="round"/>`;
    drawing+=scene.sort((a,b)=>a.depth-b.depth).map(item=>item.html).join('');
    if(facing!==null){const positions=[[170,238],[76,90],[254,17],[353,90]],ids=[1,3,0,2];const [x,y]=positions[facing];drawing+=art(ids[facing],x-37,y-39,74,78);}
    const ink=state.solutionMode?path.length&&!walls.length?`<polyline points="${path.map(i=>center(i).join(',')).join(' ')}"/>`:'':(ex.spacePaths?.[key]||[]).map(p=>`<polyline points="${p}"/>`).join('');
    const viewBox=walls.length?'55 15 315 195':'30 -25 365 305';
    return `<div class="space-board ${walls.length?'space-wall-board':' '}"><svg viewBox="${viewBox}" role="img" aria-label="Schuin rooster met kijkplaats">${drawing}</svg><svg class="space-ink" data-grid="${key}" viewBox="${viewBox}" aria-label="Tekenveld">${ink}</svg></div>`;
  }
  function help(ex) {
    const simple=gradeOf(ex)===1;
    const corners=simple?['schuin','schuin','schuin','schuin']:['schuin links voor','schuin rechts voor','schuin links achter','schuin rechts achter'];
    return `<div class="space-help"><b>Plaats en richting — ${simple?'1ste':'2de'} leerjaar</b><p>Kijk vanuit de robot: voor is aan zijn gezichtskant, achter aan zijn rugkant. Links en rechts draaien met hem mee. Bij de schatkist is vóór de kant het dichtst bij de kijkende robot; achter is de kant het verst van hem.</p><div class="space-help-row">${grid({0:`<small>${corners[0]}</small>`,1:'voor',2:`<small>${corners[1]}</small>`,3:'links',4:robot(0),5:'rechts',6:`<small>${corners[2]}</small>`,7:'achter',8:`<small>${corners[3]}</small>`},{},'help')}<p>Op het blad is boven naar de bovenrand en onder naar de onderrand.<br><br>${simple?'Schuin ligt in een hoekvak. Staat er alleen schuin? Dan kunnen meerdere vakken juist zijn. Kies één passend vak.':'Benoem schuin precies: schuin links voor, schuin rechts voor, schuin links achter of schuin rechts achter. Op het blad gebruiken we schuin linksboven, rechtsboven, linksonder en rechtsonder.'}<br><br>Bij een route kunnen meerdere wegen juist zijn.</p></div></div>`;
  }
  function body(ex) {
    const m=model(ex), solved=state.solutionMode;
    if(ex.type==='spaceBoard') return `<p>De schatkist staat in het midden. Teken een cirkel ${relation(ex,m.rel)} de kist en een kruis ${relation(ex,m.other)} de kist, gezien vanuit de robot.</p>`+board({4:4,...(solved?drawingAnswers(m):{})},ex,'board',m.facing)+drawingNote(ex,m);
    if(ex.type==='spaceOpposite') {
      const symbols=['○','×','△'],items=opposite=>Object.fromEntries(m.cells.map((c,i)=>[opposite?8-c:c,symbols[i]]));
      return `<div class="space-board-pair"><div><b>Voorbeeld</b>${board(items(false),ex,'example',m.facing)}</div><div><b>Nu vanaf de overkant</b>${board(solved?items(true):{},ex,'opposite',(m.facing+2)%4)}</div></div><p class="space-note">Teken cirkel, kruis en driehoek opnieuw. Hun plaats ten opzichte van de robot blijft gelijk.</p>`;
    }
    if(ex.type==='spaceBirds') return `<div class="space-birds">${m.birds.map((right,i)=>`<span><svg viewBox="0 0 70 70" role="img" aria-label="Vogel">${art(5,5,5,60,60,!!right)}${solved?`<ellipse cx="35" cy="35" rx="33" ry="32" fill="none" stroke="${right?'#bd2929':'#205bba'}" stroke-width="2"/>`:''}</svg></span>`).join('')}</div>`+grid({},ex,'birdAnswer').replace('class="space-grid"','class="space-grid space-bird-work"')+`<p class="space-note">${solved?'Van links naar rechts: '+m.birds.map(r=>r?'rechts (rood)':'links (blauw)').join(' · '):'Gebruik kleurpotloden op je afdruk.'}</p>`;
    if(ex.type==='spaceWalls') return board({[m.a]:[1,3,0,2][m.facing],[m.b]:4},ex,'walls',null,m.walls,solved?m.path:[])+`<p class="space-note">${solved?'De route naar de schatkist is getekend.':'Loop om de muurtjes heen. Vertel je buur welke stappen je zet.'}</p>`;

    if(ex.type==='spacePlace'){
      const simple=gradeOf(ex)===1, answer=simple&&m.rel>=4?4:m.rel;
      const all=simple?[0,2,3,1,4]:[0,2,3,1,4,5,6,7];
      if(writes(ex))return grid({4:robot(m.facing),[m.first]:sprite('ball')},ex)+
        `<div class="ball-line" data-answer="true" contenteditable="${!solved}">${escapeHtml(solved?ballWord(ex):ex.spaceAnswer||'')}</div>`;
      let choices=all;
      if(ex.spaceCount===3){
        const others=all.filter(i=>i!==answer&&(simple||(i<4)===(answer<4)));
        const seed=ex.spaceVariant||0;
        choices=[others[seed%others.length],others[(seed+1)%others.length]];
        choices.splice((seed+Math.floor(seed/4))%3,0,answer);
      }
      return grid({4:robot(m.facing),[m.first]:sprite('ball')},ex)+`<div class="space-options space-ball ${choices.length===3?'space-short':''}">${choices.map(i=>{
        const text=simple&&i===4?'schuin':relative[i];
        return `<span data-space-choice="${i}" class="${i===(solved?answer:ex.spaceChoice)?'space-correct':''}">${choices.length===3?text:text.replace('schuin ','schuin<br>')}</span>`;
      }).join('')}</div>`;
    }
    if(ex.type==='spaceDraw')return `<p>Teken een cirkel ${relation(ex,m.rel)} de robot en een kruis ${relation(ex,m.other)} de robot.</p>`+grid({4:robot(m.facing),...(solved?drawingAnswers(m):{})},ex)+drawingNote(ex,m);
    if(ex.type==='spaceObjects')return grid({[m.a]:sprite('bag'),[m.b]:sprite('ball')},ex)+`<p class="space-note">${gradeOf(ex)===1?'Kies uit: boven, onder, links van, rechts van, schuin van.':'Kies uit: boven, onder, links van, rechts van, schuin linksboven, rechtsboven, linksonder of rechtsonder.'}</p><div class="space-response"><span class="space-response-start">De bal ligt</span><span class="space-answer" contenteditable="${!solved}" data-answer="true">${escapeHtml(solved?m.answer:ex.spaceAnswer||'')}</span><span class="space-response-end">de rugzak.</span></div>`;
    if(ex.type==='spaceRoute') {
      const path=routeVia(m.a,m.via,m.b).map(i=>`${i%3*100+50},${Math.floor(i/3)*100+50}`).join(' ');
      return grid({[m.a]:robot(m.facing),[m.b]:sprite('bag'),[m.via]:dot('#8c62ad','•')},ex,'main',solved?`<polyline points="${path}"/>`:'')+`<p>${solved?'Eén mogelijke route: eerst langs de paarse stip en daarna eindigen bij de rugzak. Andere routes die dit doen zijn ook goed.':'Ga eerst langs de paarse stip en eindig bij de rugzak. Vertel aan je buur welke stappen je hebt gezet.'}</p>`;
    }
    if(ex.type==='spaceTurn') {
      const dots=rotated=>Object.fromEntries(m.dots.map(d=>[rotated?turn(d.cell):d.cell,dot(d.color)]));
      return `<div class="space-pair"><div><p>Voor de draai<br><small>De robot kijkt ${['omhoog','naar rechts','omlaag','naar links'][m.facing]}.</small></p>${grid({4:robot(m.facing),...dots(false)},ex,'before')}</div><b>→</b><div><p>Na de draai<br><small>De robot kijkt ${['omhoog','naar rechts','omlaag','naar links'][(m.facing+1)%4]}.</small></p>${grid({4:robot((m.facing+1)%4),...(solved?dots(true):{})},ex,'after')}</div></div><p class="space-note">Teken de vier rondjes op hun nieuwe plaats. Gebruik voor elk rondje dezelfde kleur als voor de draai.</p>`;
    }
    return help(ex);
  }
  const style=document.createElement('style');
  style.textContent=`.space-board{position:relative;width:112mm;height:73mm;margin:1mm auto}.space-board>svg{width:100%;height:100%;display:block}.space-board line{stroke:#65717a;stroke-width:1;fill:none}.space-board line.space-wall{stroke:#173f58;stroke-width:7;stroke-linecap:round}.space-symbol{font:23px Arial;fill:#173f58}.space-board-pair{display:flex;gap:3mm}.space-board-pair>div{flex:1;min-width:0;text-align:center}.space-board-pair .space-board{width:100%;height:auto;aspect-ratio:430/280}.space-birds{display:grid;grid-template-columns:repeat(8,1fr);gap:2mm}.space-birds svg{width:100%;height:auto}.space-bird-work{display:none!important}.tab[data-tab="space"]{background:#cceee5;color:#175f55}.tab[data-tab="space"].active{background:#176b5d;color:#fff;border-color:#125448}.space-exercise{break-inside:avoid;padding-bottom:3mm}.space-exercise>.editbar{position:static;transform:none;justify-content:flex-end}.space-grid{width:75mm;height:75mm;display:grid;grid-template-columns:repeat(3,1fr);grid-template-rows:repeat(3,1fr);position:relative;margin:3mm auto;border-left:1px solid #546576;border-top:1px solid #546576;box-sizing:border-box}.space-cell{border-right:1px solid #546576;border-bottom:1px solid #546576;display:flex;align-items:center;justify-content:center;position:relative;font-size:20pt;color:#175f55}.space-sprite{display:block;width:23mm;height:23mm;flex-shrink:0;background-size:300% 200%;background-repeat:no-repeat}.space-front{background-position:0 0}.space-back{background-position:50% 0}.space-left{background-position:100% 0}.space-right{background-position:0 100%}.space-bag{background-position:50% 100%}.space-ball{background-position:100% 100%}.space-facing{position:absolute;right:1mm;bottom:0;color:#152d3e;font-size:17pt}.space-ink{position:absolute;inset:0;width:100%;height:100%;touch-action:none}.space-ink polyline{fill:none;stroke:#247c62;stroke-width:3;stroke-linecap:round;stroke-linejoin:round}.space-options{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));text-align:center;gap:2mm;margin:3mm;font-size:10pt}.space-options span{padding:2mm}.space-correct{outline:1mm solid #247c62;border-radius:50%}.space-answer{display:inline-flex;min-width:65mm;min-height:12mm;border:1px solid #8fa7b6;align-items:center;padding:1mm 2mm;box-sizing:border-box}.space-response{display:flex;align-items:center;gap:2mm;flex-wrap:wrap}.space-note{font-size:9pt;color:#43576a}.space-pair{display:flex;align-items:center;justify-content:center;gap:4mm}.space-pair .space-grid{width:65mm;height:65mm}.space-pair .space-sprite{width:20mm;height:20mm}.space-dot{width:8mm;height:8mm;border-radius:50%;color:white;display:grid;place-items:center;font-size:12pt;font-weight:bold}.space-help{background:#f1faf7;border:1px solid #8fc3b5;padding:4mm;border-radius:3mm;font-size:10pt}.space-help-row{display:flex;gap:5mm;align-items:center}.space-help-row .space-grid{width:60mm;height:60mm;flex-shrink:0}.space-help .space-cell{font-size:11pt;text-align:center}.space-help .space-cell small{font-size:8pt;line-height:1.3}.space-help .space-sprite{width:18mm;height:18mm}@media print{.space-sprite,.space-dot,.space-help{print-color-adjust:exact;-webkit-print-color-adjust:exact}.space-ink{pointer-events:none}}`;
  document.head.append(style);
  const pairStyle=document.createElement('style');
  pairStyle.textContent=`.page-content:has(>.space-compact){display:grid;grid-template-columns:repeat(2,minmax(0,1fr));column-gap:3mm;align-items:start}.page-content:has(>.space-compact)>*{grid-column:1/-1;min-width:0}.page-content:has(>.space-compact)>.space-compact{grid-column:auto}.space-compact .space-board{width:100%;height:auto;aspect-ratio:430/280}.space-compact .space-grid{width:70mm;height:70mm}.space-compact .editbar{flex-wrap:wrap;min-height:17mm}.space-compact p{font-size:11pt;line-height:1.35}.space-compact h3{font-size:11pt}.space-compact .space-options{grid-template-columns:repeat(3,minmax(0,1fr));gap:2mm;margin:3mm 0;align-items:stretch}@media print{.space-compact .editbar{display:none!important}}`;
  document.head.append(pairStyle);
  const tab=document.createElement('button');tab.className='tab';tab.dataset.tab='space';tab.textContent='Plaats en richting';$('#tabs').prepend(tab);
  const panel=document.createElement('div');panel.className='tab-panel';panel.dataset.panel='space';
  panel.innerHTML='<label class="check"><input id="spaceHelp" type="checkbox" checked> Uitlegkader toevoegen</label>'+Object.entries(types).map(([type,[label,hint]])=>`<div class="group exercise-picker"><div class="group-title" role="button" tabindex="0" aria-expanded="false">${label}</div><div class="mini">${hint}</div><div class="type-count"><span>Aantal oefeningen</span><input id="count-${type}" aria-label="Aantal: ${label}" type="number" min="0" max="12" value="0"></div></div>`).join('');
  $('.add-selection').before(panel);
  const placeGroup=panel.querySelector('#count-spacePlace').closest('.group');
  placeGroup.querySelector('.type-count').insertAdjacentHTML('beforebegin','<label class="mini">Hoe antwoorden de kinderen?<select id="spaceCount"><option value="3">Omringen · 3 keuzes per rooster</option><option value="1">Schrijven met een woordenrij</option><option value="2">Zelf schrijven zonder hulp</option><option value="0">Omringen · alle richtingen</option></select></label>');
  state.spaceGrade=gradeOf();
  const wordGrades={};
  const wordTypes=['spaceBoard','spacePlace','spaceDraw','spaceObjects'];
  for(const type of wordTypes){
    const wordPanel=document.createElement('div');
    wordPanel.className='mg-directions';
    wordPanel.innerHTML='<strong>Welke plaatswoorden wil je oefenen?</strong><div class="jr-modes" role="group" aria-label="Plaatswoorden"></div>';
    const group=panel.querySelector('#count-'+type).closest('.group');
    group.querySelector('.mini').after(wordPanel);
    for(const [i,label] of ['Schuin','Schuin met richting'].entries()){
      const option=document.createElement('button');
      option.type='button';
      const spots=i?[2]:[0,2,6,8];
      option.innerHTML='<small></small>'+
        '<svg viewBox="0 0 90 90" aria-hidden="true">'+Array.from({length:9},(_,j)=>
          '<rect x="'+(1+j%3*30)+'" y="'+(1+Math.floor(j/3)*30)+'" width="28" height="28" rx="4" fill="'+(spots.includes(j)?'#ffd478':'white')+'" stroke="#93adbf"/>'
        ).join('')+'<path d="M45 34 L56 49 H49 V56 H41 V49 H34Z" fill="#14685f"/></svg>'+label;
      option.querySelector('small').textContent=i?'2de leerjaar':'1ste leerjaar';
      option.setAttribute('aria-pressed',String(state.spaceGrade===i+1));
      option.onclick=()=>{
        wordGrades[type]=i+1;
        wordPanel.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',String(b===option)));
      };
      wordPanel.lastElementChild.append(option);
    }
    const example=type==='spaceObjects'?'schuin rechtsboven':type==='spaceBoard'?'schuin rechts achter':'schuin rechts voor';
    wordPanel.insertAdjacentHTML('beforeend',`<small>In het 1ste leerjaar volstaat <b>schuin</b>. In het 2de leerjaar komt de richting erbij, bijvoorbeeld <b>${example}</b>.</small>`);
  }
  tab.onclick=()=>{$$('.tab,.tab-panel').forEach(el=>el.classList.remove('active'));tab.classList.add('active');panel.classList.add('active');tab.scrollIntoView({block:'nearest',inline:'nearest'});};
  panel.querySelectorAll('.group').forEach(group=>{const title=group.querySelector('.group-title'),input=group.querySelector('input');const toggle=()=>{const on=group.classList.toggle('selected');title.setAttribute('aria-expanded',on);input.value=on?1:0;};title.onclick=toggle;title.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();toggle();}};});
  Object.entries(types).forEach(([type,[label]])=>$('#addType').add(new Option(label,type)));
  const isSpace=type=>!!types[type]||type==='spaceHelp';
  const baseMake=make;make=function(type,forced={}){if(!isSpace(type))return baseMake(type,forced);return {id:uid(),type,spaceVariant:n(0,31),spaceGrade:wordGrades[type]??gradeOf(),...(type==='spacePlace'?{spaceCount:Number($('#spaceCount').value)}:{}),...forced};};
  const key=ex=>{const m=model(ex);if(ex.type==='spaceRoute')delete m.facing;return JSON.stringify([ex.type,gradeOf(ex),m]);};
  const previousChoices=zelfdeKeuzes;
  zelfdeKeuzes=ex=>types[ex.type]?{spaceGrade:gradeOf(ex),spaceCount:ex.spaceCount}:previousChoices(ex);
  const baseUnique=makeUnique;makeUnique=function(type,forced={},existing=state.exercises){
    if(!isSpace(type))return baseUnique(type,forced,existing);
    if(type==='spaceHelp')return existing.some(e=>e.type===type)?null:make(type);
    const total=type==='spaceOpposite'?36:type==='spaceBirds'?63:type==='spaceWalls'?12:type==='spaceRoute'?504:type==='spaceObjects'?72:type==='spacePlace'?32:64;
    const previous=existing.filter(e=>e.type===type),used=new Set(previous.map(key));
    const candidates=Array.from({length:total},(_,spaceVariant)=>make(type,{...forced,spaceVariant})).filter(ex=>!used.has(key(ex)));
    // Shuffle before ranking, so consecutive requests do not produce near-identical rows.
    for(let i=candidates.length-1;i>0;i--){const j=n(0,i);[candidates[i],candidates[j]]=[candidates[j],candidates[i]];}
    if(type==='spaceWalls') {
      const desiredDifficulty=previous.length%3;
      candidates.sort((a,b)=>(model(a).difficulty-desiredDifficulty+3)%3-(model(b).difficulty-desiredDifficulty+3)%3);
    }
    if(type==='spaceBoard'||type==='spaceDraw') {
      const seen=previous.map(model);
      const batch=seen.slice(Math.floor(seen.length/4)*4);
      const score=ex=>{const m=model(ex);return batch.length?(m.rel===batch[0].rel&&m.other===batch[0].other?0:100)+batch.filter(p=>p.facing===m.facing).length:seen.filter(p=>p.rel===m.rel).length;};
      candidates.sort((a,b)=>score(a)-score(b));
    }
    return candidates[0]||null;
  };
  const baseDesired=desired;desired=function(){if(!panel.classList.contains('active'))return baseDesired();const out=[];for(const type of Object.keys(types)){const count=Math.min(12,Math.max(0,Math.floor(Number($('#count-'+type).value)||0)));for(let i=0;i<count;i++){const ex=makeUnique(type,{},[...state.exercises,...out]);if(ex)out.push(ex);}}
    if($('#spaceHelp').checked){
      const levels=new Set(out.filter(e=>wordTypes.includes(e.type)).map(gradeOf));
      if(!levels.size&&out.length)levels.add(gradeOf());
      for(const spaceGrade of levels){
        if(state.exercises.some(e=>e.type==='spaceHelp'&&gradeOf(e)===spaceGrade))continue;
        out.splice(out.findIndex(e=>gradeOf(e)===spaceGrade),0,make('spaceHelp',{spaceGrade}));
      }
    }
    return out;};
  const baseTitle=titleFor;titleFor=t=>types[t]?.[0]||(t==='spaceHelp'?'Plaats en richting: uitleg':baseTitle(t));
  const baseRender=renderEx;renderEx=function(ex,index){if(!isSpace(ex.type))return baseRender(ex,index);const number=typeof meetkundeAssignmentGroups==='function'?meetkundeAssignmentGroups().findIndex(g=>g.includes(ex))+1:index+1;return `<section class="exercise space-exercise ${['spaceBoard','spaceDraw','spaceRoute','spaceWalls','spacePlace','spaceObjects'].includes(ex.type)?'space-compact':' '}" data-id="${ex.id}"><div class="editbar no-print"><button data-act="up">↑</button><button data-act="down">↓</button>${ex.type==='spaceHelp'?'':'<button data-act="replace">↻</button><button data-act="addsame">+ oefening</button><button data-space-clear>Tekening wissen</button>'}<button data-act="delete">${types[ex.type]?'Rij verwijderen':'✕'}</button></div><h3>${number||index+1}. ${escapeHtml(titleFor(ex.type))}</h3>${types[ex.type]?`<p class="prompt" contenteditable="${!state.solutionMode}" data-space-prompt>${escapeHtml(ex.spacePrompt||types[ex.type][1])}</p>`:''}${body(ex)}</section>`;};
  const baseBind=bindEdit;bindEdit=function(){baseBind();$$('#pages .space-exercise').forEach(section=>{const ex=state.exercises.find(e=>String(e.id)===section.dataset.id);if(!ex)return;const answer=section.querySelector('[data-answer]');if(answer)answer.oninput=()=>ex.spaceAnswer=answer.textContent;const prompt=section.querySelector('[data-space-prompt]');if(prompt)prompt.oninput=()=>ex.spacePrompt=prompt.textContent;const clear=section.querySelector('[data-space-clear]');if(clear)clear.onclick=()=>{ex.spacePaths={};render();};if(state.solutionMode)return;section.querySelectorAll('.space-ink').forEach(svg=>{if(ex.type==='spaceHelp')return;let points=null,line;const add=e=>{const p=svg.createSVGPoint();p.x=e.clientX;p.y=e.clientY;const q=p.matrixTransform(svg.getScreenCTM().inverse());points.push(`${q.x.toFixed(1)},${q.y.toFixed(1)}`);line.setAttribute('points',points.join(' '));};svg.onpointerdown=e=>{e.preventDefault();points=[];line=document.createElementNS('http://www.w3.org/2000/svg','polyline');svg.append(line);svg.setPointerCapture(e.pointerId);add(e);};svg.onpointermove=e=>{if(points)add(e);};const finish=()=>{if(!points)return;ex.spacePaths??={};(ex.spacePaths[svg.dataset.grid]??=[]).push(points.join(' '));points=null;};svg.onpointerup=finish;svg.onpointercancel=finish;});});};
  // Measure whole visual rows, never invisible group placeholders.
  const singleSpatialRender=renderEx;
  const spatialRows=new Map();
  const sharedDrawingType=type=>['spaceBoard','spaceDraw'].includes(type);
  const pairedType=type=>['spaceTurn','spaceOpposite','spaceBirds'].includes(type);
  const writes=e=>e.type==='spacePlace'&&[1,2].includes(e.spaceCount);
  const ballWord=e=>gradeOf(e)===1&&model(e).rel>=4?'schuin':relative[model(e).rel];
  function wordBank(items){
    const first=items[0];
    if(first.type!=='spacePlace'||first.spaceCount!==1)return '';
    const words=new Set(items.map(ballWord));
    const pool=gradeOf(first)===1?[...relative.slice(0,4),'schuin']:relative;
    const seed=first.spaceVariant||0;
    for(let i=0;words.size<3;i++)words.add(pool[(seed+i)%pool.length]);
    const sorted=[...words].sort((a,b)=>pool.indexOf(a)-pool.indexOf(b));
    sorted.push(...sorted.splice(0,seed%3));
    return '<div class="ball-bank">'+sorted.map(w=>'<span>'+w+'</span>').join('')+'</div>';
  }
  const sameAssignment=(a,b)=>a.type===b.type&&(a.type!=='spacePlace'||a.spaceCount===b.spaceCount)&&gradeOf(a)===gradeOf(b)&&(!sharedDrawingType(a.type)||(model(a).rel===model(b).rel&&model(a).other===model(b).other));
  renderEx=function(ex,index){
    if(!types[ex.type])return singleSpatialRender(ex,index);
    const row=spatialRows.get(ex)||{members:[ex],showHeader:true};
    if(row.members[0]!==ex)return '<span hidden class="space-group-member"></span>';
    const m=model(ex),sharedDrawing=sharedDrawingType(ex.type);
    const cards=row.members.map(item=>singleSpatialRender(item,state.exercises.indexOf(item))
      .replace(/<h3>[\s\S]*?<\/h3>/,'')
      .replace(/<p class="prompt"[\s\S]*?<\/p>/,'')
      .replace(/<p class="space-note[^\"]*">[\s\S]*?<\/p>/g,'')
      .replace(/<p>Teken een cirkel [\s\S]*?<\/p>/,'')
      .replace(/<p>De schatkist staat in het midden\.[\s\S]*?<\/p>/,'')
      .replace(/<p>(?:Eén mogelijke route:|Ga eerst langs de paarse stip)[\s\S]*?<\/p>/,'')).join('');
    const instruction=writes(ex)?'Kijk vanuit de robot. Schrijf onder elk rooster waar de bal ligt.'+(ex.spaceCount===1?' Kies uit de woorden boven de roosters. Je mag een antwoord vaker gebruiken.':''):ex.type==='spaceBoard'?`Teken een cirkel ${relation(ex,m.rel)} de schatkist en een kruis ${relation(ex,m.other)} de schatkist, telkens gezien vanuit de robot.`:ex.type==='spaceDraw'?`Teken een cirkel ${relation(ex,m.rel)} de robot en een kruis ${relation(ex,m.other)} de robot. Kijk telkens vanuit de robot.`:types[ex.type][1]+(ex.type==='spaceTurn'?' Gebruik dezelfde kleuren.':'');
    const heading=row.showHeader?`<h3>${types[ex.type][0]}</h3><p class="prompt">${instruction}</p>${sharedDrawing?drawingNote(ex,m):''}`:'';
    return `<section class="space-assignment" data-space-row="true">${heading}${wordBank(row.members)}<div class="space-assignment-grid ${pairedType(ex.type)?'space-paired-grids':''}">${cards}</div></section>`;
  };
  const paginateWithoutSpatialRows=paginate;
  paginate=function(){
    spatialRows.clear();
    if(!state.exercises.some(ex=>types[ex.type]))return paginateWithoutSpatialRows();
    const units=[];
    for(let i=0;i<state.exercises.length;){
      const first=state.exercises[i];
      if(!types[first.type]){units.push({members:[first],group:first,spatial:false});i++;continue;}
      const group=first,capacity=pairedType(first.type)?1:2;
      while(i<state.exercises.length&&sameAssignment(first,state.exercises[i])){
        const members=[];
        while(members.length<capacity&&i<state.exercises.length&&sameAssignment(first,state.exercises[i]))members.push(state.exercises[i++]);
        const row={members,group,spatial:true,showHeader:true};
        members.forEach(ex=>spatialRows.set(ex,row));units.push(row);
      }
    }
    const pages=[];let current=[],lastGroup=null,m=makeMeasurePage(0);
    const append=unit=>{
      const holder=document.createElement('div');holder.innerHTML=renderEx(unit.members[0],state.exercises.indexOf(unit.members[0]));
      const node=holder.firstElementChild;m.content.append(node);return node;
    };
    try{
      for(const unit of units){
        unit.showHeader=unit.group!==lastGroup;
        let node=append(unit);
        if(node.getBoundingClientRect().bottom>m.page.querySelector('.page-footer').getBoundingClientRect().top-20&&current.length){
          node.remove();pages.push(current);current=[];lastGroup=null;m.host.remove();m=makeMeasurePage(pages.length);
          unit.showHeader=true;node=append(unit);
        }
        current.push(...unit.members);lastGroup=unit.group;
      }
      if(current.length)pages.push(current);
      return pages;
    }finally{m.host.remove();}
  };

  pairStyle.textContent+=`.space-assignment{break-inside:avoid;margin-bottom:10mm}.space-assignment>h3{font-size:12pt;margin:0 0 3mm}.space-assignment-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:3mm 3mm}.space-assignment-grid .space-exercise{margin:0;padding:0;border:0}.space-assignment-grid .editbar{min-height:0;align-items:center;justify-content:center;gap:3px;margin-bottom:2mm}.space-assignment-grid .space-board{height:76mm;aspect-ratio:auto}.space-assignment-grid .space-wall-board{height:60mm}.space-assignment-grid .space-board>svg{position:absolute;inset:0}.space-group-member{display:none!important}.space-paired-grids{grid-template-columns:1fr}.space-assignment-grid .space-pair .space-grid{width:53mm;height:53mm}.space-assignment-grid .space-pair .space-sprite{width:16mm;height:16mm}.space-assignment-grid .space-options{font-size:11.5pt;line-height:1.35}.space-assignment-grid .space-options span{display:flex;align-items:center;justify-content:center;min-height:12mm;padding:2mm 1mm;overflow-wrap:normal}.space-assignment-grid .space-response{display:grid;grid-template-columns:auto minmax(0,1fr);align-items:end;column-gap:2mm;row-gap:2mm;width:70mm;max-width:100%;margin:4mm auto 0;font-size:11pt;line-height:1.35}.space-response-start{white-space:nowrap}.space-response-end{grid-column:1/-1}.space-assignment-grid .space-answer{display:block;min-width:0;width:auto;height:4mm;min-height:4mm;box-sizing:content-box;border:0;border-top:0.25mm solid #65717a;border-bottom:0.25mm solid #65717a;padding:0 1mm;line-height:4mm;font-size:10pt;white-space:nowrap}`;
  pairStyle.textContent+=`
    .space-exercise .space-options.space-ball{grid-template-columns:repeat(2,minmax(0,1fr));gap:0 2mm;margin:4mm 1mm 0;align-items:stretch}
    .space-exercise .space-ball span{display:flex;align-items:center;justify-content:center;min-height:10mm;line-height:1.24;font-size:14pt;padding:1.5mm 1mm;text-wrap:balance}
    .space-ball span:last-child:nth-child(odd){grid-column:1/-1;justify-self:center;width:49%}
    .space-exercise .space-ball.space-short{grid-template-columns:1fr;gap:1mm;margin-top:3mm}
    .space-exercise .space-ball.space-short span{width:fit-content;justify-self:center;grid-column:1;padding:1mm 4mm;min-height:9mm}
    .space-ball .space-correct{outline:.55mm solid #16765f;outline-offset:-.3mm}
    .space-assignment-grid:has(.space-ball){column-gap:6mm;background:linear-gradient(#c8d8df,#c8d8df) center / .25mm 100% no-repeat}
    .space-assignment-grid:has(.space-ball):has(> :only-child){background:none}
  `;
  pairStyle.textContent+=`
    .ball-bank{display:flex;align-items:center;justify-content:space-evenly;gap:2mm;flex-wrap:wrap;font-size:14pt;padding:2mm 0;border-block:1px solid #bfdbd8;margin:2mm auto}
    .ball-line{width:70mm;height:12mm;margin:1mm auto 0;border-bottom:1px solid #53667c;font:14pt/15mm Arial;text-align:center;color:#156c58;white-space:nowrap}
    .exercise-picker.selected:has(#spaceCount) label.mini{display:block;font-weight:bold;margin-top:12px}
    #spaceCount{display:block;width:100%;margin:7px 0 10px;font-size:14px}
  `;
  const bindSpatial=bindEdit;
  let removedRow=null;
  const restoreRow=document.createElement('button');
  restoreRow.type='button';restoreRow.className='secondary';restoreRow.textContent='Verwijderde rij terugzetten';restoreRow.hidden=true;
  panel.prepend(restoreRow);
  restoreRow.onclick=()=>{
    if(!removedRow)return;
    state.exercises.splice(Math.min(removedRow.index,state.exercises.length),0,removedRow.exercise);
    removedRow=null;restoreRow.hidden=true;render();
  };
  bindEdit=function(){
    bindSpatial();
    $$('#pages .space-exercise').forEach(section=>{
      const index=state.exercises.findIndex(e=>String(e.id)===section.dataset.id),ex=state.exercises[index];
      if(!ex)return;
      const remove=section.querySelector('[data-act="delete"]');
      if(remove){
        remove.textContent=ex.type==='spaceHelp'?'Uitleg verwijderen':'Rij verwijderen';
        remove.title=ex.type==='spaceHelp'?'Alleen dit uitlegkader verwijderen':'Alleen deze rij verwijderen';
        remove.onclick=event=>{
          event.preventDefault();event.stopPropagation();
          const current=state.exercises.findIndex(item=>String(item.id)===section.dataset.id);
          if(current<0)return;
          removedRow={index:current,exercise:state.exercises[current]};
          state.exercises.splice(current,1);restoreRow.hidden=false;render();
        };
      }
      const replace=section.querySelector('[data-act="replace"]');
      if(replace)replace.onclick=()=>{const fresh=makeUnique(ex.type,{spaceGrade:gradeOf(ex),spaceCount:ex.spaceCount},state.exercises);if(fresh){state.exercises.splice(index,1,fresh);render();}};
      section.querySelectorAll('[data-space-choice]').forEach(option=>{
        if(state.solutionMode)return;
        option.tabIndex=0;option.setAttribute('role','button');
        const select=()=>{ex.spaceChoice=Number(option.dataset.spaceChoice);render();};
        option.onclick=select;option.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();select();}};
      });
    });
  };
  if(window.MeetkundeShared){const catalog=window.MeetkundeShared.catalog;window.MeetkundeShared.catalog=()=>[...catalog(),...Object.entries(types).map(([type,[label]])=>({group:'Plaats en richting',type,label}))];}
  window.SpaceExercises={model,key,turn,route,routeVia,gradeOf,types:Object.keys(types)};
  // Keep the shared explanation once, including bundles restored with duplicates.
  const renderWithSpatialHelp=render;
  render=function(){
    const shown=new Set();
    state.exercises=state.exercises.filter(ex=>{
      if(ex.type!=='spaceHelp')return true;
      if(shown.has(gradeOf(ex)))return false;
      shown.add(gradeOf(ex));return true;
    });
    return renderWithSpatialHelp();
  };
  // The first visible tab is also the initial selection.
  $$('.tab,.tab-panel').forEach(el=>el.classList.remove('active'));
  tab.classList.add('active');
  panel.classList.add('active');
})();
