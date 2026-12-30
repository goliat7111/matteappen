import { createFileRoute, Link } from "@tanstack/react-router";
import { TeacherBadge } from "@/components/TeacherBadge";
import { useEffect, useState } from "react";
import { Download, Printer, RefreshCw } from "lucide-react";
import { AngleDuelLive } from "@/components/AngleDuelLive";
import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { SheetHeader } from "@/components/SheetHeader";
import { Button } from "@/components/ui/button";
import { ZoomControls } from "@/components/ZoomControls";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { buildSheetsPdf, saveBlob } from "@/lib/exportPdf";
import {
  ANGLE_LEVELS,
  ANGLE_RULES,
  INITIAL_ANGLE_SEED,
  makeAngleTargets,
  rayEndpoint,
  type AngleLevel,
} from "@/lib/vinkelduellen";

export const Route = createFileRoute("/vinkelduellen")({
  head: () => ({
    meta: [
      { title: "Vinkelduellen – Matteappen" },
      {
        name: "description",
        content:
          "Uppskatta, rita och mät vinklar i Vinkelduellen på smartboard eller med ett utskrivbart spelblad.",
      },
      { property: "og:title", content: "Vinkelduellen – Matteappen" },
      {
        property: "og:description",
        content:
          "Två spelare ritar utan gradskiva. Den vars vinkel ligger närmast målet får poäng.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: AngleDuelPage,
});

function AngleDuelPage() {
  const [view, setView] = useState<"live" | "sheet">("live");
  const [level, setLevel] = useState<AngleLevel>("acuteRight");
  const [seed, setSeed] = useState(INITIAL_ANGLE_SEED);
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof buildSheetsPdf>>>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { mainProps, zoom, setZoom, zoomStep } = useSheetZoom();

  useEffect(() => {
    setSeed((current) => (current === INITIAL_ANGLE_SEED ? Date.now() >>> 0 : current));
  }, []);

  async function exportPdf() {
    setBusy(true);
    setError("");
    try {
      const result = await buildSheetsPdf("portrait");
      if (!result) setError("Det finns inget blad att skapa PDF av.");
      else setPreview(result);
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
          <h1 className="font-display text-2xl font-semibold">Vinkelduellen</h1>
        </div>
      </header>
      <div className="no-print mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <Button asChild variant="outline">
          <Link to="/mattespel">← Tillbaka till spelval</Link>
        </Button>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full shrink-0 space-y-5 rounded-lg border bg-card p-5 lg:sticky lg:top-6 lg:w-80">
          <div>
            <h2 className="font-display text-xl font-semibold">Uppskattning och mätning</h2>
            <p className="mt-1 text-sm text-muted-foreground">GEO-001 · Geometri och koordinater</p>
          </div>
          <div className="grid grid-cols-2 gap-2">
            <Button
              size="sm"
              variant={view === "live" ? "default" : "outline"}
              aria-pressed={view === "live"}
              onClick={() => setView("live")}
            >
              1. På tavlan
            </Button>
            <Button
              size="sm"
              variant={view === "sheet" ? "default" : "outline"}
              aria-pressed={view === "sheet"}
              onClick={() => setView("sheet")}
            >
              2. Elevblad
            </Button>
          </div>
          <div className="space-y-2">
            <h3 className="text-sm font-semibold">Välj vinklar</h3>
            {(Object.keys(ANGLE_LEVELS) as AngleLevel[]).map((option) => (
              <Button
                key={option}
                variant={level === option ? "default" : "outline"}
                className="h-auto w-full whitespace-normal"
                aria-pressed={level === option}
                onClick={() => setLevel(option)}
              >
                {ANGLE_LEVELS[option].label}
              </Button>
            ))}
          </div>
          <section>
            <h3 className="mb-2 font-semibold">Så här spelar ni</h3>
            <ol className="list-decimal space-y-2 pl-5 text-sm">
              {ANGLE_RULES.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ol>
          </section>
          {view === "sheet" && (
            <>
              <p className="text-sm text-muted-foreground">
                Fyra omgångar på ett A4. Mät elevernas vinklar först när båda har ritat klart.
              </p>
              <Button
                variant="outline"
                className="randomize-button w-full"
                onClick={() => setSeed(Date.now() >>> 0)}
              >
                <RefreshCw />
                Nya målvinklar
              </Button>
              <ZoomControls zoom={zoom} setZoom={setZoom} zoomStep={zoomStep} />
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
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
            </>
          )}
        </aside>

        <main className={view === "live" ? "no-print min-w-0 flex-1" : "no-print hidden"}>
          <AngleDuelLive key={`${seed}-${level}`} seed={seed} level={level} />
        </main>
        <main
          {...mainProps}
          className={`print-area min-w-0 flex-1 flex-col items-center gap-6 overflow-auto ${view === "sheet" ? "flex" : "hidden"}`}
        >
          <AngleDuelSheet seed={seed} level={level} />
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
            <Button onClick={() => saveBlob(preview.blob, "vinkelduellen")}>
              <Download />
              Ladda ner PDF
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}

function AngleDuelSheet({ seed, level }: { seed: number; level: AngleLevel }) {
  const targets = makeAngleTargets(seed, level, 4);
  return (
    <div className="a4-page flex h-[297mm] flex-col" data-angle-sheet>
      <SheetHeader
        title="Vinkelduellen"
        subtitle={`${ANGLE_LEVELS[level].shortLabel} · 2 spelare`}
        score="/ 4"
      />
      <section className="my-[3mm] rounded-[2mm] border border-sheet-ink px-[4mm] py-[2mm] text-sheet-ink game-sheet-instructions">
        <h3 className="mb-1 font-bold">Så här spelar ni</h3>
        <ol className="list-decimal space-y-0.5 pl-5">
          <li>Rita varsin vinkel mot målet utan gradskiva. Det ena vinkelbenet är redan ritat.</li>
          <li>Mät båda vinklarna när båda är klara och skriv avståndet till målet.</li>
          <li>Närmast målet får 1 poäng. Vid lika avstånd får båda 1 poäng.</li>
        </ol>
      </section>
      <div className="flex min-h-0 flex-1 flex-col gap-[3mm]">
        {targets.map((target, index) => (
          <section
            key={`${target}-${index}`}
            data-paper-round={index + 1}
            data-paper-target={target}
            className="flex min-h-0 flex-1 flex-col rounded-[2mm] border border-sheet-line p-[2.5mm] text-sheet-ink"
          >
            <h3 className="mb-[1.5mm] text-center text-[15px] font-bold">
              Omgång {index + 1} · Mål: {target}°
            </h3>
            <div className="grid min-h-0 flex-1 grid-cols-2 gap-[3mm]">
              {([1, 2] as const).map((player) => (
                <div
                  key={player}
                  className="flex min-h-0 flex-col rounded-[1.5mm] border border-sheet-line p-[1.5mm]"
                >
                  <p className="text-center text-[12px] font-semibold">Spelare {player}</p>
                  <PaperAngle />
                  <p className="mt-auto text-[11px]">Uppmätt: ______°</p>
                  <p className="text-[11px]">Avstånd till målet: ______°</p>
                </div>
              ))}
            </div>
            <p className="mt-[1mm] text-center text-[11px]">
              Poäng: Spelare 1 ______ · Spelare 2 ______
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}

function PaperAngle() {
  const vertex = { x: 120, y: 92 };
  const baselineEnd = rayEndpoint(vertex, 100, 0);
  return (
    <svg
      viewBox="0 0 240 100"
      className="min-h-0 w-full flex-1 text-sheet-ink"
      aria-label="Vinkel med ett färdigritat vinkelben"
    >
      <line
        x1={vertex.x}
        y1={vertex.y}
        x2={baselineEnd.x}
        y2={baselineEnd.y}
        stroke="currentColor"
        strokeWidth="2"
      />
      <circle cx={vertex.x} cy={vertex.y} r="2" fill="currentColor" />
    </svg>
  );
}
