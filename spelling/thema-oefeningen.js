/* Oefenvormen voor graad 1, binnen de gewone doel- en woordenroute. */
(function () {
  'use strict';
  const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
  const scenes = {
    tuin: { naam: 'In de tuin', src: window.SpellingPrentPad("afbeeldingen/taferelen/tuin.png"), vragen: [
      ['Waar staat de kip?', 'De kip staat op het hok.'],
      ['Waar zit de mus?', 'De mus zit in de boom.'],
      ['Waar zit de kat?', 'De kat zit voor de deur.']] },
    park: { naam: 'Bij de bank', src: window.SpellingPrentPad("afbeeldingen/taferelen/park.png"), vragen: [
      ['Waar zit de kat?', 'De kat zit op de bank.'],
      ['Waar zit de mus?', 'De mus zit in de boom.'],
      ['Waar is de kip?', 'De kip staat voor het hek.']] },
    huis: { naam: 'Bij het huis', src: window.SpellingPrentPad("afbeeldingen/taferelen/huis.png"), vragen: [
      ['Waar zit de kat?', 'De kat zit in de doos.'],
      ['Waar zit de mus?', 'De mus zit op het hek.'],
      ['Waar is de kip?', 'De kip staat voor de deur.']] }
  };
  const choices = [
    [['a / aa','De m...n staat aan de hemel.','maan'],['o / oo','Ik trek een s...k aan.','sok'],['u / uu','Het v...r is heet.','vuur'],['e / ee','Ik was mij met z...p.','zeep']],
    [['a / aa','De k...t zit op de mat.','kat'],['o / oo','De b...t vaart op zee.','boot'],['e / ee','De b...r slaapt in zijn hol.','beer'],['u / uu','De b...s stopt bij de school.','bus']],
    [['a / aa','De h...n kraait vroeg.','haan'],['o / oo','De v...s loopt in het bos.','vos'],['e / ee','Ik draag een p...t op mijn hoofd.','pet'],['u / uu','De m...r is van steen.','muur']]
  ];
  const wordChoices = [
    [['man / maan','De ... staat bij het hek.','man'],['bot / boot','De ... vaart op zee.','boot'],['kop / koop','Ik ... een brood.','koop'],['bom / boom','In het bos staat een hoge ... .','boom']],
    [['ram / raam','Ik kijk door het ... .','raam'],['bos / boos','De vos woont in het ... .','bos'],['tak / taak','De vogel zit op een ... .','tak'],['pot / poot','De hond geeft een ... .','poot']],
    [['mat / maat','De kat ligt op de ... .','mat'],['rok / rook','Uit de schoorsteen komt ... .','rook'],['man / maan','De ... schijnt in de nacht.','maan'],['bot / boot','De hond bijt op een ... .','bot']]
  ];
  const klank = tekst => (tekst.match(/aa|ee|oo|uu|oe|eu|ui|ie|[aeiou]/) || [''])[0];
  const soort = tekst => klank(tekst).length === 1 ? 0 : /^(aa|ee|oo|uu)$/.test(klank(tekst)) ? 1 : 2;
  const labels = ['korte klank', 'lange klank', 'tweetekenklank'];
  const klankGroepen = new Set(['korte-klanken','lange-klanken','tweeklanken']);
  const eigenInhoud = new Set(['tafereel','zelfzin','volgorde','leestekens','dialoog']);
  const niveaus={code:'verdieping',verbinden:'basis',buitenbeentje:'kern'};
  function doelWoorden(pool) {
    const gezien=new Set();
    return (pool||[]).filter(w=>w?.tekst && /^[a-z]+$/.test(w.tekst) && !gezien.has(w.tekst) && gezien.add(w.tekst));
  }
  function wissel(lijsten) {
    const uit=[];
    for(let i=0;lijsten.some(l=>i<l.length);i++)
      for(const lijst of lijsten) if(lijst[i]) uit.push(lijst[i]);
    return uit;
  }
  // Elke klank krijgt eerst een beurt. Wissel ook de klanksoorten af.
  function meng(woorden) {
    const soorten=new Map();
    for(const w of woorden) {
      const k=w.categorie?.startsWith('tw-') ? w.categorie.slice(3) : klank(w.tekst);
      const groep=w.tekenIndex ?? (/^(aai|ooi|oei|eeuw|ieuw|uw)$/.test(k) ? 3 : soort(w.tekst));
      if(!soorten.has(groep)) soorten.set(groep,new Map());
      const klanken=soorten.get(groep);
      if(!klanken.has(k)) klanken.set(k,[]);
      klanken.get(k).push(w);
    }
    return wissel(wissel([...soorten.values()].map(g=>[...g.values()])));
  }
  function verbindingen(pool) {
    // Alleen eenlettergrepige woorden met een duidelijke beginmedeklinker(groep).
    const gezien=new Set();
    const uniek=meng(doelWoorden(pool)).map(w=>({w,m:w.tekst.match(/^([^aeiouy]+)((?:aai|ooi|oei|eeuw|ieuw|aa|ee|oo|uu|oe|eu|ui|ie|ei|ij|ou|au|[aeiou])[^aeiouy]*)$/)}))
      .filter(x=>x.m && !gezien.has(x.m[1]) && gezien.add(x.m[1]))
      .map(x=>({...x.w,begin:x.m[1],eind:x.m[2]}));
    // Een dubbel begin kan de eerste kandidaat van een klank verdringen.
    return meng(uniek).map(w=>({woord:w.tekst,begin:w.begin,eind:w.eind}));
  }
  function afwijkendeRijen(pool,max=6) {
    const woorden=klankPool(pool),gebruikSoort=new Set(woorden.map(w=>soort(w.tekst))).size>1;
    const sleutel=w=>gebruikSoort?soort(w.tekst):klank(w.tekst);
    const groepen=[...new Set(woorden.map(sleutel))].map(k=>woorden.filter(w=>sleutel(w)===k));
    const rijen=[];
    for(let ronde=0;ronde<max;ronde++) {
      const mogelijk=groepen.filter(g=>g.length>=4 && woorden.some(w=>sleutel(w)!==sleutel(g[0])));
      if(!mogelijk.length) break;
      const groep=mogelijk[ronde%mogelijk.length],andere=woorden.filter(w=>sleutel(w)!==sleutel(groep[0]));
      const rij=Array.from({length:4},(_,i)=>groep[(ronde*4+i)%groep.length].tekst);
      const antwoord=andere[ronde%andere.length].tekst;
      rij.splice((ronde*2+1)%5,0,antwoord);
      if(rijen.some(r=>r.woorden.join('|')===rij.join('|'))) break;
      rijen.push({woorden:rij,antwoord});
    }
    return rijen;
  }
  const zinKlanken = {
    'kort-lang': 'Enkel korte en lange klanken',
    'kort-lang-twee': 'Korte, lange en tweetekenklanken',
    'aai-ooi-oei': 'aai, ooi en oei'
  };
  const zinGroep = waarde => Object.hasOwn(zinKlanken,waarde) ? waarde : 'kort-lang-twee';
  const prentPad = (groep,woord) => window.SpellingPrentPad(`afbeeldingen/graad1/${groep}/${woord}.png`);
  const zinPrenten = {
    'kort-lang': [
      ['mkm-a','kat','De kat zit.'],['lk-aa','maan','De maan is geel.'],['mkm-a','bal','Ik pak de bal.'],
      ['lk-oo','boom','De boom is hoog.'],['mkm-i','vis','De vis zwemt.'],['mkm-e','pen','Ik heb een pen.']],
    'kort-lang-twee': [
      ['tw-oe','boek','Ik lees een boek.'],['tw-ui','huis','Ik woon in een huis.'],['tw-eu','neus','Ik heb een neus.'],
      ['tw-oe','voet','Ik zie een voet.'],['tw-oe','koek','Ik eet een koek.'],['tw-ie','mier','Ik zie een mier.']],
    'aai-ooi-oei': [
      ['tw-aai','haai','Is dat een haai?'],['tw-ooi','hooi','Dat is hooi.'],['tw-oei','boei','Dit is een boei.'],
      ['tw-oei','roei','Ik roei.'],['tw-ooi','gooi','Ik gooi.'],['tw-aai','kraai','Dat is een kraai.']]
  };
  // De getallen bepalen de vaste volgorde van de losse woorden, ook bij opnieuw afdrukken.
  const volgordeZinnen = {
    'kort-lang': [
      ['De kat zit op de mat.', [2,4,0,3,1,5]],
      ['De mus zit in de boom.', [5,1,3,0,2,4]],
      ['De man zit op de bank.', [5,3,0,2,1,4]],
      ['De kip staat op het hok.', [4,1,0,3,2,5]]],
    'kort-lang-twee': [
      ['Ik eet een koek.', [1,2,0,3]],
      ['De muis zit in de tuin.', [2,4,0,3,1,5]],
      ['Waar is het boek?', [2,0,3,1]],
      ['De reus ziet een mier.', [4,1,3,0,2]]],
    'aai-ooi-oei': [
      ['De kraai is in de kooi.', [2,4,0,3,1,5]],
      ['Ik roei om de boei.', [3,1,4,0,2]],
      ['Is er hooi in de kooi?', [5,1,3,0,2,4]],
      ['De haai is naast de boei.', [4,1,0,3,2,5]]]
  };
  function prentKeuzes(groep) {
    if(zinGroep(groep)==='aai-ooi-oei') return {
      dingen: {naam:'Haai, hooi en boei',src:prentPad('tw-aai','haai'),lossePrenten:true,
        vragen:[['Wat zwemt in de zee?','De haai zwemt in de zee.',prentPad('tw-aai','haai')],['Wat ligt hier?','Hier ligt hooi.',prentPad('tw-ooi','hooi')],['Wat is rood en wit?','De boei is rood en wit.',prentPad('tw-oei','boei')]]},
      doen: {naam:'Zwaaien, gooien en roeien',src:prentPad('tw-aai','zwaai'),lossePrenten:true,
        vragen:[['Wat doe je?','Ik zwaai.',prentPad('tw-aai','zwaai')],['Wat doe je met de bal?','Ik gooi de bal.',prentPad('tw-ooi','gooi')],['Wat doe je in de boot?','Ik roei in een boot.',prentPad('tw-oei','roei')]]}
    };
    const opties=JSON.parse(JSON.stringify(scenes));
    if(groep==='kort-lang') {
      // Dezelfde duidelijke prenten, zonder eu in deur of ui in huis.
      opties.tuin.vragen[2]=['Waar zit de kat?','De kat zit op de mat.'];
      opties.huis.vragen[2]=['Waar staat de kip?','De kip staat voor de trap.'];
    }
    return opties;
  }
  function schrijfZin(zin,opties) {
    const tekst=opties.zinHoofdletter ? zin : zin[0].toLowerCase()+zin.slice(1);
    return opties.zinLeesteken ? tekst : tekst.replace(/[.!?]$/,'');
  }
  function zinOpdracht(groep) {
    if(groep==='aai-ooi-oei') return 'Gebruik alleen woorden met aai, ooi of oei. Kleine woorden zoals ik, de en is mogen ook.';
    if(groep==='kort-lang') return 'Gebruik alleen woorden met korte en lange klanken.';
    return 'Gebruik alleen korte en lange klanken en de klanken ie, eu, ui en oe.';
  }
  const forms = [
    ['klankmix','Klanken oefenen: gecombineerd werkblad','Klank opschrijven, ontbrekende klank invullen en waar mogelijk het afwijkende woord zoeken',8],
    ['sorteren','Klanken in kolommen sorteren','Schrijf je gekozen woorden bij de korte, lange of tweetekenklank',9],
    ['buitenbeentje','Welk woord past niet in de rij?','Zoek de afwijkende klanksoort of klank en schrijf dat woord op',6],
    ['code','Lettercode ontcijferen','Verdieping: zet de getallen om in letters en ontdek de gekozen woorden',8],
    ['verbinden','Verbind het begin en het einde van het woord','Basis: verbind het begin en het einde van de gekozen woorden',4],
    ['klinkers','Klinker of tweetekenklank opschrijven','Haal de klank uit je gekozen woorden',8],
    ['symbolen','Een teken vervangen door een klank','Bekijk de prent en vervang het teken door de ontbrekende klank',8],
    ['klankzin','De juiste klank in een zin','Kies de korte of lange klank en schrijf het hele woord',6],
    ['woordzin','Het passende woord kiezen','Vergelijk twee woorden en kies het woord dat past in de zin',6],
    ['invulzin','Zinnen aanvullen met een woordbank','Gebruik je gekozen woorden in korte zinnen',6],
    ['prenten','Lidwoord en woord bij een prent','Schrijf de of het en het gekozen woord bij de prent',6],
    ['bedek','Kijk, bedek, schrijf en kijk na','Oefen je gekozen woorden in drie schrijfrondes',6],
    ['tafereel','Hele zinnen schrijven bij een prent','Kies één of meer kijkprenten. Bij elke prent horen drie vragen.',3],
    ['zelfzin','Schrijf een zin bij elke prent','Zes prenten met elk twee schrijflijnen, drie prenten per blad',6],
    ['volgorde','Woorden in de juiste volgorde','Orden de woorden en schrijf een volledige zin',4],
    ['leestekens','Punt, vraagteken en uitroepteken','Kies het juiste teken op het einde van de zin',6],
    ['dialoog','Soorten zinnen en een korte dialoog','Herken de zinsoort en vul de eindtekens in een gesprekje in',6]
  ].map(([id,naam,uitleg,max])=>({id,naam,uitleg,max}));
  function klankPool(pool) {
    const gezien = new Set();
    const data = window.SpellingWoordenbibliotheek?.graad1 || {};
    return pool.filter(w => {
      if (!w?.tekst || gezien.has(w.tekst)) return false;
      if (!klankGroepen.has(data[w.categorie]?.groep)) return false;
      if (!/^[^aeiouy]*(aa|ee|oo|uu|ie|oe|eu|ui|[aeiou])[^aeiouy]*$/.test(w.tekst)) return false;
      const verwachteSoort=['korte-klanken','lange-klanken','tweeklanken'].indexOf(data[w.categorie]?.groep);
      if(soort(w.tekst)!==verwachteSoort) return false;
      gezien.add(w.tekst); return true;
    });
  }
  const tekens = ['●','▬','▲','★'];
  const tekenLabels = [...labels,'andere klankgroep'];
  function tekenWoorden(pool,metPrent=true) {
    // Eerst afwisselen tussen klanksoorten, daarbinnen tussen klanken.
    const kandidaten = [];
    const data = window.SpellingWoordenbibliotheek.graad1;
    for (const w of doelWoorden(pool.filter(w=>!metPrent || w.afbeelding))) {
      const groep = data[w.categorie]?.groep;
      if (!klankGroepen.has(groep)) continue;
      const k = w.categorie.startsWith('tw-') ? w.categorie.slice(3) : klank(w.tekst);
      const i = ['aai','ooi','oei','eeuw','ieuw','uw'].includes(k) ? 3 :
        ['korte-klanken','lange-klanken','tweeklanken'].indexOf(groep);
      if (!k || !w.tekst.includes(k) || (i!==3 && !klankPool([w]).length)) continue;
      kandidaten.push({...w,tekenIndex:i,opgave:w.tekst.replace(k,tekens[i])});
    }
    return meng(kandidaten);
  }
  function tekenRooster(ws,opl,cfg,open) {
    const uitleg=tekens.map((t,i)=>`<span data-uitleg="${i}">${t} ${tekenLabels[i]}</span>`).join('');
    const cellen=ws.map(w=>{
      const prent=open?'':window.SpellingAfbHelper.html(w,{grootte:80,graad:1}).replace(/alt="[^"]*"/,'alt="Prent bij het woord"');
      return `<div class="to-tekenkaart" data-woord="${esc(w.tekst)}" data-teken="${w.tekenIndex}">
        ${prent}<div class="to-tekenantwoord"><strong>${esc(w.opgave)}</strong>${lijn(w.tekst,opl,cfg,230)}</div></div>`;
    }).join('');
    return `<div class="to-tekens"><div class="to-legenda">${uitleg}</div><div class="to-prenten to-tekenrooster">${cellen}</div>${open?'<small>'+(opl?'Voorbeeldantwoorden. Een ander woord met de juiste klanksoort mag ook.':'Soms passen er meerdere woorden. Schrijf er telkens één op.')+'</small>':''}</div>`;
  }
  function zinVoor(w) {
    return window.SpellingZinnen?.graad1?.[w.tekst]?.find(s =>
      s.toLowerCase().split(/[^a-z]+/).includes(w.tekst));
  }
  function keuzeRijen(id, pool) {
    const set = new Set(pool.map(w=>w.tekst));
    const gekozenKlanken = new Set(pool.map(w=>klank(w.tekst)));
    const gezien = new Set();
    return (id === 'klankzin' ? choices : wordChoices).flat().filter(r => {
      if (!set.has(r[2]) || gezien.has(r[2])) return false;
      // Ook de afleider moet binnen de werkelijk gekozen klanken vallen.
      const alternatieven=r[0].split(' / ');
      if(!alternatieven.every(keuze=>gekozenKlanken.has(id==='klankzin'?keuze:klank(keuze)))) return false;
      gezien.add(r[2]); return true;
    });
  }
  function pastBijDoelen(id, graad, ids, geselecteerdeWoorden) {
    if(id==='code' || id==='verbinden') {
      const data=window.SpellingWoordenbibliotheek?.['graad'+graad] || {};
      const pool=Array.isArray(geselecteerdeWoorden) ? geselecteerdeWoorden.filter(w=>ids.includes(w.categorie) && !['zinnen-klankzuiver','leestekens'].includes(data[w.categorie]?.groep)) : ids.flatMap(cat=>(data[cat]?.woorden||[]).filter(w=>!['zinnen-klankzuiver','leestekens'].includes(data[cat]?.groep)).map(w=>({...w,categorie:cat})));
      if(id==='code') return doelWoorden(pool).length>0;
      const rijen=verbindingen(pool);
      return rijen.length>=3 && new Set(rijen.map(r=>r.eind)).size>=2;
    }
    if (graad !== 1) return false;
    if (id === 'tafereel' || id === 'zelfzin') return ids.includes('zinnen-prent-g1');
    if (id === 'volgorde') return ids.includes('zinnen-volgorde-g1');
    if (id === 'leestekens' || id === 'dialoog') return ids.includes('leestekens-eind-g1');
    const data = window.SpellingWoordenbibliotheek?.graad1 || {};
    if(id==='symbolen') {
      const selectie=Array.isArray(geselecteerdeWoorden) ? geselecteerdeWoorden.filter(w=>ids.includes(w.categorie))
        : ids.flatMap(categorie=>(data[categorie]?.woorden||[]).map(w=>({...w,categorie})));
      return tekenWoorden(selectie).length>0;
    }
    const pool = klankPool(Array.isArray(geselecteerdeWoorden)
      ? geselecteerdeWoorden.filter(w=>ids.includes(w.categorie))
      : ids.flatMap(cat => (data[cat]?.woorden || []).map(w=>({...w,categorie:cat}))));
    if (id === 'sorteren') {
      const gekozenSoorten=new Set(ids.map(cat=>data[cat]?.groep).filter(g=>klankGroepen.has(g)));
      if(gekozenSoorten.size<2) return false;
      const actief=Array.isArray(geselecteerdeWoorden)
        ? klankPool(geselecteerdeWoorden.filter(w=>ids.includes(w.categorie))) : pool;
      return new Set(actief.map(w=>soort(w.tekst))).size>1;
    }
    if (id === 'buitenbeentje') return afwijkendeRijen(pool,1).length>0;
    if (id === 'klankzin' || id === 'woordzin') return keuzeRijen(id,pool).length > 0;
    if (id === 'invulzin') return pool.some(zinVoor);
    if (id === 'prenten') return pool.some(w=>w.afbeelding && w.lidwoord);
    return pool.length > 0;
  }
  function maakBlok(id, pool, opties = {}) {
    const def = forms.find(f=>f.id===id);
    if (!def) throw new Error('Onbekende oefenvorm');
    const n = Math.max(id==='verbinden'?3:1,Math.min(opties.extraRijen ? pool.length : def.max,Number(opties.aantalWoorden)||def.max));
    const alle = klankPool(pool || []);
    const b = {...def, woorden:meng(alle).slice(0,n)};
    if(id==='klankmix') {
      b.blokken=[maakBlok('klinkers',b.woorden,{aantalWoorden:4})];
      const rest=tekenWoorden(pool.filter(w=>!b.blokken[0].woorden.some(x=>x.tekst===w.tekst)),false);
      const gezien=new Set();
      const open=rest.filter(w=>!gezien.has(w.opgave) && gezien.add(w.opgave)).slice(0,4);
      if(open.length) b.blokken.push({id:'symbolen',woorden:open});
      const over=alle.filter(w=>!open.some(x=>x.tekst===w.tekst));
      if(afwijkendeRijen(over,1).length) b.blokken.push(maakBlok('buitenbeentje',over,{aantalWoorden:2}));
    }
    if(id==='code') b.woorden=meng(doelWoorden(pool)).slice(0,n);
    if(id==='verbinden') {
      const kandidaten=verbindingen(pool),eerste=kandidaten[0];
      const tweede=kandidaten.find(r=>r.eind!==eerste?.eind);
      b.delen=[eerste,tweede,...kandidaten.filter(r=>r!==eerste && r!==tweede)].filter(Boolean).slice(0,n);
      if(b.delen.length<3 || new Set(b.delen.map(r=>r.eind)).size<2) throw new Error('Kies minstens drie passende woorden met verschillende begin- en eindstukken.');
      b.woorden=b.delen.map(r=>({tekst:r.woord}));
    }
    if(id==='buitenbeentje') {
      b.rijen=afwijkendeRijen(pool,n);
      if(!b.rijen.length) throw new Error('Kies minstens vier woorden met dezelfde klank(soort) en één met een andere klank(soort).');
    }
    if (id === 'sorteren') {
      b.soorten=[...new Set(b.woorden.map(w=>soort(w.tekst)))].sort();
      if (b.soorten.length<2) throw new Error('Kies voor sorteren woorden uit minstens twee klanksoorten.');
    }
    if (id === 'prenten') b.woorden=meng(alle.filter(w=>w.afbeelding && w.lidwoord)).slice(0,n);
    if (['tafereel','zelfzin','volgorde'].includes(id)) b.klankgroep=zinGroep(opties.klankgroep);
    if (id === 'tafereel') {
      const prenten=prentKeuzes(b.klankgroep);
      Object.assign(b,JSON.parse(JSON.stringify(prenten[opties.prent] || Object.values(prenten)[0])));
    }
    if (id === 'zelfzin') b.prenten=zinPrenten[b.klankgroep].map(([groep,woord,antwoord])=>({src:prentPad(groep,woord),antwoord:schrijfZin(antwoord,opties)}));
    if (id === 'klankzin' || id === 'woordzin') {
      b.rijen=keuzeRijen(id,alle).slice(0,n);
      if (!b.rijen.length) throw new Error('Kies bij Woorden ook woorden waarvoor een passende keuzezin bestaat, zoals kat, maan, boot of bus.');
    }
    if (id === 'invulzin') {
      b.woorden=meng(alle.filter(zinVoor)).slice(0,n);
      b.rijen=b.woorden.map(w=>[zinVoor(w).replace(new RegExp('\\b'+w.tekst+'\\b','i'),'........'),w.tekst]);
      b.bank=b.woorden.map(w=>w.tekst).reverse();
    }
    if (id === 'symbolen') {
      b.woorden=tekenWoorden(pool).slice(0,n);
      if(!b.woorden.length) throw new Error('Kies voor deze oefening minstens één klankwoord met een prent.');
    }
    if (!eigenInhoud.has(id) && !b.woorden.length) throw new Error('Deze oefening heeft geen passende woorden in jouw selectie. Kies woorden bij de korte, lange of tweetekenklanken.');
    if (id === 'leestekens') b.vragen = [
      ['Waar is mijn boek','?'],['Mijn jas hangt aan de kapstok','.'],['Pas op voor die bal','!'],
      ['Kom je morgen spelen','?'],['Ik eet graag soep','.'],['Hoera, we winnen','!']];
    if (id === 'volgorde') b.vragen=volgordeZinnen[b.klankgroep].map(([zin,volgorde])=>{
      const antwoord=schrijfZin(zin,opties);
      const woorden=antwoord.split(' ');
      return [volgorde.map(i=>woorden[i]).join(' / '),antwoord];
    });
    return b;
  }
  function afbeelding(w) { return window.SpellingAfbHelper.html(w,{grootte:112,graad:1}); }
  function lossePrent(src, alt) {
    const prenten = window.SpellingAfbeeldingen;
    const img = `<img src="${esc(prenten?.prentbron(src) || src)}" alt="${esc(alt)}">`;
    return prenten?.metPrentbijschrift(src, img) || img;
  }
  function lijn(antwoord,opl,cfg,breedte=400) {
    const sl=window.SpellingSchrijflijnen;
    const h=sl ? sl.hoogteInPx(cfg.lijnhoogte) : 20;
    // Antwoord op dezelfde basislijn als de bestaande schrijflijn-canvas.
    return `<div class="to-lijn">${sl ? sl.htmlCanvas(cfg.lijntype,cfg.lijnhoogte,breedte) : '<div class="to-lijn-fallback"></div>'}${opl?`<span style="top:${5+h*2-22}px">${esc(antwoord)}</span>`:''}</div>`;
  }
  function vragen(rijen,opl,cfg,metWoord=false) {
    return rijen.map(([q,a])=>`<div class="to-vraag"${metWoord?` data-woord="${esc(a)}"`:""}><div>${esc(q)}</div>${lijn(a,opl,cfg)}</div>`).join('');
  }
  const bank = woorden => `<div class="to-bank">${woorden.map(esc).join(' · ')}</div>`;
  const opdrachten = {
    klankmix:[],
    sorteren:['Lees de woorden.','Schrijf elk woord in de juiste kolom.'],
    buitenbeentje:['Lees de woorden in elke rij.','Schrijf het woord op dat niet in de rij past.','Kijk het woord nog eens goed na.'],
    code:['Kijk naar de lettercode.','Schrijf bij elk getal de juiste letter.','Kijk het woord nog eens goed na.'],
    verbinden:['Lees het begin van elk woord.','Verbind het met een passend einde.','Schrijf de gevonden woorden op.'],
    klinkers:['Lees het woord.','Schrijf alleen de klinker of de tweetekenklank.'],
    symbolen:['Bekijk de prent. Vervang het teken door de juiste klank.','Schrijf het hele woord op.'],
    klankzin:['Lees de zin.','Kies de juiste klank.','Schrijf het woord op.'],
    woordzin:['Lees de zin.','Kies het juiste woord.','Schrijf het woord naast de zin.'],
    invulzin:['Lees de zin.','Kies een woord uit het kader.','Schrijf het woord op de lijn in de zin.'],
    prenten:['Kijk naar de prent.','Schrijf de of het en het woord op.','Kijk het woord nog eens goed na.'],
    bedek:['Lees het woord goed en dek dan af.','Schrijf het woord op. Dek ook de vorige pogingen af.','Kijk de woorden goed na.'],
    tafereel:['Lees de vraag.','Schrijf het antwoord in een zin.'],
    zelfzin:['Kijk naar elke prent.','Bedenk en schrijf bij elke prent één zin.','Is je zin lang? Schrijf verder op de tweede lijn.'],
    leestekens:['Lees elke zin.','Vul een punt, vraagteken of uitroepteken in: . ? !'],
    dialoog:['Schrijf het juiste leesteken bij elke zinsoort.','Lees het gesprekje. Vul de leestekens in.'],
    volgorde:['Lees de woorden.','Zet de woorden in de juiste volgorde.','Schrijf de hele zin op.']
  };
  function inhoud(b,opl,cfg) {
    const ws=b.woorden;
    switch(b.id) {
      case 'klankmix': return b.blokken.map((blok,i)=>{
        const tekst=blok.id==='klinkers'?(blok.woorden.some(w=>soort(w.tekst)===2)?'Lees het woord. Schrijf alleen de klinker of de tweetekenklank.':'Lees het woord. Schrijf alleen de klinker.')
          :blok.id==='symbolen'?'Bedenk zelf een woord dat bij het teken past. Schrijf het hele woord op.'
          :'Lees de woorden. Schrijf het woord op dat niet in de rij past.';
        return `<section class="to-mix-blok"><div class="ov01-stappen"><div class="ov01-stappen-label spelling-opdracht-doel">Opdracht ${i+1}:</div><div class="ov01-stap-rij"><span class="ov01-vakje"></span><span>${tekst}</span></div></div>${inhoud({...blok,open:true},opl,cfg)}</section>`;
      }).join('');
      case 'sorteren': return bank(ws.map(w=>w.tekst))+`<div class="to-kolommen" style="grid-template-columns:repeat(${b.soorten.length},1fr)">${b.soorten.map(i=>`<section><strong>${labels[i]}</strong>${ws.filter(w=>soort(w.tekst)===i).map(w=>lijn(w.tekst,opl,cfg)).join('')}</section>`).join('')}</div>`;
      case 'klinkers': return `<div class="to-tweekolommen to-klanklijnen">${ws.map(w=>`<div data-woord="${esc(w.tekst)}"><span>${esc(w.tekst)}:</span>${lijn(klank(w.tekst),opl,cfg,76)}</div>`).join('')}</div>`;
      case 'buitenbeentje': return b.rijen.map(r=>`<div class="to-afwijkend" data-reeks="${esc(r.woorden.join('|'))}"><div>${r.woorden.map(w=>`<span>${esc(w)}</span>`).join('')}</div>${lijn(r.antwoord,opl,cfg,145)}</div>`).join('');
      case 'code': return `<table class="to-code"><tr>${Array.from('abcdefghijklmnopqrstuvwxyz',c=>`<td>${c}</td>`).join('')}</tr><tr>${Array.from({length:26},(_,i)=>`<td>${i+1}</td>`).join('')}</tr></table><div class="to-tweekolommen to-codewoorden">${ws.map(w=>`<div data-woord="${esc(w.tekst)}"><span>${Array.from(w.tekst,c=>c.charCodeAt(0)-96).join(' – ')}</span>${lijn(w.tekst,opl,cfg)}</div>`).join('')}</div>`;
      case 'verbinden': {
        const rechts=[...new Set(b.delen.map(r=>r.eind))].reverse();
        return `<div class="to-verbind"><div>${b.delen.map(r=>`<p>${esc(r.begin)} <b>●</b></p>`).join('')}</div><div>${rechts.map(r=>`<p><b>●</b> ${esc(r)}</p>`).join('')}</div></div>
          <small>Je mag een einde meer dan één keer gebruiken.</small>
          <div class="to-verbind-woorden">${b.delen.map(r=>lijn(r.woord,opl,cfg)).join('')}</div>
          ${opl?'<small>Voorbeeldwoorden. Een andere verbinding die een juist woord vormt, mag ook.</small>':'<small>Soms kun je met hetzelfde begin verschillende woorden maken.</small>'}
          <div class="to-verbind-extra"><div class="ov01-stappen"><div class="ov01-stappen-label">Extra opdracht:</div><div class="ov01-stap-rij"><span class="ov01-vakje"></span><span>Kies één woord. Gebruik het in een zin.</span></div></div>
          ${lijn('',false,cfg)}${lijn('',false,cfg)}${opl?'<small>Eigen antwoord: de zin bevat een gevonden woord.</small>':'<small>Lees je zin nog eens na.</small>'}</div>`;
      }
      case 'symbolen': return tekenRooster(ws,opl,cfg,b.open);
      case 'klankzin': case 'woordzin': return vragen(b.rijen.map(([k,z,a])=>[`${k} — ${z}`,a]),opl,cfg,true);
      case 'invulzin': return bank(b.bank)+b.rijen.map(([zin,antwoord])=>{
        const plek=zin.indexOf('........');
        return `<div class="to-invulrij" data-woord="${esc(antwoord)}">${esc(zin.slice(0,plek))}${lijn(antwoord,opl,cfg,152)}${esc(zin.slice(plek+8))}</div>`;
      }).join('');
      case 'prenten': return `<div class="to-prenten">${ws.map(w=>`<div data-woord="${esc(w.tekst)}">${afbeelding(w)}${lijn(`${w.lidwoord} ${w.tekst}`,opl,cfg)}</div>`).join('')}</div>`;
      case 'tafereel': return (b.lossePrenten ? b.vragen.map(([q,a,src],i)=>`<div class="to-prentvraag">${lossePrent(src, `Prent ${i+1}`)}<div>${vragen([[q,a]],opl,cfg)}</div></div>`).join('') : `<img class="to-tafereel" src="${esc(b.src)}" alt="${esc(b.naam)}">${vragen(b.vragen,opl,cfg)}`)+(opl?'<small>Voorbeeldantwoorden; een andere juiste zin mag ook.</small>':'');
      case 'zelfzin': return b.prenten.map((p,i)=>`<div class="to-zinrij">
        ${lossePrent(p.src, `Prent ${i+1}`)}
        <div>${lijn(p.antwoord,opl,cfg,520)}${lijn('',false,cfg,520)}</div>
      </div>`).join('')+(opl?'<small>Dit zijn voorbeeldzinnen. Een andere zin die bij de prent en de gekozen klanken past, is ook goed.</small>':'');
      case 'leestekens': return b.vragen.map(([q,a])=>`<div class="to-tekenzin">${esc(q)} <span class="to-tekenvak">${opl?esc(a):''}</span></div>`).join('');
      case 'dialoog': return [['Een zin die iets vertelt','.'],['Een zin die iets vraagt','?'],['Een zin die iets roept','!']].map(([q,a])=>`<div class="to-tekenzin">${q} <span class="to-tekenvak">${opl?a:''}</span></div>`).join('')+'<p>Vul de eindtekens in.</p>'+[['Mila: Dag Noor','!'],['Noor: Ga je mee naar het park','?'],['Mila: Ja, dat is leuk','!']].map(([q,a])=>`<div class="to-tekenzin">${q} <span class="to-tekenvak">${opl?a:''}</span></div>`).join('')+(opl?'<small>Bij “Dag Noor” en “Ja, dat is leuk” kan ook een punt.</small>':'');
      case 'volgorde': return vragen(b.vragen,opl,cfg);
      case 'bedek': return `<table class="to-bedek"><thead><tr><th>Woord</th><th>Ronde 1</th><th>Ronde 2</th><th>Ronde 3</th></tr></thead><tbody>${ws.map(w=>`<tr data-woord="${esc(w.tekst)}"><th>${esc(w.tekst)}</th>${[1,2,3].map(()=>`<td>${lijn(w.tekst,opl,cfg)}</td>`).join('')}</tr>`).join('')}</tbody></table>`;
      default: throw new Error('Onbekend oefenblok');
    }
  }
  const kijkGroepen = {
    kort:'Enkel korte klanken',lang:'Enkel lange klanken',twee:'Enkel tweetekenklanken',...zinKlanken
  };
  function kijkInstellingen(state) {
    const groep=Object.hasOwn(kijkGroepen,state.klankgroep)?state.klankgroep:'kort';
    const prenten=window.SpellingKijkprenten[groep];
    const gekozen=state.kijkKeuze?.[groep] || [];
    return `<div class="zb-oef-rij"><label for="klanken-g1-tafereel">Welke klanken?</label>
      <select id="klanken-g1-tafereel" class="zb-zin-klankgroep" data-oef="g1-tafereel">
      ${Object.entries(kijkGroepen).map(([id,naam])=>`<option value="${id}" ${id===groep?'selected':''}>${esc(naam)}</option>`).join('')}</select></div>
      <p class="zb-oef-info">De prenten, vragen en voorbeeldzinnen passen bij je klankkeuze. Alleen vaste hulpwoorden zoals de, het, is en op mogen afwijken.</p>
      <fieldset class="to-scene-keuze"><legend>Kies één of meer kijkprenten</legend>
      <p>Elke prent krijgt een eigen A4 met drie vragen.</p>
      <div class="to-scene-kaarten">${prenten.map(s=>`<label><input type="checkbox" class="zb-prent-keuze" data-oef="g1-tafereel" value="${s.id}" ${gekozen.includes(s.id)?'checked':''}><img src="${s.src}" alt=""><span>${esc(s.naam)}</span></label>`).join('')}</div>
      <p role="status" class="kijk-aantal">${gekozen.length} van 6 gekozen</p></fieldset>`;
  }
  function kijkBlad(s,opl,cfg){
    return `<div class="werkblad to-blad lijnhoogte-${esc(cfg.lijnhoogte)}" data-oefenvorm="tafereel" data-kijkprent="${s.id}">
      <div class="ov01-header"><div class="ov01-naam-rij"><span>Naam:</span><span class="ov01-lijn-naam"></span><span>Datum:</span><span class="ov01-lijn-datum"></span></div>
      <h2 class="ov01-titel">${esc(s.naam)}${opl?'<span class="oplossingen-badge">OPLOSSINGEN</span>':''}</h2></div>
      <div class="ov01-stappen"><div class="ov01-stappen-label">Opdracht:</div>
      <div class="spelling-opdracht-doel">Let op de prent. Vorm een zin.</div>
      Start met een hoofdletter. Zet een punt.</div>
      <img class="kijk-beeld" src="${s.src}" width="500" height="414" alt="${esc(s.naam)}">
      ${s.vragen.map(([q,a],i)=>`<div class="kijk-vraag"><strong>${i+1}.</strong> ${esc(q)}${lijn(a,opl,cfg,658)}</div>`).join('')}
      <small>${opl?'Ook een ander passend antwoord mag.':'Controleer elke zin.'}</small>
      <div class="ov01-voettekst">www.jufzisa.be — Juf Zisa's spellinggenerator</div></div>`;
  }
  function letterBallonnen(opl) {
    const letters = 'mafsouktiebradop';
    return '<section class="to-ballonnen"><strong>Kleur alle ballonnen met een medeklinker.</strong><div>' +
      Array.from(letters, (letter,i) => {
        const kleur = opl && !'aeiou'.includes(letter) ? '#99d6bf' : 'white';
        return `<svg viewBox="0 0 74 105" xmlns="http://www.w3.org/2000/svg" aria-label="${letter}">
          <g stroke="#222" stroke-width="1.6" fill="${kleur}" transform="translate(0 ${i%2*6})">
            <path fill="none" d="M37 73q-8 6 0 13t0 12"/>
            <path d="M37 68l-5 7h10z"/>
            <path d="M37 70C23 70 7 48 7 32a30 30 0 0 1 60 0C67 48 51 70 37 70Z"/>
            <path d="M15 27Q17 17 26 13" stroke-linecap="round" fill="none"/>
          </g>
          <text x="37" y="${44+i%2*6}" text-anchor="middle" font-family="Arial" font-size="29">${letter}</text>
        </svg>`;
      }).join('') + '</div></section>';
  }
  function render(id,opties,opl) {
    const o=opties['g1-'+id] || {};
    const cfg={lijntype:o.lijntype || 'type3',lijnhoogte:o.lijnhoogte || 'middel'};
    // Bewaarde bundels met oude prentnamen blijven via de bestaande route werken.
    if(id==='tafereel' && o.prent?.startsWith('kijk-')) {
      const scene=window.SpellingKijkprenten[o.klankgroep]?.find(s=>s.id===o.prent);
      if(!scene) throw new Error('Kies een kijkprent bij de gekozen klanken.');
      return kijkBlad(scene,opl,cfg);
    }
    const ids=window._spellingCategorieIdsSnapshot;
    const gekozen=window._weekdictee_gekozenWoorden || [];
    const b=maakBlok(id,ids?.length ? gekozen.filter(w=>ids.includes(w.categorie)) : gekozen,o);
    const heeftTwee=b.woorden.some(w=>soort(w.tekst)===2);
    const title=id==='klinkers'&&!heeftTwee?'Klinker opschrijven':forms.find(f=>f.id===id).naam;
    const zinOefening=id==='zelfzin'||id==='volgorde';
    const doel = zinOefening ? zinOpdracht(b.klankgroep)
      : id==='symbolen' ? 'Je oefent de ontbrekende klank in een woord bij een prent.'
      : id==='invulzin' ? 'Je vult elke zin aan met een woord uit het kader.'
      : id==='klinkers' ? 'Je zoekt de klank in elk woord.'
      : id==='verbinden' ? 'Je maakt woorden door het begin met het einde te verbinden.'
      : id==='woordzin' ? 'Je oefent het verschil tussen korte en lange klanken.'
      : id==='klankzin' ? 'Je kiest tussen een korte en een lange klank.' : '';
    const stappen=id==='klinkers'&&!heeftTwee?['Lees het woord.','Schrijf alleen de klinker.']: [...opdrachten[id]];
    if(zinOefening) {
      if(o.zinHoofdletter) stappen.push('Begin elke zin met een hoofdletter.');
      if(o.zinLeesteken) stappen.push('Zet een leesteken aan het einde van elke zin.');
    }
    return `<div class="werkblad to-blad lijnhoogte-${esc(cfg.lijnhoogte)}" data-oefenvorm="${id}" ${niveaus[id]?`data-niveau="${niveaus[id]}"`:''}>
      <div class="ov01-header"><div class="ov01-naam-rij"><span>Naam:</span><span class="ov01-lijn-naam"></span><span>Datum:</span><span class="ov01-lijn-datum"></span></div>
      <h2 class="ov01-titel">${esc(title)}${opl?'<span class="oplossingen-badge">'+(id==='zelfzin'?'VOORBEELDZINNEN':'OPLOSSINGEN')+'</span>':''}</h2></div>
      ${id==='klankmix'?'':`<div class="ov01-stappen"><div class="ov01-stappen-label">Opdracht:</div>${doel?`<div class="spelling-opdracht-doel">${doel}</div>`:''}${[...stappen,...(!zinOefening && b.klankgroep?[zinOpdracht(b.klankgroep)]:[])].map(t=>`<div class="ov01-stap-rij"><span class="ov01-vakje"></span><span>${esc(t)}</span></div>`).join('')}</div>`}
      <div class="to-inhoud">${inhoud(b,opl,cfg)}${id==='klinkers'?letterBallonnen(opl):''}</div><div class="ov01-voettekst">www.jufzisa.be — Juf Zisa's spellinggenerator</div></div>`;
  }
  function instellingen(id,state) {
    const def=forms.find(f=>f.id===id);
    if(id==='klankmix') return '<p class="zb-oef-info">Eén werkblad met korte opdrachten bij je gekozen woorden. Het afwijkende woord komt erbij als er voldoende woorden met verschillende klanken of klanksoorten gekozen zijn.</p>';
    if(id==='tafereel') return kijkInstellingen(state);
    if(['zelfzin','volgorde'].includes(id)) {
      const groep=zinGroep(state.klankgroep);
      const keuze=`<div class="zb-oef-rij"><label for="klanken-g1-${id}">Welke klanken?</label><select id="klanken-g1-${id}" class="zb-zin-klankgroep" data-oef="g1-${id}">${Object.entries(zinKlanken).map(([key,label])=>`<option value="${key}" ${key===groep?'selected':''}>${label}</option>`).join('')}</select></div>`;
      const vinkje=(key,label)=>`<div class="zb-oef-rij"><label class="zb-oef-toggle">
        <input type="checkbox" class="zb-zin-optie" data-oef="g1-${id}" value="${key}" ${state[key]===true?'checked':''}>
        <span>${label}</span></label></div>`;
      return keuze+vinkje('zinHoofdletter','Hoofdletters gebruiken')+vinkje('zinLeesteken','Leestekens gebruiken')+`<p class="zb-oef-info">${id==='zelfzin'?'Zes prenten, drie per blad. Bij elke prent staan twee schrijflijnen voor één zin.':'De zinnen passen bij de gekozen klanken.'}</p>`;
    }
    if(eigenInhoud.has(id)) return '<p class="zb-oef-info">Deze oefening gebruikt vaste, eenvoudige zinnen bij het gekozen doel.</p>';
    return `<div class="zb-oef-rij"><label for="aantal-g1-${id}">Aantal ${id==='buitenbeentje'?'rijen':'woorden'}:</label><input id="aantal-g1-${id}" type="number" class="zb-oef-aantal" data-oef="g1-${id}" min="${id==='verbinden'?3:id==='sorteren'?2:1}" max="${def.max}" value="${state.aantal || def.max}"></div><p class="zb-oef-info">Gebruikt passende woorden uit jouw selectie bij stap 2 (maximaal ${def.max}${id==='buitenbeentje'?' rijen':''}).</p>`;
  }
  window.SpellingModules=window.SpellingModules || {};
  for(const f of forms) window.SpellingModules['g1-'+f.id]={
    naam:f.naam,...(!['code','verbinden'].includes(f.id)?{graad:1}:{}),gebruiktEigenOefeninhoud:eigenInhoud.has(f.id)||f.id==='buitenbeentje',
    // Het oude, verborgen instellingenpaneel wordt bij heropenen nog aangeroepen.
    // Deze vormen tonen hun instellingen al in stap 3 van de zijbalk.
    oefenvormenPerNiveau:{},
    renderInstellingen(){return '';},
    genereerBlad(opties,opl){return render(f.id,opties,opl);}
  };
  // pastBijDoelen bepaalt welke vormen bij de gekozen woorden passen.
  const definities=forms.map(f=>({id:'g1-'+f.id,label:f.naam,korteUitleg:f.uitleg,
    niveaus:niveaus[f.id]?[niveaus[f.id]]:[],...(!['code','verbinden'].includes(f.id)?{graad:1}:{}),defaultAantal:f.max,thema:f.id,
    ...(['tafereel','zelfzin','volgorde'].includes(f.id)?{enkelVoor:['zinnen-klankzuiver']}:{})}));
  window.SpellingThemaOefeningen={tekenWoorden,maakBlok,forms,scenes,zinKlanken,prentKeuzes,definities,pastBijDoelen,instellingen};
})();
