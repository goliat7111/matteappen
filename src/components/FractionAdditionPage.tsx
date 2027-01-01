import { RandomizeButton } from "@/components/RandomizeButton";
import { useEffect, useId, useRef, useState, type Dispatch, type SetStateAction } from "react";
import { TeacherBadge } from "@/components/TeacherBadge";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, FileDown, Printer } from "lucide-react";
import {
  MAX_FRACTION_TASKS,
  FRACTION_TASKS_PER_PAGE,
  MAX_FRACTION_NUMERATOR,
  MAX_FRACTION_DENOMINATOR,
  MAX_PICTURE_UNITS,
  parseFractionAddition,
  picturesFit,
  type FractionAdditionDraft,
  type FractionLevel,
  type FractionTermDraft,
} from "@/lib/fraction-addition";
import { keySuffix, showKey, showSheet, type PrintContent } from "@/lib/print-content";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { PdfPagesPreview } from "./PdfPagesPreview";
import { PrintContentChoice } from "./PrintContentChoice";
import { SheetFractionAddition } from "./SheetFractionAddition";
import { ZoomControls } from "./ZoomControls";
import { Button } from "./ui/button";

type Props<T extends string> = {
  op: "add" | "sub";
  challengeOptions: readonly { id: T; level: FractionLevel; label: string }[];
  generate: (selected: readonly T[], count: number) => FractionAdditionDraft[];
  drafts: FractionAdditionDraft[];
  setDrafts: Dispatch<SetStateAction<FractionAdditionDraft[]>>;
  colors: boolean;
  setColors: Dispatch<SetStateAction<boolean>>;
  showPictures: boolean;
  setShowPictures: Dispatch<SetStateAction<boolean>>;
  count: number;
  setCount: Dispatch<SetStateAction<number>>;
  challenges: T[];
  setChallenges: Dispatch<SetStateAction<T[]>>;
  content: PrintContent;
  setContent: Dispatch<SetStateAction<PrintContent>>;
  onBack: () => void;
};

const inputClass = "h-7 w-10 rounded-md border border-input bg-background px-1 text-center text-sm";

function distributeChallengeCounts<T extends string>(
  selected: readonly T[],
  total: number,
): Record<string, number> {
  const counts: Record<string, number> = {};
  if (!selected.length || !Number.isSafeInteger(total) || total < selected.length) return counts;
  selected.forEach((challenge, index) => {
    counts[challenge] =
      Math.floor(total / selected.length) + (index < total % selected.length ? 1 : 0);
  });
  return counts;
}

function shuffleDrafts<T>(values: readonly T[]): T[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex]!, result[index]!];
  }
  return result;
}

export function FractionAdditionPage<T extends string>({
  op,
  challengeOptions,
  generate,
  drafts,
  setDrafts,
  colors,
  setColors,
  showPictures,
  setShowPictures,
  count,
  setCount,
  challenges,
  setChallenges,
  content,
  setContent,
  onBack,
}: Props<T>) {
  const arithmeticKind = op === "sub" ? "subtraction" : "addition";
  const title = op === "sub" ? "Subtraktion" : "Addition";
  const verb = op === "sub" ? "Subtrahera" : "Addera";
  const parsed = drafts.map(parseFractionAddition);
  const tasks = parsed.filter((task) => task !== null);
  const pictureErrors = parsed.map(
    (task) => task !== null && task.level !== 5 && showPictures && !picturesFit(task),
  );
  const valid = drafts.length > 0 && tasks.length === drafts.length && !pictureErrors.some(Boolean);
  const { mainProps, zoom, setZoom, zoomStep } = useSheetZoom();
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<{ blob: Blob; images: string[] } | null>(null);
  const [fileName, setFileName] = useState("");
  const [scrambled, setScrambled] = useState(false);
  const [challengesExpanded, setChallengesExpanded] = useState(false);
  const [collapsedHeight, setCollapsedHeight] = useState<number>();
  const challengeListRef = useRef<HTMLDivElement>(null);
  const challengeListId = useId();
  const [challengeCounts, setChallengeCounts] = useState<Record<string, number>>(() =>
    distributeChallengeCounts(challenges, count),
  );
  useEffect(() => {
    if (challengesExpanded) return;
    const list = challengeListRef.current;
    if (!list) return;
    const labels = Array.from(list.querySelectorAll("label")).slice(0, 6);
    const last = labels.at(-1);
    if (!last) return;
    const updateHeight = () =>
      setCollapsedHeight(
        Math.ceil(
          last.getBoundingClientRect().bottom - list.getBoundingClientRect().top + list.scrollTop,
        ),
      );
    const observer = new ResizeObserver(updateHeight);
    observer.observe(list);
    labels.forEach((label) => observer.observe(label));
    updateHeight();
    return () => observer.disconnect();
  }, [challengesExpanded, challengeOptions]);
  const closePreview = () => {
    setError("");
    setPreview(null);
  };
  const downloadPdf = async () => {
    setError("");
    setExporting(true);
    try {
      const { buildSheetsPdf } = await import("@/lib/exportPdf");
      const result = await buildSheetsPdf("portrait");
      if (!result) throw new Error("Inget blad hittades.");
      setPreview({ blob: result.blob, images: result.images });
      setFileName(`${op === "sub" ? "subtrahera" : "addera"}-brak${keySuffix(content)}`);
    } catch {
      setError("PDF-filen kunde inte skapas. Försök igen eller använd Skriv ut.");
    } finally {
      setExporting(false);
    }
  };
  const updateDraft = (index: number, patch: Partial<FractionAdditionDraft>) =>
    setDrafts((previous) =>
      previous.map((draft, current) =>
        current === index
          ? { ...draft, ...patch, ...(patch.terms || patch.kind ? { level: null } : {}) }
          : draft,
      ),
    );
  const updateTerm = (index: number, termIndex: number, patch: Partial<FractionTermDraft>) =>
    setDrafts((previous) =>
      previous.map((draft, current) =>
        current === index
          ? {
              ...draft,
              level: null,
              terms: draft.terms.map((term, i) => (i === termIndex ? { ...term, ...patch } : term)),
            }
          : draft,
      ),
    );
  const expandedChallenges = (selected: readonly T[], counts: Record<string, number>) =>
    selected.flatMap((challenge) =>
      Array.from({ length: counts[challenge] ?? 0 }, () => challenge),
    );
  const generateForCounts = (
    selected: readonly T[],
    counts: Record<string, number>,
    total: number,
  ) => {
    if (
      !selected.length ||
      selected.reduce((sum, challenge) => sum + (counts[challenge] ?? 0), 0) !== total
    ) {
      setDrafts([]);
      return;
    }
    let generated = generate(expandedChallenges(selected, counts), total);
    if (scrambled) generated = shuffleDrafts(generated);
    setDrafts((previous) =>
      generated.map((draft, index) => ({
        ...draft,
        graphic: previous[index]?.graphic === "circle" ? "circle" : "rectangle",
      })),
    );
  };
  const randomize = () => {
    if (challenges.length === 0) {
      setDrafts([]);
      return;
    }
    generateForCounts(challenges, challengeCounts, count);
  };
  const applyChallenges = (nextChallenges: T[]) => {
    setChallenges(nextChallenges);
    if (nextChallenges.length === 0) {
      setChallengeCounts({});
      setDrafts([]);
      return;
    }
    const nextCounts = distributeChallengeCounts(nextChallenges, count);
    setChallengeCounts(nextCounts);
    generateForCounts(nextChallenges, nextCounts, count);
  };
  const applyPageCount = (pages: number) => {
    if (!Number.isSafeInteger(pages) || !Number.isInteger(pages) || pages < 1) return;
    const nextCount = pages * FRACTION_TASKS_PER_PAGE;
    setCount(nextCount);
    if (challenges.length === 0) setDrafts([]);
    else {
      const nextCounts = distributeChallengeCounts(challenges, nextCount);
      setChallengeCounts(nextCounts);
      generateForCounts(challenges, nextCounts, nextCount);
    }
  };
  const setChallengeCount = (challenge: T, value: number) => {
    if (!Number.isSafeInteger(value) || value < 1 || value > count) return;
    const next = { ...challengeCounts, [challenge]: value };
    setChallengeCounts(next);
    generateForCounts(challenges, next, count);
  };
  const pages = Math.ceil(drafts.length / FRACTION_TASKS_PER_PAGE);
  const displayedPages = pages * (content === "both" ? 2 : 1);
  const selectedTaskCount = challenges.reduce(
    (sum, challenge) => sum + (challengeCounts[challenge] ?? 0),
    0,
  );
  const remainingTasks = count - selectedTaskCount;
  const distributionValid = challenges.length > 0 && selectedTaskCount === count;
  const sheetPages = Array.from({ length: pages }, (_, index) =>
    tasks.slice(index * FRACTION_TASKS_PER_PAGE, (index + 1) * FRACTION_TASKS_PER_PAGE),
  );
  const levelNames = ["Grundläggande", "Enkel", "Medel", "Avancerad", "Utmanande"];
  const levelColors = [
    "bg-green-500",
    "bg-blue-500",
    "bg-yellow-400",
    "bg-orange-500",
    "bg-red-500",
  ];
  const numberedChallenges = levelNames
    .flatMap((_, index) => challengeOptions.filter((challenge) => challenge.level === index + 1))
    .map((challenge, index) => ({ ...challenge, number: index + 1 }));
  const pageCountControl = (
    <label className="flex items-center justify-between gap-2 text-sm font-medium">
      <span>Antal sidor</span>
      <input
        type="number"
        aria-label="Antal sidor"
        min={1}
        max={Math.floor(MAX_FRACTION_TASKS / FRACTION_TASKS_PER_PAGE)}
        step={1}
        value={count / FRACTION_TASKS_PER_PAGE}
        onChange={(event) => applyPageCount(Number(event.target.value))}
        className="w-16 rounded-md border border-input bg-background px-2 py-1"
      />
    </label>
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="no-print border-b border-border bg-card">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center gap-4">
          <TeacherBadge />
          <div className="min-w-0 flex-1">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" /> Alla räknesätt
            </Link>
            <h1 className="font-display text-2xl font-semibold">{title}</h1>
            <p className="text-sm text-muted-foreground">{verb} bråk · A4</p>
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full shrink-0 space-y-5 rounded-xl border border-border bg-card p-5 lg:sticky lg:top-6 lg:w-72">
          <h2 className="font-display text-lg font-semibold">{verb} bråk</h2>
          <button
            type="button"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            onClick={onBack}
          >
            <ArrowLeft className="h-4 w-4" /> Alla{" "}
            {op === "sub" ? "subtraktionsövningar" : "additionsövningar"}
          </button>
          <fieldset aria-label="Utmaningar" className="space-y-3">
            <legend className="mb-2 flex w-full items-center justify-between gap-2 text-sm font-semibold">
              <span>Utmaningar</span>
              <button
                type="button"
                aria-controls={challengeListId}
                onClick={() => setChallengesExpanded((expanded) => !expanded)}
                className="mode-toggle-button rounded-md px-2 py-1 text-xs font-medium"
              >
                {challengesExpanded ? "Fäll ihop" : "Fäll ut"}
              </button>
            </legend>
            <p className="text-xs text-muted-foreground">
              Välj ett eller flera moment. Uppgifterna fördelas så jämnt som möjligt.
            </p>
            <div
              id={challengeListId}
              ref={challengeListRef}
              role="region"
              aria-label="Moment"
              tabIndex={challengesExpanded ? undefined : 0}
              className={`space-y-3${challengesExpanded ? "" : " overflow-y-auto"}`}
              style={challengesExpanded ? undefined : { maxHeight: collapsedHeight }}
            >
              {levelNames.map((name, index) => (
                <fieldset key={name}>
                  <legend className="mb-1 flex items-center gap-2 text-xs font-semibold">
                    <span
                      className={`h-3 w-3 rounded-full ${levelColors[index]}`}
                      aria-hidden="true"
                    />
                    Nivå {index + 1} · {name}
                  </legend>
                  <div className="space-y-1">
                    {numberedChallenges
                      .filter((challenge) => challenge.level === index + 1)
                      .map((challenge) => (
                        <label
                          key={challenge.id}
                          className="flex cursor-pointer items-start gap-2 text-xs"
                        >
                          <input
                            type="checkbox"
                            className="mt-0.5 h-4 w-4 shrink-0 appearance-none rounded-full border border-input checked:border-primary checked:bg-primary focus-visible:outline focus-visible:outline-2 focus-visible:outline-ring"
                            checked={challenges.includes(challenge.id)}
                            onChange={(event) => {
                              const checked = event.target.checked;
                              applyChallenges(
                                checked
                                  ? [...challenges, challenge.id]
                                  : challenges.filter((id) => id !== challenge.id),
                              );
                            }}
                          />
                          <span>
                            {challenge.number}. {challenge.label}
                          </span>
                        </label>
                      ))}
                  </div>
                </fieldset>
              ))}
            </div>
          </fieldset>
          {challenges.length > 0 && (
            <fieldset className="space-y-2">
              <legend className="flex w-full items-center justify-between gap-2 text-sm font-medium">
                <span className="min-w-0">Antal uppgifter per moment</span>
                <span
                  role="status"
                  aria-label={
                    remainingTasks > 0
                      ? `${remainingTasks} ${remainingTasks === 1 ? "uppgift" : "uppgifter"} kan läggas till`
                      : remainingTasks < 0
                        ? `${-remainingTasks} ${remainingTasks === -1 ? "uppgift" : "uppgifter"} behöver tas bort`
                        : "Antalet uppgifter stämmer"
                  }
                  className="shrink-0 rounded-md border border-input px-2 py-1 text-xs tabular-nums"
                >
                  {remainingTasks > 0
                    ? `+${remainingTasks}`
                    : remainingTasks < 0
                      ? `−${-remainingTasks}`
                      : "±0"}
                </span>
                <button
                  type="button"
                  onClick={() => {
                    setChallenges([]);
                    setChallengeCounts({});
                    setScrambled(false);
                    setDrafts([]);
                  }}
                  className="shrink-0 whitespace-nowrap rounded-md border border-input px-2 py-1 text-xs font-medium hover:bg-accent"
                >
                  Rensa val
                </button>
              </legend>
              {challenges.map((challenge) => {
                const info = numberedChallenges.find((option) => option.id === challenge);
                return (
                  <div
                    key={challenge}
                    className="flex items-center gap-2 rounded-md border border-input px-2 py-1"
                  >
                    <span className="min-w-0 flex-1 text-xs">
                      {info && `${info.number}. ${info.label}`}
                    </span>
                    <input
                      type="number"
                      aria-label={`Antal uppgifter för moment ${info?.label ?? challenge}`}
                      min={1}
                      max={count}
                      step={1}
                      value={challengeCounts[challenge] ?? 1}
                      onChange={(event) => setChallengeCount(challenge, Number(event.target.value))}
                      className="w-16 rounded-md border border-input bg-background px-2 py-1"
                    />
                  </div>
                );
              })}
              {pageCountControl}
              <button
                type="button"
                onClick={() => {
                  setScrambled((current) => {
                    const next = !current;
                    if (next) setDrafts((previous) => shuffleDrafts(previous));
                    return next;
                  });
                }}
                className="mode-toggle-button w-full rounded-md px-3 py-2 text-sm font-semibold"
              >
                {scrambled ? "Unscramble" : "Scramble"}
              </button>
            </fieldset>
          )}
          {challenges.length === 0 && (
            <div className="space-y-2">
              {pageCountControl}
              <p className="text-xs text-destructive">Välj minst en utmaning.</p>
            </div>
          )}
          <div role="group" aria-label="Bildstöd och slumpning" className="flex items-center gap-2">
            <Button
              type="button"
              size="sm"
              variant={showPictures ? "default" : "outline"}
              className="mode-toggle-button"
              onClick={() => setShowPictures((shown) => !shown)}
            >
              {showPictures ? "Dölj bildstöd" : "Visa bildstöd"}
            </Button>
            <Button
              type="button"
              size="sm"
              className="mode-toggle-button"
              disabled={!showPictures}
              onClick={() => setColors((previous) => !previous)}
            >
              {colors ? "Svartvitt" : "Färg"}
            </Button>
            <RandomizeButton
              className="ml-auto"
              disabled={challenges.length === 0 || !distributionValid}
              onClick={randomize}
            />
          </div>
          {op === "sub" && challenges.some((challenge) => challenge === "sub-borrow-same") && (
            <p className="text-xs text-muted-foreground">
              Fråga till eleven: Hur kan du skriva om tre hela och en femtedel så att du kan ta bort
              fyra femtedelar? Visa gärna med en bild.
            </p>
          )}
          {challenges.length > 0 && !distributionValid && (
            <p role="alert" className="text-xs text-destructive">
              Fördelningen är {selectedTaskCount} uppgifter, men sidan kräver {count} uppgifter.
              Justera antalet per moment.
            </p>
          )}
          <PrintContentChoice value={content} onChange={setContent} />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <ZoomControls zoom={zoom} setZoom={setZoom} zoomStep={zoomStep} />
          <div className="space-y-2">
            <Button
              type="button"
              variant="outline"
              className="w-full"
              disabled={!valid || exporting}
              onClick={downloadPdf}
            >
              <FileDown />{" "}
              {exporting ? "Skapar förhandsgranskning…" : "Förhandsgranska & ladda ner PDF"}
            </Button>
            <Button
              type="button"
              className="w-full"
              disabled={!valid}
              onClick={() => window.print()}
            >
              <Printer /> Skriv ut
            </Button>
          </div>
          <p className="text-xs text-muted-foreground">
            {drafts.length} uppgifter · högst 12 per blad · {displayedPages}{" "}
            {displayedPages === 1 ? "sida" : "sidor"} · A4 stående.
          </p>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">
              Uppgifter ({drafts.length}/{MAX_FRACTION_TASKS})
            </legend>
            <p className="mb-2 text-xs text-muted-foreground">
              Ändrade tal blir egna uppgifter. Heltal 0–12, täljare 0–{MAX_FRACTION_NUMERATOR} och
              nämnare 1–{MAX_FRACTION_DENOMINATOR}. Gemensam nämnare får vara högst 100.
            </p>
            <div className="max-h-[28rem] space-y-3 overflow-y-auto pr-1">
              {drafts.map((draft, index) => (
                <div key={index} className="space-y-2 rounded-md border border-border p-2">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-semibold">
                      Uppgift {index + 1} · {draft.level === null ? "Egen" : `Nivå ${draft.level}`}
                    </span>
                    <button
                      type="button"
                      className="text-xs text-muted-foreground underline hover:text-foreground"
                      aria-label={`Ta bort uppgift ${index + 1}`}
                      onClick={() =>
                        setDrafts((previous) => previous.filter((_, i) => i !== index))
                      }
                    >
                      Ta bort
                    </button>
                  </div>
                  <label className="flex items-center gap-2 text-xs">
                    Uppgiftstyp
                    <select
                      aria-label={`Uppgiftstyp för uppgift ${index + 1}`}
                      className="h-7 rounded-md border border-input bg-background px-1 text-xs"
                      value={draft.kind}
                      onChange={(event) => {
                        const kind = event.target.value;
                        if (kind === arithmeticKind || kind === "comparison" || kind === "ordering")
                          updateDraft(index, { kind });
                      }}
                    >
                      <option value={arithmeticKind}>{title}</option>
                      <option value="comparison" disabled={draft.terms.length > 2}>
                        Jämförelse
                      </option>
                      <option value="ordering" disabled={draft.terms.length !== 3}>
                        Sortering
                      </option>
                    </select>
                  </label>
                  {draft.terms.map((term, termIndex) => (
                    <div key={termIndex} className="flex flex-wrap items-center gap-1">
                      <span className="w-3 text-center text-xs">
                        {termIndex === 0
                          ? ""
                          : draft.kind === "comparison"
                            ? "?"
                            : draft.kind === "ordering"
                              ? ","
                              : op === "sub"
                                ? "−"
                                : "+"}
                      </span>
                      <select
                        aria-label={`Typ för term ${termIndex + 1}, uppgift ${index + 1}`}
                        className="h-7 w-[76px] rounded-md border border-input bg-background px-1 text-xs"
                        value={term.kind}
                        onChange={(event) => {
                          const kind = event.target.value;
                          if (kind === "fraction" || kind === "whole" || kind === "mixed") {
                            updateTerm(index, termIndex, {
                              kind,
                              ...(kind === "mixed" && term.whole === "0" ? { whole: "1" } : {}),
                            });
                          }
                        }}
                      >
                        <option value="fraction">Bråk</option>
                        <option value="whole">Heltal</option>
                        <option value="mixed">Blandat</option>
                      </select>
                      {term.kind !== "fraction" && (
                        <input
                          type="text"
                          inputMode="numeric"
                          className={inputClass}
                          aria-label={`Heltal för term ${termIndex + 1}, uppgift ${index + 1}`}
                          aria-invalid={parsed[index] === null}
                          value={term.whole}
                          onChange={(event) =>
                            updateTerm(index, termIndex, { whole: event.target.value })
                          }
                        />
                      )}
                      {term.kind !== "whole" && (
                        <>
                          <input
                            type="text"
                            inputMode="numeric"
                            className={inputClass}
                            aria-label={`Täljare för term ${termIndex + 1}, uppgift ${index + 1}`}
                            aria-invalid={parsed[index] === null}
                            value={term.n}
                            onChange={(event) =>
                              updateTerm(index, termIndex, { n: event.target.value })
                            }
                          />
                          <span>/</span>
                          <input
                            type="text"
                            inputMode="numeric"
                            className={inputClass}
                            aria-label={`Nämnare för term ${termIndex + 1}, uppgift ${index + 1}`}
                            aria-invalid={parsed[index] === null}
                            value={term.d}
                            onChange={(event) =>
                              updateTerm(index, termIndex, { d: event.target.value })
                            }
                          />
                        </>
                      )}
                    </div>
                  ))}
                  <div className="flex flex-wrap items-center gap-2">
                    {draft.kind === arithmeticKind && (
                      <button
                        type="button"
                        className="text-xs text-muted-foreground underline hover:text-foreground"
                        onClick={() =>
                          updateDraft(index, {
                            terms:
                              draft.terms.length === 2
                                ? [...draft.terms, { kind: "fraction", whole: "0", n: "1", d: "2" }]
                                : draft.terms.slice(0, 2),
                          })
                        }
                      >
                        {draft.terms.length === 2
                          ? "Lägg till tredje term"
                          : "Ta bort tredje termen"}
                      </button>
                    )}
                    {draft.level === 5 ? (
                      <span className="text-xs text-muted-foreground">Nivå 5: inget bildstöd</span>
                    ) : (
                      <label className="flex items-center gap-1 text-xs">
                        Bild
                        <select
                          aria-label={`Bild för uppgift ${index + 1}`}
                          className="h-7 rounded-md border border-input bg-background px-1 text-xs"
                          value={draft.graphic === "none" ? "rectangle" : draft.graphic}
                          onChange={(event) => {
                            const graphic = event.target.value;
                            if (graphic === "circle" || graphic === "rectangle")
                              updateDraft(index, { graphic });
                          }}
                        >
                          <option value="circle">Cirklar</option>
                          <option value="rectangle">Rektanglar</option>
                        </select>
                      </label>
                    )}
                  </div>
                  {draft.terms.length === 3 && (
                    <p className="text-xs text-muted-foreground">
                      Ta bort tredje termen för att välja jämförelse.
                    </p>
                  )}
                  {parsed[index] === null && (
                    <p className="text-xs text-destructive">
                      Kontrollera talen. Nämnarna och deras minsta gemensamma nämnare får vara högst
                      100. Blandad form kräver ett heltal och ett äkta bråk.
                    </p>
                  )}
                  {pictureErrors[index] && (
                    <p className="text-xs text-destructive">
                      Bildstöd rymmer högst {MAX_PICTURE_UNITS} hela figurer per term. Minska
                      antalet figurer eller dölj bildstödet.
                    </p>
                  )}
                </div>
              ))}
            </div>
            <Button
              type="button"
              size="sm"
              variant="outline"
              className="mt-2"
              disabled={drafts.length >= MAX_FRACTION_TASKS}
              onClick={() =>
                setDrafts((previous) =>
                  previous.length >= MAX_FRACTION_TASKS
                    ? previous
                    : [
                        ...previous,
                        {
                          terms: [
                            { kind: "fraction", whole: "0", n: "1", d: "2" },
                            { kind: "fraction", whole: "0", n: "1", d: "3" },
                          ],
                          graphic: "rectangle",
                          level: null,
                          kind: arithmeticKind,
                        },
                      ],
                )
              }
            >
              Lägg till uppgift
            </Button>
          </fieldset>
        </aside>
        <main {...mainProps} className="print-area flex min-w-0 flex-1 flex-col items-center gap-8">
          {valid ? (
            <>
              {showSheet(content) &&
                sheetPages.map((page, index) => (
                  <SheetFractionAddition
                    key={`sheet-${index}`}
                    tasks={page}
                    answers={false}
                    colors={colors}
                    showPictures={showPictures}
                    op={op}
                    offset={index * FRACTION_TASKS_PER_PAGE}
                  />
                ))}
              {showKey(content) &&
                sheetPages.map((page, index) => (
                  <SheetFractionAddition
                    key={`key-${index}`}
                    tasks={page}
                    answers
                    colors={colors}
                    showPictures={showPictures}
                    op={op}
                    offset={index * FRACTION_TASKS_PER_PAGE}
                  />
                ))}
            </>
          ) : (
            <p className="no-print text-sm text-destructive">
              {drafts.length === 0
                ? "Lägg till minst en uppgift."
                : pictureErrors.some(Boolean)
                  ? "Ändra bildstödet för att visa bladet."
                  : "Rätta bråken för att visa bladet."}
            </p>
          )}
        </main>
      </div>
      {preview && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4"
          role="dialog"
          aria-label="Förhandsgranskning av PDF"
          aria-modal="true"
        >
          <div className="flex h-full max-h-[95vh] w-full max-w-4xl flex-col gap-3 rounded-xl bg-background p-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Förhandsgranskning av PDF</h2>
              <button
                type="button"
                onClick={closePreview}
                className="rounded-md px-2 py-1 text-sm hover:bg-accent"
              >
                Stäng
              </button>
            </div>
            <PdfPagesPreview images={preview.images} />
            {error && (
              <p role="alert" className="text-sm text-destructive">
                {error}
              </p>
            )}
            <div className="flex flex-wrap items-end gap-2">
              <label className="flex-1 text-sm font-medium">
                Filnamn
                <div className="mt-1 flex items-center gap-1">
                  <input
                    className="w-full rounded-md border border-input bg-background px-2 py-1.5"
                    value={fileName}
                    onChange={(event) => setFileName(event.target.value)}
                  />
                  <span>.pdf</span>
                </div>
              </label>
              <button
                type="button"
                onClick={closePreview}
                className="rounded-lg border border-input px-4 py-2 text-sm"
              >
                Avbryt
              </button>
              <button
                type="button"
                onClick={async () => {
                  setError("");
                  try {
                    const { saveBlob } = await import("@/lib/exportPdf");
                    saveBlob(preview.blob, fileName);
                    closePreview();
                  } catch {
                    setError("PDF-filen kunde inte laddas ner. Försök igen.");
                  }
                }}
                className="rounded-lg bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                Ladda ner
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
