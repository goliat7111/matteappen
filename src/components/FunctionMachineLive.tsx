import { useCallback, useEffect, useMemo, useState, type FormEvent } from "react";
import { Delete, Eye, EyeOff, Maximize, Minimize, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { FunctionFormula } from "@/components/FunctionFormula";
import { checkFunctionGuess } from "@/lib/function-guess";
import machineImage from "@/assets/funktionsmaskin.png.asset.json";
import {
  makeSheet,
  recordLiveTry,
  applyRule,
  formatLive,
  formatNumber,
  hasAtMostOneDecimal,
  isCorrectLiveGuess,
  ruleFormula,
  STAGES,
  type Rule,
  type Stage,
  type LiveTry,
} from "@/lib/funktionsmaskinen";

/** Maskinen som läraren kör inför klassen: stoppa in tal, se vad som kommer ut, avslöja regeln. */
const KEYS = ["7", "8", "9", "4", "5", "6", "1", "2", "3", "\u2212", "0", ","] as const;
const FUNCTION_KEYS = [
  "7",
  "8",
  "9",
  "x",
  "y",
  "=",
  "4",
  "5",
  "6",
  "+",
  "−",
  "·",
  "1",
  "2",
  "3",
  "/",
  "(",
  ")",
  "0",
  ",",
  "²",
] as const;

export function GuessInfo({ label, text }: { label: string; text: string }) {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <button
          type="button"
          aria-label={label}
          className="inline-flex size-7 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
        >
          <span className="flex size-3.5 items-center justify-center rounded-full bg-info font-serif text-[10px] font-bold leading-none text-sheet-paper">
            i
          </span>
        </button>
      </PopoverTrigger>
      <PopoverContent className="z-[60] text-sm text-center">{text}</PopoverContent>
    </Popover>
  );
}

function appendKey(value: string, key: string): string {
  if (key === "\u2212") return value.startsWith("\u2212") ? value.slice(1) : `\u2212${value}`;
  if (key === "," && value.includes(",")) return value;
  return value.length >= 8 ? value : value + key;
}

export function FunctionMachineLive({
  stage,
  setStage,
  challenge,
  setChallenge,
  customRules,
  useCustomRules = false,
}: {
  stage: Stage;
  setStage: (s: Stage) => void;
  challenge: boolean;
  setChallenge: (value: boolean) => void;
  customRules?: readonly Rule[];
  useCustomRules?: boolean;
}) {
  const [full, setFull] = useState(false);
  const formula = stage === "7-9" || useCustomRules;
  const [seed, setSeed] = useState(1);
  const [tries, setTries] = useState<LiveTry[]>([]);
  const [value, setValue] = useState("");
  const [guessFirst, setGuessFirst] = useState(false);
  const [guess, setGuess] = useState("");
  const [guessCorrect, setGuessCorrect] = useState(false);
  const [guessError, setGuessError] = useState("");
  const [proposedFunction, setProposedFunction] = useState("");
  const [functionFeedback, setFunctionFeedback] = useState("");
  const [showFunctionKeys, setShowFunctionKeys] = useState(false);
  const [showGuessKeys, setShowGuessKeys] = useState(false);
  const [revealed, setRevealed] = useState(false);
  const [error, setError] = useState("");

  const resetGuess = useCallback(() => {
    setGuess("");
    setGuessCorrect(false);
    setGuessError("");
  }, []);
  const reset = useCallback(() => {
    setTries([]);
    setRevealed(false);
    setValue("");
    setError("");
    setProposedFunction("");
    resetGuess();
  }, [resetGuess]);
  const newMachine = useCallback(() => {
    setSeed(1 + Math.floor(Math.random() * 1_000_000_000));
    reset();
  }, [reset]);
  useEffect(newMachine, [stage, challenge, newMachine]);
  useEffect(() => {
    setTries([]);
    setRevealed(false);
    setValue("");
    setError("");
    setGuess("");
    setGuessCorrect(false);
    setGuessError("");
    setProposedFunction("");
  }, [customRules]);

  // Helskärm för smartboard: sidan täcker skärmen och webbläsarens helskärm slås på om det går.
  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setFull(false);
    };
    document.addEventListener("fullscreenchange", onChange);
    return () => document.removeEventListener("fullscreenchange", onChange);
  }, []);
  function toggleFull() {
    if (full) {
      setFull(false);
      if (document.fullscreenElement) void document.exitFullscreen().catch(() => {});
    } else {
      setFull(true);
      void document.documentElement.requestFullscreen?.().catch(() => {});
    }
  }
  const rule = useMemo(() => {
    if (useCustomRules) {
      if (!customRules?.length) return undefined;
      return customRules[Math.abs(seed) % customRules.length];
    }
    return makeSheet(stage, "rule", 1, seed, [], challenge)[0]?.rule;
  }, [customRules, seed, stage, useCustomRules, challenge]);
  const last = tries[tries.length - 1];
  const waiting = last !== undefined && !last.shown;
  useEffect(() => {
    setFunctionFeedback("");
  }, [proposedFunction, rule]);

  function submitFunctionGuess() {
    if (!rule) return;
    const result = checkFunctionGuess(proposedFunction, rule);
    setFunctionFeedback(
      result === "correct"
        ? "Rätt funktion!"
        : result === "incorrect"
          ? "Funktionen stämmer inte. Försök igen!"
          : "Skriv en funktion med x, till exempel y = 2x + 3. Använd +, −, ·, /, parenteser eller ²; dela bara med tal som inte är 0.",
    );
  }

  function insert(e: FormEvent) {
    e.preventDefault();
    if (!rule || waiting) return;
    const input = Number(value.trim().replace(",", ".").replace("\u2212", "-"));
    if (value.trim() === "" || !Number.isFinite(input)) {
      setError("Skriv ett tal, till exempel 4.");
      return;
    }
    if (!hasAtMostOneDecimal(applyRule(rule, input))) {
      setError("Resultatet får ha högst en decimal. Välj ett annat intal.");
      return;
    }
    setError("");
    setTries((cur) => recordLiveTry(cur, rule, input, guessFirst));
    setValue("");
    resetGuess();
  }
  const showLast = () => {
    setTries((cur) => cur.map((t) => ({ ...t, shown: true })));
    resetGuess();
  };

  function submitGuess(e: FormEvent) {
    e.preventDefault();
    if (!waiting || !last) return;
    const number = Number(guess.trim().replace(",", ".").replace("\u2212", "-"));
    if (guess.trim() === "" || !Number.isFinite(number)) {
      setGuessError("Skriv ett tal, till exempel 4.");
      return;
    }
    setGuessError("");
    if (isCorrectLiveGuess(number, last.output)) {
      setTries((cur) => cur.map((t) => ({ ...t, shown: true })));
      setGuessCorrect(true);
    } else {
      setGuess("");
    }
  }

  return (
    <div
      data-live-machine
      data-full={full}
      className={
        full
          ? "fixed inset-0 z-50 space-y-8 overflow-auto bg-card p-6 sm:p-10"
          : "w-full space-y-6 rounded-lg border bg-card p-4 sm:p-8"
      }
    >
      <div className="flex flex-wrap items-center gap-3">
        {full && (
          <div className="flex items-center gap-2" role="group" aria-label="Stadium">
            {STAGES.map((s) => (
              <Button
                key={s}
                size="lg"
                variant={stage === s ? "default" : "outline"}
                aria-pressed={stage === s}
                onClick={() => setStage(s)}
              >
                Åk {s.replace("-", "–")}
              </Button>
            ))}
          </div>
        )}
        {full && stage === "4-6" && !useCustomRules && (
          <Button
            type="button"
            variant={challenge ? "default" : "outline"}
            className="mode-toggle-button"
            onClick={() => setChallenge(!challenge)}
          >
            {challenge ? "Vanlig subtraktion" : "Utmaning: baklänges-subtraktion"}
          </Button>
        )}
        <Button
          className="randomize-button"
          variant="secondary"
          disabled={!rule}
          onClick={newMachine}
        >
          <Shuffle />
          Ny maskin
        </Button>
        <Button
          className="mode-toggle-button"
          variant="outline"
          disabled={!rule}
          onClick={() => setRevealed((v) => !v)}
        >
          {revealed ? <EyeOff /> : <Eye />}
          {revealed ? "Dölj regeln" : "Visa regeln"}
        </Button>
        <label className="flex items-center gap-2 text-sm">
          <input
            type="checkbox"
            className="size-4"
            checked={guessFirst}
            onChange={(e) => setGuessFirst(e.target.checked)}
          />
          Klassen gissar först
        </label>
        <Button className="mode-toggle-button ml-auto" onClick={toggleFull}>
          {full ? <Minimize /> : <Maximize />}
          {full ? "Stäng helskärm" : "Helskärm för smartboard"}
        </Button>
      </div>

      {rule && (
        <div className="grid items-start gap-4 md:grid-cols-[minmax(0,1fr)_auto_minmax(0,1.8fr)_auto_minmax(0,1fr)]">
          <form onSubmit={insert} className="space-y-2 text-center">
            <label htmlFor="machine-in" className="block text-lg font-semibold">
              {formula ? "x (in)" : "In"}
            </label>
            <input
              id="machine-in"
              inputMode="decimal"
              autoComplete="off"
              value={value}
              onChange={(e) => setValue(e.target.value)}
              className="h-20 w-full rounded-lg border-2 border-input bg-background text-center text-4xl font-bold"
            />
            <div className="grid grid-cols-3 gap-1.5" role="group" aria-label="Sifferknappar">
              {KEYS.map((k) => (
                <Button
                  key={k}
                  type="button"
                  variant="outline"
                  className={full ? "h-14 text-2xl" : "h-10 text-lg"}
                  onClick={() => setValue((v) => appendKey(v, k))}
                >
                  {k}
                </Button>
              ))}
            </div>
            <div className="grid grid-cols-[auto_minmax(0,1fr)] gap-1.5">
              <Button
                type="button"
                variant="outline"
                size="lg"
                aria-label="Sudda sista siffran"
                onClick={() => setValue((v) => v.slice(0, -1))}
              >
                <Delete />
              </Button>
              <Button type="submit" size="lg" disabled={waiting}>
                Stoppa in
              </Button>
            </div>
          </form>
          <span aria-hidden className="hidden pt-16 text-5xl md:block">
            →
          </span>
          <div className="space-y-2">
            <div
              data-live-rule
              className={`flex min-h-12 items-center justify-center px-2 py-0 text-center text-[calc(1.875rem-4pt)] leading-tight font-bold ${revealed ? "rounded-2xl border-2 border-foreground bg-secondary" : ""} ${full ? "sm:text-[calc(3.75rem-4pt)]" : "sm:text-[calc(2.25rem-4pt)]"}`}
            >
              {revealed ? <FunctionFormula rule={rule} /> : null}
            </div>
            <div className="-mx-2.5">
              <img
                src={machineImage.url}
                alt="Funktionsmaskin med transportband för in- och utdata"
                width={1836}
                height={856}
                fetchPriority="high"
                className="h-auto w-full object-contain"
              />
              <p
                role="status"
                className={`text-center text-lg font-semibold text-primary ${full ? "sm:text-2xl" : ""}`}
              >
                {guessCorrect ? "Rätt gissat!" : ""}
              </p>
            </div>
            <div
              className="-mx-2.5 grid grid-cols-2 items-start gap-x-4 gap-y-3"
              data-machine-guesses
            >
              <div className="min-w-0 space-y-2 text-center">
                <label
                  htmlFor="machine-proposal"
                  className="flex min-h-10 items-center justify-center text-sm font-semibold"
                >
                  Vårt förslag på funktion
                </label>
                <div className="relative">
                  <div className="absolute -left-8 top-1/2 -translate-y-1/2">
                    <GuessInfo
                      label="Information om funktionsförslaget"
                      text="Skriv en funktion med x och kontrollera ert förslag."
                    />
                  </div>
                  <input
                    id="machine-proposal"
                    autoComplete="off"
                    value={proposedFunction}
                    onChange={(event) => setProposedFunction(event.target.value)}
                    placeholder="t.ex. y = 20 − x"
                    className="h-12 w-full min-w-0 rounded-lg border-2 border-input bg-background px-2 text-center text-lg font-bold"
                  />
                </div>
                <Button
                  type="button"
                  variant="outline"
                  className="mode-toggle-button h-auto min-h-9 w-full whitespace-normal px-2 py-2 text-sm"
                  aria-expanded={showFunctionKeys}
                  aria-controls="machine-function-keys"
                  onClick={() => setShowFunctionKeys((shown) => !shown)}
                >
                  {showFunctionKeys ? "Dölj funktionsknappar" : "Visa funktionsknappar"}
                </Button>
                {showFunctionKeys && (
                  <div
                    id="machine-function-keys"
                    className="grid grid-cols-3 gap-1"
                    role="group"
                    aria-label="Funktionsknappar"
                  >
                    {FUNCTION_KEYS.map((key) => (
                      <Button
                        key={key}
                        type="button"
                        variant="outline"
                        className="h-11 min-w-0 px-1 text-lg"
                        onClick={() => setProposedFunction((current) => current + key)}
                      >
                        {key}
                      </Button>
                    ))}
                    <Button
                      type="button"
                      variant="outline"
                      className="h-11 min-w-0 px-1"
                      aria-label="Sudda sista tecknet i funktionsförslaget"
                      onClick={() => setProposedFunction((current) => current.slice(0, -1))}
                    >
                      <Delete />
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      className="col-span-2 h-11 min-w-0 px-1"
                      onClick={() => setProposedFunction("")}
                    >
                      Rensa
                    </Button>
                  </div>
                )}
              </div>
              {(guessFirst || waiting || guessCorrect) && (
                <form
                  id="machine-guess-form"
                  onSubmit={submitGuess}
                  className="min-w-0 space-y-2 text-center"
                >
                  <label
                    htmlFor="machine-guess"
                    className="flex min-h-10 items-center justify-center text-sm font-semibold"
                  >
                    Vår gissning (ut)
                  </label>
                  <div className="relative">
                    <div className="absolute -right-8 top-1/2 -translate-y-1/2">
                      <GuessInfo
                        label="Information om utkomstgissningen"
                        text="Svaret är ett heltal eller har högst en decimal."
                      />
                    </div>
                    <input
                      id="machine-guess"
                      inputMode="decimal"
                      autoComplete="off"
                      value={guess}
                      disabled={!waiting}
                      onChange={(e) => {
                        setGuess(e.target.value);
                        setGuessError("");
                      }}
                      className="h-12 w-full min-w-0 rounded-lg border-2 border-input bg-background text-center text-xl font-bold disabled:opacity-70"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    className="mode-toggle-button h-auto min-h-9 w-full whitespace-normal px-2 py-2 text-sm"
                    aria-expanded={showGuessKeys}
                    aria-controls="machine-guess-keys"
                    onClick={() => setShowGuessKeys((shown) => !shown)}
                  >
                    {showGuessKeys ? "Dölj sifferknappar" : "Visa sifferknappar"}
                  </Button>
                  {showGuessKeys && (
                    <div id="machine-guess-keys" className="space-y-1.5">
                      <div
                        className="grid grid-cols-3 gap-1.5"
                        role="group"
                        aria-label="Sifferknappar för gissning"
                      >
                        {KEYS.map((k) => (
                          <Button
                            key={k}
                            type="button"
                            variant="outline"
                            disabled={!waiting}
                            className={full ? "h-11 px-2 text-xl" : "h-9 px-2 text-base"}
                            onClick={() => {
                              setGuess((v) => appendKey(v, k));
                              setGuessError("");
                            }}
                          >
                            {k}
                          </Button>
                        ))}
                      </div>
                      <Button
                        type="button"
                        variant="outline"
                        className={full ? "h-11 px-3" : "h-9 px-3"}
                        disabled={!waiting}
                        aria-label="Sudda sista siffran i gissningen"
                        onClick={() => {
                          setGuess((v) => v.slice(0, -1));
                          setGuessError("");
                        }}
                      >
                        <Delete />
                      </Button>
                    </div>
                  )}
                  {guessError && (
                    <p role="alert" className="text-sm text-destructive">
                      {guessError}
                    </p>
                  )}
                </form>
              )}
            </div>
            <div className="-mx-2.5 grid grid-cols-2 items-start gap-x-4 gap-y-3">
              <Button
                type="button"
                className="h-auto min-h-9 whitespace-normal px-2 py-2 text-sm"
                onClick={submitFunctionGuess}
              >
                Kontrollera funktionen
              </Button>
              {(guessFirst || waiting || guessCorrect) && (
                <Button
                  type="submit"
                  form="machine-guess-form"
                  className="h-auto min-h-9 whitespace-normal px-2 py-2 text-sm"
                  disabled={!waiting}
                >
                  Kontrollera gissningen
                </Button>
              )}
            </div>
            {functionFeedback && (
              <p role="status" className="text-center text-sm font-semibold">
                {functionFeedback}
              </p>
            )}
          </div>
          <span aria-hidden className="hidden pt-16 text-5xl md:block">
            →
          </span>
          <div className="space-y-2 text-center">
            <p className="text-lg font-semibold">{formula ? "y (ut)" : "Ut"}</p>
            <div
              data-live-out
              aria-live="polite"
              className="flex h-20 items-center justify-center rounded-lg border-2 border-input bg-background text-4xl font-bold text-primary"
            >
              {last === undefined ? "" : last.shown ? formatLive(last.output) : "?"}
            </div>
            <Button variant="outline" className="w-full" disabled={!waiting} onClick={showLast}>
              Visa vad som kommer ut
            </Button>
            <section aria-labelledby="machine-tries-heading" className="pt-4 text-left">
              <div className="mb-2 flex flex-wrap items-center justify-between gap-2">
                <h3 id="machine-tries-heading" className="text-lg font-semibold">
                  Det här har vi provat
                </h3>
                <Button variant="ghost" size="sm" disabled={tries.length === 0} onClick={reset}>
                  Rensa tabellen
                </Button>
              </div>
              {tries.length === 0 ? (
                <p className="text-muted-foreground">
                  Skriv ett tal i rutan In och tryck på Stoppa in.
                  {guessFirst && " Det första resultatet visas direkt, sedan får klassen gissa."}
                </p>
              ) : (
                <div className="flex flex-wrap gap-2">
                  {tries.map((t, i) => (
                    <div
                      key={i}
                      data-live-try
                      className={`overflow-hidden rounded-md border text-center font-semibold ${full ? "min-w-20 text-3xl" : "min-w-16 text-xl"}`}
                    >
                      <div className="border-b bg-muted px-2 py-1">{formatNumber(t.input)}</div>
                      <div className="px-2 py-1 text-primary">
                        {t.shown ? formatLive(t.output) : "?"}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </div>
        </div>
      )}
      {rule && error && (
        <p role="alert" className="text-sm text-destructive">
          {error}
        </p>
      )}
    </div>
  );
}
