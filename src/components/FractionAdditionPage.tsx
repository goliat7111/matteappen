import { useState, type Dispatch, type SetStateAction } from "react";
import { TeacherBadge } from "@/components/TeacherBadge";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, FileDown, Printer, RefreshCw } from "lucide-react";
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
  const randomize = () => {
    const generated = generate(challenges, count);
    setDrafts((previous) =>
      generated.map((draft, index) => ({
        ...draft,
        graphic: previous[index]?.graphic === "circle" ? "circle" : "rectangle",
      })),
    );
  };
  const pages = Math.ceil(drafts.length / FRACTION_TASKS_PER_PAGE);
  const displayedPages = pages * (content === "both" ? 2 : 1);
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
          <fieldset className="space-y-3">
            <legend className="mb-2 text-sm font-semibold">Utmaningar</legend>
            <p className="text-xs text-muted-foreground">
              Välj ett eller flera moment. Uppgifterna fördelas så jämnt som möjligt.
            </p>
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
                  {challengeOptions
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
                            setChallenges((previous) =>
                              checked
                                ? [...previous, challenge.id]
                                : previous.filter((id) => id !== challenge.id),
                            );
                          }}
                        />
                        <span>{challenge.label}</span>
                      </label>
                    ))}
                </div>
              </fieldset>
            ))}
          </fieldset>
          {op === "sub" && challenges.some((challenge) => challenge === "sub-borrow-same") && (
            <p className="text-xs text-muted-foreground">
              Fråga till eleven: Hur kan du skriva om tre hela och en femtedel så att du kan ta bort
              fyra femtedelar? Visa gärna med en bild.
            </p>
          )}
          <div className="space-y-1">
            <Button
              type="button"
              size="sm"
              variant={showPictures ? "default" : "outline"}
              className="mode-toggle-button"
              onClick={() => setShowPictures((shown) => !shown)}
            >
              {showPictures ? "Dölj bildstöd" : "Visa bildstöd"}
            </Button>
          </div>
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm font-medium">
              Antal uppgifter
              <select
                aria-label="Antal uppgifter"
                className="rounded-md border border-input bg-background px-2 py-1 text-sm"
                value={count}
                onChange={(event) => setCount(Number(event.target.value))}
              >
                {Array.from({ length: MAX_FRACTION_TASKS }, (_, index) => (
                  <option key={index + 1} value={index + 1}>
                    {index + 1}
                  </option>
                ))}
              </select>
            </label>
            <Button
              type="button"
              variant="outline"
              size="sm"
              aria-label="Slumpa"
              title="Slumpa"
              className="randomize-button"
              onClick={randomize}
              disabled={challenges.length === 0 || challenges.length > count}
            >
              <RefreshCw aria-hidden="true" />
            </Button>
            {challenges.length === 0 && (
              <p className="text-xs text-destructive">Välj minst en utmaning.</p>
            )}
            {challenges.length > count && (
              <p className="text-xs text-destructive">
                Välj minst lika många uppgifter som utmaningar.
              </p>
            )}
          </div>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Bilder</legend>
            <Button
              type="button"
              size="sm"
              className="mode-toggle-button"
              onClick={() => setColors((previous) => !previous)}
            >
              {colors ? "Svartvitt" : "Färg"}
            </Button>
          </fieldset>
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
