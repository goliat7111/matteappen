import { RandomizeButton } from "@/components/RandomizeButton";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { TeacherBadge } from "@/components/TeacherBadge";
import { ArrowLeft, FileDown, Printer } from "lucide-react";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { SUBTRACTION_GROUPS, SUBTRACTION_MOMENTS } from "@/lib/subtraction-moments";
import { MULTIPLICATION_GROUPS, MULTIPLICATION_MOMENTS } from "@/lib/multiplication-moments";
import {
  DIVISION_GROUPS,
  DIVISION_MOMENTS,
  DIVISION_SPLIT_MOMENTS,
  divisionMomentNumber,
} from "@/lib/division-moments";
import {
  createMomentWorksheets,
  distributeMomentSelections,
  momentWorksheetLayout,
  momentWorksheetPageSize,
  type MomentWorksheet,
  type WorksheetMoment,
  type WorksheetOperation,
} from "@/lib/moment-worksheets";
import { showKey, showSheet, type PrintContent } from "@/lib/print-content";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { PdfPagesPreview } from "./PdfPagesPreview";
import { PrintContentChoice } from "./PrintContentChoice";
import { SheetAddSub } from "./SheetAddSub";
import { SheetDivision } from "./SheetDivision";
import { SheetDivisionMoments } from "./SheetDivisionMoments";
import { SheetFractionAddition } from "./SheetFractionAddition";
import { SheetMultiplicationMoments } from "./SheetMultiplicationMoments";
import { SheetOwnSetup } from "./SheetOwnSetup";
import { SheetSetup } from "./SheetSetup";
import { SheetSignedAddition } from "./SheetSignedAddition";
import { ZoomControls } from "./ZoomControls";

const TITLES: Record<WorksheetOperation, string> = {
  sub: "Subtraktion",
  mul: "Multiplikation",
  div: "Division",
};

function shuffleTasks<T>(values: readonly T[]): T[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(Math.random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex]!, result[index]!];
  }
  return result;
}

export function MomentWorksheetSheet({
  page,
  answers,
  ownSetup,
  ownGrid,
}: {
  page: MomentWorksheet;
  answers: boolean;
  ownSetup: boolean;
  ownGrid: boolean;
}) {
  const first = page.tasks[0];
  if (!first) throw new Error("Arbetsbladet saknar uppgifter.");
  const subtitle = `Moment ${[...new Set(page.tasks.map((entry) => entry.moment))].join(", ")}`;

  if (first.operation === "sub") {
    const tasks = page.tasks.map((entry) => {
      if (entry.operation !== "sub") throw new Error("Uppgiften är inte en subtraktion.");
      return entry.task;
    });
    if (page.layout === "sub-setup") {
      const setups = tasks.map((task) => {
        if (task.kind !== "setup") throw new Error("Subtraktionsuppställningen saknas.");
        return task.task;
      });
      return (
        <SheetAddSub
          tasks={setups}
          answers={answers}
          ownSetup={ownSetup}
          ownGrid={ownGrid}
          subtitleOverride={subtitle}
        />
      );
    }
    if (page.layout === "sub-fraction") {
      const fractions = tasks.map((task) => {
        if (task.kind !== "fraction") throw new Error("Bråkuppgiften saknas.");
        return task.task;
      });
      return (
        <SheetFractionAddition
          tasks={fractions}
          answers={answers}
          op="sub"
          colors={false}
          showPictures={false}
          showWorking
          subtitleOverride={subtitle}
        />
      );
    }
    const signed = tasks.map((task) => {
      if (task.kind !== "signed") throw new Error("Uppgiften med tecken saknas.");
      return task.terms;
    });
    return (
      <SheetSignedAddition
        tasks={signed}
        answers={answers}
        op="sub"
        showFractionWorking
        subtitleOverride={subtitle}
      />
    );
  }

  if (first.operation === "mul") {
    const tasks = page.tasks.map((entry) => {
      if (entry.operation !== "mul") throw new Error("Uppgiften är inte en multiplikation.");
      return entry.task;
    });
    if (page.layout === "mul-setup") {
      const setups = tasks.map((task) => {
        if (task.kind !== "setup") throw new Error("Multiplikationsuppställningen saknas.");
        return task.task;
      });
      const top = setups.map((task) => task.digits.length);
      const bottom = setups.map((task) => task.m.length);
      return ownSetup ? (
        <SheetOwnSetup tasks={setups} answers={answers} ownGrid={ownGrid} />
      ) : (
        <SheetSetup
          tasks={setups}
          answers={answers}
          topDigits={[Math.min(...top), Math.max(...top)]}
          bottomDigits={[Math.min(...bottom), Math.max(...bottom)]}
        />
      );
    }
    const expressions = tasks.map((task) => {
      if (task.kind !== "expression") throw new Error("Multiplikationsuttrycket saknas.");
      return task;
    });
    return (
      <SheetMultiplicationMoments
        tasks={expressions}
        answers={answers}
        compact={page.layout === "mul-compact"}
        showPictures
        showConversion={page.layout === "mul-mixed"}
        showFractionWorking={page.layout === "mul-fraction" || page.layout === "mul-mixed"}
      />
    );
  }

  const tasks = page.tasks.map((entry) => {
    if (entry.operation !== "div") throw new Error("Uppgiften är inte en division.");
    return entry.task;
  });
  const moments = page.tasks.flatMap((entry) => (entry.operation === "div" ? [entry.moment] : []));
  if (page.layout.endsWith("-setup")) {
    const setups = tasks.map((task) => {
      if (!task.setup) throw new Error("Divisionsuppställningen saknas.");
      return task.setup;
    });
    return (
      <SheetDivision
        tasks={setups}
        answers={answers}
        ownSetup={ownSetup}
        mixedMoments={new Set(moments).size > 1}
        subtitleOverride={subtitle}
      />
    );
  }
  const number = divisionMomentNumber(first.moment);
  return (
    <SheetDivisionMoments
      tasks={tasks}
      moment={number}
      taskMoments={moments}
      label={DIVISION_MOMENTS[number - 1]!}
      subtitleOverride={subtitle}
      compact={page.layout === "div-compact"}
      answers={answers}
      showPictures
    />
  );
}

export function MomentWorksheetsPage({
  operation,
  onBack,
}: {
  operation: WorksheetOperation;
  onBack: () => void;
}) {
  const [selected, setSelected] = useState<WorksheetMoment[]>([]);
  const [pageCount, setPageCount] = useState("1");
  const [overrides, setOverrides] = useState<Record<string, string>>({});
  const [pages, setPages] = useState<MomentWorksheet[]>([]);
  const [scrambled, setScrambled] = useState(false);
  const [ownSetup, setOwnSetup] = useState(operation === "div");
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
  const title = TITLES[operation];
  const groups =
    operation === "sub"
      ? SUBTRACTION_GROUPS
      : operation === "mul"
        ? MULTIPLICATION_GROUPS
        : DIVISION_GROUPS;
  const names =
    operation === "sub"
      ? SUBTRACTION_MOMENTS
      : operation === "mul"
        ? MULTIPLICATION_MOMENTS
        : DIVISION_MOMENTS;
  const options = useMemo(
    () =>
      groups.map((group, index) => ({
        title: `Nivå ${index + 1} – ${group.label}`,
        moments: names.slice(group.first - 1, group.last).flatMap((label, offset) => {
          const number = group.first + offset;
          const variants =
            operation === "div"
              ? DIVISION_SPLIT_MOMENTS.filter((item) => item.number === number)
              : [];
          return [
            ...variants.map((item, variant) => ({
              id: item.id,
              label: `${number} ${String.fromCharCode(97 + variant)}. ${item.label}`,
            })),
            {
              id: number,
              label: `${number}${variants.length ? ` ${String.fromCharCode(97 + variants.length)}` : ""}. ${label}`,
            },
          ];
        }),
      })),
    [groups, names, operation],
  );
  const layout = selected.length ? momentWorksheetLayout(operation, selected[0]!) : null;
  const perPage = layout ? momentWorksheetPageSize(layout) : 12;
  const minPages = Math.max(1, Math.ceil(selected.length / perPage));
  const maxPages = Math.floor(1200 / perPage);
  const count = Number(pageCount);
  const validPages = Number.isSafeInteger(count) && count >= minPages && count <= maxPages;
  const selections = useMemo(
    () =>
      selected.length && validPages
        ? distributeMomentSelections(selected, count * perPage).map((item) => ({
            ...item,
            count: Number(overrides[String(item.moment)] ?? item.count),
          }))
        : [],
    [selected, validPages, count, perPage, overrides],
  );
  const create = useCallback(
    (scrambleMode = scrambled) => {
      if (!selected.length) {
        setPages([]);
        setError("");
        return;
      }
      if (!validPages) {
        setPages([]);
        setError(`Ange mellan ${minPages} och ${maxPages} sidor.`);
        return;
      }
      try {
        let next = createMomentWorksheets(operation, selections, count);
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
    [selected, validPages, minPages, maxPages, operation, selections, count, scrambled],
  );
  useEffect(() => create(), [create]);
  useEffect(
    () => () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    },
    [],
  );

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
              <ArrowLeft className="h-4 w-4" /> Tillbaka till nivåbaserad {title.toLowerCase()}
            </button>
            <h1 className="font-display text-2xl font-semibold">{title} – flera moment</h1>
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
            <legend className="mb-2 flex w-full items-center justify-between gap-2 text-sm font-medium">
              <span>Välj moment</span>
              <button
                type="button"
                disabled={!selected.length}
                onClick={() => {
                  setSelected([]);
                  setOverrides({});
                }}
                className="rounded-md border border-input px-2 py-1 text-xs font-medium hover:bg-accent disabled:opacity-50"
              >
                Rensa val
              </button>
            </legend>
            <p className="mb-2 text-xs text-muted-foreground">
              {operation === "div"
                ? "Moment med en annan bladlayout är gråmarkerade."
                : "Moment med en annan bladlayout eller andra instruktioner är gråmarkerade."}{" "}
              Avmarkera alla för att välja andra moment.
            </p>
            <div className="max-h-80 space-y-3 overflow-y-auto rounded-md border border-input p-2">
              {options.map((group) => (
                <div key={group.title}>
                  <p className="mb-1 text-xs font-semibold">{group.title}</p>
                  {group.moments.map((item) => {
                    const disabled =
                      layout !== null && momentWorksheetLayout(operation, item.id) !== layout;
                    return (
                      <label
                        key={item.id}
                        className={`flex items-start gap-2 py-1 text-xs ${disabled ? "opacity-40" : ""}`}
                      >
                        <input
                          type="checkbox"
                          checked={selected.includes(item.id)}
                          disabled={disabled}
                          onChange={(event) => {
                            const checked = event.currentTarget.checked;
                            if (!checked) {
                              setOverrides((current) => {
                                const next = { ...current };
                                delete next[String(item.id)];
                                return next;
                              });
                            }
                            setSelected((previous) =>
                              checked
                                ? options
                                    .flatMap((entry) => entry.moments)
                                    .filter(
                                      (entry) =>
                                        previous.includes(entry.id) || entry.id === item.id,
                                    )
                                    .map((entry) => entry.id)
                                : previous.filter((id) => id !== item.id),
                            );
                          }}
                        />
                        <span>{item.label}</span>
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
                    Ändra antalet för att betona valda moment. Uppgifterna måste rymmas på de valda
                    sidorna.
                  </PopoverContent>
                </Popover>
              </legend>
              {selections.map((item) => (
                <label
                  key={item.moment}
                  className="flex items-center justify-between gap-2 text-xs"
                >
                  <span>Moment {item.moment}</span>
                  <span>{item.count} uppgifter</span>
                  <input
                    type="number"
                    aria-label={`Antal uppgifter för moment ${item.moment}`}
                    min={1}
                    max={count * perPage}
                    step={1}
                    value={overrides[String(item.moment)] ?? item.count}
                    onChange={(event) =>
                      setOverrides((current) => ({
                        ...current,
                        [String(item.moment)]: event.target.value,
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
          <div className="flex items-center gap-2">
            <label className="flex min-w-0 flex-1 items-center justify-between gap-2 text-sm font-medium">
              <span>Antal sidor</span>
              <input
                type="number"
                min={minPages}
                max={maxPages}
                step={1}
                value={pageCount}
                className="w-16 rounded-md border border-input bg-background px-2 py-1"
                onChange={(event) => setPageCount(event.target.value)}
              />
            </label>
            <RandomizeButton onClick={() => create()} />
          </div>
          {layout?.endsWith("-setup") && (
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Uppställning</legend>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className="mode-toggle-button rounded-md px-3 py-1.5 text-sm font-medium"
                  onClick={() => setOwnSetup((current) => !current)}
                >
                  {ownSetup ? "Uppställning" : "Ej uppställning"}
                </button>
                {ownSetup && operation !== "div" && (
                  <button
                    type="button"
                    className="mode-toggle-button rounded-md px-3 py-1.5 text-sm font-medium"
                    onClick={() => setOwnGrid((current) => !current)}
                  >
                    {ownGrid ? "Utan rutnät" : "Med rutnät"}
                  </button>
                )}
              </div>
            </fieldset>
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
              {pages.length} arbetsblad · PDF:{" "}
              {pages.length * (Number(showSheet(content)) + Number(showKey(content)))} sidor.
            </p>
          )}
        </aside>
        <main {...mainProps} className="print-area flex min-w-0 flex-1 flex-col items-center gap-8">
          {showSheet(content) &&
            pages.map((page, index) => (
              <MomentWorksheetSheet
                key={`sheet-${index}`}
                page={page}
                answers={false}
                ownSetup={ownSetup}
                ownGrid={ownGrid}
              />
            ))}
          {showKey(content) &&
            pages.map((page, index) => (
              <MomentWorksheetSheet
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
              <label className="flex-1 text-sm">
                Filnamn
                <input
                  value={fileName}
                  onChange={(event) => setFileName(event.target.value)}
                  className="mt-1 block w-full rounded-md border border-input bg-background px-2 py-1.5"
                />
              </label>
              <button
                type="button"
                onClick={savePreview}
                className="rounded-md bg-primary px-4 py-2 text-sm font-medium text-primary-foreground"
              >
                Ladda ner PDF
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
