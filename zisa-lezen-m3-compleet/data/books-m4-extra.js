// Twee extra M4-boeken: een historisch avontuur en een dierenverhaal.
(() => {
  const img = (folder, n) => `images/${folder}/${String(n).padStart(2, '0')}.webp`;
  const nila = n => img('m4-nila-geitje', n);
  const otter = n => img('m4-otter-brug', n);
  const choice = (q, a, correct, hint, reviewPage) => ({type:'choice', q, a, correct, hint, ...(Number.isInteger(reviewPage) ? {reviewPage} : {})});
  const page = (text, image, task) => ({text, image, ...(task ? {task} : {})});
  const sound = (q, sentence, a, correct, kind) => ({type:'sound', icon:'👂', title:'Klankjacht', q, sentence, a, correct, kind});

  window.ZISA_BOOKS.push({
    id:'m4-nila-geitje', level:'M4', title:'Nila zoekt het geitje',
    blurb:'Een avontuur in de prehistorie, bij boeren uit de steentijd.', cover:nila(1),
    pages:[
      page('Nila leeft heel lang geleden, in de prehistorie.\nHet is het einde van de steentijd.\nDe steentijd is een deel van de prehistorie.\nNila woont bij een groep boeren.\nHun huis is van hout, leem en stro.\nLeem is aarde waarmee je muren dicht kunt smeren.', nila(1)),
      page('Moeder maalt graan tussen twee stenen.\nZe schuift de bovenste steen heen en weer.\nZo wordt het graan fijn meel.\nNila helpt nog even mee.', nila(2), choice('Waarom schuift moeder de steen over het graan?', ['Ze wil het graan warm maken.','Ze wil er meel van maken.','Ze wil de steen schoonmaken.'], 1, 'Lees wat er met het graan gebeurt.')),
      page('Dan brengt Nila wat blad naar het geitje.\nMaar het kleine dier is weg!\nIn het hek zit een gat.\nEen paar dunne takken zijn losgeraakt.', nila(3)),
      page('Nila roept haar moeder bij het hek.\nSamen zoeken ze naar een spoor.\nIn de zachte grond zien ze kleine putjes.\nDie zijn van de hoeven van het geitje.', nila(4), choice('Hoe weten ze welke kant het geitje op ging?', ['Ze volgen putjes in de grond.','Ze zien het geitje op het dak.','Ze horen iemand om hulp roepen.'], 0, 'Kijk naar het spoor bij het hek.')),
      page('Het spoor loopt langs een akker.\nDat is een stuk grond waar graan groeit.\nEen paar halmen liggen plat.\nHier is het geitje langsgelopen.', nila(5)),
      page('Bij de beek zijn geen putjes meer te zien.\nNila blijft staan en luistert heel goed.\nDan klinkt er zacht gemekker achter een struik.\nMoeder wijst naar het geluid.', nila(6), choice('Wat helpt Nila nu om het geitje te vinden?', ['een spoor in het zand','een gat in het hek','het geluid achter de struik'], 2, 'Lees wat Nila hoort.')),
      page('Het geitje staat tussen dichte takken.\nEen voorpoot zit vast achter een kromme tak.\nHet dier trekt, maar komt niet los.\nNila praat zacht om het rustig te houden.', nila(7)),
      page('Moeder duwt de kromme tak opzij.\nNu kan het geitje zijn poot terugtrekken.\nHet stapt naar Nila toe.\nZe kijkt goed: het loopt weer zonder pijn.', nila(8), choice('Waarom kan het geitje nu zelf loskomen?', ['Nila trekt hard aan zijn poot.','Moeder maakt ruimte bij de tak.','Het geitje springt over de beek.'], 1, 'Lees wat moeder met de tak doet.')),
      page('Nila houdt een tak met blaadjes voor het geitje.\nHet dier stapt achter haar aan.\nMoeder loopt naast hen terug naar huis.\nDaar begint het zacht te regenen.', nila(9)),
      page('Bij het huis maken ze het hek weer dicht.\nMoeder vlecht nieuwe takken tussen de palen.\nNila geeft de losse takken aan.\nNu zit er geen gat meer in het hek.', nila(10), choice('Waarom maken ze het gat in het hek dicht?', ['Dan kan het geitje niet weer ontsnappen.','Dan kan de regen niet op het dak.','Dan groeit het graan veel sneller.'], 0, 'Denk aan het begin van de zoektocht.')),
      page('Binnen schept moeder warme pap in een kom van klei.\nDe pap is van graan uit hun akker.\nNila heeft trek na de lange tocht.\nBuiten rust het geitje dicht bij zijn moeder.', nila(11)),
      page('Nila en haar tocht zijn bedacht.\nBoeren hielden toen echt geiten.\nZe maakten potten van klei.\nOok maalden ze graan tussen stenen.', nila(12))
    ],
    endTask:choice('Wat leer je in dit verhaal over de steentijd?', ['Boeren kochten meel in een winkel.','Boeren maalden graan tussen stenen.','Boeren woonden allemaal in grotten.'], 1, 'Denk aan het werk van moeder.')
  }, {
    id:'m4-otter-brug', level:'M4', title:'Otter bouwt een brug',
    blurb:'De oude brug is weg. Hoe komen Otter en Muis nu aan de overkant?', cover:otter(1),
    pages:[
      page('Otter loopt met een mand vol noten door het bos.\nMuis gaat mee op bezoek bij Eekhoorn.\nAan de overkant van de beek staat zijn boom.\nZe kennen de weg naar de houten brug.', otter(1)),
      page('Maar bij de beek stopt Otter plots.\nDe oude brug is weg!\nNa de storm is alleen een losse plank te zien.\nDie ligt aan de overkant in het gras.', otter(2), choice('Waardoor is de brug verdwenen?', ['door de storm','door een groot vuur','door de hete zon'], 0, 'Lees wanneer de brug weg is geraakt.')),
      page('Otter kan goed zwemmen, maar Muis durft niet.\nOok de noten moeten droog blijven.\nOtter zet de mand op een hoge steen.\nWe zoeken samen een oplossing, zegt hij.', otter(3)),
      page('Even verderop zit Bever op de kant.\nHij bekijkt een dikke stam in het gras.\nDie stam is lang genoeg voor een brug.\nMaar hij is veel te zwaar om te tillen.', otter(4), choice('Waarom tillen ze de stam niet gewoon op?', ['De stam is te glad.','De stam is te kort.','De stam is te zwaar.'], 2, 'Lees de laatste zin.')),
      page('Muis duwt een ronde tak met haar poot.\nDe tak rolt over de grond.\nDan krijgt ze een slim idee.\nKan de zware stam ook op takken rollen?', otter(5)),
      page('Bever duwt één kant van de stam een stukje omhoog.\nOtter schuift er twee ronde takken onder.\nMuis blijft opzij en kijkt of ze recht liggen.\nNu rust de stam op de takken.', otter(6), choice('Waarvoor leggen ze ronde takken onder de stam?', ['Om de stam erop te laten rollen.','Om de stam aan vast te binden.','Om de stam korter te maken.'], 0, 'Denk aan het idee van Muis.')),
      page('Bever en Otter duwen samen tegen de stam.\nHij rolt langzaam naar de beek.\nStop, roept Muis als een tak scheef schuift.\nPas als alles recht ligt, duwen ze weer.', otter(7)),
      page('Bij de smalle plek duwen ze nog één keer.\nDe lange stam schuift over het water.\nBeide uiteinden rusten stevig op de oevers.\nBever legt dikke stenen naast de stam.', otter(8), choice('Waarom moet de stam op beide oevers rusten?', ['Dan krijgen de noten meer zon.','Dan heeft de brug aan beide kanten steun.','Dan kan Muis beter zwemmen.'], 1, 'Kijk waar de twee uiteinden liggen.')),
      page('Bever duwt eerst zacht tegen de nieuwe brug.\nDe stam rolt niet meer weg.\nDan loopt hij rustig naar de overkant.\nOtter en Muis wachten tot hij er is.', otter(9)),
      page('Nu draagt Otter de mand over de brug.\nMuis loopt vlak achter hem.\nZe zetten kleine stappen op de brede stam.\nAan de overkant zwaait Bever hen toe.', otter(10), choice('Hoe steken Otter en Muis de beek over?', ['Ze springen van steen naar steen.','Ze zwemmen met de mand.','Ze lopen rustig over de stam.'], 2, 'Lees hoe ze hun stappen zetten.')),
      page('Eekhoorn wacht bij zijn boom op zijn bezoek.\nDaar zijn jullie, roept hij blij.\nOtter zet de droge mand voor hem neer.\nMuis vertelt hoe haar idee hen heeft geholpen.', otter(11)),
      page('Bever mag ook blijven eten.\nSamen delen ze de noten uit de mand.\nMuis kijkt trots naar de brug.\nZelfs een klein dier kan een groot idee hebben.', otter(12))
    ],
    endTask:choice('Wat helpt de vrienden om de stam te verplaatsen?', ['Ze laten hem op ronde takken rollen.','Ze dragen hem hoog boven hun hoofd.','Ze laten de wind al het werk doen.'], 0, 'Denk aan het idee van Muis.')
  });

  window.ZISA_LEVEL_GAMES = {...(window.ZISA_LEVEL_GAMES || {}),
    'm4-nila-geitje':[
      {...choice('Waarom volgen Nila en moeder eerst de putjes?', ['Die wijzen de weg naar een winkel.','Daar heeft het geitje gelopen.','Daar ligt het meel verstopt.'], 1, 'Lees van wie de putjes zijn.', 3), icon:'🧠', title:'Wat weet je nog?'},
      {type:'sequence', icon:'⏳', title:'Volg de zoektocht', q:'Zet de gebeurtenissen in de juiste volgorde.', items:['Nila ziet een gat in het hek.','Ze volgen het spoor langs de akker.','Moeder duwt de tak opzij.','Ze maken het hek weer dicht.'], hint:'Wat gebeurt er voor ze het geitje vinden?'},
      {type:'sentence', icon:'🧩', title:'Bouw de zin', q:'Zet de zin in de goede volgorde.', image:nila(10), parts:[{text:'Moeder',role:'wie'},{text:'vlecht',role:'doet'},{text:'nieuwe takken',role:'wat'},{text:'tussen de palen',role:'waar'}]},
      {...choice('Wat is een akker?', ['een plaats om te slapen','een hek rond de geiten','een stuk grond waar gewassen groeien'], 2, 'Lees de uitleg over de grond met graan.', 4), icon:'💡', title:'Woordenschat', context:'Het spoor loopt langs een akker. Daar groeit graan.', image:nila(5)},
      {...choice('Welk woord is een zelfstandig naamwoord?', ['schuift','steen','zacht'], 1, 'Zoek het woord dat een ding noemt.'), icon:'🔎', title:'Zoek de woordsoort', context:'Nila schuift de steen zacht heen en weer.'},
      {type:'article', icon:'🏷️', title:'De of het?', q:'Welk lidwoord hoort bij geitje?', word:'geitje', correct:'het'},
      sound('In welk woord zie je een korte klank?', 'De pot staat naast het vuur.', ['staat','pot','vuur'], 1, 'korte klank o'),
      sound('In welk woord zie je een lange klank?', 'Nila legt graan in een pot.', ['pot','legt','graan'], 2, 'lange klank aa'),
      sound('In welk woord zie je een tweetekenklank?', 'Het dier staat bij de tak.', ['dier','staat','tak'], 0, 'tweetekenklank ie'),
      sound('In welk woord hoor je een doffe e?', 'Moeder legt graan in de kom.', ['graan','kom','moeder'], 2, 'doffe e')
    ],
    'm4-otter-brug':[
      {...choice('Waarom zoekt Otter een brug als hij zelf kan zwemmen?', ['Hij wil bij de beek blijven.','Hij is zijn mand kwijt.','Muis durft niet te zwemmen en de noten moeten droog blijven.'], 2, 'Lees wat Otter over Muis en de noten weet.', 2), icon:'🧠', title:'Denk even na'},
      {type:'sequence', icon:'⏳', title:'Van plan tot brug', q:'Zet de gebeurtenissen in de juiste volgorde.', items:['De vrienden zien dat de brug weg is.','Muis krijgt een idee met ronde takken.','Ze rollen de stam naar de beek.','Otter draagt de mand over de brug.'], hint:'Eerst is er een probleem. Wat doen ze daarna?'},
      {type:'sentence', icon:'🧩', title:'Bouw de zin', q:'Zet de zin in de goede volgorde.', image:otter(10), parts:[{text:'Otter',role:'wie'},{text:'draagt',role:'doet'},{text:'de mand',role:'wat'},{text:'over de brug',role:'waar'}]},
      {...choice('Wat zijn de oevers van de beek?', ['de randen van het land langs het water','de stenen diep in het water','de takken onder de stam'], 0, 'Lees waar de uiteinden van de brug rusten.', 7), icon:'💡', title:'Woordenschat', context:'De stam ligt over de beek. Hij rust op beide oevers.', image:otter(8)},
      {...choice('Welk woord vertelt hoe de stam is?', ['Bever','dikke','bekijkt'], 1, 'Zoek het woord dat meer over de stam vertelt.'), icon:'🎨', title:'Een woord vertelt meer', context:'Bever bekijkt een dikke stam.'},
      {type:'article', icon:'🏷️', title:'De of het?', q:'Welk lidwoord hoort bij brug?', word:'brug', correct:'de'},
      sound('In welk woord zie je een korte klank?', 'De tak ligt bij de boom en de struik.', ['boom','struik','tak'], 2, 'korte klank a'),
      sound('In welk woord zie je een lange klank?', 'Muis loopt met een mand.', ['Muis','loopt','mand'], 1, 'lange klank oo'),
      sound('In welk woord zie je een tweetekenklank?', 'Muis zit bij een boom.', ['Muis','zit','boom'], 0, 'tweetekenklank ui'),
      sound('In welk woord hoor je een doffe e?', 'Bever duwt een stam.', ['stam','duwt','Bever'], 2, 'doffe e')
    ]
  };
  window.ZISA_SPEED_GAMES = {...(window.ZISA_SPEED_GAMES || {}),
    'm4-nila-geitje':{words:['steentijd','boeren','hout','leem','stro','graan','stenen','meel','geitje','takken','spoor','hoeven','akker','halmen','gemekker','struik','voorpoot','kromme','blaadjes','vlecht','palen','pap','klei','bedacht']},
    'm4-otter-brug':{words:['Otter','Muis','Eekhoorn','mand','noten','overkant','houten','brug','storm','plank','zwemmen','oplossing','Bever','stam','ronde','rollen','oevers','uiteinden','stevig','smalle','stappen','trots']}
  };
  window.ZISA_FLUENCY_BOOKS = {...(window.ZISA_FLUENCY_BOOKS || {}),
    'm4-nila-geitje':[
      {title:'Lees in groepjes', q:'Welke leesgroepjes maken de zin duidelijk?', a:['Bij het / huis maken ze het / hek weer dicht.','Bij het huis / maken ze / het hek weer dicht.','Bij / het huis maken / ze het hek weer dicht.'], correct:1, good:'Juist! Woorden die bij elkaar horen, lees je samen.'},
      {title:'Lees de woorddelen', q:'Uit welke twee woorden bestaat voorpoot?', focus:'voorpoot', a:['voor en poot','voort en poot','voor en oot'], correct:0, good:'Juist! voor en poot vormen voorpoot.'},
      {title:'Lees de delen', q:'Waar kun je stenen goed splitsen?', focus:'stenen', a:['sten-en','s-tenen','ste-nen'], correct:2, good:'Juist! ste-nen.'},
      {title:'Kies de klanksoort', q:'Welke klanksoort hoor je in neus?', focus:'neus', a:['een korte klank','een lange klank','een tweetekenklank'], correct:2, good:'Juist! eu is een tweetekenklank.'},
      {title:'Kies het leesteken', q:'Welk leesteken hoort achter deze vraag?', focus:'Waar is het kleine geitje', punctuation:true, a:['?','!','.'], correct:0, good:'Juist! Dit is een vraag.'},
      {title:'Werkelijkheid en fantasie', q:'Welke zin past bij de werkelijkheid van toen?', focus:'Werkelijkheid: wat echt gebeurt. Fantasie: wat je verzint.', a:['Het geitje praat met Nila.','Boeren maakten potten van klei.','De stenen malen het graan vanzelf.'], correct:1, good:'Juist! Boeren maakten echt potten van klei. De andere zinnen zijn fantasie.'}
    ],
    'm4-otter-brug':[
      {title:'Lees in groepjes', q:'Welke leesgroepjes maken de zin duidelijk?', a:['Nu draagt / Otter de / mand over de brug.','Nu / draagt Otter de mand / over de brug.','Nu draagt Otter de / mand over / de brug.'], correct:1, good:'Juist! Zo lees je de zin in duidelijke groepjes.'},
      {title:'Lees de woorddelen', q:'Uit welke twee woorden bestaat boomstam?', focus:'boomstam', a:['bo en omstam','booms en tam','boom en stam'], correct:2, good:'Juist! boom en stam vormen boomstam.'},
      {title:'Lees de delen', q:'Waar kun je takken goed splitsen?', focus:'takken', a:['tak-ken','ta-kken','takk-en'], correct:0, good:'Juist! tak-ken.'},
      {title:'Kies de klanksoort', q:'Welke klanksoort hoor je in voet?', focus:'voet', a:['een tweetekenklank','een lange klank','een korte klank'], correct:0, good:'Juist! oe is een tweetekenklank.'},
      {title:'Kies het leesteken', q:'Welk leesteken hoort achter deze vraag?', focus:'Hoe komen we aan de overkant', punctuation:true, a:['.','?','!'], correct:1, good:'Juist! Dit is een vraag.'},
      {title:'Wat leer je van het verhaal?', q:'Waarom past de laatste zin bij Muis?', focus:'Zelfs een klein dier kan een groot idee hebben.', a:['Muis wordt aan het eind veel groter.','Muis kan de stam alleen dragen.','Muis bedenkt hoe de stam kan rollen.'], correct:2, good:'Juist! Muis is klein, maar haar idee helpt iedereen.'}
    ]
  };

// M4 · Twee verhalen van twaalf bladzijden voor midden tweede leerjaar.
  // In de vragen tellen we vanaf bladzijde 1, de leesapp gebruikt een index vanaf 0.
  const readingQuestion = (q, a, correct, hint, pageNumber) =>
    choice(q, a, correct, hint, pageNumber == null ? undefined : pageNumber - 1);
  const sea = 'm4-blauw-licht';
  const post = 'm4-brief-draak';
  const image = (id, n) => `images/${id}/${String(n).padStart(2, '0')}.png`;
  function addBook(id, title, blurb, texts, tasks, endTask) {
    const pages = texts.map((text, i) => ({
      text, image:image(id, i + 1), ...(tasks[i + 1] ? {task:tasks[i + 1]} : {})
    }));
    window.ZISA_BOOKS.push({id, level:'M4', title, blurb, cover:image(id, 1), pages, endTask});
  }
  addBook(sea, 'Een lichtje voor oma', 'Milo zoekt een schat voor oma. Tussen de keien blinkt iets blauws.', [
    'Morgen gaat Milo weer naar huis.\nVandaag is hij nog bij oma aan zee.\nZe lopen met een emmer langs de golven.\n‘Ik zoek een schat voor jou,’ zegt Milo.',
    'Hij vindt een schelp met strepen.\n‘Is dat mijn schat?’ vraagt oma.\nMilo schudt zijn hoofd.\n‘Die is voor mij.’\nOma lacht en raapt wat witte stenen op.',
    'Tussen de keien blinkt iets blauws.\nMilo gaat op zijn knieën zitten.\nIs het een steen uit een ring?\nOf een tand van een haai met kiespijn?',
    '‘Oma, kijk eens naar die blauwe steen!’\nOma bekijkt hem van alle kanten.\n‘Dat is zeeglas, Milo.\nMisschien was het ooit een stuk van een fles.’',
    '‘Maar glas heeft toch scherpe randjes?’\n‘Kijk wat de golven doen,’ zegt oma.\n‘Ze rollen het glas door zand en grind.\nZo slijten de scherpe randjes langzaam weg.’',
    'Op het duin staat de vuurtoren.\nElke nacht draait zijn licht langs het raam.\nDan zwaait Milo vanuit zijn bed.\n‘Wie zwaait er morgen naar de toren, oma?’',
    '‘Dat doe ik wel,’ zegt oma thuis.\nZe keert de emmer om op tafel.\nMilo ziet de stenen naast het glas.\nOpeens weet hij wat hij wil maken.',
    'Oma haalt een donkerblauwe plank uit de kast.\nMilo legt de witte stenen in een kring.\nHij stapelt ze op elkaar en plakt ze vast.\nZo groeit er een toren op de plank.',
    'Zijn schelp wordt het dak van de toren.\nHet blauwe glas komt vlak onder het dak.\nMaar tegen de stenen lijkt het bijna zwart.\n‘Mijn toren geeft geen licht!’',
    'Milo houdt het glas voor het raam.\nNu straalt het als een blauwe ster.\nHij kijkt naar de plank en dan naar oma.\n‘Heb jij een zaklamp?’',
    'Ze laten een gat vrij onder het dak.\nMilo plakt het glas voor het gat.\nOma schijnt van achteren met haar zaklamp.\nHet raam van de toren straalt!',
    'Die avond staan er twee torens bij de zee.\nIn de verte zwaait de grote met zijn licht.\nOma knipt de zaklamp aan en uit.\n‘Zie je, Milo?\nNu kan ik terugzwaaien!’'
  ], {
    2:readingQuestion('Voor wie wil Milo de schelp houden?', ['voor oma','voor zichzelf','voor een vriend'], 1, 'Wat zegt Milo als oma naar haar schat vraagt?', 2),
    4:readingQuestion('Wat heeft Milo tussen de keien gevonden?', ['een stukje glas','een ring','een tand'], 0, 'Lees hoe oma de vondst noemt.', 4),
    6:readingQuestion('Wat doet Milo als het licht voorbij komt?', ['Hij sluit zijn ogen.','Hij roept oma.','Hij zwaait vanuit bed.'], 2, 'Lees de derde zin.', 6),
    9:readingQuestion('Waarom is Milo nog niet blij met zijn toren?', ['Het dak valt eraf.','Er komt geen licht uit.','Hij mist een steen.'], 1, 'Wat zegt Milo over zijn toren?', 9),
    11:readingQuestion('Waar houdt oma de zaklamp?', ['achter de toren','voor het raam','op het dak'], 0, 'Van welke kant komt het licht?', 11)
  }, readingQuestion('Hoe kan oma nu terugzwaaien naar de toren?', ['Ze gooit een schelp in zee.','Ze zwaait met een plank.','Ze laat het blauwe licht knipperen.'], 2, 'Wat doet oma met de zaklamp?', 12));

  addBook(post, 'Een brief zonder naam', 'Draak brengt de post rond. Op zijn laatste brief staat alleen een tekening.', [
    'Draak brengt de post rond in het bos.\nHij kent elk nest en ieder hol.\nBij de brug haalt hij de laatste brief op.\n‘Even snel nog,’ bromt hij.',
    'Maar op de brief staat geen naam.\nEr staat ook geen adres op.\nEr staat een tekening van een afgezaagde boom op.\n‘Een boomstronk!\nDat is een makkie.’',
    'Draak loopt het pad af en blijft staan.\nLinks van hem staat een stronk.\nRechts ziet hij er nog een.\nEn bij de beek staat er een derde.',
    'Hij klopt op de eerste stronk.\nEgel steekt zijn snuit naar buiten.\n‘Post voor jou?’ vraagt Draak.\n‘Nee, ik wacht op iets met slagroom.’\nHij likt zijn lippen af.',
    'Op de tweede stronk zit Eekhoorn.\n‘Voor wie is die brief?’ vraagt Draak.\n‘Dat weet Muis bij de beek.\nEn haast je, straks is de taart op!’',
    'Draak stapt van steen naar steen.\nHij houdt de brief hoog in de lucht.\nGeen spatje water komt op het papier.\nDan hoort hij iets zoemen.',
    'Een hommel landt op zijn neus.\nMet zes kleine pootjes stapt hij heen en weer.\nHet kriebelt tot diep in de snuit van Draak.\n‘Niet nu,’ piept Draak.\n‘Niet…’',
    '‘HATSJOE!’\nDe hommel zoeft weg.\nEen vlam schiet uit de bek van Draak.\nDraak klapt zijn bek dicht.\nMaar een hoek van de brief is zwart.',
    'Bij de derde stronk zakt Draak op de grond.\nMuis komt haar huis uit.\n‘Ik heb je brief geschroeid,’ zucht hij.\n‘Kijk, de hoek is helemaal zwart.’',
    'Muis vouwt de brief open.\n‘Die zwarte hoek is nieuw.\nMaar de rest heb ik zelf getekend!’\nOp de kaart staan een taart en een draak.\n‘Je moest hem bij jezelf bezorgen!’',
    'Achter de stronk staat een tafel vol lekkers.\nEgel en Eekhoorn zijn er al.\n‘Hoera voor onze postbode!’ roepen ze.\n‘Vandaag breng je al een jaar de post rond!’',
    'Op de taart staan drie kaarsjes.\n‘Wil jij ze aansteken?’ vraagt Muis.\nDraak neemt voor de zekerheid een lucifer.\n‘En wie blaast ze uit?’ vraagt Egel.\n‘Ik niet!’ roept Draak.\n‘Dan gaan ze weer aan!’'
  ], {
    2:readingQuestion('Wat ziet Draak op de brief?', ['een naam','een brug','een boomstronk'], 2, 'Kijk naar de tekening.', 2),
    4:readingQuestion('Waar wacht Egel op?', ['iets met slagroom','een pakje','een warme jas'], 0, 'Waarom likt hij zijn lippen af?', 4),
    6:readingQuestion('Waarom houdt Draak de brief zo hoog?', ['Hij wil beter zien.','De brief moet droog blijven.','Hij wil de weg wijzen.'], 1, 'Wat mag er niet op het papier komen?', 6),
    8:readingQuestion('Hoe komt de zwarte hoek aan de brief?', ['Door modder.','Door een poot van de hommel.','Door het vuur van Draak.'], 2, 'Wat gebeurt er als Draak niest?', 8),
    10:readingQuestion('Wie heeft de brief gemaakt?', ['Draak','Muis','Egel'], 1, 'Wie heeft de kaart getekend?', 10)
  }, readingQuestion('Waarom geven de dieren een feest?', ['Draak brengt al een jaar de post rond.','Muis heeft een nieuw huis.','Egel is jarig.'], 0, 'Waarvoor roepen de dieren hoera?', 11));

  const quiz = (title, ...args) => ({...readingQuestion(...args), title, icon:'📖'});
  const sequence = items => ({
    type:'sequence', icon:'⏳', title:'Eerst en dan', q:'Zet de zinnen in de goede volgorde.',
    items, hint:'Denk aan het begin en het eind.'
  });
  const sentence = (id, n, who, verb, what, where) => ({
    type:'sentence', icon:'🧩', title:'Bouw de zin', q:'Zet de delen in de goede volgorde.',
    image:image(id, n), imageAlt:[who,verb,what,where].join(' '),
    parts:[{text:who, role:'wie'}, {text:verb, role:'doet'}, {text:what, role:'wat'}, {text:where, role:'waar'}]
  });
  const article = (word, correct) => ({
    type:'article', icon:'🏷️', title:'De of het?', q:`Welk lidwoord hoort bij ${word}?`, word, correct
  });
  window.ZISA_LEVEL_GAMES[sea] = [
    quiz('Denk na', 'Waarom zit er een gat in de toren?', ['Zo kan de toren drijven.','Zo kan het licht door het glas.','Zo past de schelp erop.'], 1, 'Wat doet oma met de zaklamp?', 11),
    sequence(['Milo vindt een schelp.','Oma vertelt over zeeglas.','Milo bouwt een toren.','Oma pakt haar zaklamp.']),
    sentence(sea, 10, 'Milo', 'houdt', 'het glas', 'voor het raam'),
    {...quiz('Woordenschat', 'Wat betekent slijten hier?', ['langzaam minder scherp worden','in twee stukken breken','steeds groter worden'], 0, 'Denk aan het zand dat langs het glas schuurt.', 5), context:'De scherpe randjes slijten weg.'},
    {...quiz('Zoek het werkwoord', 'Wat doet Milo?', ['stenen','plank','legt'], 2, 'Welk woord zegt wat hij doet?'), context:'Milo legt de stenen op de plank.'},
    article('lichtje', 'het'),
    sound('In welk woord hoor je een korte klank?', 'Het licht staat aan bij zee.', ['zee','licht','staat'], 1, 'korte klank i'),
    sound('In welk woord hoor je een lange klank?', 'De zon valt op het raam.', ['zon','valt','raam'], 2, 'lange klank aa'),
    sound('In welk woord zie je een tweetekenklank?', 'Milo ziet zand op de plank.', ['ziet','zand','plank'], 0, 'tweetekenklank ie'),
    sound('In welk woord hoor je een doffe e?', 'De golven slaan op het strand.', ['slaan','golven','strand'], 1, 'doffe e')
  ];
  window.ZISA_LEVEL_GAMES[post] = [
    quiz('Denk na', 'Waarom likt Egel zijn lippen af?', ['Hij denkt aan de taart.','Hij wil de brief opeten.','Hij heeft dorst.'], 0, 'Waar wacht Egel op?', 4),
    sequence(['Draak ziet drie stronken.','Eekhoorn wijst de weg.','Draak niest.','Muis opent de brief.']),
    sentence(post, 6, 'Draak', 'houdt', 'de brief', 'in de lucht'),
    {...quiz('Woordenschat', 'Wat betekent geschroeid?', ['heel nat','net getekend','een beetje verbrand'], 2, 'Hoe komt de hoek zwart?', 8), context:'De hoek van de brief is geschroeid.'},
    {...quiz('Zoek de woordsoort', 'Welk woord is een zelfstandig naamwoord?', ['landt','neus','op'], 1, 'Je kunt er het woordje ‘de’ voor zetten.'), context:'Een hommel landt op zijn neus.'},
    article('brief', 'de'),
    sound('In welk woord hoor je een korte klank?', 'Draak loopt door het bos.', ['Draak','loopt','bos'], 2, 'korte klank o'),
    sound('In welk woord hoor je een lange klank?', 'De taart ligt op een bord.', ['taart','ligt','bord'], 0, 'lange klank aa'),
    sound('In welk woord zie je een tweetekenklank?', 'Een beest zit op zijn neus.', ['op','neus','zit'], 1, 'tweetekenklank eu'),
    sound('In welk woord hoor je een doffe e?', 'Een hommel vliegt langs de beek.', ['vliegt','beek','hommel'], 2, 'doffe e')
  ];
  window.ZISA_SPEED_GAMES[sea] = {words:'Milo morgen emmer golven schelp strepen witte stenen slierten ring tand haai zeeglas fles scherpe grind slijten duin vuurtoren zwaait plank dak kring zaklamp licht'.split(' ')};
  window.ZISA_SPEED_GAMES[post] = {words:'Draak post brug adres tekening boomstronk beek derde snuit slagroom taart steen water zoemen hommel landt kriebelt vlam hoek geschroeid kaart postbode kaarsjes aansteken'.split(' ')};
  const practice = (title, q, focus, a, correct, good) => ({title, q, focus, a, correct, good});
  const question = focus => ({
    ...practice('Kies het leesteken', 'Welk teken hoort achter de vraag?', focus, ['.','?','!'], 1, 'Juist! Een vraag eindigt met een vraagteken.'),
    punctuation:true
  });
  window.ZISA_FLUENCY_BOOKS[sea] = [
    practice('Lees in groepjes', 'Welke groepjes lezen vlot?', 'Milo houdt het glas voor het raam.', ['Milo houdt / het glas / voor het raam.','Milo houdt het / glas voor / het raam.','Milo / houdt het glas voor het / raam.'], 0, 'Goed! Het glas hoort bij elkaar.'),
    practice('Zoek de delen', 'Welke woorden vormen samen zeeglas?', 'zeeglas', ['ze en glas','zee en glas','zeeg en las'], 1, 'Juist! Zee en glas.'),
    practice('Lees de delen', 'Hoe splits je dit woord?', 'stenen', ['sten-en','st-enen','ste-nen'], 2, 'Juist! ste-nen.'),
    practice('Kies de klanksoort', 'Wat hoor je in duin?', 'duin', ['een lange klank','een korte klank','een tweetekenklank'], 2, 'Juist! De ui is een tweetekenklank.'),
    question('Wie zwaait er morgen'),
    practice('Lees tussen de regels', 'Wat geeft Milo aan oma?', 'Ik zoek een schat voor jou.', ['een toren met licht','een ring met een steen','een tand van een haai'], 0, 'Ja! Hij maakt zelf een schat voor oma.')
  ];
  window.ZISA_FLUENCY_BOOKS[post] = [
    practice('Lees in groepjes', 'Welke groepjes lezen vlot?', 'Bij de beek woont een muis.', ['Bij de / beek woont / een muis.','Bij de beek / woont een muis.','Bij de beek woont een / muis.'], 1, 'Goed! Bij de beek hoort bij elkaar.'),
    practice('Zoek de delen', 'Welke woorden vormen samen boomstronk?', 'boomstronk', ['booms en tronk','bo en omstronk','boom en stronk'], 2, 'Juist! Boom en stronk.'),
    practice('Lees de delen', 'Hoe splits je dit woord?', 'hommel', ['hom-mel','ho-mmel','homm-el'], 0, 'Juist! hom-mel.'),
    practice('Kies de klanksoort', 'Wat hoor je in zoem?', 'zoem', ['een korte klank','een tweetekenklank','een lange klank'], 1, 'Juist! De oe is een tweetekenklank.'),
    question('Voor wie is de brief'),
    practice('Denk na', 'Waarom laat Draak de anderen blazen?', 'Wie blaast de kaarsjes uit?', ['Hij ziet geen taart.','Hij wil naar huis.','Uit zijn bek komt vuur.'], 2, 'Precies! Hij zou de kaarsjes weer aansteken.')
  ];
})();
