# TAL-001 – Addition

## Aktivitetskort

- **Status:** Under test
- **Ämnesområde:** Tal och räkning
- **Aktivitetstyp:** Räkneblad
- **Huvudplacering:** Räkneblad → Addition (`/addition`)
- **Årskurs:** 1–8 beroende på moment
- **Syfte:** Träna addition med anpassat talområde och vald komplexitet.
- **Material:** TAL-001-E01 elevblad och TAL-001-F01 facit, A4 stående.

## Flera moment

Det nivåbaserade additionsläget behåller sina enmomentsblad och erbjuder även arbetsblad med flera moment. Det äldre valet "Tidigare nivåer" är borttaget eftersom innehållet täcks av "Nivåbaserat" och "Egna inställningar". Läraren kan välja en färdig momentgrupp, en progressionsserie eller själv välja moment och antal uppgifter per moment.

De förprogrammerade grupperna utgår från närliggande moment inom samma befintliga huvudnivå och bladlayout. Blad med tolv uppgifter har tre eller fyra moment med fyra respektive tre uppgifter per moment. I en serie överlappar grupperna ett moment. Blad med åtta uppgifter kan i stället ingå i en serie med momentpar. Momentordningen är en utgångspunkt och garanterar inte att varje moment är svårare än det föregående.

Vid egna val visas samtliga moment. Moment som inte kan använda samma befintliga bladlayout gråmarkeras tills alla valda moment har avmarkerats. Uppgifterna grupperas efter moment; standardfördelningen är så jämn som möjligt. Vid fler uppgifter än som ryms på ett blad skapas ytterligare blad. Elevblad och facit använder samma uppgifter och ordning.

## Teknik

- Momentgenerator: `src/lib/addition-moments.ts`
- Momentgrupper och blad: `src/lib/addition-worksheets.ts`
- Gränssnitt: `src/components/AdditionMomentsPage.tsx` och `src/components/AdditionWorksheetsPage.tsx`
- Befintliga blad: `SheetAddSub`, `SheetFractionAddition` och `SheetSignedAddition`.
- Tester: `src/lib/addition-worksheets.test.ts`, `src/lib/addition-moments.test.ts` och befintliga bladtester.

## Kontroller

- [x] Befintliga momentgeneratorer, bladmotorer och PDF-export återanvänds.
- [x] Momentgrupper, fördelning, sidbrytning och inkompatibla val testas automatiskt.
- [x] Flera layouter, elevblad, facit och progressionsserie har kontrollerats i webbläsaren.
- [x] Utskriftslayout och PDF-förhandsvisning har kontrollerats i webbläsaren.
- [ ] Fysisk utskrift, samtliga skärmstorlekar och publicerad version återstår att kontrollera.

Den befintliga PDF-exporten rapporterar en känd webbläsarvarning om externa typsnitt; förhandsvisningen skapades.
