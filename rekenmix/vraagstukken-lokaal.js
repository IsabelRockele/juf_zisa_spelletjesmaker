// Lokale tekstvarianten. Reken in gehele eenheden, ook bij centen en decimalen.
const LokaleVraag=(()=>{
  const kies=lijst=>lijst[Math.floor(Math.random()*lijst.length)];
  const getal=(min,max)=>min+Math.floor(Math.random()*(max-min+1));
  const themas={
    Pasen:['Tijdens de paaszoektocht','paaseitjes'],Kerst:['Op de kerstmarkt','kerstballen'],
    Kerstmis:['Bij de kerstboom','pakjes'],Sinterklaas:['Op het sinterklaasfeest','pepernoten'],
    Lente:['In de lentetuin','tulpen'],Herfst:['Tijdens de herfstwandeling','kastanjes'],
    Winkel:['In de winkel','potloden'],Circus:['Bij het circus','kaartjes'],Kermis:['Op de kermis','jetons'],
    Sport:['In de sporthal','tennisballen'],Dieren:['In het dierenpark','zakjes voer'],Boerderij:['Op de boerderij','eieren']
  };
  const enkelvoud={
    paaseitjes:'paaseitje',kerstballen:'kerstbal',pakjes:'pakje',pepernoten:'pepernoot',
    tulpen:'tulp',kastanjes:'kastanje',potloden:'potlood',kaartjes:'kaartje',jetons:'jeton',
    tennisballen:'tennisbal','zakjes voer':'zakje voer',eieren:'ei',stickers:'sticker',
    kleurpotloden:'kleurpotlood',bonnetjes:'bonnetje',boeken:'boek',knikkers:'knikker',minuten:'minuut'
  };
  function brug(a,b,min){
    while(a||b){
      if(min?a%10<b%10:a%10+b%10>=10)return true;
      a=Math.floor(a/10);b=Math.floor(b/10);
    }
    return false;
  }
  function sommen(s,limiet,aantal,min,decimaal){
    const type=s.type100,keuze=decimaal||limiet<=10?'beide':s.brug;
    if(keuze==='met'&&limiet===20&&aantal===3)return min?[getal(12,18),9,2]:[getal(4,8),8,3];
    for(let i=0;i<2000;i++){
      const waarden=[getal(type?11:Math.max(1,Math.floor(limiet/10)),limiet-aantal+1)];
      if(type&&waarden[0]%10===0)continue;
      let uit=waarden[0];
      for(let j=1;j<aantal;j++){
        const max=(min?uit:limiet-uit)-(aantal-j-1);
        const laag=type==='TE'?11:1,hoog=type==='E'?Math.min(9,max):max;
        if(hoog<laag)break;
        const b=getal(laag,hoog);
        if(keuze==='zonder'&&brug(uit,b,min))break;
        if(keuze==='met'&&!(min?uit%10<b%10:uit%10+b%10>=10))break;
        waarden.push(b);uit+=min?-b:b;
      }
      if(waarden.length===aantal&&uit>0&&!(type&&uit===100))return waarden;
    }
    throw Error('Deze combinatie past niet binnen het bereik. Kies een groter bereik of twee getallen.');
  }
  function maak(s,rows=[]){
    // Verdeel de gekozen soorten ook bij het bijplaatsen van één vraagstuk.
    const opties=(s.vraagsoorten||[]).map(({type})=>({
      type,aantal:rows.filter(v=>v.vraagsoort===type).length
    }));
    const laagste=Math.min(...opties.map(o=>o.aantal));
    const keuze=opties.length?kies(opties.filter(o=>o.aantal===laagste)).type:'';
    const soort=keuze||(s.berekening||'').toLowerCase(),naam=kies(['Noor','Mats','Lina','Amir','Jules','Yara','Finn','Aya']);
    const [plek,dingen]=themas[s.thema.split(' met ')[0]]||(s.thema?['Voor het project “'+s.thema+'”','stickers']:kies([['In de klas','kleurpotloden'],['Op het schoolfeest','bonnetjes'],['In de bib','boeken'],['Op de speelplaats','knikkers']]));
    const drie=s.aantalGetallen==='3'||(s.aantalGetallen==='gemengd'&&Math.random()<.5);
    const winst=soort.startsWith('winst'),geld=soort.startsWith('geld')||winst;
    const cent=geld&&soort.includes('enkel in cent'),komma=s.niveau==='kommagetallen';
    const decimalen=geld?(soort.includes('enkel')||winst?0:2):komma?s.kommaDecimalen.length:0;
    const factor=10**decimalen;
    const max=komma?10**s.kommaPrefix.length-1:Number(s.niveau.slice(3));
    const grens=(max+(komma?1:0))*factor-(komma?1:0);
    const fmt=n=>(n/factor).toFixed(decimalen).replace('.',',');
    const unit=geld?(cent?'cent':'euro'):soort.startsWith('tijd')?'minuten':soort.startsWith('gewicht')?'kg klei':komma?'meter lint':dingen;
    const intro=plek+' ';
    function alternatief(regel){
      const m=regel.match(/^(\d+(?:,\d+)?) ([+×:−]) (\d+(?:,\d+)?) = (\d+(?:,\d+)?)$/);
      if(!m)return regel;
      const [,a,op,b,c]=m;
      if(op==='−')return regel+'  of  '+b+' + '+c+' = '+a;
      if(op===':')return regel+'  of  '+c+' × '+b+' = '+a;
      return a===b?regel:regel+'  of  '+b+' '+op+' '+a+' = '+c;
    }
    function kaart(vraag,lijnen,antwoord,waarde,steps=lijnen.length){
      if(!s.cijferen && !String(s.schema||'').includes('cijfer')){
        if(lijnen.length===1)lijnen=lijnen.map(alternatief);
        else if(lijnen.length===2&&lijnen[0].includes(' × '))lijnen[0]=alternatief(lijnen[0]);
        else if(lijnen.length===2&&lijnen[1].includes(' : '))lijnen[1]=alternatief(lijnen[1]);
      }
      if(waarde==='1'&&enkelvoud[unit])antwoord=antwoord.replace('________ '+unit,'________ '+enkelvoud[unit]);
      const cijfers=Math.max(String(max).length,String(waarde).split(',')[0].replace(/\D/g,'').length);
      const schrijfMm=5+7*cijfers+4*Math.floor((cijfers-1)/3)+(decimalen?4+decimalen*7:0);
      const ruimte='_'.repeat(Math.max(10,Math.ceil(schrijfMm/1.94)));
      return {schrijfMm,vraagsoort:keuze,vraagstuk:vraag,berekening:lijnen.join('\n'),antwoordzin:antwoord.replaceAll("________",ruimte),oplossing:antwoord.replace('________',waarde),stappen:steps};
    }
    if(soort.startsWith('percentages')){
      const pct=kies([10,25,50]),stap=100/pct;
      const n=soort.includes('toegestaan')?getal(2,max):getal(1,Math.floor(max/stap))*stap;
      const uit=String(n/stap).replace('.',',');
      return kaart(intro+'kost een pakket '+n+' euro. '+naam+' krijgt '+pct+'% korting. Hoeveel euro korting is dat?',
        [pct+'% van '+n+' = '+uit+'  of  '+n+' : '+stap+' = '+uit],naam+' krijgt ________ euro korting.',uit);
    }
    if(soort.startsWith('helft')){
      const half=Math.random()<.5,div=half?2:.5;
      const n=half?(soort.includes('toegestaan')?getal(2,max):2*getal(1,Math.floor(max/2))):getal(1,Math.floor(max/2));
      const uit=String(n/div).replace('.',',');
      return kaart(intro+'verzamelt '+naam+' '+n+' euro. Sam verzamelt '+(half?'de helft daarvan':'het dubbele')+'. Hoeveel euro verzamelt Sam?',
        [n+(half?' : 2':' × 2')+' = '+uit+'  of  '+(half?uit+' + '+uit+' = '+n:n+' + '+n+' = '+uit)],'Sam verzamelt ________ euro.',uit);
    }
    if(soort.startsWith('gemiddelde')){
      const k=drie?3:2,n=getal(2,Math.floor(max/k)),d=getal(1,n-1),reeks=drie?[n-d,n+d,n]:[n+d,n-d];
      return kaart(intro+'noteert '+naam+' hoeveel bezoekers er elke dag zijn. De aantallen zijn '+reeks.join(', ')+'. Hoeveel bezoekers zijn er gemiddeld per dag?',
        [reeks.join(' + ')+' = '+k*n,k*n+' : '+k+' = '+n],'Er zijn gemiddeld ________ bezoekers per dag.',n);
    }
    const bewerking=keuze?s.bewerking:soort.startsWith('totaal')?'optellen':winst||/^(verschil|rest)/.test(soort)?'aftrekken':s.bewerking;
    if(bewerking==='vermenigvuldigen'||bewerking==='delen'){
      const maal=bewerking==='vermenigvuldigen';
      const tafels=(maal?s.tafelsVerm:s.tafelsDeel).map(Number);
      const tafel=tafels.length?kies(tafels):getal(2,9);
      const eenheid=geld||/^(tijd|gewicht)/.test(soort)?unit:dingen;
      const groep='groepen';
      const extra=drie?getal(2,6):0;
      if(maal){
        const bereik=s.vermBereik;
        let a,b;
        if(bereik==='exe'){
          a=tafel;b=getal(2,9);
          if(s.vermNotatie==='achteraan')[a,b]=[b,a];
        }else if(bereik==='txe'){
          a=10*getal(1,9);b=tafel;
        }else{
          const [laag,hoog,stap]=bereik.startsWith('hte')?[101,999,1]:bereik==='txte'?[10,90,10]:[11,99,1];
          const limiet=Math.min(max,bereik==='texe'?999:9999)-extra;
          const opties=bereik.endsWith('xte')?Array.from({length:89},(_,i)=>11+i):tafels.length?tafels:[2,3,4,5,6,7,8,9];
          b=kies(opties.filter(x=>laag*x<=limiet));
          if(!b)throw Error('Dit product past niet binnen het niveau. Kies een hoger niveau of een kleiner bereik voor de factoren.');
          a=stap*getal(laag/stap,Math.floor(Math.min(hoog,limiet/b)/stap));
        }
        const lijnen=[a+' × '+b+' = '+a*b];
        if(extra)lijnen.push(a*b+' + '+extra+' = '+(a*b+extra));
        const product=a*b+extra;
        const verhaal=(tekst,vraag,zin)=>kaart(intro+tekst+' '+vraag,lijnen,zin,product);
        const meer=extra?' Er komen nog '+extra+' losse '+eenheid+' bij.':'';
        switch(keuze){
          case 'rij':
            return verhaal('liggen er '+a+' rijen van telkens '+b+' '+eenheid+'.'+meer,
              'Hoeveel '+eenheid+' zijn er in totaal?','Er zijn ________ '+eenheid+'.');
          case 'herhaal':
            return verhaal('verzamelt '+naam+' gedurende '+a+' dagen elke dag '+b+' '+eenheid+'.'+
              (extra?' Daarna verzamelt '+naam+' nog '+extra+' '+eenheid+'.':''),
              'Hoeveel '+eenheid+' verzamelt '+naam+' in totaal?',naam+' verzamelt ________ '+eenheid+'.');
          case 'prijs':
            return verhaal('koopt '+naam+' '+a+' pakketten '+eenheid+' van '+b+' euro per pakket.'+
              (extra?' De levering kost nog '+extra+' euro.':''),
              'Hoeveel euro betaalt '+naam+' in totaal?',naam+' betaalt ________ euro.');
          case 'keer':
            return verhaal('heeft '+naam+' '+a+' '+eenheid+'. Sam heeft '+b+' keer zoveel '+eenheid+' als '+naam+'.'+
              (extra?' Daarna krijgt Sam nog '+extra+' '+eenheid+' bij.':''),
              'Hoeveel '+eenheid+' heeft Sam nu?','Sam heeft ________ '+eenheid+'.');
          case 'combi':
            return verhaal('kiest '+naam+' een prent van '+eenheid+' en een kader. Er zijn '+a+' verschillende prenten en '+b+' verschillende kaders.'+
              (extra?' Daarnaast zijn er '+extra+' unieke kant-en-klare ontwerpen.':''),
              'Uit hoeveel verschillende ontwerpen kan '+naam+' kiezen?',naam+' kan kiezen uit ________ ontwerpen.');
          case 'oppervlak':
            return verhaal('is een rechthoekig terrein '+a+' m lang en '+b+' m breed.'+
              (extra?' Er komt een stuk grond van '+extra+' m² bij.':''),
              'Hoeveel vierkante meter is het terrein in totaal?','De oppervlakte is ________ m².');
          default:
            return verhaal('krijgen '+a+' groepen elk '+b+' '+eenheid+'.'+meer,
              'Hoeveel '+eenheid+' zijn dat in totaal?','Dat zijn ________ '+eenheid+'.');
        }
      }
      const [laag,hoog,twee]={tee:[10,99],htee:[100,999],dhtee:[1000,9999],tete:[10,99,true],htete:[100,999,true]}[s.deelBereik];
      const b=twee?getal(11,hoog===99?30:39):tafel,r=s.deelRest==='ja'?getal(1,b-1):0;
      const q=getal(Math.max(2,Math.ceil((laag-r)/b)),Math.floor((hoog-r-extra)/b)),a=q*b+r;
      const lijnen=[];
      if(extra)lijnen.push((a+extra)+' − '+extra+' = '+a);
      lijnen.push(a+' : '+b+' = '+q+(r?' rest '+r:''));
      const voorraad='heeft '+naam+' '+(a+extra)+' '+eenheid+'. '+(extra?naam+' legt er '+extra+' opzij. ':'');
      const verhaal=(tekst,zin,uit=q)=>kaart(intro+tekst,lijnen,zin,uit);
      const soortDeel=keuze||(s.deelVisie==='aftrekking'?'groepjes':'verdelen');
      switch(soortDeel){
        case 'stuk':
          return verhaal('betaalt '+naam+' '+(a+extra)+' euro voor '+b+' gelijke pakketten '+eenheid+
            (extra?' inclusief '+extra+' euro leveringskosten':'')+'. Hoeveel euro kost één pakket zonder levering?',
            'Een pakket kost ________ euro.');
        case 'een':
          return verhaal('verzamelt '+naam+' '+(a+extra)+' '+eenheid+'. '+(extra?'Daarvan zijn er '+extra+' beschadigd. ':'')+
            naam+' gebruikt '+(extra?'de overige':'alle')+' '+eenheid+' in '+b+' dagen, elke dag evenveel. Hoeveel '+eenheid+' gebruikt '+naam+' per dag?',
            naam+' gebruikt ________ '+eenheid+' per dag.');
        case 'factor':
          return verhaal(voorraad+'Sam heeft '+b+' '+eenheid+'. Hoeveel keer zoveel '+eenheid+' heeft '+naam+(extra?' nog over':'')+' als Sam?',
            naam+' heeft ________ keer zoveel '+eenheid+' als Sam.');
        case 'kleiner':
          return verhaal(voorraad+(extra?'Wat overblijft':'Dat')+' is '+b+' keer zoveel als Sam heeft. Hoeveel '+eenheid+' heeft Sam?',
            'Sam heeft ________ '+eenheid+'.');
        case 'breuk': {
          const noemer=['','','de helft','een derde','een vierde','een vijfde','een zesde','een zevende','een achtste','een negende','een tiende'][b]||'1/'+b;
          return verhaal(voorraad+naam+' geeft '+noemer+' van '+(extra?'de resterende':'de')+' '+eenheid+' aan Sam. Hoeveel '+eenheid+' krijgt Sam?',
            'Sam krijgt ________ '+eenheid+'.');
        }
        case 'extraGroep':
          lijnen.push(q+' + 1 = '+(q+1));
          return verhaal(voorraad+'In elke doos passen maximaal '+b+' '+eenheid+'. Hoeveel dozen zijn er minstens nodig om '+(extra?'de overige':'alle')+' '+eenheid+' in te pakken?',
            'Er zijn minstens ________ dozen nodig.',q+1);
        case 'volledig':
          return verhaal(voorraad+'In elke doos gaan '+b+' '+eenheid+'. Hoeveel dozen kan '+naam+(extra?' met de overige '+eenheid:'')+' volledig vullen?',
            naam+' kan ________ dozen volledig vullen.');
        default: {
          const groepen=soortDeel==='groepjes';
          const vraag=groepen?'In elk zakje gaan '+b+' '+eenheid+'. Hoeveel zakjes kan '+naam+' volledig vullen?':
            naam+' verdeelt '+(extra?'de overige':'de')+' '+eenheid+' eerlijk over '+b+' kinderen. Hoeveel '+eenheid+' krijgt elk kind?';
          const zin=groepen?naam+' kan ________ zakjes vullen.':'Elk kind krijgt ________ '+eenheid+'.';
          const item=verhaal(voorraad+vraag+(r?' Hoeveel blijven er over?':''),zin+(r?' Er blijven er ________ over.':''));
          if(r)item.oplossing=item.oplossing.replace('________',r).replace('Er blijven er 1 over.', 'Er blijft er 1 over.');
          return item;
        }
      }
    }
    const min=bewerking==='aftrekken',verschil=soort.startsWith('verschil');
    const [a,b,c]=sommen(s,grens,drie&&!winst?3:2,min,!!decimalen);
    const teken=min?' − ':' + ',uit=min?a-b:a+b,totaal=c?(min?uit-c:uit+c):uit;
    const lijnen=[fmt(a)+teken+fmt(b)+' = '+fmt(uit)];
    if(c){
      lijnen.push(fmt(uit)+teken+fmt(c)+' = '+fmt(totaal));
      if(!s.cijferen&&!String(s.schema||'').includes('cijfer')){
        lijnen[0]+='  of  '+fmt(b)+' + '+fmt(c)+' = '+fmt(b+c);
        lijnen[1]+='  of  '+fmt(a)+teken+fmt(b+c)+' = '+fmt(totaal);
      }
    }
    if(winst){
      const verlies=Math.random()<.5;
      return kaart(intro+'verkoopt '+naam+' een pakket. De inkoopprijs is '+(verlies?a:b)+' euro en de verkoopprijs is '+(verlies?b:a)+' euro. Hoeveel winst of verlies maakt '+naam+'?',lijnen,naam+' maakt ________.',uit+' euro '+(verlies?'verlies':'winst'));
    }
    const bedrag=n=>fmt(n)+' '+(n===factor?enkelvoud[unit]||unit:unit);
    if(keuze==='meer'||keuze==='minder'){
      const wie=c?'Lou':'Sam';
      const verhaal=intro+'heeft '+naam+' '+bedrag(a)+'. Sam heeft '+bedrag(b)+' '+keuze+' dan '+naam+'. '+
        (c?'Lou heeft '+bedrag(c)+' '+keuze+' dan Sam. ':'');
      return kaart(verhaal+'Hoeveel '+unit+' heeft '+wie+'?',lijnen,wie+' heeft ________ '+unit+'.',fmt(totaal));
    }
    if(keuze==='aanvullen'){
      const verhaal=intro+'heeft '+naam+' in totaal '+bedrag(a)+' nodig. '+naam+' heeft al '+bedrag(b)+'. '+
        (c?'Sam geeft nog '+bedrag(c)+' aan '+naam+'. ':'');
      return kaart(verhaal+'Hoeveel '+unit+' heeft '+naam+' nog nodig?',lijnen,naam+' heeft nog ________ '+unit+' nodig.',fmt(totaal));
    }
    if(keuze==='deel'){
      const verhaal=intro+'verdeelt '+naam+' '+bedrag(a)+' over '+(c?'drie':'twee')+' dozen. In de eerste doos legt '+naam+' '+bedrag(b)+'. '+
        (c?'In de tweede doos legt '+naam+' '+bedrag(c)+'. ':'');
      return kaart(verhaal+'Hoeveel '+unit+' legt '+naam+' in de laatste doos?',lijnen,naam+' legt ________ '+unit+' in de laatste doos.',fmt(totaal));
    }
    if(verschil)return kaart(intro+'heeft '+naam+' '+bedrag(a)+'. Sam heeft '+bedrag(b)+(c?' en krijgt er nog '+bedrag(c)+' bij':'')+'. Hoeveel '+unit+' heeft '+naam+' meer dan Sam?',lijnen,naam+' heeft ________ '+unit+' meer.',fmt(totaal));
    if(soort.startsWith('tijd')){
      const verhaal=min?naam+' heeft '+bedrag(a)+' tijd. De eerste opdracht duurt '+bedrag(b)+(c?' en de tweede duurt '+bedrag(c):'')+'. Hoeveel minuten blijven er over?':
        'De eerste opdracht duurt '+bedrag(a)+', de tweede '+bedrag(b)+(c?' en de derde '+bedrag(c):'')+'. Hoeveel minuten duurt alles samen?';
      return kaart(intro+'doet '+naam+' mee aan een wedstrijd. '+verhaal,lijnen,min?'Er blijven ________ minuten over.':'Alles samen duurt het ________ minuten.',fmt(totaal));
    }
    if(!min&&(soort.startsWith('totaal')||(!keuze&&Math.random()<.5))){
      return kaart(intro+'telt '+naam+' '+bedrag(a)+'. Sam telt '+bedrag(b)+(c?' en Lou telt '+bedrag(c):'')+'. Hoeveel '+unit+' tellen ze samen?',lijnen,'Samen tellen ze ________ '+unit+'.',fmt(totaal));
    }
    const actie=min?(geld?'betaalt':komma||soort.startsWith('gewicht')?'gebruikt':'geeft'):'krijgt';
    const tekst=intro+'heeft '+naam+' '+bedrag(a)+'. '+naam+' '+actie+' '+bedrag(b)+(c?' en daarna nog '+bedrag(c):'')+(actie==='geeft'?' aan Sam':'')+'. ';
    return kaart(tekst+'Hoeveel '+unit+' heeft '+naam+(min?' nog over?':' nu in totaal?'),lijnen,naam+' heeft '+(min?'nog ':'')+'________ '+unit+'.',fmt(totaal));
  }
  return {maak,brug};
})();
