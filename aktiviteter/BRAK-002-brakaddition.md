# BRAK-002 – Nivåbaserad bråkaddition

## Aktivitetskort

- **Version:** 1.0
- **Status:** Under test
- **Ämnesområde:** Bråk, decimaler och procent
- **Aktivitetstyp:** Räkneblad
- **Huvudplacering:** Bråk → Övningar (`/brakaddition-nivaer`)
- **Årskurs:** 1–9 beroende på moment
- **Syfte:** Träna addition av bråk, från konkreta delar till olika nämnare, blandad form och rationella tal.
- **Förkunskaper:** Helheter och delar; senare moment kräver kunskap om likvärdiga bråk och talformer.
- **Material:** BRAK-002-E01 elevblad och BRAK-002-F01 facit, A4 stående.

## Funktion och matematisk modell

Läraren väljer föreslagna grupper om tre eller fyra moment eller egna moment bland A01–A48 samt 1–120 uppgifter. Grupperna följer progressionens övergångar. Valda moment fördelas så jämnt som möjligt. För A01–A10 ryms högst tolv uppgifter per sida; när mer omfattande moment ingår används högst sex. Ändringar i valen börjar gälla när nya blad skapas.

Uppgifterna genereras med fröbaserad slump. Elevblad och facit utgår från samma uppgifter, även vid utskrift och PDF-export. Summorna beräknas som exakta bråk, med gemensam nämnare och förkortning; negativa svar visas med tecken och oegentliga svar även i blandad form. Bildstödet i A01, A02 och A14 bygger på lika stora delar beräknade utifrån respektive bråk.

## Teknik

- Route: `src/routes/brakaddition-nivaer.tsx`; ingång i `src/routes/brak.tsx`. Inställningar delas med bråksubtraktion och bråkmultiplikation via `src/components/FractionProgressPage.tsx`.
- Matematik och moment: `src/lib/fraction-addition-progress.ts`.
- Elevblad och facit: `src/components/SheetFractionAdditionProgress.tsx`, delas med bråksubtraktion och bråkmultiplikation, med layout i `src/styles.css`.
- Gemensamma delar: `SheetHeader`, `FractionSumWorking`, `PrintContentChoice`, `ZoomControls`, `PdfPagesPreview` och befintlig PDF-export.
- Utvecklingsbranch: `feature/brakforstaelse`.

## Kontroller

- [x] Identitet, placering, syfte och moment definierade; befintliga bladkomponenter återanvänds.
- [x] Automatiska tester av alla 48 moment, summor, nivåegenskaper, fördelning, sidstorlek, facit och navigation.
- [x] Elevblad och facit för alla moment kontrollerade i webbläsarens utskriftsläge avseende uppgifter som hamnar utanför sina rutor. Kompakt layout kontrollerad med 120 elevuppgifter och motsvarande facit.
- [x] PDF-förhandsvisning för A45–A48 skapad med två elevblad och två facitsidor utan omslumpning.
- [x] Typkontroll, riktad lint och produktionsbygge genomförda.
- [ ] Fysisk utskrift, fullständig tillgänglighets- och skärmstorlekskontroll samt publicerad version återstår.

Smartboard- och helskärmsläge är inte tillämpliga eftersom aktiviteten skapar utskrivbart material. PDF-exporten kan logga en befintlig varning om externa stilmallar; förhandsvisningen skapades. Aktiviteten är inte slutgodkänd eller publicerad.
