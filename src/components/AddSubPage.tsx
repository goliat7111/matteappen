import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ArrowLeft, FileDown, Printer } from "lucide-react";
import { PrintContentChoice } from "@/components/PrintContentChoice";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { keySuffix, pagesLabel, showKey, showSheet, type PrintContent } from "@/lib/print-content";
import {
  addFriendCounts,
  addFriendCountForTerms,
  addSubDigitRange,
  genAddSub,
  genAddSubInRange,
  genAddFriends,
  genSubFriends,
  genTenAddFriends,
  genTenSubFriends,
  subFriendCounts,
  SUB_FRIEND_MAX,
  type AddSubOp,
  type AddSubTask,
  type AddFriendTask,
  type TenSubFriendTask,
} from "@/lib/addsub";
import { SheetAddSub } from "./SheetAddSub";
import { SheetHundred } from "./SheetHundred";
import { addSubHundredTask } from "./addSubHundredTask";
import { ZoomControls } from "@/components/ZoomControls";
import { useSheetZoom } from "@/hooks/use-sheet-zoom";
import { SetupStyleToggle } from "@/components/SetupStyleToggle";
import { RandomizeButton } from "@/components/RandomizeButton";
import { AdditionMomentsPage } from "@/components/AdditionMomentsPage";
import { FractionAdditionPage } from "@/components/FractionAdditionPage";
import {
  FRACTION_CHALLENGES,
  generateFractionAddition,
  type FractionChallenge,
  type FractionAdditionDraft,
} from "@/lib/fraction-addition";
import {
  SUBTRACTION_CHALLENGES,
  generateFractionSubtraction,
  type FractionSubtractionChallenge,
} from "@/lib/fraction-subtraction";

const SETUP_COUNT = 12;
const TEN_ADD_FRIEND_COUNT = 80;
const TEN_SUB_FRIEND_COUNT = 80;
const DEFAULT_ADD_FRIEND_COUNT = 39;
const QUICK_RANGES = [
  [1, 10],
  [1, 20],
  [10, 20],
  [10, 100],
] as const;
const btn = (on: boolean) =>
  `rounded-md border px-3 py-1.5 text-sm font-medium ${on ? "border-primary bg-primary text-primary-foreground" : "border-input bg-background hover:bg-accent"}`;

export function AddSubPage({
  op,
  initialExercise,
  clearInitialExercise,
  headerBadge,
}: {
  op: AddSubOp;
  initialExercise: "fractions" | undefined;
  clearInitialExercise: () => void;
  headerBadge?: ReactNode;
}) {
  const title = op === "add" ? "Addition" : "Subtraktion";
  const [exercise, setExercise] = useState<"friends" | "setup" | "speed" | "fractions" | null>(
    initialExercise ?? null,
  );
  const [fractionDrafts, setFractionDrafts] = useState<FractionAdditionDraft[]>([]);
  const [fractionInitialized, setFractionInitialized] = useState(false);
  const [fractionColors, setFractionColors] = useState(true);
  const [fractionPictures, setFractionPictures] = useState(true);
  const [fractionContent, setFractionContent] = useState<PrintContent>("sheet");
  const [fractionCount, setFractionCount] = useState(12);
  const [fractionChallenges, setFractionChallenges] = useState<FractionChallenge[]>([]);
  const [fractionSubChallenges, setFractionSubChallenges] = useState<
    FractionSubtractionChallenge[]
  >([]);
  useEffect(() => setExercise(initialExercise ?? null), [initialExercise]);
  useEffect(() => {
    if (exercise === "fractions" && !fractionInitialized) {
      if (op === "add" ? fractionChallenges.length > 0 : fractionSubChallenges.length > 0) {
        setFractionDrafts(
          op === "add"
            ? generateFractionAddition(fractionChallenges, fractionCount)
            : generateFractionSubtraction(fractionSubChallenges, fractionCount),
        );
      } else {
        setFractionDrafts([]);
      }
      setFractionInitialized(true);
    }
  }, [exercise, fractionInitialized, op, fractionChallenges, fractionSubChallenges, fractionCount]);
  const [speedSheet, setSpeedSheet] = useState(false);
  const [quickRange, setQuickRange] = useState<readonly [number, number] | null>(null);
  const [quickIncludeZero, setQuickIncludeZero] = useState(false);
  const [tenSubFriends, setTenSubFriends] = useState(false);
  const [tenAddFriends, setTenAddFriends] = useState(false);
  const [addFriends, setAddFriends] = useState(false);
  const [friendSum, setFriendSum] = useState(10);
  const [friendTerms, setFriendTerms] = useState<2 | 3>(2);
  const [friendCount, setFriendCount] = useState(op === "add" ? DEFAULT_ADD_FRIEND_COUNT : 36);
  const [friendIncludeZero, setFriendIncludeZero] = useState(false);
  const [lo, setLo] = useState(2);
  const [hi, setHi] = useState(3);
  const [speedLo, setSpeedLo] = useState(1);
  const [speedHi, setSpeedHi] = useState(2);
  const [dec, setDec] = useState<number | "slumpa" | "slumpa-decimaler">(0);
  const [terms, setTerms] = useState(2);
  const [regroup, setRegroup] = useState(true);
  const [ownSetup, setOwnSetup] = useState(false);
  const [ownGrid, setOwnGrid] = useState(true);
  const [clean, setClean] = useState(false);
  const [additionMoments, setAdditionMoments] = useState(false);
  const [content, setContent] = useState<PrintContent>("sheet");
  const { mainProps, zoom, setZoom, zoomStep } = useSheetZoom();
  const [tasks, setTasks] = useState<(AddSubTask | AddFriendTask | TenSubFriendTask)[]>([]);
  const [exporting, setExporting] = useState(false);
  const [error, setError] = useState("");
  const [preview, setPreview] = useState<{
    url: string;
    blob: Blob;
    pages: number;
    images: string[];
  } | null>(null);
  const wideOwnSetup =
    op === "add" &&
    !speedSheet &&
    ownSetup &&
    terms === 3 &&
    addSubDigitRange([lo, hi], dec)[1] === 5;
  const setupCount = wideOwnSetup ? 8 : SETUP_COUNT;
  const cleanPageCount = 6;
  const [fileName, setFileName] = useState("");
  const previewUrl = useRef<string | null>(null);

  const createTasks = (speed = speedSheet) =>
    speed && addFriends
      ? op === "add"
        ? genAddFriends(friendSum, friendTerms, friendCount, friendIncludeZero)
        : genSubFriends(friendSum, friendCount, friendIncludeZero)
      : speed && tenAddFriends
        ? genTenAddFriends(TEN_ADD_FRIEND_COUNT)
        : speed && tenSubFriends
          ? genTenSubFriends(TEN_SUB_FRIEND_COUNT)
          : speed && quickRange
            ? genAddSubInRange(
                ...quickRange,
                100,
                op === "add" ? "alla" : regroup,
                op,
                op === "add" && quickIncludeZero,
              )
            : genAddSub({
                op,
                digits: speed ? [speedLo, speedHi] : addSubDigitRange([lo, hi], dec),
                dec: speed ? 0 : dec,
                ...(!speed && dec === "slumpa" ? { maxIntegerTerms: 1 } : {}),
                terms: speed ? 2 : terms,
                regroup,
                count: speed ? 100 : setupCount,
                ...(!speed && op === "add" && regroup
                  ? {
                      additionCarryCounts: wideOwnSetup
                        ? [1, 1, 1, 2, 1, 2, 3, 3]
                        : [1, 1, 1, 1, 2, 1, 2, 1, 2, 3, 3, 3],
                    }
                  : {}),
              });

  useEffect(() => {
    const l = lo,
      h = Math.max(hi, l);
    if (l !== lo) setLo(l);
    if (h !== hi) setHi(h);
    generate();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    op,
    lo,
    hi,
    dec,
    terms,
    regroup,
    wideOwnSetup,
    speedSheet,
    speedLo,
    speedHi,
    quickRange,
    quickIncludeZero,
    tenSubFriends,
    tenAddFriends,
    addFriends,
    friendSum,
    friendTerms,
    friendCount,
    friendIncludeZero,
  ]);
  useEffect(
    () => () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    },
    [],
  );

  const generate = () => {
    try {
      setTasks(createTasks());
      setError("");
    } catch (cause) {
      setTasks([]);
      setError(cause instanceof Error ? cause.message : "Uppgifterna kunde inte skapas.");
    }
  };
  const selectExercise = (exercise: "friends" | "setup" | "speed") => {
    const alreadySelected =
      (exercise === "friends" && addFriends) ||
      (exercise === "speed" && speedSheet && !addFriends) ||
      (exercise === "setup" && !speedSheet);
    if (!alreadySelected) {
      if (exercise === "friends" && op === "sub") {
        setFriendTerms(2);
        setFriendCount((previous) =>
          subFriendCounts().reduce((closest, option) =>
            Math.abs(option - previous) < Math.abs(closest - previous) ? option : closest,
          ),
        );
      }
      setQuickRange(exercise === "speed" ? QUICK_RANGES[1] : null);
      setTenSubFriends(false);
      setTenAddFriends(false);
      setAddFriends(exercise === "friends");
      setSpeedSheet(exercise !== "setup");
    }
    setExercise(exercise);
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
      if (!result) throw new Error();
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
      const url = URL.createObjectURL(result.blob);
      previewUrl.current = url;
      setPreview({ ...result, url });
      setFileName(
        `${op === "add" ? "addition" : "subtraktion"}-${addFriends ? `talkamrater-${friendSum}${op === "add" ? `-${friendTerms}-termer` : ""}${friendIncludeZero ? "" : "-utan-noll"}` : speedSheet ? "100-tal-6-min" : `${ownSetup ? `egen-uppstallning${ownGrid ? "-med-rutnat" : ""}` : "uppstallning"}-${regroup ? "med" : "utan"}-vaxling${dec === "slumpa" || dec === "slumpa-decimaler" ? "-slumpade-decimaler" : dec ? `-${dec}-decimaler` : ""}`}${quickRange ? `-talomrade-${quickRange[0]}-${quickRange[1]}` : ""}${keySuffix(content)}-${new Date().toISOString().slice(0, 10)}`,
      );
    } catch {
      setError("PDF-filen kunde inte skapas. Försök igen eller använd Skriv ut.");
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
  const sel = "mt-1 block w-auto rounded-md border border-input bg-background px-2 py-1.5 text-sm";
  const [digitLo, digitHi] = addSubDigitRange([lo, hi], dec);
  const digitOptions = dec === 3 ? [4, 5] : [2, 3, 4, 5];
  const showDecimalCount = (typeof dec === "number" && dec > 0) || dec === "slumpa-decimaler";
  const hundredTasks = tasks.map((task) => addSubHundredTask(task, op));

  if (exercise === null) {
    return (
      <div className="min-h-screen bg-background">
        <header className="no-print border-b border-border bg-card">
          <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-4">
            {headerBadge}
            <div className="min-w-0 flex-1">
              <Link
                to="/"
                className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
              >
                <ArrowLeft className="h-4 w-4" /> Alla räknesätt
              </Link>
              <h1 className="font-display text-2xl font-semibold">{title}</h1>
              <p className="text-sm text-muted-foreground">
                Välj en {op === "add" ? "additionsövning" : "subtraktionsövning"} för att komma
                igång.
              </p>
            </div>
          </div>
        </header>
        <section
          className="no-print mx-auto max-w-6xl px-6 py-6"
          aria-label={`Välj en ${op === "add" ? "additionsövning" : "subtraktionsövning"}`}
        >
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(
              [
                ["friends", "Talkamrater", `Öva ${title.toLowerCase()} med talkamrater.`],
                [
                  "setup",
                  "Uppställning",
                  `Skapa ${title.toLowerCase()}suppgifter med uppställning.`,
                ],
                [
                  "speed",
                  "100 tal (6 min)",
                  `Öva ${title.toLowerCase()} med 100 tal på sex minuter.`,
                ],
              ] as const
            ).map(([exercise, label, description]) => (
              <button
                key={exercise}
                type="button"
                className="flex min-h-32 flex-col items-start gap-2 rounded-xl border border-border bg-card p-5 text-left shadow-sm transition-colors hover:border-primary hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
                onClick={() => selectExercise(exercise)}
              >
                <span className="font-display text-lg font-semibold text-foreground">{label}</span>
                <span className="text-sm text-muted-foreground">{description}</span>
              </button>
            ))}
            <button
              type="button"
              onClick={() => {
                if (!fractionInitialized) {
                  if (
                    op === "add" ? fractionChallenges.length > 0 : fractionSubChallenges.length > 0
                  ) {
                    setFractionDrafts(
                      op === "add"
                        ? generateFractionAddition(fractionChallenges, fractionCount)
                        : generateFractionSubtraction(fractionSubChallenges, fractionCount),
                    );
                  } else {
                    setFractionDrafts([]);
                  }
                  setFractionInitialized(true);
                }
                setExercise("fractions");
              }}
              className="flex min-h-32 flex-col items-start gap-2 rounded-xl border border-border bg-card p-5 text-left shadow-sm transition-colors hover:border-primary hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring"
            >
              <span className="font-display text-lg font-semibold text-foreground">
                {op === "add" ? "Addera" : "Subtrahera"} bråk
              </span>
              <span className="text-sm text-muted-foreground">
                Egna eller slumpade bråk med valfria bilder.
              </span>
            </button>
          </div>
        </section>
      </div>
    );
  }

  if (exercise === "fractions") {
    if (!fractionInitialized) {
      return <p className="p-6 text-sm text-muted-foreground">Skapar bråkuppgifter…</p>;
    }
    const shared = {
      drafts: fractionDrafts,
      setDrafts: setFractionDrafts,
      colors: fractionColors,
      setColors: setFractionColors,
      showPictures: fractionPictures,
      setShowPictures: setFractionPictures,
      count: fractionCount,
      setCount: setFractionCount,
      content: fractionContent,
      setContent: setFractionContent,
      onBack: () => {
        setExercise(null);
        clearInitialExercise();
      },
    };
    return op === "add" ? (
      <FractionAdditionPage
        {...shared}
        op="add"
        challengeOptions={FRACTION_CHALLENGES}
        generate={generateFractionAddition}
        challenges={fractionChallenges}
        setChallenges={setFractionChallenges}
      />
    ) : (
      <FractionAdditionPage
        {...shared}
        op="sub"
        challengeOptions={SUBTRACTION_CHALLENGES}
        generate={generateFractionSubtraction}
        challenges={fractionSubChallenges}
        setChallenges={setFractionSubChallenges}
      />
    );
  }

  if (exercise === "setup" && additionMoments) {
    return (
      <AdditionMomentsPage
        op={op}
        onSettings={() => setAdditionMoments(false)}
        onAllExercises={() => {
          setAdditionMoments(false);
          setExercise(null);
        }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="no-print border-b border-border bg-card">
        <div className="mx-auto flex max-w-6xl items-center gap-4 px-6 py-4">
          {headerBadge}
          <div className="min-w-0 flex-1">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Alla räknesätt
            </Link>
            <h1 className="font-display text-2xl font-semibold">{title}</h1>
            <p className="text-sm text-muted-foreground">
              {addFriends
                ? `Talkamrater · ${friendCount} tal`
                : speedSheet
                  ? "100 tal · 6 minuter"
                  : "Uppställning · A4"}
            </p>
          </div>
        </div>
      </header>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full shrink-0 space-y-5 rounded-xl border border-border bg-card p-5 lg:sticky lg:top-6 lg:w-72">
          <h2 className="font-display text-lg font-semibold">Inställningar</h2>
          <button
            type="button"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            onClick={() => setExercise(null)}
          >
            <ArrowLeft className="h-4 w-4" /> Tillbaka
          </button>
          {speedSheet && !addFriends && (
            <fieldset>
              <legend className="mb-2 flex w-full items-center justify-between gap-2 text-sm font-medium">
                <span>Talområde</span>
                <span className="flex items-center gap-2">
                  {op === "add" && quickRange && (
                    <button
                      type="button"
                      className="mode-toggle-button rounded-md border px-3 py-1.5 text-sm font-medium"
                      title={
                        quickIncludeZero ? "Noll ingår i termerna" : "Noll ingår inte i termerna"
                      }
                      onClick={() => setQuickIncludeZero((include) => !include)}
                    >
                      {quickIncludeZero ? "Utan 0" : "Med 0"}
                    </button>
                  )}
                  <RandomizeButton label="Slumpa talområde" onClick={generate} />
                </span>
              </legend>
              <div className="flex flex-nowrap gap-1">
                {QUICK_RANGES.map((range) => (
                  <button
                    key={`${range[0]}-${range[1]}`}
                    type="button"
                    className={`${btn(quickRange?.[0] === range[0] && quickRange?.[1] === range[1])} px-2`}
                    aria-pressed={quickRange?.[0] === range[0] && quickRange?.[1] === range[1]}
                    onClick={() => {
                      setQuickRange(range);
                      setTenSubFriends(false);
                      setTenAddFriends(false);
                    }}
                  >
                    {range[0]}-{range[1]}
                  </button>
                ))}
              </div>
              {op === "sub" && (
                <button
                  type="button"
                  className={`${btn(quickRange?.[0] === -20 && quickRange?.[1] === 20)} mt-2`}
                  aria-pressed={quickRange?.[0] === -20 && quickRange?.[1] === 20}
                  onClick={() => {
                    setQuickRange([-20, 20]);
                    setTenSubFriends(false);
                    setTenAddFriends(false);
                  }}
                >
                  -20 - 20 - inkl. negativa tal
                </button>
              )}
              {op === "sub" && (
                <button
                  type="button"
                  className={`${btn(tenSubFriends)} mt-2 ml-2`}
                  aria-pressed={tenSubFriends}
                  onClick={() => {
                    setQuickRange(null);
                    setTenSubFriends(true);
                    setTenAddFriends(false);
                  }}
                >
                  10-kamrater (sub.)
                </button>
              )}
              {op === "add" && (
                <button
                  type="button"
                  className={`${btn(tenAddFriends)} mt-2`}
                  aria-pressed={tenAddFriends}
                  onClick={() => {
                    setQuickRange(null);
                    setTenSubFriends(false);
                    setTenAddFriends(true);
                  }}
                >
                  10-kamrater (add.)
                </button>
              )}
            </fieldset>
          )}
          {op === "sub" && exercise === "setup" && !speedSheet && (
            <fieldset>
              <legend className="mb-2 text-sm font-medium">Komplexitet</legend>
              <div className="flex flex-wrap gap-2">
                <button type="button" className={btn(true)}>
                  Egna inställningar
                </button>
                <button
                  type="button"
                  className={btn(false)}
                  onClick={() => setAdditionMoments(true)}
                >
                  Nivåbaserat
                </button>
              </div>
            </fieldset>
          )}
          {addFriends ? (
            <fieldset className="space-y-3">
              <legend className="mb-2 text-sm font-medium">Talkamrater</legend>
              <div className="flex items-end gap-3">
                <label className="block text-sm">
                  {op === "add" ? "Summan" : "Minuenden"}
                  <select
                    className={sel}
                    value={friendSum}
                    onChange={(event) => setFriendSum(Number(event.target.value))}
                  >
                    {Array.from(
                      { length: (op === "add" ? 99 : SUB_FRIEND_MAX) - 2 },
                      (_, index) => index + 3,
                    ).map((sum) => (
                      <option key={sum} value={sum}>
                        {sum}
                      </option>
                    ))}
                  </select>
                </label>
                <label className="block text-center text-sm leading-tight">
                  Antal
                  <br />
                  uppgifter
                  <select
                    className={`${sel} mx-auto`}
                    value={friendCount}
                    onChange={(event) => setFriendCount(Number(event.target.value))}
                  >
                    {(op === "add" ? addFriendCounts(friendTerms) : subFriendCounts()).map(
                      (count) => (
                        <option key={count} value={count}>
                          {count}
                        </option>
                      ),
                    )}
                  </select>
                </label>
                <button
                  type="button"
                  className={`mode-toggle-button ${btn(!friendIncludeZero)}`}
                  onClick={() => setFriendIncludeZero((include) => !include)}
                >
                  {friendIncludeZero ? "Utan 0" : "Med 0"}
                </button>
              </div>
              {op === "add" && (
                <fieldset>
                  <legend className="mb-2 text-sm font-medium">Antal termer</legend>
                  <div className="flex items-center gap-2">
                    {([2, 3] as const).map((count) => (
                      <button
                        key={count}
                        type="button"
                        className={btn(friendTerms === count)}
                        aria-pressed={friendTerms === count}
                        onClick={() => {
                          setFriendCount((previous) => addFriendCountForTerms(previous, count));
                          setFriendTerms(count);
                        }}
                      >
                        {count} termer
                      </button>
                    ))}
                    <RandomizeButton
                      label="Slumpa uppgifter"
                      className="ml-auto"
                      onClick={generate}
                    />
                  </div>
                </fieldset>
              )}
              <p className="text-xs text-muted-foreground">
                {op === "add"
                  ? `${friendCount} uppgifter där en term saknas. Termerna är hela tal från ${friendIncludeZero ? "0" : "1"} och uppåt.`
                  : `${friendCount} uppgifter med lika många saknade subtrahender och differenser. ${friendIncludeZero ? "Noll kan förekomma." : "Subtrahend och differens är större än noll."}`}
              </p>
            </fieldset>
          ) : speedSheet ? (
            quickRange || tenSubFriends || tenAddFriends ? (
              <>
                <p className="text-xs text-muted-foreground">
                  {tenAddFriends
                    ? `${TEN_ADD_FRIEND_COUNT} uppgifter med summan 10. Varje unik addition och plats för den saknade termen förekommer jämnt.`
                    : tenSubFriends
                      ? `${TEN_SUB_FRIEND_COUNT} uppgifter med minuend 10 och subtrahender jämnt fördelade från 0 till 10.`
                      : op === "sub"
                        ? "100 uppgifter med differenser inom valt område, blandade med och utan växling."
                        : `100 uppgifter med summor inom valt område. ${quickIncludeZero ? "Noll ingår bland termerna." : "Termerna är större än noll."}`}
                </p>
              </>
            ) : (
              <fieldset className="space-y-3">
                <legend className="mb-2 flex w-full items-center justify-between gap-2 text-sm font-medium">
                  <span>Talområde (heltal)</span>
                  <RandomizeButton label="Slumpa talområde" onClick={generate} />
                </legend>
                <div className="flex items-end gap-2">
                  <label className="text-sm">
                    Från
                    <select
                      aria-label="100 tal, siffror från"
                      className={sel}
                      value={speedLo}
                      onChange={(e) => {
                        const value = Number(e.target.value);
                        setSpeedLo(value);
                        if (value > speedHi) setSpeedHi(value);
                      }}
                    >
                      {[1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>
                          {n} siffra{n > 1 ? "r" : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                  <label className="text-sm">
                    Till
                    <select
                      aria-label="100 tal, siffror till"
                      className={sel}
                      value={speedHi}
                      onChange={(e) => {
                        const value = Number(e.target.value);
                        setSpeedHi(value);
                        if (value < speedLo) setSpeedLo(value);
                      }}
                    >
                      {[1, 2, 3, 4].map((n) => (
                        <option key={n} value={n}>
                          {n} siffra{n > 1 ? "r" : ""}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>
                <p className="text-xs text-muted-foreground">
                  100 uppgifter med två tal. Addition och subtraktion använder samma val för växling
                  som uppställningsbladet.
                </p>
              </fieldset>
            )
          ) : (
            <>
              {op === "add" && (
                <fieldset>
                  <legend className="mb-2 text-sm font-medium">Komplexitet</legend>
                  <div className="flex flex-wrap gap-2">
                    <button type="button" className={btn(true)} aria-pressed="true">
                      Egna inställningar
                    </button>
                    <button
                      type="button"
                      className={btn(false)}
                      onClick={() => setAdditionMoments(true)}
                    >
                      Nivåbaserat
                    </button>
                  </div>
                </fieldset>
              )}
              <fieldset>
                <legend className="mb-2 text-sm font-medium">Växling</legend>
                <div className="flex gap-2">
                  <button type="button" className={btn(regroup)} onClick={() => setRegroup(true)}>
                    Med växling
                  </button>
                  <button type="button" className={btn(!regroup)} onClick={() => setRegroup(false)}>
                    Utan växling
                  </button>
                </div>
                {op === "add" && (
                  <p className="mt-2 text-xs text-muted-foreground">
                    {regroup
                      ? wideOwnSetup
                        ? "Uppgift 1–2: en minnessiffra. Uppgift 3–6: en eller två. Uppgift 7–8: tre."
                        : "Uppgift 1–3: en minnessiffra. Uppgift 4–9: en eller två. Uppgift 10–12: tre."
                      : "Ingen talsort ger någon minnessiffra."}
                  </p>
                )}
              </fieldset>
              {!quickRange && (
                <>
                  <fieldset>
                    <legend className="mb-2 text-sm font-medium">Tal</legend>
                    <div className="flex gap-2">
                      <button type="button" className={btn(dec === 0)} onClick={() => setDec(0)}>
                        Heltal
                      </button>
                      <button
                        type="button"
                        className={btn(
                          (typeof dec === "number" && dec > 0) || dec === "slumpa-decimaler",
                        )}
                        onClick={() =>
                          setDec(
                            typeof dec === "number" && dec > 0
                              ? dec
                              : dec === "slumpa-decimaler"
                                ? dec
                                : 1,
                          )
                        }
                      >
                        Decimaltal
                      </button>
                      <div className="relative inline-flex">
                        <button
                          type="button"
                          className={btn(dec === "slumpa")}
                          onClick={() => setDec("slumpa")}
                        >
                          Blandade tal
                        </button>
                        <Popover>
                          <PopoverTrigger asChild>
                            <button
                              type="button"
                              aria-label="Information om slumpade decimaler"
                              className="absolute -right-2 -top-2 z-10 inline-flex size-6 items-center justify-center rounded-full focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                            >
                              <span className="flex size-3.5 items-center justify-center rounded-full bg-[#26b63e] font-serif text-[10px] font-bold leading-none text-black">
                                i
                              </span>
                            </button>
                          </PopoverTrigger>
                          <PopoverContent side="bottom" align="end" className="z-[60] text-sm">
                            Högst en term blir ett heltal; övriga får 1–3 decimaler utifrån sitt
                            sifferantal.
                          </PopoverContent>
                        </Popover>
                      </div>
                    </div>
                    {dec === "slumpa-decimaler" && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        Varje term får ett slumpat antal decimaler (1–3).
                      </p>
                    )}
                  </fieldset>
                  <div
                    className={
                      op === "add" ? "flex flex-wrap items-start gap-x-3 gap-y-3" : undefined
                    }
                  >
                    <div
                      className={
                        showDecimalCount
                          ? "flex w-full items-start justify-between gap-2"
                          : undefined
                      }
                    >
                      <fieldset className={op === "add" ? "min-w-0" : undefined}>
                        <legend className="mb-0.5 text-sm font-medium">
                          Antal siffror per tal
                        </legend>
                        {dec !== 0 && (
                          <p className="mb-2 text-xs text-muted-foreground">(inkl. decimaler)</p>
                        )}
                        <div className="flex items-end gap-2">
                          <label className="text-sm">
                            Från
                            <select
                              aria-label="Siffror från"
                              className={sel}
                              value={digitLo}
                              onChange={(e) => {
                                const v = Number(e.target.value);
                                setLo(v);
                                if (v > hi) setHi(v);
                              }}
                            >
                              {digitOptions.map((n) => (
                                <option key={n} value={n}>
                                  {n}
                                </option>
                              ))}
                            </select>
                          </label>
                          <label className="text-sm">
                            Till
                            <select
                              aria-label="Siffror till"
                              className={sel}
                              value={digitHi}
                              onChange={(e) => {
                                const v = Number(e.target.value);
                                setHi(v);
                                if (v < lo) setLo(v);
                              }}
                            >
                              {digitOptions.map((n) => (
                                <option key={n} value={n}>
                                  {n}
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>
                      </fieldset>
                      {showDecimalCount && (
                        <label className="block shrink-0 text-right text-sm font-medium">
                          <span>Antal decimaler</span>
                          <select
                            className={`${sel} ml-auto font-normal`}
                            value={dec === "slumpa-decimaler" ? "slumpa-decimaler" : dec}
                            onChange={(e) =>
                              setDec(
                                e.target.value === "slumpa-decimaler"
                                  ? "slumpa-decimaler"
                                  : Number(e.target.value),
                              )
                            }
                          >
                            {[1, 2, 3].map((n) => (
                              <option key={n} value={n}>
                                {n} decimal{n > 1 ? "er" : ""}
                              </option>
                            ))}
                            <option value="slumpa-decimaler">Slumpa</option>
                          </select>
                        </label>
                      )}
                    </div>
                    {op === "add" && (
                      <fieldset>
                        <legend className="mb-2 text-sm font-medium">Antal termer</legend>
                        <div className="flex gap-2">
                          {[2, 3].map((n) => (
                            <button
                              key={n}
                              type="button"
                              className={btn(terms === n)}
                              onClick={() => setTerms(n)}
                            >
                              {n} tal
                            </button>
                          ))}
                        </div>
                      </fieldset>
                    )}
                  </div>
                </>
              )}
              <SetupStyleToggle
                ownSetup={ownSetup}
                onChange={setOwnSetup}
                showClean={!speedSheet}
                clean={clean}
                onCleanChange={setClean}
                onRandomize={generate}
                randomizeInHeading
              />
              {ownSetup && (
                <fieldset>
                  <legend className="mb-2 text-sm font-medium">Rutnät i rutan</legend>
                  <div className="flex gap-2">
                    <button type="button" className={btn(ownGrid)} onClick={() => setOwnGrid(true)}>
                      Med rutnät
                    </button>
                    <button
                      type="button"
                      className={btn(!ownGrid)}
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
          <div className="space-y-2">
            <button
              disabled={exporting || !tasks.length}
              onClick={downloadPdf}
              className="flex w-full items-center justify-center gap-2 rounded-lg border border-input bg-background px-4 py-2.5 text-sm font-medium hover:bg-accent disabled:opacity-60"
            >
              <FileDown className="h-4 w-4" />
              {exporting ? "Skapar förhandsgranskning…" : "Förhandsgranska & ladda ner PDF"}
            </button>
            <button
              disabled={!tasks.length}
              onClick={() => window.print()}
              className="flex w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 py-2.5 text-sm font-medium text-primary-foreground hover:bg-primary/90"
            >
              <Printer className="h-4 w-4" />
              Skriv ut
            </button>
          </div>
          <p className="text-xs text-muted-foreground">
            Välj A4 stående, 100 % skala, inga marginaler och inga sidhuvuden eller sidfötter.
          </p>
          <p className="rounded-md bg-muted px-3 py-2 text-sm text-muted-foreground">
            {addFriends
              ? `${friendCount} uppgifter · ${op === "add" && friendTerms === 3 ? 2 : 3} kolumner.`
              : speedSheet
                ? tenAddFriends
                  ? `${TEN_ADD_FRIEND_COUNT} uppgifter · 4 kolumner × 20 tal, grupperade om 5.`
                  : tenSubFriends
                    ? `${TEN_SUB_FRIEND_COUNT} uppgifter · 4 kolumner × 20 tal, grupperade om 5.`
                    : "100 uppgifter · 4 kolumner × 25 tal."
                : `${setupCount} uppgifter · ${clean ? "2 kolumner × 3 rader." : wideOwnSetup ? "4 rader × 2 kolumner." : "4 rader × 3 kolumner."}`}
            <br />
            PDF:{" "}
            {clean && !speedSheet
              ? content === "both"
                ? "3 sidor (2 Clean + facit)"
                : content === "sheet"
                  ? "2 Clean-sidor"
                  : "1 sida (facit)"
              : pagesLabel(content)}{" "}
            · A4 stående.
          </p>
        </aside>
        <main {...mainProps} className="print-area flex min-w-0 flex-1 flex-col items-center gap-8">
          {tasks.length > 0 && (
            <>
              {showSheet(content) &&
                (speedSheet ? (
                  <SheetHundred
                    tasks={hundredTasks}
                    operation={title}
                    sheetTitle={
                      addFriends
                        ? `${friendSum}-kamrater`
                        : tenAddFriends
                          ? "10-kamrater (addition)"
                          : tenSubFriends
                            ? "10-kamrater (subtraktion)"
                            : "100 tal"
                    }
                    alignUnits={quickRange !== null}
                    alignOperands={quickRange !== null || tenSubFriends}
                    centerAdditionTerms={op === "add" && quickRange !== null}
                    tenFriendsLayout={tenAddFriends || tenSubFriends}
                    friendsLayout={addFriends}
                    subtitle={
                      addFriends
                        ? op === "add"
                          ? `Addition · ${friendTerms} termer`
                          : title
                        : `${title} · 6 minuter`
                    }
                    answers={false}
                  />
                ) : clean ? (
                  Array.from({ length: Math.ceil(tasks.length / cleanPageCount) }, (_, page) => (
                    <SheetAddSub
                      key={`clean-${page}`}
                      tasks={tasks.slice(page * cleanPageCount, (page + 1) * cleanPageCount)}
                      answers={false}
                      ownSetup={ownSetup}
                      ownGrid={ownGrid}
                      clean
                      wideOwnSetup={wideOwnSetup}
                      showHeader={page === 0}
                      startIndex={page * cleanPageCount}
                      scoreTotal={tasks.length}
                    />
                  ))
                ) : (
                  <SheetAddSub
                    tasks={tasks}
                    answers={false}
                    ownSetup={ownSetup}
                    ownGrid={ownGrid}
                    wideOwnSetup={wideOwnSetup}
                  />
                ))}
              {showKey(content) &&
                (speedSheet ? (
                  <SheetHundred
                    tasks={hundredTasks}
                    operation={title}
                    sheetTitle={
                      addFriends
                        ? `${friendSum}-kamrater`
                        : tenAddFriends
                          ? "10-kamrater (addition)"
                          : tenSubFriends
                            ? "10-kamrater (subtraktion)"
                            : "100 tal"
                    }
                    alignUnits={quickRange !== null}
                    alignOperands={quickRange !== null || tenSubFriends}
                    centerAdditionTerms={op === "add" && quickRange !== null}
                    tenFriendsLayout={tenAddFriends || tenSubFriends}
                    friendsLayout={addFriends}
                    subtitle={
                      addFriends
                        ? op === "add"
                          ? `Addition · ${friendTerms} termer`
                          : title
                        : `${title} · 6 minuter`
                    }
                    answers
                  />
                ) : (
                  <SheetAddSub
                    tasks={tasks}
                    answers
                    ownSetup={ownSetup}
                    ownGrid={ownGrid}
                    wideOwnSetup={wideOwnSetup}
                  />
                ))}
            </>
          )}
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
                    onChange={(e) => setFileName(e.target.value)}
                  />
                  <span>.pdf</span>
                </div>
              </label>
              <button
                onClick={closePreview}
                className="rounded-lg border border-input px-4 py-2 text-sm"
              >
                Avbryt
              </button>
              <button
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
