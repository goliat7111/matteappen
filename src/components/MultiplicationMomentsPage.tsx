import { useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, FileDown, Printer, RefreshCw } from "lucide-react";
import {
  generateMultiplicationMoment,
  MULTIPLICATION_GRADES,
  MULTIPLICATION_GROUPS,
  MULTIPLICATION_MOMENTS,
  type MultiplicationMomentTask,
} from "@/lib/multiplication-moments";
import { showKey, showSheet, type PrintContent } from "@/lib/print-content";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { PdfPagesPreview } from "./PdfPagesPreview";
import { PrintContentChoice } from "./PrintContentChoice";
import { SetupStyleToggle } from "./SetupStyleToggle";
import { SheetMultiplicationMoments } from "./SheetMultiplicationMoments";
import { SheetOwnSetup } from "./SheetOwnSetup";
import { SheetSetup } from "./SheetSetup";
import { ZoomControls } from "./ZoomControls";
import { MomentWorksheetsPage } from "./MomentWorksheetsPage";

const buttonClass = (selected: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm font-medium ${selected ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:bg-accent"}`;

export function MultiplicationMomentsPage({ onBack }: { onBack: () => void }) {
  const [multipleMoments, setMultipleMoments] = useState(false);
  const [level, setLevel] = useState(1);
  const [moment, setMoment] = useState(1);
  const [groupTableLimit, setGroupTableLimit] = useState<10 | 12>(10);
  const [showGroupPictures, setShowGroupPictures] = useState(true);
  const [tasks, setTasks] = useState<MultiplicationMomentTask[]>([]);
  const [ownSetup, setOwnSetup] = useState(false);
  const [ownGrid, setOwnGrid] = useState(true);
  const [clean, setClean] = useState(false);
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

  const regenerate = (
    nextMoment: number,
    nextLevel: number,
    nextGroupTableLimit = groupTableLimit,
    nextShowGroupPictures = showGroupPictures,
  ) => {
    try {
      const count =
        nextMoment <= MULTIPLICATION_GROUPS[1].last &&
        (nextMoment !== 1 || nextGroupTableLimit === 12 || !nextShowGroupPictures)
          ? 45
          : 12;
      const next = generateMultiplicationMoment(
        nextMoment,
        count,
        Math.random,
        nextGroupTableLimit,
      );
      setTasks(next);
      setMoment(nextMoment);
      setLevel(nextLevel);
      setGroupTableLimit(nextGroupTableLimit);
      setShowGroupPictures(nextShowGroupPictures);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Uppgifterna kunde inte skapas.");
    }
  };
  useEffect(() => {
    regenerate(1, 1);
    return () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    };
  }, []);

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
      setFileName(`multiplikation-moment-${moment}-${new Date().toISOString().slice(0, 10)}`);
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
  const group = MULTIPLICATION_GROUPS.find((item) => item.level === level)!;
  const setups = tasks.flatMap((entry) => (entry.kind === "setup" ? [entry.task] : []));
  const expressions = tasks.filter(
    (entry): entry is Extract<MultiplicationMomentTask, { kind: "expression" }> =>
      entry.kind === "expression",
  );
  const sheet = (answers: boolean) => {
    if (expressions.length)
      return (
        <SheetMultiplicationMoments
          tasks={expressions}
          answers={answers}
          showPictures={moment !== 1 || (groupTableLimit === 10 && showGroupPictures)}
          compact={moment <= MULTIPLICATION_GROUPS[1].last && tasks.length === 45}
          showConversion={moment === 45}
          showFractionWorking={(moment >= 42 && moment <= 45) || moment === 49}
        />
      );
    if (!setups.length) return null;
    const top = setups.map((task) => task.digits.length);
    const bottom = setups.map((task) => task.m.length);
    const topDigits: [number, number] = [Math.min(...top), Math.max(...top)];
    const bottomDigits: [number, number] = [Math.min(...bottom), Math.max(...bottom)];
    const render = (slice: typeof setups, page: number, isClean: boolean) =>
      ownSetup ? (
        <SheetOwnSetup
          key={`${answers ? "key" : "sheet"}-${page}`}
          tasks={slice}
          answers={answers}
          ownGrid={ownGrid}
          clean={isClean}
          showHeader={page === 0}
          startIndex={page * 6}
          scoreTotal={setups.length}
        />
      ) : (
        <SheetSetup
          key={`${answers ? "key" : "sheet"}-${page}`}
          tasks={slice}
          answers={answers}
          topDigits={topDigits}
          bottomDigits={bottomDigits}
          clean={isClean}
          showHeader={page === 0}
          startIndex={page * 6}
          scoreTotal={setups.length}
        />
      );
    if (clean && !answers)
      return [render(setups.slice(0, 6), 0, true), render(setups.slice(6), 1, true)];
    return render(setups, 0, false);
  };
  const pages =
    (showSheet(content) ? (clean && setups.length ? 2 : 1) : 0) + (showKey(content) ? 1 : 0);

  if (multipleMoments)
    return <MomentWorksheetsPage operation="mul" onBack={() => setMultipleMoments(false)} />;

  return (
    <div className="min-h-screen bg-background">
      <header className="no-print border-b border-border bg-card">
        <div className="mx-auto max-w-6xl px-6 py-4">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Alla räknesätt
          </Link>
          <h1 className="font-display text-2xl font-semibold">Multiplikation</h1>
          <p className="text-sm text-muted-foreground">Nivåbaserade uppgifter · A4</p>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full shrink-0 space-y-5 rounded-xl border border-border bg-card p-5 lg:sticky lg:top-6 lg:w-72">
          <h2 className="font-display text-lg font-semibold">Inställningar</h2>
          <button
            type="button"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            onClick={onBack}
          >
            <ArrowLeft className="h-4 w-4" /> Tidigare övningar
          </button>
          <button
            type="button"
            onClick={() => setMultipleMoments(true)}
            className="w-full rounded-md border border-input px-3 py-2 text-sm font-medium hover:bg-accent"
          >
            Arbetsblad med flera moment
          </button>
          <label className="block text-sm font-medium">
            Huvudnivå
            <select
              className="mt-1 block w-full rounded-md border border-input bg-background px-2 py-1.5"
              value={level}
              onChange={(event) => {
                const next = MULTIPLICATION_GROUPS.find(
                  (item) => item.level === Number(event.target.value),
                );
                if (next) regenerate(next.first, next.level);
              }}
            >
              {MULTIPLICATION_GROUPS.map((item) => (
                <option key={item.level} value={item.level}>
                  Nivå {item.level} – {item.label}
                </option>
              ))}
            </select>
          </label>
          <label className="block text-sm font-medium">
            Moment
            <select
              className="mt-1 block w-full rounded-md border border-input bg-background px-2 py-1.5"
              value={moment}
              onChange={(event) => regenerate(Number(event.target.value), level)}
            >
              {MULTIPLICATION_MOMENTS.slice(group.first - 1, group.last).map((label, index) => (
                <option key={group.first + index} value={group.first + index}>
                  {group.first + index}. {label}
                </option>
              ))}
            </select>
          </label>
          <p className="text-xs text-muted-foreground">
            Rekommenderad årskurs: {MULTIPLICATION_GRADES[moment - 1]}
          </p>
          {moment === 1 && (
            <>
              <div>
                <div className="mb-2 flex items-center justify-between gap-2">
                  <span className="text-sm font-medium">Multiplikationstabeller</span>
                  <button
                    type="button"
                    aria-label="Slumpa"
                    title="Slumpa"
                    onClick={() => regenerate(moment, level)}
                    className="randomize-button inline-flex size-9 shrink-0 items-center justify-center rounded-md border border-input text-sm font-medium hover:bg-accent"
                  >
                    <RefreshCw aria-hidden="true" className="h-4 w-4" />
                  </button>
                </div>
                <div className="flex flex-wrap gap-2">
                  {([10, 12] as const).map((limit) => (
                    <button
                      key={limit}
                      type="button"
                      className={buttonClass(groupTableLimit === limit)}
                      aria-pressed={groupTableLimit === limit}
                      onClick={() => regenerate(moment, level, limit)}
                    >
                      {limit === 10 ? "1–10" : "1–12 · Utmaning"}
                    </button>
                  ))}
                </div>
              </div>
              <div>
                <button
                  type="button"
                  className={`${buttonClass(groupTableLimit === 10 && showGroupPictures)} disabled:cursor-not-allowed disabled:opacity-60`}
                  disabled={groupTableLimit === 12}
                  onClick={() => regenerate(moment, level, groupTableLimit, !showGroupPictures)}
                >
                  {groupTableLimit === 10 && showGroupPictures ? "Utan bildstöd" : "Med bildstöd"}
                </button>
                {groupTableLimit === 12 && (
                  <p className="mt-1 text-xs text-muted-foreground">
                    Utmaningen visas utan bildstöd.
                  </p>
                )}
              </div>
            </>
          )}
          {setups.length > 0 && (
            <>
              <SetupStyleToggle
                ownSetup={ownSetup}
                onChange={setOwnSetup}
                clean={clean}
                onCleanChange={setClean}
              />
              {ownSetup && (
                <fieldset>
                  <legend className="mb-2 text-sm font-medium">Rutnät i rutan</legend>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      className={buttonClass(ownGrid)}
                      onClick={() => setOwnGrid(true)}
                    >
                      Med rutnät
                    </button>
                    <button
                      type="button"
                      className={buttonClass(!ownGrid)}
                      onClick={() => setOwnGrid(false)}
                    >
                      Utan rutnät
                    </button>
                  </div>
                </fieldset>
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
          {moment !== 1 && (
            <button
              type="button"
              aria-label="Slumpa"
              title="Slumpa"
              onClick={() => regenerate(moment, level)}
              className="randomize-button flex w-full items-center justify-center gap-2 rounded-lg border border-input px-4 py-2.5 text-sm font-medium hover:bg-accent"
            >
              <RefreshCw aria-hidden="true" className="h-4 w-4" />
            </button>
          )}
          <div className="space-y-2">
            <button
              type="button"
              disabled={exporting || !tasks.length}
              onClick={downloadPdf}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-input px-4 py-2.5 text-sm font-medium hover:bg-accent disabled:opacity-60"
            >
              <FileDown className="h-4 w-4" />{" "}
              {exporting ? "Skapar förhandsgranskning…" : "Förhandsgranska & ladda ner PDF"}
            </button>
            <button
              type="button"
              disabled={!tasks.length}
              onClick={() => window.print()}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90 disabled:opacity-60"
            >
              <Printer className="h-4 w-4" /> Skriv ut
            </button>
          </div>
          <p className="text-xs text-muted-foreground">
            Välj A4 stående, 100 % skala och inga marginaler.
          </p>
          <p className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
            {tasks.length} uppgifter · PDF: {pages} {pages === 1 ? "sida" : "sidor"} · A4 stående.
          </p>
        </aside>
        <main {...mainProps} className="print-area flex min-w-0 flex-1 flex-col items-center gap-8">
          {showSheet(content) && sheet(false)}
          {showKey(content) && sheet(true)}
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
