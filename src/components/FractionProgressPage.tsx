import { RandomizeButton } from "@/components/RandomizeButton";
import { Link } from "@tanstack/react-router";
import { TeacherBadge } from "@/components/TeacherBadge";
import { Download, Printer } from "lucide-react";
import { useEffect, useMemo, useState } from "react";
import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { PrintContentChoice, type PrintContent } from "@/components/PrintContentChoice";
import { SheetFractionAdditionProgress } from "@/components/SheetFractionAdditionProgress";
import { Button } from "@/components/ui/button";
import { ZoomControls } from "@/components/ZoomControls";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { buildSheetsPdf, saveBlob } from "@/lib/exportPdf";
import type { FractionAdditionProgressTask } from "@/lib/fraction-addition-progress";
import { distributeFractionMomentCounts } from "@/lib/fraction-progress";

const INITIAL_MOMENTS = [1, 2, 3, 4];

export type FractionProgressConfig = {
  operation: "add" | "sub" | "mul" | "div";
  title: string;
  prefix: "A" | "S" | "M" | "D";
  lastMoment: number;
  moments: readonly { id: number; name: string }[];
  presets: readonly (readonly [number, number])[];
  generate: (
    moments: readonly number[],
    count: number,
    seed: number,
  ) => FractionAdditionProgressTask[];
  pageSize: (tasks: readonly FractionAdditionProgressTask[]) => 6 | 12;
  filename: string;
};

export function FractionProgressPage({ config }: { config: FractionProgressConfig }) {
  const [selected, setSelected] = useState<number[]>(INITIAL_MOMENTS);
  const [pageCount, setPageCount] = useState("1");
  const [momentCounts, setMomentCounts] = useState<Record<number, number>>(() =>
    distributeFractionMomentCounts(INITIAL_MOMENTS, 12),
  );
  const [tasks, setTasks] = useState<FractionAdditionProgressTask[]>(() =>
    config.generate(INITIAL_MOMENTS, 12, 1),
  );
  const [changed, setChanged] = useState(false);
  const [mode, setMode] = useState<PrintContent>("sheet");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof buildSheetsPdf>>>(null);
  const { mainProps, zoom, setZoom, zoomStep } = useSheetZoom();
  const pageSize = 12;
  const count = Number(pageCount) * pageSize;
  const pages = useMemo(() => {
    const result: FractionAdditionProgressTask[][] = [];
    for (let i = 0; i < tasks.length; i += pageSize) result.push(tasks.slice(i, i + pageSize));
    return result;
  }, [tasks, pageSize]);

  useEffect(() => {
    setTasks(config.generate(INITIAL_MOMENTS, 12, Math.floor(Math.random() * 1_000_000_000)));
  }, [config]);

  function createTasks() {
    const number = Number(count);
    if (selected.length === 0) {
      setError("Välj minst ett moment.");
      return;
    }
    if (!Number.isInteger(number) || number < selected.length || number > 120) {
      setError("Ange mellan 12 och 120 uppgifter för de valda momenten.");
      return;
    }
    const countsValid =
      selected.every(
        (moment) => Number.isSafeInteger(momentCounts[moment]) && (momentCounts[moment] ?? 0) >= 1,
      ) && selected.reduce((sum, moment) => sum + (momentCounts[moment] ?? 0), 0) === number;
    if (!countsValid) {
      setError("Fördelningen måste innehålla minst en uppgift per valt moment.");
      return;
    }
    const seed = Math.floor(Math.random() * 1_000_000_000);
    const nextTasks = selected.flatMap((moment) =>
      config.generate([moment], momentCounts[moment] ?? 1, seed + moment),
    );
    setTasks(nextTasks);
    setChanged(false);
    setError("");
  }

  function updateSelected(nextSelected: number[]) {
    setSelected(nextSelected);
    const nextPageCount = nextSelected.length
      ? Math.max(1, Math.ceil(nextSelected.length / pageSize))
      : 1;
    setPageCount(String(nextPageCount));
    setMomentCounts(distributeFractionMomentCounts(nextSelected, nextPageCount * pageSize));
    setChanged(true);
    setError("");
  }

  function adjustMoment(moment: number, difference: 1 | -1) {
    setMomentCounts((current) => {
      const next = { ...current };
      if (difference > 0) {
        const donor = selected.find(
          (candidate) => candidate !== moment && (next[candidate] ?? 0) > 1,
        );
        if (!donor) return current;
        next[donor]! -= 1;
        next[moment] = (next[moment] ?? 0) + 1;
      } else {
        if ((next[moment] ?? 0) <= 1) return current;
        next[moment]! -= 1;
        const recipient = selected.find((candidate) => candidate !== moment);
        if (recipient !== undefined) next[recipient] = (next[recipient] ?? 0) + 1;
      }
      return next;
    });
    setChanged(true);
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
            <h1 className="font-display text-2xl font-semibold">{config.title}</h1>
            <p className="text-sm text-muted-foreground">
              Arbetsblad med moment {config.prefix}01–{config.prefix}
              {config.lastMoment}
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
            <label className="block space-y-1 text-sm">
              <span>Föreslagna grupper</span>
              <select
                className="h-9 w-full rounded-md border border-input bg-background px-2"
                value=""
                onChange={(event) => {
                  if (!event.target.value) return;
                  const preset = config.presets[Number(event.target.value) - 1];
                  if (!preset) return;
                  const [start, end] = preset;
                  updateSelected(
                    Array.from({ length: end - start + 1 }, (_, index) => start + index),
                  );
                }}
              >
                <option value="">Välj grupp</option>
                {config.presets.map(([start, end], index) => {
                  return (
                    <option key={start} value={index + 1}>
                      {config.prefix}
                      {String(start).padStart(2, "0")}–{config.prefix}
                      {String(end).padStart(2, "0")}
                    </option>
                  );
                })}
              </select>
            </label>
            <div className="max-h-64 space-y-2 overflow-auto">
              {config.moments.map((moment) => (
                <label key={moment.id} className="flex items-start gap-2 text-sm">
                  <input
                    type="checkbox"
                    className="mt-1"
                    checked={selected.includes(moment.id)}
                    onChange={() => {
                      updateSelected(
                        selected.includes(moment.id)
                          ? selected.filter((id) => id !== moment.id)
                          : [...selected, moment.id],
                      );
                    }}
                  />
                  <span>
                    <strong>
                      {config.prefix}
                      {String(moment.id).padStart(2, "0")}
                    </strong>{" "}
                    {moment.name}
                  </span>
                </label>
              ))}
            </div>
            {selected.length > 0 && (
              <fieldset className="space-y-2">
                <legend className="text-sm font-medium">Antal uppgifter per moment</legend>
                {selected.map((moment) => {
                  const info = config.moments.find((item) => item.id === moment);
                  const canDecrease = (momentCounts[moment] ?? 0) > 1;
                  const canIncrease = selected.some(
                    (candidate) => candidate !== moment && (momentCounts[candidate] ?? 0) > 1,
                  );
                  return (
                    <div
                      key={moment}
                      className="flex items-center gap-2 rounded-md border border-input px-2 py-1"
                    >
                      <span className="min-w-0 flex-1 text-xs">
                        {config.prefix}
                        {String(moment).padStart(2, "0")} · {info?.name}
                      </span>
                      <button
                        type="button"
                        aria-label={`Minska moment ${config.prefix}${String(moment).padStart(2, "0")}`}
                        disabled={!canDecrease}
                        onClick={() => adjustMoment(moment, -1)}
                        className="flex size-7 items-center justify-center rounded-md border border-input text-sm disabled:opacity-40"
                      >
                        −
                      </button>
                      <span className="w-8 text-center text-sm font-medium">
                        {momentCounts[moment] ?? 0}
                      </span>
                      <button
                        type="button"
                        aria-label={`Öka moment ${config.prefix}${String(moment).padStart(2, "0")}`}
                        disabled={!canIncrease}
                        onClick={() => adjustMoment(moment, 1)}
                        className="flex size-7 items-center justify-center rounded-md border border-input text-sm disabled:opacity-40"
                      >
                        +
                      </button>
                    </div>
                  );
                })}
              </fieldset>
            )}
            <div className="flex items-center gap-2">
              <label className="flex min-w-0 flex-1 items-center justify-between gap-2 text-sm font-medium">
                <span>Antal sidor</span>
                <input
                  type="number"
                  min={1}
                  max={10}
                  step={1}
                  value={pageCount}
                  onChange={(event) => {
                    const pages = Number(event.target.value);
                    if (!Number.isSafeInteger(pages) || pages < 1 || pages > 10) return;
                    setPageCount(String(pages));
                    setMomentCounts(distributeFractionMomentCounts(selected, pages * pageSize));
                    setChanged(true);
                    setError("");
                  }}
                  className="w-16 rounded-md border border-input bg-background px-2 py-1"
                />
              </label>
              <RandomizeButton onClick={createTasks} />
            </div>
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
              <SheetFractionAdditionProgress
                key={`sheet-${index}`}
                tasks={page}
                page={index}
                pageCount={pages.length}
                answers={false}
                pageSize={pageSize}
                operation={config.operation}
              />
            ))}
          {mode !== "sheet" &&
            pages.map((page, index) => (
              <SheetFractionAdditionProgress
                key={`key-${index}`}
                tasks={page}
                page={index}
                pageCount={pages.length}
                answers
                pageSize={pageSize}
                operation={config.operation}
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
            <Button onClick={() => saveBlob(preview.blob, config.filename)}>
              <Download />
              Ladda ner PDF
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
