# BRAK-004 – Nivåbaserad bråkmultiplikation

## Aktivitetskort

- **Version:** 1.0, 2026-12-20
- **Status:** Under test
- **Ämnesområde:** Bråk, decimaler och procent
- **Aktivitetstyp:** Räkneblad
- **Huvudplacering:** Bråk → Övningar (`/brakmultiplikation-nivaer`)
- **Årskurs:** 1–9 beroende på moment
- **Syfte:** Utveckla multiplikation av bråk från andelar av antal och bildstöd till förkortning, blandad form, negativa tal och potenser.
- **Förkunskaper:** Helheter och delar; senare moment kräver kunskap om likvärdiga bråk, blandad form, negativa tal och potenser.
- **Material:** BRAK-004-E01 elevblad och BRAK-004-F01 facit, A4 stående.

## Funktion och matematisk modell

Läraren väljer föreslagna grupper om tre eller fyra moment eller egna moment bland M01–M50 samt 1–120 uppgifter. Valda moment fördelas så jämnt som möjligt. För M01–M15 ryms högst tolv uppgifter per sida; när mer omfattande moment ingår används högst sex. Ändringar i valen börjar gälla när nya blad skapas.

Uppgifter skapas med fröbaserad slump. Elevblad, facit, direktutskrift och PDF använder samma uppgifter. Produkter beräknas som exakta bråk genom multiplikation av täljare och nämnare; facit visar oförkortad och förkortad produkt, samt blandad form där det behövs. Negativa tecken, potenser och negativa exponenter beräknas före produkten. M20 genererar bråk vars produkt inte kan förkortas, i enlighet med anmärkningen i underlaget.

Bildstödet i M01–M05 visar det givna antalet prickar och markerar rätt andel i facit. M16 visar en hel rektangel, en grå halva och hälften av denna halva i mörkare färg. Figurernas antal och proportioner bygger på uppgiftens värden.

## Teknik

- Route: `src/routes/brakmultiplikation-nivaer.tsx`; ingång i `src/routes/brak.tsx`.
- Matematik och moment: `src/lib/fraction-multiplication-progress.ts`.
- Gemensamma inställningar: `src/components/FractionProgressPage.tsx`.
- Elevblad och facit: `src/components/SheetFractionAdditionProgress.tsx`, med layout i `src/styles.css`; delas med nivåbaserad bråkaddition och bråksubtraktion.
- Gemensamma delar: `SheetHeader`, `PrintContentChoice`, `ZoomControls`, `PdfPagesPreview` och befintlig PDF-export.
- Utvecklingsbranch: `feature/brakmultiplikation`.

## Kontroller

- [x] Identitet, placering, syfte och moment definierade; befintliga bladkomponenter återanvänds.
- [x] Automatiska tester för alla 50 moment, exakta produkter, nivåegenskaper, förkortning, negativa tal, potenser, fördelning, bildstöd, facit och navigation.
- [x] Elevblad och facit för alla moment kontrollerade i webbläsarens utskriftsläge avseende uppgifter som hamnar utanför sina rutor. Kompakt layout kontrollerad med 120 elevuppgifter och motsvarande facit.
- [x] PDF-förhandsvisning skapad för M01–M04 och M47–M50 med elevblad och facit utan omslumpning.
- [x] Felaktigt uppgiftsantal behåller föregående blad; mobilbredd 375 px kontrollerad översiktligt.
- [x] Bråksubtraktionens momentval och PDF-förhandsvisning kontrollerade efter utökning av de gemensamma bladkomponenterna.
- [x] Typkontroll, riktad lint och produktionsbygge genomförda.
- [ ] Fysisk utskrift, fullständig tillgänglighets- och skärmstorlekskontroll samt publicerad version återstår.

Smartboard- och helskärmsläge är inte tillämpliga eftersom aktiviteten skapar utskrivbart material. PDF-exporten kan logga en befintlig varning om externa stilmallar; förhandsvisningen skapades. Aktiviteten är inte slutgodkänd eller publicerad.
