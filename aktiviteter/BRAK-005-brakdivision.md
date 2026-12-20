# BRAK-005 – Nivåbaserad bråkdivision

## Aktivitetskort

- **Version:** 1.0, 2026-12-20
- **Status:** Under test
- **Ämnesområde:** Bråk, decimaler och procent
- **Aktivitetstyp:** Räkneblad
- **Huvudplacering:** Bråk → Övningar (`/brakdivision-nivaer`)
- **Årskurs:** 1–9 beroende på moment
- **Syfte:** Utveckla division av bråk från delning av helheter och stambråk till inverser, blandad form, negativa tal och sammansatta uttryck.
- **Förkunskaper:** Helheter och delar; senare moment kräver kunskap om likvärdiga bråk, multiplikation, blandad form och negativa tal.
- **Material:** BRAK-005-E01 elevblad och BRAK-005-F01 facit, A4 stående.

## Funktion och matematisk modell

Läraren väljer föreslagna grupper om tre eller fyra moment eller egna moment bland D01–D60 samt 1–120 uppgifter. Valda moment fördelas så jämnt som möjligt. För D01–D10 ryms högst tolv uppgifter per sida; när mer omfattande moment ingår används högst sex. Ändringar i valen börjar gälla när nya blad skapas.

Uppgifter skapas med fröbaserad slump. Elevblad, facit, direktutskrift och PDF använder samma uppgifter. Kvoter beräknas som exakta bråk genom multiplikation med divisorns invers, från vänster till höger när flera divisioner förekommer. Facit visar inverser, oförkortad och förkortad kvot samt blandad form där det behövs. Negativa tecken bevaras.

Bildstödet i D11 visar ett markerat stambråk och dess halva med beräknade proportioner. D58–D60 visar sammansatta bråk; i D59 beräknas täljare och nämnare från sina respektive deluttryck. D60 är en resonemangsuppgift där nämnaren blir noll. Facit anger uttryckligen att divisionen inte är definierad, utan att försöka invertera noll.

## Teknik

- Route: `src/routes/brakdivision-nivaer.tsx`; ingång i `src/routes/brak.tsx`.
- Matematik och moment: `src/lib/fraction-division-progress.ts`.
- Gemensamma inställningar: `src/components/FractionProgressPage.tsx`.
- Elevblad och facit: `src/components/SheetFractionAdditionProgress.tsx`, med layout i `src/styles.css`; delas med övriga nivåbaserade bråkräknesätt.
- Gemensamma delar: `SheetHeader`, `PrintContentChoice`, `ZoomControls`, `PdfPagesPreview` och befintlig PDF-export.
- Utvecklingsbranch: `feature/brakmultiplikation`.

## Kontroller

- [x] Identitet, placering, syfte och moment definierade; befintliga bladkomponenter återanvänds.
- [x] Automatiska tester för alla 60 moment, exakta kvoter, nivåegenskaper, negativa tal, sammansatta bråk, noll i nämnaren, fördelning, bildstöd, facit och navigation.
- [x] Elevblad och facit för alla moment kontrollerade i webbläsarens utskriftsläge avseende uppgifter som hamnar utanför sina rutor. Kompakt layout kontrollerad med 120 elevuppgifter och motsvarande facit.
- [x] PDF-förhandsvisning skapad för D01–D04 och D58–D60 med elevblad och facit utan omslumpning.
- [x] Felaktigt uppgiftsantal behåller föregående blad; mobilbredd 375 px kontrollerad översiktligt.
- [x] Bråkmultiplikationens momentval och PDF-förhandsvisning kontrollerade efter utökning av de gemensamma bladkomponenterna.
- [x] Relevanta bråktester, typkontroll, riktad ESLint och produktionsbygge genomförda.
- [ ] Fysisk utskrift, fullständig tillgänglighets- och skärmstorlekskontroll samt publicerad version återstår.

Smartboard- och helskärmsläge är inte tillämpliga eftersom aktiviteten skapar utskrivbart material. PDF-exporten kan logga en befintlig varning om externa stilmallar; förhandsvisningen skapades. Aktiviteten är inte slutgodkänd eller publicerad.
