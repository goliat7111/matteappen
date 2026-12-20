import { Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { Button } from "@/components/ui/button";
import { compareGameNames, searchGames } from "@/lib/game-sort";
import {
  Anchor,
  ArrowUpRight,
  Box,
  ChevronDown,
  ChevronsDownUp,
  ChevronsUpDown,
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
        to: "/bingobrickor",
        label: "Bingobrickor",
        icon: Grid2X2,
        description: "Skapa sex bingobrickor med egna ord, begrepp, glosor eller korta meningar.",
        board: false,
        print: true,
      },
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

export type GameFilter = "all" | "print" | "board";

function matchesFilter(game: { board: boolean; print: boolean }, filter: GameFilter) {
  return filter === "all" || game[filter];
}

export function GameQuickNavigation({
  filter,
  onFilterChange,
}: {
  filter: GameFilter;
  onFilterChange: (filter: GameFilter) => void;
}) {
  const navigate = useNavigate();
  const [ready, setReady] = useState(false);
  const [query, setQuery] = useState("");
  useEffect(() => setReady(true), []);
  const selectClass =
    "mt-1 h-11 w-full min-w-0 rounded-lg border border-input bg-background px-3 text-sm text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring";
  const alphabeticalGames = categories
    .flatMap((category) =>
      category.games
        .filter((game) => matchesFilter(game, filter))
        .map((game) => ({
          label: game.label,
          to: game.to,
          search: "mode" in game ? { mode: game.mode } : {},
        })),
    )
    .sort((a, b) => compareGameNames(a.label, b.label));
  const searchResults = searchGames(alphabeticalGames, query);

  return (
    <div className="grid w-full min-w-0 items-start gap-3 sm:grid-cols-2 lg:w-auto lg:grid-cols-[200px_200px_200px]">
      <label className="min-w-0 text-sm font-medium text-foreground">
        Visa övningar
        <select
          className={selectClass}
          disabled={!ready}
          value={filter}
          onChange={(event) => {
            const value = event.currentTarget.value;
            if (value === "all" || value === "print" || value === "board") {
              onFilterChange(value);
            }
          }}
        >
          <option value="all">Alla övningar</option>
          <option value="print">Utskrivbara övningar</option>
          <option value="board">På tavlan</option>
        </select>
      </label>
      <label className="min-w-0 text-sm font-medium text-foreground">
        Välj spel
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
      <div className="min-w-0 text-sm font-medium text-foreground">
        <label htmlFor="game-search">Sök spel</label>
        <input
          id="game-search"
          type="search"
          className={selectClass}
          placeholder="Skriv ett spelnamn"
          value={query}
          onChange={(event) => setQuery(event.currentTarget.value)}
          aria-controls="game-search-results"
        />
        <div id="game-search-results" aria-live="polite">
          {query.trim() &&
            (searchResults.length > 0 ? (
              <ul
                aria-label="Sökförslag"
                className="mt-1 max-h-60 overflow-y-auto rounded-lg border border-border bg-card"
              >
                {searchResults.map((game) => (
                  <li key={game.label}>
                    <Link
                      to={game.to}
                      search={game.search}
                      className="block px-3 py-2 hover:bg-accent focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
                    >
                      {game.label}
                    </Link>
                  </li>
                ))}
              </ul>
            ) : (
              <p className="mt-2 text-muted-foreground">Inga spel matchar sökningen.</p>
            ))}
        </div>
      </div>
    </div>
  );
}

export function GamePicker({ filter }: { filter: GameFilter }) {
  const [openCategories, setOpenCategories] = useState<string[]>([]);
  const expandAllRef = useRef<HTMLButtonElement>(null);
  const visibleCategories = categories
    .map((category) => ({
      ...category,
      games: category.games.filter((game) => matchesFilter(game, filter)),
    }))
    .filter((category) => category.games.length > 0);

  return (
    <nav aria-label="Välj mattespel" className="no-print space-y-4">
      <div className="rounded-xl border border-border bg-muted/40 p-4 text-sm text-muted-foreground">
        <div className="flex flex-wrap items-start justify-between gap-3">
          <div>
            <p className="font-semibold text-foreground">Hitta ett spel för lektionen</p>
            <p className="mt-1">
              Öppna en kategori för att läsa om spelen och välja vad eleverna ska träna.
            </p>
          </div>
          <Button
            ref={expandAllRef}
            type="button"
            variant="outline"
            onClick={() => setOpenCategories(visibleCategories.map((category) => category.id))}
          >
            <ChevronsUpDown aria-hidden="true" />
            Fäll ut alla
          </Button>
        </div>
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
      <div className="grid items-start gap-4 md:grid-cols-2">
        {visibleCategories.map((category) => (
          <section key={category.id} aria-labelledby={`games-${category.id}`}>
            <details
              className="group rounded-xl border border-border bg-card"
              open={openCategories.includes(category.id)}
              onToggle={(event) => {
                const isOpen = event.currentTarget.open;
                setOpenCategories((current) => {
                  if (current.includes(category.id) === isOpen) return current;
                  return isOpen
                    ? [...current, category.id]
                    : current.filter((id) => id !== category.id);
                });
              }}
            >
              <summary className="flex cursor-pointer list-none items-start justify-between gap-4 rounded-xl p-4 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring [&::-webkit-details-marker]:hidden">
                <div className="min-w-0">
                  <h2
                    id={`games-${category.id}`}
                    tabIndex={-1}
                    className="scroll-mt-6 font-display text-xl font-semibold text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                  >
                    {category.label}
                  </h2>
                  <p className="mt-1 text-sm text-muted-foreground">{category.description}</p>
                  <p className="mt-2 text-sm text-foreground group-open:hidden">
                    {category.games
                      .map((game) => game.label)
                      .sort(compareGameNames)
                      .join(" · ")}
                  </p>
                </div>
                <ChevronDown
                  className="mt-1 h-5 w-5 shrink-0 text-muted-foreground transition-transform group-open:rotate-180"
                  aria-hidden="true"
                />
              </summary>
              <div className="grid grid-cols-1 gap-2 px-4 pb-4">
                {category.games.map((game) => {
                  const Icon = game.icon;
                  return (
                    <Link
                      key={game.label}
                      to={game.to}
                      {...("mode" in game ? { search: { mode: game.mode } } : {})}
                      aria-label={game.label}
                      className="group grid min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-start gap-2 rounded-xl border border-border bg-card p-3 transition-colors hover:border-primary/50 hover:bg-accent/40 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-ring"
                    >
                      <span className="rounded-lg bg-primary/10 p-1.5 text-primary">
                        <Icon className="h-4 w-4" aria-hidden="true" />
                      </span>
                      <div className="min-w-0">
                        <div className="flex flex-wrap items-center gap-x-2 gap-y-1">
                          <h3 className="text-base font-semibold leading-snug text-foreground">
                            {game.label}
                          </h3>
                          {game.board && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-primary/10 px-1.5 py-0.5 text-xs font-medium text-primary">
                              <Monitor className="h-3 w-3" aria-hidden="true" />
                              På tavlan
                            </span>
                          )}
                          {game.print && (
                            <span className="inline-flex items-center gap-1 rounded-md bg-muted px-1.5 py-0.5 text-xs font-medium text-muted-foreground">
                              <Printer className="h-3 w-3" aria-hidden="true" />
                              Utskrift
                            </span>
                          )}
                        </div>
                        <p className="mt-1 text-sm leading-snug text-muted-foreground">
                          {game.description}
                        </p>
                      </div>
                      <ArrowUpRight
                        className="mt-1 h-4 w-4 shrink-0 text-muted-foreground group-hover:text-primary"
                        aria-hidden="true"
                      />
                    </Link>
                  );
                })}
              </div>
            </details>
          </section>
        ))}
      </div>
      {visibleCategories.some((category) => openCategories.includes(category.id)) && (
        <Button
          type="button"
          className="fixed bottom-24 right-6 z-50 shadow-md"
          onClick={() => {
            setOpenCategories([]);
            expandAllRef.current?.focus({ preventScroll: true });
          }}
        >
          <ChevronsDownUp aria-hidden="true" />
          Fäll ihop alla
        </Button>
      )}
    </nav>
  );
}
