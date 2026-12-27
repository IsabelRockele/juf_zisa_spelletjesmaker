// Kleine zelfstandige voorbeelden voor de lokale ontwerpfase.
const topics = [
  ['Getalinzicht','getalinzicht','Vul de ontbrekende getallen in.',1,1,'Getallenas'],
  ['Bewerkingen','werkblad_bewerkingen','Reken uit.',3,6,'Gemengd','Optellen','Aftrekken'],
  ['Tafels','tempotoetsen','Los de tafels op.',3,6,'Maaltafels','Deeltafels'],
  ['Cijferen','cijferen','Reken met cijferen.',4,12],
  ['Geld','geld','Tel het geld.',2,1],
  ['Kloklezen','werkblad_kloklezen','Schrijf de tijd digitaal.',3,3,'Hele uren','Halve uren','Kwartieren'],
  ['Kalender','kalender','Welke dag komt erna?',2,2,'Weekdagen'],
  ['Meten','MAB','Vul aan in centimeter.',2,2,'Meter naar centimeter'],
  ['Meetkunde','meetkundebundel','Hoeveel zijden heeft elke figuur?',3,3,'Veelhoeken'],
  ['Vraagstukken','huistaken','Lees en los op.',1,1,'Optellen'],
  ['Rekenpuzzels','rekenpiramide','Vul de rekenpiramides aan.',3,3,'Rekenpiramide'],
  ['Verliefde harten','harten','Vul aan tot 10.',1,1],
  ['Rekenspellen','rekenspellen','Volg het pad.',1,1],
  ['Reken en kleur','reken_en_kleur','Reken en kleur.',1,1]
];
const accents=['#24756b','#365da6','#8c509d','#ad562b'];
function range(n,fn){return Array.from({length:n},(_,i)=>fn(i)).join('')}
function clock(h,m){
  const hand=(angle,length,color,width)=>`<path d="M75 75 V${75-length}" transform="rotate(${angle} 75 75)" stroke="${color}" stroke-width="${width}" stroke-linecap="round"/>`;
  return `<svg class="clock" width="138" viewBox="0 0 150 150">
  <circle cx="75" cy="75" r="71" fill="white" stroke="#579b9e" stroke-width="5"/>
  ${range(60,i=>`<path d="M75 8v${i%5?3:6}" transform="rotate(${i*6} 75 75)" stroke="#486070" stroke-width="${i%5?1:2}"/>`)}
  ${range(12,i=>`<text text-anchor="middle" x="${75+51*Math.sin(i*Math.PI/6)}" y="${80-51*Math.cos(i*Math.PI/6)}" font-size="15" font-weight="800">${i||12}</text>`)}
  ${hand(30*h+m/2,36,'#203653',5)}${hand(6*m,54,'#203653',3)}
  <circle cx="75" cy="75" r="4" fill="#203653"/></svg>`;
}
function exercise(b,i,solutions){
  const s=b.seed+i*5, a=12+s%28, c=2+(s*4)%9, t=2+s%8;
  const line=v=>`<span class="line">${solutions?v:'&nbsp;'}</span>`;
  const value=v=>solutions?v:'';
  if(b.items)return mathText(b.items[i],line);
  const low=b.grade===1;
  switch(b.type){
    case 0:{
      const step=low?1:10, start=(s%3)*step;
      return `<svg width="650" viewBox="0 0 650 70"><path d="M20 10H630" stroke="#33465b" stroke-width="2"/>
      ${range(9,j=>`<g transform="translate(${37+j*72} 0)"><path d="M0 2v17" stroke="#33465b" stroke-width="2"/>
      ${j%2?'<rect x="-25" y="25" width="50" height="36" rx="6" fill="none" stroke="#69849a"/>':''}
      <text y="50" text-anchor="middle" font-size="20" fill="${j%2?'#09685e':'#142738'}">${j%2?value(start+j*step):start+j*step}</text></g>`)}</svg>`;
    }
    case 1:{
      const minus=b.mode===2||(!b.mode&&i%2);
      const x=low?10+s%6:a+20,y=low?c%6+1:c+10, op=minus?'−':'+';
      const out=line(minus?x-y:x+y);
      return `${x} ${op} ${y} = ${out}`;
    }
    case 2:return b.mode?`${t*c} : ${t} = ${line(c)}`:`${c} × ${t} = ${line(c*t)}`;
    case 5:{
      const h=1+s%11,m=[0,30,s%2?15:45][b.mode];
      return clock(h,m)+line(h+'.'+String(m).padStart(2,'0'))+' u.';
    }
    case 6:{
      const days='maandag dinsdag woensdag donderdag vrijdag zaterdag zondag'.split(' ');
      return days[(b.seed+i*3)%7]+' → '+line(days[(b.seed+i*3+1)%7]);
    }
    case 7:return t+' m = '+line(t*100)+' cm';
    case 8:{
      const n=3+(s%4);
      const points=range(n,j=>`${55+46*Math.sin(2*Math.PI*j/n)},${54-46*Math.cos(2*Math.PI*j/n)} `);
      return `<svg width="105" viewBox="0 0 110 110"><polygon points="${points}" fill="#ecf7fa" stroke="#284461" stroke-width="2"/></svg>`+line(n);
    }
    case 9:return `<div class="story">Lina heeft ${t} knikkers. Ze krijgt er ${c} bij. Hoeveel knikkers heeft ze nu?<p>Antwoord &nbsp; ${line(t+c)} knikkers.</p></div>`;
    case 10:{
      const u=1+(s+i)%5;
      return `<svg width="190" viewBox="0 0 180 114">${[t,c,u,t+c,c+u,t+2*c+u].map((v,j)=>`<g transform="translate(${[3,61,119,32,90,61][j]} ${j<3?76:j<5?39:2})"><rect width="57" height="36" rx="4" fill="${j<3?'#eff4fa':'white'}" stroke="#617c91"/><text x="28" y="25" text-anchor="middle" font-size="20">${j<3?v:value(v)}</text></g>`).join('')}</svg>`;
    }
    case 11:return `<span style="color:#ae3c58">♥</span> ${t} + ${line(10-t)} = 10`;
  }
}
