import { useCallback, useEffect, useRef, useState } from "react";
import { TeacherBadge } from "@/components/TeacherBadge";
import { Link } from "@tanstack/react-router";
import { ArrowLeft, FileDown, Printer, RefreshCw } from "lucide-react";
import {
  ADDITION_GROUPS,
  ADDITION_GRADES,
  ADDITION_MOMENTS,
  generateAdditionMoment,
  supportsAdditionMentalMath,
  type AdditionMomentTask,
} from "@/lib/addition-moments";
import {
  SUBTRACTION_GROUPS,
  SUBTRACTION_GRADES,
  SUBTRACTION_MOMENTS,
  generateSubtractionMoment,
  supportsSubtractionMentalMath,
} from "@/lib/subtraction-moments";
import { pagesLabel, showKey, showSheet, type PrintContent } from "@/lib/print-content";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { PdfPagesPreview } from "./PdfPagesPreview";
import { PrintContentChoice } from "./PrintContentChoice";
import { SetupStyleToggle } from "./SetupStyleToggle";
import { SheetAddSub } from "./SheetAddSub";
import { SheetFractionAddition } from "./SheetFractionAddition";
import { SheetMentalMath } from "./SheetMentalMath";
import { SheetSignedAddition } from "./SheetSignedAddition";
import { SheetTenFriends } from "./SheetTenFriends";
import { ZoomControls } from "./ZoomControls";
import { AdditionWorksheetsPage } from "./AdditionWorksheetsPage";
import { MomentWorksheetsPage } from "./MomentWorksheetsPage";

const buttonClass = (selected: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm font-medium ${selected ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:bg-accent"}`;

const isThreeTermAdditionMoment = (op: "add" | "sub", moment: number) =>
  op === "add" && ((moment >= 25 && moment <= 27) || moment === 33);

export function AdditionMomentsPage({
  op = "add",
  onSettings,
  onAllExercises,
}: {
  op?: "add" | "sub";
  onSettings: () => void;
  onAllExercises: () => void;
}) {
  const [level, setLevel] = useState(1);
  const [moment, setMoment] = useState(1);
  const [multipleMoments, setMultipleMoments] = useState(false);
  const [tasks, setTasks] = useState<AdditionMomentTask[]>([]);
  const [ownSetup, setOwnSetup] = useState(false);
  const [ownGrid, setOwnGrid] = useState(true);
  const [clean, setClean] = useState(false);
  const [headMath, setHeadMath] = useState(false);
  const [showPictures, setShowPictures] = useState(false);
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
  const title = op === "add" ? "Addition" : "Subtraktion";
  const groups = op === "add" ? ADDITION_GROUPS : SUBTRACTION_GROUPS;
  const moments = op === "add" ? ADDITION_MOMENTS : SUBTRACTION_MOMENTS;
  const grades = op === "add" ? ADDITION_GRADES : SUBTRACTION_GRADES;

  const regenerate = useCallback(
    (nextMoment: number, nextLevel: number, nextClean: boolean, nextHeadMath = false) => {
      try {
        const useHeadMath =
          nextHeadMath &&
          (op === "add"
            ? supportsAdditionMentalMath(nextMoment)
            : supportsSubtractionMentalMath(nextMoment));
        const count =
          useHeadMath || (op === "add" && nextMoment === 3)
            ? 30
            : isThreeTermAdditionMoment(op, nextMoment)
              ? nextClean
                ? 6
                : 8
              : 12;
        const nextTasks =
          op === "add"
            ? generateAdditionMoment(nextMoment, count)
            : generateSubtractionMoment(nextMoment, count);
        setTasks(nextTasks);
        setLevel(nextLevel);
        setMoment(nextMoment);
        setHeadMath(useHeadMath);
        setError("");
      } catch (cause) {
        setError(cause instanceof Error ? cause.message : "Uppgifterna kunde inte skapas.");
      }
    },
    [op],
  );
  useEffect(() => {
    regenerate(1, 1, false);
    return () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    };
  }, [regenerate]);

  const changeClean = (nextClean: boolean) => {
    if (isThreeTermAdditionMoment(op, moment)) {
      if (nextClean) {
        setTasks((current) => current.slice(0, 6));
      } else {
        try {
          const extraTasks = generateAdditionMoment(moment, 2);
          setTasks((current) => [...current, ...extraTasks]);
          setError("");
        } catch (cause) {
          setError(cause instanceof Error ? cause.message : "Uppgifterna kunde inte skapas.");
          return;
        }
      }
    }
    setClean(nextClean);
  };

  const changeHeadMath = (nextHeadMath: boolean) => {
    regenerate(moment, level, clean, nextHeadMath);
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
      setFileName(
        `${op === "add" ? "addition" : "subtraktion"}-moment-${moment}-${new Date().toISOString().slice(0, 10)}`,
      );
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

  const group = groups.find((item) => item.level === level)!;
  const setupTasks = tasks.flatMap((entry) => (entry.kind === "setup" ? [entry.task] : []));
  const tenFriendsTasks = op === "add" && moment === 3 ? setupTasks : [];
  const fractionTasks = tasks.flatMap((entry) => (entry.kind === "fraction" ? [entry.task] : []));
  const signedTasks = tasks.flatMap((entry) => (entry.kind === "signed" ? [entry.terms] : []));
  const headMathAvailable =
    op === "add" ? supportsAdditionMentalMath(moment) : supportsSubtractionMentalMath(moment);
  const randomizeInStyle =
    (setupTasks.length > 0 && tenFriendsTasks.length === 0) ||
    (fractionTasks.length > 0 && headMathAvailable);
  const randomize = () => regenerate(moment, level, clean, headMath);
  const pageSize = 6;
  const cleanProgressionLayout = clean && isThreeTermAdditionMoment(op, moment);
  const sheet = (answers: boolean) => {
    if (headMath && headMathAvailable)
      return (
        <SheetMentalMath
          tasks={tasks}
          answers={answers}
          op={op}
          subtitle={`Huvudräkning · Nivå ${level} · Moment ${moment}. ${moments[moment - 1]}`}
        />
      );
    if (tenFriendsTasks.length > 0)
      return <SheetTenFriends tasks={tenFriendsTasks} answers={answers} />;
    if (setupTasks.length > 0) {
      if (clean && !answers) {
        return Array.from({ length: Math.ceil(setupTasks.length / pageSize) }, (_, index) => (
          <SheetAddSub
            key={index}
            tasks={setupTasks.slice(index * pageSize, (index + 1) * pageSize)}
            answers={false}
            ownSetup={ownSetup}
            ownGrid={ownGrid}
            clean
            cleanProgressionLayout={cleanProgressionLayout}
            showHeader={index === 0}
            startIndex={index * pageSize}
            scoreTotal={setupTasks.length}
          />
        ));
      }
      return (
        <SheetAddSub
          tasks={setupTasks}
          answers={answers}
          ownSetup={ownSetup}
          ownGrid={ownGrid}
          cleanProgressionLayout={cleanProgressionLayout}
        />
      );
    }
    if (fractionTasks.length > 0)
      return (
        <SheetFractionAddition
          tasks={fractionTasks}
          answers={answers}
          colors={false}
          showPictures={showPictures}
          op={op}
          showWorking
        />
      );
    if (signedTasks.length > 0)
      return (
        <SheetSignedAddition tasks={signedTasks} answers={answers} op={op} showFractionWorking />
      );
    return null;
  };
  const actualPageCount =
    (clean && setupTasks.length === 12 && showSheet(content) ? 2 : showSheet(content) ? 1 : 0) +
    (showKey(content) ? 1 : 0);

  if (multipleMoments)
    return op === "add" ? (
      <AdditionWorksheetsPage onBack={() => setMultipleMoments(false)} />
    ) : (
      <MomentWorksheetsPage operation="sub" onBack={() => setMultipleMoments(false)} />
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
            <p className="text-sm text-muted-foreground">Nivåbaserade uppgifter · A4</p>
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full shrink-0 space-y-5 rounded-xl border border-border bg-card p-5 lg:sticky lg:top-6 lg:w-72">
          <h2 className="font-display text-lg font-semibold">Inställningar</h2>
          <button
            type="button"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            onClick={onAllExercises}
          >
            <ArrowLeft className="h-4 w-4" /> Alla{" "}
            {op === "add" ? "additionsövningar" : "subtraktionsövningar"}
          </button>
          <fieldset>
            <legend className="mb-2 text-sm font-medium">Komplexitet</legend>
            <div className="flex flex-wrap gap-2">
              <button type="button" className={buttonClass(false)} onClick={onSettings}>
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
          <label className="block text-sm font-medium">
            Huvudnivå
            <select
              className="mt-1 block w-full rounded-md border border-input bg-background px-2 py-1.5"
              value={level}
              onChange={(event) => {
                const next = groups.find((item) => item.level === Number(event.target.value));
                if (next) regenerate(next.first, next.level, clean, headMath);
              }}
            >
              {groups.map((item) => (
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
              onChange={(event) => regenerate(Number(event.target.value), level, clean, headMath)}
            >
              {moments.slice(group.first - 1, group.last).map((label, index) => {
                const number = group.first + index;
                return (
                  <option key={number} value={number}>
                    {number}. {label}
                  </option>
                );
              })}
            </select>
          </label>
          <p className="text-xs text-muted-foreground">
            Rekommenderad årskurs: {grades[moment - 1]}
          </p>
          {setupTasks.length > 0 && tenFriendsTasks.length === 0 && (
            <>
              <SetupStyleToggle
                ownSetup={ownSetup}
                onChange={setOwnSetup}
                showSetupStyle={!headMath}
                clean={clean}
                onCleanChange={changeClean}
                showClean={!headMath}
                onRandomize={randomize}
                randomizeInHeading
                headMath={headMath}
                {...(headMathAvailable ? { onHeadMathChange: changeHeadMath } : {})}
              />
              {ownSetup && !headMath && (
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
          {fractionTasks.length > 0 && headMathAvailable && (
            <SetupStyleToggle
              showSetupStyle={false}
              showClean={false}
              onRandomize={randomize}
              randomizeInHeading
              headMath={headMath}
              onHeadMathChange={changeHeadMath}
              headMathAlternateLabel="Bråkuppgifter"
            />
          )}
          {fractionTasks.length > 0 && !headMath && (
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Bildstöd</legend>
              <div className="flex gap-2">
                <button
                  type="button"
                  className={buttonClass(showPictures)}
                  onClick={() => setShowPictures(true)}
                >
                  Med bilder
                </button>
                <button
                  type="button"
                  className={buttonClass(!showPictures)}
                  onClick={() => setShowPictures(false)}
                >
                  Utan bilder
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
          {!randomizeInStyle && (
            <button
              type="button"
              aria-label="Slumpa"
              title="Slumpa"
              onClick={randomize}
              className="randomize-button flex w-full items-center justify-center gap-2 rounded-lg border border-input px-4 py-2.5 text-sm font-medium hover:bg-accent"
            >
              <RefreshCw aria-hidden="true" className="h-4 w-4" />
            </button>
          )}
          <div className="space-y-2">
            <button
              type="button"
              disabled={exporting || tasks.length === 0}
              onClick={downloadPdf}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-input px-4 py-2.5 text-sm font-medium hover:bg-accent disabled:opacity-60"
            >
              <FileDown className="h-4 w-4" />{" "}
              {exporting ? "Skapar förhandsgranskning…" : "Förhandsgranska & ladda ner PDF"}
            </button>
            <button
              type="button"
              disabled={tasks.length === 0}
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
            {tasks.length} uppgifter · PDF:{" "}
            {clean && setupTasks.length === 12 && showSheet(content)
              ? `${actualPageCount} sidor`
              : pagesLabel(content)}{" "}
            · A4 stående.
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
