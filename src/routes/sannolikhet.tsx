import { createFileRoute, Link } from "@tanstack/react-router";
import { TeacherBadge } from "@/components/TeacherBadge";
import { useEffect, useMemo, useState } from "react";
import { Download, Printer, Shuffle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { SheetHeader } from "@/components/SheetHeader";
import { ZoomControls } from "@/components/ZoomControls";
import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { Frac, ProbabilityLive } from "@/components/ProbabilityLive";
import { ProbabilityBottle } from "@/components/ProbabilityBottle";
import { BottleRecordingSheet } from "@/components/SheetProbability";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { buildSheetsPdf, saveBlob } from "@/lib/exportPdf";
import {
  makeProbabilitySheet,
  PROBABILITY_LEVELS,
  type ProbabilityLevel,
  type ProbabilityQuestion,
} from "@/lib/sannolikhet";

export const Route = createFileRoute("/sannolikhet")({
  head: () => ({
    meta: [
      { title: "Sannolikhet – Matteappen" },
      {
        name: "description",
        content:
          "Sannolikhetsfrågor och flaskexperiment med kulor. Visa på smartboard eller skriv ut blad med facit på A4.",
      },
      { property: "og:title", content: "Sannolikhet – Matteappen" },
      {
        property: "og:description",
        content:
          "Träna sannolikhet i bråkform och undersök andelar med ett interaktivt flaskexperiment.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: Sannolikhet,
});

const LEVEL_INFO: Record<ProbabilityLevel, { name: string; info: string }> = {
  1: {
    name: "Nivå\u00a01",
    info: "Välj rätt alternativ. En tärning, ett mynt, kort, kulor och lyckohjul.",
  },
  2: {
    name: "Nivå\u00a02",
    info: "Välj rätt alternativ. Blandade, svårare frågor: två tärningar, två mynt, ”eller” och ”inte”.",
  },
  3: {
    name: "Nivå\u00a03",
    info: "Eleven skriver själv svaret i förkortad bråkform. Blandade frågor.",
  },
};
const PRINT_OPTIONS = [
  { value: "student", label: "Bara elevblad" },
  { value: "key", label: "Bara facit" },
  { value: "both", label: "Elevblad + facit" },
] as const;
type PrintMode = (typeof PRINT_OPTIONS)[number]["value"];
const LETTERS = ["A", "B", "C", "D"] as const;

function Sannolikhet() {
  const [view, setView] = useState<"live" | "bottle" | "bottle-sheet" | "sheet">("live");
  const [level, setLevel] = useState<ProbabilityLevel>(1);
  const [mode, setMode] = useState<PrintMode>("student");
  const [seed, setSeed] = useState(1);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof buildSheetsPdf>>>(null);
  const { mainProps, zoom, setZoom, zoomStep } = useSheetZoom();

  const newSeed = () => setSeed(1 + Math.floor(Math.random() * 1_000_000_000));
  useEffect(newSeed, []);
  const questions = useMemo(() => makeProbabilitySheet(level, seed), [level, seed]);

  async function exportPdf() {
    setBusy(true);
    setError("");
    try {
      setPreview(await buildSheetsPdf("portrait"));
    } catch {
      setError("PDF kunde inte skapas. Försök igen.");
    } finally {
      setBusy(false);
    }
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="no-print border-b bg-card px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center gap-4">
          <TeacherBadge />
          <h1 className="font-display text-2xl font-semibold">Mattespel</h1>
        </div>
      </header>
      <div className="no-print mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <Button asChild variant="outline">
          <Link to="/mattespel">← Tillbaka till spelval</Link>
        </Button>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full shrink-0 space-y-5 rounded-lg border bg-card p-5 lg:sticky lg:top-6 lg:w-80">
          <h2 className="font-display text-xl font-semibold">Sannolikhet</h2>
          <div className="grid gap-2">
            <Button
              type="button"
              size="sm"
              variant={view === "bottle" || view === "bottle-sheet" ? "default" : "outline"}
              aria-pressed={view === "bottle" || view === "bottle-sheet"}
              onClick={() => setView("bottle")}
            >
              1. Flaskexperiment
            </Button>
            <Button
              type="button"
              size="sm"
              variant={view === "live" ? "default" : "outline"}
              aria-pressed={view === "live"}
              onClick={() => setView("live")}
            >
              2. Sannolikhetsfrågor
            </Button>
            <Button
              type="button"
              size="sm"
              variant={view === "sheet" ? "default" : "outline"}
              aria-pressed={view === "sheet"}
              onClick={() => setView("sheet")}
            >
              3. Elevblad
            </Button>
          </div>
          {view === "live" && (
            <>
              <fieldset className="space-y-2">
                <legend className="mb-1 text-sm font-medium">Nivå</legend>
                <div className="grid grid-cols-3 gap-2">
                  {PROBABILITY_LEVELS.map((l) => (
                    <Button
                      key={l}
                      type="button"
                      size="sm"
                      variant={level === l ? "default" : "outline"}
                      aria-pressed={level === l}
                      onClick={() => setLevel(l)}
                    >
                      {LEVEL_INFO[l].name}
                    </Button>
                  ))}
                </div>
                <p className="text-sm text-muted-foreground">{LEVEL_INFO[level].info}</p>
              </fieldset>
              <Button variant="secondary" className="randomize-button w-full" onClick={newSeed}>
                <Shuffle />
                Nya slumpade frågor
              </Button>
              <p className="text-sm text-muted-foreground">
                Visa en fråga i taget på smartboarden. Tryck på ett alternativ eller på ”Visa
                svaret”.
              </p>
            </>
          )}
          {(view === "bottle" || view === "bottle-sheet") && (
            <>
              <p className="text-sm text-muted-foreground">
                Förbered en egen flaska för förevisning eller slumpa ett dolt innehåll. Skaka en
                gång i taget eller simulera många skakningar och undersök resultaten.
              </p>
              <Button
                type="button"
                variant="secondary"
                className="mode-toggle-button w-full"
                onClick={() => setView(view === "bottle" ? "bottle-sheet" : "bottle")}
              >
                {view === "bottle" ? "Visa flaskprotokoll" : "Tillbaka till flaskexperimentet"}
              </Button>
            </>
          )}
          {view === "sheet" && (
            <>
              <Button
                type="button"
                variant="secondary"
                className="randomize-button w-full"
                disabled={busy}
                onClick={newSeed}
              >
                <Shuffle />
                Nya slumpade frågor
              </Button>
              <label className="block space-y-1 text-sm font-medium">
                <span>Utskrift</span>
                <select
                  className="h-9 w-full rounded-md border border-input bg-background px-2 text-sm"
                  value={mode}
                  onChange={(e) => setMode(e.target.value as PrintMode)}
                >
                  {PRINT_OPTIONS.map((o) => (
                    <option key={o.value} value={o.value}>
                      {o.label}
                    </option>
                  ))}
                </select>
              </label>
              <ZoomControls zoom={zoom} setZoom={setZoom} zoomStep={zoomStep} />
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="h-auto w-full whitespace-normal"
                  disabled={busy}
                  onClick={exportPdf}
                >
                  <Download />
                  {busy ? "Skapar PDF…" : "Förhandsgranska & ladda ner PDF"}
                </Button>
                <Button className="w-full" onClick={() => window.print()}>
                  <Printer />
                  Skriv ut
                </Button>
              </div>
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
            </>
          )}
          {view === "bottle-sheet" && (
            <>
              <ZoomControls zoom={zoom} setZoom={setZoom} zoomStep={zoomStep} />
              <div className="space-y-2">
                <Button
                  variant="outline"
                  className="h-auto w-full whitespace-normal"
                  disabled={busy}
                  onClick={exportPdf}
                >
                  <Download />
                  {busy ? "Skapar PDF…" : "Förhandsgranska & ladda ner PDF"}
                </Button>
                <Button className="w-full" onClick={() => window.print()}>
                  <Printer />
                  Skriv ut
                </Button>
              </div>
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
            </>
          )}
        </aside>
        {view === "live" && (
          <main className="min-w-0 flex-1">
            <ProbabilityLive questions={questions} />
          </main>
        )}
        {(view === "bottle" || view === "bottle-sheet") && (
          <main className={`no-print min-w-0 flex-1 ${view === "bottle-sheet" ? "hidden" : ""}`}>
            <ProbabilityBottle />
          </main>
        )}
        {view === "bottle-sheet" && (
          <main
            {...mainProps}
            className="print-area flex min-w-0 flex-1 flex-col items-center gap-6 overflow-auto"
          >
            <BottleRecordingSheet />
          </main>
        )}
        {view === "sheet" && (
          <main
            {...mainProps}
            className="print-area flex min-w-0 flex-1 flex-col items-center gap-6 overflow-auto"
          >
            {mode !== "key" && <Sheet level={level} questions={questions} answers={false} />}
            {mode !== "student" && <Sheet level={level} questions={questions} answers />}
          </main>
        )}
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
            <Button
              onClick={() =>
                saveBlob(preview.blob, view === "bottle-sheet" ? "flaskprotokoll" : "sannolikhet")
              }
            >
              <Download />
              Ladda ner PDF
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function Sheet({
  level,
  questions,
  answers,
}: {
  level: ProbabilityLevel;
  questions: ProbabilityQuestion[];
  answers: boolean;
}) {
  return (
    <div className="a4-page flex h-[297mm] flex-col" data-sheet={answers ? "key" : "student"}>
      <SheetHeader
        title={answers ? "Sannolikhet – facit" : "Sannolikhet"}
        subtitle={LEVEL_INFO[level].name}
        score={answers ? "" : `/\u00a0${questions.length}`}
      />
      <section className="my-[3mm] text-[12px] leading-snug text-sheet-ink game-sheet-instructions">
        <h3 className="mb-1 text-[14px] font-bold">Så här gör du</h3>
        <ol className="list-decimal space-y-0.5 pl-5">
          <li>
            Räkna hur många utfall som är möjliga och hur många av dem som stämmer med frågan.
          </li>
          <li>
            Sannolikheten är antalet som stämmer delat med antalet möjliga. En sexa på en tärning: 1
            av 6.
          </li>
          <li>
            {level === 3
              ? "Skriv svaret i bråkform och förkorta så långt det går."
              : "Ringa in rätt alternativ. Svaren är förkortade så långt det går."}
          </li>
        </ol>
      </section>
      <div className="grid min-h-0 flex-1 grid-cols-2 grid-rows-5 gap-x-[5mm] gap-y-[3mm]">
        {questions.map((q, i) => (
          <div
            key={i}
            data-question
            className="flex min-h-0 flex-col justify-between rounded-[2mm] border border-sheet-line p-[3mm] text-sheet-ink"
          >
            <p className="text-[12.5px] leading-snug">
              <span className="mr-[2mm] text-[15px] font-bold">{i + 1}</span>
              {q.text}
            </p>
            {q.options ? (
              <div className="flex items-center justify-between">
                {q.options.map((o, j) => {
                  const right = answers && o[0] === q.answer[0] && o[1] === q.answer[1];
                  return (
                    <span
                      key={j}
                      className={`flex items-center gap-[1.5mm] rounded-full px-[2.5mm] py-[1mm] text-[15px] ${right ? "border-2 border-sheet-answer font-bold text-sheet-answer" : "border-2 border-transparent"}`}
                    >
                      <span className="text-[11px] font-bold">{LETTERS[j]}</span>
                      <Frac value={o} />
                    </span>
                  );
                })}
              </div>
            ) : (
              <p className="flex items-center gap-[2mm] text-[13px]">
                Svar:{" "}
                {answers ? (
                  <Frac value={q.answer} className="text-[15px] font-bold text-sheet-answer" />
                ) : (
                  "________________"
                )}
              </p>
            )}
            {answers && (
              <p className="text-[11px] font-bold text-sheet-answer">
                {q.favourable} av {q.total} möjliga
              </p>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
