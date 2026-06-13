// Default policy themes + proposals — an exact transcription of the current
// standpunten page. Used to seed PolicyTheme/PolicyProposal and as the public
// fallback when the database has no themes.

export interface ProposalDefault {
  title: string;
  body: string;
  term: "SHORT" | "LONG";
}

export interface ThemeDefault {
  slug: string;
  name: string;
  summary: string;
  icon: string;
  problem: string;
  direction: string;
  notWant: string;
  proposals: ProposalDefault[];
}

export const THEME_DEFAULTS: ThemeDefault[] = [
  {
    slug: "zorg",
    name: "Zorg",
    summary:
      "Gezonde keuzes goedkoper, noodzakelijke zorg toegankelijker en zorggeld terug naar de patiënt.",
    icon: "heart-pulse",
    problem:
      "De zorg wordt steeds duurder, terwijl mensen het gevoel hebben dat ze minder zekerheid terugkrijgen. Veel problemen worden pas aangepakt als mensen al ziek zijn, terwijl preventie, gezonde voeding en beweging veel te weinig centraal staan. Gewone mensen merken dit aan hoge premies, eigen risico, wachttijden en onduidelijkheid.",
    direction:
      "TPN wil zorg weer betaalbaar, eerlijk en praktisch maken. De basis: minder winstprikkels, meer preventie en lagere drempels voor mensen die zorg nodig hebben. Gezond leven moet makkelijker en goedkoper worden; ongezond gedrag mag eerlijker worden belast.",
    notWant:
      "Een zorgstelsel waarin mensen zorg vermijden door geldstress of waarin verzekeraars belangrijker worden dan patiënten.",
    proposals: [
      {
        title: "Staatsverzekeraar zonder winstoogmerk als basis van het zorgstelsel",
        term: "LONG",
        body: "Zorggeld moet zoveel mogelijk naar zorg gaan, niet naar marketing, concurrentie of winst. Een publieke basisverzekeraar geeft meer rust, overzicht en grip op kosten.",
      },
      {
        title: "Eigen risico fors verlagen en zorgkosten voorspelbaarder maken",
        term: "SHORT",
        body: "Mensen moeten geen zorg mijden uit angst voor onverwachte kosten. TPN wil een eerlijker systeem waarin noodzakelijke zorg toegankelijk blijft.",
      },
      {
        title: "Gezonde producten goedkoper, ongezonde producten zwaarder belasten",
        term: "SHORT",
        body: "De suikertaks uitbreiden naar producten die aantoonbaar bijdragen aan ongezonde keuzes; gezonde basisproducten juist goedkoper maken, zodat gezond leven niet alleen iets is voor mensen met geld.",
      },
      {
        title: "Gratis of goedkope schoolmaaltijden en sportstimulering voor jongeren",
        term: "LONG",
        body: "Gezondheid begint vroeg. Door kinderen beter te laten eten en bewegen voorkom je later grotere problemen in de zorg.",
      },
      {
        title: "Belonen van gezond gedrag",
        term: "LONG",
        body: "Wie actief werkt aan gezondheid — via sport, stoppen met roken of preventieve controles — mag daar voordeel van merken. Niet straffen staat centraal, maar stimuleren.",
      },
    ],
  },
  {
    slug: "veiligheid",
    name: "Veiligheid",
    summary: "Vrijheid begint bij veiligheid, duidelijke grenzen en echte consequenties.",
    icon: "shield-check",
    problem:
      "Veel mensen voelen dat overlast, geweld en criminaliteit te weinig consequenties hebben. Slachtoffers en normale burgers krijgen te vaak het gevoel dat daders meer bescherming krijgen dan zijzelf. Ook digitale veiligheid en georganiseerde criminaliteit worden steeds belangrijker.",
    direction:
      "TPN kiest voor een veilig Nederland waarin grenzen duidelijk zijn en regels worden gehandhaafd. Wie zich normaal gedraagt, moet beschermd worden; wie geweld gebruikt of structureel overlast veroorzaakt, moet sneller en harder worden aangepakt. Veiligheid is geen luxe, maar de basis voor vrijheid.",
    notWant: "Een slappe overheid die pas ingrijpt als de schade al is gedaan.",
    proposals: [
      {
        title: "Zwaardere straffen voor geweld, bedreiging en herhaalde overlast",
        term: "SHORT",
        body: "Geweld tegen burgers, hulpverleners en politie moet harder worden bestraft. Herhaald crimineel gedrag moet sneller leiden tot stevige consequenties.",
      },
      {
        title: "Meer politiecapaciteit op straat en in wijken",
        term: "LONG",
        body: "Mensen moeten merken dat de overheid zichtbaar aanwezig is. Niet alleen reageren na incidenten, maar ook voorkomen dat buurten achteruitgaan.",
      },
      {
        title: "Hardere aanpak van jeugdcriminaliteit",
        term: "SHORT",
        body: "Jongeren die afglijden vroeg aanpakken met duidelijke grenzen, begeleiding en gevolgen. Voorkomen is beter dan later jarenlang schade herstellen.",
      },
      {
        title: "Sterkere aanpak van cybercrime en digitale bedreigingen",
        term: "LONG",
        body: "Criminaliteit verplaatst zich steeds meer online. TPN wil meer capaciteit voor digitale opsporing, bescherming van bedrijven en aanpak van online oplichting.",
      },
      {
        title: "Snellere procedures voor veelplegers",
        term: "SHORT",
        body: "Wie telkens opnieuw de fout ingaat, moet niet jarenlang door systemen kunnen glippen. De aanpak moet sneller, duidelijker en consequenter.",
      },
    ],
  },
  {
    slug: "migratie",
    name: "Migratie",
    summary:
      "Echt vluchtelingenbeleid is streng aan de grens, eerlijk in bescherming en duidelijk over terugkeer.",
    icon: "migration",
    problem:
      "Nederland heeft te lang meer beloofd dan het aankan. De druk op woningen, zorg, onderwijs en opvang is te groot geworden, waardoor zowel Nederlanders als echte vluchtelingen vastlopen. Mensen verliezen vertrouwen omdat grenzen, procedures en terugkeer niet goed geregeld zijn.",
    direction:
      "TPN wil grip op migratie: streng, eerlijk en uitvoerbaar. Wie echt vlucht voor oorlog of vervolging verdient bescherming, maar Nederland moet zelf bepalen hoeveel het aankan. Grenzen moeten beter worden bewaakt en misbruik van asielprocedures moet stoppen.",
    notWant:
      "Open grenzen, eindeloze procedures en voorrangssystemen die het draagvlak onder gewone Nederlanders kapotmaken.",
    proposals: [
      {
        title: "Grenzen veel strenger controleren en instroom beperken",
        term: "SHORT",
        body: "Nederland moet weer grip krijgen op wie binnenkomt. Zonder controle op instroom kun je wonen, zorg en integratie niet eerlijk organiseren.",
      },
      {
        title: "Snellere asielprocedures en snellere terugkeer bij afwijzing",
        term: "SHORT",
        body: "Wie recht heeft op bescherming moet snel duidelijkheid krijgen. Wie geen recht heeft om te blijven, moet ook daadwerkelijk vertrekken.",
      },
      {
        title: "Geen automatische voorrang voor statushouders op sociale huur",
        term: "SHORT",
        body: "De woningnood is te groot om groepen automatisch boven anderen te plaatsen. Gemeenten moeten eerlijker kunnen afwegen op basis van lokale druk en noodzaak.",
      },
      {
        title: "Opvang beter spreiden, maar alleen binnen wat gemeenten aankunnen",
        term: "SHORT",
        body: "Opvang mag niet leiden tot onhoudbare druk op dorpen, wijken en voorzieningen. Draagvlak ontstaat alleen als de overheid eerlijk is over capaciteit.",
      },
      {
        title: "Integratie verplicht en resultaatgericht",
        term: "LONG",
        body: "Wie hier blijft, moet Nederlands leren, werken waar mogelijk en de rechtsstaat accepteren. Meedoen is geen vrijblijvende keuze.",
      },
      {
        title: "Meer opvang en hulp in de regio bij grote vluchtelingenstromen",
        term: "LONG",
        body: "Hulp dichtbij conflictgebieden kan vaak meer mensen bereiken en voorkomt dat alleen mensen met geld of smokkelaars de reis kunnen maken.",
      },
    ],
  },
  {
    slug: "economie",
    name: "Economie",
    summary: "Werken moet lonen, de onderkant moet omhoog en bijdragen moet eerlijker.",
    icon: "briefcase",
    problem:
      "Werken loont voor veel mensen te weinig, terwijl vaste lasten blijven stijgen. Grote bedrijven en vermogens lijken makkelijker weg te komen dan gewone werkenden en kleine ondernemers. Tegelijk mag Nederland niet zijn eigen economie kapotbelasten, want bedrijven en banen zijn ook nodig.",
    direction:
      "TPN wil een economie waarin werken meer oplevert en de onderkant omhooggaat. Verschillen zijn niet automatisch verkeerd, zolang niemand door de bodem zakt en kansen eerlijker worden verdeeld. De economie moet sterk blijven, maar wel eerlijker voor mensen die werken, ondernemen en bijdragen.",
    notWant:
      "Een economie waarin niet werken aantrekkelijker wordt dan werken, of waarin grote spelers alles kunnen ontwijken terwijl gewone mensen betalen.",
    proposals: [
      {
        title: "Werken meer laten lonen",
        term: "SHORT",
        body: "Wie werkt moet duidelijk meer overhouden dan wie niet bijdraagt terwijl dat wel kan. Belastingen en toeslagen moeten minder krom uitpakken.",
      },
      {
        title: "Lagere lasten voor lage en middeninkomens",
        term: "SHORT",
        body: "De ondergrens moet omhoog, zodat mensen niet fulltime werken en alsnog stress hebben over basisrekeningen. Dit versterkt koopkracht en vertrouwen.",
      },
      {
        title: "Eerlijkere bijdrage van grote vermogens en grote bedrijven",
        term: "LONG",
        body: "Wie extreem veel bezit of winst maakt, mag meer bijdragen dan gewone werkenden. Wel slim vormgegeven, zodat ondernemerschap en investeringen niet onnodig worden gesloopt.",
      },
      {
        title: "MKB en familiebedrijven beschermen tegen onnodige regeldruk",
        term: "SHORT",
        body: "Kleine ondernemers moeten kunnen ondernemen in plaats van verdrinken in formulieren. Regels moeten simpeler en uitvoerbaar zijn.",
      },
      {
        title: "Investeren in Nederland op lange termijn",
        term: "LONG",
        body: "Niet alles draait om direct besparen. Investeringen in onderwijs, energie, veiligheid, infrastructuur en innovatie besparen later juist geld en problemen.",
      },
    ],
  },
  {
    slug: "onderwijs",
    name: "Onderwijs",
    summary: "Onderwijs moet jongeren sterker, zelfstandiger en toekomstklaar maken.",
    icon: "book",
    problem:
      "Het onderwijs staat onder druk door volle klassen, lerarentekorten en te veel prestatiedruk. Leerlingen krijgen niet altijd de aandacht die ze nodig hebben en praktische talenten worden te vaak onderschat. Ook digitale afleiding en social media maken leren moeilijker.",
    direction:
      "TPN wil onderwijs dat jongeren sterker maakt voor het echte leven. Minder chaos, kleinere klassen waar mogelijk, meer aandacht voor basisvaardigheden, burgerschap, geld, gezondheid en praktijk. School moet niet alleen toetsen opleveren, maar mensen voorbereiden op werk, vervolgstudie en samenleving.",
    notWant:
      "Een schoolsysteem dat alleen draait om toetsen, prestatiedruk en theoretische routes.",
    proposals: [
      {
        title: "Kleinere klassen waar de druk het hoogst is",
        term: "LONG",
        body: "Leraren moeten leerlingen echt kunnen zien en helpen. Vooral op scholen met veel achterstanden is extra aandacht noodzakelijk.",
      },
      {
        title: "Meer focus op basisvaardigheden",
        term: "SHORT",
        body: "Taal, rekenen, digitale vaardigheden en kritisch denken krijgen prioriteit. Zonder basisvaardigheden vallen jongeren later sneller uit.",
      },
      {
        title: "Meer praktijkgericht onderwijs en waardering voor mbo",
        term: "LONG",
        body: "Nederland heeft vakmensen nodig. Mbo en praktijkroutes zijn geen tweede keuze, maar een volwaardige toekomst.",
      },
      {
        title: "Les over geld, gezondheid, recht en samenleving",
        term: "SHORT",
        body: "Jongeren moeten beter begrijpen hoe belasting, schulden, contracten, zorg, politiek en werk werken. Dat voorkomt fouten waar mensen later jaren last van houden.",
      },
      {
        title: "Minder telefoongebruik en digitale afleiding op school",
        term: "SHORT",
        body: "Leerlingen moeten weer kunnen focussen. Technologie kan helpen, maar mag het leren niet overnemen.",
      },
    ],
  },
  {
    slug: "energie",
    name: "Energie",
    summary: "Schone energie moet betrouwbaar, betaalbaar en strategisch slim zijn.",
    icon: "bolt",
    problem:
      "Nederland moet verduurzamen, maar energiebeleid voelt voor veel mensen duur, onduidelijk en oneerlijk. Burgers krijgen hoge rekeningen en verplichtingen, terwijl de overheid geen stabiele langetermijnkoers biedt. Ook is Nederland te afhankelijk van energie uit instabiele of onvrije landen.",
    direction:
      "TPN wil schone, betaalbare en betrouwbare energie. Geen wensdenken, maar een realistische mix die werkt: kernenergie, wind op zee, zon waar logisch, en betere opslag en netcapaciteit. Energiezekerheid is ook nationale veiligheid.",
    notWant:
      "Klimaatbeleid dat gewone mensen opzadelt met kosten zonder dat het systeem echt werkt.",
    proposals: [
      {
        title: "Kernenergie als vaste basis in de energiemix",
        term: "LONG",
        body: "Kernenergie levert stabiele stroom zonder afhankelijk te zijn van het weer. Het helpt klimaatdoelen te halen zonder energiezekerheid op te geven.",
      },
      {
        title: "Wind op zee verder uitbreiden waar dat logisch kan",
        term: "LONG",
        body: "Wind op zee geeft minder directe overlast dan wind op land en kan veel bijdragen aan schone stroom. De opbrengst moet wel goed worden aangesloten op het stroomnet.",
      },
      {
        title: "Investeren in stroomnet, opslag en innovatie",
        term: "LONG",
        body: "Zonder sterker netwerk lopen woningen, bedrijven en verduurzaming vast. De basisinfrastructuur moet eerst op orde zijn.",
      },
      {
        title: "Verduurzaming betaalbaar maken voor gewone huishoudens",
        term: "SHORT",
        body: "Mensen mogen niet gedwongen worden tot dure maatregelen die ze niet kunnen betalen. Subsidies en hulp moeten vooral terechtkomen bij wie anders niet mee kan.",
      },
      {
        title: "Minder afhankelijkheid van buitenlandse energie",
        term: "LONG",
        body: "Energie uit onbetrouwbare landen maakt Nederland kwetsbaar. Eigen productie en Europese samenwerking versterken onze positie.",
      },
    ],
  },
  {
    slug: "jongeren",
    name: "Jongeren",
    summary: "Jongeren verdienen bescherming, kansen en een toekomst die weer haalbaar voelt.",
    icon: "phone",
    problem:
      "Jongeren groeien op met woningnood, prestatiedruk, social media, schuldenrisico en onzekerheid over werk. Veel beleid gaat over jongeren, maar luistert te weinig naar wat zij dagelijks merken. De toekomst voelt voor veel jongeren minder bereikbaar dan voor vorige generaties.",
    direction:
      "TPN wil jongeren weer perspectief geven: een woning kunnen vinden, mentaal gezonder opgroeien, beter leren omgaan met geld en meer kansen op werk en studie. Bescherming en verantwoordelijkheid gaan samen. Jongeren worden serieus genomen, maar krijgen ook duidelijke grenzen.",
    notWant:
      "Jongeren volgooien met schulden, schermen en onzekerheid en daarna doen alsof motivatie het probleem is.",
    proposals: [
      {
        title: "Huizencrisis aanpakken met meer betaalbare woningen voor starters",
        term: "LONG",
        body: "Jongeren en starters moeten weer een realistische kans krijgen op een woning. Meer bouwen, sneller vergunnen en minder blokkades zijn noodzakelijk.",
      },
      {
        title: "Strengere regels voor social media onder jongeren",
        term: "SHORT",
        body: "Social media heeft grote invloed op concentratie, zelfbeeld en mentale gezondheid. TPN wil kinderen beter beschermen tegen verslavende platforms en schadelijke algoritmes.",
      },
      {
        title: "Meer financiële educatie op school",
        term: "SHORT",
        body: "Jongeren moeten leren omgaan met belasting, sparen, lenen, contracten, verzekeringen en schulden. Dat is minstens zo belangrijk als veel theoretische vakken.",
      },
      {
        title: "Meer starterskansen op de arbeidsmarkt",
        term: "LONG",
        body: "Jongeren moeten makkelijker werkervaring kunnen opdoen zonder vast te lopen in onbetaalde stages of onrealistische eisen. Werk moet perspectief geven.",
      },
      {
        title: "Sport, gezonde voeding en mentale weerbaarheid stimuleren",
        term: "LONG",
        body: "Gezonde routines helpen jongeren beter presteren en minder snel vastlopen. Preventie begint niet pas bij volwassenen.",
      },
      {
        title: "Aanpak van studieschuld- en woonstress",
        term: "LONG",
        body: "Jongeren moeten hun volwassen leven niet beginnen met maximale druk. TPN wil beleid dat studie, werk en wonen beter op elkaar laat aansluiten.",
      },
    ],
  },
  {
    slug: "europa-defensie",
    name: "Europa & defensie",
    summary: "Samenwerken waar het ons sterker maakt, zelf beslissen waar het moet.",
    icon: "globe",
    problem:
      "Europa is belangrijk, maar veel mensen voelen dat Nederland te weinig grip heeft op eigen keuzes. Tegelijk is de wereld onveiliger geworden en kan Nederland veiligheid niet alleen regelen. Defensie, grenzen, cyberveiligheid en energiezekerheid zijn opnieuw hoofdthema's geworden.",
    direction:
      "TPN wil samenwerking waar die Nederland sterker maakt, maar geen blind vertrouwen in meer macht naar Brussel. Nederland moet in de EU kritisch, zakelijk en zelfbewust zijn. Voor defensie geldt: NAVO sterk houden, de krijgsmacht serieus nemen en voorbereid zijn op moderne dreigingen.",
    notWant:
      "Uit de EU stappen zonder plan, maar ook niet steeds meer macht overdragen zonder duidelijke Nederlandse winst.",
    proposals: [
      {
        title: "In de EU blijven, maar kritischer en zakelijker onderhandelen",
        term: "SHORT",
        body: "Europese samenwerking is nuttig voor handel, veiligheid en geopolitieke kracht, maar Nederland moet niet automatisch instemmen met beleid dat onze controle verzwakt.",
      },
      {
        title: "NAVO behouden en defensie structureel versterken",
        term: "LONG",
        body: "Nederland moet bondgenoten kunnen vertrouwen, maar zelf ook betrouwbaar zijn. Een sterke defensie is noodzakelijk in een onveiligere wereld.",
      },
      {
        title: "Meer investeren in cyberdefensie",
        term: "LONG",
        body: "Aanvallen komen niet alleen via tanks of raketten, maar ook via hacks, sabotage en desinformatie. Nederland moet digitaal weerbaarder worden.",
      },
      {
        title: "Europese samenwerking op buitengrenzen versterken",
        term: "SHORT",
        body: "Migratiecontrole werkt beter als Europese buitengrenzen serieus worden bewaakt. Zonder buitengrenscontrole blijven nationale systemen onder druk staan.",
      },
      {
        title: "Minder afhankelijk worden van vijandige of instabiele landen",
        term: "LONG",
        body: "Voor energie, technologie, medicijnen en defensie moet Europa minder kwetsbaar worden. Strategische autonomie is geen luxe maar veiligheid.",
      },
      {
        title: "Geen Europese superstaat",
        term: "LONG",
        body: "Samenwerken waar nodig, maar democratische controle moet dicht bij burgers blijven. Nederland houdt zeggenschap over kernzaken zoals migratie, belasting en veiligheid.",
      },
    ],
  },
];

// Fixed compass-point positions (left/top %) applied to themes by order, so the
// standpunten compass visual matches the original layout for the default themes.
export const COMPASS_POSITIONS = [
  { left: "50%", top: "2%" },
  { left: "82%", top: "16%" },
  { left: "96%", top: "50%" },
  { left: "82%", top: "84%" },
  { left: "50%", top: "98%" },
  { left: "18%", top: "84%" },
  { left: "4%", top: "50%" },
  { left: "18%", top: "16%" },
];
