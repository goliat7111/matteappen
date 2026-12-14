import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { compareGameNames } from "@/lib/game-sort";
import {
  Anchor,
  ArrowUpRight,
  Box,
  CircleHelp,
  Cog,
  Compass,
  Dice5,
  Dices,
  Flag,
  Grid2X2,
  Layers,
  Link2,
  Monitor,
  Pencil,
  PieChart,
  Printer,
  Search,
  Sparkles,
  Target,
  Trophy,
} from "lucide-react";

const categories = [
  {
    id: "tal",
    label: "Tal och räkning",
    description: "Träna huvudräkning, talkombinationer och multiplikation genom spel.",
    games: [
      {
        to: "/mattebingo",
        label: "Mattebingo",
        icon: Grid2X2,
        description: "Lös lärarens uppgifter och hitta svaren på din bingobricka.",
        board: false,
        print: true,
      },
      {
        to: "/narmast-x",
        label: "Närmast X",
        icon: Dices,
        description: "Slå tärningar och räkna dig så nära måltalet som möjligt.",
        board: false,
        print: true,
      },
      {
        to: "/stang-ladan",
        label: "Stäng lådan",
        icon: Box,
        description: "Kombinera tärningstalen och stäng talen på spelplanen.",
        board: false,
        print: true,
      },
      {
        to: "/forst-till-21",
        label: "Först till 21",
        icon: Trophy,
        description: "Lägg till 1, 2 eller 3 i varje tur och nå exakt 21 först.",
        board: true,
        print: true,
      },
      {
        to: "/produktjakten",
        label: "Produktjakten - 4-i-rad",
        icon: Target,
        description: "Träna multiplikation och få fyra produkter i rad.",
        board: false,
        print: true,
      },
      {
        to: "/multiplikationsspel",
        label: "Multiplikationsspel",
        icon: Link2,
        description: "Bygg en kedja av faktorer och multiplar i hundrarutan.",
        board: true,
        print: true,
      },
      {
        to: "/pling-plong",
        mode: "math",
        label: "PLING-PLONG matematik",
        icon: Sparkles,
        description: "Tävla i grupper, vänd rutor och samla poäng på matematikfrågor.",
        board: true,
        print: false,
      },
    ],
  },
  {
    id: "brak",
    label: "Bråk, decimaler och procent",
    description: "Upptäck hur delar av en helhet kan skrivas och sättas ihop.",
    games: [
      {
        to: "/gor-en-hel",
        label: "Gör en hel",
        icon: PieChart,
        description: "Hitta bråk som tillsammans bildar en hel på bråkbanan.",
        board: false,
        print: true,
      },
      {
        to: "/para-ihop",
        label: "Para ihop",
        icon: Layers,
        description: "Matcha kort med samma värde i bråk, decimaler, procent och bilder.",
        board: false,
        print: true,
      },
    ],
  },
  {
    id: "algebra",
    label: "Algebra och samband",
    description: "Utforska regler, uttryck och samband mellan tal.",
    games: [
      {
        to: "/funktionsmaskinen",
        label: "Funktionsmaskinen",
        icon: Cog,
        description: "Stoppa in tal, undersök vad som kommer ut och hitta den hemliga regeln.",
        board: true,
        print: true,
      },
      {
        to: "/algebrakapplopning",
        label: "Algebrakapplöpning",
        icon: Flag,
        description: "Räkna ut uttryck med två tärningar och få dina tre hästar i mål.",
        board: true,
        print: true,
      },
    ],
  },
  {
    id: "geometri",
    label: "Geometri och koordinater",
    description: "Beskriv figurer, undersök area och hitta platser i rutnät.",
    games: [
      {
        to: "/rita-och-gissa",
        label: "Rita och gissa figuren",
        icon: Pencil,
        description: "Rita och gissa efter geometriska ledtrådar. Sex ledtrådar ger 6–1 poäng.",
        board: true,
        print: true,
      },
      {
        to: "/vinkelduellen",
        label: "Vinkelduellen",
        icon: Compass,
        description: "Rita vinklar utan gradskiva, mät och tävla om att komma närmast målet.",
        board: true,
        print: true,
      },
      {
        to: "/vem-tacker-mest",
        label: "Vem täcker mest?",
        icon: Grid2X2,
        description: "Slå två tärningar, rita rektanglar och försök täcka flest rutor.",
        board: false,
        print: true,
      },
      {
        to: "/sanka-skepp",
        label: "Sänka skepp",
        icon: Anchor,
        description: "Använd koordinater för att hitta och sänka motspelarens skepp.",
        board: false,
        print: true,
      },
    ],
  },
  {
    id: "logik",
    label: "Logik och sannolikhet",
    description: "Resonera, uteslut möjligheter och undersök chansen att något händer.",
    games: [
      {
        to: "/sannolikhet",
        label: "Sannolikhet (skaka flaska m.fl.)",
        icon: Dice5,
        description:
          "Undersök sannolikhet med tärningar, kort, lyckohjul och ett interaktivt flaskexperiment.",
        board: true,
        print: true,
      },
      {
        to: "/sudoku",
        label: "Sudoku",
        icon: Grid2X2,
        description: "Lös sifferpusslet så att varje tal hamnar på rätt plats.",
        board: false,
        print: true,
      },
      {
        to: "/vilket-tal",
        label: "Vilket tal tänker jag på?",
        icon: CircleHelp,
        description: "Ställ ja- och nej-frågor och uteslut tal för att hitta det hemliga talet.",
        board: false,
        print: true,
      },
    ],
  },
  {
    id: "amnen",
    label: "Språk och andra ämnen",
    description: "Träna ord och kunskaper i fler skolämnen.",
    games: [
      {
        to: "/ordgomma",
        label: "Ordgömma",
        icon: Search,
        description: "Leta efter gömda ord i ett rutnät med en valfri ordlista.",
        board: false,
        print: true,
      },
      {
        to: "/pling-plong",
        mode: "subjects",
        label: "PLING-PLONG ämnen",
        icon: Sparkles,
        description: "Tävla med frågor från olika skolämnen eller använd dina egna frågor.",
        board: true,
        print: false,
      },
    ],
  },
] as const;

const alphabeticalGames = categories
  .flatMap((category) =>
    category.games.map((game) => ({
      label: game.label,
      to: game.to,
      search: "mode" in game ? { mode: game.mode } : {},
    })),
  )
  .sort((a, b) => compareGameNames(a.label, b.label));

export function GameQuickNavigation() {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  useEffect(() => setReady(true), []);
  const selectClass =
    "mt-1 h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";

  return (
    <div className="grid w-full min-w-0 gap-3 sm:grid-cols-2 lg:w-auto lg:grid-cols-[250px_250px]">
      <label className="min-w-0 text-sm font-medium text-foreground">
        Kategorier
        <select
          className={selectClass}
          disabled={!ready}
          defaultValue=""
          onChange={(event) => {
            const heading = document.getElementById(`games-${event.currentTarget.value}`);
            if (heading) {
              heading.scrollIntoView({ block: "start" });
              heading.focus({ preventScroll: true });
            }
            event.currentTarget.value = "";
          }}
        >
          <option value="">Välj kategori</option>
          {categories.map((category) => (
            <option key={category.id} value={category.id}>
              {category.label}
            </option>
          ))}
        </select>
      </label>
      <label className="min-w-0 text-sm font-medium text-foreground">
        Alla spel
        <select
          className={selectClass}
          disabled={!ready}
          defaultValue=""
          onChange={(event) => {
            const game = alphabeticalGames.find((item) => item.label === event.currentTarget.value);
            event.currentTarget.value = "";
            if (game) void navigate({ to: game.to, search: game.search });
          }}
        >
          <option value="">Välj spel (0–9, A–Ö)</option>
          {alphabeticalGames.map((game) => (
            <option key={game.label} value={game.label}>
              {game.label}
            </option>
          ))}
        </select>
      </label>
    </div>
  );
}

export function GamePicker() {
  return (
    <nav aria-label="Välj mattespel" className="no-print space-y-10">
      <div className="rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        <p className="font-semibold text-foreground">Hitta ett spel för lektionen</p>
        <p className="mt-1">Välj vad eleverna ska träna. Varje spel visar hur det kan användas.</p>
        <div className="mt-3 flex flex-wrap gap-x-6 gap-y-2">
          <span className="inline-flex items-center gap-2">
            <Monitor className="h-4 w-4 shrink-0" aria-hidden="true" />
            På tavlan – spela direkt med klassen
          </span>
          <span className="inline-flex items-center gap-2">
            <Printer className="h-4 w-4 shrink-0" aria-hidden="true" />
            Utskrift – spelblad eller kort på papper
          </span>
        </div>
      </div>
      {categories.map((category) => (
        <section key={category.id} aria-labelledby={`games-${category.id}`}>
          <div className="mb-4">
            <h2
              id={`games-${category.id}`}
              tabIndex={-1}
              className="scroll-mt-6 font-display text-xl font-semibold text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
            >
              {category.label}
            </h2>
            <p className="mt-1 text-sm text-muted-foreground">{category.description}</p>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3">
            {category.games.map((game) => {
              const Icon = game.icon;
              return (
                <Link
                  key={game.label}
                  to={game.to}
                  {...("mode" in game ? { search: { mode: game.mode } } : {})}
                  aria-label={game.label}
                  className="group flex min-w-0 flex-col rounded-xl border border-border bg-card p-5 transition-colors hover:border-primary/50 hover:bg-accent/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                >
                  <div className="grid grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-3">
                    <span className="rounded-lg bg-primary/10 p-2 text-primary">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </span>
                    <h3 className="min-w-0 pt-1 text-base font-semibold leading-snug text-foreground">
                      {game.label}
                    </h3>
                    <ArrowUpRight
                      className="mt-1 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary"
                      aria-hidden="true"
                    />
                  </div>
                  <p className="mb-4 mt-3 text-sm leading-relaxed text-muted-foreground">
                    {game.description}
                  </p>
                  <div className="mt-auto flex flex-wrap gap-2 text-xs font-medium">
                    {game.board && (
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-primary/10 px-2 py-1 text-primary">
                        <Monitor className="h-3.5 w-3.5" aria-hidden="true" />
                        På tavlan
                      </span>
                    )}
                    {game.print && (
                      <span className="inline-flex items-center gap-1.5 rounded-md bg-muted px-2 py-1 text-muted-foreground">
                        <Printer className="h-3.5 w-3.5" aria-hidden="true" />
                        Utskrift
                      </span>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      ))}
    </nav>
  );
}
