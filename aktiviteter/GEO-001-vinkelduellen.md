# GEO-001 – Vinkelduellen

## Aktivitetskort

- **Version:** 1.0
- **Datum:** 2026-12-14
- **Status:** Färdig, ej publicerad i denna kontroll
- **Kort beskrivning:** Två spelare uppskattar och ritar vinklar utan gradskiva, mäter och jämför med en målvinkel.
- **Ämnesområde:** Geometri och koordinater
- **Aktivitetstyp:** Spel
- **Huvudområde:** Mattespel och interaktiva övningar
- **Huvudplacering:** Mattespel → Geometri och koordinater
- **Årskurs:** Främst 4–6, kan återanvändas i 7–9
- **Matematiskt innehåll:** Spetsiga, räta och trubbiga vinklar; vinkeluppskattning och mätning i hela grader.
- **Pedagogiskt syfte:** Utveckla vinkelbegrepp, uppskattningsförmåga och förståelse för skillnaden mellan att rita och mäta.
- **Förkunskaper:** Eleven känner till vinkelben och gradskiva.

## Funktioner och matematisk modell

- Läraren väljer spetsiga och räta vinklar eller lägger till trubbiga.
- Spelarna turas om. Den som börjar växlar mellan omgångarna.
- Vinkelben och vinkelbågar beräknas med cosinus och sinus från pekarens riktning.
- Uppmätta vinklar avrundas till hela grader och begränsas till 1–179°.
- Gradtal och avstånd visas först när båda spelarna har låst sina ritningar.
- Närmast målet ger 1 poäng. Lika avstånd ger båda 1 poäng.
- Ett frö styr målvinklarna så att tavla och elevblad använder samma serie.
- Den första nivån växlar spetsiga och räta målvinklar. Den utökade nivån växlar spetsiga, räta och trubbiga.

## Användargränssnitt och utskrift

- **Skärmar:** Mobil, dator och smartboard. Pek- och tangentbordsstyrning finns.
- **Smartboard/helskärm:** Ja.
- **Utskrift:** Ett stående A4 med fyra omgångar, regler, två ritytor per omgång samt rader för mätning, avstånd och poäng.
- **Resurs-ID:** GEO-001-E01 – Vinkelduellen, elevblad.
- **Facit:** Ej tillämpligt. Resultaten beror på elevernas egna ritningar och mäts med gradskiva.
- **Tillgänglighet:** Tydliga textinstruktioner, stora pekytor och piltangenter för att ändra vinkeln ett steg.

## Teknisk struktur

- Route: `src/routes/vinkelduellen.tsx`
- Huvudkomponent: `src/components/AngleDuelLive.tsx`
- Matematiklogik: `src/lib/vinkelduellen.ts`
- Tester: `src/lib/vinkelduellen.test.ts`
- Gemensamma komponenter: `SheetHeader`, `ZoomControls`, `PdfPagesPreview`, knappar och PDF-export.
- Navigering: `src/components/GamePicker.tsx`

## Checklista A – planering

- [x] A01–A06: Unikt ID, svenskt namn, område, typ och placering fastställda; liknande geometriaktiviteter kontrollerade.
- [x] A07–A11: Syfte, målgrupp, instruktioner, nivåer och återkoppling beskrivna.
- [x] A12–A16: Funktioner, lärarinställningar, smartboard, utskrift och återanvändning planerade.

## Checklista B – utveckling

- [x] B01–B05: Namnstandard, separerad matematik, gemensamma komponenter och fungerande navigation.
- [x] B06–B10: Vinkelkonstruktion, gränser, poäng och fröbaserade målvinklar testade. Facit ej tillämpligt.
- [x] B11–B17: Instruktioner, reglage, pekstyrning, tangentbord, mobil och smartboard kontrollerade.
- [x] B18–B23: A4, marginaler, ritytor, PDF och koppling till GEO-001-E01 kontrollerade. Facit ej tillämpligt.

## Checklista C – test

- [x] C01–C06: Exakt träff, vinnare, lika poäng, växlad startspelare, återställning och nivåval provspelade.
- [x] C07–C11: Alla 51 testfiler och 629 tester godkända; befintlig spelöversikt och delade komponenter fungerar.
- [x] C14: Automatisk byggkontroll visar OK.
- [x] C18: Förhandsvisning kontrollerad med provspelning och skärmbilder.
- [x] C20–C24: GEO-001 och GEO-001-E01 registrerade i `INNEHALLSKATALOG.xlsx`; kodfiler och testresultat dokumenterade.
- [ ] C19: Publicerad version kontrolleras först efter en separat publicering.

## Testresultat 2026-12-14

- 9 nya matematiktester godkända.
- Samtliga 629 projekttester godkända.
- Två fullständiga tavelomgångar provspelade: exakt vinst samt 85°/95° mot målet 90° gav båda en poäng.
- Inga gradtal visades före båda låsningarna.
- Växling till elevblad och tillbaka bevarade ritningar, resultat och poäng.
- PDF och webbläsarutskrift kontrollerade: en stående A4-sida vardera.
- Mobilvy vid 390 px utan sidledes rullning.
- PDF-biblioteket loggar sina kända teckensnittsvarningar för den externa webbfonten, men förhandsvisning och nedladdad PDF skapades korrekt.

## Slutkontroll

| Område | Resultat |
|---|---|
| Matematisk korrekthet | Godkänd |
| Funktionalitet | Godkänd |
| Pedagogisk tydlighet | Godkänd |
| Visuell kvalitet | Godkänd |
| Tillgänglighet | Godkänd |
| Utskriftskvalitet | Godkänd |
| Dokumentation | Godkänd |

**Slutstatus:** Färdig. Publicering är ett separat steg.
