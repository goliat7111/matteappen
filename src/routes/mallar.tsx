import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { TeacherBadge } from "@/components/TeacherBadge";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, FileDown, Printer } from "lucide-react";
import { ZoomControls } from "@/components/ZoomControls";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { Button } from "@/components/ui/button";
import { SheetHundredGrid, type GridCount } from "@/components/SheetHundredGrid";
import { SheetSumGrid, type SumRange } from "@/components/SheetSumGrid";
import { SheetBooklet, SheetFoldGuide } from "@/components/SheetBooklet";
import { SheetTalkamrater, type TalkamratRange } from "@/components/SheetTalkamrater";
import { SheetFractionWall } from "@/components/SheetFractionWall";
import { SheetFractionCircles } from "@/components/SheetFractionCircles";
import {
  CIRCLES_PER_PAGE,
  MAX_CIRCLE_DENOMINATOR,
  fractionCirclePages,
} from "@/lib/fraction-circles";
import type { MatchValue } from "@/lib/para-ihop";
import {
  FRACTION_DECIMAL_ROW_COUNT,
  SheetFractionDecimals,
} from "@/components/SheetFractionDecimals";

type FractionTemplate =
  | "fraction-wall"
  | "fraction-decimals"
  | "fraction-circles"
  | "fraction-rectangles"
  | "fraction-symbols";
type Template = "hundred" | "sum10" | "sum20" | "talkamrater" | FractionTemplate | "hafte";
const TEMPLATES: { id: Template; label: string; description: string }[] = [
  {
    id: "hundred",
    label: "100-rutan (mult.)",
    description: "Öva multiplikation med produkter eller tomma rutor.",
  },
  { id: "sum10", label: "Lilla plus", description: "Additionsrutor med summor upp till 10." },
  { id: "sum20", label: "Stora plus", description: "Additionsrutor med summor upp till 20." },
  {
    id: "talkamrater",
    label: "Talkamrater",
    description: "Välj talområde, färger och antal tabeller.",
  },
  {
    id: "fraction-wall",
    label: "Bråk-planket",
    description: "Jämför bråk med plank i färg eller svartvitt.",
  },
  {
    id: "fraction-decimals",
    label: "Talformer",
    description: "Se sambandet mellan bråkform, namn och decimalform.",
  },
  {
    id: "fraction-circles",
    label: "Bråkcirklar",
    description: "Välj bråk och visa dem som lika stora cirklar.",
  },
  {
    id: "fraction-rectangles",
    label: "Bråkrektanglar",
    description: "Välj bråk och visa dem som lika stora rektanglar.",
  },
  {
    id: "fraction-symbols",
    label: "Bråk med symboler",
    description: "Välj bråk och visa dem med symboler i rader och kolumner.",
  },
  {
    id: "hafte",
    label: "Talkamratshäfte A6",
    description: "Skriv ut ett vikt A6-häfte med talkamrater.",
  },
];

const unitFractionCircles = () =>
  Array.from({ length: MAX_CIRCLE_DENOMINATOR }, (_, i) => ({ n: 1, d: i + 1 }));

export const Route = createFileRoute("/mallar")({
  validateSearch: (
    search: Record<string, unknown>,
  ): { template?: FractionTemplate | undefined } => {
    const template = search["template"];
    return template === "fraction-wall" ||
      template === "fraction-decimals" ||
      template === "fraction-circles" ||
      template === "fraction-rectangles" ||
      template === "fraction-symbols"
      ? { template }
      : { template: undefined };
  },
  head: () => ({
    meta: [
      { title: "Utskrivbara mallar – Matteappen" },
      {
        name: "description",
        content:
          "Skriv ut matematikmallar på A4: multiplikationsrutor, additionsrutor, talkamrater, bråk-plank och bråkens decimalform.",
      },
      { property: "og:title", content: "Utskrivbara mallar – Matteappen" },
      {
        property: "og:description",
        content:
          "Skriv ut matematikmallar på A4, bland annat multiplikationsrutor, additionsrutor och bråk-plank.",
      },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: MallarRoutePage,
});

function MallarRoutePage() {
  const { template } = Route.useSearch();
  const navigate = Route.useNavigate();
  return (
    <MallarPage
      initialTemplate={template}
      clearInitialTemplate={() => {
        if (template) void navigate({ to: "/mallar", search: {}, replace: true });
      }}
    />
  );
}

function MallarPage({
  initialTemplate,
  clearInitialTemplate,
}: {
  initialTemplate: FractionTemplate | undefined;
  clearInitialTemplate: () => void;
}) {
  const [template, setTemplate] = useState<Template | null>(initialTemplate ?? null);
  const isFractionShape =
    template === "fraction-circles" ||
    template === "fraction-rectangles" ||
    template === "fraction-symbols";
  const isRectangle = template === "fraction-rectangles";
  const isSymbols = template === "fraction-symbols";
  const [fractionShapes, setFractionShapes] = useState(
    initialTemplate === "fraction-circles" ||
      initialTemplate === "fraction-rectangles" ||
      initialTemplate === "fraction-symbols",
  );
  useEffect(() => {
    setTemplate(initialTemplate ?? null);
    if (initialTemplate) {
      setFractionShapes(
        initialTemplate === "fraction-circles" ||
          initialTemplate === "fraction-rectangles" ||
          initialTemplate === "fraction-symbols",
      );
    }
  }, [initialTemplate]);
  const [bkPart, setBkPart] = useState<"hafte" | "instruktion">("hafte");
  const [count, setCount] = useState<GridCount>(4);
  const [showProducts, setShowProducts] = useState(true);
  const [fractionColors, setFractionColors] = useState(true);
  const [fractionShowValues, setFractionShowValues] = useState(true);
  const [fractionOrientation, setFractionOrientation] = useState<"portrait" | "landscape">(
    "portrait",
  );
  const [fractionCount, setFractionCount] = useState<1 | 2>(1);
  const [fractionVisibleColumns, setFractionVisibleColumns] = useState<number[] | null>(null);
  const [circleMode, setCircleMode] = useState<"collected" | "custom" | "blank">("collected");
  const [circleFractions, setCircleFractions] = useState<MatchValue[]>(unitFractionCircles);
  const [circleNumerator, setCircleNumerator] = useState("1");
  const [circleDenominator, setCircleDenominator] = useState("2");
  const [customNumerator, setCustomNumerator] = useState("");
  const [customDenominator, setCustomDenominator] = useState("");
  const numerator = Number(circleNumerator);
  const denominator = Number(circleDenominator);
  const circleInputError =
    !/^\d+$/.test(circleNumerator) ||
    !/^\d+$/.test(circleDenominator) ||
    numerator > MAX_CIRCLE_DENOMINATOR ||
    denominator < 1 ||
    denominator > MAX_CIRCLE_DENOMINATOR
      ? "Ange heltal: täljare 0–12 och nämnare 1–12."
      : "";
  const circlePages = fractionCirclePages(circleFractions).length;
  const circleCount = circleFractions.reduce(
    (total, value) => total + Math.max(1, Math.ceil(value.n / value.d)),
    0,
  );
  const [circleColors, setCircleColors] = useState(true);
  const [circleShaded, setCircleShaded] = useState(true);
  const [circleShowValues, setCircleShowValues] = useState(true);
  const [circleShowMixedForm, setCircleShowMixedForm] = useState(true);
  const [circleShowPercent, setCircleShowPercent] = useState(false);
  const fractionCountEff = fractionOrientation === "landscape" ? fractionCount : 1;
  const randomizeFractionVisibleColumns = () =>
    setFractionVisibleColumns(
      Array.from({ length: FRACTION_DECIMAL_ROW_COUNT }, () => Math.floor(Math.random() * 3)),
    );
  const [tkRange, setTkRange] = useState<TalkamratRange>("10");
  const [tkColors, setTkColors] = useState(true);
  const [tkSums, setTkSums] = useState<number[]>([8]);
  const selectSum = (n: number) => setTkSums([n]);
  const [tkLayout, setTkLayout] = useState<"staplade" | "liggande">("staplade");
  const [tkCount, setTkCount] = useState<1 | 2 | 4>(1);
  const [tkCustomCount, setTkCustomCount] = useState<4 | 6 | 8>(4);
  const tkColorsEff = tkRange === "custom" ? false : tkColors;
  const tkCountEff =
    tkRange === "custom" ? tkCustomCount : tkRange === "10" || tkRange === "20" ? tkCount : 1;
  const landscape =
    (template === "fraction-wall" && fractionOrientation === "landscape") ||
    (template === "talkamrater" &&
      ((tkRange === "20" && tkCount !== 2) ||
        (tkRange === "both" && tkLayout === "liggande") ||
        (tkRange === "custom" && tkCustomCount > 4)));
  const tkPages = 1;
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<{ url: string; blob: Blob; images: string[] } | null>(
    null,
  );
  const [fileName, setFileName] = useState("100-rutan-4-per-a4");
  const previewUrl = useRef<string | null>(null);
  const { mainProps, zoom, setZoom, zoomStep } = useSheetZoom();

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
  const createPdf = async () => {
    setError("");
    setExporting(true);
    try {
      const { buildSheetsPdf } = await import("@/lib/exportPdf");
      const result = await buildSheetsPdf(landscape ? "landscape" : "portrait");
      if (!result) throw new Error("Inget blad hittades.");
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
      const url = URL.createObjectURL(result.blob);
      previewUrl.current = url;
      setPreview({ url, blob: result.blob, images: result.images });
      setFileName(
        template === "hafte"
          ? bkPart === "hafte"
            ? `talkamratshafte-a6-2-20${showProducts ? "" : "-tom"}`
            : "talkamratshafte-vikinstruktion"
          : template === "talkamrater"
            ? `talkamrater-${tkRange === "both" ? "10-och-20" : tkRange === "custom" ? [...tkSums].sort((a, b) => a - b).join("-") : `upp-till-${tkRange}`}${tkColorsEff ? "-farg" : ""}${showProducts ? "" : "-tom"}${tkCountEff > 1 ? `-${tkCountEff}-per-a4` : ""}${landscape ? "-liggande" : ""}`
            : template === "hundred"
              ? `100-rutan-${count}-per-a4`
              : template === "fraction-wall"
                ? `brak-planket${fractionColors ? "-farg" : "-svartvitt"}${fractionShowValues ? "-med-braktal" : "-utan-braktal"}-${fractionOrientation === "landscape" ? "liggande" : "staende"}-${fractionCountEff}-plank`
                : template === "fraction-decimals"
                  ? `talformer-decimalform${fractionVisibleColumns ? "-prov" : ""}`
                  : template === "fraction-circles"
                    ? "brakcirklar"
                    : template === "fraction-rectangles"
                      ? "brakrektanglar"
                      : template === "fraction-symbols"
                        ? "brak-med-symboler"
                        : `additionsrutan-2-${template === "sum10" ? "10" : "20"}-${count}-per-a4`,
      );
    } catch {
      setError("PDF-filen kunde inte skapas. Försök igen eller välj Skriv ut.");
    } finally {
      setExporting(false);
    }
  };
  const savePdf = async () => {
    if (!preview) return;
    const { saveBlob } = await import("@/lib/exportPdf");
    saveBlob(preview.blob, fileName);
    closePreview();
  };

  return (
    <div className="min-h-screen bg-background">
      {landscape && <style media="print">{"@page { size: A4 landscape; margin: 0; }"}</style>}
      <header className="no-print border-b border-border bg-card">
        <div className="mx-auto max-w-6xl px-6 py-4 flex items-center gap-4">
          <TeacherBadge />
          <div className="min-w-0 flex-1">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" /> Till startsidan
            </Link>
            <h1 className="font-display text-2xl font-semibold text-foreground">
              Utskrivbara mallar
            </h1>
            <p className="text-sm text-muted-foreground">
              {template === null
                ? fractionShapes
                  ? "Välj en form för att visa bråk."
                  : "Välj en mall för att komma igång."
                : TEMPLATES.find((item) => item.id === template)?.description}
            </p>
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-6 lg:flex-row lg:items-start">
        {template === null ? (
          <section className="no-print w-full" aria-label="Välj en mall">
            {fractionShapes && (
              <Button
                type="button"
                variant="ghost"
                className="mb-4 h-auto justify-start px-0 text-muted-foreground"
                onClick={() => setFractionShapes(false)}
              >
                <ArrowLeft className="h-4 w-4" /> Alla mallar
              </Button>
            )}
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {TEMPLATES.filter(({ id }) =>
                fractionShapes
                  ? id === "fraction-circles" ||
                    id === "fraction-rectangles" ||
                    id === "fraction-symbols"
                  : id !== "fraction-circles" &&
                    id !== "fraction-rectangles" &&
                    id !== "fraction-symbols",
              ).map(({ id, label, description }) => (
                <button
                  key={id}
                  type="button"
                  className="flex min-h-32 flex-col items-start gap-2 rounded-xl border border-border bg-card p-5 text-left shadow-sm transition-colors hover:border-primary hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => setTemplate(id)}
                >
                  <span className="font-display text-lg font-semibold text-foreground">
                    {label}
                  </span>
                  <span className="text-sm text-muted-foreground">{description}</span>
                </button>
              ))}
              {!fractionShapes && (
                <button
                  type="button"
                  className="flex min-h-32 flex-col items-start gap-2 rounded-xl border border-border bg-card p-5 text-left shadow-sm transition-colors hover:border-primary hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                  onClick={() => setFractionShapes(true)}
                >
                  <span className="font-display text-lg font-semibold text-foreground">
                    Bråkrepresentationer
                  </span>
                  <span className="text-sm text-muted-foreground">
                    Visa bråk med geometriska former.
                  </span>
                </button>
              )}
            </div>
          </section>
        ) : (
          <>
            <aside className="no-print w-full shrink-0 space-y-5 rounded-xl border border-border bg-card p-5 lg:sticky lg:top-6 lg:w-72">
              <h2 className="font-display text-lg font-semibold text-foreground">
                {TEMPLATES.find((t) => t.id === template)?.label}
              </h2>
              <Button
                type="button"
                variant="ghost"
                className="h-auto justify-start px-0 text-muted-foreground"
                onClick={() => {
                  setTemplate(null);
                  clearInitialTemplate();
                }}
              >
                <ArrowLeft className="h-4 w-4" />{" "}
                {isFractionShape ? "Bråkrepresentationer" : "Alla mallar"}
              </Button>
              {template === "hafte" ? (
                <fieldset>
                  <legend className="mb-2 text-sm font-medium text-foreground">Skriv ut</legend>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      className="randomize-button h-7 px-3 text-xs font-semibold"
                      variant={bkPart === "hafte" ? "default" : "outline"}
                      aria-pressed={bkPart === "hafte"}
                      onClick={() => setBkPart("hafte")}
                    >
                      Häftet
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      className="h-7 px-3 text-xs font-semibold"
                      variant={bkPart === "instruktion" ? "default" : "outline"}
                      aria-pressed={bkPart === "instruktion"}
                      onClick={() => setBkPart("instruktion")}
                    >
                      Vikinstruktion
                    </Button>
                  </div>
                </fieldset>
              ) : template === "talkamrater" ? (
                <>
                  <fieldset>
                    <legend className="mb-2 text-sm font-medium text-foreground">Talområde</legend>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          ["10", "Upp till 10"],
                          ["20", "Upp till 20"],
                          ["both", "Båda"],
                          ["custom", "Välj tal"],
                        ] as const
                      ).map(([v, l]) => (
                        <Button
                          key={v}
                          type="button"
                          size="sm"
                          className="h-7 px-3 text-xs font-semibold"
                          variant={tkRange === v ? "default" : "outline"}
                          aria-pressed={tkRange === v}
                          onClick={() => setTkRange(v)}
                        >
                          {l}
                        </Button>
                      ))}
                    </div>
                  </fieldset>
                  {(tkRange === "10" || tkRange === "20") && (
                    <fieldset>
                      <legend className="mb-2 text-sm font-medium text-foreground">
                        Tabeller per A4
                      </legend>
                      <div className="flex flex-wrap gap-2">
                        {([1, 2, 4] as const).map((n) => (
                          <Button
                            key={n}
                            type="button"
                            size="sm"
                            className="h-7 px-3 text-xs font-semibold"
                            variant={tkCount === n ? "default" : "outline"}
                            aria-pressed={tkCount === n}
                            aria-label={`${n} tabeller per A4`}
                            onClick={() => setTkCount(n)}
                          >
                            {n} st
                          </Button>
                        ))}
                      </div>
                    </fieldset>
                  )}
                  {tkRange === "custom" && (
                    <>
                      <fieldset>
                        <legend className="mb-2 text-sm font-medium text-foreground">
                          Välj tal
                        </legend>
                        <select
                          className="h-9 w-auto rounded-md border border-input bg-background px-2 text-sm text-foreground"
                          value={tkSums[0]}
                          aria-label="Välj tal för talkamrater"
                          onChange={(e) => selectSum(Number(e.target.value))}
                        >
                          {Array.from({ length: 19 }, (_, i) => i + 2).map((n) => (
                            <option key={n} value={n}>
                              {n}-kamrater
                            </option>
                          ))}
                        </select>
                      </fieldset>
                      <fieldset>
                        <legend className="mb-2 text-sm font-medium text-foreground">
                          Tabeller per A4
                        </legend>
                        <div className="flex flex-wrap gap-2">
                          {([4, 6, 8] as const).map((n) => (
                            <Button
                              key={n}
                              type="button"
                              size="sm"
                              className="h-7 px-3 text-xs font-semibold"
                              variant={tkCustomCount === n ? "default" : "outline"}
                              aria-pressed={tkCustomCount === n}
                              aria-label={`${n} tabeller per A4`}
                              onClick={() => setTkCustomCount(n)}
                            >
                              {n} st
                            </Button>
                          ))}
                        </div>
                      </fieldset>
                    </>
                  )}
                  {tkRange !== "custom" && (
                    <fieldset>
                      <legend className="mb-2 text-sm font-medium text-foreground">
                        Färgmarkera strategier
                      </legend>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          size="sm"
                          className="h-7 px-3 text-xs font-semibold"
                          variant={tkColors ? "default" : "outline"}
                          aria-pressed={tkColors}
                          onClick={() => setTkColors(true)}
                        >
                          Med färg
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          className="h-7 px-3 text-xs font-semibold"
                          variant={!tkColors ? "default" : "outline"}
                          aria-pressed={!tkColors}
                          onClick={() => setTkColors(false)}
                        >
                          Utan färg
                        </Button>
                      </div>
                    </fieldset>
                  )}
                  {tkRange === "both" && (
                    <fieldset>
                      <legend className="mb-2 text-sm font-medium text-foreground">Layout</legend>
                      <div className="flex flex-wrap gap-2">
                        <Button
                          type="button"
                          size="sm"
                          className="h-7 px-3 text-xs font-semibold"
                          variant={tkLayout === "staplade" ? "default" : "outline"}
                          aria-pressed={tkLayout === "staplade"}
                          onClick={() => setTkLayout("staplade")}
                        >
                          Stående
                        </Button>
                        <Button
                          type="button"
                          size="sm"
                          className="h-7 px-3 text-xs font-semibold"
                          variant={tkLayout === "liggande" ? "default" : "outline"}
                          aria-pressed={tkLayout === "liggande"}
                          onClick={() => setTkLayout("liggande")}
                        >
                          Liggande (2 per sida)
                        </Button>
                      </div>
                    </fieldset>
                  )}
                </>
              ) : template === "fraction-wall" ? (
                <>
                  <fieldset>
                    <legend className="mb-2 text-sm font-medium text-foreground">
                      Orientering
                    </legend>
                    <div className="flex flex-wrap gap-2">
                      {(
                        [
                          ["portrait", "Stående"],
                          ["landscape", "Liggande"],
                        ] as const
                      ).map(([orientation, label]) => (
                        <Button
                          key={orientation}
                          type="button"
                          size="sm"
                          className="h-7 px-3 text-xs font-semibold"
                          variant={fractionOrientation === orientation ? "default" : "outline"}
                          aria-pressed={fractionOrientation === orientation}
                          onClick={() => setFractionOrientation(orientation)}
                        >
                          {label}
                        </Button>
                      ))}
                    </div>
                  </fieldset>
                  {fractionOrientation === "landscape" && (
                    <fieldset>
                      <legend className="mb-2 text-sm font-medium text-foreground">
                        Antal plank
                      </legend>
                      <div className="flex flex-wrap gap-2">
                        {([1, 2] as const).map((planks) => (
                          <Button
                            key={planks}
                            type="button"
                            size="sm"
                            className="h-7 px-3 text-xs font-semibold"
                            variant={fractionCount === planks ? "default" : "outline"}
                            aria-pressed={fractionCount === planks}
                            onClick={() => setFractionCount(planks)}
                          >
                            {planks}
                          </Button>
                        ))}
                      </div>
                    </fieldset>
                  )}
                  <fieldset>
                    <legend className="mb-2 text-sm font-medium text-foreground">Färgval</legend>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        className="h-7 px-3 text-xs font-semibold"
                        variant={fractionColors ? "default" : "outline"}
                        aria-pressed={fractionColors}
                        onClick={() => setFractionColors(true)}
                      >
                        Färg
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        className="h-7 px-3 text-xs font-semibold"
                        variant={!fractionColors ? "default" : "outline"}
                        aria-pressed={!fractionColors}
                        onClick={() => setFractionColors(false)}
                      >
                        Svartvit
                      </Button>
                    </div>
                  </fieldset>
                  <fieldset>
                    <legend className="mb-2 text-sm font-medium text-foreground">
                      Bråktal i rutorna
                    </legend>
                    <Button
                      type="button"
                      size="sm"
                      className="mode-toggle-button h-7 px-3 text-xs font-semibold"
                      variant="outline"
                      onClick={() => setFractionShowValues((visible) => !visible)}
                    >
                      {fractionShowValues ? "Dölj bråktal" : "Visa bråktal"}
                    </Button>
                  </fieldset>
                </>
              ) : template === "fraction-decimals" ? (
                <fieldset>
                  <legend className="mb-2 text-sm font-medium text-foreground">Provläge</legend>
                  <div className="flex flex-wrap gap-2">
                    <Button
                      type="button"
                      size="sm"
                      className="mode-toggle-button h-7 px-3 text-xs font-semibold"
                      variant={fractionVisibleColumns ? "default" : "outline"}
                      onClick={() =>
                        fractionVisibleColumns
                          ? setFractionVisibleColumns(null)
                          : randomizeFractionVisibleColumns()
                      }
                    >
                      {fractionVisibleColumns ? "Visa alla" : "Provläge"}
                    </Button>
                    {fractionVisibleColumns && (
                      <Button
                        type="button"
                        size="sm"
                        className="h-7 px-3 text-xs font-semibold"
                        variant="outline"
                        aria-label="Slumpa vilka värden som visas per rad"
                        onClick={randomizeFractionVisibleColumns}
                      >
                        Slumpa på nytt
                      </Button>
                    )}
                  </div>
                </fieldset>
              ) : isFractionShape ? (
                <>
                  <fieldset>
                    <legend className="mb-2 text-sm font-medium text-foreground">Snabbval</legend>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        variant={circleMode === "collected" ? "default" : "outline"}
                        aria-pressed={circleMode === "collected"}
                        className="h-7 px-3 text-xs font-semibold"
                        onClick={() => {
                          setCircleMode("collected");
                          setCircleFractions(unitFractionCircles());
                        }}
                      >
                        Samlade bråk
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={circleMode === "custom" ? "default" : "outline"}
                        aria-pressed={circleMode === "custom"}
                        className="h-7 px-3 text-xs font-semibold"
                        onClick={() => {
                          setCircleMode("custom");
                          setCircleFractions([]);
                        }}
                      >
                        Tomt blad
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={circleMode === "blank" ? "default" : "outline"}
                        aria-pressed={circleMode === "blank"}
                        className="h-7 px-3 text-xs font-semibold"
                        onClick={() => {
                          setCircleMode("blank");
                          setCircleFractions(
                            Array.from({ length: CIRCLES_PER_PAGE }, () => ({ n: 1, d: 1 })),
                          );
                          setCircleShaded(false);
                          setCircleShowValues(false);
                          setCircleShowPercent(false);
                        }}
                      >
                        Tolv tomma {isSymbols ? "symboler" : isRectangle ? "rektanglar" : "cirklar"}
                      </Button>
                    </div>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Samlade bråk visar 1/1–1/12. Snabbvalen ersätter valda bråk.
                    </p>
                  </fieldset>
                  <div className="grid grid-cols-2 items-start gap-x-2 gap-y-3">
                    <Button
                      type="button"
                      size="sm"
                      variant={circleColors ? "default" : "outline"}
                      className="mode-toggle-button h-7 justify-self-start px-3 text-xs font-semibold"
                      onClick={() => setCircleColors((colors) => !colors)}
                    >
                      {circleColors ? "Visa svartvitt" : "Visa färg"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={circleShowPercent ? "default" : "outline"}
                      className="mode-toggle-button h-7 justify-self-start px-3 text-xs font-semibold"
                      onClick={() => setCircleShowPercent((visible) => !visible)}
                    >
                      {circleShowPercent ? "Dölj procent" : "Visa procent"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={circleShaded ? "default" : "outline"}
                      className="mode-toggle-button h-7 justify-self-start px-3 text-xs font-semibold"
                      onClick={() => setCircleShaded((shaded) => !shaded)}
                    >
                      {circleShaded ? "Dölj markering" : "Visa markering"}
                    </Button>
                    {circleMode === "custom" && (
                      <Button
                        type="button"
                        size="sm"
                        variant="outline"
                        className="h-7 justify-self-start px-3 text-xs font-semibold"
                        onClick={() => setCircleFractions(unitFractionCircles())}
                      >
                        Välj 1/1–1/12
                      </Button>
                    )}
                    <Button
                      type="button"
                      size="sm"
                      variant={circleShowValues ? "default" : "outline"}
                      className="mode-toggle-button h-7 justify-self-start px-3 text-xs font-semibold"
                      onClick={() => setCircleShowValues((visible) => !visible)}
                    >
                      {circleShowValues ? "Dölj bråktal" : "Visa bråktal"}
                    </Button>
                    <Button
                      type="button"
                      size="sm"
                      variant={circleShowMixedForm ? "default" : "outline"}
                      className="mode-toggle-button h-7 justify-self-start px-3 text-xs font-semibold"
                      aria-label={circleShowMixedForm ? "Dölj blandad form" : "Visa blandad form"}
                      onClick={() => setCircleShowMixedForm((visible) => !visible)}
                    >
                      {circleShowMixedForm ? "Dölj bl.form" : "Visa bl.form"}
                    </Button>
                  </div>
                  {circleMode === "custom" && (
                    <>
                      <fieldset>
                        <legend className="mb-2 text-sm font-medium text-foreground">
                          Lägg till bråk
                        </legend>
                        <div className="grid grid-cols-[3.5rem_3.5rem_minmax(0,1fr)] gap-1">
                          {(
                            [
                              [
                                "Täljare",
                                circleNumerator,
                                setCircleNumerator,
                                customNumerator,
                                setCustomNumerator,
                                "11",
                              ],
                              [
                                "Nämnare",
                                circleDenominator,
                                setCircleDenominator,
                                customDenominator,
                                setCustomDenominator,
                                "12",
                              ],
                            ] as const
                          ).map(
                            ([label, value, setValue, customValue, setCustomValue, example]) => (
                              <fieldset key={label} className="min-w-0">
                                <legend className="mb-1 text-xs font-medium">{label}</legend>
                                <div className="flex flex-col gap-1">
                                  {Array.from({ length: 10 }, (_, index) => {
                                    const number = String(index + 1);
                                    return (
                                      <Button
                                        key={number}
                                        type="button"
                                        size="sm"
                                        className="h-6 px-1 text-xs"
                                        variant={value === number ? "default" : "outline"}
                                        aria-label={`${label} ${number}`}
                                        aria-pressed={value === number}
                                        onClick={() => {
                                          setValue(number);
                                          setCustomValue("");
                                        }}
                                      >
                                        {number}
                                      </Button>
                                    );
                                  })}
                                  <label className="text-xs text-muted-foreground">
                                    Eget val
                                    <input
                                      type="text"
                                      inputMode="numeric"
                                      aria-label={`${label}, eget val`}
                                      className="mt-1 h-7 w-full min-w-0 rounded-md border border-input bg-background px-1 text-foreground"
                                      value={customValue}
                                      placeholder={example}
                                      onChange={(event) => {
                                        const next = event.target.value;
                                        setCustomValue(next);
                                        setValue(next);
                                      }}
                                    />
                                  </label>
                                </div>
                              </fieldset>
                            ),
                          )}
                          <div className="min-w-0">
                            <p className="mb-1 text-xs font-medium">
                              Valda bråk ({circleFractions.length})
                            </p>
                            <Button
                              type="button"
                              size="sm"
                              className="mb-1"
                              disabled={Boolean(circleInputError)}
                              onClick={() => {
                                setCircleFractions((fractions) => [
                                  ...fractions,
                                  { n: numerator, d: denominator },
                                ]);
                                if (customNumerator !== "") setCircleNumerator("");
                                if (customDenominator !== "") setCircleDenominator("");
                                setCustomNumerator("");
                                setCustomDenominator("");
                              }}
                            >
                              Lägg till
                            </Button>
                            <div className="flex max-h-80 flex-wrap content-start items-start gap-1 overflow-y-auto">
                              {circleFractions.map((fraction, index) => (
                                <button
                                  key={index}
                                  type="button"
                                  className="max-w-full rounded border border-border px-1 py-1 text-xs hover:bg-accent"
                                  aria-label={`Ta bort ${fraction.n}/${fraction.d}, ${isSymbols ? "grupp" : isRectangle ? "rektangel" : "cirkel"} ${index + 1}`}
                                  onClick={() =>
                                    setCircleFractions((fractions) =>
                                      fractions.filter((_, i) => i !== index),
                                    )
                                  }
                                >
                                  {fraction.n}/{fraction.d} ×
                                </button>
                              ))}
                            </div>
                          </div>
                        </div>
                        {circleInputError && (
                          <p role="status" className="mt-2 text-xs text-destructive">
                            {circleInputError}
                          </p>
                        )}
                      </fieldset>
                    </>
                  )}
                </>
              ) : (
                <fieldset>
                  <legend className="mb-2 text-sm font-medium text-foreground">
                    Antal rutor per A4
                  </legend>
                  <div className="flex flex-wrap gap-2">
                    {([1, 2, 4, 6, 8] as const).map((n) => (
                      <Button
                        key={n}
                        type="button"
                        size="sm"
                        className="h-7 px-3 text-xs font-semibold"
                        variant={count === n ? "default" : "outline"}
                        aria-pressed={count === n}
                        aria-label={`${n} rutor per A4`}
                        onClick={() => setCount(n)}
                      >
                        {n} st
                      </Button>
                    ))}
                  </div>
                </fieldset>
              )}
              {template !== "fraction-wall" &&
                template !== "fraction-decimals" &&
                !isFractionShape && (
                  <fieldset>
                    <legend className="mb-2 text-sm font-medium text-foreground">
                      {template === "hundred"
                        ? "Produkter i rutorna"
                        : template === "talkamrater" || template === "hafte"
                          ? "Talkamrater i rutorna"
                          : "Summor i rutan"}
                    </legend>
                    <div className="flex flex-wrap gap-2">
                      <Button
                        type="button"
                        size="sm"
                        className="h-7 px-3 text-xs font-semibold"
                        variant={showProducts ? "default" : "outline"}
                        aria-pressed={showProducts}
                        onClick={() => setShowProducts(true)}
                      >
                        Visa
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        className="h-7 px-3 text-xs font-semibold"
                        variant={!showProducts ? "default" : "outline"}
                        aria-pressed={!showProducts}
                        onClick={() => setShowProducts(false)}
                      >
                        Dölj
                      </Button>
                    </div>
                  </fieldset>
                )}
              <p className="text-sm text-muted-foreground">
                {template === "hafte"
                  ? bkPart === "hafte"
                    ? `A6-häfte med ett tal per sida (2–20)${showProducts ? "" : " med tomma rader"} · utan färg · 3 A4-ark, skriv ut dubbelsidigt (vänd längs långsidan) · 6 sidor`
                    : "Steg-för-steg-instruktion för att vika och häfta · A4 stående · 1 sida"
                  : template === "talkamrater"
                    ? tkRange === "custom"
                      ? `Alla kombinationer som ger ${tkSums[0]} · ${tkCustomCount} tabeller utan färger · ${landscape ? "liggande" : "stående"} A4 · 1 sida`
                      : `Talkamrater ${tkRange === "both" ? "upp till 10 och 20" : `upp till ${tkRange}`}${showProducts ? "" : " med tomma rutor"}${tkColorsEff ? " · färg per strategi" : ""} · ${tkRange === "both" && landscape ? "liggande A4, två likadana halvor att klippa isär" : `${landscape ? "liggande" : "stående"} A4${tkCountEff > 1 ? `, ${tkCountEff} tabeller på sidan` : ""}`} · ${tkPages} ${tkPages === 1 ? "sida" : "sidor"}`
                    : template === "fraction-wall"
                      ? `Bråk-planket med rader från en till elva delar · ${fractionColors ? "färg" : "svartvit"} · ${fractionShowValues ? "bråktal visas" : "bråktal döljs"} · A4 ${fractionOrientation === "landscape" ? "liggande" : "stående"}${fractionOrientation === "landscape" ? ` · ${fractionCountEff} plank` : ""} · 1 sida`
                      : template === "fraction-decimals"
                        ? `Bråktal, namn och decimalform för 1/1–1/11${fractionVisibleColumns ? " · provläge med ett slumpat värde per rad" : ""} · A4 stående · 1 sida`
                        : isFractionShape
                          ? `${circleCount} ${isSymbols ? (circleCount === 1 ? "grupp" : "grupper") : isRectangle ? (circleCount === 1 ? "rektangel" : "rektanglar") : circleCount === 1 ? "cirkel" : "cirklar"} · ${circleColors ? "färg" : "svartvit"} · A4 stående · ${circlePages} ${circlePages === 1 ? "sida" : "sidor"}`
                          : template === "hundred"
                            ? `${count} ${showProducts ? "ifyllda" : "tomma"} rutor med faktorerna 1–10 · A4 stående · 1 sida`
                            : `${count} ${showProducts ? "ifyllda" : "tomma"} rutor med alla summor mellan 2 och ${template === "sum10" ? "10" : "20"} · A4 stående · 1 sida`}
              </p>
              {error && (
                <p role="alert" className="text-sm text-destructive">
                  {error}
                </p>
              )}
              <ZoomControls zoom={zoom} setZoom={setZoom} zoomStep={zoomStep} />
              <div className="space-y-2">
                <Button
                  type="button"
                  variant="outline"
                  className="w-full"
                  onClick={createPdf}
                  disabled={exporting}
                >
                  <FileDown />
                  {exporting ? "Skapar PDF…" : "Förhandsgranska & ladda ner PDF"}
                </Button>
                <Button type="button" className="w-full" onClick={() => window.print()}>
                  <Printer />
                  Skriv ut
                </Button>
              </div>
            </aside>
            <main
              {...mainProps}
              className="print-area flex min-w-0 flex-1 flex-col items-center gap-8"
            >
              {template === "hafte" ? (
                bkPart === "hafte" ? (
                  <SheetBooklet showPairs={showProducts} />
                ) : (
                  <SheetFoldGuide />
                )
              ) : template === "talkamrater" ? (
                <SheetTalkamrater
                  range={tkRange}
                  colors={tkColors}
                  showPairs={showProducts}
                  landscape={landscape}
                  sums={tkSums}
                  count={tkCount}
                  customCount={tkCustomCount}
                />
              ) : template === "hundred" ? (
                <SheetHundredGrid count={count} showProducts={showProducts} />
              ) : template === "fraction-wall" ? (
                <SheetFractionWall
                  colors={fractionColors}
                  landscape={fractionOrientation === "landscape"}
                  count={fractionCountEff}
                  showValues={fractionShowValues}
                />
              ) : template === "fraction-decimals" ? (
                <SheetFractionDecimals
                  {...(fractionVisibleColumns === null
                    ? {}
                    : { visibleColumns: fractionVisibleColumns })}
                />
              ) : isFractionShape ? (
                <SheetFractionCircles
                  fractions={circleFractions}
                  shape={isSymbols ? "symbols" : isRectangle ? "rectangle" : "circle"}
                  colors={circleColors}
                  shaded={circleShaded}
                  showValues={circleShowValues}
                  showMixedForm={circleShowMixedForm}
                  showPercent={circleShowPercent}
                />
              ) : (
                <SheetSumGrid
                  range={(template === "sum10" ? 10 : 20) as SumRange}
                  count={count}
                  showSums={showProducts}
                />
              )}
            </main>
          </>
        )}
      </div>
      {preview && (
        <div
          className="no-print fixed inset-0 z-50 flex items-center justify-center bg-foreground/50 p-4"
          role="dialog"
          aria-label="Förhandsgranskning av PDF"
          aria-modal="true"
        >
          <div className="flex h-full max-h-[95vh] w-full max-w-4xl flex-col gap-3 rounded-lg bg-background p-4 shadow-xl">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Förhandsgranskning av PDF</h2>
              <Button type="button" variant="ghost" onClick={closePreview}>
                Stäng
              </Button>
            </div>
            <PdfPagesPreview images={preview.images} />
            <div className="flex flex-wrap items-end gap-2">
              <label className="flex-1 text-sm font-medium">
                Filnamn
                <input
                  className="mt-1 block w-full rounded-md border border-input bg-background px-2 py-1.5"
                  value={fileName}
                  onChange={(e) => setFileName(e.target.value)}
                />
              </label>
              <span className="pb-2 text-sm text-muted-foreground">.pdf</span>
              <Button type="button" variant="outline" onClick={closePreview}>
                Avbryt
              </Button>
              <Button type="button" onClick={savePdf}>
                <FileDown /> Ladda ner
              </Button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
