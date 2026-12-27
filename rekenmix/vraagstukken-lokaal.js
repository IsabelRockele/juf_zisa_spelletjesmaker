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
  function maak(s){
    const soort=s.berekening.toLowerCase(),naam=kies(['Noor','Mats','Lina','Amir','Jules','Yara','Finn','Aya']);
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
    function kaart(vraag,lijnen,antwoord,waarde,steps=lijnen.length){
      return {vraagstuk:vraag,berekening:lijnen.join('\n'),antwoordzin:antwoord,oplossing:antwoord.replace('________',waarde),stappen:steps};
    }
    if(soort.startsWith('percentages')){
      const pct=kies([10,25,50]),stap=100/pct;
      const n=soort.includes('toegestaan')?getal(2,max):getal(1,Math.floor(max/stap))*stap;
      const uit=String(n/stap).replace('.',',');
      return kaart(intro+'kost een pakket '+n+' euro. '+naam+' krijgt '+pct+'% korting. Hoeveel euro korting is dat?',
        [pct+'% van '+n+' = '+uit],naam+' krijgt ________ euro korting.',uit);
    }
    if(soort.startsWith('helft')){
      const half=Math.random()<.5,div=half?2:.5;
      const n=half?(soort.includes('toegestaan')?getal(2,max):2*getal(1,Math.floor(max/2))):getal(1,Math.floor(max/2));
      const uit=String(n/div).replace('.',',');
      return kaart(intro+'verzamelt '+naam+' '+n+' euro. Sam verzamelt '+(half?'de helft daarvan':'het dubbele')+'. Hoeveel euro verzamelt Sam?',
        [n+(half?' : 2':' × 2')+' = '+uit],'Sam verzamelt ________ euro.',uit);
    }
    if(soort.startsWith('gemiddelde')){
      const k=drie?3:2,n=getal(2,Math.floor(max/k)),d=getal(1,n-1),reeks=drie?[n-d,n+d,n]:[n+d,n-d];
      return kaart(intro+'noteert '+naam+' hoeveel bezoekers er elke dag zijn. De aantallen zijn '+reeks.join(', ')+'. Hoeveel bezoekers zijn er gemiddeld per dag?',
        [reeks.join(' + ')+' = '+k*n,k*n+' : '+k+' = '+n],'Er zijn gemiddeld ________ bezoekers per dag.',n);
    }
    const bewerking=soort.startsWith('totaal')?'optellen':winst||/^(verschil|rest)/.test(soort)?'aftrekken':s.bewerking;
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
        return kaart(intro+'krijgen '+a+' '+groep+' elk '+b+' '+eenheid+'. '+(extra?naam+' krijgt daarnaast nog '+extra+' '+eenheid+'. ':'')+'Hoeveel '+eenheid+' zijn dat in totaal?',lijnen,'Dat zijn ________ '+eenheid+'.',a*b+extra);
      }
      const [laag,hoog,twee]={tee:[10,99],htee:[100,999],dhtee:[1000,9999],tete:[10,99,true],htete:[100,999,true]}[s.deelBereik];
      const b=twee?getal(11,hoog===99?33:39):tafel,r=s.deelRest==='ja'?getal(1,b-1):0;
      const q=getal(Math.max(2,Math.ceil((laag-r)/b)),Math.floor((hoog-r)/b)),a=q*b+r;
      const verdelen=s.deelVisie==='verdelen',lijnen=[];
      if(extra)lijnen.push((a+extra)+' − '+extra+' = '+a);
      lijnen.push(a+' : '+b+' = '+q+(r?' rest '+r:''));
      const vraag=intro+'heeft '+naam+' '+(a+extra)+' '+eenheid+'. '+(extra?'Daarvan gaan er '+extra+' opzij. ':'')+
        (verdelen?'Verdeel dit eerlijk over '+b+' '+groep+'. Hoeveel '+eenheid+' krijgt elke groep?':'Per groep zijn er '+b+' '+eenheid+' nodig. Hoeveel volledige groepen kun je maken?')+(r?' Hoeveel blijft er over?':'');
      const item=kaart(vraag,lijnen,(verdelen?'Per groep zijn er ________ '+eenheid+'.':'Er zijn ________ volledige groepen.')+(r?' Er blijft ________ over.':''),q);
      item.oplossing=item.oplossing.replace('________',r);
      return item;
    }
    const min=bewerking==='aftrekken',verschil=soort.startsWith('verschil');
    const [a,b,c]=sommen(s,grens,drie&&!winst?3:2,min,!!decimalen);
    const teken=min?' − ':' + ',uit=min?a-b:a+b,totaal=c?(min?uit-c:uit+c):uit;
    const lijnen=[fmt(a)+teken+fmt(b)+' = '+fmt(uit)];
    if(c)lijnen.push(fmt(uit)+teken+fmt(c)+' = '+fmt(totaal));
    if(winst){
      const verlies=Math.random()<.5;
      return kaart(intro+'verkoopt '+naam+' een pakket. De inkoopprijs is '+(verlies?a:b)+' euro en de verkoopprijs is '+(verlies?b:a)+' euro. Hoeveel winst of verlies maakt '+naam+'?',lijnen,naam+' maakt ________.',uit+' euro '+(verlies?'verlies':'winst'));
    }
    const bedrag=n=>fmt(n)+' '+unit;
    if(verschil)return kaart(intro+'heeft '+naam+' '+bedrag(a)+'. Sam heeft '+bedrag(b)+(c?' en krijgt er nog '+bedrag(c)+' bij':'')+'. Hoeveel '+unit+' heeft '+naam+' meer dan Sam?',lijnen,naam+' heeft ________ '+unit+' meer.',fmt(totaal));
    if(soort.startsWith('tijd')){
      const verhaal=min?naam+' heeft '+bedrag(a)+' tijd. De eerste opdracht duurt '+bedrag(b)+(c?' en de tweede duurt '+bedrag(c):'')+'. Hoeveel minuten blijven er over?':
        'De eerste opdracht duurt '+bedrag(a)+', de tweede '+bedrag(b)+(c?' en de derde '+bedrag(c):'')+'. Hoeveel minuten duurt alles samen?';
      return kaart(intro+'doet '+naam+' mee aan een wedstrijd. '+verhaal,lijnen,min?'Er blijven ________ minuten over.':'Alles samen duurt het ________ minuten.',fmt(totaal));
    }
    if(!min&&Math.random()<.5){
      return kaart(intro+'telt '+naam+' '+bedrag(a)+'. Sam telt '+bedrag(b)+(c?' en Lou telt '+bedrag(c):'')+'. Hoeveel '+unit+' tellen ze samen?',lijnen,'Samen tellen ze ________ '+unit+'.',fmt(totaal));
    }
    const actie=min?(geld?'betaalt':komma||soort.startsWith('gewicht')?'gebruikt':'geeft aan Sam'):'krijgt';
    const tekst=intro+'heeft '+naam+' '+bedrag(a)+'. '+naam+' '+actie+' '+bedrag(b)+(c?' en daarna nog '+bedrag(c):'')+'. ';
    return kaart(tekst+'Hoeveel '+unit+' heeft '+naam+(min?' nog over?':' nu in totaal?'),lijnen,naam+' heeft '+(min?'nog ':'')+'________ '+unit+'.',fmt(totaal));
  }
  return {maak,brug};
})();
