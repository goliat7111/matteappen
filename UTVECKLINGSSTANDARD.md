MATTEAPPEN – UTVECKLINGSSTANDARD
Version: 1.2
Datum: 2026-12-28
Status: Fastställd

SYFTE
Denna standard ska säkerställa att Matteappen utvecklas med:

Matematisk korrekthet
Pedagogisk tydlighet
Konsekvent struktur
Återanvändbar kod
Säker versionshantering
Hög kvalitet på interaktiva övningar
Hög kvalitet på utskrivbart material
Standarden ska även kunna användas som grund för framtida pedagogiska appprojekt.

DEL 1 – NAMNREGLER
N-01: Unika aktivitets-ID
Varje aktivitet ska ha ett permanent unikt ID.

Format: OMRÅDE-NUMMER

Prefix
Prefix	Ämnesområde
TAL	Tal och räkning
BRAK	Bråk, decimaler och procent
ALG	Algebra och samband
GEO	Geometri och koordinater
SANN	Sannolikhet och statistik
LOG	Logik
SPR	Språk och andra ämnen
MOD	Matematiska modeller
Exempel: SANN-001 – Flaskexperiment

Regler
ID får aldrig återanvändas.
ID ändras inte vid namnbyte.
Numrering sker inom respektive område.
ID registreras i innehållskatalogen.
Nya ID ska kontrolleras mot befintliga ID.
N-02: Svenska visningsnamn
Alla namn som elever och lärare ser ska vara begripliga svenska namn.

Regler
Samma aktivitet ska ha samma namn överallt.
Namn ska beskriva aktiviteten.
Onödiga förkortningar ska undvikas.
Etablerade namn ska bevaras.
Exempel
Flaskexperiment
Funktionsmaskinen
Först till 21
Produktjakten
N-03: Namngivning i koden
Typ	Namnstandard	Exempel
React-komponent	PascalCase	ProbabilityBottle.tsx
Route	kebab-case	forst-till-21.tsx
Funktioner	camelCase	calculateProbability()
Variabler	camelCase	numberOfBalls
Konstanter	UPPER_SNAKE_CASE	MAX_BALLS
Befintliga fungerande filer ska inte döpas om enbart av kosmetiska skäl.

N-04: Tydlig hemvist
Varje aktivitet ska ha:

Ett ämnesområde.
En aktivitetstyp.
Ett visningsnamn.
Ett unikt ID.
En huvudplacering.
Aktivitetstyper
Spel
Interaktiv övning
Experiment
Laboration
Räkneblad
Utskrivbar mall
Protokoll
Matematisk modell
En aktivitet får nås från flera platser men ska bara ha en huvudregistrering.

N-05: Koppling till material
Tillhörande material ska kopplas till huvudaktivitetens ID.

Exempel
ID	Resurs
SANN-001	Flaskexperiment
SANN-001-P01	Flaskprotokoll
SANN-001-L01	Lärarhandledning
SANN-001-E01	Elevinstruktion
Resurs-ID ska vara unika.

Samma material ska inte dupliceras i onödan.

Lärarhandledning och elevinstruktion är exempel på möjliga framtida resurser.

DEL 2 – STRUKTURREGLER
ST-01: Gemensamt huvudområde
Mattespel, interaktiva övningar, experiment och laborationer samlas under huvudområdet:

Mattespel och interaktiva övningar

ST-02: En aktivitet, en identitet
Varje aktivitet ska ha en unik identitet oberoende av var den visas i appen.

ST-03: Flera ingångar
En aktivitet får vara tillgänglig från flera platser i navigationen.

Detta ska ske genom gemensamma komponenter och länkar, inte duplicerad kod.

ST-04: Bestämd placering
Innan utvecklingen börjar ska följande bestämmas:

Ämnesområde
Aktivitetstyp
Huvudplacering
Aktivitets-ID
Kopplingar till andra aktiviteter
ST-05: Återanvändbar kodstruktur
Projektets grundstruktur ska bevaras.

Mapp	Ansvar
src/routes	Sidor och navigation
src/components	React-komponenter
src/components/ui	Gemensamma gränssnittskomponenter
src/lib	Matematiklogik och hjälpfunktioner
src/hooks	Återanvändbar React-logik
Regler
Matematiklogik ska så långt möjligt hållas åtskild från presentationen.
Befintliga gemensamma komponenter ska återanvändas när det är lämpligt.
Nya undermappar skapas vid verkligt behov.
Befintliga fungerande filer ska inte döpas om utan anledning.
ST-06: Sammanhängande aktiviteter och material
Spel, experiment och utskrifter ska kopplas samman genom aktivitets-ID.

Exempel: Flaskexperiment och Flaskprotokoll.

Regler
Tillhörande material ska ha en tydlig koppling till huvudaktiviteten.
Ändringar i huvudaktiviteten ska kontrolleras mot tillhörande material.
Gemensamma PDF-funktioner ska återanvändas när det är lämpligt.
Samma material ska kunna nås från flera platser utan att dupliceras.
ST-07: Uppdaterad innehållskatalog
Varje aktivitet ska registreras med:

ID
Namn
Ämnesområde
Aktivitetstyp
Huvudplacering
Route när den finns
Komponenter när de finns
Tillhörande material
Status
Statusvärden
Planerad
Under utveckling
Under test
Färdig
Publicerad
Arkiverad
En aktivitet får inte markeras som färdig förrän dokumentationen är uppdaterad.

ST-08: Skydda befintliga funktioner
Nya funktioner får inte försämra befintlig funktionalitet.

Kontrollera
Matematiska resultat
Funktionalitet
Navigation
Utskrifter
Användbarhet
Större ändringar ska normalt utvecklas på separat Git-branch.

Berörda funktioner ska testas innan ändringen förs till main.

DEL 3 – KVALITETSREGLER
K-01: Matematisk korrekthet
Matematisk och vetenskaplig korrekthet har högsta prioritet.

Krav
Resultat ska beräknas korrekt.
Figurer ska konstrueras matematiskt.
Angivna värden ska stämma med modellen.
Slumpförsök ska följa avsedd modell.
Facit ska kontrolleras.
Matematiska samband ska testas.
QC-00: Matematisk konstruktion
Geometriska objekt ska genereras genom matematiska beräkningar, inte genom visuell uppskattning.

Vinkelbågar, likhetsmarkeringar och andra geometriska beteckningar ska överensstämma med den matematiska modellen.

K-01 är obligatorisk.

K-02: Pedagogisk tydlighet
Aktiviteter ska vara begripliga för den avsedda målgruppen.

Krav
Tydliga instruktioner.
Konsekventa matematiska begrepp.
Tydligt pedagogiskt syfte.
Lämplig svårighetsgrad.
Begriplig återkoppling.
Matteappen utgår främst från årskurs 4–6, men varje aktivitet anger sin målgrupp.

K-03: Visuell konsekvens
Appens olika delar ska ha ett sammanhängande visuellt uttryck.

Krav
Konsekventa knappar och reglage.
En enskild knapp som växlar mellan två lägen ska visa det alternativa läget
som går att välja, inte det aktiva läget. Knappens text ska beskriva samma
val som dess tillgängliga namn. Använd inte `aria-pressed` för en sådan
åtgärdsknapp; visa det aktuella läget separat om det behöver framgå. Regeln
gäller hela programmet. Grupper med en knapp per fast alternativ behåller
alternativens namn och markerar det valda alternativet. Växlingsknappar ska
ha bakgrundsfärgen `#26b63e` i båda lägena. Knappar som startar
slumpgenerering eller omslumpning ska ha bakgrundsfärgen `#00cc99`.
När en slumpknapp ligger på samma rad som andra knappar ska den högerställas.
Genomtänkt färganvändning.
Läsbara matematiska figurer.
Inga överlappande objekt.
Tydlig visuell hierarki.
Särskilda geometriregler
Matematiskt innehåll i svart.
Mörkgrå ram, normalt #4A4A4A.
Figurlinjer tydligare än hjälplinjer.
Matematiskt korrekta vinkelbågar.
Centrerade likhetsmarkeringar.
K-04: Skärmanpassning och smartboard
Aktiviteter ska fungera på avsedda enheter.

Referensstorlekar
Enhet	Storlek
Mobil	375 px bred
Surfplatta	768 px bred
Dator	1366 px bred
Smartboard	1920 × 1080 px
Krav
Responsiv layout.
Tillräckligt stora knappar.
Läsbar text.
Pekskärmsanpassning.
Helskärmsläge när det behövs.
Tangentbordsanvändning där relevant.
Endast avsedda skärmtyper behöver stödjas, men begränsningar ska dokumenteras.

K-05: Utskriftskvalitet
Utskrifter ska vara läsbara och korrekta.

Krav
Definierat pappersformat.
Korrekta marginaler.
Inget kapat innehåll.
Korrekta figurproportioner.
Läsbar text.
Korrekt facit.
Kontrollerad PDF-export.
Förhandsvisning och exporterad PDF ska motsvara varandra.

Vanliga format
A4 stående
A4 liggande
A6
K-06: Tester och kvalitetssäkring
Nya aktiviteter ska testas systematiskt.

Kontrollera
Normala användarfall.
Gränsvärden.
Felaktiga inmatningar.
Matematiska resultat.
Befintliga funktioner.
Automatiska tester ska användas när det är praktiskt möjligt.

Slumpfunktioner ska testas utifrån tillåtna utfall och matematiska egenskaper.

Kända kritiska fel får inte finnas kvar när aktiviteten godkänns.

K-07: Säker utveckling och Git
Krav
Kontrollera aktuell branch.
Använd utvecklingsbranch vid större ändringar.
Gör tydliga commits.
Testa innan merge till main.
Kontrollera GitHub-synkronisering.
Kontrollera Lovable.
Undvik osamordnade parallella ändringar.
Säkerställ möjlighet till återställning.
Huvudflöde vid lokal utveckling
VS Code → Test → GitHub → Lovable

Vid utveckling i Lovable ska den lokala projektversionen kontrolleras innan fortsatt arbete i VS Code.

Publicerad Git-historik får inte skrivas om på ett sätt som riskerar Lovables projekthistorik.

K-08: Dokumentation och spårbarhet
Varje aktivitet ska dokumenteras.

Obligatoriska uppgifter
ID
Namn
Pedagogiskt syfte
Ämnesområde
Aktivitetstyp
Kodfiler
Tillhörande material
Teststatus
Versionsinformation vid större ändringar
Excel-katalogen används som centralt aktivitetsregister.

Git används för kodhistorik.

Viktiga design- och arkitekturbeslut ska dokumenteras.

DEL 4 – PRIORITERINGSORDNING
Vid motstridiga krav gäller:

Matematisk korrekthet
Funktionell tillförlitlighet
Pedagogisk tydlighet
Tillgänglighet och användbarhet
Visuell utformning
Säkerhet och skydd av befintligt arbete ska alltid beaktas.

En snygg presentation får aldrig dölja matematiska eller funktionella fel.

DEL 5 – ÄNDRING AV STANDARDEN
Reglerna ska vara stabila men kunna utvecklas.

Ändringar ska
Ha en tydlig motivering.
Kontrolleras mot befintliga regler.
Dokumenteras.
Tilldelas nytt versionsnummer.
Inte försämra befintliga kvalitetskrav utan ett uttryckligt beslut.
Regelnummer ska behållas.

Nya regler får nya beteckningar.

Exempel: K-09, ST-09 eller N-06.

DEL 6 – GODKÄNNANDE
En aktivitet får markeras som färdig när:

Matematiska krav är uppfyllda.
Funktionstester är godkända.
Berörda befintliga funktioner fungerar.
Utskrifter är kontrollerade där de finns.
Dokumentationen är uppdaterad.
Inga kända kritiska fel återstår.
Publicerad är en separat status som kräver att publiceringen faktiskt har verifierats.

SLUTBESTÄMMELSE
Denna utvecklingsstandard gäller för Matteappens fortsatta utveckling.

Befintliga tekniska beslut i AGENTS.md ska bevaras.

Om en ny generell regel står i konflikt med ett befintligt tekniskt beslut ska konflikten undersökas innan kod ändras.

Standarden ska användas tillsammans med:

AGENTS.md
AKTIVITETSMALL.md
Matteappens innehållskatalog i Excel
Totalt antal fastställda regler: 21

N-01 till N-05: 5 namnregler.
ST-01 till ST-08: 8 strukturregler.
K-01 till K-08: 8 kvalitetsregler.