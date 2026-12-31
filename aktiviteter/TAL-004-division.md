# TAL-004 – Division

## Aktivitetskort

- **Version:** 1.1, 2026-12-31
- **Status:** Under test
- **Ämnesområde:** Tal och räkning
- **Aktivitetstyp:** Räkneblad
- **Huvudplacering:** Räkneblad → Division (`/division`)
- **Årskurs:** 1–8 beroende på moment
- **Syfte:** Utveckla divisionsbegreppet och träna skriftlig division, decimaler, bråk och negativa tal.
- **Förkunskaper:** Anpassas efter valt moment; de senare momenten förutsätter tidigare talområden.
- **Material:** TAL-004-E01 elevblad och TAL-004-F01 facit, A4 stående.

## Funktion och matematisk modell

Det separata nivåläget innehåller 54 numrerade moment i sju huvudnivåer. Moment 34 är uppdelat i 34 a med ensiffrig nämnare och 34 b med tvåsiffrig nämnare. Moment 48 är uppdelat i 48 a, där bråkets täljare kan delas direkt med heltalet, och 48 b, där den inte kan det. Moment 50 är indelat i 50 a med samma nämnare och heltalskvot, 50 b med samma nämnare och bråkkvot, 50 c med olika nämnare och enkel heltalskvot 1–5 samt 50 d med olika nämnare och mer krävande kvoter. I 50 c är täljarnas respektive nämnarnas samband enkla multiplar. Det tidigare inställningsläget och dess progressionsserie finns kvar.

Delningsdivision och innehållsdivision har olika instruktioner och valbart bildstöd. Tabelluppgifter utan bilder har 45 uppgifter; övriga blad har 12. För uppställningsmomenten kan läraren välja egen uppställning eller kort division. Moment 38 använder i stället positionsflytt: facit visar med pilar och text att decimalkommat flyttas 1, 2 eller 3 steg åt vänster vid division med 10, 100 respektive 1 000. Elevblad, facit, utskrift, PDF och nya slumpade varianter är valbara.

Arbetsblad med flera moment erbjuder en krysslista med alla moment och delmoment. Moment som kräver olika bladlayouter eller olika lösningsinstruktioner kan inte väljas samtidigt. Läraren väljer antal sidor och kan justera antalet uppgifter per moment; elevblad och facit bygger på samma uppgifter.

Mellanrester och nollor i kvoten analyseras positionsvis. Slutrest anges separat. Decimala och rationella svar beräknas från heltal och förkortade bråk. Periodiska svar beräknas till minst tre decimaler och avrundas till två; avrundningsmomentet anger en, två eller tre decimaler vid varje uppgift. Exakta svar avrundas inte. Bråkfacit visar direkt division av täljaren i 48 a, kvoten av täljarna i 50 a/b samt invertering och förkortning i 48 b och 50 c/d. Decimal nämnare förlängs till heltal.

## Teknik

- Matematik och moment: `src/lib/division-moments.ts`
- Nivåläge: `src/components/DivisionMomentsPage.tsx`
- Flera moment: `src/components/MomentWorksheetsPage.tsx` och `src/lib/moment-worksheets.ts`
- Uttrycksblad: `src/components/SheetDivisionMoments.tsx`
- Återanvändning: `SheetDivision`, `SheetHeader`, `PrintContentChoice`, `ZoomControls`, `PdfPagesPreview` och gemensam PDF-export.
- Tester: `src/lib/division-moments.test.ts`, `src/components/SheetDivisionMoments.test.tsx`, samt befintliga divisionstester.

## Kontroller

- [x] Planering A: identitet, ämne, placering, målgrupp, moment, funktioner och återanvändning fastställda.
- [x] Utveckling B: matematiklogik och presentation åtskilda; befintlig divisionsuppställning och PDF-export återanvänds.
- [x] Matematiska resultat, taltyper, mellanrester, slutrester och nollor i kvoten testas automatiskt.
- [x] Periodiska svar, exakt decimalresultat, bråkomvandling och de två gruppmodellerna testas automatiskt.
- [x] Alla 54 moment och sidornas yttre gränser har kontrollerats i webbläsarens utskriftsläge.
- [x] Moment 34 a och 34 b har kontrollerats för korrekt nämnare och exakt kvot; 34 a har även kontrollerats i utskriftsläge och PDF-förhandsvisning.
- [x] Moment 38 har kontrollerats med elevblad, facit, blandade moment, utskriftsläge och PDF-förhandsvisning efter ändringen till positionsflytt.
- [x] Moment 48 a/b och tidigare versioner av 50 a/b har kontrollerats matematiskt och i utskriftsläge; 50 a även i PDF-förhandsvisning.
- [x] Moment 50 a–d har testats matematiskt och kontrollerats med elevblad och facit i utskriftsläge; 50 c även i PDF-förhandsvisning.
- [x] Bildstödets 12/45 uppgifter, återgång till den äldre progressionsserien samt PDF-förhandsvisning för moment 1, 43 och 54 har kontrollerats.
- [x] Större ändring D: påverkade funktioner, matematik, tester och innehållskatalog dokumenterade. Äldre divisionslägen behålls.
- [ ] Sluttest C: fysisk utskrift, samtliga skärmstorlekar och publicerad version återstår att kontrollera.

Den befintliga PDF-exporten rapporterar en känd webbläsarvarning om externa typsnitt; förhandsvisningarna skapades.
