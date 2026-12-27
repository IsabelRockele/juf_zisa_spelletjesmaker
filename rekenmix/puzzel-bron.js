// Lokaal gegenereerd met bouw-bundel.cjs
const PuzzelBron=(()=>{
  const cirkel=(()=>{
    var NUM_SEGMENTS = 6;

  // STATE
  var circleConfigs = [];
  var generatedData = [];

  // HELPERS
  function rnd(min, max) { return Math.floor(Math.random() * (max - min + 1)) + min; }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = a[i]; a[i] = a[j]; a[j] = tmp;
    }
    return a;
  }

  function setMessage(text) {
    var el = document.getElementById("meldingContainer");
    if (!el) return;
    el.textContent = text || "";
    el.style.display = text ? "" : "none";
  }

  // GENERATORS
  function checkBridging(n1, n2, brugType) {
    if (brugType === "beide") return true;
    var hasBrug = (n1 % 10) + (n2 % 10) >= 10;
    return brugType === "met" ? hasBrug : !hasBrug;
  }

  function generateMaaltafel(tafel) {
    var pool = shuffle([0,1,2,3,4,5,6,7,8,9,10]).slice(0, NUM_SEGMENTS);
    var solutionPairs = pool.map(function(g) { return { inner: g, outer: g * tafel }; });
    var displayPairs = solutionPairs.map(function(pair) {
      return Math.random() > 0.5
        ? { inner: "?", outer: pair.outer }
        : { inner: pair.inner, outer: "?" };
    });
    return {
      display:  { center: "x" + tafel, pairs: displayPairs },
      solution: { center: "x" + tafel, pairs: solutionPairs }
    };
  }

  function generateAddition(type, niveau, brug) {
    for (var attempt = 0; attempt < 400; attempt++) {
      var minCenter = niveau <= 10 ? 2 : 10;
      var centerNumber = rnd(minCenter, niveau);
      var pairs = [];
      var ok = true;
      for (var i = 0; i < NUM_SEGMENTS; i++) {
        var t1 = rnd(1, centerNumber - 1);
        var t2 = centerNumber - t1;
        if (!checkBridging(t1, t2, brug)) { ok = false; break; }
        pairs.push({ inner: t1, outer: t2 });
      }
      if (!ok) continue;

      if (type === "zoekSom") {
        var allIdx = [0,1,2,3,4,5];
        var fullIdx = shuffle(allIdx).slice(0, 2);
        var displayPairs = pairs.map(function(p, i) {
          if (fullIdx.indexOf(i) >= 0) return { inner: p.inner, outer: p.outer };
          return Math.random() > 0.5
            ? { inner: "?", outer: p.outer }
            : { inner: p.inner, outer: "?" };
        });
        return {
          display:  { center: "?", pairs: displayPairs },
          solution: { center: centerNumber, pairs: pairs }
        };
      } else {
        var displayPairs2 = pairs.map(function(p) {
          return Math.random() > 0.5
            ? { inner: "?", outer: p.outer }
            : { inner: p.inner, outer: "?" };
        });
        return {
          display:  { center: centerNumber, pairs: displayPairs2 },
          solution: { center: centerNumber, pairs: pairs }
        };
      }
    }
    setMessage("Kon geen oefening genereren met deze instellingen.");
    return null;
  }

  function generateCircle(cfg) {
    if (!cfg) return null;
    if (cfg.type === "maaltafel") return generateMaaltafel(cfg.tafel != null ? cfg.tafel : 2);
    return generateAddition(cfg.type, cfg.niveau != null ? cfg.niveau : 100, cfg.brug || "beide");
  }

  // CANVAS HELPERS
  function drawRoundedRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.lineTo(x + w - r, y);
    ctx.quadraticCurveTo(x + w, y, x + w, y + r);
    ctx.lineTo(x + w, y + h - r);
    ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    ctx.lineTo(x + r, y + h);
    ctx.quadraticCurveTo(x, y + h, x, y + h - r);
    ctx.lineTo(x, y + r);
    ctx.quadraticCurveTo(x, y, x + r, y);
    ctx.closePath();
  }

  function drawField(ctx, value, x, y, cellSize) {
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    var w = cellSize * 2.0;
    var h = cellSize * 1.55;
    var r = h * 0.35;
    if (value === "?") {
      ctx.fillStyle = "#ffffff";
      ctx.strokeStyle = "#888888";
      ctx.lineWidth = 1.8;
      drawRoundedRect(ctx, x - w / 2, y - h / 2, w, h, r);
      ctx.fill();
      ctx.stroke();
    } else {
      ctx.fillStyle = "#111111";
      ctx.font = "bold " + cellSize + "px 'Segoe UI', Arial, sans-serif";
      ctx.fillText(String(value), x, y + 1);
    }
    ctx.restore();
  }

  function drawSingleCircle(ctx, data, cx, cy, radius) {
    if (!data) return;
    var centerRadius = radius * 0.22;
    var innerRing    = radius * 0.58;
    var outerRing    = radius * 0.97;

    ctx.save();
    ctx.beginPath();
    ctx.arc(cx, cy, outerRing, 0, 2 * Math.PI);
    ctx.fillStyle = "#ffffff";
    ctx.fill();
    ctx.strokeStyle = "#222222";
    ctx.lineWidth = 2;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, innerRing, 0, 2 * Math.PI);
    ctx.strokeStyle = "#222222";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    ctx.beginPath();
    ctx.arc(cx, cy, centerRadius, 0, 2 * Math.PI);
    ctx.fillStyle = "#f0f0f0";
    ctx.fill();
    ctx.strokeStyle = "#222222";
    ctx.lineWidth = 1.5;
    ctx.stroke();

    for (var i = 0; i < NUM_SEGMENTS; i++) {
      var angle = (i / NUM_SEGMENTS) * 2 * Math.PI;
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(angle) * centerRadius, cy + Math.sin(angle) * centerRadius);
      ctx.lineTo(cx + Math.cos(angle) * outerRing,    cy + Math.sin(angle) * outerRing);
      ctx.strokeStyle = "#222222";
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    var cellSize = radius * 0.14;
    ctx.save();
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.font = "bold " + (cellSize * 1.15) + "px 'Segoe UI', Arial, sans-serif";
    ctx.fillStyle = "#111111";
    ctx.fillText(String(data.center), cx, cy + 1);
    ctx.restore();

    var innerR = (centerRadius + innerRing) / 2;
    var outerR = (innerRing + outerRing) / 2;
    for (var j = 0; j < NUM_SEGMENTS; j++) {
      var ang = (j / NUM_SEGMENTS) * 2 * Math.PI + (Math.PI / NUM_SEGMENTS);
      drawField(ctx, data.pairs[j].inner,
        cx + Math.cos(ang) * innerR, cy + Math.sin(ang) * innerR, cellSize);
      drawField(ctx, data.pairs[j].outer,
        cx + Math.cos(ang) * outerR, cy + Math.sin(ang) * outerR, cellSize);
    }
    ctx.restore();
  }

  // ROW LOGIC
  // Cirkels worden per 2 op een rij gezet (in volgorde). Per rij wordt bepaald
  // of beide cirkels van hetzelfde "soort" zijn (beide optellen, of beide
  // maaltafel) → dan 1 gedeelde opdrachtzin boven het paar. Anders krijgt
  // elke cirkel zijn eigen opdrachtzin boven zich.
  
    return {generateCircle,drawSingleCircle};
  })();
  const rooster=(()=>{
    const shuffle=a=>{const b=[...a];for(let i=b.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[b[i],b[j]]=[b[j],b[i]]}return b};
  const uniek=(min,max,n,filter=()=>true)=>{const set=new Set();let tries=0;while(set.size<n&&tries++<4000){const v=Math.floor(Math.random()*(max-min+1))+min;if(filter(v))set.add(v)}return [...set]};
  const rond=(v,d)=>Number(v.toFixed(d));
  const format=(v,d=0)=>d?Number(v).toLocaleString('nl-BE',{minimumFractionDigits:d,maximumFractionDigits:d}):Number(v).toLocaleString('nl-BE');

  
    function heeftBrug(a,b,op,decimalen){
    let x=Math.round(a*10**decimalen),y=Math.round(b*10**decimalen),carry=0,borrow=0;
    const cijfers=Math.max(String(x).length,String(y).length)+1;
    for(let i=0;i<cijfers;i++){
      const dx=x%10,dy=y%10;x=Math.floor(x/10);y=Math.floor(y/10);
      if(op==='+'){const som=dx+dy+carry;if(som>=10)return true;carry=som>=10?1:0;}
      else{const tekort=dx-borrow<dy;if(tekort)return true;borrow=tekort?1:0;}
    }
    return false;
  }

  function maakPuzzel(c,gekozenOp,poging=0){
    const n=c.grid-1,op=gekozenOp||c.op,sol=Array.from({length:c.grid},()=>Array(c.grid).fill(null));sol[0][0]=op==='x'?'×':op;
    let cols=[],rows=[];
    if(op==='x'){
      const tafels=c.tafels;
      if(tafels.length<n)return null;
      rows=shuffle(tafels).slice(0,n);cols=shuffle([1,2,3,4,5,6,7,8,9,10]).slice(0,n);
    }else{
      const d=c.soort==='komma'?c.decimalen:0,scale=10**d,max=Math.round(c.bereik*scale);
      if(op==='+'){
        const filter=v=>!d||v%scale!==0,hoog=Math.max(scale,Math.floor(max/2));
        const colInt=uniek(scale,hoog,n,filter),rowInt=uniek(scale,hoog,n,filter);
        if(colInt.length<n||rowInt.length<n)return null;cols=colInt.map(v=>v/scale);rows=rowInt.map(v=>v/scale);
      }else{
        const colInt=uniek(scale,Math.max(scale,max-Math.max(n,scale)),n,v=>!d||v%scale!==0);
        if(colInt.length<n)return null;const minRow=Math.max(...colInt)+1;
        const rowInt=uniek(minRow,max,n,v=>!d||v%scale!==0);
        if(rowInt.length<n)return null;cols=colInt.map(v=>v/scale);rows=rowInt.map(v=>v/scale);
      }
    }
    cols.forEach((v,i)=>sol[0][i+1]=v);rows.forEach((v,i)=>sol[i+1][0]=v);
    for(let r=1;r<c.grid;r++)for(let col=1;col<c.grid;col++){
      const a=sol[r][0],b=sol[0][col];
      sol[r][col]=op==='+'?rond(a+b,c.soort==='komma'?c.decimalen:0):op==='-'?rond(a-b,c.soort==='komma'?c.decimalen:0):a*b;
    }
    if(op!=='x'){
      const d=c.soort==='komma'?c.decimalen:0;
      const bruggen=[];for(let r=1;r<c.grid;r++)for(let col=1;col<c.grid;col++)bruggen.push(heeftBrug(sol[r][0],sol[0][col],op,d));
      const geldig=c.brug==='zonder'?!bruggen.some(Boolean)
        :c.brug==='met'?bruggen.some(Boolean)
        :bruggen.some(Boolean)&&bruggen.some(v=>!v);
      if(!geldig){if(poging<800)return maakPuzzel(c,gekozenOp,poging+1);return null;}
    }
    const display=sol.map(row=>[...row]);
    if(c.type==='klassiek'){
      // De startgetallen zijn gegeven; alle witte resultaatvakken zijn oefeningen.
      for(let r=1;r<c.grid;r++)for(let col=1;col<c.grid;col++)display[r][col]='';
    }else{
      // Laat minstens de helft van de startgetallen zien. Voor elk ontbrekend
      // startgetal komt er precies één verspreid resultaat als noodzakelijke hint.
      for(let r=1;r<c.grid;r++)for(let col=1;col<c.grid;col++)display[r][col]='';
      const headers=[];
      for(let i=1;i<c.grid;i++){headers.push({type:'row',index:i});headers.push({type:'col',index:i});}
      const rows=shuffle(headers.filter(h=>h.type==='row'));
      const cols=shuffle(headers.filter(h=>h.type==='col'));
      const zichtbaarAantal=Math.max(3,Math.ceil(headers.length/2));
      const zichtbaar=[rows.pop(),cols.pop()];
      while(zichtbaar.length<zichtbaarAantal){
        const bron=rows.length&&cols.length?(zichtbaar.length%2?rows:cols):(rows.length?rows:cols);
        zichtbaar.push(bron.pop());
      }
      const sleutel=h=>`${h.type}-${h.index}`,bekend=new Set(zichtbaar.map(sleutel)),initieelBekend=new Set(bekend);
      headers.forEach(h=>{if(!bekend.has(sleutel(h)))display[h.type==='row'?h.index:0][h.type==='col'?h.index:0]='';});
      const onbekend=shuffle(headers.filter(h=>!bekend.has(sleutel(h))));
      const gebruikteParen=new Set();
      onbekend.forEach(h=>{
        const tegenType=h.type==='row'?'col':'row';
        // Koppel uitsluitend aan een startgetal dat al zichtbaar was. Zo blijven
        // de hulpvakjes verspreid en ontstaat nooit opnieuw een volle hulprij/-kolom.
        const kandidaten=shuffle(headers.filter(k=>k.type===tegenType&&initieelBekend.has(sleutel(k))));
        const k=kandidaten.find(x=>!gebruikteParen.has(`${h.type==='row'?h.index:x.index}-${h.type==='col'?h.index:x.index}`))||kandidaten[0];
        const r=h.type==='row'?h.index:k.index,col=h.type==='col'?h.index:k.index;
        display[r][col]=sol[r][col];gebruikteParen.add(`${r}-${col}`);bekend.add(sleutel(h));
      });
    }
    return {solution:sol,display,op,type:c.type};
  }

  
    function draw(ctx,p,c,toonOplossingen){
      const size=500,cell=size/c.grid,gx=2,gy=2;
      ctx.font='800 28px Arial';
      const breedste=Math.max(...p.solution.flat().map(n=>ctx.measureText(typeof n==='number'?format(n,c.decimalen||0):n).width));
      const passend=28*Math.min(1,(cell-10)/breedste);
      const data=toonOplossingen?p.solution:p.display;
      for(let r=0;r<c.grid;r++)for(let col=0;col<c.grid;col++){
        const x=gx+col*cell,y=gy+r*cell,isHead=r===0||col===0,isMissing=p.display[r][col]==='';
        ctx.fillStyle=isHead?'#e6f2fb':toonOplossingen&&isMissing?'#e9f8ee':'#fff';ctx.fillRect(x,y,cell,cell);
        ctx.strokeStyle=isHead?'#4389bd':'#7890a5';ctx.lineWidth=isHead?2.4:1.5;ctx.strokeRect(x,y,cell,cell);
        const val=data[r][col];if(val!==null&&val!==''){
          ctx.fillStyle=toonOplossingen&&isMissing?'#16834f':isHead?'#0c568e':'#172b3c';
          const txt=(r===0&&col===0)?val:format(val,c.soort==='komma'&&p.op!=='x'?c.decimalen:0);
          let fs=Math.min(cell*.37,passend);if(txt.length>6)fs=Math.min(fs,cell*.25);ctx.font=`${isHead?'800':'700'} ${fs}px Arial`;ctx.textAlign='center';ctx.textBaseline='middle';ctx.fillText(txt,x+cell/2,y+cell/2);
        }
      }
    
    }
    return {maakPuzzel,draw};
  })();
  const vierkant=(()=>{
    function rnd(min, max) {
  return Math.floor(Math.random() * (max - min + 1)) + min;
}

function heeftBrug(a, b, op) {
  if (op === '+') {
    // Brug bij optellen = ergens een kolom waar de cijfers samen >= 10 gaan
    // Eenheden: (a%10) + (b%10) >= 10
    if ((a % 10) + (b % 10) >= 10) return true;
    // Tientallen: tientallencijfer(a) + tientallencijfer(b) >= 10
    if (Math.floor((a % 100) / 10) + Math.floor((b % 100) / 10) >= 10) return true;
    // Honderdtallen: honderdtallencijfer(a) + honderdtallencijfer(b) >= 10
    if (Math.floor((a % 1000) / 100) + Math.floor((b % 1000) / 100) >= 10) return true;
    return false;
  }
  if (op === '-') {
    // Brug bij aftrekken = ergens een kolom waar het cijfer van b groter is dan dat van a
    // Eenheden
    if ((a % 10) < (b % 10)) return true;
    // Tientallen
    if (Math.floor((a % 100) / 10) < Math.floor((b % 100) / 10)) return true;
    // Honderdtallen
    if (Math.floor((a % 1000) / 100) < Math.floor((b % 1000) / 100)) return true;
    return false;
  }
  return false;
}

/* ═══════════════════════════════════════════════════════════════════════════
   OPTELLEN / AFTREKKEN
   ═══════════════════════════════════════════════════════════════════════════ */
function genereerPlusMinGrid(cols, rows, niveau, typeOpgave, brugOptie) {
  const maxVal = parseInt(niveau);

  // Operator voor een cel kiezen
  const fixOp = typeOpgave === 'optellen' ? '+' : typeOpgave === 'aftrekken' ? '-' : null;
  function rndOp() { return fixOp !== null ? fixOp : (rnd(0,1) ? '+' : '-'); }

  // Berekening zonder maxVal-drempel (alleen negatief stoppen)
  function calc(a, b, op) {
    if (op === '+') return a + b;
    if (op === '-') return (a >= b) ? a - b : null;
    return null;
  }

  const MAX = 1500;

  /* ── 5×5 ── */
  if (cols === 5) {
    for (let att = 0; att < MAX; att++) {
      const g = Array.from({length:5}, () => Array(5).fill(''));
      [[0,1],[2,1],[4,1],[1,0],[1,2],[1,4]].forEach(([r,c]) => g[r][c] = rndOp());
      [[0,3],[2,3],[4,3],[3,0],[3,2],[3,4]].forEach(([r,c]) => g[r][c] = '=');

      const mb = typeOpgave === 'optellen' ? Math.floor(maxVal/2) : maxVal;
      g[0][0]=rnd(1,mb); g[0][2]=rnd(1,mb); g[2][0]=rnd(1,mb); g[2][2]=rnd(1,mb);

      g[0][4] = calc(g[0][0], g[0][2], g[0][1]); if (g[0][4]===null||g[0][4]>maxVal) continue;
      g[2][4] = calc(g[2][0], g[2][2], g[2][1]); if (g[2][4]===null||g[2][4]>maxVal) continue;
      g[4][0] = calc(g[0][0], g[2][0], g[1][0]); if (g[4][0]===null||g[4][0]>maxVal) continue;
      g[4][2] = calc(g[0][2], g[2][2], g[1][2]); if (g[4][2]===null||g[4][2]>maxVal) continue;

      const fH = calc(g[4][0], g[4][2], g[4][1]);
      const fV = calc(g[0][4], g[2][4], g[1][4]);
      if (fH===null||fV===null||fH!==fV||fH<0||fH>maxVal) continue;
      g[4][4] = fH;

      // Brug-filter
      if (brugOptie !== 'gemengd') {
        const sommen = [];
        for (let r=0;r<5;r+=2) for (let c=0;c<3;c+=2) sommen.push({a:g[r][c],b:g[r][c+2],op:g[r][c+1]});
        for (let c=0;c<5;c+=2) for (let r=0;r<3;r+=2) sommen.push({a:g[r][c],b:g[r+2][c],op:g[r+1][c]});
        const brug = sommen.some(s => typeof s.a==='number' && typeof s.b==='number' && heeftBrug(s.a,s.b,s.op));
        if (brugOptie==='zonder' && brug) continue;
        if (brugOptie==='met' && !brug) continue;
      }
      return g;
    }
    return null;
  }

  /* ── 7×7 ──
     Sleutelinzicht: bij pure optelling is g[6][6] = som van alle 9 basiscellen.
     Dat is altijd consistent — de hoek-check slaagt nooit door inconsistentie,
     maar door het maxVal-plafond. Oplossing: stel maxBase = maxVal/9, en bereken
     ZONDER tussendoor te begrenzen. Controleer alles achteraf.
     Vergeet ook niet de operator-cellen in kolom 6: g[1][6] en g[3][6]!
  */
  const maxBase7 = typeOpgave === 'optellen'  ? Math.max(1, Math.floor(maxVal / 9))
                 : typeOpgave === 'aftrekken' ? Math.max(1, Math.floor(maxVal / 2))
                 : Math.max(1, Math.floor(maxVal / 4));

  const calc7 = (a, b, op) => {
    if (op === '+') return a + b;
    if (op === '-') return (a >= b) ? a - b : null;
    return null;
  };

  for (let att = 0; att < MAX; att++) {
    const g = Array.from({length:7}, () => Array(7).fill(''));

    // Operatoren — inclusief kolom 6 (g[1][6] en g[3][6])!
    [[0,1],[0,3],[2,1],[2,3],[4,1],[4,3],[6,1],[6,3],
     [1,0],[1,2],[1,4],[3,0],[3,2],[3,4],[5,0],[5,2],[5,4],
     [1,6],[3,6]]
      .forEach(([r,c]) => g[r][c] = rndOp());
    [[0,5],[2,5],[4,5],[6,5],[5,0],[5,2],[5,4],[5,6]]
      .forEach(([r,c]) => g[r][c] = '=');

    // Basiscellen
    [[0,0],[0,2],[0,4],[2,0],[2,2],[2,4],[4,0],[4,2],[4,4]]
      .forEach(([r,c]) => g[r][c] = rnd(1, maxBase7));

    // Bereken kolom 6 (rij-uitkomsten)
    let ok = true;
    for (const r of [0,2,4]) {
      const s = calc7(g[r][0], g[r][2], g[r][1]); if (s===null||s<0){ok=false;break;}
      const v = calc7(s, g[r][4], g[r][3]);        if (v===null||v<0){ok=false;break;}
      g[r][6] = v;
    }
    if (!ok) continue;

    // Bereken rij 6 (kolom-uitkomsten)
    for (const c of [0,2,4]) {
      const s = calc7(g[0][c], g[2][c], g[1][c]); if (s===null||s<0){ok=false;break;}
      const v = calc7(s, g[4][c], g[3][c]);        if (v===null||v<0){ok=false;break;}
      g[6][c] = v;
    }
    if (!ok) continue;

    // Hoek g[6][6] — via horizontaal en verticaal
    const sh = calc7(g[6][0], g[6][2], g[6][1]); if (sh===null) continue;
    const g66h = calc7(sh, g[6][4], g[6][3]);
    const sv = calc7(g[0][6], g[2][6], g[1][6]);  if (sv===null) continue;
    const g66v = calc7(sv, g[4][6], g[3][6]);
    if (g66h===null||g66v===null||g66h!==g66v) continue;
    g[6][6] = g66h;

    // Alle 16 waarden valideren
    const alleW = [g[0][0],g[0][2],g[0][4],g[0][6],
                   g[2][0],g[2][2],g[2][4],g[2][6],
                   g[4][0],g[4][2],g[4][4],g[4][6],
                   g[6][0],g[6][2],g[6][4],g[6][6]];
    if (alleW.some(v => v===null||!Number.isInteger(v)||v<0||v>maxVal)) continue;

    // Brug-filter
    if (brugOptie !== 'gemengd') {
      const sommen = [];
      for (let r=0;r<7;r+=2) for (let c=0;c<5;c+=2) sommen.push({a:g[r][c],b:g[r][c+2],op:g[r][c+1]});
      for (let c=0;c<7;c+=2) for (let r=0;r<5;r+=2) sommen.push({a:g[r][c],b:g[r+2][c],op:g[r+1][c]});
      const brug = sommen.some(s => typeof s.a==='number'&&typeof s.b==='number'&&heeftBrug(s.a,s.b,s.op));
      if (brugOptie==='zonder' && brug) continue;
      if (brugOptie==='met' && !brug) continue;
    }
    return g;
  }
  return null;
}

/* ═══════════════════════════════════════════════════════════════════════════
   VERMENIGVULDIGEN / GEMENGD (× en ÷)
   - Basiscellen altijd 1–10 (of 1–50 bij grote getallen)
   - maalOp: minstens één factor is een gekozen tafel, uitkomst ≤ maxVal
   - deelOp bij puur delen: deler exact een gekozen tafel, deeltal tafelproduct
   - deelOp bij gemengd: enkel deler exact een gekozen tafel (soepeler voor
     tussenresultaten die al berekend zijn via ×)
   - isTafelProduct: elke uitkomst deelbaar door een gekozen tafel × (1..10)
   ═══════════════════════════════════════════════════════════════════════════ */
function genereerMaalDeelGrid(cols, rows, bewerking, maalType, tafels) {
  const maxVal  = maalType === 'groot' ? 500 : 100;
  const maxBase = maalType === 'groot' ? 50  : 10;
  const MAX     = 5000;

  const inRange = v => Number.isInteger(v) && v >= 0 && v <= maxVal;

  const isTafelProduct = v => {
    if (!inRange(v)) return false;
    for (const t of tafels) {
      if (v % t === 0) { const k = v/t; if (k>=1 && k<=maxBase) return true; }
    }
    return false;
  };

  const maalOp = (a, b) => {
    const r = a * b;
    if (!inRange(r)) return null;
    // Minstens één factor moet een gekozen tafel zijn
    const tafelFactor = tafels.includes(a) ? a : tafels.includes(b) ? b : null;
    if (tafelFactor === null) return null;
    // De andere factor (de vermenigvuldiger) mag max maxBase zijn
    const andereFactor = tafelFactor === a ? b : a;
    if (andereFactor < 1 || andereFactor > maxBase) return null;
    return r;
  };

  // Bij puur vermenigvuldigen: strenge check op tafelproduct
  // Bij gemengd: soepelere check (tussenresultaten hoeven geen tafelproduct te zijn)
  // Deeltal moet een product zijn van de deler-tafel zelf (niet van een andere tafel)
  // bv. tafels=[2,5]: 50:5=10 ✓ (50=5×10), 50:2=25 ✗ (50 > 2×10)
  const isProductVanTafel = (a, t) => {
    if (a <= 0 || a % t !== 0) return false;
    const k = a / t;
    return k >= 1 && k <= 10;
  };

  const deelOpStreng = (a, b) => {
    if (b===0||a%b!==0) return null;
    const q = a/b;
    if (!inRange(q)) return null;
    if (!tafels.includes(b)) return null;
    if (!isProductVanTafel(a, b)) return null;  // deeltal moet product zijn van deler-tafel
    return q;
  };
  const deelOpSoepel = (a, b) => {
    if (b===0||a%b!==0) return null;
    const q = a/b;
    if (!inRange(q)) return null;
    if (!tafels.includes(b)) return null;
    if (!isProductVanTafel(a, b)) return null;  // zelfde regel bij gemengd
    return q;
  };

  const uitvoer = (a, b, sign, soepel=false) => {
    if (sign === 'x') return maalOp(a, b);
    return soepel ? deelOpSoepel(a, b) : deelOpStreng(a, b);
  };

  const fixSign = bewerking === 'maal' ? 'x' : null; // gemengd = null → random
  const rndSign = () => fixSign !== null ? fixSign : (rnd(0,1) ? 'x' : ':');
  const isGemengd = bewerking === 'gemengd';

  for (let att = 0; att < MAX; att++) {
    const grid = Array.from({length:rows}, () => Array(cols).fill(''));

    const opCells = cols === 5
      ? [[0,1],[2,1],[4,1],[1,0],[1,2],[1,4]]
      : [[0,1],[0,3],[2,1],[2,3],[4,1],[4,3],[6,1],[6,3],
         [1,0],[1,2],[1,4],[3,0],[3,2],[3,4],[5,0],[5,2],[5,4],[1,6],[3,6]];
    for (const [r,c] of opCells) grid[r][c] = rndSign();

    const eqCells = cols === 5
      ? [[0,3],[2,3],[4,3],[3,0],[3,2],[3,4]]
      : [[0,5],[2,5],[4,5],[6,5],[5,0],[5,2],[5,4],[5,6]];
    for (const [r,c] of eqCells) grid[r][c] = '=';

    const baseCells = cols === 5
      ? [[0,0],[0,2],[2,0],[2,2]]
      : [[0,0],[0,2],[0,4],[2,0],[2,2],[2,4],[4,0],[4,2],[4,4]];
    for (const [r,c] of baseCells) {
      grid[r][c] = rnd(1, maxBase);
      if (grid[r][c] === 0) grid[r][c] = 1;
    }

    const op = (a,b,sign) => uitvoer(a,b,sign,isGemengd);
    const triple = (a,b,c,s1,s2) => { const m=op(a,b,s1); return m===null?null:op(m,c,s2); };

    let d={}, ok=true;
    if (cols===5) {
      d.r0c4=op(grid[0][0],grid[0][2],grid[0][1]);
      d.r2c4=op(grid[2][0],grid[2][2],grid[2][1]);
      d.r4c0=op(grid[0][0],grid[2][0],grid[1][0]);
      d.r4c2=op(grid[0][2],grid[2][2],grid[1][2]);
      if(Object.values(d).some(v=>v===null))ok=false;
      else{d.r4c4_h=op(d.r4c0,d.r4c2,grid[4][1]); d.r4c4_v=op(d.r0c4,d.r2c4,grid[1][4]);}
    } else {
      d.r0c6=triple(grid[0][0],grid[0][2],grid[0][4],grid[0][1],grid[0][3]);
      d.r2c6=triple(grid[2][0],grid[2][2],grid[2][4],grid[2][1],grid[2][3]);
      d.r4c6=triple(grid[4][0],grid[4][2],grid[4][4],grid[4][1],grid[4][3]);
      d.r6c0=triple(grid[0][0],grid[2][0],grid[4][0],grid[1][0],grid[3][0]);
      d.r6c2=triple(grid[0][2],grid[2][2],grid[4][2],grid[1][2],grid[3][2]);
      d.r6c4=triple(grid[0][4],grid[2][4],grid[4][4],grid[1][4],grid[3][4]);
      if(Object.values(d).some(v=>v===null))ok=false;
      else{d.r6c6_h=triple(d.r6c0,d.r6c2,d.r6c4,grid[6][1],grid[6][3]); d.r6c6_v=triple(d.r0c6,d.r2c6,d.r4c6,grid[1][6],grid[3][6]);}
    }
    if(!ok) continue;

    const fH=cols===5?d.r4c4_h:d.r6c6_h, fV=cols===5?d.r4c4_v:d.r6c6_v;
    if(fH===null||fV===null||fH!==fV||!inRange(fH)) continue;

    const alleNrs=cols===5
      ?[grid[0][0],grid[0][2],d.r0c4,grid[2][0],grid[2][2],d.r2c4,d.r4c0,d.r4c2,fH]
      :[grid[0][0],grid[0][2],grid[0][4],d.r0c6,grid[2][0],grid[2][2],grid[2][4],d.r2c6,
        grid[4][0],grid[4][2],grid[4][4],d.r4c6,d.r6c0,d.r6c2,d.r6c4,fH];
    if(alleNrs.some(n=>!inRange(n))) continue;

    if(cols===5){
      grid[0][4]=d.r0c4;grid[2][4]=d.r2c4;grid[4][0]=d.r4c0;grid[4][2]=d.r4c2;grid[4][4]=fH;
    } else {
      grid[0][6]=d.r0c6;grid[2][6]=d.r2c6;grid[4][6]=d.r4c6;
      grid[6][0]=d.r6c0;grid[6][2]=d.r6c2;grid[6][4]=d.r6c4;grid[6][6]=fH;
    }
    return grid;
  }
  return null;
}

/* ═══════════════════════════════════════════════════════════════════════════
   DISPLAY GRID — welke cellen worden leeg gelaten?

   Regels (streng):
   - 5×5: elke rij/kolom heeft 3 getalcellen → max 1 verbergen per rij/kolom
   - 7×7: elke rij/kolom heeft 4 getalcellen → max 2 verbergen per rij/kolom
           (zodat altijd minstens 2 getallen zichtbaar blijven)
   - Totaal te verbergen: 4–5 bij 5×5, 5–7 bij 7×7
   ═══════════════════════════════════════════════════════════════════════════ */
function maakDisplayGrid(full, cols, rows) {
  const getalCellen = [];
  for (let r=0; r<rows; r+=2) for (let c=0; c<cols; c+=2) getalCellen.push([r,c]);

  const perRij = {}, perKol = {};
  for (const [r,c] of getalCellen) {
    if (!perRij[r]) perRij[r] = [];
    if (!perKol[c]) perKol[c] = [];
    perRij[r].push([r,c]);
    perKol[c].push([r,c]);
  }

  // Bij 5×5: 3 per rij/kolom → max 1 verbergen (2 zichtbaar)
  // Bij 7×7: 4 per rij/kolom → max 2 verbergen (2 zichtbaar)
  const maxVerbergenPerGroep = cols === 5 ? 1 : 2;
  const doel = cols === 5 ? rnd(4,5) : rnd(5,7);

  const kandidaten = [...getalCellen].sort(() => Math.random()-0.5);
  const verborgen = new Set();

  for (const [r,c] of kandidaten) {
    if (verborgen.size >= doel) break;

    const rijVerborgen = perRij[r].filter(([rr,cc]) => verborgen.has(`${rr},${cc}`)).length;
    const kolVerborgen = perKol[c].filter(([rr,cc]) => verborgen.has(`${rr},${cc}`)).length;

    if (rijVerborgen >= maxVerbergenPerGroep) continue;
    if (kolVerborgen >= maxVerbergenPerGroep) continue;

    verborgen.add(`${r},${c}`);
  }

  const display = full.map(row => [...row]);
  for (const key of verborgen) {
    const [r,c] = key.split(',').map(Number);
    display[r][c] = '___';
  }
  return display;
}

/* ═══════════════════════════════════════════════════════════════════════════
   TEKENEN
   gridData = de data om te tonen (full bij oplossing, display bij werkblad)
   displayData = altijd g.display — om te weten welke cellen lege hokjes zijn
   ═══════════════════════════════════════════════════════════════════════════ */
function tekenGrid(tCtx, gridData, displayData, xOffset, yOffset, vakB, vakH, cols, rows, oplossingModus) {
  for (let r=0; r<rows; r++) {
    for (let c=0; c<cols; c++) {
      const x = xOffset + c*vakB, y = yOffset + r*vakH;
      const val = gridData[r][c];
      const wasLeeg = displayData && displayData[r][c] === '___'; // was dit een leeg hokje?
      let bg = '#ffffff';
      if (val==='')    bg = '#2a2a2a';
      else if (val==='=')  bg = '#e8f0f8';
      else if (['+','-','x',':'].includes(val)) bg = '#eef4f8';
      else if (wasLeeg) bg = oplossingModus ? '#d4edda' : '#ffffff'; // groen bij oplossing
      tCtx.fillStyle = bg;
      tCtx.fillRect(x, y, vakB, vakH);
    }
  }

  tCtx.strokeStyle='#bccfdf'; tCtx.lineWidth=1.5;
  for (let i=0;i<=cols;i++){tCtx.beginPath();tCtx.moveTo(xOffset+i*vakB,yOffset);tCtx.lineTo(xOffset+i*vakB,yOffset+rows*vakH);tCtx.stroke();}
  for (let j=0;j<=rows;j++){tCtx.beginPath();tCtx.moveTo(xOffset,yOffset+j*vakH);tCtx.lineTo(xOffset+cols*vakB,yOffset+j*vakH);tCtx.stroke();}
  tCtx.strokeStyle='#7aaee0'; tCtx.lineWidth=2.5;
  tCtx.strokeRect(xOffset,yOffset,cols*vakB,rows*vakH);

  const fs = Math.min(vakH*0.48, 30);
  tCtx.textAlign='center'; tCtx.textBaseline='middle';
  for (let r=0;r<rows;r++) {
    for (let c=0;c<cols;c++) {
      const x=xOffset+c*vakB+vakB/2, y=yOffset+r*vakH+vakH/2;
      const val=gridData[r][c];
      const wasLeeg = displayData && displayData[r][c] === '___';
      if (val==='') continue; // zwart vakje
      if (!oplossingModus && wasLeeg) continue; // leeg hokje — leerling vult in
      if (val==='=') { tCtx.fillStyle='#4a6fa5'; tCtx.font=`700 ${fs}px "Segoe UI",Arial,sans-serif`; tCtx.fillText('=',x,y); continue; }
      if (['+','-','x',':'].includes(val)) {
        tCtx.fillStyle='#4a6fa5'; tCtx.font=`700 ${fs}px "Segoe UI",Arial,sans-serif`;
        tCtx.fillText(val==='x'?'×':val===':'?'÷':val,x,y); continue;
      }
      // Getal — groen bij oplossing als het een antwoord was
      tCtx.fillStyle = (oplossingModus && wasLeeg) ? '#177a4e' : '#1a2d40';
      tCtx.font=`600 ${fs}px "Segoe UI",Arial,sans-serif`;
      tCtx.fillText(String(val),x,y);
    }
  }
}

/* ═══════════════════════════════════════════════════════════════════════════
   LAYOUT
   ═══════════════════════════════════════════════════════════════════════════ */

    function tekenAntwoordKader(tCtx, ontbrekend, xOffset, yOffset, kadBreedte) {
  const getallen = [...ontbrekend].sort((a,b) => a-b); // gesorteerd
  const aantalPerRij = Math.ceil(getallen.length / 2);
  const vakB = Math.floor((kadBreedte - 20) / aantalPerRij);
  const vakH = 34;
  const kadH = vakH * 2 + 28;

  // Kader achtergrond
  tCtx.fillStyle = '#eaf3ff';
  tCtx.strokeStyle = '#7aaee0';
  tCtx.lineWidth = 2;
  tCtx.beginPath();
  tCtx.roundRect(xOffset, yOffset, kadBreedte, kadH, 8);
  tCtx.fill();
  tCtx.stroke();

  // Label
  tCtx.fillStyle = '#1a3352';
  tCtx.font = `600 13px "Segoe UI",Arial,sans-serif`;
  tCtx.textAlign = 'left';
  tCtx.textBaseline = 'top';
  tCtx.fillText('Getallen om in te vullen:', xOffset + 10, yOffset + 6);

  // Getallen in vakjes
  tCtx.textAlign = 'center';
  tCtx.textBaseline = 'middle';
  getallen.forEach((v, idx) => {
    const kolIdx = idx % aantalPerRij;
    const rijIdx = Math.floor(idx / aantalPerRij);
    const x = xOffset + 10 + kolIdx * vakB;
    const y = yOffset + 22 + rijIdx * (vakH + 2);

    tCtx.fillStyle = '#ffffff';
    tCtx.strokeStyle = '#a0c0e0';
    tCtx.lineWidth = 1;
    tCtx.beginPath();
    tCtx.roundRect(x, y, vakB - 4, vakH, 4);
    tCtx.fill();
    tCtx.stroke();

    tCtx.fillStyle = '#1a2d40';
    tCtx.font = `700 14px "Segoe UI",Arial,sans-serif`;
    tCtx.fillText(String(v), x + (vakB-4)/2, y + vakH/2);
  });

  return kadH + 10; // hoogte van het kader inclusief marge
}


    return {genereerPlusMinGrid,genereerMaalDeelGrid,maakDisplayGrid,tekenGrid,tekenAntwoordKader};
  })();
  /* ─── GENERATOR.JS ───────────────────────────────────────────────────────────
   Genereert de cijfers van een rekenpiramide.
   Een piramide heeft H rijen. De onderste rij heeft H vakjes, de top 1 vakje.
   Elk vakje boven = som (of product) van de twee vakjes eronder.

   Output: { rijen: [[..onderste..], ..., [top]], leeg: [[bool,..], ...] }
   Waarbij `leeg[r][i]` = true als dat vakje leeg getoond moet worden.
─────────────────────────────────────────────────────────────────────────── */

const Generator = (() => {

  // ── Hulpfuncties ─────────────────────────────────────────────────────────
  function randInt(min, max) {
    return Math.floor(Math.random() * (max - min + 1)) + min;
  }

  function heeftBrugBijOptellen(a, b) {
    // Tiental-overschrijding: eenheden van a + eenheden van b >= 10
    return ((a % 10) + (b % 10)) >= 10;
  }

  // Bereken volledige piramide vanuit onderste rij
  function bouwOpVanuitOnder(onderste, bewerking) {
    const rijen = [onderste.slice()];
    for (let r = 1; r < onderste.length; r++) {
      const vorige = rijen[r - 1];
      const nieuw = [];
      for (let i = 0; i < vorige.length - 1; i++) {
        if (bewerking === 'optellen') {
          nieuw.push(vorige[i] + vorige[i + 1]);
        } else {
          nieuw.push(vorige[i] * vorige[i + 1]);
        }
      }
      rijen.push(nieuw);
    }
    return rijen;
  }

  // ── Optelpiramide ────────────────────────────────────────────────────────
  function genereerOptelOnderste(hoogte, maxTop, brug) {
    // Probeer max 200 keer een geldige onderste rij
    for (let poging = 0; poging < 200; poging++) {
      const onderste = [];
      // Heuristiek: kies getallen klein genoeg dat top <= maxTop
      // Top wordt benaderend = som van onderste rij * binomiaalcoëfficiënten
      // Voor H rijen: coëfficiënten zijn C(H-1, i)
      // Som van coëfficiënten = 2^(H-1)
      // Dus gemiddelde getal in onderste rij ≈ maxTop / 2^(H-1)
      const gemiddeld = Math.max(1, Math.floor(maxTop / Math.pow(2, hoogte - 1)));
      const maxOnder = Math.max(2, gemiddeld * 2);

      for (let i = 0; i < hoogte; i++) {
        onderste.push(randInt(1, maxOnder));
      }

      const rijen = bouwOpVanuitOnder(onderste, 'optellen');
      const top = rijen[rijen.length - 1][0];

      // Check: top binnen bereik?
      if (top > maxTop) continue;
      if (top < 3) continue; // te kleine piramide

      // Check brug
      if (brug !== 'beide') {
        let heeftBrug = false;
        let heeftGeenBrug = false;
        for (let r = 0; r < rijen.length - 1; r++) {
          for (let i = 0; i < rijen[r].length - 1; i++) {
            if (heeftBrugBijOptellen(rijen[r][i], rijen[r][i + 1])) {
              heeftBrug = true;
            } else {
              heeftGeenBrug = true;
            }
          }
        }
        if (brug === 'zonder' && heeftBrug) continue;
        if (brug === 'met' && !heeftBrug) continue;
      }

      return rijen;
    }

    // Fallback: gewoon iets teruggeven
    const onderste = Array(hoogte).fill(0).map(() => randInt(1, 5));
    return bouwOpVanuitOnder(onderste, 'optellen');
  }

  // ── Vermenigvuldigpiramide ───────────────────────────────────────────────
  function genereerVermenigvuldigOnderste(hoogte, gekozenTafels) {
    // Voor vermenigvuldigen werkt enkel hoogte 2 of 3 redelijk.
    // Onderste rij: getallen uit gekozen tafels of klein (1-10)
    // Bij hoogte 3: producten worden snel groot, dus we kiezen kleine getallen.

    const tafels = gekozenTafels.length > 0 ? gekozenTafels : [2, 3, 4, 5];

    for (let poging = 0; poging < 100; poging++) {
      const onderste = [];
      for (let i = 0; i < hoogte; i++) {
        // Mix van tafels en kleine getallen
        if (Math.random() < 0.6) {
          onderste.push(tafels[randInt(0, tafels.length - 1)]);
        } else {
          onderste.push(randInt(2, 10));
        }
      }

      const rijen = bouwOpVanuitOnder(onderste, 'vermenigvuldigen');
      const top = rijen[rijen.length - 1][0];

      // Beperk topwaarde voor leesbaarheid
      const maxTop = hoogte === 2 ? 100 : 1000;
      if (top > maxTop) continue;
      if (top < 4) continue;

      return rijen;
    }

    // Fallback
    const onderste = Array(hoogte).fill(0).map(() => randInt(2, 5));
    return bouwOpVanuitOnder(onderste, 'vermenigvuldigen');
  }

  // ── Helper: kan piramide opgelost worden vanuit gegeven vakjes? ──────────
  // Een vakje kan opgelost worden als:
  //  - het al gegeven is, OF
  //  - beide vakjes eronder bekend zijn (optellen/vermenigvuldigen omhoog), OF
  //  - het vakje erboven én één buurvakje eronder bekend zijn (terugrekenen).
  // We simuleren iteratief tot er niets meer verandert.
  function isOplosbaar(rijen, gegeven, bewerking) {
    const hoogte = rijen.length;
    const bekend = gegeven.map(rij => rij.slice());
    let veranderd = true;

    while (veranderd) {
      veranderd = false;
      for (let r = 0; r < hoogte; r++) {
        for (let i = 0; i < rijen[r].length; i++) {
          if (bekend[r][i]) continue;

          // Probeer omhoog: dit vakje = som/product van twee vakjes eronder
          if (r > 0) {
            const linksOnder = bekend[r - 1][i];
            const rechtsOnder = bekend[r - 1][i + 1];
            if (linksOnder && rechtsOnder) {
              bekend[r][i] = true;
              veranderd = true;
              continue;
            }
          }

          // Probeer terugrekenen: vakje boven bekend + één buur eronder bekend
          if (r < hoogte - 1) {
            // Vakje boven (r+1, i-1) of (r+1, i) gebruikt dit vakje
            // Geval 1: vakje (r+1, i) bekend + buur (r, i+1) bekend
            if (i + 1 < rijen[r].length && bekend[r + 1][i] && bekend[r][i + 1]) {
              bekend[r][i] = true;
              veranderd = true;
              continue;
            }
            // Geval 2: vakje (r+1, i-1) bekend + buur (r, i-1) bekend
            if (i > 0 && bekend[r + 1][i - 1] && bekend[r][i - 1]) {
              bekend[r][i] = true;
              veranderd = true;
              continue;
            }
          }
        }
      }
    }

    // Alles bekend?
    for (let r = 0; r < hoogte; r++) {
      for (let i = 0; i < rijen[r].length; i++) {
        if (!bekend[r][i]) return false;
      }
    }
    return true;
  }

  // ── Tel totaal aantal vakjes ─────────────────────────────────────────────
  function totaalVakjes(rijen) {
    let n = 0;
    for (const rij of rijen) n += rij.length;
    return n;
  }

  // ── Bepaal welke vakjes leeg zijn ────────────────────────────────────────
  // Strategie: gebruik MINIMAAL aantal hints (= aantal rijen) zodat de
  // piramide nog net oplosbaar is. Verspreid die hints zo veel mogelijk
  // over verschillende rijen voor variatie.
  function bepaalLegeVakjes(rijen, type) {
    const hoogte = rijen.length;

    // Aantal hints per type:
    //  - makkelijk: hoogte + 2  (extra hints bovenop minimum)
    //  - gemengd:   hoogte + 1
    //  - moeilijk:  hoogte      (absolute minimum)
    let aantalHints;
    if (type === 'makkelijk') aantalHints = hoogte + 2;
    else if (type === 'moeilijk') aantalHints = hoogte;
    else aantalHints = hoogte + 1; // gemengd

    // Beperk: niet meer dan totaal aantal vakjes
    const totaal = totaalVakjes(rijen);
    if (aantalHints > totaal) aantalHints = totaal;

    // Probeer max 200 keer een geldige verdeling
    for (let poging = 0; poging < 200; poging++) {
      const gegeven = rijen.map(rij => rij.map(() => false));

      // Verzamel alle posities en shuffle
      const alle = [];
      for (let r = 0; r < hoogte; r++) {
        for (let i = 0; i < rijen[r].length; i++) {
          alle.push([r, i]);
        }
      }
      // Fisher-Yates shuffle
      for (let k = alle.length - 1; k > 0; k--) {
        const j = randInt(0, k);
        [alle[k], alle[j]] = [alle[j], alle[k]];
      }

      // Strategie: kies eerst per rij 1 willekeurige hint (zorgt voor verspreiding),
      // dan vul aan tot het gewenste aantal hints bereikt is.
      // Bij makkelijk: garandeer dat de onderste rij meer hints krijgt.

      if (type === 'makkelijk') {
        // Onderste rij: minstens 2 hints (of hele rij als die kort is)
        const onderIndices = [];
        for (let i = 0; i < rijen[0].length; i++) onderIndices.push(i);
        // shuffle
        for (let k = onderIndices.length - 1; k > 0; k--) {
          const j = randInt(0, k);
          [onderIndices[k], onderIndices[j]] = [onderIndices[j], onderIndices[k]];
        }
        const aantalOnder = Math.min(2, rijen[0].length);
        for (let k = 0; k < aantalOnder; k++) {
          gegeven[0][onderIndices[k]] = true;
        }
      } else {
        // Gemengd/moeilijk: 1 hint per rij om verspreid te zijn
        for (let r = 0; r < hoogte; r++) {
          if (rijen[r].length === 0) continue;
          const i = randInt(0, rijen[r].length - 1);
          gegeven[r][i] = true;
        }
      }

      // Tel huidige
      let huidig = 0;
      for (let r = 0; r < hoogte; r++) for (let i = 0; i < rijen[r].length; i++) if (gegeven[r][i]) huidig++;

      // Aanvullen tot gewenst aantal
      const restanten = alle.filter(([r, i]) => !gegeven[r][i]);
      for (const [r, i] of restanten) {
        if (huidig >= aantalHints) break;
        gegeven[r][i] = true;
        huidig++;
      }

      // Check oplosbaarheid
      if (isOplosbaar(rijen, gegeven, 'optellen')) {
        const leeg = gegeven.map(rij => rij.map(v => !v));
        return leeg;
      }
    }

    // Fallback: onderste rij volledig + top zichtbaar (klassiek, altijd oplosbaar)
    const leeg = rijen.map(rij => rij.map(() => true));
    for (let i = 0; i < rijen[0].length; i++) leeg[0][i] = false;
    return leeg;
  }

  // ── Publieke API ─────────────────────────────────────────────────────────
  function genereerOptelPiramide(settings) {
    const rijen = genereerOptelOnderste(settings.hoogte, settings.maxTop, settings.brug);
    const leeg = bepaalLegeVakjes(rijen, settings.type);
    return { rijen, leeg, bewerking: 'optellen' };
  }

  function genereerVermenigvuldigPiramide(settings) {
    const rijen = genereerVermenigvuldigOnderste(settings.hoogte, settings.tafels);
    const leeg = bepaalLegeVakjes(rijen, settings.type);
    return { rijen, leeg, bewerking: 'vermenigvuldigen' };
  }

  function genereerSet(settings) {
    const piramides = [];
    for (let i = 0; i < settings.aantal; i++) {
      if (settings.bewerking === 'optellen') {
        piramides.push(genereerOptelPiramide(settings));
      } else {
        piramides.push(genereerVermenigvuldigPiramide(settings));
      }
    }
    return piramides;
  }

  return {
    genereerSet,
    genereerOptelPiramide,
    genereerVermenigvuldigPiramide
  };

})();

  /* ─── PREVIEW.JS ─────────────────────────────────────────────────────────────
   Rendert de piramides als HTML in #previewContainer
─────────────────────────────────────────────────────────────────────────── */

const Preview = (() => {

  function renderPiramide(piramide, nr, toonOplossing) {
    const wrap = document.createElement('div');
    wrap.className = 'piramide-wrap';

    const nrLabel = document.createElement('div');
    nrLabel.className = 'piramide-nr';
    nrLabel.textContent = `Piramide ${nr}`;
    wrap.appendChild(nrLabel);

    const piramideEl = document.createElement('div');
    piramideEl.className = 'rekenpiramide';

    // Piramides van boven naar onder tekenen (top eerst)
    for (let r = piramide.rijen.length - 1; r >= 0; r--) {
      const rijEl = document.createElement('div');
      rijEl.className = 'piramide-rij';

      for (let i = 0; i < piramide.rijen[r].length; i++) {
        const vak = document.createElement('div');
        vak.className = 'piramide-vak';

        const isLeeg = piramide.leeg[r][i];

        if (isLeeg && !toonOplossing) {
          vak.classList.add('leeg');
          vak.textContent = '';
        } else if (isLeeg && toonOplossing) {
          vak.classList.add('oplossing');
          vak.textContent = piramide.rijen[r][i];
        } else {
          vak.textContent = piramide.rijen[r][i];
        }

        rijEl.appendChild(vak);
      }

      piramideEl.appendChild(rijEl);
    }

    wrap.appendChild(piramideEl);
    return wrap;
  }

  function render(piramides, toonOplossing) {
    const container = document.getElementById('previewContainer');
    container.innerHTML = '';

    piramides.forEach((p, idx) => {
      container.appendChild(renderPiramide(p, idx + 1, toonOplossing));
    });
  }

  return { renderPiramide };

})();

  function tekenPad(ctx,grid){
    const canvas=ctx.canvas,CELL_SIZE=40,GRID_ROWS=15,GRID_COLS=20,bewerkModus=false;
    const origineleWaarden=new Map(),verwijderdeVakjes=new Map();
    function drawPathTemplateOnCanvas(grid) {
  if (!ctx || !grid) return;
  ctx.clearRect(0,0,canvas.width,canvas.height);
  for (let r=0;r<GRID_ROWS;r++){
    for (let c=0;c<GRID_COLS;c++){
      const cell=grid[r][c];
      if (cell!==null){
        const x=cell.col*CELL_SIZE, y=cell.row*CELL_SIZE;
        const origW = origineleWaarden.get(`${r},${c}`) || cell.value;
        const isVerwijderd = verwijderdeVakjes.has(`${r},${c}`);
        const klikbaar = bewerkModus && !isOperator(origW);
        ctx.fillStyle = klikbaar ? '#fff8e6' : '#FFF';
        ctx.fillRect(x,y,CELL_SIZE,CELL_SIZE);
        if(klikbaar){ ctx.strokeStyle='#e67e00'; ctx.lineWidth=2; }
        else { ctx.strokeStyle='#000'; ctx.lineWidth=1; }
        ctx.strokeRect(x,y,CELL_SIZE,CELL_SIZE);
        if (cell.value && !isVerwijderd){
          ctx.fillStyle = klikbaar ? '#c05000' : '#000';
          ctx.font=`bold ${CELL_SIZE*0.5}px Arial`;
          ctx.textAlign="center"; ctx.textBaseline="middle";
          ctx.fillText(cell.value,x+CELL_SIZE/2,y+CELL_SIZE/2);
        }
      }
    }
  }
}


    drawPathTemplateOnCanvas(grid);
  }
  return {cirkel,rooster,vierkant,piramide:Generator,preview:Preview,tekenPad,wegHtml:"<!DOCTYPE html>\r\n<html lang=\"nl\">\r\n<head><base href=\"/rekenweg/\">\r\n  <meta charset=\"UTF-8\" />\r\n  <meta name=\"viewport\" content=\"width=device-width, initial-scale=1.0\" />\r\n  <title>Rekenweg Template Maker</title>\r\n  <link rel=\"stylesheet\" href=\"/rekenweg/rekenweg.css\" />\r\n  \r\n<style>.app-header-left button:first-child,#downloadPdfBtn,#downloadPngBtn{display:none!important} #mainCanvas{max-width:100%;height:auto}</style></head>\r\n<body>\r\n<div class=\"app-shell\">\r\n\r\n  <header class=\"app-header\">\r\n    <div class=\"app-header-left\">\r\n      <button type=\"button\" class=\"back-btn\" onclick=\"window.location.href='../index.html'\">← Keuzemenu</button>\r\n      <button id=\"newPathBtn\" type=\"button\" class=\"back-btn\" style=\"display:none;\">↩ Nieuwe Rekenweg</button>\r\n    </div>\r\n    <div class=\"app-header-center\">\r\n      <h1>Rekenweg Template Maker</h1>\r\n      <p>Teken een pad en vul de vakjes in om een rekenweg te maken.</p>\r\n    </div>\r\n    <div class=\"app-header-right\">\r\n      <button id=\"bewerkBtn\" type=\"button\" class=\"bewerk-btn\" style=\"display:none;\">✏️ Vakjes leegmaken</button>\r\n      <button id=\"klaarBtn\" type=\"button\" class=\"klaar-btn\" style=\"display:none;\">✓ Klaar</button>\r\n      <button id=\"downloadPngBtn\" type=\"button\" class=\"secondary-btn\" style=\"display:none;\">↓ PNG</button>\r\n      <button id=\"downloadPdfBtn\" type=\"button\" class=\"primary-btn\" style=\"display:none;\">↓ PDF werkblad</button>\r\n    </div>\r\n  </header>\r\n\r\n  <!-- Meldingen buiten left-panel zodat ze zichtbaar blijven als left-panel verborgen wordt -->\r\n  <div id=\"meldingContainer\" class=\"melding-bar\"></div>\r\n\r\n  <main class=\"app-main\" id=\"main-content\">\r\n\r\n    <!-- LINKER PANEEL -->\r\n    <aside class=\"settings-panel\" id=\"left-panel\">\r\n      <div class=\"panel-top-row\">\r\n        <h2>Instellingen</h2>\r\n        <button type=\"button\" id=\"uitlegBtn\" class=\"uitleg-btn\">\r\n          <svg width=\"14\" height=\"14\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.2\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><circle cx=\"12\" cy=\"12\" r=\"10\"/><line x1=\"12\" y1=\"8\" x2=\"12\" y2=\"12\"/><line x1=\"12\" y1=\"16\" x2=\"12.01\" y2=\"16\"/></svg>\r\n          Uitleg\r\n        </button>\r\n      </div>\r\n\r\n      <div class=\"setting-card\">\r\n        <div class=\"setting-card-header\"><h3>🌿 Actieve tak</h3></div>\r\n        <div class=\"setting-card-body\">\r\n          <div class=\"form-row\">\r\n            <span class=\"form-label\">Tak (letter):</span>\r\n            <select class=\"cfg-select\" id=\"branchLetter\">\r\n              <option value=\"A\">A</option><option value=\"B\">B</option><option value=\"C\">C</option>\r\n              <option value=\"D\">D</option><option value=\"E\">E</option><option value=\"F\">F</option>\r\n              <option value=\"G\">G</option><option value=\"H\">H</option><option value=\"I\">I</option>\r\n              <option value=\"J\">J</option><option value=\"K\">K</option><option value=\"L\">L</option>\r\n              <option value=\"M\">M</option><option value=\"N\">N</option><option value=\"O\">O</option>\r\n              <option value=\"P\">P</option><option value=\"Q\">Q</option><option value=\"R\">R</option>\r\n              <option value=\"S\">S</option><option value=\"T\">T</option><option value=\"U\">U</option>\r\n              <option value=\"V\">V</option><option value=\"W\">W</option><option value=\"X\">X</option>\r\n              <option value=\"Y\">Y</option><option value=\"Z\">Z</option>\r\n            </select>\r\n          </div>\r\n        </div>\r\n      </div>\r\n\r\n      <div class=\"setting-card\">\r\n        <div class=\"setting-card-header\"><h3>🖊️ Acties</h3></div>\r\n        <div class=\"setting-card-body\">\r\n          <button id=\"undoLastCellBtn\" type=\"button\" class=\"secondary-btn\" style=\"width:100%;\">↩ Laatste vakje wissen</button>\r\n          <button id=\"clearPathBtn\" type=\"button\" class=\"danger-btn\" style=\"width:100%;\">✕ Alles wissen</button>\r\n          <button id=\"showMyPathBtn\" type=\"button\" class=\"primary-btn\" style=\"width:100%;\">▶ Toon mijn pad</button>\r\n        </div>\r\n      </div>\r\n\r\n      <div class=\"setting-card\">\r\n        <div class=\"setting-card-header\"><h3>📷 Voorbeeld</h3></div>\r\n        <div class=\"setting-card-body\" style=\"padding:8px;\">\r\n          <img id=\"drawing-example-img\" src=\"../start_afbeeldingen/voorbeeld_pad.png\" alt=\"Voorbeeld pad\" style=\"width:100%; height:auto; display:block; border-radius:8px;\">\r\n          <img id=\"template-example-img\" src=\"../start_afbeeldingen/voorbeeld_rekenweg.png\" alt=\"Voorbeeld rekenweg\" style=\"width:100%; height:auto; display:none; border-radius:8px;\">\r\n        </div>\r\n      </div>\r\n\r\n    </aside>\r\n\r\n    <!-- CANVAS PANEEL -->\r\n    <section class=\"preview-panel\">\r\n      <div class=\"preview-card\">\r\n        <div class=\"preview-card-header\">\r\n          <div>\r\n            <h2 id=\"canvasTitle\">Rekenweg</h2>\r\n            <p id=\"edit-instructions\" style=\"display:none; margin:4px 0 0; font-style:italic; color:var(--primary); font-size:0.88rem;\">\r\n              Klik op een vakje en typ een getal of bewerkingsteken. Klaar? Download je rekenweg rechtsboven.\r\n            </p>\r\n          </div>\r\n        </div>\r\n\r\n        <!-- BEWERKBALK (visuele hint tijdens bewerkingsmodus) -->\r\n        <div id=\"bewerkBalk\" style=\"display:none; align-items:center; gap:10px; padding:10px 20px; background:#fff4e6; border-top:1.5px solid #f5c97a; font-size:0.88rem; color:#7a4500; font-weight:600;\">\r\n          <span style=\"font-size:1.1rem;\">✏️</span>\r\n          <span>Bewerkingsmodus actief — klik op een getal om het leeg te maken. Klik nogmaals om te herstellen. Gebruik de knoppen rechtsboven om te stoppen.</span>\r\n        </div>\r\n\r\n<div class=\"preview-card-body\">\r\n          <div class=\"canvas-frame\" id=\"drawingCanvasContainer\">\r\n            <canvas id=\"mainCanvas\"></canvas>\r\n          </div>\r\n        </div>\r\n      </div>\r\n    </section>\r\n\r\n  </main>\r\n</div>\r\n\r\n\r\n<!-- UITLEG MODAL -->\r\n<div id=\"uitlegModal\" class=\"modal-overlay\" style=\"display:none;\" onclick=\"if(event.target===this)document.getElementById('uitlegModal').style.display='none'\">\r\n  <div class=\"modal-box\">\r\n    <div class=\"modal-header\">\r\n      <h2>Hoe werkt de Rekenweg Template Maker?</h2>\r\n      <button id=\"uitlegModalSluit\" class=\"modal-close-btn\" title=\"Sluiten\" onclick=\"document.getElementById('uitlegModal').style.display='none'\">\r\n        <svg width=\"20\" height=\"20\" viewBox=\"0 0 24 24\" fill=\"none\" stroke=\"currentColor\" stroke-width=\"2.5\" stroke-linecap=\"round\" stroke-linejoin=\"round\"><line x1=\"18\" y1=\"6\" x2=\"6\" y2=\"18\"/><line x1=\"6\" y1=\"6\" x2=\"18\" y2=\"18\"/></svg>\r\n      </button>\r\n    </div>\r\n    <div class=\"modal-body\">\r\n\r\n      <div class=\"info-section\">\r\n        <h3>✏️ Stap 1 — Teken je pad</h3>\r\n        <p>Sleep met de muis over het raster om een pad te tekenen. Elk vakje dat je aansleept wordt deel van de rekenweg. Je ziet de letter van de actieve tak in elk vakje staan.</p>\r\n        <p style=\"margin-top:6px;\">Elke tak heeft een maximaal aantal vakjes. Als de tak vol is, gaat de generator automatisch naar de volgende letter (A → B → C …).</p>\r\n      </div>\r\n\r\n      <div class=\"info-section\">\r\n        <h3>🌿 Takken</h3>\r\n        <p>Een rekenweg bestaat uit <strong>takken</strong> — aaneengesloten stukken van het pad. Tak A heeft 5 vakjes, de andere takken hebben elk 4 vakjes. Je kiest zelf de actieve tak via het dropdown-menu.</p>\r\n        <ul>\r\n          <li><strong>↩ Laatste vakje wissen</strong> — verwijdert het laatste getekende vakje.</li>\r\n          <li><strong>✕ Alles wissen</strong> — begint helemaal opnieuw.</li>\r\n        </ul>\r\n      </div>\r\n\r\n      <div class=\"info-section\">\r\n        <h3>▶ Toon mijn pad</h3>\r\n        <p>Als je tevreden bent met de vorm van je pad, klik je op <strong>▶ Toon mijn pad</strong>. Het gekleurde tekenraster verdwijnt en je ziet lege witte vakjes — klaar om in te vullen.</p>\r\n      </div>\r\n\r\n      <div class=\"info-section\">\r\n        <h3>🔢 Getallen en bewerkingstekens invullen</h3>\r\n        <p>Klik op een vakje en typ een getal of bewerkingsteken (<strong>+  −  x  :  =</strong>). Navigeer met de pijltjestoetsen of spatiebalk naar het volgende vakje. Druk Enter om te bevestigen.</p>\r\n        <p style=\"margin-top:6px; padding:7px 10px; background:#eaf3ff; border-radius:8px; font-size:0.85rem;\">💡 Tip: zorg dat elke leesbare rij of kolom een volledige som vormt, bv. <em>7 + 5 = 12</em>.</p>\r\n      </div>\r\n\r\n      <div class=\"info-section\">\r\n        <h3>✏️ Vakjes leegmaken voor de leerling</h3>\r\n        <p>Na het invullen verschijnt de knop <strong>✏️ Vakjes leegmaken</strong>. Klik erop om de bewerkingsmodus te starten:</p>\r\n        <ul>\r\n          <li>Vakjes met een <strong>oranje rand</strong> zijn klikbaar (alleen getallen, geen operators).</li>\r\n          <li>Klik op een getal om het <strong>leeg te maken</strong> — de leerling moet het dan invullen.</li>\r\n          <li>Klik nogmaals op hetzelfde vakje om het getal te <strong>herstellen</strong>.</li>\r\n          <li>Klik <strong>✓ Klaar</strong> als je klaar bent met aanpassen.</li>\r\n        </ul>\r\n      </div>\r\n\r\n      <div class=\"info-section\">\r\n        <h3>📄 Downloaden</h3>\r\n        <ul>\r\n          <li><strong>↓ PDF werkblad</strong> — genereert een A4 PDF met naam- en datumlijn, de titel \"Rekenweg\", de opdrachtzin \"Los op.\" en de rekenweg netjes gecentreerd. Onderaan staat de voettekst van Juf Zisa.</li>\r\n          <li><strong>↓ PNG</strong> — downloadt het canvas als afbeelding, handig om in een eigen document te plakken.</li>\r\n        </ul>\r\n      </div>\r\n\r\n      <div class=\"info-section\">\r\n        <h3>↩ Nieuwe Rekenweg</h3>\r\n        <p>Via de knop <strong>↩ Nieuwe Rekenweg</strong> in de header keer je terug naar het tekenraster en begin je opnieuw. Alle ingevulde getallen gaan verloren.</p>\r\n      </div>\r\n\r\n    </div>\r\n    <div class=\"modal-footer\">\r\n      <button class=\"primary-btn\" onclick=\"document.getElementById('uitlegModal').style.display='none'\">Sluiten</button>\r\n    </div>\r\n  </div>\r\n</div>\r\n\r\n<script>\r\n  document.getElementById('uitlegBtn').addEventListener('click', function(){\r\n    document.getElementById('uitlegModal').style.display = 'flex';\r\n  });\r\n</script>\r\n\r\n<script>// DEFINITIEVE VERSIE - 3 september 2025\r\n// Fix: typvakje correct in vak (schaal + scroll) en behoud van alle bestaande functionaliteit\r\n\r\n// Globale variabelen\r\nconst CELL_SIZE = 40; // Grootte van een cel in pixels\r\nconst GRID_COLS = 20; // Aantal kolommen\r\nconst GRID_ROWS = 15; // Aantal rijen\r\n\r\nlet canvas; // Canvas element\r\nlet ctx; // 2D rendering context\r\n\r\nlet isDrawing = false; // Vlag voor tekenen\r\nlet currentDrawnPath = []; // [{row, col, branchLetter}, ...]\r\nlet lastDrawnCell = null; // Laatste cel voor adjacency-check\r\nlet currentViewMode = 'drawing'; // 'drawing' | 'template-canvas'\r\nlet currentTemplateGrid = null; // Grid met lege/vulling-vakjes\r\nlet currentTemplateData = []; // Tekstuele data van slots\r\n\r\n// Variabelen voor toetsenbordnavigatie\r\nlet editedCell = null;\r\n\r\n// Bewerkingsmodus\r\nlet bewerkModus = false;\r\nlet verwijderdeVakjes = new Map();\r\nlet origineleWaarden  = new Map();\r\n\r\n// Regels voor takken\r\nconst branchRules = {\r\n  'A': { count: 5, next: 'B' }, 'B': { count: 4, next: 'C' }, 'C': { count: 4, next: 'D' },\r\n  'D': { count: 4, next: 'E' }, 'E': { count: 4, next: 'F' }, 'F': { count: 4, next: 'G' },\r\n  'G': { count: 4, next: 'H' }, 'H': { count: 4, next: 'I' }, 'I': { count: 4, next: 'J' },\r\n  'J': { count: 4, next: 'K' }, 'K': { count: 4, next: 'L' }, 'L': { count: 4, next: 'M' },\r\n  'M': { count: 4, next: 'N' }, 'N': { count: 4, next: 'O' }, 'O': { count: 4, next: 'P' },\r\n  'P': { count: 4, next: 'Q' }, 'Q': { count: 4, next: 'R' }, 'R': { count: 4, next: 'S' },\r\n  'S': { count: 4, next: 'T' }, 'T': { count: 4, next: 'U' }, 'U': { count: 4, next: 'V' },\r\n  'V': { count: 4, next: 'W' }, 'W': { count: 4, next: 'X' }, 'X': { count: 4, next: 'Y' },\r\n  'Y': { count: 4, next: 'Z' }, 'Z': { count: 4, next: null }\r\n};\r\n\r\nconst branchLettersOrder = Object.keys(branchRules);\r\nlet activeBranchIndex = 0;\r\nlet activeBranchLetter = branchLettersOrder[activeBranchIndex];\r\n\r\n// --- HELPER FUNCTIES ---\r\nfunction getBranchColor(letter) {\r\n  const colors = {\r\n    'A': '#FF6347','B': '#4682B4','C': '#32CD32','D': '#FFD700','E': '#9370DB','F': '#FFA500',\r\n    'G': '#FF69B4','H': '#8A2BE2','I': '#00CED1','J': '#A0522D','K': '#48D1CC','L': '#7FFF00',\r\n    'M': '#DA70D6','N': '#FF4500','O': '#20B2AA','P': '#B22222','Q': '#DDA0DD','R': '#4169E1',\r\n    'S': '#BDB76B','T': '#008080','U': '#CD5C5C','V': '#F08080','W': '#40E0D0','X': '#9ACD32',\r\n    'Y': '#8B008B','Z': '#8FBC8F'\r\n  };\r\n  return colors[letter] || '#808080';\r\n}\r\n\r\nfunction orderBranchCells(cellsInBranch) {\r\n  if (cellsInBranch.length === 0) return [];\r\n  if (cellsInBranch.length === 1) return [cellsInBranch[0]];\r\n  const cellSet = new Set(cellsInBranch.map(c => `${c.row},${c.col}`));\r\n  const map = new Map(cellsInBranch.map(c => [`${c.row},${c.col}`, c]));\r\n  let starts = [];\r\n  for (const cell of cellsInBranch) {\r\n    let n = 0;\r\n    const neigh = [\r\n      {r: cell.row - 1, c: cell.col}, {r: cell.row + 1, c: cell.col},\r\n      {r: cell.row, c: cell.col - 1}, {r: cell.row, c: cell.col + 1}\r\n    ];\r\n    for (const nb of neigh) if (cellSet.has(`${nb.r},${nb.c}`)) n++;\r\n    if (n <= 1) starts.push(cell);\r\n  }\r\n  if (starts.length === 0 && cellsInBranch.length > 1) {\r\n    starts.push(cellsInBranch.sort((a,b)=>a.row-b.row || a.col-b.col)[0]);\r\n  } else if (starts.length > 2) {\r\n    return null;\r\n  }\r\n  const ordered = [];\r\n  const visited = new Set();\r\n  let cur = starts[0];\r\n  while (cur && !visited.has(`${cur.row},${cur.col}`)) {\r\n    ordered.push(cur);\r\n    visited.add(`${cur.row},${cur.col}`);\r\n    let next = null;\r\n    const neigh = [\r\n      {r: cur.row - 1, c: cur.col}, {r: cur.row + 1, c: cur.col},\r\n      {r: cur.row, c: cur.col - 1}, {r: cur.row, c: cur.col + 1}\r\n    ];\r\n    for (const nb of neigh) {\r\n      const key = `${nb.r},${nb.c}`;\r\n      if (cellSet.has(key) && !visited.has(key)) { next = map.get(key); break; }\r\n    }\r\n    cur = next;\r\n  }\r\n  if (ordered.length !== cellsInBranch.length) return null;\r\n  return ordered;\r\n}\r\n\r\nfunction createPathTemplateGrid(pathsByBranch) {\r\n  let grid = Array(GRID_ROWS).fill(null).map(()=>Array(GRID_COLS).fill(null));\r\n  currentTemplateData = [];\r\n  const letters = Object.keys(pathsByBranch)\r\n    .sort((a,b)=>branchLettersOrder.indexOf(a)-branchLettersOrder.indexOf(b));\r\n  let slot = 0;\r\n  for (const L of letters) {\r\n    const path = pathsByBranch[L];\r\n    if (!path || path.length < 1) continue;\r\n    currentTemplateData.push({ type:'header', branchLetter:L, count:path.length });\r\n    for (const cell of path) {\r\n      if (grid[cell.row][cell.col] !== null) continue;\r\n      slot++;\r\n      grid[cell.row][cell.col] = { type:'empty_slot', value:'', row:cell.row, col:cell.col, branchLetter:L, slotNumber:slot };\r\n      currentTemplateData.push(grid[cell.row][cell.col]);\r\n    }\r\n  }\r\n  if (slot === 0) return null;\r\n  return grid;\r\n}\r\n\r\nfunction drawGrid() {\r\n  ctx.strokeStyle = \"#DDD\"; ctx.lineWidth = 1;\r\n  for (let i=0;i<=GRID_COLS;i++){ ctx.beginPath(); ctx.moveTo(i*CELL_SIZE,0); ctx.lineTo(i*CELL_SIZE,canvas.height); ctx.stroke(); }\r\n  for (let i=0;i<=GRID_ROWS;i++){ ctx.beginPath(); ctx.moveTo(0,i*CELL_SIZE); ctx.lineTo(canvas.width,i*CELL_SIZE); ctx.stroke(); }\r\n}\r\n\r\nfunction drawDrawnPath() {\r\n  ctx.clearRect(0,0,canvas.width,canvas.height);\r\n  drawGrid();\r\n  currentDrawnPath.forEach(cell=>{\r\n    ctx.fillStyle=getBranchColor(cell.branchLetter);\r\n    ctx.fillRect(cell.col*CELL_SIZE,cell.row*CELL_SIZE,CELL_SIZE,CELL_SIZE);\r\n    ctx.strokeStyle=\"#000\"; ctx.lineWidth=1;\r\n    ctx.strokeRect(cell.col*CELL_SIZE,cell.row*CELL_SIZE,CELL_SIZE,CELL_SIZE);\r\n    ctx.fillStyle=\"#FFF\"; ctx.font=`bold ${CELL_SIZE*0.6}px Arial`;\r\n    ctx.textAlign=\"center\"; ctx.textBaseline=\"middle\";\r\n    ctx.fillText(cell.branchLetter,cell.col*CELL_SIZE+CELL_SIZE/2,cell.row*CELL_SIZE+CELL_SIZE/2);\r\n  });\r\n}\r\n\r\nfunction isOperator(v){ return ['=','+','-','x',':'].includes(v); }\r\n\r\nfunction drawPathTemplateOnCanvas(grid) {\r\n  if (!ctx || !grid) return;\r\n  ctx.clearRect(0,0,canvas.width,canvas.height);\r\n  for (let r=0;r<GRID_ROWS;r++){\r\n    for (let c=0;c<GRID_COLS;c++){\r\n      const cell=grid[r][c];\r\n      if (cell!==null){\r\n        const x=cell.col*CELL_SIZE, y=cell.row*CELL_SIZE;\r\n        const origW = origineleWaarden.get(`${r},${c}`) || cell.value;\r\n        const isVerwijderd = verwijderdeVakjes.has(`${r},${c}`);\r\n        const klikbaar = bewerkModus && !isOperator(origW);\r\n        ctx.fillStyle = klikbaar ? '#fff8e6' : '#FFF';\r\n        ctx.fillRect(x,y,CELL_SIZE,CELL_SIZE);\r\n        if(klikbaar){ ctx.strokeStyle='#e67e00'; ctx.lineWidth=2; }\r\n        else { ctx.strokeStyle='#000'; ctx.lineWidth=1; }\r\n        ctx.strokeRect(x,y,CELL_SIZE,CELL_SIZE);\r\n        if (cell.value && !isVerwijderd){\r\n          ctx.fillStyle = klikbaar ? '#c05000' : '#000';\r\n          ctx.font=`bold ${CELL_SIZE*0.5}px Arial`;\r\n          ctx.textAlign=\"center\"; ctx.textBaseline=\"middle\";\r\n          ctx.fillText(cell.value,x+CELL_SIZE/2,y+CELL_SIZE/2);\r\n        }\r\n      }\r\n    }\r\n  }\r\n}\r\n\r\nfunction saveCellValue(cellData, value) {\r\n  if (!cellData) return;\r\n  if (currentTemplateGrid[cellData.row][cellData.col]) {\r\n    currentTemplateGrid[cellData.row][cellData.col].value = value;\r\n  }\r\n  const item = currentTemplateData.find(i=>i.type==='empty_slot' && i.row===cellData.row && i.col===cellData.col);\r\n  if (item) item.value=value;\r\n  // Sla originele waarden op\r\n  origineleWaarden = new Map();\r\n  for(let r=0;r<GRID_ROWS;r++)\r\n    for(let c=0;c<GRID_COLS;c++)\r\n      if(currentTemplateGrid[r][c]) origineleWaarden.set(`${r},${c}`, currentTemplateGrid[r][c].value);\r\n  // Toon bewerkknop in header\r\n  const _bwBtn2 = document.getElementById('bewerkBtn');\r\n  if(_bwBtn2) _bwBtn2.style.display='inline-flex';\r\n  drawPathTemplateOnCanvas(currentTemplateGrid);\r\n}\r\n\r\nfunction removeCurrentInput() {\r\n  if (editedCell && editedCell.inputElement) {\r\n    try {\r\n      document.body.removeChild(editedCell.inputElement);\r\n    } catch (e) {\r\n      if (e.name !== 'NotFoundError') {\r\n        throw e;\r\n      }\r\n    }\r\n    editedCell = null;\r\n  }\r\n}\r\n\r\n// --------- BELANGRIJKE FIX: typvakje correct positioneren (schaal + scroll) ---------\r\nfunction createInputForCell(cellData) {\r\n  removeCurrentInput();\r\n  if (!cellData || cellData.type !== 'empty_slot') return;\r\n\r\n  const input = document.createElement('input');\r\n  input.type = 'text';\r\n  input.value = cellData.value || '';\r\n\r\n  // Basisstijl – exacte grootte/positie zetten we in reposition()\r\n  input.style.position = 'absolute';\r\n  input.style.border = '2px solid blue';\r\n  input.style.textAlign = 'center';\r\n  input.style.boxSizing = 'border-box';\r\n  input.style.fontWeight = 'bold';\r\n  input.style.background = 'white';\r\n  input.style.zIndex = '9999';\r\n\r\n  // Navigatie tussen lege vakjes met pijltjes/space\r\n  input.addEventListener('keydown', (e) => {\r\n    const navKeys = ['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', ' '];\r\n    if (!navKeys.includes(e.key)) return;\r\n    e.preventDefault();\r\n    const { row, col } = editedCell.cellData;\r\n    let targetRow = row, targetCol = col;\r\n    if (e.key === 'ArrowUp') targetRow--;\r\n    else if (e.key === 'ArrowDown') targetRow++;\r\n    else if (e.key === 'ArrowLeft') targetCol--;\r\n    else if (e.key === 'ArrowRight' || e.key === ' ') targetCol++;\r\n    const targetCell = currentTemplateData.find(cell =>\r\n      cell.type === 'empty_slot' && cell.row === targetRow && cell.col === targetCol\r\n    );\r\n    if (targetCell) {\r\n      saveCellValue(editedCell.cellData, input.value);\r\n      createInputForCell(targetCell);\r\n    }\r\n  });\r\n\r\n  input.addEventListener('blur', () => { saveCellValue(cellData, input.value); removeCurrentInput(); });\r\n  input.addEventListener('keypress', (e) => {\r\n    if (e.key === 'Enter') { saveCellValue(cellData, input.value); removeCurrentInput(); }\r\n  });\r\n\r\n  // Positie & grootte corrigeren voor responsieve schaal + scroll\r\n  const reposition = () => {\r\n    const rect = canvas.getBoundingClientRect();\r\n    const scaleX = rect.width  / canvas.width;\r\n    const scaleY = rect.height / canvas.height;\r\n\r\n    input.style.left   = (rect.left + window.scrollX + cellData.col * CELL_SIZE * scaleX) + 'px';\r\n    input.style.top    = (rect.top  + window.scrollY + cellData.row * CELL_SIZE * scaleY) + 'px';\r\n    input.style.width  = (CELL_SIZE * scaleX) + 'px';\r\n    input.style.height = (CELL_SIZE * scaleY) + 'px';\r\n\r\n    // Lettergrootte: halve celhoogte; schaalt mee. Vaste waarde? Gebruik CELL_SIZE*0.5.\r\n    input.style.font = `bold ${Math.max(12, CELL_SIZE * 0.5 * scaleY)}px Arial`;\r\n    input.style.lineHeight = (CELL_SIZE * scaleY) + 'px';\r\n  };\r\n\r\n  editedCell = { cellData, inputElement: input, reposition };\r\n\r\n  // Eerst toevoegen en dan positioneren (zeker dat rect klopt)\r\n  requestAnimationFrame(() => {\r\n    if (editedCell && editedCell.inputElement === input) {\r\n      document.body.appendChild(input);\r\n      reposition();\r\n      input.focus();\r\n    }\r\n  });\r\n}\r\n\r\n\r\nfunction startBewerkModus(){\r\n  bewerkModus = true;\r\n  document.getElementById('bewerkBtn').style.display  = 'none';\r\n  document.getElementById('klaarBtn').style.display   = 'inline-flex';\r\n  document.getElementById('bewerkBalk').style.display = 'flex';\r\n  document.getElementById('downloadPdfBtn').style.display = 'none';\r\n  document.getElementById('downloadPngBtn').style.display = 'none';\r\n  drawPathTemplateOnCanvas(currentTemplateGrid);\r\n}\r\n\r\nfunction stopBewerkModus(){\r\n  bewerkModus = false;\r\n  document.getElementById('bewerkBtn').style.display  = 'inline-flex';\r\n  document.getElementById('klaarBtn').style.display   = 'none';\r\n  document.getElementById('bewerkBalk').style.display = 'none';\r\n  document.getElementById('downloadPdfBtn').style.display = 'block';\r\n  document.getElementById('downloadPngBtn').style.display = 'block';\r\n  drawPathTemplateOnCanvas(currentTemplateGrid);\r\n}\r\n\r\nfunction toggleVakjeLeeg(r, c){\r\n  const cell = currentTemplateGrid && currentTemplateGrid[r] && currentTemplateGrid[r][c];\r\n  if(!cell) return;\r\n  const origW = origineleWaarden.get(`${r},${c}`) || cell.value;\r\n  if(isOperator(origW)) return;\r\n  const k = `${r},${c}`;\r\n  if(verwijderdeVakjes.has(k)){ verwijderdeVakjes.delete(k); cell.value=origW; }\r\n  else { verwijderdeVakjes.set(k, origW); cell.value=''; }\r\n  drawPathTemplateOnCanvas(currentTemplateGrid);\r\n}\r\n\r\nfunction resetAndStartOver() {\r\n  removeCurrentInput();\r\n  bewerkModus = false;\r\n  verwijderdeVakjes = new Map();\r\n  origineleWaarden  = new Map();\r\n  currentDrawnPath = [];\r\n  currentTemplateGrid = null;\r\n  currentTemplateData = [];\r\n  startDrawingMode();\r\n}\r\n\r\nfunction startDrawingMode() {\r\n  document.body.classList.remove('template-view-active');\r\n  currentViewMode = 'drawing';\r\n  ctx.clearRect(0,0,canvas.width,canvas.height);\r\n  drawGrid(); drawDrawnPath(); removeCurrentInput();\r\n  document.getElementById(\"left-panel\").style.display='flex';\r\n  document.getElementById(\"showMyPathBtn\").style.display='block';\r\n  document.getElementById(\"downloadPngBtn\").style.display='none';\r\n  document.getElementById(\"downloadPdfBtn\").style.display='none';\r\n  document.getElementById(\"edit-instructions\").style.display='none';\r\n  document.getElementById('drawing-example-img').style.display='block';\r\n  document.getElementById('template-example-img').style.display='none';\r\n  const _bwBtn = document.getElementById('bewerkBtn');\r\n  if(_bwBtn) _bwBtn.style.display='none';\r\n  const _klBtn = document.getElementById('klaarBtn');\r\n  if(_klBtn) _klBtn.style.display='none';\r\n  const _bwBalk = document.getElementById('bewerkBalk');\r\n  if(_bwBalk) _bwBalk.style.display='none';\r\n  bewerkModus = false;\r\n  activeBranchIndex = 0;\r\n  activeBranchLetter = branchLettersOrder[activeBranchIndex];\r\n  if (document.getElementById(\"branchLetter\")) {\r\n    document.getElementById(\"branchLetter\").value = activeBranchLetter;\r\n  }\r\n  const menuBtn = document.getElementById(\"menuBtn\");\r\n  const newPathBtn = document.getElementById(\"newPathBtn\");\r\n  if (menuBtn) {\r\n    menuBtn.style.display = 'inline-block';\r\n    const proHeaderLink = document.querySelector('.pro-header .back-link');\r\n    if (proHeaderLink) {\r\n         menuBtn.onclick = () => { window.location.href = proHeaderLink.href; };\r\n    } else {\r\n         menuBtn.onclick = () => { window.location.href = 'index.html'; };\r\n    }\r\n  }\r\n  if (newPathBtn) {\r\n    newPathBtn.style.display = 'none';\r\n    newPathBtn.onclick = resetAndStartOver;\r\n  }\r\n}\r\n\r\nfunction showMyPathTemplate() {\r\n  removeCurrentInput();\r\n  const melding = document.getElementById(\"meldingContainer\");\r\n  melding.innerHTML='';\r\n  if (currentDrawnPath.length < 1) {\r\n    melding.innerHTML = '<p style=\"color:red;\">Teken minimaal één vakje voor de template.</p>';\r\n    return;\r\n  }\r\n  const byBranch = {};\r\n  currentDrawnPath.forEach(c=>{\r\n    if(!byBranch[c.branchLetter]) byBranch[c.branchLetter]=[];\r\n    byBranch[c.branchLetter].push(c);\r\n  });\r\n  const orderedByBranch = {};\r\n  let invalid=false;\r\n  Object.keys(byBranch).forEach(L=>{\r\n    const ord = orderBranchCells(byBranch[L]);\r\n    if (!ord) { invalid=true; melding.innerHTML += `<p style=\"color:red;\">Tak '${L}' is niet aaneengesloten. Probeer opnieuw.</p>`; }\r\n    orderedByBranch[L]=ord;\r\n  });\r\n  if (invalid) return;\r\n  const grid = createPathTemplateGrid(orderedByBranch);\r\n  if (!grid) { melding.innerHTML = '<p style=\"color:red;\">Kon geen template aanmaken.</p>'; return; }\r\n  document.body.classList.add('template-view-active');\r\n  currentTemplateGrid = grid;\r\n  currentViewMode = 'template-canvas';\r\n  document.getElementById(\"left-panel\").style.display='none';\r\n  document.getElementById(\"downloadPngBtn\").style.display='block';\r\n  document.getElementById(\"downloadPdfBtn\").style.display='block';\r\n  document.getElementById(\"edit-instructions\").style.display='block';\r\n  document.getElementById('drawing-example-img').style.display='none';\r\n  document.getElementById('template-example-img').style.display='block';\r\n  const menuBtn = document.getElementById(\"menuBtn\");\r\n  const newPathBtn = document.getElementById(\"newPathBtn\");\r\n  if (menuBtn) menuBtn.style.display = 'none';\r\n  if (newPathBtn) {\r\n    newPathBtn.style.display = 'inline-block';\r\n    newPathBtn.textContent = 'Nieuwe Rekenweg';\r\n    newPathBtn.onclick = resetAndStartOver;\r\n  }\r\n  drawPathTemplateOnCanvas(currentTemplateGrid);\r\n}\r\n\r\ndocument.addEventListener(\"DOMContentLoaded\", () => {\r\n  canvas = document.getElementById(\"mainCanvas\");\r\n  ctx = canvas.getContext(\"2d\");\r\n  canvas.width = GRID_COLS * CELL_SIZE;\r\n  canvas.height = GRID_ROWS * CELL_SIZE;\r\n  startDrawingMode();\r\n\r\n  canvas.addEventListener('mousedown',(e)=>{\r\n    if (currentViewMode!=='drawing') return;\r\n    isDrawing = true;\r\n    const rect=canvas.getBoundingClientRect();\r\n    const x=(e.clientX-rect.left)*canvas.width/rect.width,y=(e.clientY-rect.top)*canvas.height/rect.height;\r\n    const col=Math.floor(x/CELL_SIZE), row=Math.floor(y/CELL_SIZE);\r\n    addCellToPath(row,col,activeBranchLetter);\r\n  });\r\n  \r\n  canvas.addEventListener('mousemove',(e)=>{\r\n    if (!isDrawing || currentViewMode!=='drawing') return;\r\n    const rect=canvas.getBoundingClientRect();\r\n    const x=(e.clientX-rect.left)*canvas.width/rect.width,y=(e.clientY-rect.top)*canvas.height/rect.height;\r\n    const col=Math.floor(x/CELL_SIZE), row=Math.floor(y/CELL_SIZE);\r\n    addCellToPath(row,col,activeBranchLetter);\r\n  });\r\n\r\n  canvas.addEventListener('mouseup',()=>{ isDrawing=false; lastDrawnCell=null; });\r\n  canvas.addEventListener('mouseleave',()=>{ isDrawing=false; lastDrawnCell=null; });\r\n\r\n  canvas.addEventListener('click',(e)=>{\r\n    if (currentViewMode==='template-canvas') {\r\n      const rect=canvas.getBoundingClientRect();\r\n      const scaleX=canvas.width/rect.width, scaleY=canvas.height/rect.height;\r\n      const col=Math.floor((e.clientX-rect.left)*scaleX/CELL_SIZE);\r\n      const row=Math.floor((e.clientY-rect.top)*scaleY/CELL_SIZE);\r\n      if(row<0||row>=GRID_ROWS||col<0||col>=GRID_COLS) return;\r\n      if(bewerkModus){\r\n        toggleVakjeLeeg(row, col);\r\n      } else {\r\n        if(currentTemplateGrid&&currentTemplateGrid[row]&&currentTemplateGrid[row][col]){\r\n          createInputForCell(currentTemplateGrid[row][col]);\r\n        } else {\r\n          removeCurrentInput();\r\n        }\r\n      }\r\n    }\r\n  });\r\n\r\n  document.getElementById(\"clearPathBtn\").addEventListener(\"click\", ()=>{\r\n    removeCurrentInput();\r\n    currentDrawnPath=[];\r\n    lastDrawnCell=null;\r\n    drawDrawnPath();\r\n  });\r\n\r\n  document.getElementById(\"undoLastCellBtn\").addEventListener(\"click\", ()=>{\r\n    if (currentDrawnPath.length>0){\r\n      const removed=currentDrawnPath.pop();\r\n      drawDrawnPath();\r\n      lastDrawnCell = currentDrawnPath.length>0 ? currentDrawnPath[currentDrawnPath.length-1] : null;\r\n      const inRemovedBranch = currentDrawnPath.filter(c=>c.branchLetter===removed.branchLetter).length;\r\n      const rule = branchRules[removed.branchLetter];\r\n      if (rule && inRemovedBranch < rule.count) {\r\n        activeBranchLetter = removed.branchLetter;\r\n        activeBranchIndex = branchLettersOrder.indexOf(activeBranchLetter);\r\n        document.getElementById(\"branchLetter\").value = activeBranchLetter;\r\n      }\r\n      if (currentDrawnPath.length<1) startDrawingMode();\r\n    }\r\n  });\r\n\r\n  document.getElementById(\"showMyPathBtn\").addEventListener(\"click\", showMyPathTemplate);\r\n  document.getElementById(\"bewerkBtn\").addEventListener(\"click\", startBewerkModus);\r\n  document.getElementById(\"klaarBtn\").addEventListener(\"click\", stopBewerkModus);\r\n\r\n  document.getElementById(\"downloadPngBtn\").addEventListener(\"click\", ()=>{\r\n    if (currentViewMode!=='template-canvas' || !currentTemplateGrid) { alert(\"Er is geen template om te downloaden.\"); return; }\r\n    removeCurrentInput();\r\n    drawPathTemplateOnCanvas(currentTemplateGrid);\r\n    const dataURL=canvas.toDataURL(\"image/png\");\r\n    const a=document.createElement(\"a\");\r\n    a.href=dataURL; a.download=\"rekenweg_template.png\";\r\n    document.body.appendChild(a); a.click(); document.body.removeChild(a);\r\n  });\r\n\r\n  document.getElementById(\"downloadPdfBtn\").addEventListener(\"click\", async ()=>{\r\n    if (currentViewMode!=='template-canvas' || !currentTemplateGrid) { alert(\"Er is geen template om te downloaden.\"); return; }\r\n    removeCurrentInput();\r\n    drawPathTemplateOnCanvas(currentTemplateGrid);\r\n    const dataURL = canvas.toDataURL(\"image/png\");\r\n    const { jsPDF } = window.jspdf;\r\n\r\n    const doc      = new jsPDF('p', 'mm', 'a4');\r\n    const PW       = doc.internal.pageSize.getWidth();   // 210\r\n    const PH       = doc.internal.pageSize.getHeight();  // 297\r\n    const M        = 14;   // marge links/rechts\r\n    const beschikB = PW - 2 * M;\r\n\r\n    // ── Paginakop ──────────────────────────────────────────────────────────\r\n    let y = M;\r\n\r\n    // Naam & Datum invullijnen\r\n    doc.setFontSize(14);\r\n    doc.setFont('helvetica', 'normal');\r\n    doc.setTextColor(26, 45, 64);\r\n    doc.text('Naam:', M, y + 5);\r\n    const naamB = doc.getTextWidth('Naam:') + 2;\r\n    doc.setDrawColor(26, 45, 64);\r\n    doc.setLineWidth(0.5);\r\n    doc.line(M + naamB, y + 5.5, M + 80, y + 5.5);\r\n\r\n    doc.text('Datum:', M + 90, y + 5);\r\n    const datumB = doc.getTextWidth('Datum:') + 2;\r\n    doc.line(M + 90 + datumB, y + 5.5, PW - M, y + 5.5);\r\n\r\n    y += 12;\r\n\r\n    // Titel\r\n    doc.setFontSize(20);\r\n    doc.setFont('helvetica', 'bold');\r\n    doc.setTextColor(11, 79, 153);\r\n    doc.text('Rekenweg', PW / 2, y + 6, { align: 'center' });\r\n\r\n    y += 10;\r\n\r\n    // Blauwe lijn\r\n    doc.setDrawColor(11, 79, 153);\r\n    doc.setLineWidth(0.8);\r\n    doc.line(M, y, PW - M, y);\r\n\r\n    y += 5;\r\n\r\n    // Opdrachtzin in kader\r\n    const zinH = 10;\r\n    doc.setFillColor(234, 243, 255);\r\n    doc.setDrawColor(11, 79, 153);\r\n    doc.setLineWidth(0.5);\r\n    doc.roundedRect(M, y, beschikB, zinH, 2, 2, 'FD');\r\n    doc.setFontSize(14);\r\n    doc.setFont('helvetica', 'normal');\r\n    doc.setTextColor(26, 45, 64);\r\n    doc.text('Los op.', M + 4, y + zinH / 2, { baseline: 'middle' });\r\n\r\n    y += zinH + 8;\r\n\r\n    // ── Canvas afbeelding: bereken de bounding box van gevulde vakjes ──────\r\n    // Zoek min/max rij en kolom met inhoud\r\n    let minR = GRID_ROWS, maxR = 0, minC = GRID_COLS, maxC = 0;\r\n    for (let r = 0; r < GRID_ROWS; r++) {\r\n      for (let c = 0; c < GRID_COLS; c++) {\r\n        if (currentTemplateGrid[r][c] !== null) {\r\n          if (r < minR) minR = r;\r\n          if (r > maxR) maxR = r;\r\n          if (c < minC) minC = c;\r\n          if (c > maxC) maxC = c;\r\n        }\r\n      }\r\n    }\r\n\r\n    // Teken enkel de bounding box van het pad op een offscreen canvas\r\n    const padCols  = maxC - minC + 1;\r\n    const padRijen = maxR - minR + 1;\r\n    const padding  = 1; // extra vakje marge rondom\r\n    const cropCols = padCols + padding * 2;\r\n    const cropRijen = padRijen + padding * 2;\r\n\r\n    const offCanvas = document.createElement('canvas');\r\n    offCanvas.width  = cropCols * CELL_SIZE;\r\n    offCanvas.height = cropRijen * CELL_SIZE;\r\n    const offCtx = offCanvas.getContext('2d');\r\n    offCtx.fillStyle = '#ffffff';\r\n    offCtx.fillRect(0, 0, offCanvas.width, offCanvas.height);\r\n\r\n    // Teken alleen de vakjes van het pad, verschoven naar de crop-oorsprong\r\n    for (let r = 0; r < GRID_ROWS; r++) {\r\n      for (let c = 0; c < GRID_COLS; c++) {\r\n        const cell = currentTemplateGrid[r][c];\r\n        if (cell === null) continue;\r\n        const x = (c - minC + padding) * CELL_SIZE;\r\n        const yc = (r - minR + padding) * CELL_SIZE;\r\n        // Witte achtergrond + rand\r\n        offCtx.fillStyle = '#ffffff';\r\n        offCtx.fillRect(x, yc, CELL_SIZE, CELL_SIZE);\r\n        offCtx.strokeStyle = '#000000';\r\n        offCtx.lineWidth = 1;\r\n        offCtx.strokeRect(x, yc, CELL_SIZE, CELL_SIZE);\r\n        // Waarde\r\n        if (cell.value) {\r\n          offCtx.fillStyle = '#000000';\r\n          offCtx.font = `bold ${CELL_SIZE * 0.5}px Arial`;\r\n          offCtx.textAlign = 'center';\r\n          offCtx.textBaseline = 'middle';\r\n          offCtx.fillText(cell.value, x + CELL_SIZE / 2, yc + CELL_SIZE / 2);\r\n        }\r\n      }\r\n    }\r\n\r\n    const cropURL = offCanvas.toDataURL('image/png');\r\n\r\n    // Schaal zodat het past binnen de beschikbare ruimte (tot voettekst)\r\n    const beschikH = PH - y - 20; // 20mm voor voettekst\r\n    const imgRatio = offCanvas.width / offCanvas.height;\r\n    let imgW = beschikB;\r\n    let imgH = imgW / imgRatio;\r\n    if (imgH > beschikH) { imgH = beschikH; imgW = imgH * imgRatio; }\r\n    // Max 160mm breed zodat het niet te groot wordt\r\n    if (imgW > 160) { imgW = 160; imgH = imgW / imgRatio; }\r\n\r\n    const xImg = M + (beschikB - imgW) / 2;\r\n    doc.addImage(cropURL, 'PNG', xImg, y, imgW, imgH);\r\n\r\n    // ── Voettekst ──────────────────────────────────────────────────────────\r\n    doc.setFontSize(9);\r\n    doc.setFont('helvetica', 'normal');\r\n    doc.setTextColor(130, 150, 170);\r\n    doc.text(\"Zisa Tools  ·  www.jufzisa.be\", PW / 2, PH - 8, { align: 'center' });\r\n    doc.setDrawColor(200, 215, 230);\r\n    doc.setLineWidth(0.3);\r\n    doc.line(M, PH - 12, PW - M, PH - 12);\r\n\r\n    doc.save('rekenweg_werkblad.pdf');\r\n  });\r\n}); // ← Einde DOMContentLoaded\r\n\r\n// Zorg dat het typvakje correct blijft bij resizen/scrollen (PRO-header, body-padding, etc.)\r\nwindow.addEventListener('resize', () => {\r\n  if (editedCell && editedCell.reposition) editedCell.reposition();\r\n});\r\nwindow.addEventListener('scroll', () => {\r\n  if (editedCell && editedCell.reposition) editedCell.reposition();\r\n}, true);\r\n\r\nfunction addCellToPath(row,col,branchLetter){\r\n  if (row<0||row>=GRID_ROWS||col<0||col>=GRID_COLS) return;\r\n  const newCell={row,col,branchLetter};\r\n  const idx=currentDrawnPath.findIndex(c=>c.row===row&&c.col===col);\r\n  if (idx>-1) return;\r\n  if (currentDrawnPath.length>0 && lastDrawnCell){\r\n    const prev=lastDrawnCell;\r\n    const rd=Math.abs(newCell.row-prev.row), cd=Math.abs(newCell.col-prev.col);\r\n    if (rd>1 || cd>1 || (rd>0 && cd>0)) return;\r\n  }\r\n  currentDrawnPath.push(newCell);\r\n  drawDrawnPath();\r\n  lastDrawnCell=newCell;\r\n  const countInBranch=currentDrawnPath.filter(c=>c.branchLetter===activeBranchLetter).length;\r\n  const rule=branchRules[activeBranchLetter];\r\n  if (rule && countInBranch>=rule.count){\r\n    if (rule.next){\r\n      activeBranchIndex = branchLettersOrder.indexOf(rule.next);\r\n      activeBranchLetter = branchLettersOrder[activeBranchIndex];\r\n      document.getElementById(\"branchLetter\").value = activeBranchLetter;\r\n    } else {\r\n      isDrawing=false;\r\n    }\r\n  }\r\n}</script><script src=\"../rekenmix/puzzel-weg.js\"></script>\r\n</body>\r\n</html>"};
})();