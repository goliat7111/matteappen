import { RandomizeButton } from "@/components/RandomizeButton";
import { useCallback, useEffect, useId, useMemo, useRef, useState } from "react";
import { TeacherBadge } from "@/components/TeacherBadge";
import { ArrowLeft, FileDown, Printer } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { ADDITION_GROUPS, ADDITION_MOMENTS } from "@/lib/addition-moments";
import {
  ADDITION_WORKSHEET_GROUPS,
  additionWorksheetLayout,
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
import { SheetMissingAddend } from "./SheetMissingAddend";
import { SheetSignedAddition } from "./SheetSignedAddition";
import { SheetTenFriends } from "./SheetTenFriends";
import { ZoomControls } from "./ZoomControls";

type Mode = "group" | "series" | "custom";
const buttonClass = (selected: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm font-medium ${selected ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:bg-accent"}`;

function shuffleTasks<T>(values: readonly T[]): T[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex]!, result[index]!];
  }
  return result;
}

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
  if (page.layout === "missing-addend") {
    const tasks = page.tasks.map((entry) => {
      if (entry.kind !== "missing-addend") throw new Error("Uppgiften saknar en saknad term.");
      return entry;
    });
    return <SheetMissingAddend tasks={tasks} answers={answers} />;
  }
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
  const [mode, setMode] = useState<Mode>("custom");
  const [groupIndex, setGroupIndex] = useState(0);
  const [selected, setSelected] = useState<number[]>([]);
  const [pageCount, setPageCount] = useState("1");
  const [countOverrides, setCountOverrides] = useState<Record<number, string>>({});
  const [pages, setPages] = useState<AdditionWorksheet[]>([]);
  const [scrambled, setScrambled] = useState(false);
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
  const momentLegendId = useId();

  useEffect(
    () => () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    },
    [],
  );

  const group = ADDITION_WORKSHEET_GROUPS[groupIndex]!;
  const presetGroups = mode === "series" ? additionWorksheetSeries(groupIndex) : [group];
  const generationGroups = mode === "group" ? [group] : mode === "series" ? presetGroups : [];
  const presetMoments = [...new Set(presetGroups.flatMap((item) => item.moments))];
  const layout = selected.length ? additionWorksheetLayout(selected[0]!) : null;
  const perPage = layout ? additionWorksheetPageSize(layout) : 12;
  const minPageCount =
    mode === "custom"
      ? Math.max(1, Math.ceil(selected.length / perPage))
      : Math.max(
          1,
          ...generationGroups.map((item) =>
            Math.ceil(item.moments.length / additionWorksheetPageSize(item.layout)),
          ),
        );
  const tasksPerPage =
    mode === "custom"
      ? perPage
      : generationGroups.reduce((total, item) => total + additionWorksheetPageSize(item.layout), 0);
  const maxPageCount = Math.max(1, Math.floor(1200 / tasksPerPage));
  const pageCountValue = Number(pageCount);
  const validPageCount =
    Number.isSafeInteger(pageCountValue) &&
    pageCountValue >= minPageCount &&
    pageCountValue <= maxPageCount;
  const selections = useMemo(
    () =>
      selected.length && validPageCount
        ? distributeAdditionMoments(selected, pageCountValue * perPage).map(
            ({ moment, count }) => ({
              moment,
              count: Number(countOverrides[moment] ?? count),
            }),
          )
        : [],
    [selected, validPageCount, pageCountValue, perPage, countOverrides],
  );
  const create = useCallback(
    (scrambleMode = scrambled) => {
      if (mode === "custom" && selected.length === 0) {
        setPages([]);
        setError("");
        return;
      }
      if (!validPageCount) {
        setPages([]);
        setError(`Ange mellan ${minPageCount} och ${maxPageCount} sidor.`);
        return;
      }
      try {
        let next: AdditionWorksheet[];
        if (mode === "custom") {
          next = createAdditionWorksheets(selections, Math.random, pageCountValue);
        } else {
          const groups =
            mode === "group"
              ? [ADDITION_WORKSHEET_GROUPS[groupIndex]!]
              : additionWorksheetSeries(groupIndex);
          next = groups.flatMap((item) =>
            createAdditionWorksheets(
              distributeAdditionMoments(
                item.moments,
                pageCountValue * additionWorksheetPageSize(item.layout),
              ),
            ),
          );
        }
        if (scrambleMode) {
          next = next.map((page) => ({
            ...page,
            tasks: shuffleTasks(page.tasks),
          }));
        }
        setPages(next);
        setError("");
      } catch (cause) {
        setPages([]);
        setError(cause instanceof Error ? cause.message : "Arbetsbladen kunde inte skapas.");
      }
    },
    [
      mode,
      groupIndex,
      selected,
      selections,
      pageCountValue,
      validPageCount,
      minPageCount,
      maxPageCount,
      scrambled,
    ],
  );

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
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center gap-4">
          <TeacherBadge />
          <div className="min-w-0 flex-1">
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
                  ["custom", "Välj moment"],
                  ["group", "Momentgrupp"],
                ] as const
              ).map(([value, label]) => (
                <button
                  key={value}
                  type="button"
                  className={buttonClass(mode === value)}
                  aria-pressed={mode === value}
                  onClick={() => setMode(value)}
                >
                  {label}
                </button>
              ))}
            </div>
          </fieldset>
          {mode !== "custom" ? (
            <>
              <label className="block text-sm font-medium">
                {mode === "series" ? "Seriens första blad" : "Momentgrupp"}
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
                      disabled={mode === "series" && additionWorksheetSeries(index).length < 2}
                    >
                      Nivå {item.level}
                      {String.fromCharCode(
                        97 +
                          ADDITION_WORKSHEET_GROUPS.slice(0, index).filter(
                            (previous) => previous.level === item.level,
                          ).length,
                      )}{" "}
                      – moment{" "}
                      {(mode === "series" && item.layout === "three-terms"
                        ? item.moments.slice(0, 2)
                        : item.moments
                      ).join(", ")}{" "}
                      · {item.label}
                    </option>
                  ))}
                </select>
                <span className="mt-1 block text-xs font-normal text-muted-foreground">
                  {mode === "series"
                    ? group.layout === "three-terms"
                      ? "Varje blad med åtta uppgifter blandar två närliggande moment."
                      : "Varje blad följer samma bladlayout. Grupperna kan överlappa ett moment."
                    : "Uppgifterna fördelas jämnt och grupperas efter moment."}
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
              <fieldset aria-labelledby={momentLegendId}>
                <legend className="mb-2 flex w-full items-center justify-between gap-2 text-sm font-medium">
                  <span id={momentLegendId}>Välj moment</span>
                  <button
                    type="button"
                    disabled={selected.length === 0}
                    onClick={() => {
                      setSelected([]);
                      setCountOverrides({});
                    }}
                    className="rounded-md border border-input px-2 py-1 text-xs font-medium hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    Rensa val
                  </button>
                </legend>
                <p className="mb-2 text-xs text-muted-foreground">
                  Moment med en annan bladlayout är gråmarkerade. Avmarkera alla för att välja en
                  annan layout.
                </p>
                <div className="max-h-80 space-y-3 overflow-y-auto rounded-md border border-input p-2">
                  {ADDITION_GROUPS.map((item) => (
                    <div key={item.level}>
                      <p className="mb-1 text-xs font-semibold">
                        Nivå {item.level} – {item.label}
                      </p>
                      {ADDITION_MOMENTS.slice(item.first - 1, item.last).map((label, index) => {
                        const moment = item.first + index;
                        const disabled =
                          layout !== null && additionWorksheetLayout(moment) !== layout;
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
                                const checked = event.currentTarget.checked;
                                if (!checked) {
                                  setCountOverrides((current) => {
                                    const next = { ...current };
                                    delete next[moment];
                                    return next;
                                  });
                                }
                                setSelected((previous) =>
                                  checked
                                    ? [...previous, moment].sort((a, b) => a - b)
                                    : previous.filter((value) => value !== moment),
                                );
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
              {selections.length > 0 && (
                <fieldset className="space-y-2">
                  <legend className="mb-2 flex items-start gap-1 text-sm font-medium">
                    <span>Antal uppgifter per moment</span>
                    <Popover>
                      <PopoverTrigger asChild>
                        <button
                          type="button"
                          aria-label="Information om antalet uppgifter per moment"
                          className="relative -top-1 inline-flex size-5 shrink-0 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          <span className="flex size-3.5 items-center justify-center rounded-full bg-info font-serif text-[10px] font-bold leading-none text-sheet-paper">
                            i
                          </span>
                        </button>
                      </PopoverTrigger>
                      <PopoverContent side="top" align="end" className="z-[60] text-sm">
                        Ändra antalet för att betona valda moment. Uppgifterna måste rymmas på de
                        valda sidorna.
                      </PopoverContent>
                    </Popover>
                  </legend>
                  {selections.map(({ moment, count }) => (
                    <label key={moment} className="flex items-center justify-between gap-2 text-xs">
                      <span>Moment {moment}</span>
                      <span>{count} uppgifter</span>
                      <input
                        type="number"
                        aria-label={`Antal uppgifter för moment ${moment}`}
                        min={1}
                        max={pageCountValue * perPage}
                        step={1}
                        value={countOverrides[moment] ?? count}
                        onChange={(event) =>
                          setCountOverrides((current) => ({
                            ...current,
                            [moment]: event.target.value,
                          }))
                        }
                        className="w-16 rounded-md border border-input bg-background px-2 py-1"
                      />
                    </label>
                  ))}
                  <button
                    type="button"
                    onClick={() => {
                      const nextScrambled = !scrambled;
                      setScrambled(nextScrambled);
                      create(nextScrambled);
                    }}
                    className="mode-toggle-button w-full rounded-md px-3 py-2 text-sm font-semibold"
                  >
                    {scrambled ? "Unscramble" : "Scramble"}
                  </button>
                </fieldset>
              )}
            </>
          )}
          <div className="flex items-center gap-2">
            <label className="flex min-w-0 flex-1 items-center justify-between gap-2 text-sm font-medium">
              <span>Antal sidor</span>
              <input
                type="number"
                min={minPageCount}
                max={maxPageCount}
                step={1}
                value={pageCount}
                className="w-16 rounded-md border border-input bg-background px-2 py-1"
                onChange={(event) => setPageCount(event.target.value)}
              />
            </label>
            <RandomizeButton onClick={() => create()} />
          </div>
          {pages.length > 0 &&
            (pages[0]!.layout === "setup" || pages[0]!.layout === "three-terms") && (
              <>
                <fieldset>
                  <legend className="mb-2 text-sm font-medium">Uppställning</legend>
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      className={`mode-toggle-button ${buttonClass(true)}`}
                      onClick={() => setOwnSetup((current) => !current)}
                    >
                      {ownSetup ? "Uppställning" : "Ej uppställning"}
                    </button>
                    {ownSetup && (
                      <button
                        type="button"
                        className={`mode-toggle-button ${buttonClass(true)}`}
                        onClick={() => setOwnGrid(!ownGrid)}
                      >
                        {ownGrid ? "Utan rutnät" : "Med rutnät"}
                      </button>
                    )}
                  </div>
                </fieldset>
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
