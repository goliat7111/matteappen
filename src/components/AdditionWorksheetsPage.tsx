import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, FileDown, Printer, RefreshCw } from "lucide-react";
import { ADDITION_GROUPS, ADDITION_MOMENTS } from "@/lib/addition-moments";
import {
  ADDITION_WORKSHEET_GROUPS,
  additionWorksheetLayout,
  additionWorksheetLayoutsAreCompatible,
  additionWorksheetPageSize,
  additionWorksheetSeries,
  createAdditionWorksheets,
  distributeAdditionMoments,
  type AdditionWorksheet,
} from "@/lib/addition-worksheets";
import { showKey, showSheet, type PrintContent } from "@/lib/print-content";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { PdfPagesPreview } from "./PdfPagesPreview";
import { PrintContentChoice } from "./PrintContentChoice";
import { SheetAddSub } from "./SheetAddSub";
import { SheetFractionAddition } from "./SheetFractionAddition";
import { SheetSignedAddition } from "./SheetSignedAddition";
import { SheetTenFriends } from "./SheetTenFriends";
import { ZoomControls } from "./ZoomControls";

type Mode = "group" | "series" | "custom";
const buttonClass = (selected: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm font-medium ${selected ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:bg-accent"}`;

function Worksheet({
  page,
  answers,
  ownSetup,
  ownGrid,
}: {
  page: AdditionWorksheet;
  answers: boolean;
  ownSetup: boolean;
  ownGrid: boolean;
}) {
  const subtitle = `Moment ${page.moments.join(", ")}`;
  if (page.layout === "setup" || page.layout === "three-terms" || page.layout === "ten-friends") {
    const tasks = page.tasks.map((entry) => {
      if (entry.kind !== "setup") throw new Error("Uppgiften saknar additionsuppställning.");
      return entry.task;
    });
    if (page.layout === "ten-friends")
      return <SheetTenFriends tasks={tasks} answers={answers} subtitleOverride={subtitle} />;
    return (
      <SheetAddSub
        tasks={tasks}
        answers={answers}
        ownSetup={ownSetup}
        ownGrid={ownGrid}
        subtitleOverride={subtitle}
      />
    );
  }
  if (page.layout === "fraction") {
    const tasks = page.tasks.map((entry) => {
      if (entry.kind !== "fraction") throw new Error("Uppgiften saknar bråk.");
      return entry.task;
    });
    return (
      <SheetFractionAddition
        tasks={tasks}
        answers={answers}
        colors={false}
        showPictures={false}
        showWorking
        subtitleOverride={subtitle}
      />
    );
  }
  const tasks = page.tasks.map((entry) => {
    if (entry.kind !== "signed") throw new Error("Uppgiften saknar tal med tecken.");
    return entry.terms;
  });
  return (
    <SheetSignedAddition
      tasks={tasks}
      answers={answers}
      showFractionWorking
      subtitleOverride={subtitle}
    />
  );
}

export function AdditionWorksheetsPage({ onBack }: { onBack: () => void }) {
  const [mode, setMode] = useState<Mode>("group");
  const [groupIndex, setGroupIndex] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [counts, setCounts] = useState<Record<number, string>>({});
  const [pages, setPages] = useState<AdditionWorksheet[]>([]);
  const [ownSetup, setOwnSetup] = useState(false);
  const [ownGrid, setOwnGrid] = useState(true);
  const [content, setContent] = useState<PrintContent>("sheet");
  const [error, setError] = useState("");
  const [exporting, setExporting] = useState(false);
  const [preview, setPreview] = useState<{
    url: string;
    blob: Blob;
    pages: number;
    images: string[];
  } | null>(null);
  const [fileName, setFileName] = useState("");
  const previewUrl = useRef<string | null>(null);
  const { mainProps, zoom, setZoom, zoomStep } = useSheetZoom();

  useEffect(
    () => () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    },
    [],
  );

  const group = ADDITION_WORKSHEET_GROUPS[groupIndex]!;
  const presetGroups = mode === "series" ? additionWorksheetSeries(groupIndex) : [group];
  const presetMoments = [...new Set(presetGroups.flatMap((item) => item.moments))];
  const layout = selected.length ? additionWorksheetLayout(selected[0]!) : null;
  const perPage = layout
    ? additionWorksheetPageSize(layout, selected)
    : 12;
  const defaults = selected.length ? distributeAdditionMoments(selected, perPage) : [];
  const create = useCallback(() => {
    if ((mode === "custom" || mode === "series") && selected.length === 0) {
      setPages([]);
      setError("");
      return;
    }
    try {
      let next: AdditionWorksheet[];
      if (mode === "custom" || mode === "series") {
        if (mode === "series") {
          const selectedLayout = additionWorksheetLayout(selected[0]!);
          const selections = distributeAdditionMoments(
            selected,
            additionWorksheetPageSize(selectedLayout, selected),
          ).map(({ moment, count }) => ({
            moment,
            count: counts[moment] === undefined ? count : Number(counts[moment]),
          }));
          next = createAdditionWorksheets(selections);
        } else {
          const selectedLayout = additionWorksheetLayout(selected[0]!);
          const selections = distributeAdditionMoments(
            selected,
            additionWorksheetPageSize(selectedLayout, selected),
          ).map(({ moment, count }) => ({
            moment,
            count: counts[moment] === undefined ? count : Number(counts[moment]),
          }));
          next = createAdditionWorksheets(selections);
        }
      } else {
        const groups = mode === "group"
          ? [ADDITION_WORKSHEET_GROUPS[groupIndex]!]
          : additionWorksheetSeries(groupIndex);
        next = groups.flatMap((item) =>
          createAdditionWorksheets(
            distributeAdditionMoments(
              item.moments,
              additionWorksheetPageSize(item.layout, item.moments),
            ),
          ),
        );
      }
      setPages(next);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Arbetsbladen kunde inte skapas.");
    }
  }, [mode, groupIndex, selected, counts]);

  useEffect(() => {
    create();
  }, [create]);
  const closePreview = () => {
    if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    previewUrl.current = null;
    setPreview(null);
  };
  const downloadPdf = async () => {
    setExporting(true);
    setError("");
    try {
      const { buildSheetsPdf } = await import("@/lib/exportPdf");
      const result = await buildSheetsPdf("portrait");
      if (!result) throw new Error("Det finns inga blad att exportera.");
      const url = URL.createObjectURL(result.blob);
      previewUrl.current = url;
      setPreview({ ...result, url });
      setFileName(`addition-flera-moment-${new Date().toISOString().slice(0, 10)}`);
    } catch (cause) {
      setError(
        cause instanceof Error
          ? `PDF-filen kunde inte skapas: ${cause.message}`
          : "PDF-filen kunde inte skapas.",
      );
    } finally {
      setExporting(false);
    }
  };
  const savePreview = async () => {
    if (!preview) return;
    const { saveBlob } = await import("@/lib/exportPdf");
    saveBlob(preview.blob, fileName);
    closePreview();
  };
  const totalPages = pages.length * (Number(showSheet(content)) + Number(showKey(content)));
  return (
    <div className="min-h-screen bg-background">
      <header className="no-print border-b border-border bg-card">
        <div className="mx-auto max-w-6xl px-6 py-4">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 text-sm text-muted-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Tillbaka till nivåbaserad addition
          </button>
          <h1 className="font-display text-2xl font-semibold">Addition – flera moment</h1>
          <p className="text-sm text-muted-foreground">Arbetsblad med samma layout · A4</p>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full shrink-0 space-y-5 rounded-xl border border-border bg-card p-5 lg:sticky lg:top-6 lg:w-72">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex items-center gap-1 rounded-md border border-input px-3 py-1.5 text-sm font-medium hover:bg-accent"
          >
            <ArrowLeft className="h-4 w-4" /> Tillbaka
          </button>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Skapa arbetsblad</legend>
            <div className="flex flex-wrap gap-2">
              {(
                [
                  ["custom", "Skapa egna arbetsblad"],
                  ["group", "Färdig momentgrupp"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={buttonClass(
                    value === "custom" ? mode === "custom" || mode === "series" : mode === value,
                  )}
                  aria-pressed={
                    value === "custom" ? mode === "custom" || mode === "series" : mode === value
                  }
                  onClick={() => {
                    setMode(value);
                  }}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          {mode === "group" ? (
            <>
              <label className="block text-sm font-medium">
                Momentgrupp
                <select
                  className="mt-1 block w-full rounded-md border border-input bg-background px-2 py-1.5"
                  value={groupIndex}
                  onChange={(event) => {
                    setGroupIndex(Number(event.target.value));
                  }}
                >
                  {ADDITION_WORKSHEET_GROUPS.map((item, index) => (
                    <option
                      key={index}
                      value={index}
                    >
                      Nivå {item.level}
                      {String.fromCharCode(
                        97 + ADDITION_WORKSHEET_GROUPS.slice(0, index).filter(
                          (previous) => previous.level === item.level,
                        ).length,
                      )} – moment{" "}
                      {item.moments.join(", ")}{" "}
                      · {item.label}
                    </option>
                  ))}
                </select>
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  Uppgifterna fördelas jämnt och grupperas efter moment.
                </span>
              </label>
              <ul aria-label="Moment i valet" className="space-y-1 text-xs text-muted-foreground">
                {presetMoments.map((moment) => (
                  <li key={moment}>
                    {moment}. {ADDITION_MOMENTS[moment - 1]}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2">
                <label className="flex items-start gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={mode === "series"}
                    onChange={(event) =>
                      setMode(event.target.checked ? "series" : "custom")
                    }
                  />
                  <span>
                    Progression
                    <br />
                    - samma layout
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => {
                    setSelected([]);
                    setCounts({});
                    setPages([]);
                    setError("");
                  }}
                  disabled={selected.length === 0}
                  className="shrink-0 rounded-md border border-input px-2 py-1.5 text-xs font-medium hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
                >
                  Rensa val
                </button>
              </div>
              <fieldset>
                <legend className="mb-2 text-sm font-medium">Välj moment</legend>
                <p className="mb-2 text-xs text-muted-foreground">
                  {mode === "series"
                    ? "Markera ett moment. Övningar med annan bladlayout gråmarkeras i listan."
                    : "Alla övningar kan väljas fritt."}
                </p>
                <div className="max-h-80 space-y-3 overflow-y-auto rounded-md border border-input p-2">
                  {ADDITION_GROUPS.map((item) => (
                    <div key={item.level}>
                      <p className="mb-1 text-xs font-semibold">
                        Nivå {item.level} – {item.label}
                      </p>
                      {ADDITION_MOMENTS.slice(item.first - 1, item.last).map((label, index) => {
                        const moment = item.first + index;
                        const disabled = false;
                        return (
                          <label
                            key={moment}
                            className={`flex items-start gap-2 py-1 text-xs ${disabled ? "opacity-40" : ""}`}
                          >
                            <input
                              type="checkbox"
                              checked={selected.includes(moment)}
                              disabled={disabled}
                              onChange={(event) => {
                                setSelected((previous) =>
                                  event.target.checked
                                    ? [...previous, moment].sort((a, b) => a - b)
                                    : previous.filter((value) => value !== moment),
                                );
                                setCounts((previous) => {
                                  const next = { ...previous };
                                  delete next[moment];
                                  return next;
                                });
                              }}
                            />
                            <span>
                              {moment}. {label}
                            </span>
                          </label>
                        );
                      })}
                    </div>
                  ))}
                </div>
              </fieldset>
              {defaults.length > 0 && (
                <fieldset className="space-y-2">
                  <legend className="mb-2 text-sm font-medium">Antal uppgifter per moment</legend>
                  {defaults.map(({ moment, count }) => (
                    <label key={moment} className="flex items-center justify-between gap-2 text-xs">
                      <span>Moment {moment}</span>
                      <input
                        type="number"
                        min={1}
                        step={1}
                        value={counts[moment] ?? count}
                        className="w-16 rounded-md border border-input bg-background px-2 py-1"
                        onChange={(event) => {
                          setCounts((previous) => ({ ...previous, [moment]: event.target.value }));
                        }}
                      />
                    </label>
                  ))}
                  <p className="text-xs text-muted-foreground">
                    Antalet är jämnt fördelat från början och kan ändras. Fler uppgifter fördelas på
                    flera blad.
                  </p>
                </fieldset>
              )}
            </>
          )}
          <button
            type="button"
            onClick={create}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-input px-4 py-2.5 text-sm font-medium hover:bg-accent"
          >
            <RefreshCw className="h-4 w-4" /> Slumpa nytt
          </button>
          {pages.length > 0 &&
            (pages[0]!.layout === "setup" || pages[0]!.layout === "three-terms") && (
              <>
                <fieldset>
                  <legend className="mb-2 text-sm font-medium">Uppställning</legend>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className={buttonClass(!ownSetup)}
                      aria-pressed={!ownSetup}
                      onClick={() => setOwnSetup(false)}
                    >
                      Färdig uppställning
                    </button>
                    <button
                      type="button"
                      className={buttonClass(ownSetup)}
                      aria-pressed={ownSetup}
                      onClick={() => setOwnSetup(true)}
                    >
                      Egen uppställning
                    </button>
                  </div>
                </fieldset>
                {ownSetup && (
                  <button
                    type="button"
                    className={buttonClass(ownGrid)}
                    aria-pressed={ownGrid}
                    onClick={() => setOwnGrid(!ownGrid)}
                  >
                    {ownGrid ? "Med rutnät" : "Utan rutnät"}
                  </button>
                )}
              </>
            )}
          <PrintContentChoice value={content} onChange={setContent} />
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
          <ZoomControls zoom={zoom} setZoom={setZoom} zoomStep={zoomStep} />
          <div className="space-y-2">
            <button
              type="button"
              disabled={exporting || !pages.length}
              onClick={downloadPdf}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-input px-4 py-2.5 text-sm font-medium hover:bg-accent disabled:opacity-60"
            >
              <FileDown className="h-4 w-4" />{" "}
              {exporting ? "Skapar förhandsgranskning…" : "Förhandsgranska & ladda ner PDF"}
            </button>
            <button
              type="button"
              disabled={!pages.length}
              onClick={() => window.print()}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
            >
              <Printer className="h-4 w-4" /> Skriv ut
            </button>
          </div>
          <p className="text-xs text-muted-foreground">
            Välj A4 stående, 100 % skala och inga marginaler.
          </p>
          {pages.length > 0 && (
            <p className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
              {pages.length} arbetsblad · PDF: {totalPages} {totalPages === 1 ? "sida" : "sidor"}.
            </p>
          )}
        </aside>
        <main {...mainProps} className="print-area flex min-w-0 flex-1 flex-col items-center gap-8">
          {showSheet(content) &&
            pages.map((page, index) => (
              <Worksheet
                key={`sheet-${index}`}
                page={page}
                answers={false}
                ownSetup={ownSetup}
                ownGrid={ownGrid}
              />
            ))}
          {showKey(content) &&
            pages.map((page, index) => (
              <Worksheet
                key={`key-${index}`}
                page={page}
                answers
                ownSetup={ownSetup}
                ownGrid={ownGrid}
              />
            ))}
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
              <h2 className="text-lg font-semibold">
                Förhandsgranskning av PDF · {preview.pages} {preview.pages === 1 ? "sida" : "sidor"}
              </h2>
              <button
                type="button"
                onClick={closePreview}
                className="rounded-md px-2 py-1 text-sm hover:bg-accent"
              >
                Stäng
              </button>
            </div>
            <PdfPagesPreview images={preview.images} />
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
                onClick={savePreview}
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
