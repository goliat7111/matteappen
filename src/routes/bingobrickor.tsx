import { RandomizeButton } from "@/components/RandomizeButton";
import { createFileRoute, Link } from "@tanstack/react-router";
import { TeacherBadge } from "@/components/TeacherBadge";
import { useMemo, useState } from "react";
import { ZoomControls } from "@/components/ZoomControls";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { buildSheetsPdf, saveBlob } from "@/lib/exportPdf";
import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import {
  generateBingoCards,
  generateTraditionalBingoCards,
  generateTraditional50BingoCards,
  generateTraditional25BingoCards,
  normalizeBingoWords,
  normalizeBingoHeader,
  validateBingoWords,
  validateTraditionalBingoWords,
  type BingoCard,
  type TraditionalBingoCard,
} from "@/lib/bingo-generator";

export const Route = createFileRoute("/bingobrickor")({
  head: () => ({
    meta: [
      { title: "Bingobrickor – Matteappen" },
      {
        name: "description",
        content: "Skapa sex utskrivbara bingobrickor av egna ord och begrepp.",
      },
    ],
  }),
  component: BingoBrickorPage,
});

const EXAMPLE_WORDS = [
  "Äpple",
  "Bok",
  "Dator",
  "Fotboll",
  "Glas",
  "Häst",
  "Örn",
  "Skola",
  "Tåg",
  "Vind",
  "Älg",
  "Sol",
].join("\n");

function BingoBrickorPage() {
  const [bingoType, setBingoType] = useState<"3x3" | "traditional">("3x3");
  const [pageLayout, setPageLayout] = useState<"portrait" | "landscape" | "landscape-four">(
    "landscape",
  );
  const [traditionalRange, setTraditionalRange] = useState<25 | 50 | 75>(75);
  const [bingoHeader, setBingoHeader] = useState("BINGO");
  const [topField, setTopField] = useState("");
  const [wordInput, setWordInput] = useState(EXAMPLE_WORDS);
  const [cards, setCards] = useState<(BingoCard | TraditionalBingoCard)[]>([]);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  const [preview, setPreview] = useState<Awaited<ReturnType<typeof buildSheetsPdf>>>(null);
  const { mainProps, zoom, setZoom, zoomStep } = useSheetZoom();
  const uniqueWords = useMemo(() => normalizeBingoWords(wordInput), [wordInput]);
  const field = "mt-2 w-full rounded-md border bg-background p-3";
  const button =
    "w-full rounded-lg border px-4 py-2 text-sm font-medium hover:bg-accent disabled:cursor-not-allowed disabled:opacity-50";

  function createCards() {
    if (bingoType === "traditional") {
      const validationError = validateTraditionalBingoWords(wordInput);
      if (validationError) {
        setError(validationError);
        return;
      }
      if (!normalizeBingoHeader(bingoHeader)) {
        setError("Ordraden måste innehålla fem olika bokstäver: A–Z, Å, Ä eller Ö.");
        return;
      }
      setError("");
      setPreview(null);
      const count = pageLayout === "landscape" ? 3 : 4;
      setCards(
        traditionalRange === 25
          ? generateTraditional25BingoCards(count)
          : traditionalRange === 50
            ? generateTraditional50BingoCards(count)
            : generateTraditionalBingoCards(wordInput, count),
      );
      return;
    }
    const validationError = validateBingoWords(wordInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    setError("");
    setPreview(null);
    setCards(generateBingoCards(wordInput));
  }

  function clearCards() {
    setCards([]);
    setPreview(null);
    setError("");
  }

  function generateTraditional(
    range: 25 | 50 | 75,
    layout: "portrait" | "landscape" | "landscape-four",
  ) {
    const validationError = validateTraditionalBingoWords(wordInput);
    if (validationError) {
      setError(validationError);
      return;
    }
    if (!normalizeBingoHeader(bingoHeader)) {
      setError("Ordraden måste innehålla fem olika bokstäver: A–Z, Å, Ä eller Ö.");
      return;
    }
    setError("");
    setPreview(null);
    const count = layout === "landscape" ? 3 : 4;
    setCards(
      range === 25
        ? generateTraditional25BingoCards(count)
        : range === 50
          ? generateTraditional50BingoCards(count)
          : generateTraditionalBingoCards(wordInput, count),
    );
  }

  async function createPdf() {
    setBusy(true);
    setError("");
    try {
      setPreview(await buildSheetsPdf(pageLayout === "portrait" ? "portrait" : "landscape"));
    } catch {
      setError("PDF kunde inte skapas. Försök igen.");
    } finally {
      setBusy(false);
    }
  }

  const cardsPerPage = bingoType === "traditional" ? (pageLayout === "landscape" ? 3 : 4) : 6;
  const cardPages = Array.from({ length: Math.ceil(cards.length / cardsPerPage) }, (_, index) =>
    cards.slice(index * cardsPerPage, (index + 1) * cardsPerPage),
  );

  return (
    <div className="min-h-screen bg-background">
      <header className="no-print border-b bg-card px-6 py-4">
        <div className="mx-auto flex max-w-7xl items-center gap-4">
          <TeacherBadge />
          <h1 className="font-display text-2xl font-semibold">Bingobrickor</h1>
        </div>
      </header>
      <div className="no-print mx-auto max-w-7xl px-6 pt-6">
        <Link
          to="/mattespel"
          className="inline-flex items-center rounded-lg border border-border bg-card px-4 py-2 text-sm font-semibold hover:bg-accent"
        >
          ← Tillbaka till spelval
        </Link>
      </div>
      <div className="mx-auto flex max-w-7xl flex-col gap-6 px-6 py-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full shrink-0 space-y-4 rounded-xl border bg-card p-5 lg:sticky lg:top-6 lg:w-80">
          <h2 className="font-display text-xl font-semibold">Ordlista</h2>
          <label className="block text-sm font-medium">
            Bingotyp
            <select
              className={field}
              value={bingoType}
              onChange={(event) => {
                const nextType = event.target.value as "3x3" | "traditional";
                setBingoType(nextType);
                setPreview(null);
                setCards([]);
                setError("");
                if (nextType === "traditional") {
                  generateTraditional(traditionalRange, pageLayout);
                } else {
                  const validationError = validateBingoWords(wordInput);
                  if (validationError) {
                    setError(validationError);
                  } else {
                    setCards(generateBingoCards(wordInput));
                  }
                }
              }}
            >
              <option value="3x3">Ordbingo 3 × 3</option>
              <option value="traditional">Traditionellt bingo</option>
            </select>
          </label>
          {bingoType === "traditional" ? (
            <>
              <label className="block text-sm font-medium">
                Ord ovanför rutorna
                <input
                  className={field}
                  value={bingoHeader}
                  onChange={(event) => {
                    setBingoHeader(event.target.value);
                    setError("");
                  }}
                  aria-invalid={!normalizeBingoHeader(bingoHeader)}
                />
              </label>
              {!normalizeBingoHeader(bingoHeader) && (
                <p className="text-sm text-destructive" role="alert">
                  Ordraden måste ha fem olika bokstäver: A–Z, Å, Ä eller Ö.
                </p>
              )}
              <label className="block text-sm font-medium">
                Talområde och antal fält
                <select
                  className={field}
                  value={traditionalRange}
                  onChange={(event) => {
                    const nextRange = Number(event.target.value) as 25 | 50 | 75;
                    setTraditionalRange(nextRange);
                    generateTraditional(nextRange, pageLayout);
                  }}
                >
                  <option value={25}>1–25, ett 5 × 5-fält</option>
                  <option value={50}>1–50, två 5 × 5-fält</option>
                  <option value={75}>1–75, tre 5 × 5-fält</option>
                </select>
              </label>
              <label className="block text-sm font-medium">
                Egen layout ovanför BINGO
                <input
                  className={field}
                  value={topField}
                  onChange={(event) => setTopField(event.target.value)}
                  placeholder="T.ex. Namn eller klass"
                />
              </label>
              <label className="block text-sm font-medium">
                A4-layout
                <select
                  className={field}
                  value={pageLayout}
                  onChange={(event) => {
                    const nextLayout = event.target.value as
                      "portrait" | "landscape" | "landscape-four";
                    setPageLayout(nextLayout);
                    generateTraditional(traditionalRange, nextLayout);
                  }}
                >
                  <option value="landscape">3 brickor 1–{traditionalRange} liggande</option>
                  <option value="landscape-four">4 brickor 1–{traditionalRange} liggande</option>
                  <option value="portrait">4 brickor 1–{traditionalRange} stående</option>
                </select>
              </label>
              <p className="text-sm text-muted-foreground">
                En bricka använder siffrorna 1–{traditionalRange} i{" "}
                {traditionalRange === 25 ? "ett" : traditionalRange === 50 ? "två" : "tre"} 5 ×
                5-rutnät.
              </p>
            </>
          ) : (
            <p className="text-sm text-muted-foreground">
              Varje bricka består av ett 3 × 3-rutnät. Sex brickor skrivs ut per sida.
            </p>
          )}
          {bingoType === "3x3" && (
            <>
              <label className="block text-sm font-medium">
                Ett ord eller begrepp per rad
                <textarea
                  className={`${field} min-h-72 resize-y`}
                  value={wordInput}
                  onChange={(event) => {
                    setWordInput(event.target.value);
                    setError("");
                  }}
                />
              </label>
              <p className="text-sm text-muted-foreground">
                Unika ord: <strong className="text-foreground">{uniqueWords.length}</strong>
              </p>
            </>
          )}
          {error && (
            <p
              className="rounded-md border border-destructive/30 bg-destructive/10 p-3 text-sm text-destructive"
              role="alert"
            >
              {error}
            </p>
          )}
          {cards.length > 0 ? (
            <RandomizeButton
              label="Slumpa om brickorna"
              className="ml-auto"
              onClick={createCards}
            />
          ) : (
            <button
              type="button"
              className="randomize-button w-full rounded-lg bg-primary px-4 py-3 font-semibold text-primary-foreground"
              onClick={createCards}
            >
              Skapa bingobrickor
            </button>
          )}
          <button type="button" className={button} onClick={() => setWordInput("")}>
            Rensa ordlista
          </button>
          <button type="button" className={button} onClick={clearCards}>
            Rensa bingobrickor
          </button>
          <ZoomControls zoom={zoom} setZoom={setZoom} zoomStep={zoomStep} />
          <button
            type="button"
            className={button}
            disabled={cards.length === 0 || busy}
            onClick={() => window.print()}
          >
            Skriv ut
          </button>
          <button
            type="button"
            className={button}
            disabled={cards.length === 0 || busy}
            onClick={createPdf}
          >
            {busy ? "Skapar PDF…" : "Spara som PDF"}
          </button>
        </aside>
        <main
          {...mainProps}
          className="print-area flex min-w-0 flex-1 flex-col items-center gap-6 overflow-auto"
        >
          {cardPages.map((pageCards, pageIndex) =>
            bingoType === "traditional" ? (
              <div
                key={pageIndex}
                className={`a4-page traditional-bingo-page ${pageLayout === "portrait" ? "portrait-page" : "landscape"}`}
              >
                <div className={`traditional-bingo-grid traditional-bingo-grid--${pageLayout}`}>
                  {(pageCards as TraditionalBingoCard[]).map((card, cardIndex) => (
                    <section
                      key={cardIndex}
                      className={`traditional-bingo-card ${traditionalRange === 25 ? "traditional-bingo-card--25" : ""}`}
                    >
                      <div className="traditional-bingo-top-field">{topField.trim()}</div>
                      <div
                        className="traditional-bingo-header"
                        aria-label={normalizeBingoHeader(bingoHeader) ?? "BINGO"}
                      >
                        {Array.from(normalizeBingoHeader(bingoHeader) ?? "BINGO").map(
                          (letter, index) => (
                            <span key={index}>{letter}</span>
                          ),
                        )}
                      </div>
                      <div
                        className={`traditional-bingo-panels ${traditionalRange === 25 ? "traditional-bingo-panels--25" : traditionalRange === 50 ? "traditional-bingo-panels--50" : ""}`}
                      >
                        {Array.from(
                          { length: traditionalRange === 25 ? 1 : traditionalRange === 50 ? 2 : 3 },
                          (_, panel) => (
                            <div className="traditional-bingo-panel" key={panel}>
                              {card
                                .slice(panel * 25, panel * 25 + 25)
                                .map((number, numberIndex) => (
                                  <div className="traditional-bingo-number" key={numberIndex}>
                                    {number}
                                  </div>
                                ))}
                            </div>
                          ),
                        )}
                      </div>
                    </section>
                  ))}
                </div>
              </div>
            ) : (
              <div key={pageIndex} className="a4-page custom-bingo-page portrait-page">
                <div className="custom-bingo-grid">
                  {(pageCards as BingoCard[]).map((card, cardIndex) => (
                    <section key={cardIndex} className="custom-bingo-card">
                      <h2>BINGOBRICKA {pageIndex * 6 + cardIndex + 1}</h2>
                      <div className="custom-bingo-cells">
                        {card.flat().map((word, wordIndex) => (
                          <div
                            key={wordIndex}
                            className={
                              word.length > 28
                                ? "custom-bingo-word custom-bingo-word--small"
                                : word.length > 16
                                  ? "custom-bingo-word custom-bingo-word--medium"
                                  : "custom-bingo-word"
                            }
                          >
                            {word}
                          </div>
                        ))}
                      </div>
                    </section>
                  ))}
                </div>
              </div>
            ),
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
          <div className="flex max-h-[95vh] w-full max-w-4xl flex-col gap-3 rounded-xl bg-background p-4">
            <div className="flex justify-between">
              <h2>Förhandsgranskning av PDF</h2>
              <button type="button" onClick={() => setPreview(null)}>
                Stäng
              </button>
            </div>
            <PdfPagesPreview images={preview.images} />
            <button
              type="button"
              className={button}
              onClick={() => saveBlob(preview.blob, "bingobrickor")}
            >
              Ladda ner PDF
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
