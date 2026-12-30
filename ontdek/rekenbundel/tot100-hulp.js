/* Gedeelde tekeningen voor scherm en PDF: TE +/- TE zonder brug. */
const Tot100Hulp = (() => {
  const modes = ['vakje', 'mab', 'sprongen', 'sprongen-leeg', 'lijnen'];
  function actief(blok) {
    if(blok.tot100Hulp==='invullijn') return ['optellen','aftrekken'].includes(blok.bewerking);
    if(blok.tot100Hulp?.includes('duizend-splits')) return true;
    if(blok.tot100Hulp==='cirkelrekenen') return true;
    if(blok.tot100Hulp?.includes('tiental'))return true;
    if (Number(blok.niveau) === 100 && blok.brug === 'met' && ['optellen','aftrekken'].includes(blok.bewerking) && blok.tot100Hulp?.includes('brug')) return true;
    return Number(blok.niveau) === 100 && blok.brug === 'zonder' &&
      ['optellen', 'aftrekken'].includes(blok.bewerking) &&
      modes.slice(1).includes(blok.tot100Hulp);
  }
  function gegevens(oef, blok = {}) {
    if(blok.tot100Hulp==='invullijn') return {a:'',b:'',op:''};
    const m = oef.vraag.match(/^(\d+)\s*([+−-])\s*(\d+)/);
    if (!m) return null;
    const a = Number(m[1]), b = Number(m[3]), min = m[2] !== '+';
    if(blok.tot100Hulp?.includes('duizend-splits')) return {a,b,min,op:min?'−':'+'};
    if(blok.tot100Hulp==='cirkelrekenen') return {a,b,min,op:min?'−':'+'};
    if(blok.tot100Hulp?.includes('tiental'))return {a,b,op:'+',tiental:true};
    if (blok.tot100Hulp?.includes('brug')) {if(a<11 || b<1 || (min ? a<b || a%10>=b%10 : a+b>100 || a%10+b%10<=10))return null;const t=Math.floor(b/10)*10,e=b%10;return {a,b,t,e,tussen:a+(min?-t:t),uit:a+(min?-b:b),min,op:min?'−':'+',brug:true};}
    if (a < 11 || b < 11 || a >= 100 || b >= 100 || ! (a % 10) || !(b % 10)) return null;
    if (min ? a < b || a % 10 < b % 10 : a + b > 100 || a % 10 + b % 10 > 10) return null;
    const t = Math.floor(b / 10) * 10, e = b % 10, tussen = a + (min ? -t : t);
    return { a, b, min, t, e, tussen, uit: tussen + (min ? -e : e), op: min ? '−' : '+' };
  }
  function korteLijn(blok){
    return !blok.enkeleCel&&(blok.tot100Hulp==='invullijn'||blok.oefeningen?.some(o=>o.antwoordLayout==='lijn')) && Number(blok.niveau)<=100 &&
      !blok.oefeningen?.some(o=>o.drieTermen||String(o.vraag).replace(/[\s=]/g,'').length>6);
  }
  function maten(mode) { if(mode==='invullijn') return [360,55]; if(mode.includes('duizend-splits')) return [mode.startsWith('sprongen')?740:360,155]; if(mode==='cirkelrekenen') return [520,112]; if(mode==='tiental-kleur') return [360,108]; if(mode==='tiental-buren') return [360,120]; if(mode.startsWith('tiental-')) return [360,80]; if(mode.includes('brug')) return [mode.startsWith('sprongen')?740:360,mode.includes('splits')?240:180]; return mode.startsWith('sprongen') ? [740, 180] : [360, mode === 'mab' ? 350 : 140]; }
  function svg(blok, oef, oplossing = false) {
    const d = gegevens(oef, blok);
    if (!d) return '';
    const mode = blok.tot100Hulp, [w, h] = maten(mode), blauw = '#006bb6';
    let s = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${d.a} ${d.op} ${d.b}"><rect width="${w}" height="${h}" fill="white"/>`;
    const line = (x,y,X,Y,c='#b9bfc5') => { s += `<path d="M${x} ${y} L${X} ${Y}" fill="none" stroke="${c}" stroke-width="1"/>`; };
    const text = (x,y,v,c='#222',anchor='start',size=17) => { s += `<text x="${x}" y="${y}" fill="${c}" font-family="Arial, sans-serif" font-size="${size}" text-anchor="${anchor}">${v}</text>`; };
    const rect = (x,y,W,H,fill,stroke='#777',rx=0) => { s += `<rect x="${x}" y="${y}" width="${W}" height="${H}" rx="${rx}" fill="${fill}" stroke="${stroke}" stroke-width="0.8"/>`; };
    if(mode==='invullijn'){
      const veilig = waarde => String(waarde).replaceAll('&','&amp;').replaceAll('<','&lt;').replaceAll('>','&gt;');
      const som = oef.vraag.trim().replace(/\s*=$/,'')+' =';
      if(korteLijn(blok)){
        s=s.replace('0 0 360 55','0 0 230 55').replace('width="360"','width="230"');
        const plaats=11+som.replace(/ /g,'').length*11.4+(som.split(' ').length-1)*5.6;
        text(5,34,veilig(som),'#222','start',20);
        line(plaats,39,plaats+73,39,'#555');
        if(oplossing)text(plaats+5,34,veilig(oef.antwoord??''),blauw,'start',20);
        return s+'</svg>';
      }
      const x = 18+som.length*9;
      text(12,34,veilig(som),'#222','start',20);
      line(x,39,x+62,39,'#555');
      if(oplossing)text(x+3,34,veilig(oef.antwoord ?? ''),blauw,'start',20);
      return s+'</svg>';
    }
    if(mode.includes('duizend-splits')){
      if(oef.uitgewerktVoorbeeld) rect(2,2,w-4,h-4,'#e9f4ff','#3479b0',9);
      else if(mode.startsWith('sprongen')) rect(2,2,w-4,h-4,'none','#c9ced5',9);
      const rang=d.b<10?10:100, eenheden=d.b<10?0:d.a%10;
      const rest=(d.a-eenheden)%rang;
      const eerste=d.min?rest:rang-rest;
      const tweede=d.b-eerste, richting=d.min?-1:1;
      const midden=d.a+richting*eerste, uit=d.a+richting*d.b;
      text(12,46,d.a+' '+d.op+' '+d.b+' =');
      line(119,52,345,52);
      if(oplossing)text(122,46,uit,blauw);
      if(oplossing || !mode.endsWith('-zelf')) {
        line(66,55,43,79);line(66,55,89,79);
        line(25,104,60,104);line(72,104,107,104);
      }
      if(oplossing){text(43,100,eerste,blauw,'middle');text(89,100,tweede,blauw,'middle');}
      if(mode.startsWith('sprongen')){
        line(382,112,724,112,'#222');
        if(oplossing){
          const xs=d.min?[699,552,405]:[405,552,699];
          const boog=(x,X,top,sprong,stippel)=>{
            const cx=(x+X)/2,cy=(112+top)/2,staart=cx-6*richting;
            s+='<path d="M'+x+' 112 Q'+cx+' '+top+' '+X+' 112" fill="none" stroke="'+blauw+'"'+(stippel?' stroke-dasharray="5 4"':'')+'/>';
            line(staart,cy-5,cx,cy,blauw);line(cx,cy,staart,cy+5,blauw);
            text(cx,cy-9,d.op+' '+sprong,blauw,'middle');
          };
          boog(xs[0],xs[2],-47,d.b,false);
          if(eerste && tweede){boog(xs[0],xs[1],55,eerste,true);boog(xs[1],xs[2],55,tweede,true);}
          xs.forEach((x,i)=>{if(i===1 && (!eerste || !tweede))return;line(x,109,x,115,blauw);text(x,136,[d.a,midden,uit][i],blauw,'middle');});
        }
      }
      return s+'</svg>';
    }
    if(mode==='cirkelrekenen'){
      const grootste=Math.max(d.a,d.b);
      const rangen=grootste===1000?[1000,100,10,1]:Number(blok.niveau)===1000?[100,10,1]:grootste===100?[100,10,1]:[10,1];
      const som = d.a+' '+d.op+' '+d.b+' =';
      const lettergrootte = blok.cirkelPdfLettergrootte || 24;
      const somBreedte = ((String(d.a).length + String(d.b).length)*0.56 + 2)*lettergrootte;
      const start = 8 + somBreedte + 5 + 37;
      text(8,67,som,'#222','start',lettergrootte);
      rangen.forEach((rang,i)=>{
        const x=start+i*80;
        const deel=n=>Math.floor(n/rang)%10*rang;
        const waarde=deel(d.a)+(d.min?-1:1)*deel(d.b);
        const letters = {1000:'D',100:'H',10:'T',1:'E'};
        const kleuren = {1000:'#e6d9f6',100:'#c7e2ff',10:'#c9edc8',1:'#fff19e'};
        const letterkleuren = {1000:'#674092',100:'#175da2',10:'#277335',1:'#946900'};
        if(blok.cirkelLetters) text(x,24,letters[rang],blok.cirkelKleuren ? letterkleuren[rang] : '#222','middle',18);
        const kleur = blok.cirkelKleuren ? kleuren[rang] : 'none';
        s+='<ellipse cx="'+x+'" cy="60" rx="37" ry="28.5" fill="'+kleur+'" stroke="#222"/>';
        if(oef.hulpfiche) {
          const a = deel(d.a), b = deel(d.b);
          const berekening = d.min ? a+' − '+b : a+' + '+b;
          text(x,d.min && i > 0 ? 99 : 107,berekening+(d.min && i > 0 ? ' = '+Math.abs(waarde) : ''),'#222','middle',14);
          if(d.min && i > 0) text(x,111,waarde < 0 ? 'tekort, dus −' : 'over, dus +','#222','middle',12);
        }
        if(oplossing)text(x,67,waarde<0?'−'+Math.abs(waarde):i>0?'+'+waarde:waarde,blauw,'middle',lettergrootte);
      });
      const x=start+(rangen.length-1)*80+43;
      text(x,67,'=','#222','start',lettergrootte);line(x+22,74,x+75,74);
      if(oplossing)text(x+22,67,d.a+(d.min?-d.b:d.b),blauw,'start',lettergrootte);
      return s+'</svg>';
    }
    if (d.tiental) {
      if (blok.keuzeVoorbeeld && mode.startsWith('sprongen')) {
        s = s.replace('viewBox="0 0 740 180"','viewBox="0 0 460 300"').replace('width="740" height="180"','width="460" height="300"');
      }
      const lo = d.a - d.a % 10, hi = lo + 10;
      const min = mode === 'tiental-min' || oef.tientalMin;
      const op = min ? '−' : '+', doel = min ? lo : hi, stap = Math.abs(doel-d.a);
      s = s.replace(/aria-label="[^"]*"/, 'aria-label="Tientaloefening met '+d.a+'"');
      function veld(x,y,n,leeg) {
        if (leeg) line(x-27,y+6,x+27,y+6);
        if (!leeg || oplossing) text(x,y,n,leeg ? blauw : '#222','middle',21);
      }
      function som(y,teken,eind) {
        veld(32,y,d.a); text(69,y,teken,'#222','middle',21);
        veld(113,y,Math.abs(eind-d.a),true);
        text(165,y,'=','#222','middle',21); veld(209,y,eind);
      }
      const stijl = blok.tientalStijl || 'bloemen';
      if (mode === 'tiental-buren' && stijl === 'huisjes') {
        for (const [x,getal,dak] of [[62,lo,'#a8d6dd'],[180,d.a,'#ffc585'],[298,hi,'#a8d6dd']]) {
          const midden = x === 180;
          rect(x-43,45,86,62,midden ? '#fff5db' : 'white','#345469',3);
          rect(x+22,17,13,22,dak,'#345469');
          s += '<path transform="translate('+x+' 0)" d="M-51 46 L0 8 51 46 Z" stroke="#345469" stroke-width="1.6" stroke-linejoin="round" fill="'+dak+'"/>';
          rect(x-7,25,14,14,'white','#345469',7);
          line(x,25,x,39,'#345469');
          line(x-7,32,x+7,32,'#345469');
          if (midden) text(x,84,getal,'#193d52','middle',25);
          else veld(x,83,getal,true);
        }
      } else if (mode === 'tiental-buren' && stijl !== 'bloemen') {
        line(95,60,265,60,'#648598');
        for (const [x,getal] of [[58,lo],[302,hi]]) {
          rect(x-49,31,98,58,'white','#426880',stijl === 'sterren' ? 29 : 10);
          veld(x,67,getal,true);
        }
        if (stijl === 'sterren') s += Tientallen.ster(180,60,'#ffe89a');
        else rect(146,26,68,68,'#e1f3f2','#38716d',34);
        text(180,68,d.a,'#193d52','middle',24);
      } else if (mode === 'tiental-buren') {
        s += '<path d="M92 60 Q111 36 131 60 T170 60 M207 60 Q228 84 247 60 T283 60" fill="none" stroke="#647879" stroke-width="1.8" stroke-dasharray="4 5"/>';
        for (const [x, getal] of [[60,lo],[300,hi]]) {
          s += Tientallen.bloem(x,60,35,x===60 ? '#d2eff5' : '#fce1e9');
          veld(x,67,getal,true);
        }
        s += Tientallen.bij;
        text(180,81,d.a,'#322b22','middle',23);
      } else if (mode === 'tiental-uitdaging') {
        const v = oef.variant;
        veld(42,44,v===2 ? doel : d.a,v!==0);
        text(105,44,v===2 ? '=' : op,'#222','middle',21);
        veld(165,44,v===2 ? d.a : stap,v===0);
        text(224,44,v===2 ? op : '=','#222','middle',21);
        veld(285,44,v===2 ? stap : doel,v!==1);
      } else if (mode === 'tiental-kleur') {
        text(58,63,d.a,'#222','end',25);
        text(88,63,op,'#222','middle',25);
        const kleur = oplossing ? Tientallen.kleuren[stap-1] : 'white';
        if (stijl === 'bloemen') s += Tientallen.bloem(165,54,23,kleur);
        else {
          if (stijl === 'sterren') s += Tientallen.ster(165,54,kleur);
          else rect(124,13,82,82,kleur,'#425461',41);
          rect(144,33,42,42,'white','#425461',21);
        }
        line(151,65,179,65);
        if (oplossing) text(165,62,stap,blauw,'middle',22);
        text(242,63,'=','#222','middle',25);
        text(272,63,doel,'#222','start',25);
      } else if (mode.startsWith('tiental-')) {
        som(44,op,doel);
      } else {
        const beide = mode === 'sprongen-tiental';
        if (beide || min) som(beide ? 65 : 95,'−',lo);
        if (beide || !min) som(beide ? 119 : 95,'+',hi);
        if (blok.keuzeVoorbeeld) s+='<g transform="translate(-280 120)">';
        line(310,125,710,125,'#222');
        const x = 330+(d.a-lo)*35;
        for (const [X,n] of [[330,lo],[x,d.a],[680,hi]]) {
          text(X,151,n,'#222','middle',18);
          if (n===d.a) {
            line(X-6,119,X+6,131,blauw); line(X+6,119,X-6,131,blauw);
          } else s+='<circle cx="'+X+'" cy="125" r="3"/>';
        }
        for (const [Y,teken,n,c] of [[330,'−',d.a-lo,'#c33'],[680,'+',hi-d.a,'#287d32']]) {
          if (!beide && teken!==op) continue;
          const cx=(x+Y)/2, dir=Y>x ? 1 : -1;
          s+='<path d="M'+x+' 125 Q'+cx+' 20 '+Y+' 125" fill="none" stroke="'+c+'"/>';
          line(cx-dir*5,67,cx,72,c); line(cx,72,cx-dir*5,77,c);
          text(cx,55,teken+(oplossing ? ' '+n : ''),c,'middle',20);
          line(cx-17,60,cx+17,60);
        }
        if (blok.keuzeVoorbeeld) s+='</g>';
      }
      return s+'</svg>';
    }
    if(d.brug) {
      const splits=mode.includes('splits'),as=mode.startsWith('sprongen'),aan=d.min?d.a%10:10-d.a%10;
      const first=d.b<10?'('+d.a+' '+d.op+' '+aan+') '+d.op+' '+(d.b-aan):'('+d.a+' '+d.op+' '+d.t+') '+d.op+' '+d.e;
      const mid=d.b<10?(d.a+(d.min?-aan:aan))+' '+d.op+' '+(d.b-aan):d.tussen+' '+d.op+' '+d.e;
      const ys=[35,85,splits?190:140];text(10,35,d.a+' '+d.op+' '+d.b);
      ys.forEach((y,i)=>{text(88,y,'=');line(108,y+6,345,y+6);if(oplossing)text(110,y,[first,mid,d.uit][i],blauw);});
      if(splits && oplossing && d.b>=10){const x=110+mid.length*8-5,n=d.min?d.tussen%10:10-d.tussen%10;line(x,94,x-12,110,blauw);line(x,94,x+12,110,blauw);text(x-12,132,n,blauw,'middle');text(x+12,132,d.e-n,blauw,'middle');
       const tiental=BrugZakje.getal(d.tussen,d.e,d.min,n);
       if(tiental)s+=BrugZakje.svg([106,131,68,87,x-21,x-3,113,138],tiental,109,128,15,1.8);
      }
      if(as){line(385,145,720,145,'#222');text(d.min?700:405,168,d.a,'#222','middle');s+='<circle cx="'+(d.min?700:405)+'" cy="145" r="3" fill="#222"/>';
        if(oplossing){
          const groen='#287d32', y=145;
          // De top van een kwadratische boog ligt halverwege de controlehoogte.
          const boog=(x,X,top,label,stippel=false)=>{
            const cx=(x+X)/2,cy=(y+top)/2;
            s+='<path d="M'+x+' '+y+' Q'+cx+' '+top+' '+X+' '+y+'" fill="none" stroke="'+groen+'" stroke-width="1.5"'+(stippel?' stroke-dasharray="4 3"':'')+'/>';
            s+='<path d="M'+(cx-(d.min?-6:6))+' '+(cy-6)+' L'+cx+' '+cy+' L'+(cx-(d.min?-6:6))+' '+(cy+6)+'" fill="none" stroke="'+groen+'" stroke-width="1.5"/>';
            text(cx,cy-12,d.op+' '+label,groen,'middle');
          };
          boog(d.min?700:405,d.min?405:700,-55,d.b);
          let ns,xs;
          if(d.b<10){ns=[d.a,d.a+(d.min?-aan:aan),d.uit];xs=[405,550,700];}
          else {
            ns=[d.a,d.tussen,d.tussen+(d.min?-d.tussen%10:10-d.tussen%10),d.uit];xs=[405,510,605,700];
            boog(d.min?595:510,d.min?405:700,35,d.e,true);
          }
          if(d.min)xs=xs.map(x=>1105-x);
          for(let i=1;i<ns.length;i++)boog(xs[i-1],xs[i],ns.length===4&&i>1?95:65,Math.abs(ns[i]-ns[i-1]),true);
          xs.forEach((x,i)=>{
            s+='<circle cx="'+x+'" cy="145" r="3" fill="'+groen+'"/>';
            if(i)text(x,168,ns[i],groen,'middle');
          });
        }
      }return s+'</svg>';
    }
    if (mode === 'mab') {
      rect(12,8,160,25,'#50b848'); rect(172,8,160,25,'#ffda00');
      text(92,27,'T','#111','middle'); text(252,27,'E','#111','middle');
      const rowH = d.min ? 167 : 88;
      const row = (n,y,removeT=0,removeE=0) => {
        rect(12,y,160,rowH,'white'); rect(172,y,160,rowH,'white');
        const tens = Math.floor(n / 10), ones = n % 10;
        for(let i=0;i<tens;i++) {
          const x = 19 + i*15;
          for(let j=0;j<10;j++) rect(x,y+10+j*6,10,6,'#59b743','#39852d');
          line(x+3,y+10,x+3,y+70,'#b7dc70');
        }
        const step = d.min ? 15 : 9;
        // Losse eenheden: ook bij negen blokjes blijft er witruimte tussen.
        for(let i=0;i<ones;i++) { rect(184,y+8+i*step,9,6,'#ffdb3d','#b49b26'); line(185,y+9+i*step,191,y+9+i*step,'#fff4a4'); }
        // Omcirkel het weg te nemen materiaal, zonder het antwoord prijs te geven.
        if(removeT) { rect(17+(tens-removeT)*15,y+7,removeT*15-1,66,'none','#ef4848',5); text(25+tens*15,y+88,'↘','#ef4848','middle',24); }
        if(removeE) { rect(181,y+5+(ones-removeE)*step,15,(removeE-1)*step+13,'none','#ef4848',5); text(211,y+15+(ones-removeE)*step,'↘','#ef4848','middle',24); }
      };
      row(d.a,33,d.min ? d.t/10 : 0,d.min ? d.e : 0);
      if(!d.min) row(d.b,121);
    }
    const sprongen = mode.startsWith('sprongen');
    if (sprongen) {
      const filled = mode === 'sprongen' || oplossing;
      const start = d.min ? 310 : 35, mid = d.min ? 90 : 255, end = d.min ? 35 : 310;
      line(15,125,335,125,'#222');
      const arc = (from,to,top,label,dashed=false) => {
        s += `<path d="M${from} 125 Q${(from+to)/2} ${top} ${to} 125" fill="none" stroke="${blauw}" stroke-width="1.5" ${dashed?'stroke-dasharray="4 3"':''}/>`;
        const cx=(from+to)/2, cy=(125+top)/2, dir=to>from?1:-1;
        s += `<path d="M${cx-dir*5} ${cy-5} L${cx} ${cy} L${cx-dir*5} ${cy+5}" fill="none" stroke="${blauw}" stroke-width="1.5"/>`;
        if(filled) text(cx,cy-12,label,blauw,'middle');
        else line(cx-18,cy-10,cx+18,cy-10);
      };
      arc(start,end,-55,`${d.op} ${d.b}`); arc(start,mid,25,`${d.op} ${d.t}`,true); arc(mid,end,65,`${d.op} ${d.e}`,true);
      [start,mid,end].forEach(x=> { s += `<circle cx="${x}" cy="125" r="3" fill="${blauw}"/>`; });
      text(start,148,d.a,'#222','middle');
      if(filled) { text(mid,148,d.tussen,blauw,'middle'); text(end,148,d.uit,blauw,'middle'); }
      else { line(mid-17,150,mid+17,150); line(end-17,150,end+17,150); }
    }
    const x = sprongen ? 380 : 12, y = mode === 'mab' ? 246 : sprongen ? 55 : 32;
    const vraag = `${d.a} ${d.op} ${d.b}`, eerste = `(${d.a} ${d.op} ${d.t}) ${d.op} ${d.e}`;
    const schrijfSom = mode === 'sprongen';
    const left = x + (schrijfSom ? 0 : 100), right = w-16;
    // Alle gelijkheidstekens hebben dezelfde vaste x-positie.
    if(!schrijfSom || oplossing) {
      const kleur = schrijfSom ? blauw : '#222';
      text(x+74,y,vraag,kleur,'end');
      text(x+82,y,'=',kleur);
    }
    line(left,y+5,right,y+5);
    if(oplossing) text(x+103,y,eerste,blauw);
    for(let i=1;i<=2;i++) {
      if (!sprongen || oplossing) text(x+82,y+i*39,'=',sprongen ? blauw : '#222');
      const lijnStart = mode === 'sprongen-leeg' ? x+82 : sprongen ? x : x+100;
      line(lijnStart,y+i*39+5,right,y+i*39+5);
      if(oplossing) text(x+103,y+i*39,i===1 ? `${d.tussen} ${d.op} ${d.e}` : d.uit,blauw);
    }
    return s + '</svg>';
  }
  async function png(blok,oef,oplossing) {
    if(blok.tot100Hulp==='invullijn')blok={...blok,enkeleCel:true};const source = svg(blok,oef,oplossing), [w,h] = maten(blok.tot100Hulp);
    return svgNaarPng(source,korteLijn(blok)?230:w,h);
  }
  async function svgNaarPng(source,w,h) {
    const url = URL.createObjectURL(new Blob([source],{type:'image/svg+xml'}));
    try {
      const img = new Image(); img.src = url; await img.decode();
      const canvas = document.createElement('canvas'); canvas.width=w*3; canvas.height=h*3;
      canvas.getContext('2d').drawImage(img,0,0,canvas.width,canvas.height);
      return canvas.toDataURL('image/png');
    } finally { URL.revokeObjectURL(url); }
  }
  function fiche(blok) {
    const niveau = Number(blok.niveau);
    const zonder = blok.brug === 'zonder';
    const plus = zonder ? {20:'13 + 4',100:'35 + 24',1000:'234 + 352'} : {20:'8 + 7',100:'35 + 27',1000:'234 + 357'};
    const min = zonder ? {20:'16 − 4',100:'54 − 32',1000:'432 − 121'} : {20:'13 − 8',100:'54 − 38',1000:'432 − 147'};
    return {vraag:(blok.bewerking === 'aftrekken' ? min : plus)[niveau],hulpfiche:true};
  }
  return { korteLijn, fiche, actief, gegevens, maten, svg, png, svgNaarPng };
})();

const Tientallen = (() => {
  const kleuren = ['#ff7770','#ffab49','#ffe557','#8dd35b','#45cabc','#6eb5ff','#b799ee','#ff99c8','#c69b78'];
  function ster(x,y,kleur) {
    return '<path transform="translate('+x+' '+y+')" d="M0 -48 L16 -22 47 -15 26 9 29 40 0 28 -29 40 -26 9 -47 -15 -16 -22 Z" stroke="#425461" stroke-width="1.8" stroke-linejoin="round" fill="'+kleur+'"/>';
  }
  function bloem(x,y,r,kleur) {
    let vorm = '<g transform="translate('+x+' '+y+')" stroke="#425461" stroke-width="1.6">';
    for (let hoek=0; hoek<360; hoek+=45) {
      vorm += '<ellipse transform="rotate('+hoek+')" cy="-'+(r===35?41:r+8)+'" rx="'+(r===35?16:13)+'" ry="'+(r===35?15:18)+'" fill="'+kleur+'"/>';
    }
    return vorm+'<circle r="'+r+'" fill="white"/></g>';
  }
  const bij = `<g transform="translate(180 70)" stroke="#443830" stroke-width="2" fill="#def5fa">
    <ellipse cx="-25" cy="-17" rx="13" ry="23" transform="rotate(-25 -25 -17)"/>
    <ellipse cx="25" cy="-17" rx="13" ry="23" transform="rotate(25 25 -17)"/>
    <ellipse cy="3" rx="27" ry="33" fill="#ffda59"/>
    <path d="M-25 -9 H25 M-23 17 H23 M-15 29 H15" stroke-width="6"/>
    <path d="M-7 -41 l-6 -12 M7 -41 l6 -12"/>
    <circle cx="-13" cy="-53" r="2" fill="#443830"/><circle cx="13" cy="-53" r="2" fill="#443830"/>
    <ellipse cy="-29" rx="21" ry="18" fill="#ffe790"/>
    <path d="M-8 -33 v3 M8 -33 v3 M-5 -25 q5 6 10 0" fill="none" stroke-linecap="round"/>
    <path d="M-15 -26 h3 M12 -26 h3" stroke="#eb9280" stroke-width="4" stroke-linecap="round"/>
  </g>`;
  function isMozaiek(blok) {
    return blok.tot100Hulp === 'tiental-kleur' && blok.tientalStijl === 'mozaiek';
  }

  // Buren delen hun schuine snijrand. Ook een onvolledige rij vult de volle breedte.
  function mozaiek(blok, oplossingen, bewerkbaar = false) {
    const aantal = blok.oefeningen.length;
    const rijen = Math.max(1, Math.ceil(aantal / (aantal <= 6 ? 2 : aantal <= 9 ? 3 : 4)));
    const w = aantal <= 6 ? 420 : aantal <= 9 ? 630 : 840;
    const h = rijen * 84;
    let svg = '<svg xmlns="http://www.w3.org/2000/svg" width="'+w+'" height="'+h+'" viewBox="0 0 '+w+' '+h+'" style="display:block;width:100%;height:auto" font-family="Arial,sans-serif" font-size="21" text-anchor="middle">';
    let knoppen = '';
    for (let rij=0; rij<rijen; rij++) {
      const start = Math.ceil(rij*aantal/rijen);
      const lengte = Math.ceil((rij+1)*aantal/rijen)-start;
      const y = rij*84;
      const grens = (k,r) => k*w/lengte + (k===0 || k===lengte ? 0 : (k+r)%2 ? 17 : -17);
      for (let k=0; k<lengte; k++) {
        const i = start+k, oef = blok.oefeningen[i];
        const n = parseInt(oef.vraag), stap = Math.abs(n-oef.antwoord);
        const ingevuld = oplossingen || (blok.tot100Voorbeeld && i===0);
        const kleur = ingevuld ? kleuren[stap-1] : 'white';
        const punten = [[grens(k,rij),y],[grens(k+1,rij),y],[grens(k+1,rij+1),y+84],[grens(k,rij+1),y+84]];
        const x = (k+.5)*w/lengte;
        svg += '<polygon points="'+punten.join(' ')+'" fill="'+kleur+'" stroke="#355367" stroke-width="1.7"/>';
        svg += '<g transform="translate('+x+' '+(y+49)+')" fill="#162a36"><text x="-49">'+n+(oef.tientalMin?' −':' +')+'</text><text x="45">= '+oef.antwoord+'</text>';
        svg += '<path d="M-23 6 H10" stroke="#455560" stroke-width="1.3"/>';
        if (ingevuld) svg += '<text x="-6" font-weight="bold">'+stap+'</text>';
        svg += '</g>';
        if (bewerkbaar) knoppen += '<div class="oefening-item" style="position:absolute;inset:auto;top:'+100*rij/rijen+'%;left:'+100*k/lengte+'%;width:'+100/lengte+'%;height:'+100/rijen+'%;background:transparent;border:0;padding:0"><button class="btn-del-oef" style="position:absolute;top:2px;right:10%" onclick="App.verwijderOefening(\''+blok.id+'\','+i+')" title="Verwijder oefening">×</button></div>';
      }
    }
    svg += '<rect x="1" y="1" width="'+(w-2)+'" height="'+(h-2)+'" stroke="#355367" stroke-width="2" fill="none"/></svg>';
    return {svg,w,h,html:'<div style="position:relative;width:'+100*w/840+'%;margin:auto">'+svg+knoppen+'</div>'};
  }

  function kleurcode() {
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 360 44" style="display:block;width:100%;max-width:510px;margin:6px auto 12px" role="img" aria-label="Kleurcode van 1 tot 9">'+
      kleuren.map((kleur,i) => '<circle cx="'+(20+40*i)+'" cy="22" r="16" stroke="#435563" fill="'+kleur+'"/><text x="'+(20+40*i)+'" y="28" font-size="18" font-family="Arial" text-anchor="middle">'+(i+1)+'</text>').join('')+'</svg>';
  }

  function kaart(bewerking) {
    return document.getElementById(bewerking === 'gemengd' ? 'gem-tiental-kaart' : 'tiental-kaart');
  }

  function toon(bewerking, niveau) {
    const vak = kaart(bewerking);
    const gemengd=bewerking==='gemengd';
    const groep=document.getElementById(gemengd?'cg-gem-aft-types':'cg-types')?.closest('.config-kaart');
    if(groep && !vak.dataset.ingedeeld){
      vak.dataset.ingedeeld='1';
      if(gemengd)groep.after(vak);
      else{vak.classList.remove('config-kaart');groep.append(vak)}
    }
    const sleutel = bewerking + niveau;
    if (vak.dataset.keuze === sleutel) return;
    vak.dataset.keuze = sleutel;
    vak.classList.remove('gekozen');
    vak.replaceChildren();
    vak.hidden = ![10,20,100].includes(niveau) || !['optellen','aftrekken','gemengd'].includes(bewerking);
    if (vak.hidden) return;

    const plus = 'Vul aan tot ' + (niveau === 100 ? 'het volgende tiental' : niveau);
    const min = 'Trek af tot ' + (niveau === 100 ? 'het vorige tiental' : niveau - 10);
    const gem = bewerking === 'gemengd';
    const titel = gem ? 'Aanvullen en wegdoen tot een tiental' : bewerking === 'optellen' ? plus : min;
    const vormen = new Map();
    if (gem) vormen.set('sprongen-tiental', ['Beide sprongen op de getallenas', min + '. ' + plus + '.']);
    if (bewerking !== 'aftrekken') vormen.set('tiental-plus', [plus, plus + '.']);
    if (bewerking !== 'optellen') vormen.set('tiental-min', [min, min + '.']);
    if (gem) {
      vormen.set('tiental-mix', ['Optellen en aftrekken door elkaar', 'Vul aan of trek af tot het tiental.']);
      vormen.set('tiental-buren', ['Vorige en volgende tiental', 'Schrijf links het vorige tiental en rechts het volgende tiental.']);
    } else {
      vormen.set('sprongen-tiental-' + bewerking, ['Met getallenas', titel + '.']);
    }
    vormen.set('tiental-kleur', ['Kleuren met een kleurcode', 'Vul het getal in. Kleur de ring volgens de kleurcode.']);
    vormen.set('tiental-uitdaging', ['Wisselende invulplaatsen', (gem ? 'Vul aan of trek af tot het tiental' : titel) + '. Vul alle lijnen in.']);

    vak.innerHTML = `
      <label class="type-tiental"><input type="checkbox" class="gebruik"><span>${titel}</span></label>
      <div class="keuzes">
        <label class="form-rij">Oefenvorm<select class="vorm"></select></label>
        <label class="form-rij stijl-rij">Vormgeving
          <select class="stijl">
            <option value="neutraal">Neutraal</option>
            <option value="sterren">Sterren</option>
            <option value="bloemen">Bijtjes en bloemen</option>
          </select>
        </label>
        <div class="tekening"></div>
        <label><input type="checkbox" class="voorbeeld"> Eerste oefening als uitgewerkt voorbeeld</label>
        <label class="form-rij">Opdrachtzin<input type="text"></label>
      </div>`;
    const keuze = vak.querySelector('.vorm');
    const stijl = vak.querySelector('.stijl');
    const zin = vak.querySelector('input[type=text]');
    let standaard;
    for (const [id,[naam]] of vormen) keuze.add(new Option(naam,id));
    vak.querySelector('.gebruik').onchange = e => vak.classList.toggle('gekozen', e.target.checked);
    keuze.onchange = stijl.onchange = event => {
      const n = niveau === 100 ? 47 : niveau - 3;
      const kleuren = keuze.value === 'tiental-kleur';
      const buren = keuze.value === 'tiental-buren';
      vak.querySelector('.stijl-rij').style.display = kleuren || buren ? 'block' : 'none';
      const huizen = stijl.querySelector('option[value="huisjes"]');
      if (buren && !huizen) stijl.add(new Option('Huisjes','huisjes'));
      if (!buren && huizen) huizen.remove();
      const tegels = stijl.querySelector('option[value="mozaiek"]');
      if (kleuren && !tegels) stijl.add(new Option('Kleurmozaïek','mozaiek'));
      if (!kleuren && tegels) tegels.remove();
      let opdracht = vormen.get(keuze.value)[1];
      if (stijl.value === 'mozaiek') opdracht = 'Vul de sommen aan. Kleur elke tegel volgens de kleurcode.';
      if (stijl.value === 'huisjes') opdracht = 'Schrijf het vorige tiental in het linkerhuis en het volgende in het rechterhuis.';
      if (stijl.value === 'bloemen' && buren) opdracht = 'Schrijf het vorige tiental in de linkerbloem en het volgende in de rechterbloem.';
      if (stijl.value === 'bloemen' && kleuren) opdracht = 'Vul het hart van de bloem in. Kleur de bloemblaadjes volgens de kleurcode.';
      if (stijl.value === 'sterren' && kleuren) opdracht = 'Vul het getal in. Kleur de ster volgens de kleurcode.';
      if (event?.target !== stijl || !zin.value.trim() || zin.value === standaard) zin.value = opdracht;
      standaard = opdracht;
      if (stijl.value === 'mozaiek') {
        const voorbeeld = {niveau,bewerking,tot100Hulp:keuze.value,oefeningen:[]};
        vul(voorbeeld,6);
        vak.querySelector('.tekening').innerHTML = kleurcode()+mozaiek(voorbeeld,true).svg;
        return;
      }
      vak.querySelector('.tekening').innerHTML = (keuze.value === 'tiental-kleur' ? kleurcode() : '') + Tot100Hulp.svg(
        {tot100Hulp:keuze.value, tientalStijl:stijl.value, keuzeVoorbeeld:true},
        {vraag:n+' + 0', tientalMin:bewerking === 'aftrekken', variant:0}, true);
    };
    keuze.onchange();
  }

  function vul(blok, aantal) {
    const soort = blok.tot100Hulp;
    const wissel = blok.bewerking === 'gemengd' && ['tiental-mix','tiental-kleur','tiental-uitdaging'].includes(soort);
    const begin = blok.niveau === 10 ? 1 : 11;
    const pool = [];
    for (let n = begin; n < blok.niveau; n++) if (n % 10) pool.push(n);
    const gebruik = new Map();
    for (const oef of blok.oefeningen) {
      const n = parseInt(oef.vraag);
      gebruik.set(n, (gebruik.get(n) || 0) + 1);
    }
    for (let i = 0; i < aantal; i++) {
      const laagste = Math.min(...pool.map(n => gebruik.get(n) || 0));
      let vrij = pool.filter(n => (gebruik.get(n) || 0) === laagste);
      const idx = blok.oefeningen.length;
      const min = soort === 'tiental-min' || blok.bewerking === 'aftrekken' ||
        (wissel && (idx % 2 ? !blok.oefeningen[idx-1].tientalMin : Math.random() < .5));
      if (isMozaiek(blok)) {
        const aantallen = Array(10).fill(0);
        for (const oef of blok.oefeningen) aantallen[Math.abs(parseInt(oef.vraag)-oef.antwoord)]++;
        const score = getal => aantallen[min ? getal % 10 : 10 - getal % 10];
        const minste = Math.min(...vrij.map(score));
        vrij = vrij.filter(getal => score(getal) === minste);
      }
      const n = vrij[Math.floor(Math.random() * vrij.length)];
      gebruik.set(n, laagste + 1);
      const sprong = min ? n % 10 : 10 - n % 10;
      blok.oefeningen.push({vraag:n + (min ? ' − ' : ' + ') + sprong, tientalMin:min,
        antwoord:min ? n-sprong : n+sprong, variant:idx % 3});
    }
  }

  function maak(bewerking, niveau, aantal) {
    const vak = kaart(bewerking);
    if (vak.hidden || !vak.classList.contains('gekozen') || vak.dataset.keuze !== bewerking + niveau) return;
    const blok = {id:'tiental-'+Date.now(), bewerking, niveau, brug:'zonder',
      tot100Hulp:vak.querySelector('.vorm').value, tientalStijl:vak.querySelector('.stijl').value, tot100Voorbeeld:vak.querySelector('.voorbeeld').checked,
      opdrachtzin:vak.querySelector('input[type=text]').value.trim() || 'Vul aan.',
      hulpmiddelen:[], oefeningen:[], config:{tientallen:true}};
    vul(blok, aantal);
    return blok;
  }

  return {toon, maak, vul, kleuren, kleurcode, bij, bloem, ster, isMozaiek, mozaiek};
})();
