// E4: dagelijks leven met natuurweetjes en een fantasieverhaal.
(() => {
  const img = (folder, n) => `images/${folder}/${String(n).padStart(2, '0')}.webp`;
  const tuin = n => img('e4-aardbeien', n);
  const reus = n => img('e4-reus-feest', n);
  const choice = (q, a, correct, hint, reviewPage) => ({type:'choice', q, a, correct, hint, ...(Number.isInteger(reviewPage) ? {reviewPage} : {})});
  const page = (text, image, task) => ({text, image, ...(task ? {task} : {})});
  const sound = (q, sentence, a, correct, kind) => ({type:'sound', icon:'👂', title:'Klankjacht', q, sentence, a, correct, kind});
  window.ZISA_BOOKS.push({
    id:'e4-aardbeien', level:'E4', title:'Wie eet de aardbeien?',
    blurb:'Er zitten gaten in de aardbeien. Noor gaat op zoek naar sporen.', cover:tuin(1),
    pages:[
      page('Noor helpt oma in de moestuin achter het huis.\nTussen de groene bladeren hangen rode aardbeien.\nMaar in een rijpe vrucht zit een vreemd gat.\nWie heeft daar stiekem van gegeten?', tuin(1)),
      page('Misschien was het een vogel, denkt Noor.\nOp het hek zit een merel met een gele snavel.\nHij vliegt weg zodra oma de gieter pakt.\nToch hebben ze hem niets zien eten.', tuin(2), choice('Weten Noor en oma al wie de aardbei heeft gegeten?', ['Ja, ze zagen de merel eten.','Nee, ze hebben het nog niet gezien.','Ja, oma heeft het gat gemaakt.'], 1, 'Een vermoeden is nog geen bewijs.')),
      page('Noor bekijkt de aarde rond de planten.\nOver een platte steen loopt een glimmend spoor.\nHet lijkt op een dun, zilveren lint.\nOma buigt zich voorover om beter te kijken.', tuin(3)),
      page('Dat kan een spoor van een slak zijn, zegt oma.\nEen slak glijdt vooruit op een laagje slijm.\nAls het slijm opdroogt, kan het als zilver glanzen.\nMaar waar is het dier nu gebleven?', tuin(4), choice('Waardoor kan het spoor als zilver glanzen?', ['Er ligt een echt lint op de steen.','De steen geeft zelf licht.','Het slijm van een slak is opgedroogd.'], 2, 'Lees wat er met het slijm gebeurt.')),
      page('Onder de bladeren is het koel en vochtig.\nDat betekent dat het daar een beetje nat is.\nSlakken schuilen overdag vaak op zulke plekken.\nNoor zoekt voorzichtig, maar vindt geen slak.', tuin(5)),
      page('Veel slakken komen in de avond tevoorschijn, vertelt oma.\nDan is de felle zon verdwenen.\nNoor wil daarom na het eten terugkomen.\nZe legt alvast een zaklamp bij de achterdeur.', tuin(6), choice('Waarom wil Noor in de avond terugkomen?', ['Dan worden alle aardbeien blauw.','Dan komen veel slakken tevoorschijn.','Dan kan ze het hek schilderen.'], 1, 'Denk aan wat oma over slakken vertelt.')),
      page('Na het eten wordt de lucht langzaam donker.\nNoor en oma lopen samen naar de moestuin.\nDe lamp schijnt op de steen met het spoor.\nDaar kruipt iets bruins onder een blad vandaan.', tuin(7)),
      page('Het is een naaktslak, een slak zonder huisje.\nMet zijn zachte lijf kruipt hij naar een aardbei.\nNoor en oma kijken stil toe.\nZe zien hoe hij aan de rijpe vrucht eet.', tuin(8), choice('Wat weten Noor en oma nu zeker?', ['Deze slak eet van de aardbei.','Elke slak eet alleen aardbeien.','De merel komt nooit in de tuin.'], 0, 'Kies wat ze zelf hebben gezien.')),
      page('Dus jij was aan het smullen, fluistert Noor.\nOma knikt, maar wijst ook naar het hek.\nVogels kunnen óók van aardbeien eten.\nZe weten alleen niet wie de andere gaten maakte.', tuin(9)),
      page('Binnen tekent Noor de slak in haar schrift.\nDaarnaast tekent ze de steen met het glimmende spoor.\nZe schrijft op wat ze zelf heeft gezien.\nZo kan ze het morgen aan haar klas vertellen.', tuin(10), choice('Waarom tekent Noor de slak en het spoor?', ['Ze wil onthouden wat ze heeft ontdekt.','Ze wil de tuin groter maken.','Ze wil een nieuw huis voor oma tekenen.'], 0, 'Denk aan wat ze morgen wil vertellen.')),
      page('De volgende dag plukken ze de rijpe aardbeien.\nOma wast de vruchten voor ze op tafel komen.\nNoor kijkt nog even onder een groen blad.\nWat zou er nog meer in deze tuin leven?', tuin(11)),
      page('Noor en oma bestaan alleen in dit verhaal.\nDe weetjes over slakken kloppen wel.\nSlakken laten slijmsporen achter en zoeken vaak vochtige plekken.\nSommige slakken eten van rijpe aardbeien.', tuin(12))
    ],
    endTask:choice('Wat helpt Noor om meer over de slak te leren?', ['Ze gokt zonder te kijken.','Ze bekijkt sporen en kijkt naar het dier.','Ze vraagt het aan de merel.'], 1, 'Denk aan haar zoektocht.')
  }, {
    id:'e4-reus-feest', level:'E4', title:'Een feest voor Reus',
    blurb:'Reus past niet in het huis van Konijn. Kan hij toch meefeesten?', cover:reus(1),
    pages:[
      page('Reus rust onder een eik aan de rand van het bos.\nKonijn komt aan met een piepkleine brief.\nVanavond geef ik een feest, zegt hij vrolijk.\nJij bent ook welkom in mijn huis!', reus(1)),
      page('Reus trekt zijn nette groene jas aan.\nVoor Konijn plukt hij een bosje veldbloemen.\nMet grote stappen loopt hij naar het kleine huis.\nDoor de ramen ziet hij al slingers hangen.', reus(2), choice('Waaraan merkt Reus dat Konijn een feest voorbereidt?', ['Er hangen slingers voor de ramen.','Er ligt sneeuw op het dak.','De deur zit achter een boom verstopt.'], 0, 'Kijk wat Reus door de ramen ziet.')),
      page('Bij de voordeur zakt Reus door zijn knieën.\nHij buigt zijn hoofd en houdt zijn adem in.\nMaar zelfs zijn schouders passen niet door de opening.\nHij is veel te groot voor het huis.', reus(3)),
      page('Reus zet de bloemen voorzichtig naast de deur.\nGa maar zonder mij feesten, mompelt hij zacht.\nHij draait zich om en kijkt naar de grond.\nKonijn merkt dat zijn vriend verdrietig is.', reus(4), choice('Waarom is Reus verdrietig?', ['Hij vindt de bloemen niet mooi.','Hij denkt dat hij niet mee kan feesten.','Hij wil liever in zijn eentje dansen.'], 1, 'Denk aan het probleem bij de deur.')),
      page('Wacht even, roept Konijn hem achterna.\nEen feest is pas fijn als iedereen erbij kan zijn.\nEgel wijst naar het grasveld naast het huis.\nDaar is ruimte genoeg, zelfs voor een reus.', reus(5)),
      page('Samen dragen de dieren de kleine tafel naar buiten.\nEekhoorn hangt de slingers tussen twee lage takken.\nReus helpt met de slinger die het hoogst moet hangen.\nNu hoeft niemand zich nog klein te maken.', reus(6), choice('Hoe lossen de vrienden het probleem op?', ['Ze laten Reus alleen naar huis gaan.','Ze maken Reus met een spreuk kleiner.','Ze verplaatsen het feest naar buiten.'], 2, 'Lees waar de tafel en slingers nu staan.')),
      page('Konijn zet voor elke gast een beker klaar.\nReus houdt het kleinste bekertje tussen twee vingers.\nDaar past maar één slokje in, lacht hij.\nEgel gaat meteen op zoek naar iets groters.', reus(7)),
      page('Even later rolt Egel een schone emmer over het gras.\nKonijn giet er water voor Reus in.\nReus heft zijn nieuwe beker met een brede glimlach.\nOp onze vriendschap, zegt hij tegen de dieren.', reus(8), choice('Waarom krijgt Reus een emmer als beker?', ['De emmer is groot genoeg voor hem.','De kleine bekers zijn allemaal lek.','Hij wil de bloemen water geven.'], 0, 'Vergelijk de beker met de handen van Reus.')),
      page('Dan speelt Eekhoorn een vrolijk lied op zijn fluit.\nDe dieren dansen in een kring op het gras.\nReus wil meedoen, maar kijkt naar zijn zware laarzen.\nDie komen veel te dicht bij zijn kleine vrienden.', reus(9)),
      page('Ik blijf hier zitten, bedenkt Reus.\nHij tikt zacht met zijn vingers op zijn knieën.\nDat klinkt als een trommel bij het vrolijke lied.\nDe dieren dansen verder op het ritme.', reus(10), choice('Hoe doet Reus toch mee met de muziek?', ['Hij stampt hard tussen de dieren.','Hij tikt een ritme op zijn knieën.','Hij verstopt de fluit van Eekhoorn.'], 1, 'Lees wat hij met zijn vingers doet.')),
      page('Wanneer het donker wordt, gaan de lampjes aan.\nKonijn komt naast de grote laars van Reus zitten.\nFijn dat je gebleven bent, zegt hij tevreden.\nZonder jouw trommel was het feest minder vrolijk.', reus(11)),
      page('Reus kijkt naar de slingers boven het grasveld.\nIn dat kleine huis paste hij niet.\nMaar hier tussen zijn vrienden voelt hij zich thuis.\nVoor een fijn feest is er plaats voor iedereen.', reus(12))
    ],
    endTask:choice('Wat is een belangrijk thema van dit verhaal?', ['Samen zorgen dat iedereen mee kan doen.','Altijd het grootste huis willen hebben.','Liever nooit bezoek krijgen.'], 0, 'Denk aan de plannen van alle vrienden.')
  });
  window.ZISA_LEVEL_GAMES = {...(window.ZISA_LEVEL_GAMES || {}),
    'e4-aardbeien':[
      {...choice('Waarom past de titel Wie eet de aardbeien? bij het verhaal?', ['Noor zoekt uit welk dier van de vruchten eet.','Oma zoekt een recept voor soep.','Noor telt hoeveel planten er staan.'], 0, 'Denk aan het probleem aan het begin.', 0), icon:'📖', title:'De titel'},
      {type:'sequence', icon:'⏳', title:'De zoektocht', q:'Zet de gebeurtenissen in de juiste volgorde.', items:['Noor ziet een gat in een aardbei.','Ze vindt een glimmend spoor.','In de avond ziet ze een slak eten.','Ze tekent haar ontdekking in haar schrift.'], hint:'Wat ziet Noor eerst? Wanneer ziet ze de slak?'},
      {type:'sentence', icon:'🧩', title:'Bouw de zin', q:'Zet de zin in de goede volgorde.', image:tuin(10), parts:[{text:'Noor',role:'wie'},{text:'tekent',role:'doet'},{text:'de bruine slak',role:'wat'},{text:'in haar schrift',role:'waar'}]},
      {...choice('Wat betekent vochtig?', ['helemaal droog','een beetje nat','erg warm'], 1, 'De zin na dit woord legt het uit.', 4), icon:'💡', title:'Woordenschat', context:'Onder de bladeren is het koel en vochtig.'},
      {...choice('Welk woord is een bijvoeglijk naamwoord?', ['rijpe','vrucht','Noor'], 0, 'Het vertelt hoe de vrucht is.'), icon:'🔎', title:'Woordsoorten', context:'Noor bekijkt de rijpe vrucht.'},
      {...choice('Welk woord is een voorzetsel?', ['slak','rust','onder'], 2, 'Dit woord geeft hier de plaats aan.'), icon:'🔎', title:'Woordsoorten', context:'De slak rust onder een blad.'},
      sound('In welk woord zie je een korte klank?', 'De slak kruipt naar een rood blad.', ['rood','slak','kruipt'], 1, 'korte klank a'),
      sound('In welk woord zie je een lange klank?', 'De lamp schijnt op de steen bij de struik.', ['lamp','steen','struik'], 1, 'lange klank ee'),
      sound('In welk woord zie je een tweetekenklank?', 'De lamp ligt naast de stoel bij het raam.', ['stoel','lamp','raam'], 0, 'tweetekenklank oe'),
      {...choice('Wat kunnen ze besluiten nadat ze de slak hebben zien eten?', ['Alle gaten zijn zeker van dezelfde slak.','Deze slak eet aardbei; van de andere gaten weten ze het niet.','Vogels eten nooit aardbeien.'], 1, 'Kies alleen wat ze door het kijken weten.', 8), icon:'🧠', title:'Wat weet je zeker?'}
    ],
    'e4-reus-feest':[
      {...choice('Wie is het hoofdpersonage met het probleem in dit verhaal?', ['Reus','Egel','Eekhoorn'], 0, 'Wie past niet door de deur?', 2), icon:'📖', title:'Het hoofdpersonage'},
      {type:'sequence', icon:'⏳', title:'Van probleem naar feest', q:'Zet de gebeurtenissen in de juiste volgorde.', items:['Konijn nodigt Reus uit.','Reus past niet door de deur.','De vrienden brengen de tafel naar buiten.','Reus tikt mee met de muziek.'], hint:'De uitnodiging komt voor het feest.'},
      {type:'sentence', icon:'🧩', title:'Bouw de zin', q:'Zet de zin in de goede volgorde.', image:reus(6), parts:[{text:'Eekhoorn',role:'wie'},{text:'hangt',role:'doet'},{text:'de vrolijke slingers',role:'wat'},{text:'tussen twee takken',role:'waar'}]},
      {...choice('Wat betekent: Reus voelt zich thuis?', ['Hij zit weer in zijn eigen huis.','Hij wil meteen gaan slapen.','Hij voelt zich welkom bij zijn vrienden.'], 2, 'Denk aan zijn gevoel, niet aan zijn huis.', 11), icon:'💡', title:'Wat bedoelt de schrijver?', context:'Tussen zijn vrienden voelt Reus zich thuis.'},
      {...choice('Welk woord is een verkleinwoord?', ['vrienden','bekertje','slingers'], 1, 'Zoek het woord voor iets kleins.'), icon:'🔎', title:'Woordsoorten'},
      {...choice('Wat is het meervoud van laars?', ['laarzen','laarsen','laarss'], 0, 'Luister naar het woord voor twee van deze schoenen.'), icon:'👢', title:'Enkelvoud en meervoud'},
      sound('In welk woord zie je een korte klank?', 'Reus zet een mand bij de boom.', ['Reus','boom','mand'], 2, 'korte klank a'),
      sound('In welk woord zie je een lange klank?', 'Een tak hangt voor het raam bij de deur.', ['tak','deur','raam'], 2, 'lange klank aa'),
      sound('In welk woord zie je een tweetekenklank?', 'Reus zit op het gras naast een paal.', ['gras','Reus','paal'], 1, 'tweetekenklank eu'),
      {...choice('Wat is een belangrijk thema van dit verhaal?', ['Samen zorgen dat iedereen mee kan doen.','Alleen de grootste gast mag kiezen.','Een feest moet altijd binnen zijn.'], 0, 'Denk aan wat de vrienden telkens voor elkaar doen.', 11), icon:'💬', title:'Het thema'}
    ]
  };
  window.ZISA_SPEED_GAMES = {...(window.ZISA_SPEED_GAMES || {}),
    'e4-aardbeien':{words:['moestuin','bladeren','aardbeien','vrucht','merel','snavel','gieter','glimmend','zilveren','slijm','vochtig','schuilen','voorzichtig','zaklamp','achterdeur','naaktslak','huisje','schrift','slijmsporen']},
    'e4-reus-feest':{words:['Reus','Konijn','piepkleine','veldbloemen','slingers','voordeur','knieën','schouders','opening','verdrietig','grasveld','Eekhoorn','bekertje','vingers','emmer','vriendschap','laarzen','trommel','ritme','tevreden']}
  };
  window.ZISA_FLUENCY_BOOKS = {...(window.ZISA_FLUENCY_BOOKS || {}),
    'e4-aardbeien':[
      {title:'Lees in groepjes', q:'Welke leesgroepjes maken de zin duidelijk?', a:['Na het eten / lopen Noor en oma / naar de moestuin.','Na het / eten lopen Noor / en oma naar de moestuin.','Na het eten lopen / Noor en / oma naar de moestuin.'], correct:0, good:'Juist! Lees woorden die bij elkaar horen samen.'},
      {title:'Een samengesteld woord', q:'Uit welke woorden bestaat zaklamp?', focus:'zaklamp', a:['za en klamp','zak en lamp','zakl en amp'], correct:1, good:'Juist! zak en lamp vormen zaklamp.'},
      {title:'Lettergrepen', q:'Hoe verdeel je bladeren in lettergrepen?', focus:'bladeren', a:['blad-er-en','bla-de-ren','bla-der-en'], correct:1, good:'Juist! bla-de-ren: drie lettergrepen.'},
      {title:'Kies de klanksoort', q:'Welke klanksoort hoor je in tuin?', focus:'tuin', a:['een lange klank','een korte klank','een tweetekenklank'], correct:2, good:'Juist! ui is een tweetekenklank.'},
      {title:'Kies het leesteken', q:'Welk leesteken hoort achter deze vraag?', focus:'Wie heeft van de aardbei gegeten', punctuation:true, a:['.','?',','], correct:1, good:'Juist! Een vragende zin eindigt met een vraagteken.'},
      {title:'Werkelijkheid en fantasie', q:'Welke zin beschrijft werkelijkheid?', a:['Een slak vertelt Noor waar hij woont.','Een aardbei loopt weg voor de slak.','Een slak laat een slijmspoor achter.'], correct:2, good:'Juist! Een slijmspoor hoort bij de werkelijkheid. Pratende slakken en lopende aardbeien zijn fantasie.'}
    ],
    'e4-reus-feest':[
      {title:'Lees in groepjes', q:'Welke leesgroepjes maken de zin duidelijk?', a:['Naast het / huis zetten de dieren / de tafel neer.','Naast het huis / zetten de dieren / de tafel neer.','Naast het huis zetten / de dieren de / tafel neer.'], correct:1, good:'Juist! Zo blijven woorden die bij elkaar horen samen.'},
      {title:'Een samengesteld woord', q:'Uit welke woorden bestaat veldbloemen?', focus:'veldbloemen', a:['vel en bloemen','veld en loemen','veld en bloemen'], correct:2, good:'Juist! veld en bloemen vormen veldbloemen.'},
      {title:'Lettergrepen', q:'Hoe verdeel je trommel in lettergrepen?', focus:'trommel', a:['trom-mel','tro-mmel','tromm-el'], correct:0, good:'Juist! trom-mel: twee lettergrepen.'},
      {title:'Kies de klanksoort', q:'Welke klanksoort hoor je in fluit?', focus:'fluit', a:['een tweetekenklank','een lange klank','een korte klank'], correct:0, good:'Juist! ui is een tweetekenklank.'},
      {title:'Kies het leesteken', q:'Welk leesteken past bij deze uitroep?', focus:'Hoera, iedereen kan meedoen', punctuation:true, a:[',','?','!'], correct:2, good:'Juist! Bij deze vrolijke uitroep past een uitroepteken.'},
      {title:'Werkelijkheid en fantasie', q:'Waardoor herken je dit als een fantasieverhaal?', a:['Er staan bomen naast een huis.','De dieren praten en geven samen met een reus een feest.','Er hangen slingers aan takken.'], correct:1, good:'Juist! Pratende dieren die met een reus feesten, horen bij fantasie.'}
    ]
  };

  // E4 · De paginanummers in het verhaal beginnen bij 1.
  const storm = 'e4-storm-klas';
  const monster = 'e4-monster-bed';
  const picture = (id, n) => `https://zisa-leesprenten-2.pages.dev/images/${id}/${String(n).padStart(2, '0')}.png`;
  const ask = (q, a, correct, hint, number) =>
    choice(q, a, correct, hint, number === undefined ? undefined : number - 1);
  function story(id, title, blurb, texts, tasks, endTask) {
    const pages = texts.map((text, i) => page(text, picture(id,i+1), tasks[i+1]));
    window.ZISA_BOOKS.push({id, level:'E4', title, blurb, cover:picture(id,1), pages, endTask});
  }
  story(storm, 'Storm in de klas', 'Hoe laat je het stormen op een zonnige dag? Tess en Finn proberen het met een doos vol erwten.', [
    'Elke vrijdag klinkt de schoolradio door de gangen.\nVandaag zijn Tess en Finn aan de beurt.\nTess toont haar tekening aan Finn.\n‘Ons verhaal gaat over een boot in een storm.’',
    'Finn tuurt door het raam van de klas.\nBuiten beweegt geen enkel blaadje.\n‘Hoe nemen we nu een storm op?’\nTess pakt de microfoon.\n‘Laat dat maar aan mij over.’',
    '‘Het regent heel hard!’ roept ze.\n‘En nu komt er een enorme klap!’\nFinn houdt zijn handen tegen zijn oren.\n‘Ik hoor alleen een meisje dat heel hard roept.’',
    'Finn stoot met zijn arm tegen een doosje.\nEr rollen droge erwten over de bodem.\nTess buigt zich over de tafel.\n‘Wacht eens even.\nDoe dat nog eens, maar dan zachtjes.’',
    'Tess houdt het doosje een beetje schuin.\nFinn doet zijn ogen dicht.\n‘Het tikt op het dak van de boot!’\nTess schudt wat harder.\n‘En nu giet het!’ roept Finn.',
    '‘We missen nog de wind,’ zegt Tess.\nFinn pakt een lege fles uit de kast.\nHij blaast langs de rand van de fles.\nEen lage toon vult de klas.\n‘Daar gaat mijn pet!’ roept Tess.',
    'Tess vindt een groot vel van dun metaal.\nZe pakt het met beide handen vast.\nAls ze het heen en weer beweegt, rommelt het.\n‘De donder!’ roept Finn.\n‘Nu hebben we alles.’',
    'Ze oefenen de storm nog één keer.\nFinn schudt de doos zo hard als hij kan.\nPlots schiet het deksel los.\nDe erwten stuiteren alle kanten op.\nHet regent erwten in de klas!',
    'Onder de kast liggen wel twintig erwten.\nTess veegt ze op met een kleine borstel.\n‘Weet je wat gek is?’ vraagt Finn.\n‘Dit klinkt net als golven op het strand.’',
    'Finn plakt het deksel vast met rood plakband.\nTess legt de borstel bij de fles.\nZe zet haar tekening achter de microfoon.\nNog tien tellen en dan begint de schoolradio.',
    '‘De boot danst op de golven,’ begint Tess.\nFinn veegt met de borstel over de tafel.\nDan rollen de erwten en loeit de wind.\nTess laat het donderen.\nNa een luide klap gaat de deur open.',
    'Daar staat Lotte uit de klas ernaast.\nZe houdt een grote paraplu boven haar hoofd.\n‘Mag ik hier even schuilen?’ vraagt ze.\n‘Bij ons in de klas stormt het zo!’'
  ], {
    2:ask('Waarom kunnen ze buiten geen storm opnemen?', ['Er is geen wind.','Het is al donker.','De deur zit op slot.'], 0, 'Wat doen de blaadjes?', 2),
    4:ask('Welk geluid brengt Tess op een idee?', ['de stem van Finn','de erwten die rollen','de bel van de school'], 1, 'Wat hoort ze als Finn tegen de doos stoot?', 4),
    6:ask('Hoe maakt Finn het geluid van de wind?', ['Hij schuift met een stoel.','Hij schudt de doos.','Hij blaast langs een fles.'], 2, 'Wat pakt Finn uit de kast?', 6),
    8:ask('Waardoor vallen de erwten op de grond?', ['De doos breekt.','Het deksel schiet los.','Tess laat de doos vallen.'], 1, 'Lees wat er na het schudden gebeurt.', 8),
    11:ask('Waarmee maakt Finn de golven?', ['met de borstel','met de fles','met de erwten'], 0, 'Wat doet hij op de tafel?', 11)
  }, ask('Wat bedoelt Lotte met haar grapje?', ['Haar raam staat open.','Het dak is stuk.','De storm klinkt heel echt.'], 2, 'Denk aan de schoolradio en de paraplu.', 12));

  story(monster, 'Het monster onder mijn bed', 'Er klinkt geritsel onder mijn bed. Dan vraagt een piepstem of ik even wil helpen.', [
    'Ik lig nog maar net in bed.\nOnder mijn matras ritselt iets.\nIk houd mijn adem in.\nHet is weer stil.\nDan hoor ik een beleefd stemmetje.\n‘Mag ik erbij?’',
    'Ik pak mijn zaklamp en kijk onder het bed.\nAchter mijn rode pantoffel glimmen twee ogen.\n‘Wie ben jij?’ vraag ik.\n‘Het monster onder je bed natuurlijk.\nWie anders?’',
    'Er komt een paars bolletje tevoorschijn.\nHet heeft twee horens en een paar kleine poten.\n‘Hoor jij het ook?’ vraagt het monster.\nIk moet goed luisteren om het te verstaan.',
    'Uit de kast klinkt een vreemd geluid.\nKrak, piep, krak, piep.\n‘Daar zit een monster,’ fluistert het bolletje.\n‘Maar jij bent toch een monster?’\n‘Ja, maar ik ben een kleintje.’',
    'Samen sluipen we naar de kast.\nTussen de deuren steekt iets groens uit.\nHet heeft strepen en het is heel lang.\n‘Een slang,’ zegt het monster.\n‘Ik wist het wel.’',
    'Ik trek de deur een stukje verder open.\nHet groene ding glijdt langs mijn been.\nHet monster deinst van schrik achteruit.\nIk pak de slang bij haar kop.',
    '‘Deze slang heeft oma voor mij gebreid.’\nIk sla de sjaal om mijn nek.\nHet monster voelt aan de zachte wol.\n‘Gelukkig,’ zucht het.\n‘Ik ben nogal bang voor slangen.’',
    'Dan kraakt en piept het weer.\nDe deur van de kast schuift een stukje dicht.\nVlak bij mijn laars zie ik twee oogjes.\n‘Nu ben ik ook een beetje bang,’ zeg ik.',
    '‘Wat zou een monster in een kast eten?’\nHet paarse bolletje denkt even na.\n‘Zelf lust ik graag kaas.’\nIk haal een stukje uit de keuken.\nWe wachten samen op het kleed.',
    'Een bruin kopje komt uit mijn laars.\nEen muisje sleept een houten wiel mee.\n‘Dat is van mijn wagen!’ roep ik.\nHet muisje laat het wiel los en snuffelt.',
    'Ik haal mijn wagen uit de kast.\nIk duw het wiel weer op zijn plek.\nDe muis klimt met de kaas in de wagen.\nHet monster trekt aan het touwtje.\nKrak, piep, krak, piep.\nWe kijken elkaar aan.',
    'De muis slaapt nu in de wagen.\nHet monster ligt in mijn pantoffel.\nNet als ik mijn ogen sluit, hoor ik iets.\n‘Mag ik er toch bij?\nJe pantoffel ruikt naar voeten.’'
  ], {
    2:ask('Waar ziet het kind twee ogen?', ['in de kast','achter een pantoffel','op het kussen'], 1, 'Waar schijnt de zaklamp?', 2),
    4:ask('Waarom wil het monster bij het kind in bed?', ['Het denkt dat er iets engs in de kast zit.','Het wil spelen.','Het heeft honger.'], 0, 'Wat fluistert het bolletje?', 4),
    7:ask('Wat hield het monster voor een slang?', ['een touw','een groene sok','een sjaal'], 2, 'Wat heeft oma gebreid?', 7),
    9:ask('Hoe komt het kind op het idee om kaas te halen?', ['Het ziet een muis eten.','Het monster vertelt wat het lust.','Oma geeft een tip.'], 1, 'Wie denkt er na over eten?', 9),
    11:ask('Welk geluid horen ze als de wagen rijdt?', ['een luide knal','een zacht gesnurk','hetzelfde gekraak en gepiep'], 2, 'Lees ook nog eens wat ze bij de kast hoorden.', 11)
  }, ask('Waarom vraagt het monster op het einde weer om een plekje?', ['Het vindt de pantoffel stinken.','Het ziet weer een slang.','De muis neemt de pantoffel in.'], 0, 'Lees de laatste zin.', 12));

  const quiz = (title, ...args) => ({...ask(...args), title, icon:'📖'});
  const sequence = items => ({
    type:'sequence', icon:'⏳', title:'Eerst en dan', q:'Zet de zinnen in de goede volgorde.',
    items, hint:'Bedenk hoe het probleem ontstaat en hoe het wordt opgelost.'
  });
  const sentence = (id, n, who, verb, what, where) => ({
    type:'sentence', icon:'🧩', title:'Bouw de zin', q:'Zet de delen in de goede volgorde.',
    image:picture(id,n), imageAlt:[who,verb,what,where].join(' '),
    parts:[{text:who, role:'wie'}, {text:verb, role:'doet'}, {text:what, role:'wat'}, {text:where, role:'waar'}]
  });
  window.ZISA_LEVEL_GAMES[storm] = [
    quiz('Het probleem', 'Waarom lukt het eerst niet om een storm te maken?', ['De microfoon is stuk.','Tess vertelt alleen wat er gebeurt.','Ze zijn te laat.'], 1, 'Wat hoort Finn als Tess roept?', 3),
    sequence(['Finn stoot tegen de doos.','Tess maakt regen.','De erwten vallen op de grond.','Lotte komt binnen.']),
    sentence(storm, 9, 'Tess', 'zoekt', 'de erwten', 'onder de kast'),
    {...quiz('Woordenschat', 'Wat betekent het giet?', ['Het regent hard.','De zon schijnt.','De wind gaat liggen.'], 0, 'Tess schudt harder dan eerst.', 5), context:'En nu giet het!'},
    {...quiz('Woordsoorten', 'Welk woord zegt hoe de erwten zijn?', ['doos','liggen','droge'], 2, 'Zoek het bijvoeglijk naamwoord.'), context:'In de doos liggen droge erwten.'},
    {...quiz('Woordsoorten', 'Wat is het voorzetsel?', ['kast','onder','liggen'], 1, 'Welk woord vertelt waar de erwten liggen?'), context:'Onder de kast liggen erwten.'},
    sound('In welk woord hoor je een korte klank?', 'Finn pakt een doos uit de kast.', ['doos','uit','kast'], 2, 'korte klank a'),
    sound('In welk woord hoor je een lange klank?', 'De wind loeit langs het raam.', ['raam','wind','langs'], 0, 'lange klank aa'),
    sound('In welk woord zie je een tweetekenklank?', 'De boot ligt bij de sluis.', ['boot','sluis','ligt'], 1, 'tweetekenklank ui'),
    quiz('Oorzaak en gevolg', 'Wat levert het ongeluk met de doos op?', ['Lotte vindt de doos.','De storm is voorbij.','Ze ontdekken het geluid van golven.'], 2, 'Wat hoort Finn bij het opruimen?', 9)
  ];
  window.ZISA_LEVEL_GAMES[monster] = [
    quiz('Wie vertelt?', 'Wie is de ik in dit verhaal?', ['het kind in bed','de muis','het paarse monster'], 0, 'Wie pakt de zaklamp?', 2),
    sequence(['Een stem vraagt om een plekje.','Er valt een sjaal uit de kast.','Het kind haalt kaas.','De muis maakt een ritje.']),
    sentence(monster, 11, 'Het monster', 'trekt', 'de wagen', 'over het kleed'),
    {...quiz('Woordenschat', 'Wat doen ze als ze sluipen?', ['Ze lopen met veel lawaai.','Ze lopen heel stil.','Ze blijven zitten.'], 1, 'Ze willen het dier in de kast niet laten schrikken.', 5), context:'Samen sluipen we naar de kast.'},
    {...quiz('Woordsoorten', 'Welk woord is een bijvoeglijk naamwoord?', ['wiel','muisje','houten'], 2, 'Welk woord vertelt iets meer over het wiel?'), context:'Het muisje heeft een houten wiel.'},
    {...quiz('Woordsoorten', 'Wat is het voorzetsel?', ['achter','ogen','glimmen'], 0, 'Welk woord vertelt waar de ogen zijn?'), context:'Achter de pantoffel glimmen twee ogen.'},
    sound('In welk woord hoor je een korte klank?', 'De muis pakt een stuk kaas.', ['muis','stuk','kaas'], 1, 'korte klank u'),
    sound('In welk woord hoor je een lange klank?', 'De sjaal ligt in de kast.', ['kast','ligt','sjaal'], 2, 'lange klank aa'),
    sound('In welk woord zie je een tweetekenklank?', 'Het wiel rolt door de kast.', ['wiel','rolt','kast'], 0, 'tweetekenklank ie'),
    quiz('Lees tussen de regels', 'Wat maakte waarschijnlijk het geluid in de kast?', ['de sjaal','de wagen met het losse wiel','de zaklamp'], 1, 'Wat horen ze als de wagen rijdt?', 11)
  ];
  window.ZISA_SPEED_GAMES[storm] = {words:'vrijdag gangen tekening storm blaadje opnemen microfoon handen erwten bodem schuin regent harder blaast fles metaal donder deksel stuiteren borstel golven plakband paraplu schuilen'.split(' ')};
  window.ZISA_SPEED_GAMES[monster] = {words:'matras ritselt beleefd zaklamp pantoffel glimmen monster horens oren vreemd fluistert sluipen strepen slang gebreid sjaal gelukkig laars keuken houten snuffelt wagen touwtje voeten'.split(' ')};
  const practice = (title,q,focus,a,correct,good) => ({title,q,focus,a,correct,good});
  const question = focus => ({
    ...practice('Kies het leesteken','Welk teken hoort achter de vraag?',focus,['.','?','!'],1,'Juist! Een vraag eindigt met een vraagteken.'),
    punctuation:true
  });
  window.ZISA_FLUENCY_BOOKS[storm] = [
    practice('Lees in groepjes','Welke groepjes lezen vlot?', 'Finn blaast langs de rand van de fles.', ['Finn blaast / langs de rand / van de fles.','Finn blaast langs de / rand van de / fles.','Finn blaast langs / de rand van / de fles.'],0,'Goed! Langs de rand hoort bij elkaar.'),
    practice('Zoek de delen','Welke woorden vormen samen schoolradio?', 'schoolradio', ['schoon en radio','school en radio','school en draad'],1,'Juist! School en radio.'),
    practice('Lees de delen','Hoe splits je dit woord?', 'handen', ['ha-nden','hand-en','han-den'],2,'Juist! han-den.'),
    practice('Kies de klanksoort','Wat hoor je in doos?', 'doos', ['een lange klank','een korte klank','een tweetekenklank'],0,'Goed! De oo is een lange klank.'),
    question('Mag ik hier even schuilen'),
    practice('Lees met gevoel','Hoe lees je de zin van Lotte?', 'Bij ons in de klas stormt het zo!', ['heel boos','alsof je in slaap valt','met een lach in je stem'],2,'Ja! Lotte speelt het spel mee.')
  ];
  window.ZISA_FLUENCY_BOOKS[monster] = [
    practice('Lees in groepjes','Welke groepjes lezen vlot?', 'Onder mijn bed ritselt iets.', ['Onder mijn / bed ritselt iets.','Onder mijn bed / ritselt iets.','Onder / mijn bed ritselt / iets.'],1,'Goed! Onder mijn bed hoort bij elkaar.'),
    practice('Zoek de delen','Welke woorden vormen samen zaklamp?', 'zaklamp', ['zak en lamp','zak en land','zal en kamp'],0,'Juist! Zak en lamp.'),
    practice('Lees de delen','Hoe splits je dit woord?', 'kleintje', ['kle-intje','klei-ntje','klein-tje'],2,'Juist! klein-tje.'),
    practice('Kies de klanksoort','Wat hoor je in muis?', 'muis', ['een korte klank','een tweetekenklank','een lange klank'],1,'Juist! De ui is een tweetekenklank.'),
    question('Mag ik erbij'),
    practice('Echt of bedacht?','Wat maakt dit een fantasieverhaal?', 'Een stem onder het bed', ['Een monster vraagt om een slaapplek.','Een muis eet kaas.','Een deur kraakt.'],0,'Juist! Het monster kan zelfs praten.')
  ];
})();
