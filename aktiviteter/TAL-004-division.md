# TAL-004 – Division

## Aktivitetskort

- **Version:** 1.0, 2026-12-20
- **Status:** Under test
- **Ämnesområde:** Tal och räkning
- **Aktivitetstyp:** Räkneblad
- **Huvudplacering:** Räkneblad → Division (`/division`)
- **Årskurs:** 1–8 beroende på moment
- **Syfte:** Utveckla divisionsbegreppet och träna skriftlig division, decimaler, bråk och negativa tal.
- **Förkunskaper:** Anpassas efter valt moment; de senare momenten förutsätter tidigare talområden.
- **Material:** TAL-004-E01 elevblad och TAL-004-F01 facit, A4 stående.

## Funktion och matematisk modell

Det separata nivåläget innehåller 54 moment i sju huvudnivåer. Det tidigare inställningsläget och dess progressionsserie finns kvar.

Delningsdivision och innehållsdivision har olika instruktioner och valbart bildstöd. Tabelluppgifter utan bilder har 45 uppgifter; övriga blad har 12. För uppställningsmomenten kan läraren välja egen uppställning eller kort division. Elevblad, facit, utskrift, PDF och nya slumpade varianter är valbara.

Mellanrester och nollor i kvoten analyseras positionsvis. Slutrest anges separat. Decimala och rationella svar beräknas från heltal och förkortade bråk. Periodiska svar beräknas till minst tre decimaler och avrundas till två; avrundningsmomentet anger en, två eller tre decimaler vid varje uppgift. Exakta svar avrundas inte. Bråkfacit visar invertering och förkortning; decimal nämnare förlängs till heltal.

## Teknik

- Matematik och moment: `src/lib/division-moments.ts`
- Nivåläge: `src/components/DivisionMomentsPage.tsx`
- Uttrycksblad: `src/components/SheetDivisionMoments.tsx`
- Återanvändning: `SheetDivision`, `SheetHeader`, `PrintContentChoice`, `ZoomControls`, `PdfPagesPreview` och gemensam PDF-export.
- Tester: `src/lib/division-moments.test.ts`, `src/components/SheetDivisionMoments.test.tsx`, samt befintliga divisionstester.

## Kontroller

- [x] Planering A: identitet, ämne, placering, målgrupp, moment, funktioner och återanvändning fastställda.
- [x] Utveckling B: matematiklogik och presentation åtskilda; befintlig divisionsuppställning och PDF-export återanvänds.
- [x] Matematiska resultat, taltyper, mellanrester, slutrester och nollor i kvoten testas automatiskt.
- [x] Periodiska svar, exakt decimalresultat, bråkomvandling och de två gruppmodellerna testas automatiskt.
- [x] Alla 54 moment och sidornas yttre gränser har kontrollerats i webbläsarens utskriftsläge.
- [x] Bildstödets 12/45 uppgifter, återgång till den äldre progressionsserien samt PDF-förhandsvisning för moment 1, 43 och 54 har kontrollerats.
- [x] Större ändring D: påverkade funktioner, matematik, tester och innehållskatalog dokumenterade. Äldre divisionslägen behålls.
- [ ] Sluttest C: fysisk utskrift, samtliga skärmstorlekar och publicerad version återstår att kontrollera.

Den befintliga PDF-exporten rapporterar en känd webbläsarvarning om externa typsnitt; förhandsvisningarna skapades.
