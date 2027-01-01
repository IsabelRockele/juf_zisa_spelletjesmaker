// E5: verdere oefening binnen de GO!-doelen voor 8–9 jaar.
(() => {
  const image = (folder,n) => `images/${folder}/${String(n).padStart(2,'0')}.webp`;
  const theater = n => [2,9,11,13,14].includes(n) ? `images/e5-voorstelling/${String(n).padStart(2,'0')}-v2.webp` : image('e5-voorstelling',n);
  const concert = n => image('e5-concert-mol',n);
  const choice = (q,a,correct,hint,reviewPage) => ({type:'choice',q,a,correct,hint,...(Number.isInteger(reviewPage)?{reviewPage}:{})});
  const page = (text,image,task) => ({text,image,...(task?{task}:{})});
  const game = (title,q,a,correct,hint,context,reviewPage) => ({...choice(q,a,correct,hint,reviewPage),icon:'🔎',title,...(context?{context}:{})});
  window.ZISA_BOOKS.push({
    id:'e5-voorstelling',level:'E5',title:'De voorstelling gaat door',
    blurb:'Net voor het buurtfeest valt de stroom uit. Kunnen Noor en Finn hun poppenspel nog redden?',cover:theater(1),
    pages:[
      page('Voor het buurtfeest oefenen Noor en Finn een schaduwspel in het kleine theater. Noor speelt met een groene draak van karton, terwijl Finn een rode vogel bestuurt. Beide figuren zitten op een houten stokje. Ze hebben weken aan hun voorstelling gewerkt.',theater(1)),
      page('Tante Roos zet achter het witte doek een lamp aan. Als de kinderen hun figuren ertussen houden, verschijnen aan de voorkant grote schaduwen. Hun handen blijven onder de rand. Roos gaat aan de andere kant kijken of het publiek straks alles kan zien.',theater(2),choice('Waar moeten de figuren staan om schaduwen op het doek te maken?',['Tussen de lamp en het doek.','Achter het publiek.','Onder de tafel, zonder licht.'],0,'Zoek tussen welke twee dingen de kinderen hun figuren houden.')),
      page('Finn legt het toneeltekstje op de tafel en leest met een piepstem. Noor antwoordt met een zware drakenstem.\n\nVOGEL: In mijn nest is plaats voor één vogel.\nDRAAK: En voor één piepkleine draak?\nVOGEL: Dan moet jouw staart buiten blijven!\n\nBij die laatste zin schiet Noor telkens in de lach.',theater(3)),
      page('Plotseling dooft de lamp en verdwijnt de draak van het doek. Ook de lampen boven de stoelen gaan uit. Door de hoge ramen valt nog daglicht naar binnen. Tante Roos kijkt in de gang en ontdekt dat daar evenmin licht brandt.',theater(4),choice('Waarom denkt Roos dat het probleem groter is dan één kapotte lamp?',['Omdat Noor de draak te laag houdt.','Omdat ook andere lampen niet branden.','Omdat de vogel een rode kleur heeft.'],1,'Vergelijk het licht in de zaal met het licht in de gang.')),
      page('Bij haar bureau belt Roos de beheerder van het gebouw. De stroom is uitgevallen en komt vandaag niet meteen terug. Ze zet de lamp veilig uit. Wanneer Roos op haar horloge kijkt, zucht Finn: over een halfuur zouden de eerste bezoekers komen.',theater(5)),
      page('Finn laat zijn rode vogel op de tafel zakken. ‘Dan kunnen we alles wel inpakken,’ mompelt hij. Noor zegt niets, maar draait haar groene draak langzaam om. De schaduw is verdwenen; de grappige figuur zelf is er nog. Ze kijkt naar de zonnige binnenplaats achter het raam.',theater(6),choice('Wat brengt Noor waarschijnlijk op een nieuw idee?',['Ze merkt dat de figuren zonder lamp nog bruikbaar zijn.','Ze ontdekt dat de stroom alweer werkt.','Ze ziet dat alle bezoekers naar huis gaan.'],0,'Denk aan het verschil tussen de schaduw en de kartonnen figuur.')),
      page('‘We kunnen met de figuren zelf spelen!’ zegt Noor. ‘Buiten is genoeg licht.’ Roos opent de deur naar de binnenplaats. Daar staat een brede houten tafel onder een afdak. Als de kinderen erachter knielen, kunnen ze hun figuren boven het tafelblad laten bewegen.',theater(7)),
      page('Eerst zetten ze de draak en de vogel samen in een lage kist. Roos draagt die naar buiten, terwijl Noor een blauw kleed meeneemt. Finn neemt zijn toneeltekst mee. Het witte scherm en de uitgeschakelde lamp blijven in de zaal; die hebben ze buiten niet nodig.',theater(8),choice('Wat laten ze in de zaal achter omdat het nieuwe plan dat niet nodig heeft?',['De twee kartonnen figuren.','De toneeltekst van Finn.','Het witte scherm en de lamp.'],2,'Bedenk wat bij een schaduwspel hoort, maar niet bij dit poppenspel.')),
      page('Op de binnenplaats leggen ze het blauwe kleed over de voorkant van de tafel. Noor en Finn knielen erachter en nemen hun figuren uit de kist. Roos kijkt vanaf de eerste rij stoelen. ‘Ik zie twee prachtige poppen, maar ook een paar krullen,’ zegt ze lachend.',theater(9)),
      page('Noor zakt iets lager, zodat haar hoofd achter het kleed verdwijnt. Finn knielt ook lager, maar houdt zijn vogel hoger: de snavel raakte telkens de tafelrand. Daarna oefenen ze opnieuw. Deze keer ziet Roos alleen de draak en de vogel, precies zoals de kinderen het bedoelen.',theater(10),choice('Waarom moeten Noor en Finn allebei iets anders veranderen?',['Ze gebruiken verschillende kleuren verf.','Noors hoofd is zichtbaar, maar Finns vogel zit te laag.','Roos wil liever drie figuren zien.'],1,'Vergelijk wat er bij Noor en bij Finn nog niet goed gaat.')),
      page('De figuren staan rechtop in de kist op de tafel. Bij de ingang hangt Roos een bericht. Finn leest het na.\n\nBeste bezoekers, ons poppenspel gaat door op de binnenplaats. Volg de pijlen vanaf de ingang. De voorstelling begint om drie uur. Tot zo!\n\nNoor wijst naar de klok: ze hebben nog net tijd.',theater(11)),
      page('Wanneer de eerste bezoekers zitten, klinkt Finns vogelstem boven de tafel. Noor laat de draak nieuwsgierig dichterbij komen. Er zijn geen schaduwen meer, maar het publiek begrijpt meteen wie er praat. Bij de grap over de staart moet zelfs tante Roos hard lachen.',theater(12),choice('Waaraan merk je dat de nieuwe voorstelling werkt?',['De lamp achter het witte scherm gaat weer aan.','Het publiek begrijpt het spel en lacht om de grap.','Finn verstopt de vogel in de kist.'],1,'Zoek een reactie van de bezoekers.')),
      page('Midden in het spel vergeet Finn één zin. Hij kijkt snel naar Noor, die haar draak verbaasd laat rondkijken. ‘Zoek je soms je woorden?’ bromt ze. Finn glimlacht en vindt zijn vogelstem terug. Het publiek denkt dat dit grappige stukje bij het verhaal hoort.',theater(13)),
      page('Na het laatste applaus komen de kinderen achter de tafel vandaan. Ze zetten de draak en de vogel terug in de kist. ‘Dit was een fantastische voorstelling,’ vindt Roos. Finn kijkt naar het lege theaterraam. ‘En daar hadden we dus geen stroom voor nodig.’',theater(14),choice('Welke zin van Roos is een mening?',['De figuren zitten op stokjes.','De kinderen zetten de figuren in de kist.','Dit was een fantastische voorstelling.'],2,'Een mening vertelt wat iemand ervan vindt.')),
      page('Roos geeft hun een klein doosje chocolade om samen te delen. Noor buigt de draak nog één keer boven de kist. ‘Heeft iemand soms een reusachtig nest over?’ vraagt ze met haar zware stem. Finn schudt lachend zijn hoofd. ‘Alleen als jouw staart buiten blijft!’',theater(15))
    ],
    endTask:choice('Welke hoofdgedachte past bij het hele verhaal?',['Een kapotte lamp maakt ieder feest onmogelijk.','Door hun plan aan te passen, redden kinderen hun poppenspel.','Een rode vogel zoekt een groter nest in het bos.'],1,'Denk aan het probleem en hoe de kinderen het oplossen.')
  },{
    id:'e5-concert-mol',level:'E5',title:'Het concert van Mol',
    blurb:'Tijdens de repetitie weet Mol precies wat hij moet doen. Maar op het podium kijkt iedereen naar hem.',cover:concert(1),
    pages:[
      page('Onder de wilg oefenen Eekhoorn en Das voor het zomerconcert. Eekhoorn speelt viool en Das speelt cello. Mol hoort meteen wanneer ze niet tegelijk beginnen. Daarom vragen zijn vrienden of hij hun dirigent wil zijn. Met zijn stokje kan hij aangeven wanneer de muziek start.',concert(1)),
      page('Tijdens de repetitie gaat het uitstekend. Mol kijkt naar beide muzikanten, ademt rustig in en tilt zijn stokje op. Zodra hij het laat zakken, beginnen ze samen. In een groen boekje schrijft hij drie woorden die hem helpen: kijken, ademen, beginnen.',concert(2),choice('Waarom schrijft Mol die drie woorden in zijn boekje?',['Om de namen van de instrumenten te onthouden.','Om zichzelf aan de volgorde van zijn start te herinneren.','Om te weten welke weg naar het plein loopt.'],1,'De woorden beschrijven wat Mol vlak voor de muziek doet.')),
      page('Das leest de uitnodiging voor die Eekhoorn heeft gemaakt.\n\nKom zaterdag naar ons zomerconcert op het dorpsplein. Luister naar viool en cello onder leiding van Mol. We beginnen om vier uur. Iedereen is welkom!\n\nMol glimlacht bij zijn naam. Toch voelt hij een kriebel in zijn buik wanneer hij aan al die bezoekers denkt.',concert(3)),
      page('Op zaterdag bergen de muzikanten hun instrumenten op in stevige koffers. Eekhoorn draagt haar kleine vioolkoffer; Das draagt zijn grotere cellokoffer. Mol stopt zijn groene boekje en het stokje in een schoudertas. Samen lopen ze langs de berkenlaan naar het dorpsplein.',concert(4),choice('Waarom zie je onderweg geen losse viool of cello?',['De instrumenten zitten veilig in hun koffers.','De muzikanten hebben hun instrumenten verkocht.','De instrumenten staan nog onder de wilg.'],0,'Zoek wat de vrienden voor hun vertrek doen.')),
      page('Het houten podium staat midden op het plein. Achteraan hangt een donkerblauw gordijn, ervoor staan rijen lege stoelen. Das zet zijn cello naast de kruk en Eekhoorn haalt haar viool tevoorschijn. De lege koffers leggen ze achter het gordijn. Mol legt zijn boekje op de muziekstandaard.',concert(5)),
      page('Langzaam vullen de stoelen zich met bezoekers. Mol houdt zijn stokje zo stevig vast dat zijn vingers stijf worden. Hij kijkt naar zijn vrienden, maar ziet overal ogen die hem aankijken. Wanneer hij zijn arm wil optillen, blijft die dicht tegen zijn lichaam hangen.',concert(6),choice('Wat kun je uit Mols gedrag afleiden?',['Hij heeft zijn stokje thuis laten liggen.','Hij vindt het spannend om voor het publiek te staan.','Hij wil meteen een ander instrument kopen.'],1,'Let op zijn stijve vingers en op de arm die hij niet optilt.')),
      page('Eekhoorn houdt haar strijkstok stil en wacht op het teken. Ook Das begint nog niet, hoewel hij zijn eerste noot al klaar heeft. Mol hoort iemand op de eerste rij kuchen. Het lijkt wel alsof de stilte steeds groter wordt. Was hij maar weer onder de wilg.',concert(7)),
      page('‘We nemen heel even pauze,’ zegt Das tegen het publiek. Hij legt zijn cello veilig in de koffer achter het gordijn; Eekhoorn bergt haar viool daar ook op. Dan stappen ze met Mol naar de rustige zijkant van het podium. Mol neemt zijn boekje mee.',concert(8),choice('Waarom beginnen Eekhoorn en Das niet gewoon zonder Mol te spelen?',['Ze willen Mol helpen en samen verdergaan.','Ze weten niet meer welk instrument van hen is.','Ze mogen nooit muziek maken op een plein.'],0,'Denk aan hoe de vrienden op Mols stilte reageren.')),
      page('‘Ik dacht dat een dirigent nooit bang mocht zijn,’ fluistert Mol. Eekhoorn schudt haar hoofd. Zij had voor haar eerste concert ook trillende poten. Das gaat op zijn hurken zitten. ‘Je hoeft niet naar alle stoelen tegelijk te kijken. Je kunt eerst alleen naar ons kijken.’',concert(9)),
      page('Mol opent zijn groene boekje bij de drie woorden. Terwijl zijn vrienden voor hem staan, oefent hij de vertrouwde stappen zonder muziek. Eerst kijkt hij hen aan. Dan ademt hij rustig in en beweegt hij het stokje. Bij de derde poging zijn zijn schouders al minder stijf.',concert(10),choice('Wat helpt Mol nu om het begin te oefenen?',['Hij probeert alle bezoekers tegelijk aan te kijken.','Hij oefent de vertrouwde stappen met alleen zijn vrienden.','Hij gooit zijn boekje weg en loopt naar huis.'],1,'Vergelijk deze rustige oefening met de situatie voor de volle stoelen.')),
      page('Samen keren ze terug naar hun plaatsen. Eekhoorn en Das halen hun instrumenten uit de koffers; Mol legt zijn boekje open op de standaard. Hij zegt tegen het publiek dat het zijn eerste concert als dirigent is. Op de eerste rij knikt een oude egel hem vriendelijk toe.',concert(11)),
      page('Mol kijkt naar Eekhoorn en Das, die allebei klaar zijn. Hij ademt in en brengt het stokje omhoog. Als hij het laat zakken, klinkt de eerste noot van de viool tegelijk met die van de cello. De melodie vult het plein. Deze keer blijft de muziek niet in hun hoofden zitten.',concert(12),choice('Wat laat het duidelijkst zien dat de nieuwe start lukt?',['De instrumenten liggen in gesloten koffers.','Het gordijn heeft een donkerblauwe kleur.','Viool en cello beginnen tegelijk te klinken.'],2,'Zoek het gevolg van Mols teken.')),
      page('Tijdens het rustige deel maakt Mol kleinere bewegingen. Zijn vrienden volgen het ritme en spelen zachter. Hij durft even naar de eerste rij te kijken. De oude egel luistert met gesloten ogen en beweegt één poot mee. Mol richt zich weer op zijn muzikanten.',concert(13)),
      page('Na de laatste noot laat Mol zijn stokje zakken. Een ogenblik blijft het stil; dan begint het applaus. Eekhoorn en Das buigen naast hem. Mol voelt dezelfde kriebel als voor het concert, maar nu moet hij ervan lachen. ‘Zullen we nog een keer?’ fluistert hij.',concert(14),choice('Wat is er bij Mol veranderd sinds het begin?',['Hij durft opnieuw te dirigeren, ook al voelt hij nog spanning.','Hij wil nooit meer samen met zijn vrienden spelen.','Hij denkt dat hij geen hulp meer nodig kan hebben.'],0,'Vergelijk zijn wens onder de wilg te zijn met zijn laatste vraag.')),
      page('Als de bezoekers vertrokken zijn, bergen de vrienden alles weer op. Onderweg stopt Mol even bij een bank om zijn groene boekje open te slaan. Onder de drie woorden schrijft hij een vierde: samen. Dan bergt hij het op en haalt zijn vrienden in, terwijl de melodie nog in zijn hoofd klinkt.',concert(15))
    ],
    endTask:choice('Welke hoofdgedachte past bij dit verhaal?',['Met steun van zijn vrienden durft Mol het concert te leiden.','Mol leert in één dag viool en cello spelen.','Drie dieren zoeken een verdwenen muziekboek.'],0,'Vat Mols probleem en de oplossing samen.')
  });

  window.ZISA_LEVEL_GAMES={...(window.ZISA_LEVEL_GAMES||{}),
    'e5-voorstelling':[
      game('De hoofdgedachte','Welke zin vat het hele verhaal het best samen?',['Roos deelt chocolade uit op een binnenplaats.','Kinderen redden hun voorstelling door hun plan aan te passen.','Een draak bouwt buiten een nest voor een vogel.'],1,'Neem het probleem én de oplossing mee.',null,13),
      {type:'sequence',icon:'⏳',title:'Van plan naar uitvoering',q:'Zet de gebeurtenissen in de juiste volgorde.',items:['De stroom in het gebouw valt uit.','Noor bedenkt dat ze met de figuren zelf kunnen spelen.','Ze oefenen het poppenspel op de binnenplaats.','De bezoekers lachen om de voorstelling.'],hint:'Wat moeten de kinderen oplossen voordat het publiek komt?'},
      {type:'sentence',icon:'🧩',title:'Bouw een duidelijke zin',q:'Zet de woordgroepen in de juiste volgorde.',image:theater(8),parts:[{text:'Roos',role:'wie'},{text:'draagt',role:'doet'},{text:'de kist met figuren',role:'wat'},{text:'naar de binnenplaats',role:'waar'}]},
      game('Een samenvatting inkorten','Lees de samenvatting. Welke zin is minder belangrijk en kun je weglaten? Kies die zin.',['Noor en Finn oefenen voor een voorstelling.','Finn gebruikt een piepstem voor de vogel.','Door een stroomstoring kan hun schaduwspel niet doorgaan.','Ze verplaatsen de voorstelling naar buiten en spelen met de kartonnen figuren.'],1,'Het moet duidelijk blijven wie de voorstelling maken, wat het probleem is en hoe ze het oplossen. Welke zin vertelt alleen een extra detail?','Noor en Finn oefenen voor een voorstelling. Finn gebruikt een piepstem voor de vogel. Door een stroomstoring kan hun schaduwspel niet doorgaan. Ze verplaatsen de voorstelling naar buiten en spelen met de kartonnen figuren.'),
      game('Lees tussen de regels','Waarom laat Finn zijn vogel op de tafel zakken?',['Hij is teleurgesteld en denkt dat het spel niet kan doorgaan.','Hij wil de vogel een nieuw stokje geven.','Hij gaat meteen chocolade halen.'],0,'Kijk ook naar wat Finn op dat moment zegt.',null,5),
      game('Een verwijswoord','Waarnaar verwijst die in deze zin?',['de bezoekers','het witte scherm en de lamp','Noor en Finn'],1,'Lees de twee zinnen samen.','Het witte scherm en de uitgeschakelde lamp blijven in de zaal; die hebben ze buiten niet nodig.',7),
      game('Oorzaak en gevolg','Waardoor ziet het publiek Noors hoofd niet meer?',['De lamp achter het scherm schijnt feller.','Finn laat zijn vogel zakken.','Noor knielt lager achter het kleed.'],2,'Zoek welke verandering het probleem oplost.',null,9),
      game('Het doel van een bericht','Waarom hangt Roos het bericht bij de ingang?',['Om bezoekers naar de juiste plek en het juiste tijdstip te verwijzen.','Om uit te leggen hoe je kartonnen figuren knipt.','Om te vertellen wie de beste acteur is.'],0,'Wat moeten bezoekers dankzij het bericht weten?',null,10),
      game('Woordenschat in de tekst','Wat betekent de beheerder van het gebouw?',['iemand die het publiek speelt','iemand die voor het gebouw zorgt','iemand die de vogel bestuurt'],1,'Roos belt deze persoon wanneer er een probleem met het gebouw is.',null,4),
      game('De verleden tijd','Welke zin staat in de verleden tijd?',['Noor draait de draak om.','Noor zal de draak omdraaien.','Noor draaide de draak om.'],2,'Zoek de zin die vertelt wat eerder gebeurde.'),
      game('Onderwerp en persoonsvorm','Wat is het onderwerp van deze zin?',['Noor en Finn','nemen','hun figuren'],0,'Wie nemen hun figuren uit de kist?','Op de binnenplaats nemen Noor en Finn hun figuren uit de kist.'),
      game('De persoonsvorm','Wat is de persoonsvorm in deze zin?',['achter het kleed','knielen','de kinderen'],1,'Maak een vraag: Knielen de kinderen achter het kleed?','Achter het kleed knielen de kinderen.'),
      game('Wat laat het verhaal zien?','Welke gedachte past het best bij de afloop?',['Een voorstelling is alleen goed met veel lampen.','Je moet ieder probleem alleen oplossen.','Een nieuw plan kan helpen als het eerste plan niet meer werkt.'],2,'Denk aan wat de kinderen veranderen en wat toch lukt.',null,13),
      game('Een tekst binnen het verhaal','Lees dit korte stukje dat Noor en Finn voorlezen. Wat voor tekst is alleen dit stukje?',['een toneeltekst','een recept','een nieuwsbericht'],0,'Kijk naar de namen vóór de zinnen. Ze geven aan wie welke woorden zegt. De vraag gaat alleen over dit stukje, niet over het hele verhaal.','VOGEL: In mijn nest is plaats voor één vogel.\nDRAAK: En voor één piepkleine draak?\nVOGEL: Dan moet jouw staart buiten blijven!',2)
    ],
    'e5-concert-mol':[
      game('De hoofdgedachte','Welke zin vat het hele verhaal het best samen?',['Mol koopt een nieuw groen boekje op het dorpsplein.','De bezoekers wachten omdat de instrumenten zoek zijn.','Met hulp van zijn vrienden durft Mol het concert te leiden.'],2,'Denk aan wat Mol eerst tegenhoudt en wat hem later helpt.',null,13),
      {type:'sequence',icon:'⏳',title:'Mols eerste concert',q:'Zet de gebeurtenissen in de juiste volgorde.',items:['Mol oefent het begin onder de wilg.','Voor het publiek durft Mol niet te beginnen.','Zijn vrienden oefenen rustig met hem aan de zijkant.','Mol geeft het teken en de muziek begint.'],hint:'Vergelijk de repetitie met het echte concert.'},
      {type:'sentence',icon:'🧩',title:'Bouw een duidelijke zin',q:'Zet de woordgroepen in de juiste volgorde.',image:concert(11),parts:[{text:'Mol',role:'wie'},{text:'legt',role:'doet'},{text:'zijn groene boekje',role:'wat'},{text:'op de muziekstandaard',role:'waar'}]},
      game('Een samenvatting inkorten','Lees de samenvatting. Welke zin is minder belangrijk en kun je weglaten? Kies die zin.',['Mol zal het concert van zijn vrienden leiden.','Het gordijn achter het podium is donkerblauw.','Voor het publiek durft Mol niet te beginnen.','Zijn vrienden oefenen rustig met hem, waardoor hij toch durft te starten.'],1,'Het moet duidelijk blijven wat Mol gaat doen, wat hem tegenhoudt en hoe zijn vrienden hem helpen. Welke zin vertelt alleen een extra detail?','Mol zal het concert van zijn vrienden leiden. Het gordijn achter het podium is donkerblauw. Voor het publiek durft Mol niet te beginnen. Zijn vrienden oefenen rustig met hem, waardoor hij toch durft te starten.'),
      game('Lees tussen de regels','Waarom verlangt Mol terug naar de wilg?',['Daar heeft hij zijn instrument vergeten.','Tijdens de repetitie zonder publiek voelde hij zich zekerder.','Op het plein groeien geen bloemen.'],1,'Vergelijk zijn gedrag bij de repetitie en op het podium.',null,6),
      game('Een verwijswoord','Naar wie verwijst die in deze zin?',['de bezoekers op het plein','de stoelen voor het podium','Eekhoorn en Das'],2,'Zoek de personen die klaar zijn om muziek te maken.','Mol kijkt naar Eekhoorn en Das, die allebei klaar zijn.',11),
      game('Feit en mening','Welke zin is een mening?',['Dit is het mooiste concert van de zomer.','Eekhoorn speelt viool.','Mol schrijft in een groen boekje.'],0,'Wat iemand het mooiste vindt, kan per persoon verschillen.'),
      game('Het doel van een uitnodiging','Wat willen de dieren met hun uitnodiging bereiken?',['Uitleggen hoe een cello gemaakt wordt.','Mensen vragen om naar hun concert te komen.','Vertellen welke muzikant het bangst is.'],1,'Welke reactie hopen de makers bij de lezer op te roepen?',null,2),
      game('Woordenschat in de tekst','Wat doet een dirigent in dit verhaal?',['Hij draagt alle koffers naar huis.','Hij verkoopt kaartjes aan de ingang.','Hij geeft de muzikanten tekens voor het samen spelen.'],2,'Kijk naar het stokje en naar het begin van de muziek.',null,1),
      game('De verleden tijd','Welke zin staat in de verleden tijd?',['Das speelde cello.','Das speelt cello.','Das gaat cello spelen.'],0,'Zoek de vorm die vertelt wat eerder gebeurde.'),
      game('Het onderwerp','Wat is het onderwerp van deze zin?',['op het teken','Eekhoorn en Das','wachten'],1,'Vraag: wie wachten op het teken?','Op het teken wachten Eekhoorn en Das.'),
      game('De persoonsvorm','Wat is de persoonsvorm van deze zin?',['zijn groene boekje','na het concert','sluit'],2,'Maak een vraag: Sluit Mol zijn groene boekje?','Na het concert sluit Mol zijn groene boekje.'),
      game('De boodschap van het slot','Waarom schrijft Mol het woord samen in zijn boekje?',['Hij beseft dat de steun van zijn vrienden belangrijk was.','Hij weet de namen van de instrumenten niet meer.','Hij wil voortaan in zijn eentje optreden.'],0,'Verbind dit laatste woord met de hulp tijdens de pauze.',null,14),
      game('Fictie herkennen','Waaraan merk je dat dit verhaal fictie is?',['Er is een concert met bezoekers.','De dieren praten, schrijven en spelen instrumenten als mensen.','De muzikanten bewaren hun instrumenten in koffers.'],1,'Zoek iets dat bij verzonnen dierenpersonages hoort.')
    ]
  };
  window.ZISA_SPEED_GAMES={...(window.ZISA_SPEED_GAMES||{}),
    'e5-voorstelling':{words:['schaduwspel','theater','bestuurt','figuren','publiek','toneeltekst','plotseling','evenmin','bureau','beheerder','horloge','binnenplaats','uitgeschakelde','nieuwsgierig','applaus','fantastische','chocolade','reusachtig']},
    'e5-concert-mol':{words:['zomerconcert','viool','cello','dirigent','repetitie','muzikanten','uitstekend','uitnodiging','bezoekers','schoudertas','podium','muziekstandaard','strijkstok','hoewel','ogenblik','melodie','ritme','applaus']}
  };
  window.ZISA_FLUENCY_BOOKS={...(window.ZISA_FLUENCY_BOOKS||{}),
    'e5-voorstelling':[
      {title:'Lees in woordgroepen',q:'Welke verdeling houdt de woorden die bij elkaar horen samen?',focus:'Als de stroom uitvalt, verplaatsen de kinderen hun voorstelling.',a:['Als de / stroom uitvalt verplaatsen / de kinderen hun voorstelling.','Als de stroom uitvalt / verplaatsen de kinderen / hun voorstelling.','Als de stroom / uitvalt verplaatsen de / kinderen hun voorstelling.'],correct:1,good:'Juist! Lees de woordgroepen samen en pauzeer kort bij de komma.'},
      {title:'Een leenwoord lezen',q:'Hoe klinkt het laatste stukje van bureau?',focus:'bureau',a:['als oo','als au','als oe'],correct:0,good:'Juist! In bureau klinkt eau als oo. Lees het hele woord hardop.'},
      {title:'Vergelijk de beginklank',q:'Welk woord begint met dezelfde klank als sjaal?',a:['kaart','chocolade','stoel'],correct:1,good:'Juist! De ch van chocolade klinkt hier als sj. Lees chocolade rustig hardop.'},
      {title:'Lettergrepen',q:'Hoe verdeel je voorstelling in lettergrepen?',focus:'voorstelling',a:['vo-orstel-ling','voor-stel-ling','voorst-el-ling'],correct:1,good:'Juist! voor-stel-ling. Lees de delen en daarna het hele woord.'},
      {title:'Nauwkeurig lezen',q:'Lees de zinnen. Welk woord past op de lege plek?',focus:'Roos zet de lamp uit. De … lamp blijft in de zaal.',a:['ingeschakelde','uitgeschakelde'],correct:1,good:'Juist! De lamp staat uit, dus uitgeschakelde past. Lees beide woorden hardop en let op het verschil tussen in en uit.'},
      {title:'Lezen met intonatie',q:'Welke stem past bij Finn op dit moment?',focus:'‘Dan kunnen we alles wel inpakken,’ mompelt hij.',a:['een vrolijke juichstem','een boze schreeuwstem','een zachte, teleurgestelde stem'],correct:2,good:'Juist! Lees de zin zacht en teleurgesteld; dat past bij mompelen.'}
    ],
    'e5-concert-mol':[
      {title:'Lees in woordgroepen',q:'Welke verdeling past het best bij de betekenis?',focus:'Wanneer Mol zijn stokje laat zakken, beginnen zijn vrienden samen.',a:['Wanneer Mol zijn stokje laat zakken / beginnen zijn vrienden samen.','Wanneer Mol zijn / stokje laat zakken beginnen / zijn vrienden samen.','Wanneer / Mol zijn stokje laat / zakken beginnen zijn vrienden samen.'],correct:0,good:'Juist! Houd het eerste zinsdeel samen en pauzeer kort bij de komma.'},
      {title:'Een leenwoord lezen',q:'Hoe spreek je het begin van cello uit?',focus:'cello',a:['als k','als s','als tsj'],correct:2,good:'Juist! Cello begint met de klank tsj. Lees het hele woord hardop.'},
      {title:'Een leenwoord lezen',q:'Hoe klinkt de eerste c in concert?',focus:'concert',a:['als k','als s','als sj'],correct:0,good:'Juist! De eerste c klinkt als k. De tweede c klinkt als s: lees het hele woord concert.'},
      {title:'Een samenstelling',q:'Uit welke twee woorddelen bestaat strijkstok?',focus:'strijkstok',a:['strijk en stok','strij en kstok','strijkst en ok'],correct:0,good:'Juist! Lees strijk en stok, en daarna strijkstok als één woord.'},
      {title:'Lettergrepen',q:'Hoe verdeel je muzikanten in lettergrepen?',focus:'muzikanten',a:['muz-i-kant-en','mu-zi-kan-ten','muzi-kant-en'],correct:1,good:'Juist! mu-zi-kan-ten. Lees de vier delen en verbind ze daarna.'},
      {title:'Lezen met intonatie',q:'Hoe lees je Mols vraag aan het einde?',focus:'‘Zullen we nog een keer?’ fluistert hij.',a:['hard en kwaad','zacht en enthousiast','vlak en zonder vraagtoon'],correct:1,good:'Juist! Fluister de vraag met enthousiasme; Mol wil opnieuw beginnen.'}
    ]
  };
  window.ZISA_STORY_GLOSSARIES={...(window.ZISA_STORY_GLOSSARIES||{}),
    'e5-voorstelling':{
      schaduwspel:{text:'Een spel waarbij het publiek schaduwen van figuren op een doek ziet. Een lamp achter het doek maakt de schaduwen.',image:'images/woorduitleg/e5-schaduwspel.webp'},
      theater:'Een gebouw of zaal waar je naar toneel, dans of muziek kunt kijken.',
      bestuurt:'Laat iets bewegen en bepaalt wat het doet. Finn beweegt de vogel met het stokje.',
      figuren:'Hier: de kartonnen draak en vogel waarmee de kinderen spelen.',
      publiek:'De mensen die naar een voorstelling komen kijken of luisteren.',
      toneeltekst:'De tekst van een toneelstuk. Er staat wie welke woorden zegt.',
      evenmin:'Ook niet. In de gang brandt ook geen licht.',
      bureau:'Een tafel waaraan je schrijft of ander werk doet.',
      beheerder:'Iemand die voor een gebouw zorgt en helpt als er iets geregeld of hersteld moet worden.',
      horloge:'Een klein klokje dat je bijvoorbeeld om je pols draagt.',
      mompelt:'Spreekt zacht en niet heel duidelijk.',
      binnenplaats:'Een open plek buiten, tussen de delen van een gebouw.',
      afdak:'Een dak dat een open plek eronder beschut.',
      applaus:'Het klappen van mensen die willen laten merken dat ze iets goed vonden.',
      fantastische:'Heel erg mooie of goede. Roos vindt de voorstelling bijzonder geslaagd.'
    },
    'e5-concert-mol':{
      zomerconcert:'Een muziekuitvoering in de zomer, met publiek dat komt luisteren.',
      viool:{text:'Een snaarinstrument dat je onder je kin houdt. Meestal strijk je met een strijkstok over de snaren.',image:'images/woorduitleg/e5-viool.webp'},
      cello:{text:'Een groot snaarinstrument. Je zit op een stoel en houdt het tussen je knieën. Een pin onderaan steunt op de grond.',image:'images/woorduitleg/e5-cello.webp'},
      dirigent:'Iemand die muzikanten met gebaren helpt om samen te spelen, bijvoorbeeld om tegelijk te beginnen.',
      repetitie:'Een oefenmoment voor een voorstelling of concert.',
      muzikanten:'Mensen die muziek maken. In dit verzonnen verhaal zijn het dieren die instrumenten spelen.',
      uitnodiging:'Een bericht waarin je iemand vraagt om ergens bij te zijn.',
      podium:'Een verhoogde plek waarop je optreedt, zodat het publiek je goed kan zien.',
      muziekstandaard:{text:'Een steun waarop je bladmuziek of een boekje zet, zodat je het tijdens het spelen kunt lezen.',image:'images/woorduitleg/e5-muziekstandaard.webp'},
      strijkstok:'Een stok met gespannen haren waarmee je over de snaren van een viool of cello strijkt.',
      kuchen:'Kort en zacht hoesten.',
      vertrouwde:'Wat je al kent en waar je aan gewend bent.',
      melodie:'Een reeks tonen die samen een wijsje vormen.',
      ritme:'De afwisseling van lange en korte klanken en stiltes in muziek.',
      applaus:'Het klappen waarmee het publiek laat merken dat het de muziek of voorstelling mooi vond.'
    }
  };

  // E5 · Strand en zolder
  const haven='e5-droge-haven', spook='e5-spookles';
  const prent=(id,n)=>'https://zisa-leesprenten-2.pages.dev/images/'+id+'/'+String(n).padStart(2,'0')+'.png';
  const vraag=(n,q,a,i,h)=>choice(q,a,i,h,n-1);
  function leesboek(id,title,blurb,teksten,vragen,endTask){
    const pages=teksten.map((tekst,i)=>page(tekst,prent(id,i+1),vragen[i+1]));
    window.ZISA_BOOKS.push({id,level:'E5',title,blurb,cover:prent(id,1),pages,endTask});
  }
  leesboek(haven,'De haven zonder water','Otis wil zijn zeilboot laten varen. Zijn zus bouwt een prachtige haven, maar die heeft één klein gebrek.',[
    'Zodra ze het strand bereiken, haalt Otis een houten zeilboot uit zijn tas. Het rode zeil heeft hij zelf gemaakt van een kapotte paraplu. ‘Waar kan ik hem te water laten, kapitein?’ vraagt hij. Zijn grote zus Lina wijst naar een leeg stuk strand.',
    '‘Daar bouwen we een kasteel met een eigen haven.’ Lina vult de emmer met vochtig zand en stampt het stevig aan. Als ze de emmer omkeert, tikt Otis drie keer op de bodem. Voorzichtig tilt Lina de emmer op. De eerste toren staat!',
    'Na een halfuur heeft het kasteel vier torens en een brede trap. Naast de trap heeft Lina een diepe kuil gegraven. Zodra Otis zijn boot erin zet, valt die op zijn kant. ‘Prachtige haven,’ zegt hij. ‘Vooral als je met de fiets komt.’',
    'Lina loopt met haar emmer naar de waterkant. Op de terugweg klotst er zoveel water over de rand dat haar broek helemaal nat wordt. Toch blijft er genoeg over voor de eerste vaart. Otis geeft de boot een zacht duwtje. ‘Schip vertrekt!’',
    'Nog voor het schip de overkant bereikt, loopt het vast. Verbaasd wijst Lina naar het laatste plasje. ‘Er zit ergens een lek!’ Lina kijkt naar de bodem. Tussen de zandkorrels zitten piepkleine ruimtes waar het water doorheen zakt.',
    '‘We kunnen de hele middag met emmers blijven sjouwen,’ zucht Lina. Dan pakt ze een stokje. Van de haven tot aan de zee trekt ze een kronkelende lijn in het zand. Otis begrijpt meteen wat ze bedoelt. ‘We laten de zee naar ons komen!’',
    'Ze verdelen het werk. Terwijl Otis met zijn blauwe schop vanaf de zee een geul graaft, begint Lina bij het kasteel. Ze spreken af dat ze elkaar halverwege zullen ontmoeten. Wie het eerst tot in het midden raakt, mag de kapitein zijn.',
    'Lina graaft zo snel dat ze nauwelijks opkijkt. Opeens hoort ze iemand achter zich giechelen. Daar zit Otis, met zijn rug naar haar toe! Op een plek waar hun lijn onder een hoop zand verdween, zijn ze elkaar voorbijgegraven.',
    '‘Volgens mij hebben we allebei gewonnen,’ besluit Otis. Met haar handen schept Lina het laatste stuk zand tussen de twee geulen weg. Nu loopt er één kanaal van de zee tot aan de haven. Aan de kant van de zee laat Otis de boot in het ondiepe water dobberen. ‘Nu maar wachten op een golf die ons tot aan het kasteel brengt.’',
    'Een golf spoelt het kanaal in, maar het water trekt zich alweer terug voordat het de haven bereikt. ‘We hadden dichter bij de zee moeten bouwen,’ mompelt Otis. Hij wil het kasteel al afbreken om ergens anders opnieuw te beginnen. ‘Wacht even,’ zegt Lina.',
    '‘Volgens mij komt het water telkens een beetje verder.’ Lina zet een witte schelp rechtop waar de laatste golf ophield. In haar schrift noteert ze hun plan. ‘Zet een schelp bij de waterlijn. Kijk een kwartier later opnieuw. Laat de schelp intussen staan.’',
    'Na een kwartier staat de schelp midden in het water. Zelfs tussen twee golven valt de bodem van de geul daar niet meer droog. ‘Het wordt vloed,’ zegt Lina. ‘Daardoor stijgt het water.’ Otis wijst naar de haven. ‘Kijk, het is er bijna!’ Lina tilt het bootje op en samen lopen ze langs het kanaal terug naar de trap.',
    'Zodra het water de haven binnenstroomt, laat Otis de zeilboot zakken. Een zuchtje wind blaast het rode zeil bol. Zonder dat iemand hem een duwtje geeft, vaart de boot langs de trap. Lina en Otis juichen alsof ze een wereldreis hebben gemaakt.',
    'Dan slaat een golf over de laagste trede. Een van de torens zakt scheef en glijdt langzaam de haven in. Lina vist de boot uit het water. Terwijl ze naar hun handdoeken lopen, kijkt Otis nog één keer achterom. ‘En onze haven dan?’',
    'Van de vier torens steekt alleen nog een stompje boven het water uit. ‘Weet je wat er mis was met onze haven?’ vraagt Lina. Otis knikt ernstig. ‘Toen we begonnen, hadden we een haven zonder zee.’ Hij grijnst. ‘En nu hebben we een zee zonder haven!’'
  ],{
    2:vraag(2,'Waarom tilt Lina de emmer voorzichtig op?',['Ze wil geen water morsen.','De toren moet heel blijven.','Het zeil zit vast.'],1,'Wat blijft er onder de emmer staan?'),
    4:vraag(4,'Waardoor wordt de broek van Lina nat?',['Het water klotst uit de emmer.','Het begint te regenen.','Otis spat haar nat.'],0,'Wat gebeurt er onderweg naar de haven?'),
    6:vraag(6,'Wat wil Lina doen met de lijn?',['De hoogte van een toren meten.','Een trap tekenen.','Aangeven waar ze moeten graven.'],2,'Waar begint de lijn en waar eindigt ze?'),
    8:vraag(8,'Waarom graven ze langs elkaar heen?',['Ze beginnen allebei bij de zee.','Een deel van de lijn is bedekt.','Hun schoppen zijn te klein.'],1,'Waar ligt een hoop zand?'),
    10:vraag(10,'Waarom wil Otis opnieuw beginnen?',['Hij denkt dat het water de haven niet zal bereiken.','De boot zit onder de trap.','Hij wil een hogere toren.'],0,'Wat zegt hij over de plek van het kasteel?'),
    12:vraag(12,'Hoe merken ze dat het water gestegen is?',['De wind valt weg.','Er komt één hoge golf.','De schelp blijft ook tussen de golven in het water staan.'],2,'Let op wat er na een golf gebeurt.'),
    14:vraag(14,'Wat doet Lina als een toren instort?',['Ze bouwt hem opnieuw.','Ze redt de boot.','Ze haalt de schelp.'],1,'Wat vist ze uit het water?')
  },vraag(15,'Wat is de grap in de laatste zin?',['De zee en de haven zijn allebei verdwenen.','Otis heeft twee havens gebouwd.','Eerst ontbrak het water en nu ontbreekt de haven.'],2,'Vergelijk het begin met het einde.'));

  leesboek(spook,'Spookles voor Pip','Pip kan prima spoken zolang niemand kijkt. Dan komt er een meisje op zolder dat precies weet wat hij nodig heeft.',[
    'Elke avond om acht uur ging het luik van de zolder open. Dan klonk er een stem die vroeg of er iemand thuis was. En elke avond hield Pip zijn adem in tot het luik weer dichtviel. Want beneden woonde sinds kort een kind.',
    'Pip had nog nooit een kind gezien. Volgens zijn opa hadden kinderen scherpe tanden en konden ze dwars door je heen kijken. Dat laatste vond Pip nogal logisch. Hij kon in de spiegel zelf ook door zijn buik heen de kast zien staan.',
    'Die avond had hij net zijn paarse strik rechtgetrokken toen het luik openging. Dit keer verscheen er een rode schoen. Er zat nog een heel been aan vast! Pip dook achter de blauwe kist waarin hij overdag sliep. Als hij zich nu maar stilhield.',
    'Een meisje scheen met een zaklamp langs de balken. ‘Hallo? Ik ben Fien. Ik heb je vannacht horen oefenen.’ Pip sloeg zijn handen voor zijn mond. Was zijn geboe dan toch door de vloer te horen geweest? ‘Ik heb een vraag,’ ging Fien verder.',
    'Uit een oud kussen dwarrelde een veertje. Het landde precies op het puntje van Pips neus. Hij blies het weg, maar het kwam in een sierlijk boogje terug. Zijn neus kriebelde. Hij kneep zijn ogen dicht en probeerde aan iets anders te denken.',
    '‘HATSJOE!’ Pip schoot boven de kist uit. Fien gaf een gil en liet haar zaklamp vallen. Daar schrok Pip zo van dat hij nog harder gilde. Even stonden ze elkaar met open mond aan te staren. ‘Wat heb jij veel tanden,’ fluisterde Pip.',
    'Fien begon te lachen. ‘En jij hebt er geen enkele!’ Ze ging op het tapijt zitten. ‘Ik wilde vragen of je me eens flink kunt laten schrikken. Mijn broer zegt dat er hier geen spook woont.’ Pip zuchtte. ‘Ik ben zelf bang voor kinderen.’',
    '‘Dan geef ik je spookles,’ stelde Fien voor. Op een vel papier tekende ze de zolder. Naast de tekening schreef ze drie opdrachten. ‘Eerst verschijn je onverwacht. Daarna laat je een griezelig geluid horen. Ten slotte doe je het allebei tegelijk.’ Pip wees naar de laatste regel. ‘Is dat voor gevorderden?’',
    'Fien nam plaats op een krukje en telde tot tien. Bij zeven stak Pip zijn hoofd al om de hoek van een laken. ‘Mag ik nu al verschijnen of moet ik nog wachten?’ Fien klapte in haar handen. ‘Dat was beslist onverwacht!’',
    'Voor de tweede opdracht haalde Pip zo diep adem dat hij bijna rond werd. Hij sperde zijn mond wijd open. ‘Boe,’ piepte hij. Fien boog naar voren en hield haar hand achter haar oor. ‘Zei je iets of kraakte die plank weer?’',
    'Tussen de rollen inpakpapier vond Pip een kartonnen koker. Hij hield de smalle opening voor zijn mond en probeerde het opnieuw. Dit keer dreunde zijn geboe door de hele zolder. Zelfs het deksel van de mand naast de kist begon te bewegen.',
    'Plotseling vloog het deksel omhoog. Een zwarte kat sprong met een luide miauw uit de mand. Fien en Pip vlogen tegelijk de lucht in. Alleen Fien kwam meteen weer naar beneden. Pip bleef zo hoog tussen de balken hangen dat Fien op het krukje moest klimmen om hem naar beneden te halen.',
    'Terwijl ze de kat aaide, bekeek Fien haar lijstje. ‘Zonder één les heeft die kat alle opdrachten uitgevoerd.’ Pip knikte. ‘Ze wist precies wanneer ze moest springen.’ Fien keek hem aan. ‘Ik heb een idee. Weet je waar mijn broer elke avond voor het slapengaan zijn pyjama zoekt?’',
    'Pip verstopte zich tussen de truien van haar broer. Na een tijdje opende Fien de kleerkast om te kijken of Pip klaar was. ‘BOE!’ brulde hij zo onverwacht dat ze op het bed plofte. Vanuit de gang riep haar broer dat hij zijn pyjama al aanhad. ‘Jammer,’ zei Fien. Maar Pip straalde.',
    'Later kroop Pip in zijn kist. De kat rolde zich naast hem op. Onder zijn kussen vond hij een briefje. ‘Beste Pip, je bent geslaagd. Morgen om acht uur kom ik terug voor mijn eerste vliegles. Groetjes, Fien.’ Pip keek naar de slapende kat. ‘Hoe leg ik dát nu uit?’'
  ],{
    2:vraag(2,'Waarom vindt Pip het logisch dat kinderen door hem heen kunnen kijken?',['Zijn buik is doorzichtig.','Zijn opa draagt een bril.','Er zit een gat in de kast.'],0,'Wat ziet hij door zijn buik heen?'),
    4:vraag(4,'Hoe weet Fien dat er iemand op zolder is?',['Ze zag een witte arm.','Haar broer vertelde het.','Ze heeft Pip gehoord.'],2,'Wat vertelt ze nadat ze haar naam heeft gezegd?'),
    6:vraag(6,'Waardoor gilt Pip?',['Zijn neus kriebelt.','Hij schrikt van de gil van Fien.','De kist valt om.'],1,'Wat doet Fien meteen na de niesbui?'),
    8:vraag(8,'Wat maakt de laatste opdracht moeilijker?',['Pip moet twee dingen tegelijk doen.','Pip moet kunnen schrijven.','Pip mag geen geluid maken.'],0,'Lees de opdracht die met ‘Ten slotte’ begint.'),
    10:vraag(10,'Hoe weet je dat Pip erg stil klinkt?',['Hij wordt bijna rond.','Hij opent zijn mond.','Fien weet niet eens of ze hem hoorde.'],2,'Waarmee verwart ze zijn stem?'),
    12:vraag(12,'Waarom komt alleen Fien meteen weer naar beneden?',['Fien zit op de mand.','Pip blijft boven tussen de balken zweven.','De kat houdt Fien vast.'],1,'Waar moeten ze Pip vandaan halen?'),
    14:vraag(14,'Waarom straalt Pip terwijl Fien het jammer vindt?',['Hij heeft Fien echt laten schrikken.','Hij heeft de pyjama gevonden.','Haar broer is bang voor hem.'],0,'Wat gebeurt er wanneer de kast opengaat?')
  },vraag(15,'Wie wil er morgen iets leren en van wie?',['Pip wil leren miauwen van de kat.','Fien wil van Pip leren vliegen.','Haar broer wil spookles van Fien.'],1,'Wie heeft het briefje geschreven?'));

  const opdracht=(n,t,q,a,i,h,c)=>game(t,q,a,i,h,c,n?n-1:undefined);
  const volgorde=items=>({type:'sequence',icon:'⏳',title:'Wat gebeurde eerst?',q:'Zet de gebeurtenissen in de juiste volgorde.',items,hint:'Zoek eerst het probleem en daarna de oplossing.'});
  const bouw=(id,n,woorden)=>({type:'sentence',icon:'🧩',title:'Bouw de zin',q:'Zet de woordgroepen in de juiste volgorde.',image:prent(id,n),parts:woorden.map((text,i)=>({text,role:['wie','doet','wat','waar'][i]}))});
  window.ZISA_LEVEL_GAMES[haven]=[
    opdracht(null,'De hoofdgedachte','Waarover gaat dit verhaal vooral?',['Hoe je een zeil naait.','Hoe twee kinderen water in hun haven proberen te krijgen.','Hoe Otis zijn zus leert zwemmen.'],1,'Welk probleem proberen ze samen op te lossen?'),
    volgorde(['Otis zet de boot in de droge haven.','Lina haalt een emmer water.','De kinderen graven een kanaal.','De zee spoelt een toren weg.']),
    bouw(haven,11,['Lina','zet','een witte schelp','bij de waterlijn']),
    opdracht(3,'Lees tussen de regels','Wat bedoelt Otis met zijn opmerking over de fiets?',['Er is geen water om te varen.','Hij wil een fiets huren.','Op de trap is een fietspad.'],0,'Wat gebeurt er met de boot?'),
    opdracht(5,'Oorzaak en gevolg','Waarom verdwijnt het water uit de haven?',['Het wordt opgedronken.','Het waait weg.','Het zakt tussen de zandkorrels.'],2,'Kijk naar de bodem van de kuil.'),
    opdracht(7,'Woordenschat','Wat is hier een geul?',['Een hoge berg zand.','Een lange smalle kuil.','Een stuk gereedschap.'],1,'Wat graaft Otis met zijn schop?'),
    opdracht(8,'Verwijswoorden','Wie wordt bedoeld met haar in ‘met zijn rug naar haar toe’?',['Lina','de zee','de lijn'],0,'Wie hoort er iemand giechelen?'),
    opdracht(11,'Een tekst in het verhaal','Wat schrijft Lina in haar schrift?',['Een uitnodiging.','Een verslag van wat er al is gebeurd.','Een stappenplan voor een proefje.'],2,'Let op de opdrachten in de tekst.','Zet een schelp bij de waterlijn. Kijk een kwartier later opnieuw. Laat de schelp intussen staan.'),
    opdracht(12,'Bewijs zoeken','Waarom is één hoge golf geen bewijs dat het vloed wordt?',['Een golf is altijd even hoog.','Na die golf kan het water weer even ver teruggaan.','Alleen de wind kan het water laten stijgen.'],1,'Wat gebeurt er tussen twee golven?'),
    opdracht(null,'De verleden tijd','Welke zin staat in de verleden tijd?',['Otis groef een geul.','Otis graaft een geul.','Otis zal een geul graven.'],0,'Wat deed Otis gisteren?'),
    opdracht(null,'Het onderwerp','Wat is het onderwerp van de zin?',['Langs de trap','vaart','de houten boot'],2,'Wat vaart er?','Langs de trap vaart de houten boot.'),
    opdracht(null,'De persoonsvorm','Wat is de persoonsvorm?',['de kinderen','wachten','op een golf'],1,'Zet de zin in de verleden tijd. Welk woord verandert?','Samen wachten de kinderen op een golf.'),
    opdracht(null,'Een tegenstelling','Welk woord past op de lege plek?',['maar','omdat','want'],0,'Het water bereikt de haven nog niet.','Een golf komt dichterbij, … de haven blijft droog.'),
    opdracht(15,'De afloop','Wat heeft zowel geholpen als iets stukgemaakt?',['de schop','de emmer','het stijgende water'],2,'Denk aan de boot en aan de torens.')
  ];
  window.ZISA_LEVEL_GAMES[spook]=[
    opdracht(null,'De hoofdgedachte','Welke titel past ook bij dit verhaal?',['Een bang spook leert iemand te laten schrikken','Een kat zoekt een huis','De verdwenen pyjama'],0,'Waarvoor oefent Pip?'),
    volgorde(['Pip ziet een rode schoen.','Een veertje laat Pip niezen.','Fien schrijft drie opdrachten op.','De kat springt uit de mand.']),
    bouw(spook,8,['Fien','schrijft','drie opdrachten','op een vel papier']),
    opdracht(1,'Lees tussen de regels','Waarom houdt Pip zijn adem in?',['Hij wil groter worden.','Hij oefent om te zwemmen.','Hij wil niet dat het kind hem hoort.'],2,'Waar is Pip bang voor?'),
    opdracht(5,'Oorzaak en gevolg','Wat maakt het zo moeilijk om stil te blijven?',['Het kussen is te hard.','Een veertje kriebelt aan zijn neus.','De kat springt op hem.'],1,'Wat komt in een boogje terug?'),
    opdracht(8,'Woordenschat','Wie zijn gevorderden?',['Mensen die al wat verder staan met leren.','Mensen die nooit oefenen.','Mensen die iets voor het eerst zien.'],0,'Waarom vraagt Pip dat bij de moeilijkste opdracht?'),
    opdracht(9,'Humor','Waarom vindt Fien het verschijnen onverwacht?',['Pip komt helemaal niet tevoorschijn.','Pip zit in een mand.','Ze heeft nog niet tot tien geteld als hij iets vraagt.'],2,'Bij welk getal verschijnt Pip?'),
    opdracht(11,'Het juiste hulpmiddel','Wat bereikt Pip met de koker?',['Zijn stem klinkt zachter.','Zijn geboe klinkt veel luider.','Hij wordt onzichtbaar.'],1,'Wat dreunt er door de zolder?'),
    opdracht(12,'Twee opdrachten tegelijk','Hoe doet de kat de laatste opdracht voor?',['Ze springt plotseling op en miauwt luid.','Ze verstopt zich stil in de mand.','Ze kruipt bij Pip in de kist.'],0,'Let op de beweging en het geluid.'),
    opdracht(null,'De verleden tijd','Welke zin staat in de verleden tijd?',['Fien schrijft een briefje.','Fien zal een briefje schrijven.','Fien schreef een briefje.'],2,'Wat deed ze gisteren?'),
    opdracht(null,'Het onderwerp','Wat is het onderwerp van de zin?',['Uit de mand','de zwarte kat','springt'],1,'Wie springt er?','Uit de mand springt de zwarte kat.'),
    opdracht(null,'De persoonsvorm','Wat is de persoonsvorm?',['vliegen','Pip en Fien','de lucht in'],0,'Wat verandert als alleen Pip het doet?','Van schrik vliegen Pip en Fien de lucht in.'),
    opdracht(null,'Een oorzaak','Welk woord legt uit waardoor Pip niest?',['terwijl','hoewel','doordat'],2,'Zoek het woord dat de oorzaak aankondigt.','Pip niest … een veertje zijn neus kriebelt.'),
    opdracht(15,'Het doel van een briefje','Wat wil Fien aan Pip laten weten?',['Dat hij zijn opdrachten moet herhalen.','Dat hij geslaagd is en zij nu les wil.','Dat de kat weg is.'],1,'Lees de twee boodschappen tussen de aanhef en de groet.')
  ];
  window.ZISA_SPEED_GAMES[haven]={words:'zeilboot paraplu kapitein vochtig voorzichtig halfuur haven waterkant terugweg zandkorrels kronkelende halverwege voorbijgegraven kanaal schelp waterlijn kwartier wereldreis'.split(' ')};
  window.ZISA_SPEED_GAMES[spook]={words:'zolder adem logisch spiegel strik zaklamp oefenen sierlijk veertje opdrachten onverwacht gevorderden kartonnen koker plotseling pyjama geslaagd vliegles'.split(' ')};

  const oefen=(title,q,focus,a,correct,good)=>({title,q,focus,a,correct,good});
  window.ZISA_FLUENCY_BOOKS[haven]=[
    oefen('Lees in woordgroepen','Welke verdeling leest het vlotst?','Terwijl Lina graaft, vult Otis de emmer.',['Terwijl Lina graaft / vult Otis / de emmer.','Terwijl / Lina graaft vult / Otis de emmer.','Terwijl Lina / graaft vult Otis de / emmer.'],0,'Pauzeer even bij de komma.'),
    oefen('Samenstellingen','Uit welke woorden bestaat het woord?','waterlijn',['wat en erlijn','water en lijn','water en lijm'],1,'Water en lijn vormen samen waterlijn.'),
    oefen('Lettergrepen','Hoe verdeel je het woord?','kapitein',['kap-i-tein','ka-pit-ein','ka-pi-tein'],2,'Juist, ka-pi-tein.'),
    oefen('Leenwoorden','Welk woord eindigt op de klank oo?','paraplu, cadeau, menu',['paraplu','cadeau','menu'],1,'In cadeau klinkt eau als oo.'),
    oefen('Lees met gevoel','Hoe klinkt de opmerking van Otis?','Prachtige haven. Vooral als je met de fiets komt.',['alsof hij de weg vraagt','alsof hij een grapje maakt','alsof hij moet huilen'],1,'Hij plaagt zijn zus omdat er geen water is.'),
    oefen('Kijk nauwkeurig','Welk woord staat er precies?','voorbijgegraven',['voorbijgedragen','voorbijgereden','voorbijgegraven'],2,'Kijk naar het stukje graven.')
  ];
  window.ZISA_FLUENCY_BOOKS[spook]=[
    oefen('Lees in woordgroepen','Welke verdeling leest het vlotst?','Toen het luik openging, dook Pip achter de kist.',['Toen het / luik openging dook / Pip achter de kist.','Toen het luik openging / dook Pip / achter de kist.','Toen het luik / openging dook Pip achter / de kist.'],1,'Adem even bij de komma.'),
    oefen('Samenstellingen','Welke woorden zitten hierin?','zaklamp',['zaak en lamp','zak en land','zak en lamp'],2,'Je hoort zak en lamp.'),
    oefen('Lettergrepen','Hoe verdeel je het woord?','kartonnen',['kar-ton-nen','kart-on-nen','kar-to-nnen'],0,'Juist, kar-ton-nen.'),
    oefen('Leenwoorden','Hoe klinkt de y in dit woord?','pyjama',['als de ij in ijs','als de ie in fiets','als de a in kat'],1,'Je leest het begin als pie.'),
    oefen('Lees met gevoel','Hoe klinkt Pip bij zijn eerste poging?','‘Boe,’ piepte hij.',['luid en dreigend','zingend','zacht en hoog'],2,'Het woord piepte geeft een aanwijzing.'),
    oefen('Kijk nauwkeurig','Welk woord staat er precies?','onverwacht',['onverwacht','onverpakt','onbewaakt'],0,'Let op het woorddeel wacht.')
  ];
  const begrip=(text,id,naam)=>({text,image:prent(id,naam)});
  window.ZISA_STORY_GLOSSARIES[haven]={
    zeilboot:begrip('Een boot die vooruitgaat als de wind in het zeil blaast.',haven,'zeilboot'),
    kapitein:'De persoon die de leiding heeft op een schip.',
    haven:'Een plaats waar schepen kunnen aanleggen.',
    emmer:begrip('Een bak met een hengsel waarmee je bijvoorbeeld water draagt.',haven,'emmer'),
    vochtig:'Een beetje nat.',
    klotst:'Beweegt met golfjes heen en weer.',
    zandkorrels:'De piepkleine deeltjes waaruit zand bestaat.',
    sjouwen:'Iets zwaars dragen.',
    geul:'Een lange, smalle kuil waar water door kan stromen.',
    halverwege:'Op de helft van de afstand.',
    waterlijn:'De grens tussen het water en het droge strand.',
    vloed:'De tijd waarin het water van de zee stijgt.'
  };
  window.ZISA_STORY_GLOSSARIES[spook]={
    luik:begrip('Een soort deurtje in de vloer of het plafond.',spook,'luik'),
    logisch:'Iets wat je goed kunt begrijpen omdat het klopt met wat je al weet.',
    strik:begrip('Een lint dat met twee lussen is vastgemaakt. Pip draagt het om zijn hals.',spook,'strik'),
    balken:'Dikke stukken hout die hier het dak steunen.',
    dwarrelde:'Zweefde langzaam heen en weer naar beneden.',
    sierlijk:'Met mooie, soepele bewegingen.',
    onverwacht:'Zonder dat je het zag aankomen.',
    gevorderden:'Mensen die al een tijdje oefenen en al heel wat kunnen.',
    sperde:'Deed heel ver open.',
    koker:'Een holle buis die hier van karton is gemaakt.',
    dreunde:'Klonk zo hard en diep dat je het bijna kon voelen.',
    geslaagd:'Je hebt de proef goed gedaan.'
  };
})();
