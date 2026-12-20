# BRAK-003 – Nivåbaserad bråksubtraktion

## Aktivitetskort

- **Version:** 1.0, 2026-12-20
- **Status:** Under test
- **Ämnesområde:** Bråk, decimaler och procent
- **Aktivitetstyp:** Räkneblad
- **Huvudplacering:** Bråk → Övningar (`/braksubtraktion-nivaer`)
- **Årskurs:** 1–9 beroende på moment
- **Syfte:** Utveckla subtraktion av bråk från att ta bort delar till olika nämnare, växling, negativa rationella tal och sammansatta bråk.
- **Förkunskaper:** Helheter och delar; senare moment kräver kunskap om likvärdiga bråk, blandad form och negativa tal.
- **Material:** BRAK-003-E01 elevblad och BRAK-003-F01 facit, A4 stående.

## Funktion och matematisk modell

Läraren väljer föreslagna grupper om tre eller fyra moment eller egna moment bland S01–S50 samt 1–120 uppgifter. Valda moment fördelas så jämnt som möjligt. För S01–S08 ryms högst tolv uppgifter per sida; när mer omfattande moment ingår används högst sex. Ändringar i valen börjar gälla när nya blad skapas.

Uppgifter skapas med fröbaserad slump. Elevblad, facit, direktutskrift och PDF använder samma uppgifter. Differenser beräknas som exakta bråk med gemensam nämnare och förkortning; negativa svar visas med tecken och oegentliga svar även i blandad form. I moment med växling bestäms behovet utifrån bråkdelarnas värden; S40 kräver två växlingar efter varandra. Bildstödet i S01, S02 och S13 visar först den markerade delen och stryker sedan den del som tas bort.

## Teknik

- Route: `src/routes/braksubtraktion-nivaer.tsx`; ingång i `src/routes/brak.tsx`.
- Matematik och moment: `src/lib/fraction-subtraction-progress.ts`.
- Gemensamma inställningar: `src/components/FractionProgressPage.tsx`.
- Elevblad och facit: `src/components/SheetFractionAdditionProgress.tsx`, med layout i `src/styles.css`; delas med nivåbaserad bråkaddition och bråkmultiplikation.
- Gemensamma delar: `SheetHeader`, `FractionSumWorking`, `PrintContentChoice`, `ZoomControls`, `PdfPagesPreview` och befintlig PDF-export.
- Utvecklingsbranch: `feature/brakforstaelse`.

## Kontroller

- [x] Identitet, placering, syfte och moment definierade; befintliga bladkomponenter återanvänds.
- [x] Automatiska tester för alla 50 moment, exakta differenser, nivåegenskaper, växling, fördelning, sidstorlek, facit och navigation.
- [x] Elevblad och facit för alla moment kontrollerade i webbläsarens utskriftsläge avseende uppgifter som hamnar utanför sina rutor. Kompakt layout kontrollerad med 120 elevuppgifter och motsvarande facit.
- [x] PDF-förhandsvisning för S47–S50 skapad med två elevblad och två facitsidor utan omslumpning.
- [x] Felaktigt uppgiftsantal behåller föregående blad; mobilbredd 375 px kontrollerad översiktligt.
- [x] Bråkadditionens navigering, momentval och PDF-förhandsvisning kontrollerade efter att bladinställningarna delats.
- [x] Typkontroll, riktad lint och produktionsbygge genomförda.
- [x] Användaren rapporterar att utskrifterna fungerar.
- [ ] Fullständig tillgänglighets- och skärmstorlekskontroll samt publicerad version återstår.

Smartboard- och helskärmsläge är inte tillämpliga eftersom aktiviteten skapar utskrivbart material. PDF-exporten kan logga en befintlig varning om externa stilmallar; förhandsvisningen skapades. Aktiviteten är inte slutgodkänd eller publicerad.
