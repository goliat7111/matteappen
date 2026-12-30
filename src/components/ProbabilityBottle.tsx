import { RandomizeButton } from "@/components/RandomizeButton";
import { useEffect, useMemo, useRef, useState } from "react";
import { Maximize, Minimize, RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  bottleHints,
  drawWeightedOption,
  drawWeightedOptions,
  randomBottleContents,
} from "@/lib/probability-bottle";

type BottleColor = {
  id: string;
  presetId: string;
  name: string;
  hex: string;
  count: number;
};

const COLOR_PRESETS = [
  { id: "red", name: "Röd", hex: "#ef4444" },
  { id: "yellow", name: "Gul", hex: "#eab308" },
  { id: "green", name: "Grön", hex: "#22c55e" },
  { id: "orange", name: "Orange", hex: "#f97316" },
  { id: "purple", name: "Lila", hex: "#a855f7" },
  { id: "pink", name: "Rosa", hex: "#ec4899" },
  { id: "brown", name: "Brun", hex: "#92400e" },
  { id: "black", name: "Svart", hex: "#171717" },
] as const;

const MAX_BOTTLE_COLORS = 5;

const INITIAL_COLORS: BottleColor[] = COLOR_PRESETS.slice(0, 3).map((preset, index) => ({
  ...preset,
  id: `color-${index + 1}`,
  presetId: preset.id,
  count: [5, 3, 2][index] ?? 1,
}));

const BOTTLE_SHAPE =
  "M82 74 H118 V101 C118 114 130 127 143 140 C165 163 178 193 178 224 V262 C178 275 169 286 170 302 C170 319 177 338 177 354 V447 C177 473 163 490 143 490 C130 490 123 482 116 471 C109 459 101 459 94 471 C87 482 80 490 67 490 C47 490 33 473 33 447 V354 C33 338 40 319 40 302 C41 286 32 275 32 262 V224 C32 193 45 163 67 140 C80 127 82 114 82 101 Z";

const percentageFormat = new Intl.NumberFormat("sv-SE", { maximumFractionDigits: 1 });
const percentage = (part: number, total: number) =>
  total === 0 ? "–" : `${percentageFormat.format((part / total) * 100)}%`;

function colorName(color: BottleColor, index: number) {
  return color.name.trim() || `Färg ${index + 1}`;
}

export function ProbabilityBottle() {
  const [colors, setColors] = useState(INITIAL_COLORS);
  const [history, setHistory] = useState<string[]>([]);
  const [trialMode, setTrialMode] = useState<"single" | "simulate">("single");
  const [simulationCount, setSimulationCount] = useState(100);
  const [showOutcomeShares, setShowOutcomeShares] = useState(false);
  const [showSimulationContents, setShowSimulationContents] = useState(true);
  const [experimentMode, setExperimentMode] = useState<"setup" | "hidden" | "presentation">(
    "setup",
  );
  const [showAnswer, setShowAnswer] = useState(false);
  const [hint, setHint] = useState<{ key: string; text: string } | null>(null);
  const [pendingDraws, setPendingDraws] = useState<string[] | null>(null);
  const [full, setFull] = useState(false);
  const [error, setError] = useState("");
  const [fullscreenError, setFullscreenError] = useState("");
  const containerRef = useRef<HTMLDivElement>(null);

  const totalBalls = colors.reduce((sum, color) => sum + color.count, 0);
  const locked = history.length > 0 || pendingDraws !== null;
  const isConcealedExperiment = experimentMode !== "setup";
  const hideUnseenColors = isConcealedExperiment && !showAnswer;
  const hideSimulationContents = trialMode === "simulate" && !showSimulationContents;
  const configurationDisabled = locked || hideSimulationContents;
  const outcomeCounts = useMemo(() => {
    const counts = new Map<string, number>();
    for (const id of history) counts.set(id, (counts.get(id) ?? 0) + 1);
    return counts;
  }, [history]);
  const observedColors = Array.from(outcomeCounts.keys());
  const summaryColors = hideUnseenColors
    ? colors.filter((color) => outcomeCounts.has(color.id))
    : colors;
  const latestColorId = history.at(-1) ?? null;
  const latestColor = colors.find((color) => color.id === latestColorId);
  const showOutcome = latestColor !== undefined && pendingDraws === null;

  useEffect(() => {
    if (!pendingDraws) return;
    const draws = pendingDraws;
    const timer = window.setTimeout(() => {
      setHistory((previous) => [...previous, ...draws]);
      setPendingDraws(null);
    }, 750);
    return () => window.clearTimeout(timer);
  }, [pendingDraws]);

  useEffect(() => {
    const onFullscreenChange = () => {
      setFull(document.fullscreenElement === containerRef.current);
    };
    document.addEventListener("fullscreenchange", onFullscreenChange);
    return () => document.removeEventListener("fullscreenchange", onFullscreenChange);
  }, []);

  function setColorCount(value: number) {
    setHint(null);
    const count = Math.max(2, Math.min(MAX_BOTTLE_COLORS, value));
    setColors((previous) => {
      if (count < previous.length) return previous.slice(0, count);
      const available = COLOR_PRESETS.filter(
        (preset) => !previous.some((color) => color.presetId === preset.id),
      );
      return [
        ...previous,
        ...available.slice(0, count - previous.length).map((preset, index) => ({
          ...preset,
          id: `color-${previous.length + index + 1}`,
          presetId: preset.id,
          count: 1,
        })),
      ];
    });
  }

  function updateColor(
    id: string,
    changes: Partial<Pick<BottleColor, "presetId" | "name" | "hex" | "count">>,
  ) {
    setHint(null);
    setColors((previous) =>
      previous.map((color) => (color.id === id ? { ...color, ...changes } : color)),
    );
  }

  function startDrawing(draw: () => string[]) {
    setError("");
    try {
      setPendingDraws(draw());
    } catch (caught) {
      if (caught instanceof RangeError) {
        setError(caught.message);
        return;
      }
      throw caught;
    }
  }

  function shakeBottle() {
    startDrawing(() => [drawWeightedOption(colors.map(({ id, count }) => ({ id, count })))]);
  }

  function simulateShakes() {
    startDrawing(() =>
      drawWeightedOptions(
        colors.map(({ id, count }) => ({ id, count })),
        simulationCount,
      ),
    );
  }

  function showHint() {
    const choices = bottleHints(colors).filter(
      (candidate) => (candidate.kind === "total" ? "total" : candidate.id) !== hint?.key,
    );
    const selected = choices[Math.floor(Math.random() * choices.length)];
    if (!selected) throw new Error("Kunde inte välja en ledtråd.");
    const unit = selected.count === 1 ? "kula" : "kulor";
    if (selected.kind === "total") {
      setHint({ key: "total", text: `Det finns totalt ${selected.count} ${unit} i flaskan.` });
    } else {
      const colorIndex = colors.findIndex((color) => color.id === selected.id);
      const color = colors[colorIndex];
      if (!color) throw new Error("Kunde inte hitta färgen för ledtråden.");
      setHint({
        key: selected.id,
        text: `Det finns ${selected.count} ${unit} med färgen ${colorName(color, colorIndex)}.`,
      });
    }
  }

  function startHiddenExperiment() {
    const contents = randomBottleContents(COLOR_PRESETS.map((color) => color.id));
    const nextColors = contents.map((entry, index) => {
      const preset = COLOR_PRESETS.find((color) => color.id === entry.id);
      if (!preset) throw new Error("Kunde inte hitta den slumpade färgen.");
      return { ...preset, id: `color-${index + 1}`, presetId: preset.id, count: entry.count };
    });
    setColors(nextColors);
    setHistory([]);
    setShowAnswer(false);
    setHint(null);
    setError("");
    setExperimentMode("hidden");
  }

  function prepareOwnBottle() {
    if (experimentMode === "hidden") setColors(INITIAL_COLORS);
    setHistory([]);
    setShowAnswer(false);
    setHint(null);
    setError("");
    setExperimentMode("setup");
  }

  async function toggleFullscreen() {
    const container = containerRef.current;
    if (!container) return;
    setFullscreenError("");
    try {
      if (document.fullscreenElement === container) {
        await document.exitFullscreen();
      } else {
        await container.requestFullscreen();
      }
    } catch {
      setFullscreenError("Helskärm kunde inte startas i den här webbläsaren.");
    }
  }

  return (
    <div
      ref={containerRef}
      data-probability-bottle
      className={
        full
          ? "fixed inset-0 z-50 overflow-y-auto bg-background p-4 sm:p-8"
          : "rounded-lg border bg-card p-4 sm:p-6"
      }
    >
      <header
        className={
          full
            ? "sticky top-0 z-10 -mx-4 mb-6 flex flex-wrap items-center justify-between gap-3 bg-background px-4 py-3 sm:-mx-8 sm:px-8"
            : "mb-6 flex flex-wrap items-center justify-between gap-3"
        }
      >
        <div>
          <h2 className="font-display text-2xl font-semibold">Flaskexperiment</h2>
          <p className="mt-1 text-sm text-muted-foreground">
            Skaka flaskan och jämför resultaten med andelarna i flaskan.
          </p>
        </div>
        <div className="flex items-center gap-2">
          {full && (
            <RandomizeButton
              label={isConcealedExperiment ? "Slumpa nytt dolt försök" : "Slumpa dolt innehåll"}
              disabled={pendingDraws !== null}
              onClick={startHiddenExperiment}
            />
          )}
          <Button
            type="button"
            variant="outline"
            className="mode-toggle-button"
            onClick={toggleFullscreen}
          >
            {full ? <Minimize /> : <Maximize />}
            {full ? "Stäng helskärm" : "Helskärm för smartboard"}
          </Button>
        </div>
      </header>

      <div className="mb-6 grid grid-cols-2 gap-2" role="group" aria-label="Skakläge">
        <Button
          type="button"
          size="sm"
          variant={trialMode === "single" ? "default" : "outline"}
          aria-pressed={trialMode === "single"}
          disabled={pendingDraws !== null}
          onClick={() => setTrialMode("single")}
        >
          1.a Skaka en i taget
        </Button>
        <Button
          type="button"
          size="sm"
          variant={trialMode === "simulate" ? "default" : "outline"}
          aria-pressed={trialMode === "simulate"}
          disabled={pendingDraws !== null}
          onClick={() => setTrialMode("simulate")}
        >
          1.b Simulera skakningar
        </Button>
      </div>

      <div className="mb-6 flex flex-wrap items-center gap-2">
        {!full && (
          <RandomizeButton
            label={isConcealedExperiment ? "Slumpa nytt dolt försök" : "Slumpa dolt innehåll"}
            disabled={pendingDraws !== null}
            onClick={startHiddenExperiment}
          />
        )}
        {experimentMode === "setup" ? (
          <Button
            type="button"
            variant="outline"
            disabled={locked || totalBalls === 0}
            onClick={() => {
              setShowAnswer(false);
              setHint(null);
              setExperimentMode("presentation");
            }}
          >
            Starta förevisning
          </Button>
        ) : (
          <>
            <Button
              type="button"
              variant="outline"
              className="mode-toggle-button"
              disabled={history.length === 0 || pendingDraws !== null}
              onClick={() => setShowAnswer((previous) => !previous)}
            >
              {showAnswer ? "Dölj facit" : "Visa facit"}
            </Button>
            <Button
              type="button"
              variant="outline"
              disabled={pendingDraws !== null}
              onClick={prepareOwnBottle}
            >
              Avsluta och förbered egen flaska
            </Button>
          </>
        )}
      </div>
      {isConcealedExperiment && (
        <p className="mb-4 text-sm text-muted-foreground" aria-live="polite">
          {experimentMode === "hidden" ? "Dolt slumpat innehåll." : "Förevisning av egen flaska."}{" "}
          Färger visas när de dras.
        </p>
      )}

      <div
        className={
          full || isConcealedExperiment
            ? "grid gap-6"
            : "grid gap-6 xl:grid-cols-[minmax(17rem,0.8fr)_minmax(0,1.4fr)]"
        }
      >
        {!full && !isConcealedExperiment && (
          <section
            className="rounded-xl border bg-background p-4"
            aria-labelledby="bottle-setup-title"
          >
            <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
              <h3 id="bottle-setup-title" className="font-semibold">
                Flaskans innehåll
              </h3>
              <label className="flex items-center gap-2 text-sm">
                Färger
                <select
                  aria-label="Antal färger"
                  className="h-9 rounded-md border border-input bg-background px-2"
                  value={colors.length}
                  disabled={configurationDisabled}
                  onChange={(event) => setColorCount(Number(event.currentTarget.value))}
                >
                  {COLOR_PRESETS.slice(1, MAX_BOTTLE_COLORS).map((_, index) => (
                    <option key={index + 2} value={index + 2}>
                      {index + 2}
                    </option>
                  ))}
                </select>
              </label>
            </div>

            <div className="grid grid-cols-[minmax(0,1fr)_6rem] gap-x-3 gap-y-2">
              <span className="text-xs font-medium text-muted-foreground">Kulans färg</span>
              <span className="text-xs font-medium text-muted-foreground">Antal kulor</span>
              {colors.map((color, index) => (
                <div key={color.id} className="contents">
                  <label className="flex min-w-0 items-center gap-2">
                    <span
                      className="size-5 shrink-0 rounded-full border border-foreground/20"
                      style={{ backgroundColor: color.hex }}
                      aria-hidden="true"
                    />
                    <select
                      aria-label={`Färg ${index + 1}`}
                      className="h-9 min-w-0 w-full rounded-md border border-input bg-background px-2 text-sm"
                      value={color.presetId}
                      disabled={configurationDisabled}
                      onChange={(event) => {
                        const preset = COLOR_PRESETS.find(
                          (candidate) => candidate.id === event.currentTarget.value,
                        );
                        if (preset) {
                          updateColor(color.id, {
                            presetId: preset.id,
                            name: preset.name,
                            hex: preset.hex,
                          });
                        }
                      }}
                    >
                      {COLOR_PRESETS.map((preset) => (
                        <option
                          key={preset.id}
                          value={preset.id}
                          disabled={colors.some(
                            (other) => other.id !== color.id && other.presetId === preset.id,
                          )}
                        >
                          {preset.name}
                        </option>
                      ))}
                    </select>
                  </label>
                  {hideSimulationContents ? (
                    <span className="flex h-9 items-center justify-center text-sm text-muted-foreground">
                      Dolt
                    </span>
                  ) : (
                    <input
                      type="number"
                      min={0}
                      max={999}
                      step={1}
                      aria-label={`Antal ${colorName(color, index)} kulor`}
                      className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                      value={color.count}
                      disabled={locked}
                      onChange={(event) => {
                        const value = Number(event.currentTarget.value);
                        updateColor(color.id, {
                          count: Number.isFinite(value)
                            ? Math.max(0, Math.min(999, Math.floor(value)))
                            : 0,
                        });
                      }}
                    />
                  )}
                </div>
              ))}
            </div>
            <p className="mt-4 text-sm text-muted-foreground" aria-live="polite">
              {hideSimulationContents
                ? "Antalet kulor i flaskan är dolt."
                : `Totalt ${totalBalls} ${totalBalls === 1 ? "kula" : "kulor"} i flaskan.`}
            </p>
            {locked && (
              <p className="mt-2 text-xs text-muted-foreground">
                Återställ försöket om du vill ändra innehållet.
              </p>
            )}
          </section>
        )}

        <section className="min-w-0 rounded-xl border bg-background p-4 sm:p-5">
          <div className="grid items-center gap-5 md:grid-cols-[18rem_minmax(0,1fr)]">
            <div className="flex flex-col items-center">
              <div className="relative flex items-center justify-center gap-2">
                {showOutcome && (
                  <svg
                    viewBox="0 0 280 288"
                    className="pointer-events-none absolute left-1/2 top-1/2 z-0 h-72 w-[280px] -translate-x-1/2 -translate-y-1/2"
                    aria-hidden="true"
                  >
                    <line
                      x1="92"
                      y1="255"
                      x2="161"
                      y2="107"
                      stroke="#64748b"
                      strokeWidth="1.25"
                      strokeDasharray="3 4"
                    />
                    <line
                      x1="92"
                      y1="282"
                      x2="161"
                      y2="201"
                      stroke="#64748b"
                      strokeWidth="1.25"
                      strokeDasharray="3 4"
                    />
                  </svg>
                )}
                <svg
                  viewBox="0 0 200 500"
                  role="img"
                  aria-label={
                    showOutcome && latestColor
                      ? `Flaska. Senaste kulan är ${latestColor.name}.`
                      : full || hideSimulationContents || isConcealedExperiment
                        ? "Flaska med dolt innehåll."
                        : `Flaska med ${totalBalls} kulor i ${colors.length} färger.`
                  }
                  className={`relative z-10 h-72 w-32${pendingDraws !== null ? " probability-bottle-shaking" : ""}${history.length > 0 ? " probability-bottle-inverted" : ""}`}
                >
                  <path
                    d={BOTTLE_SHAPE}
                    fill="#b9eaff"
                    fillOpacity="1"
                    stroke="#14212b"
                    strokeWidth="5"
                  />
                  <path
                    d="M37 263 C76 272 134 272 173 263 M40 365 C78 376 132 376 170 365"
                    fill="none"
                    stroke="#14212b"
                    strokeWidth="7"
                  />
                  <path d="M82 75 H118 M81 82 H119" fill="none" stroke="#14212b" strokeWidth="5" />
                  <path d="M86 89 H114" fill="none" stroke="#8bd5f7" strokeWidth="3" />
                  <path
                    d="M53 19 Q53 11 62 11 H138 Q147 11 147 19 V48 Q147 57 138 57 H62 Q53 57 53 48 Z"
                    fill="#0878f9"
                    stroke="#14212b"
                    strokeWidth="4"
                  />
                  {[67, 83, 99, 115, 131].map((x) => (
                    <rect key={x} x={x} y="19" width="8" height="30" rx="4" fill="#0951ae" />
                  ))}
                  {showOutcome && latestColor && (
                    <>
                      <circle
                        cx="100"
                        cy="34"
                        r="12"
                        fill="#14212b"
                        stroke="#9fe2ff"
                        strokeWidth="2"
                      />
                      <circle
                        cx="100"
                        cy="34"
                        r="10"
                        fill={latestColor.hex}
                        stroke="white"
                        strokeWidth="1.5"
                      />
                    </>
                  )}
                  <path
                    d="M65 64 Q100 68 135 64"
                    fill="none"
                    stroke="#9fe2ff"
                    strokeWidth="12"
                    strokeLinecap="round"
                  />
                </svg>
                {showOutcome && latestColor && (
                  <div className="relative z-10 flex flex-col items-center gap-1">
                    <span className="text-center text-xs font-medium text-muted-foreground">
                      Förstorad kork
                    </span>
                    <svg
                      viewBox="0 0 120 120"
                      role="img"
                      aria-label={
                        latestColor
                          ? `Förstorad kork med ${latestColor.name} kula i hålet.`
                          : "Förstorad, sluten kork."
                      }
                      className="h-36 w-36"
                    >
                      <circle
                        cx="60"
                        cy="60"
                        r="56"
                        fill="#e4f7ff"
                        stroke="#14212b"
                        strokeWidth="3"
                      />
                      <rect
                        x="12"
                        y="37"
                        width="96"
                        height="46"
                        rx="14"
                        fill="#0878f9"
                        stroke="#14212b"
                        strokeWidth="3"
                      />
                      {[25, 41, 57, 73, 89].map((x) => (
                        <rect key={x} x={x} y="45" width="8" height="30" rx="4" fill="#0951ae" />
                      ))}
                      {latestColor && (
                        <>
                          <circle
                            cx="60"
                            cy="60"
                            r="22"
                            fill="#14212b"
                            stroke="#9fe2ff"
                            strokeWidth="3"
                          />
                          <circle
                            cx="60"
                            cy="60"
                            r="18"
                            fill={latestColor.hex}
                            stroke="white"
                            strokeWidth="2"
                          />
                        </>
                      )}
                    </svg>
                  </div>
                )}
              </div>
              <p className="mt-2 min-h-7 text-center text-lg font-bold" aria-live="polite">
                {pendingDraws !== null ? (
                  trialMode === "simulate" ? (
                    `Simulerar ${pendingDraws.length} skakningar…`
                  ) : (
                    "Flaskan skakas…"
                  )
                ) : latestColor ? (
                  <>
                    <span
                      className="mr-2 inline-block size-4 rounded-full border border-foreground/20 align-middle"
                      style={{ backgroundColor: latestColor.hex }}
                      aria-hidden="true"
                    />
                    Utfall {history.length}: {latestColor.name}
                  </>
                ) : (
                  "Redo att skaka"
                )}
              </p>
            </div>

            <div className="min-w-0 space-y-4">
              <p className="text-sm text-muted-foreground">
                {trialMode === "single"
                  ? "Varje skakning ger en kula. Färger med fler kulor har större chans att visas."
                  : "Välj hur många skakningar som ska simuleras. Resultaten läggs till sammanställningen direkt efter skakningen."}
              </p>
              <div className="flex flex-wrap items-end gap-2">
                {trialMode === "single" ? (
                  <Button
                    type="button"
                    size="lg"
                    disabled={totalBalls === 0 || pendingDraws !== null}
                    onClick={shakeBottle}
                  >
                    {pendingDraws !== null ? "Skakar…" : "Skaka flaskan"}
                  </Button>
                ) : (
                  <>
                    <label className="flex flex-col gap-1 text-sm font-medium">
                      Antal skakningar (1–1 000)
                      <input
                        type="number"
                        min={1}
                        max={1000}
                        step={1}
                        aria-label="Antal skakningar att simulera"
                        className="h-10 w-36 rounded-md border border-input bg-background px-3 text-base"
                        value={simulationCount}
                        disabled={pendingDraws !== null}
                        onChange={(event) => {
                          const value = Number(event.currentTarget.value);
                          setSimulationCount(
                            Number.isFinite(value)
                              ? Math.max(1, Math.min(1000, Math.floor(value || 1)))
                              : 1,
                          );
                        }}
                      />
                    </label>
                    <Button
                      type="button"
                      size="lg"
                      disabled={totalBalls === 0 || pendingDraws !== null}
                      onClick={simulateShakes}
                    >
                      {pendingDraws !== null
                        ? "Simulerar…"
                        : `Simulera ${simulationCount} skakningar`}
                    </Button>
                  </>
                )}
                <label className="flex h-10 items-center gap-2 px-2 text-sm">
                  <input
                    type="checkbox"
                    className="size-4 accent-primary"
                    checked={showOutcomeShares}
                    disabled={pendingDraws !== null}
                    onChange={(event) => setShowOutcomeShares(event.currentTarget.checked)}
                  />
                  Visa andelar av utfallen
                </label>
                {trialMode === "simulate" && !isConcealedExperiment && (
                  <label className="flex h-10 items-center gap-2 px-2 text-sm">
                    <input
                      type="checkbox"
                      className="size-4 accent-primary"
                      checked={showSimulationContents}
                      disabled={pendingDraws !== null}
                      onChange={(event) => setShowSimulationContents(event.currentTarget.checked)}
                    />
                    Visa flaskans innehåll
                  </label>
                )}
                <Button
                  type="button"
                  variant="outline"
                  disabled={totalBalls === 0 || pendingDraws !== null}
                  onClick={showHint}
                >
                  {hint ? "Ny ledtråd" : "Visa ledtråd"}
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  disabled={history.length === 0 || pendingDraws !== null}
                  onClick={() => {
                    setHistory([]);
                    setShowAnswer(false);
                    setHint(null);
                  }}
                >
                  <RotateCcw />
                  Nollställ resultat
                </Button>
              </div>
              {hint && (
                <p className="text-sm font-medium" aria-live="polite">
                  Ledtråd: {hint.text}
                </p>
              )}
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
              {fullscreenError && (
                <p role="alert" className="text-sm text-destructive">
                  {fullscreenError}
                </p>
              )}
            </div>
          </div>

          {isConcealedExperiment && showAnswer && (
            <div className="mt-5">
              <h3 className="mb-2 font-semibold">Facit: flaskans innehåll</h3>
              <ul className="space-y-1">
                {colors.map((color, index) => (
                  <li key={color.id}>
                    <span
                      className="mr-2 inline-block size-3 rounded-full align-middle"
                      style={{ backgroundColor: color.hex }}
                      aria-hidden="true"
                    />
                    {colorName(color, index)}: {color.count}
                  </li>
                ))}
              </ul>
              <p className="mt-2 text-sm">Totalt {totalBalls} kulor.</p>
            </div>
          )}

          <div className="mt-5 overflow-x-auto">
            <h3 className="mb-2 font-semibold">
              Sammanställning
              <span className="ml-2 text-sm font-normal text-muted-foreground">
                {history.length} {history.length === 1 ? "skakning" : "skakningar"}
              </span>
            </h3>
            <table className="w-full min-w-[32rem] table-fixed border-collapse text-left text-sm">
              <thead>
                <tr className="border-b text-xs text-muted-foreground">
                  <th scope="col" className="px-2 py-2 font-medium">
                    Färg
                  </th>
                  <th scope="col" className="px-2 py-2 font-medium">
                    Utfall
                  </th>
                  {showOutcomeShares && (
                    <>
                      <th scope="col" className="px-2 py-2 font-medium">
                        Summa utfall
                      </th>
                      <th scope="col" className="px-2 py-2 font-medium">
                        Andel (bråk)
                      </th>
                      <th scope="col" className="px-2 py-2 font-medium">
                        Andel (procent)
                      </th>
                    </>
                  )}
                </tr>
              </thead>
              <tbody>
                {summaryColors.map((color) => {
                  const outcomes = outcomeCounts.get(color.id) ?? 0;
                  return (
                    <tr key={color.id} className="border-b last:border-0">
                      <th scope="row" className="whitespace-nowrap px-2 py-2 font-medium">
                        <span
                          className="mr-2 inline-block size-3 rounded-full align-middle"
                          style={{ backgroundColor: color.hex }}
                          aria-hidden="true"
                        />
                        {colorName(color, colors.indexOf(color))}
                      </th>
                      <td className="px-2 py-2">{outcomes}</td>
                      {showOutcomeShares && (
                        <>
                          <td className="px-2 py-2">{history.length}</td>
                          <td className="px-2 py-2">
                            {outcomes}/{history.length}
                          </td>
                          <td className="px-2 py-2">{percentage(outcomes, history.length)}</td>
                        </>
                      )}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="mt-5 overflow-x-auto">
            <h3 className="mb-2 font-semibold">Så växer tabellen fram</h3>
            <table
              aria-label="Så växer tabellen fram"
              className="w-full min-w-[32rem] border-collapse text-left text-sm"
            >
              <thead>
                <tr className="border-b-2 border-foreground/70 text-[length:calc(0.75rem+4pt)] text-foreground/80">
                  <th scope="col" className="px-2 py-2 font-medium">
                    Färg
                  </th>
                  <th scope="col" className="px-2 py-2 font-medium">
                    Utfall (färg)
                  </th>
                  <th scope="col" className="px-2 py-2 font-medium">
                    Summa utfall
                  </th>
                </tr>
              </thead>
              <tbody>
                {Array.from({ length: MAX_BOTTLE_COLORS }, (_, index) => {
                  const id = observedColors[index];
                  const color = colors.find((entry) => entry.id === id);
                  return (
                    <tr key={index} className="h-10 border-b last:border-0">
                      <td className="whitespace-nowrap px-2 py-2 font-medium">
                        {color && (
                          <>
                            <span
                              className="mr-2 inline-block size-3 rounded-full align-middle"
                              style={{ backgroundColor: color.hex }}
                              aria-hidden="true"
                            />
                            {colorName(color, colors.indexOf(color))}
                          </>
                        )}
                      </td>
                      <td className="px-2 py-2">
                        {id === undefined ? null : outcomeCounts.get(id)}
                      </td>
                      <td className="px-2 py-2">{id === undefined ? null : history.length}</td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          {trialMode === "single" && (
            <div className="mt-5">
              <h3 className="mb-2 font-semibold">Resultat i ordning</h3>
              {history.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Resultaten visas här efter varje skakning.
                </p>
              ) : (
                <ol
                  aria-label="Resultat i ordning"
                  className="flex max-h-36 flex-wrap gap-2 overflow-y-auto rounded-lg border p-3"
                >
                  {history.map((id, index) => {
                    const color = colors.find((entry) => entry.id === id);
                    if (!color) return null;
                    return (
                      <li
                        key={`${id}-${index}`}
                        className="flex items-center gap-1.5 rounded-full bg-muted px-2.5 py-1 text-sm"
                      >
                        <span className="font-medium text-muted-foreground">{index + 1}.</span>
                        <span
                          className="size-3 rounded-full"
                          style={{ backgroundColor: color.hex }}
                          aria-hidden="true"
                        />
                        {colorName(color, colors.indexOf(color))}
                      </li>
                    );
                  })}
                </ol>
              )}
            </div>
          )}
        </section>
      </div>
    </div>
  );
}
