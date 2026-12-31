# Matematikapp för utskrifter

Skapa en lärarapp där läraren kan generera och skriva ut anpassade arbetsblad och diagnoser i matematik på A4 (även med facit).
Utgå från de bifogade Excel-filerna och börja med två flikar/övningstyper från del 2:

I nivåbaserad addition, subtraktion, multiplikation och division kan läraren välja flera moment till arbetsblad, ange antal sidor och justera antalet uppgifter per moment. Moment med olika bladlayouter väljs separat; i subtraktion och multiplikation gäller det även olika lösningsinstruktioner. I division kan moment 1–2, 3–12, 13–42 och 43–54 blandas inom respektive grupp, och instruktioner och facitmetod följer varje uppgift. Elevblad och facit använder samma uppgifter.

I nivåbaserad subtraktion erbjuder moment 1–9, 14, 20 och 36–37 även huvudräkning med 30 uppgifter och facit.

1. 102 tal (5min) - multiplikationsdiagnos med anpassningsbara intervall för faktor 1 och faktor 2 (standard 2-9 och 3-9), slumpade uppgifter, fält för namn, datum och poäng (av 102).
2. Mult.uppst (1-talsfaktor) (få) - multiplikationsuppställning med 1-talsfaktor med rutnätslayout för uppställning och minnessiffror, anpassningsbara faktorer (standard 2 till 9), samt generering av ny slumpad variant och utskriftsoptimerad A4-vy.

Flaskexperimentet under Sannolikhet har ett utskrivbart flaskprotokoll för streckregistrering och beräkning av andelar. Protokollet har plats för fyra valfria färger; använd ytterligare ett blad om försöket har fler färger.

I Funktionsmaskinens klassvisning visar gissningsläget det första resultatet direkt. Därefter kan klassen gissa utvärdet; rätt svar visas utan att regeln avslöjas.
För årskurs 4–6 använder slumpade maskiner tvåstegsregler av typen y = kx + m; egna funktioner väljs separat.
Utmaningen för årskurs 4–6 lägger till regler som y = 20 − x, där resultatet kan bli negativt. Den gäller både klassvisning och elevblad.
I helskärmsläget kan klassen skriva ett förslag på funktion under maskinen. Förslaget visas utan automatisk kontroll eller avslöjande av regeln.
Resultaten har högst en decimal. Högst ett decimalresultat läggs till på ungefär vart fjärde elevblad när reglerna tillåter det; i klassvisningen behöver läraren välja ett annat intal om resultatet skulle få fler decimaler.

This project was built with [Lovable](https://lovable.dev).

**Live app**: https://matteappen.lovable.app

## Build with Lovable

Continue developing this project in the [Lovable editor](https://lovable.dev/projects/869f64de-c841-40f8-b599-e34833880ca6).

- **Ship faster**: describe what you want to build and Lovable handles the code.
- **Stay in sync**: every change made in Lovable is committed straight to this repository.
- **Full ownership**: this code is yours. Push to `main` on GitHub and your changes sync back into Lovable, ready for your next prompt.

## Development

Prefer working locally? You need Node.js and npm — [install with nvm](https://github.com/nvm-sh/nvm#installing-and-updating).

```sh
git clone <this-repository-url>
cd <repository-name>
npm i
npm run dev
```
