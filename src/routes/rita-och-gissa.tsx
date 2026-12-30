import { createFileRoute, Link } from "@tanstack/react-router";
import { TeacherBadge } from "@/components/TeacherBadge";
import { useState } from "react";
import { Download, Printer } from "lucide-react";
import { Button } from "@/components/ui/button";
import { FigureGuessLive } from "@/components/FigureGuessLive";
import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { SheetHeader } from "@/components/SheetHeader";
import { ZoomControls } from "@/components/ZoomControls";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { buildSheetsPdf, saveBlob } from "@/lib/exportPdf";
import { cluePoints, FIGURE_RULES } from "@/lib/rita-och-gissa";

export const Route = createFileRoute("/rita-och-gissa")({
  head: () => ({
    meta: [
      { title: "Rita och gissa figuren – Matteappen" },
      {
        name: "description",
        content:
          "Ett geometrispel med sex ledtrådar, teckningar och poäng. Spela på smartboard eller skriv ut elevblad.",
      },
      { property: "og:title", content: "Rita och gissa figuren – Matteappen" },
      {
        property: "og:description",
        content:
          "Rita utifrån geometriska ledtrådar och gissa figuren. Rätt gissning ger 6, 5, 4, 3, 2 eller 1 poäng.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary" },
    ],
  }),
  component: FigureGuessPage,
});
function FigureGuessPage() {
  const [view, setView] = useState<"live" | "sheet">("live");
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof buildSheetsPdf>>>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const { mainProps, zoom, setZoom, zoomStep } = useSheetZoom();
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
          <h1 className="font-display text-2xl font-semibold">
          Rita och gissa figuren
        </h1>
        </div>
      </header>
      <div className="no-print mx-auto max-w-7xl px-4 pt-6 sm:px-6">
        <Button asChild variant="outline">
          <Link to="/mattespel">← Tillbaka till spelval</Link>
        </Button>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-4 py-6 sm:px-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full shrink-0 space-y-5 border-b pb-5 lg:sticky lg:top-6 lg:w-72 lg:border-b-0 lg:border-r lg:pr-5">
          <h2 className="font-display text-xl font-semibold">Geometriska begrepp</h2>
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
          <p className="text-sm text-muted-foreground">
            Figurkorten kommer senare. Tills dess väljer den som ger ledtrådarna en egen hemlig
            figur.
          </p>
          <section>
            <h3 className="mb-2 font-semibold">Så här spelar ni</h3>
            <ol className="list-decimal space-y-2 pl-5 text-sm">
              {FIGURE_RULES.map((rule) => (
                <li key={rule}>{rule}</li>
              ))}
            </ol>
          </section>
          {view === "sheet" && (
            <>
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
          <FigureGuessLive />
        </main>
        <main
          {...mainProps}
          className={`print-area min-w-0 flex-1 flex-col items-center gap-6 overflow-auto ${view === "sheet" ? "flex" : "hidden"}`}
        >
          <FigureGuessSheet />
          <ExtraClueSheet />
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
            <Button onClick={() => saveBlob(preview.blob, "rita-och-gissa-figuren")}>
              <Download />
              Ladda ner PDF
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
function FigureGuessSheet() {
  return (
    <div className="a4-page flex h-[297mm] flex-col">
      <SheetHeader title="Rita och gissa figuren" subtitle="Geometri · 2 spelare" score="/ 6" />
      <section className="my-[4mm] text-[11px] leading-snug text-sheet-ink game-sheet-instructions">
        <h3 className="mb-1 text-[14px] font-bold">Så här spelar ni</h3>
        <ol className="list-decimal space-y-0.5 pl-5">
          {FIGURE_RULES.map((rule) => (
            <li key={rule}>{rule}</li>
          ))}
        </ol>
      </section>
      <p className="mb-[3mm] text-[12px]">
        Omgång: _______ &nbsp; Ledtrådar ges av: __________________________
      </p>
      <div className="flex min-h-0 flex-1 flex-col gap-[3mm]">
        {([1, 2, 3] as const).map((clue) => (
          <section
            key={clue}
            data-figure-drawing={clue}
            className="flex min-h-0 flex-1 flex-col border border-sheet-line p-[3mm]"
          >
            <div className="flex justify-between text-[13px] font-bold">
              <h3>Ledtråd {clue}</h3>
              <span>{cluePoints(clue)} poäng vid rätt gissning</span>
            </div>
            <p className="mt-[2mm] text-[11px]">
              Ledtråd: ___________________________________________________________
            </p>
            <div className="my-[2mm] min-h-0 flex-1 border border-sheet-grid" />
            <p className="text-[11px]">
              Min gissning: __________________________________ &nbsp; Rätt? &nbsp; Ja / Nej
            </p>
          </section>
        ))}
      </div>
      <p className="mt-[4mm] text-[12px]">
        Den hemliga figuren: __________________________ &nbsp; Mina poäng: _______
      </p>
    </div>
  );
}

function ExtraClueSheet() {
  return (
    <div className="a4-page flex h-[297mm] flex-col">
      <SheetHeader title="Rita och gissa figuren" subtitle="Extra ledtrådsrutor" score="" />
      <div className="mt-[4mm] flex min-h-0 flex-1 flex-col gap-[3mm]">
        {[4, 5, 6, null].map((clue, index) => (
          <section
            key={index}
            data-extra-clue={index + 1}
            className="flex min-h-0 flex-1 flex-col border border-sheet-line p-[3mm]"
          >
            <div className="flex justify-between text-[13px] font-bold">
              <h3>{clue ? `Ledtråd ${clue}` : "Extra ritruta"}</h3>
              {clue === 4 || clue === 5 || clue === 6 ? (
                <span>{cluePoints(clue)} poäng vid rätt gissning</span>
              ) : null}
            </div>
            <p className="mt-[2mm] text-[11px]">
              Ledtråd: ___________________________________________________________
            </p>
            <div className="my-[2mm] min-h-0 flex-1 border border-sheet-grid" />
            <p className="text-[11px]">
              Min gissning: __________________________________ &nbsp; Rätt? &nbsp; Ja / Nej
            </p>
          </section>
        ))}
      </div>
    </div>
  );
}
