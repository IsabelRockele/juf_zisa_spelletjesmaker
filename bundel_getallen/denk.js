// Opgave en sleutel delen dezelfde gegevens, ook na wisselen van graad.
function maakDenkwerk({rand,pick,shuffle,list,box}){
 const sets={},types=new Map(),breedtes={};
 const cijfers=n=>String(n).replace(/\B(?=(\d{3})+(?!\d))/g,' ');
 const regel=(...v)=>'<div class="dk-regel">'+v.join(' ')+'</div>';
 const kaartjes=a=>'<div class="dk-kaarten">'+a.map(c=>'<b>'+c+'</b>').join('')+'</div>';
 const prent=naam=>{
  const png=naam==='detective'?'zebra-speurder':'zebra-oeps';
  const src=window.denkProefPrenten?.[png]||'https://zisa-denkwerk.pages.dev/'+png+'.png';
  return '<img crossorigin="anonymous" alt="" src="'+src+'">';
 };
 const kop=(titel,naam)=>'<div class="dk-kop">'+(naam?prent(naam):'')+'<strong>'+titel+'</strong></div>';
 const schrijf=(a)=>'<div class="dk-schrijf"><span class="j-sol">'+a+'</span></div>';
 const zin=v=>'<div class="dk-zin">'+v+'</div>';
 for(const g of [1,2,3]){
  const naam='Denkwerk · '+g, items=sets[naam]=[];
  function optie(id,label,titel,tip,breed=285){
   const key='denk'+g+'_'+id;
   items.push([key,label,titel,tip]); types.set(key,{g,id});const kort=['kaarten','verander','rond','as','plaats','dicht'].includes(id)
    ||(g<3&&['midden','ruil','ontbreekt'].includes(id))
    ||(g===1&&['anders','pariteit','fout','mab'].includes(id));
   breedtes[key]=kort?196:breed;
  }
  const rangen=['','T = tientallen, E = eenheden.','H = honderdtallen, T = tientallen, E = eenheden.','D = duizendtallen, H = honderdtallen, T = tientallen, E = eenheden.'][g];
  optie('wissel','Inwisselen','Maak groepjes van tien. Vul het aantal in.',rangen+' Tien van een rang vormen één van de volgende rang.',196);
  optie('terug','Terugwisselen','Wissel om naar de kleinere eenheid. Vul aan.',rangen+' Eén tiental kun je inwisselen voor tien eenheden.',196);
  optie('anders','Anders splitsen','Splits het getal. Kijk goed hoeveel tientallen er al staan.',rangen+' Een tiental minder betekent tien losse eenheden meer.');
  optie('tabel','Eén getal, meer manieren','Vul de tabel aan. Elke rij stelt hetzelfde getal voor.',rangen+' Tel in elke rij de waarden bij elkaar.');
  optie('plaats','De plaats van de nul',g===1?'Welk cijfer staat bij de tientallen? En bij de eenheden? Vul aan.':'Welke rang heeft de nul? Vul de juiste letter in.',rangen);
  optie('ontbreekt','Welke waarde ontbreekt?','Vul de ontbrekende waarde in. De som moet kloppen.',rangen+' Bereken hoeveel je nog tekortkomt.');
  if(g>1)optie('deelbaar','Handig splitsen','Splits in twee delen die je elk door het gegeven getal kunt delen. Vul ook de uitkomst in.','Kies een gemakkelijk veelvoud als eerste deel. De sleutel toont één mogelijke splitsing.');
  if(g<3)optie('mab','Welke blokjes ontbreken?','Bekijk de blokjes. Vul aan wat je nog nodig hebt om het getal te maken.','E is een los blokje, T is een staaf van tien.'+(g===2?' H is een plaat van honderd.':''));
  if(g===3){
   optie('komma','Wisselen na de komma','Vul het aantal in. De waarde blijft gelijk.','Eén tiende is evenveel als tien honderdsten. Eén honderdste is tien duizendsten.');
   optie('nul','Evenveel na de komma','Schrijf hetzelfde getal met twee en met drie cijfers na de komma.','Een nul achteraan na de komma verandert de waarde niet.');
  }
  optie('kaarten','Grootste en kleinste','Maak het grootste en het kleinste getal. Gebruik telkens elk kaartje één keer.','Een getal van meerdere cijfers begint nooit met nul.');
  optie('pariteit','Even of oneven','Gebruik telkens elk kaartje één keer. Maak de twee gevraagde getallen.','Kies eerst het laatste cijfer. Een even getal eindigt op 0, 2, 4, 6 of 8.');
  optie('ruil','Wissel twee cijfers','Wissel het eerste en het laatste cijfer. Hoeveel groter wordt het getal?', 'Schrijf het nieuwe getal en bereken het verschil met het begingetal.');
  if(g>1)optie('dicht','Zo dicht mogelijk','Maak met alle kaartjes het getal dat het dichtst bij het doel ligt. Gebruik elk kaartje één keer.','Vergelijk het verschil met het doel voor het beste getal eronder en erboven.');
  optie('speur','Getallendetective','Lees de aanwijzingen. Welk getal zoekt Zisa?',rangen+' Begin met wat je zeker weet.');
  optie('fout','Zoek de fout','Zisa maakte een fout. Schrijf de splitsing juist. Gebruik één cijfer per vak.',rangen+' Kijk naar de plaats van elk cijfer, ook van een nul.');
  optie('waar','Waar of niet waar?','Omring wat klopt. Leg uit met een berekening.',rangen+' Zet beide kanten om naar eenheden en vergelijk.');
  optie('mogelijk','Welke cijfers passen?','Vervang het vraagteken door één cijfer. Noteer alle mogelijkheden.','Probeer elk cijfer van 0 tot en met 9 en vergelijk de getallen.');
  if(g>1)optie('rond','Grenzen bij afronden','Welk kleinste en welk grootste gehele getal kun je afronden naar het doelgetal?', 'Vanaf de helft rond je naar boven af. Denk ook aan de getallen net onder het doelgetal.');
  optie('verander','Wat verandert er?','Vertrek telkens van het getal bovenaan. Vul het nieuwe getal in.',rangen+' Start elke keer opnieuw bij hetzelfde getal.');
  optie('as','Sprongen ontrafelen','Volg de pijlen. Vul het ontbrekende getal in. Elke sprong is even groot.','Terugrekenen kan door de sprong in de andere richting te maken.');
  optie('midden','Het midden en de afstand','Welk getal ligt precies in het midden? Hoe groot is de afstand tussen de buitenste getallen?','Halveer het verschil. Tel die helft bij het kleinste getal op.');
 }
 function render(o,i){
  const {g,id}=types.get(o.type), rang=['E','T','H','D'], k=10**g;
  const n=rand(2*k,10*k-1),digits=String(n).split('').map(Number);
  const plaatsen=rang.slice(0,g+1).reverse();
  const invul=(a,w=84)=>box(cijfers(a),w);
  const kaart=(s)=>'<div class="dk-werk dk-'+id+' dk-g'+g+'">'+s+'</div>';
  if(id==='plaats'){
   const j=rand(1,g),a=digits.map((v,l)=>l===j?0:v||rand(1,9));
   return kaart(kaartjes(a)+(g===1?regel(box(a[0]),'T',box(0),'E'):regel('Rang van 0',box(plaatsen[j]))));
  }
  if(id==='ontbreekt'){
   const j=rand(0,g);
   return kaart(kop(cijfers(n))+regel(digits.map((v,l)=>l===j?invul(v*10**(g-l),70):cijfers(v*10**(g-l))).join(' + ')));
  }
  if(id==='deelbaar'){
   const d=rand(3,9),u=rand(2,8)*k/10,v=rand(1,g===2?9:89),t=(u+v)*d;
   return kaart(kop(cijfers(t)+' : '+d)+regel(cijfers(t),'=',invul(u*d,72),'+',invul(v*d,72))+regel('Uitkomst',invul(u+v)));
  }
  if(id==='ruil'){
   const a=rand(1,7),b=rand(a+1,9),v=a*k+10*rand(0,k/10-1)+b,verschil=(b-a)*(k-1);
   return kaart(kaartjes([...String(v)])+regel('Nieuw getal',invul(v+verschil,g<3?68:90))+regel('Verschil',invul(verschil)));
  }
  if(id==='mogelijk'){
   const groter=rand(0,1),c=rand(3,6),plek=rand(0,g-1);
   const links=digits.slice();links[plek]='?';digits[plek]=c;
   const goed=list(10).filter(v=>(v||plek!==0)&&(groter?v>c:v<c));
   return kaart(kaartjes(links).replace('<b>?</b>','<b class="dk-zoek">?</b>').replace('</div>','<strong>'+(groter?' &gt; ':' &lt; ')+digits.join('')+'</strong></div>')+schrijf(goed.join(', ')));
  }
  if(id==='rond'){
   const stap=g===2?10:100,doel=rand(2,98)*stap;
   return kaart(kop('Op een '+(g===2?'tiental':'honderdtal'))+zin('Doelgetal '+cijfers(doel))+regel('Kleinste',invul(doel-stap/2))+regel('Grootste',invul(doel+stap/2-1)));
  }
  if(id==='wissel'||id==='terug'){
   const r=rand(0,g-1),v=rand(1,10**(g-r)-1);
   return kaart(id==='wissel'?regel('<b>'+cijfers(v*10)+' '+rang[r]+'</b>','=',box(v,54),rang[r+1]):regel('<b>'+cijfers(v)+' '+rang[r+1]+'</b>','=',box(v*10,g===3?68:60),rang[r]));
  }
  if(id==='anders'||id==='tabel'){
   const t=Math.floor(n/10),rest=n%10,los=rand(1,Math.min(5,t));
   if(id==='anders')return kaart(regel('<b>'+cijfers(n)+'</b>','=',(t-los)+' T en',box(10*los+rest,56),'E'));
   const rijen=[digits,[...digits.slice(0,-2),digits.at(-2)-1,10+rest],...(
    g>1?[[...Array(g-1).fill(0),t,rest]]:[])];
   if(digits.at(-2)===0)rijen[1]=[...Array(g-1).fill(0),t-1,10+rest];
   if(g===1)rijen.push([t-2,20+rest]);
   return kaart(kop(cijfers(n))+'<table><thead><tr>'+plaatsen.map(x=>'<th>'+x+'</th>').join('')+'</tr></thead><tbody>'+rijen.map((a,j)=>'<tr>'+a.map((v,l)=>'<td>'+(j&&l===a.length-j?box(v,54):v)+'</td>').join('')+'</tr>').join('')+'</tbody></table>');
  }
  if(id==='mab'){
   const a=g===1?[rand(2,7),rand(1,8)]:[rand(1,2),rand(2,5),rand(1,7)];
   const r=rand(0,g),mis=rand(1,Math.min(4,a[r]));a[r]-=mis;
   const materiaal=a.map((v,j)=>'<div>'+list(v).map(()=>'<i class="dk-m'+(g-j)+'">'+'<s></s>'.repeat(10**(g-j))+'</i>').join('')+'</div>').join('');
   const doel=a.reduce((s,v)=>10*s+v,0)+mis*10**(g-r);
   return kaart(kop('Maak '+doel)+'<div class="dk-mab">'+materiaal+'</div>'+regel('Nog nodig',box(mis),['E','T','H'][g-r]));
  }
  if(id==='komma'){
   const v=rand(1,39),r=rand(0,1);
   return kaart(zin(v+' '+['tiende','honderdste'][r]+(v>1?'n':''))+regel('=',box(v*10,70),r?'duizendsten':'honderdsten'));
  }
  if(id==='nul'){
   const v=rand(0,9)+','+rand(1,9);
   return kaart(regel(v,'=',box(v+'0',76),'=',box(v+'00',84)));
  }
  if(['kaarten','pariteit','dicht'].includes(id)){
   const a=shuffle([1,3,5,7,9]).slice(0,1).concat(pick([2,4,6,8]));
   a.push(...shuffle(list(10).filter(x=>!a.includes(x)&&(id==='kaarten'||x!==0))).slice(0,g-1));
   shuffle(a);
   function maak(rest,prefix=0){return rest.length?rest.flatMap((v,j)=>!prefix&&!v?[]:maak(rest.filter((_,l)=>l!==j),10*prefix+v)):[prefix]}
   const opties=maak(a).sort((a,b)=>a-b);
   if(id==='dicht'){
    const doel=rand(2,9)*k;
    opties.sort((u,v)=>Math.abs(u-doel)-Math.abs(v-doel));
    if(Math.abs(opties[0]-doel)===Math.abs(opties[1]-doel))return render(o,i);
    return kaart(kop('Doelgetal '+cijfers(doel))+kaartjes(a)+regel('Mijn getal',invul(opties[0],110)));
   }
   const even=id==='pariteit';
   return kaart(kaartjes(a)+regel(even?(g===1?'Even':'Grootste even'):'Grootste',invul(even?opties.filter(v=>v%2===0).at(-1):opties.at(-1),90))+regel(even?(g===1?'Oneven':'Kleinste oneven'):'Kleinste',invul(even?opties.find(v=>v%2):opties[0],90)));
  }
  if(id==='speur'){
   const e=rand(1,4),dubbel=rand(0,1),t=dubbel?2*e:e+3,h=rand(1,8),d=rand(2,9);
   const v=g===1?10*t+e:g===2?100*h+10*t+e:1000*d+100*h+10*t+e;
   const clues=g===1?['Ik heb '+t+' tientallen.',dubbel?'Mijn eenhedencijfer is de helft van '+t+'.':'Mijn eenhedencijfer is 3 kleiner dan mijn tientallencijfer.']:
    ['Ik lig tussen '+cijfers(v-v%k)+' en '+cijfers(v-v%k+k)+'.',...(g===3?['Mijn honderdtallencijfer is '+h+'.']:[]),'Mijn eenhedencijfer is '+e+'.',dubbel?'Mijn tientallencijfer is het dubbele van mijn eenhedencijfer.':'Mijn tientallencijfer is 3 groter dan mijn eenhedencijfer.'];
   return kaart(kop('Wie ben ik?','detective')+'<ul>'+clues.map(s=>'<li>'+s+'</li>').join('')+'</ul>'+regel('Ik ben',invul(v,105)));
  }
  if(id==='fout'){
   const fout=digits.slice();const plek=rand(0,g);fout[plek]=(fout[plek]+rand(1,9))%10;
   return kaart(kop('Oeps!','werkplaats')+zin(cijfers(n)+' = '+fout.map((v,j)=>v+' '+plaatsen[j]).join(' '))+regel(...digits.map((v,j)=>'<span>'+box(v,38)+' '+plaatsen[j]+'</span>')));
  }
  if(id==='waar'){
   const r=rand(1,g),v=rand(1,10**(g-r+1)-1),a=v*10**r,goed=(i+(o.offset||0))%2,b=goed?a:a-10**(r-1);
   return kaart(kop(v+' '+rang[r]+' = '+cijfers(b)+' E')+regel(...['Waar','Niet waar'].map((s,j)=>'<span class="'+(j!==goed?'j-mark':'')+'">'+s+'</span>'))+schrijf(v+' × '+10**r+' = '+cijfers(a)));
  }
  if(id==='verander'){
   const v=10*rand(k/10,9*k/10-1)+(o.brug?9:rand(0,8));
   return kaart(kop('Start bij '+cijfers(v))+regel('1 T erbij',invul(v+10))+regel('1 '+rang[g]+' eraf',invul(v-k))+regel('1 E erbij',invul(v+1)));
  }
  const sprong=pick([1,2,5,10].map(v=>v*k/10)),a=rand(0,10*k-6*sprong-1);
  if(id==='midden')return kaart(regel('<b>'+cijfers(a)+'</b>','—',invul(a+sprong,68),'—','<b>'+cijfers(a+2*sprong)+'</b>')+regel('Afstand',invul(2*sprong)));
  const aantal=rand(2,6),b=a+aantal*sprong,open=(i+(o.offset||0))%3;
  return kaart(regel(open===0?invul(a):'<b>'+cijfers(a)+'</b>','<strong>→</strong>',open===1?invul(b):'<b>'+cijfers(b)+'</b>')+regel(open===2?box(aantal):aantal,'sprongen van',cijfers(sprong)));
 }
 return {sets,types,breedtes,render};
}
