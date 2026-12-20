# BRAK-001 – Bråkförståelse

## Aktivitetskort

- **Version:** 1.1, 2026-12-20
- **Status:** Under test
- **Ämnesområde:** Bråk, decimaler och procent
- **Aktivitetstyp:** Räkneblad
- **Huvudplacering:** Bråk → Övningar (`/brakforstaelse`)
- **Årskurs:** 1–9 beroende på moment
- **Syfte:** Utveckla förståelse för helheter, lika stora delar och bråk som del av ett antal.
- **Förkunskaper:** Kunna räkna antal och förstå begreppen helhet och lika stora delar.
- **Material:** BRAK-001-E01 elevblad och BRAK-001-F01 facit, A4 stående.

## Funktion och matematisk modell

Bråkförståelsen omfattar B01–B35: från att dela helheter och antal till tallinjer, jämförelser, likvärdiga bråk, talformer och resonemang om rationella tal. Läraren kan välja en föreslagen grupp eller enskilda moment och ange 1–120 uppgifter; varje valt moment måste få minst en uppgift. Uppgifterna fördelas så jämnt som möjligt. Blad med B01–B06 har högst tolv uppgifter per sida; när B07–B35 ingår används högst sex för större skrivutrymme. Ändrade inställningar tillämpas när nya blad skapas.

Cirklar delas i facit med en diameter och rektanglar med mittlinjer respektive tredjedelslinjer. I B04 ger en linje genom centrum två lika stora delar; övriga linjer ligger utanför centrum. Cirklarnas linjeändar beräknas på cirkelns rand. Antalen i B05 och B06 är delbara med två respektive fyra. Tallinjernas delstreck och facitmarkeringar beräknas från bråkens värden. Jämförelser använder heltalsmultiplikation och exempel på bråk mellan två gränser konstrueras utifrån gemensamma nämnare. Elevblad och facit utgår från samma uppgifter; vid öppna frågor anges exempelsvar.

Uppgifter skapas med ett frö. Elevblad, facit, direktutskrift och PDF-förhandsvisning använder samma genererade uppgifter tills läraren väljer att skapa nya. Det tidigare innehållet under Bråk ändras inte.

## Teknik

- Route och inställningar: `src/routes/brakforstaelse.tsx`; ingång i `src/routes/brak.tsx`.
- Matematik och moment: `src/lib/fraction-understanding.ts` och `src/lib/fraction-understanding-extra.ts`.
- Elevblad och facit: `src/components/SheetFractionUnderstanding.tsx`, med layout i `src/styles.css`.
- Gemensamma delar: `SheetHeader`, `PrintContentChoice`, `ZoomControls`, `PdfPagesPreview` och befintlig PDF-export.
- Tester: `src/lib/fraction-understanding.test.ts`, `src/lib/fraction-understanding-extra.test.ts`, `src/components/SheetFractionUnderstanding.test.tsx` och `src/components/FractionNavigation.test.tsx`.
- Utvecklingsbranch: `feature/brakforstaelse`.

## Kontroller

- [x] Planering A: identitet, ämne, placering, målgrupp, instruktioner, inställningar och återanvändning fastställda.
- [x] Utveckling B: matematiklogik och presentation åtskilda; delningsfigurer konstrueras matematiskt; gemensamma blad- och PDF-komponenter återanvänds.
- [x] Automatiska tester av fördelning, antal och gränsvärden, cirkel- och rektangellinjer, facit samt befintlig bråknavigation.
- [x] B01–B06 har kontrollerats var för sig med elevblad och facit i webbläsarens utskriftsläge, inklusive kontroll att uppgifter och figurer ryms.
- [x] Trettio uppgifter ger tre elevblad och tre motsvarande facit; felaktiga val bevarar de tidigare uppgifterna.
- [x] PDF-förhandsvisning med elevblad och facit har skapats utan omslumpning.
- [x] B07–B35 har kontrollerats var för sig med elevblad och facit i webbläsarens utskriftsläge. PDF-förhandsvisning har kontrollerats för figurer och tallinjer.
- [x] Automatiska tester kontrollerar bland annat jämförelser, omvandlingar, tallinjernas lägen samt ett och fem bråk mellan angivna gränser.
- [x] Produktionsbygge, typkontroll och riktad lint har körts; mobilbredd 375 px har kontrollerats översiktligt.
- [x] Användaren rapporterar att utskrift via PDF-förhandsvisningen fungerade.
- [x] Användaren rapporterar att direktutskriften fungerade efter att testinställningen återställdes.
- [ ] Sluttest C: fullständig tillgänglighets- och skärmstorlekskontroll samt publicerad version återstår.

Smartboard- och helskärmsläge är inte tillämpliga eftersom denna funktion endast skapar utskrivbart material. Addition A01–A48, subtraktion S01–S50 och multiplikation M01–M50 finns som separata aktiviteter under test, BRAK-002–BRAK-004. Momenten D01–D60 är ännu inte implementerade i den nya bråkmatrisen. Den befintliga PDF-exporten rapporterar en känd varning om externa typsnitt; förhandsvisningen skapades.

Vid en tidigare direktutskrift kom även sidans inställningar med. En testinställning som kunde ha påverkat utskriften återställdes och användaren rapporterar därefter att direktutskriften fungerar.
