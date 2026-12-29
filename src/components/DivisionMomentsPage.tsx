import { Fragment, useEffect, useRef, useState } from "react";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, FileDown, Printer, RefreshCw } from "lucide-react";
import {
  DIVISION_GRADES,
  DIVISION_GROUPS,
  DIVISION_MOMENT_48A,
  DIVISION_MOMENT_50A,
  DIVISION_MOMENT_50B,
  DIVISION_MOMENTS,
  DIVISION_SPLIT_MOMENTS,
  generateDivisionMoment,
  type DivisionMomentId,
  type DivisionMomentTask,
} from "@/lib/division-moments";
import { showKey, showSheet, type PrintContent } from "@/lib/print-content";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { PdfPagesPreview } from "./PdfPagesPreview";
import { PrintContentChoice } from "./PrintContentChoice";
import { SheetDivision } from "./SheetDivision";
import { SheetDivisionMoments } from "./SheetDivisionMoments";
import { ZoomControls } from "./ZoomControls";
import { MomentWorksheetsPage } from "./MomentWorksheetsPage";

const buttonClass = (selected: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm font-medium ${selected ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:bg-accent"}`;

function momentNumberFor(moment: DivisionMomentId): number {
  if (typeof moment === "number") return moment;
  const split = DIVISION_SPLIT_MOMENTS.find((item) => item.id === moment);
  if (!split) throw new Error("Okänt divisionsmoment.");
  return split.number;
}

function momentDetails(moment: DivisionMomentId) {
  const number = momentNumberFor(moment);
  const variants = DIVISION_SPLIT_MOMENTS.filter((item) => item.number === number);
  const index = variants.findIndex((item) => item.id === moment);
  const suffix = variants.length
    ? String.fromCharCode(97 + (index < 0 ? variants.length : index))
    : "";
  const label = index >= 0 ? variants[index]!.label : DIVISION_MOMENTS[number - 1]!;
  return {
    number,
    label,
    display: `${number}${suffix ? ` ${suffix}` : ""}`,
    file: `${number}${suffix}`,
  };
}

export function DivisionMomentsPage({ onBack }: { onBack: () => void }) {
  const [multipleMoments, setMultipleMoments] = useState(false);
  const [group, setGroup] = useState(0);
  const [moment, setMoment] = useState<DivisionMomentId>(1);
  const [pictures, setPictures] = useState(true);
  const [ownSetup, setOwnSetup] = useState(true);
  const [tasks, setTasks] = useState<DivisionMomentTask[]>([]);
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

  useEffect(() => {
    try {
      setTasks(generateDivisionMoment(1, 12));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Uppgifterna kunde inte skapas.");
    }
    return () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    };
  }, []);

  const regenerate = (nextMoment: DivisionMomentId, nextGroup: number, nextPictures = pictures) => {
    try {
      const number = momentNumberFor(nextMoment);
      const count = number <= 12 && (number > 2 || !nextPictures) ? 45 : 12;
      const next = generateDivisionMoment(nextMoment, count);
      setTasks(next);
      setMoment(nextMoment);
      setGroup(nextGroup);
      setPictures(nextPictures);
      setError("");
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "Uppgifterna kunde inte skapas.");
    }
  };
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
      const fileMoment = momentDetails(moment).file;
      setFileName(`division-moment-${fileMoment}-${new Date().toISOString().slice(0, 10)}`);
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
  const selectedGroup = DIVISION_GROUPS[group]!;
  const { number: momentNumber, display: momentDisplay, label } = momentDetails(moment);
  const sheet = (answers: boolean) => {
    if (momentNumber >= 13 && momentNumber <= 42) {
      const setups = tasks.map((task) => {
        if (!task.setup) throw new Error("Divisionsuppställningen saknas.");
        return task.setup;
      });
      return (
        <SheetDivision
          tasks={setups}
          answers={answers}
          ownSetup={ownSetup}
          subtitleOverride={`${momentDisplay}. ${label}`}
        />
      );
    }
    return (
      <SheetDivisionMoments
        tasks={tasks}
        moment={momentNumber}
        label={label}
        subtitleOverride={`${momentDisplay}. ${label}`}
        fractionWorking={
          moment === DIVISION_MOMENT_48A
            ? "direct-numerator"
            : moment === DIVISION_MOMENT_50A || moment === DIVISION_MOMENT_50B
              ? "common-denominator"
              : "invert"
        }
        answers={answers}
        showPictures={pictures}
      />
    );
  };
  const pages = Number(showSheet(content)) + Number(showKey(content));
  if (multipleMoments)
    return <MomentWorksheetsPage operation="div" onBack={() => setMultipleMoments(false)} />;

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
          <h1 className="font-display text-2xl font-semibold">Division</h1>
          <p className="text-sm text-muted-foreground">Nivåbaserade uppgifter · A4</p>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full shrink-0 space-y-5 rounded-xl border border-border bg-card p-5 lg:sticky lg:top-6 lg:w-72">
          <h2 className="font-display text-lg font-semibold">Inställningar</h2>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Komplexitet</legend>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={buttonClass(false)} onClick={onBack}>
                Egna inställningar
              </button>
              <button type="button" className={buttonClass(true)} aria-pressed="true">
                Nivåbaserat
              </button>
            </div>
          </fieldset>
          <button
            type="button"
            onClick={() => setMultipleMoments(true)}
            className="w-full rounded-md border border-input px-3 py-2 text-sm font-medium hover:bg-accent"
          >
            Arbetsblad med flera moment
          </button>
          <div className="text-sm font-medium">
            <div className="flex items-center justify-between gap-2">
              <label htmlFor="division-main-level">Huvudnivå</label>
              <button
                type="button"
                aria-label="Slumpa"
                title="Slumpa"
                onClick={() => regenerate(moment, group)}
                className="randomize-button inline-flex size-9 shrink-0 items-center justify-center rounded-lg border border-input hover:bg-accent"
              >
                <RefreshCw aria-hidden="true" className="h-4 w-4" />
              </button>
            </div>
            <select
              id="division-main-level"
              className="mt-1 block w-full rounded-md border border-input bg-background px-2 py-1.5"
              value={group}
              onChange={(event) => {
                const next = Number(event.target.value);
                const first = DIVISION_GROUPS[next]!.first;
                regenerate(
                  DIVISION_SPLIT_MOMENTS.find((item) => item.number === first)?.id ?? first,
                  next,
                );
              }}
            >
              {DIVISION_GROUPS.map((item, index) => (
                <option key={item.first} value={index}>
                  Nivå {index + 1} – {item.label}
                </option>
              ))}
            </select>
          </div>
          <label className="block text-sm font-medium">
            Moment
            <select
              className="mt-1 block w-full rounded-md border border-input bg-background px-2 py-1.5"
              value={moment}
              onChange={(event) => {
                const extra = DIVISION_SPLIT_MOMENTS.find((item) => item.id === event.target.value);
                regenerate(extra?.id ?? Number(event.target.value), group);
              }}
            >
              {DIVISION_MOMENTS.slice(selectedGroup.first - 1, selectedGroup.last).map(
                (text, index) => {
                  const number = selectedGroup.first + index;
                  const extras = DIVISION_SPLIT_MOMENTS.filter((item) => item.number === number);
                  return (
                    <Fragment key={number}>
                      {extras.map((extra, i) => (
                        <option key={extra.id} value={extra.id}>
                          {number} {String.fromCharCode(97 + i)}. {extra.label}
                        </option>
                      ))}
                      <option value={number}>
                        {number}
                        {extras.length ? ` ${String.fromCharCode(97 + extras.length)}` : ""}. {text}
                      </option>
                    </Fragment>
                  );
                },
              )}
            </select>
          </label>
          <p className="text-xs text-muted-foreground">
            Rekommenderad årskurs: {DIVISION_GRADES[momentNumber - 1]}
          </p>
          {momentNumber <= 2 && (
            <button
              type="button"
              className={buttonClass(pictures)}
              onClick={() => regenerate(moment, group, !pictures)}
            >
              {pictures ? "Utan bildstöd" : "Med bildstöd"}
            </button>
          )}
          {momentNumber >= 13 && momentNumber <= 42 && (
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Uppställning</legend>
              <div className="flex flex-wrap gap-2">
                <button
                  type="button"
                  className={buttonClass(ownSetup)}
                  aria-pressed={ownSetup}
                  onClick={() => setOwnSetup(true)}
                >
                  Egen uppställning
                </button>
                <button
                  type="button"
                  className={buttonClass(!ownSetup)}
                  aria-pressed={!ownSetup}
                  onClick={() => setOwnSetup(false)}
                >
                  Kort division
                </button>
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
          {tasks.length > 0 && showSheet(content) && sheet(false)}
          {tasks.length > 0 && showKey(content) && sheet(true)}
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
