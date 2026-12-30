import { createFileRoute, Link } from "@tanstack/react-router";
import { TeacherBadge } from "@/components/TeacherBadge";
import { Download, Printer, Shuffle } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { PrintContentChoice, type PrintContent } from "@/components/PrintContentChoice";
import { SheetFractionUnderstanding } from "@/components/SheetFractionUnderstanding";
import { Button } from "@/components/ui/button";
import { ZoomControls } from "@/components/ZoomControls";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { buildSheetsPdf, saveBlob } from "@/lib/exportPdf";
import {
  FRACTION_UNDERSTANDING_MAX_TASKS,
  FRACTION_UNDERSTANDING_MOMENTS,
  FRACTION_UNDERSTANDING_PRESETS,
  fractionUnderstandingPages,
  fractionUnderstandingPageSize,
  makeFractionUnderstandingTasks,
  type FractionUnderstandingMoment,
  type FractionUnderstandingTask,
} from "@/lib/fraction-understanding";

export const Route = createFileRoute("/brakforstaelse")({
  head: () => ({
    meta: [
      { title: "Bråkförståelse – Matteappen" },
      {
        name: "description",
        content: "Skapa arbetsblad och facit för grundläggande bråkförståelse.",
      },
    ],
  }),
  component: FractionUnderstandingPage,
});

const INITIAL_MOMENTS = FRACTION_UNDERSTANDING_PRESETS[0]!.moments;

function FractionUnderstandingPage() {
  const [selected, setSelected] = useState<FractionUnderstandingMoment[]>(INITIAL_MOMENTS);
  const [count, setCount] = useState("12");
  const [tasks, setTasks] = useState<FractionUnderstandingTask[]>(() =>
    makeFractionUnderstandingTasks(INITIAL_MOMENTS, 12, 1),
  );
  const [changed, setChanged] = useState(false);
  const [mode, setMode] = useState<PrintContent>("sheet");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof buildSheetsPdf>>>(null);
  const { mainProps, zoom, setZoom, zoomStep } = useSheetZoom();
  const pages = useMemo(() => fractionUnderstandingPages(tasks), [tasks]);
  const pageSize = fractionUnderstandingPageSize(tasks);

  useEffect(() => {
    setTasks(
      makeFractionUnderstandingTasks(
        INITIAL_MOMENTS,
        12,
        Math.floor(Math.random() * 1_000_000_000),
      ),
    );
  }, []);

  function toggleMoment(moment: FractionUnderstandingMoment) {
    setSelected((previous) =>
      previous.includes(moment) ? previous.filter((id) => id !== moment) : [...previous, moment],
    );
    setChanged(true);
    setError("");
  }

  function createTasks() {
    const number = Number(count);
    if (selected.length === 0) {
      setError("Välj minst ett moment.");
      return;
    }
    if (
      !Number.isInteger(number) ||
      number < selected.length ||
      number > FRACTION_UNDERSTANDING_MAX_TASKS
    ) {
      setError(
        `Ange minst en uppgift per valt moment och högst ${FRACTION_UNDERSTANDING_MAX_TASKS} uppgifter.`,
      );
      return;
    }
    setTasks(
      makeFractionUnderstandingTasks(selected, number, Math.floor(Math.random() * 1_000_000_000)),
    );
    setChanged(false);
    setError("");
  }

  async function exportPdf() {
    setBusy(true);
    setError("");
    try {
      const result = await buildSheetsPdf("portrait");
      if (!result) throw new Error("Inga arbetsblad finns att exportera.");
      setPreview(result);
    } catch {
      setError("PDF kunde inte skapas. Försök igen.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="no-print border-b bg-card px-6 py-4">
        <div className="mx-auto max-w-7xl flex items-center gap-4">
          <TeacherBadge />
          <div className="min-w-0 flex-1">
            <Link to="/brak" className="text-sm text-muted-foreground hover:text-foreground">
              ← Tillbaka till Bråk
            </Link>
            <h1 className="font-display text-2xl font-semibold">Bråkförståelse</h1>
            <p className="text-sm text-muted-foreground">
              Arbetsblad med grundläggande bråkbegrepp
            </p>
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full shrink-0 space-y-5 rounded-lg border bg-card p-5 lg:sticky lg:top-6 lg:w-80">
          <fieldset className="space-y-3" disabled={busy}>
            <legend className="font-display text-lg font-semibold">Välj moment</legend>
            <p className="text-sm text-muted-foreground">
              Välj en föreslagen grupp eller sätt ihop egna moment.
            </p>
            <div className="grid gap-2">
              {FRACTION_UNDERSTANDING_PRESETS.slice(0, 2).map((preset) => (
                <Button
                  key={preset.label}
                  type="button"
                  variant="outline"
                  className="h-auto whitespace-normal text-left"
                  onClick={() => {
                    setSelected([...preset.moments]);
                    setChanged(true);
                    setError("");
                  }}
                >
                  {preset.label}
                </Button>
              ))}
              <label className="block space-y-1 text-sm">
                <span>Fler förslagna grupper</span>
                <select
                  className="h-9 w-full rounded-md border border-input bg-background px-2"
                  value=""
                  onChange={(event) => {
                    const preset = FRACTION_UNDERSTANDING_PRESETS.find(
                      (item) => item.label === event.target.value,
                    );
                    if (preset) {
                      setSelected([...preset.moments]);
                      setChanged(true);
                      setError("");
                    }
                  }}
                >
                  <option value="">Välj grupp</option>
                  {FRACTION_UNDERSTANDING_PRESETS.slice(2).map((preset) => (
                    <option key={preset.label} value={preset.label}>
                      {preset.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <div className="max-h-64 space-y-2 overflow-auto">
              {FRACTION_UNDERSTANDING_MOMENTS.map((moment) => (
                <label key={moment.id} className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={selected.includes(moment.id)}
                    onChange={() => toggleMoment(moment.id)}
                  />
                  <span>
                    <strong>{moment.id}</strong> {moment.name}
                  </span>
                </label>
              ))}
            </div>
            <label className="block space-y-1 text-sm font-medium">
              <span>Antal uppgifter</span>
              <input
                type="number"
                min={1}
                max={FRACTION_UNDERSTANDING_MAX_TASKS}
                step={1}
                value={count}
                onChange={(event) => {
                  setCount(event.target.value);
                  setChanged(true);
                  setError("");
                }}
                className="h-9 w-full rounded-md border border-input bg-background px-2"
              />
            </label>
            <p className="text-xs text-muted-foreground">
              Högst tolv uppgifter per sida; mer omfattande uppgifter får sex. Valda moment fördelas
              så jämnt som möjligt.
            </p>
            <Button
              type="button"
              aria-label="Slumpa"
              title="Slumpa"
              className="randomize-button w-full"
              onClick={createTasks}
            >
              <Shuffle aria-hidden="true" />
            </Button>
          </fieldset>
          {changed && (
            <p className="text-sm text-muted-foreground">
              Förhandsvisningen visar de senast skapade uppgifterna. Skapa nya arbetsblad för att
              använda ändringarna.
            </p>
          )}
          <fieldset disabled={busy} className="space-y-5">
            <PrintContentChoice value={mode} onChange={setMode} />
            <ZoomControls zoom={zoom} setZoom={setZoom} zoomStep={zoomStep} />
          </fieldset>
          <div className="space-y-2">
            <Button
              type="button"
              variant="outline"
              className="h-auto w-full whitespace-normal"
              disabled={busy}
              onClick={exportPdf}
            >
              <Download />
              {busy ? "Skapar PDF…" : "Förhandsgranska & ladda ner PDF"}
            </Button>
            <Button type="button" className="w-full" disabled={busy} onClick={() => window.print()}>
              <Printer />
              Skriv ut
            </Button>
          </div>
          {error && (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          )}
        </aside>
        <main
          {...mainProps}
          className="print-area flex min-w-0 flex-1 flex-col items-center gap-6 overflow-auto"
        >
          {mode !== "key" &&
            pages.map((page, index) => (
              <SheetFractionUnderstanding
                key={`sheet-${index}`}
                tasks={page}
                page={index}
                pageCount={pages.length}
                pageSize={pageSize}
                answers={false}
              />
            ))}
          {mode !== "sheet" &&
            pages.map((page, index) => (
              <SheetFractionUnderstanding
                key={`key-${index}`}
                tasks={page}
                page={index}
                pageCount={pages.length}
                pageSize={pageSize}
                answers
              />
            ))}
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
              <Button variant="outline" onClick={() => setPreview(null)}>
                Stäng
              </Button>
            </div>
            <PdfPagesPreview images={preview.images} />
            <Button onClick={() => saveBlob(preview.blob, "brakforstaelse")}>
              <Download />
              Ladda ner PDF
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
