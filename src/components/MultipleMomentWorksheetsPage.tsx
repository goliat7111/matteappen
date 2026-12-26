import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { ArrowLeft, FileDown, Printer, RefreshCw } from "lucide-react";
import {
  SUBTRACTION_GROUPS,
  SUBTRACTION_MOMENTS,
  generateSubtractionMoment,
  type SubtractionMomentTask,
} from "@/lib/subtraction-moments";
import {
  MULTIPLICATION_GROUPS,
  MULTIPLICATION_MOMENTS,
  generateMultiplicationMoment,
  type MultiplicationMomentTask,
} from "@/lib/multiplication-moments";
import {
  DIVISION_GROUPS,
  DIVISION_MOMENTS,
  generateDivisionMoment,
  type DivisionMomentTask,
} from "@/lib/division-moments";
import { showKey, showSheet, type PrintContent } from "@/lib/print-content";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { PdfPagesPreview } from "./PdfPagesPreview";
import { PrintContentChoice } from "./PrintContentChoice";
import { SheetAddSub } from "./SheetAddSub";
import { SheetFractionAddition } from "./SheetFractionAddition";
import { SheetSignedAddition } from "./SheetSignedAddition";
import { SheetSetup } from "./SheetSetup";
import { SheetOwnSetup } from "./SheetOwnSetup";
import { SheetMultiplicationMoments } from "./SheetMultiplicationMoments";
import { SheetDivision } from "./SheetDivision";
import { SheetDivisionMoments } from "./SheetDivisionMoments";
import { ZoomControls } from "./ZoomControls";

type Operation = "sub" | "mul" | "div";
type Mode = "group" | "custom" | "series";

type MomentGroup = { level?: number; label: string; first: number; last: number };
type WorksheetPage =
  | { operation: "sub"; moments: number[]; tasks: SubtractionMomentTask[] }
  | { operation: "mul"; moments: number[]; tasks: MultiplicationMomentTask[] }
  | { operation: "div"; moments: number[]; tasks: DivisionMomentTask[] };

export function MultipleMomentWorksheetsPage({
  operation,
  onBack,
}: {
  operation: Operation;
  onBack: () => void;
}) {
  const [mode, setMode] = useState<Mode>(operation === "sub" ? "custom" : "group");
  const [groupIndex, setGroupIndex] = useState(0);
  const [selectedMoment, setSelectedMoment] = useState<"all" | number>(1);
  const [selected, setSelected] = useState<number[]>([]);
  const [counts, setCounts] = useState<Record<number, string>>({});
  const [pageSelection, setPageSelection] = useState("1");
  const [pages, setPages] = useState<WorksheetPage[]>([]);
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

  const groups = useMemo<MomentGroup[]>(
    () =>
      operation === "sub"
        ? [...SUBTRACTION_GROUPS]
        : operation === "mul"
          ? [...MULTIPLICATION_GROUPS]
          : [...DIVISION_GROUPS],
    [operation],
  );
  const moments = useMemo(
    () =>
      operation === "sub"
        ? [...SUBTRACTION_MOMENTS]
        : operation === "mul"
          ? [...MULTIPLICATION_MOMENTS]
          : [...DIVISION_MOMENTS],
    [operation],
  );
  const title =
    operation === "sub" ? "Subtraktion" : operation === "mul" ? "Multiplikation" : "Division";

  const defaultCountsFor = (moments: readonly number[]) => {
    const result: Record<number, number> = {};
    moments.forEach((moment, index) => {
      result[moment] =
        Math.floor(12 / moments.length) +
        (index < 12 % moments.length ? 1 : 0);
    });
    return result;
  };

  const momentLayout = (moment: number): string => {
    if (operation === "sub") {
      if (moment <= 27 || (moment >= 29 && moment <= 34)) return "sub-setup";
      if (moment === 28) return "sub-signed";
      if (moment <= 41) return "sub-fraction";
      return "sub-signed";
    }
    if (operation === "mul") {
      if (moment <= 34) return "mul-setup";
      if (moment <= 41) return "mul-decimal";
      if (moment <= 45) return "mul-fraction";
      return "mul-signed";
    }
    if (moment <= 12) return "div-basic";
    if (moment <= 42) return "div-setup";
    if (moment <= 47) return "div-decimal";
    if (moment <= 51) return "div-fraction";
    return "div-signed";
  };
  const layout = selected.length ? momentLayout(selected[0]!) : null;

  const create = useCallback(() => {
    try {
      const selectedMoments =
        mode === "custom" || mode === "series"
          ? selected
          : selectedMoment === "all"
            ? Array.from(
                { length: groups[groupIndex]!.last - groups[groupIndex]!.first + 1 },
                (_, index) => groups[groupIndex]!.first + index,
              )
            : [selectedMoment];
      if (!selectedMoments.length) {
        setPages([]);
        setError("");
        return;
      }

      const selections = selectedMoments.map((moment, index) => {
        const defaults = defaultCountsFor(selectedMoments);
        const count =
          counts[moment] !== undefined
            ? Number(counts[moment])
            : defaults[moment]!;
        return { moment, count: Number.isInteger(count) && count > 0 ? count : 1 };
      });

      let entries: Array<{
        moment: number;
        task: SubtractionMomentTask | MultiplicationMomentTask | DivisionMomentTask;
      }> = [];
      const requestedPageCount =
        Number.isInteger(Number(pageSelection)) && Number(pageSelection) > 0
          ? Number(pageSelection)
          : 1;
      selections.forEach(({ moment, count }) => {
        const countPerPage =
          counts[moment] !== undefined
            ? Number(counts[moment])
            : count;
        const countForAllPages =
          Number.isInteger(countPerPage) && countPerPage > 0
            ? countPerPage * requestedPageCount
            : requestedPageCount;
        if (operation === "sub") {
          entries.push(
            ...Array.from(
              { length: Math.ceil(countForAllPages / 24) },
              (_, batchIndex) =>
                generateSubtractionMoment(
                  moment,
                  Math.min(24, countForAllPages - batchIndex * 24),
                ),
            ).flat().map((task) => ({ moment, task })),
          );
        } else if (operation === "mul") {
          entries.push(
            ...Array.from(
              { length: Math.ceil(countForAllPages / 24) },
              (_, batchIndex) =>
                generateMultiplicationMoment(
                  moment,
                  Math.min(24, countForAllPages - batchIndex * 24),
                ),
            ).flat().map((task) => ({ moment, task })),
          );
        } else {
          entries.push(
            ...Array.from(
              { length: Math.ceil(countForAllPages / 24) },
              (_, batchIndex) =>
                generateDivisionMoment(
                  moment,
                  Math.min(24, countForAllPages - batchIndex * 24),
                ),
            ).flat().map((task) => ({ moment, task })),
          );
        }
      });

      const next: WorksheetPage[] = [];
      for (let start = 0; start < entries.length; start += 12) {
        const slice = entries.slice(start, start + 12);
        const pageMoments = [...new Set(slice.map((entry) => entry.moment))];
        if (operation === "sub") {
          next.push({
            operation,
            moments: pageMoments,
            tasks: slice.map((entry) => entry.task as SubtractionMomentTask),
          });
        } else if (operation === "mul") {
          next.push({
            operation,
            moments: pageMoments,
            tasks: slice.map((entry) => entry.task as MultiplicationMomentTask),
          });
        } else {
          next.push({
            operation,
            moments: pageMoments,
            tasks: slice.map((entry) => entry.task as DivisionMomentTask),
          });
        }
      }
      setPages(next);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Arbetsbladen kunde inte skapas.");
    }
  }, [operation, mode, groupIndex, selectedMoment, selected, counts, pageSelection, groups]);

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
      setFileName(`${title.toLowerCase()}-flera-moment-${new Date().toISOString().slice(0, 10)}`);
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

  const renderSubtractionPage = (
    page: Extract<WorksheetPage, { operation: "sub" }>,
    answers: boolean,
    startIndex: number,
  ) => {
    const setup = page.tasks.flatMap((entry) => (entry.kind === "setup" ? [entry.task] : []));
    const fraction = page.tasks.flatMap((entry) => (entry.kind === "fraction" ? [entry.task] : []));
    const signed = page.tasks.flatMap((entry) => (entry.kind === "signed" ? [entry.terms] : []));
    const subtitle = `Moment ${page.moments.join(", ")}`;
    if (setup.length)
      return (
        <SheetAddSub
          tasks={setup}
          answers={answers}
          ownSetup={ownSetup}
          ownGrid={ownGrid}
          startIndex={startIndex}
          scoreTotal={startIndex + setup.length}
          subtitleOverride={subtitle}
        />
      );
    if (fraction.length)
      return (
        <SheetFractionAddition
          tasks={fraction}
          answers={answers}
          colors={false}
          showPictures={false}
          op="sub"
          showWorking
          subtitleOverride={subtitle}
        />
      );
    return (
      <SheetSignedAddition
        tasks={signed}
        answers={answers}
        op="sub"
        showFractionWorking
        subtitleOverride={subtitle}
      />
    );
  };

  const renderMultiplicationPage = (
    page: Extract<WorksheetPage, { operation: "mul" }>,
    answers: boolean,
    startIndex: number,
  ) => {
    const expressions = page.tasks.filter(
      (entry): entry is Extract<MultiplicationMomentTask, { kind: "expression" }> =>
        entry.kind === "expression",
    );
    if (expressions.length)
      return (
        <SheetMultiplicationMoments
          tasks={expressions}
          answers={answers}
          showPictures
        />
      );
    const setups = page.tasks.flatMap((entry) => (entry.kind === "setup" ? [entry.task] : []));
    if (!setups.length) return null;
    const topDigits: [number, number] = [
      Math.min(...setups.map((task) => task.digits.length)),
      Math.max(...setups.map((task) => task.digits.length)),
    ];
    const bottomDigits: [number, number] = [
      Math.min(...setups.map((task) => task.m.length)),
      Math.max(...setups.map((task) => task.m.length)),
    ];
    return ownSetup ? (
      <SheetOwnSetup
        tasks={setups}
        answers={answers}
        ownGrid={ownGrid}
        startIndex={startIndex}
        scoreTotal={startIndex + setups.length}
      />
    ) : (
      <SheetSetup
        tasks={setups}
        answers={answers}
        topDigits={topDigits}
        bottomDigits={bottomDigits}
        startIndex={startIndex}
        scoreTotal={startIndex + setups.length}
      />
    );
  };

  const renderDivisionPage = (
    page: Extract<WorksheetPage, { operation: "div" }>,
    answers: boolean,
    startIndex: number,
  ) => {
    const number = page.moments[0]!;
    if (number >= 13 && number <= 42) {
      const setups = page.tasks.map((task) => {
        if (!task.setup) throw new Error("Divisionsuppställningen saknas.");
        return task.setup;
      });
      return (
        <SheetDivision
          tasks={setups}
          answers={answers}
          ownSetup={ownSetup}
          startIndex={startIndex}
          scoreTotal={startIndex + setups.length}
        />
      );
    }
    return (
      <SheetDivisionMoments
        tasks={page.tasks}
        moment={number}
        label={DIVISION_MOMENTS[number - 1]!}
        answers={answers}
        showPictures
      />
    );
  };

  const renderPage = (page: WorksheetPage, answers: boolean, startIndex: number) =>
    page.operation === "sub"
      ? renderSubtractionPage(page, answers, startIndex)
      : page.operation === "mul"
        ? renderMultiplicationPage(page, answers, startIndex)
        : renderDivisionPage(page, answers, startIndex);

  const pageCount = (showSheet(content) ? pages.length : 0) + (showKey(content) ? 1 : 0);

  return (
    <div className="min-h-screen bg-background">
      <header className="no-print border-b border-border bg-card">
        <div className="mx-auto max-w-6xl px-6 py-4">
          <button
            type="button"
            onClick={onBack}
            className="mb-2 inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Tillbaka till nivåbaserad {title.toLowerCase()}
          </button>
          <h1 className="font-display text-2xl font-semibold">{title}</h1>
          <p className="text-sm text-muted-foreground">Arbetsblad med flera moment · A4</p>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full shrink-0 space-y-5 rounded-xl border border-border bg-card p-5 lg:sticky lg:top-6 lg:w-72">
          <button
            type="button"
            onClick={onBack}
            className="inline-flex w-full items-center gap-1.5 rounded-md border border-input px-3 py-2 text-sm font-medium hover:bg-accent"
          >
            <ArrowLeft className="h-4 w-4" /> Tillbaka
          </button>
          <h2 className="font-display text-lg font-semibold">Inställningar</h2>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Val</legend>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setMode("custom")}
                className={`rounded-md border px-3 py-1.5 text-sm font-medium ${mode === "custom" || mode === "series" ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:bg-accent"}`}
              >
                Skapa egna arbetsblad
              </button>
              <button
                type="button"
                onClick={() => setMode("group")}
                className={`rounded-md border px-3 py-1.5 text-sm font-medium ${mode === "group" ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:bg-accent"}`}
              >
                Huvudnivå
              </button>
            </div>
          </fieldset>
          {mode === "group" ? (
            <>
              <label className="block text-sm font-medium">
                Huvudnivå
                <select
                  className="mt-1 block w-full rounded-md border border-input bg-background px-2 py-1.5"
                  value={groupIndex}
                  onChange={(event) => {
                    const nextIndex = Number(event.target.value);
                    setGroupIndex(nextIndex);
                    setSelectedMoment(groups[nextIndex]!.first);
                  }}
                >
                  {groups.map((group, index) => (
                    <option key={index} value={index}>
                      {index + 1}. {group.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="block text-sm font-medium">
                Moment
                <select
                  className="mt-1 block w-full rounded-md border border-input bg-background px-2 py-1.5"
                  value={selectedMoment}
                  onChange={(event) =>
                    setSelectedMoment(Number(event.target.value))
                  }
                >
                  {Array.from(
                    { length: groups[groupIndex]!.last - groups[groupIndex]!.first + 1 },
                    (_, index) => groups[groupIndex]!.first + index,
                  ).map((moment) => (
                    <option key={moment} value={moment}>
                      {moment}. {moments[moment - 1]}
                    </option>
                  ))}
                </select>
              </label>
              <div className="flex items-end gap-3">
                <label className="block text-sm font-medium">
                  Antal sidor
                  <input
                    type="number"
                    min={1}
                    max={20}
                    step={1}
                    value={pageSelection}
                    onChange={(event) => setPageSelection(event.target.value)}
                    className="mt-1 block w-20 rounded-md border border-input bg-background px-2 py-1.5"
                  />
                </label>
                {operation !== "div" && (
                  <button
                    type="button"
                    aria-pressed={ownSetup}
                    aria-label={ownSetup ? "Växla till uppställning" : "Växla till Ej uppst."}
                    onClick={() => setOwnSetup((current) => !current)}
                    className="rounded-md bg-green-700 px-3 py-1.5 text-sm font-medium text-white hover:bg-green-800"
                  >
                    {ownSetup ? "Uppst." : "Ej uppst."}
                  </button>
                )}
              </div>
              <fieldset className="space-y-2">
                <legend className="mb-2 text-sm font-medium">Antal uppgifter per moment</legend>
                {(selectedMoment === "all"
                  ? Array.from(
                      { length: groups[groupIndex]!.last - groups[groupIndex]!.first + 1 },
                      (_, index) => groups[groupIndex]!.first + index,
                    )
                  : [selectedMoment]
                ).map((moment) => (
                  <label key={moment} className="flex items-center justify-between gap-2 text-xs">
                    <span>{moment}. {moments[moment - 1]}</span>
                    <input
                      type="number"
                      min={1}
                      max={24}
                      step={1}
                      value={counts[moment] ?? 12}
                      onChange={(event) =>
                        setCounts((current) => ({
                          ...current,
                          [moment]: event.target.value,
                        }))
                      }
                      className="w-16 rounded-md border border-input bg-background px-2 py-1"
                    />
                  </label>
                ))}
              </fieldset>
            </>
          ) : (
            <>
              <div className="flex items-start justify-between gap-2">
                <label className="flex items-start gap-2 text-sm font-medium">
                  <input
                    type="checkbox"
                    checked={mode === "series"}
                    onChange={(event) => {
                      if (event.target.checked) {
                        setSelected((current) =>
                          current.length === 0
                            ? current
                            : current.filter(
                                (moment) =>
                                  momentLayout(moment) === momentLayout(current[0]!),
                              ),
                        );
                        setMode("series");
                      } else {
                        setMode("custom");
                      }
                    }}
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
              <button
                type="button"
                onClick={create}
                className="mt-1 inline-flex max-w-full items-center justify-center gap-1.5 rounded-md border border-input px-2 py-1.5 text-xs font-medium leading-tight hover:bg-accent"
              >
                <RefreshCw className="h-3.5 w-3.5 shrink-0" />
                <span className="break-words">Slumpa ny</span>
              </button>
              <fieldset>
                <legend className="mb-2 text-sm font-medium">Välj moment</legend>
                <p className="mb-2 text-xs text-muted-foreground">
                  {mode === "series"
                    ? "Markera ett moment. Övningar med annan bladlayout gråmarkeras i listan."
                    : "Alla övningar kan väljas fritt."}
                </p>
                <div className="max-h-72 space-y-1 overflow-y-auto rounded-md border border-input p-2 pr-1">
                  {moments.map((label, index) => {
                    const moment = index + 1;
                    const disabled = false;
                    return (
                      <label
                        key={moment}
                        className={`flex items-start gap-2 py-1 text-sm ${disabled ? "opacity-40" : ""}`}
                      >
                        <input
                          type="checkbox"
                          checked={selected.includes(moment)}
                          disabled={disabled}
                          onChange={(event) =>
                            setSelected((current) =>
                              event.target.checked
                                ? [...current, moment].sort((a, b) => a - b)
                                : current.filter((item) => item !== moment),
                            )
                          }
                        />
                        <span>{moment}. {label}</span>
                      </label>
                    );
                  })}
                </div>
              </fieldset>
              {selected.length > 0 && (
                <fieldset className="space-y-2">
                  <legend className="mb-2 text-sm font-medium">Antal uppgifter per moment</legend>
                  {selected.map((moment) => (
                    <label key={moment} className="flex items-center justify-between gap-2 text-xs">
                      <span>{moment}. {moments[moment - 1]}</span>
                      <input
                        type="number"
                        min={1}
                        max={24}
                        step={1}
                        value={
                          counts[moment] ??
                          defaultCountsFor(selected)[moment]!
                        }
                        onChange={(event) =>
                          setCounts((current) => ({
                            ...current,
                            [moment]: event.target.value,
                          }))
                        }
                        className="w-16 rounded-md border border-input bg-background px-2 py-1"
                      />
                    </label>
                  ))}
                </fieldset>
              )}
            </>
          )}
          {error && <p role="alert" className="text-sm text-destructive">{error}</p>}
          <ZoomControls zoom={zoom} setZoom={setZoom} zoomStep={zoomStep} />
          <button
            type="button"
            disabled={exporting || pages.length === 0}
            onClick={downloadPdf}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-input bg-background px-4 py-3 text-sm font-medium text-foreground hover:bg-accent disabled:opacity-60"
          >
            <FileDown className="h-4 w-4" /> {exporting ? "Skapar PDF…" : "Förhandsgranska & ladda ner PDF"}
          </button>
          <button
            type="button"
            disabled={pages.length === 0}
            onClick={() => window.print()}
            className="mt-2 flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-3 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
          >
            <Printer className="h-4 w-4" /> Skriv ut
          </button>
          <PrintContentChoice value={content} onChange={setContent} />
        </aside>
        <main className="min-w-0 flex-1 space-y-4" {...mainProps}>
          {pages.length === 0 ? (
            <p className="rounded-xl border border-border bg-card p-6 text-sm text-muted-foreground">
              Välj minst ett moment för att skapa arbetsblad.
            </p>
          ) : (
            <>
              {showSheet(content) &&
                pages.map((page, index) => (
                  <div key={`sheet-${index}`}>{renderPage(page, false, index * 12)}</div>
                ))}
              {showKey(content) &&
                pages.map((page, index) => (
                  <div key={`key-${index}`}>{renderPage(page, true, index * 12)}</div>
                ))}
            </>
          )}
        </main>
      </div>
      {preview && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Förhandsgranskning av PDF"
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4"
        >
          <div className="flex max-h-[95vh] w-full max-w-4xl flex-col gap-3 rounded-lg bg-background p-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold">Förhandsgranskning av PDF</h2>
              <button type="button" onClick={closePreview} className="rounded-md px-2 py-1 text-sm hover:bg-accent">
                Stäng
              </button>
            </div>
            <PdfPagesPreview images={preview.images} />
            <div className="flex flex-wrap items-end gap-2">
              <label className="flex-1 text-sm font-medium">
                Filnamn
                <input
                  value={fileName}
                  onChange={(event) => setFileName(event.target.value)}
                  className="mt-1 block w-full rounded-md border border-input bg-background px-2 py-1.5"
                />
              </label>
              <button type="button" onClick={() => window.print()} className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm">
                <Printer className="h-4 w-4" /> Skriv ut
              </button>
              <button type="button" onClick={savePreview} className="inline-flex items-center gap-2 rounded-md border px-3 py-1.5 text-sm">
                <FileDown className="h-4 w-4" /> Ladda ner PDF
              </button>
            </div>
            <p className="text-xs text-muted-foreground">{pageCount} sidor</p>
          </div>
        </div>
      )}
    </div>
  );
}
