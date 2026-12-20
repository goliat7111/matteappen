import { PdfPagesPreview } from "@/components/PdfPagesPreview";
import { Link } from "@tanstack/react-router";
import { useEffect, useRef, useState } from "react";
import { ArrowLeft, FileDown, Printer, RefreshCw } from "lucide-react";
import { PrintContentChoice } from "@/components/PrintContentChoice";
import { keySuffix, pagesLabel, showKey, showSheet, type PrintContent } from "@/lib/print-content";
import {
  addFriendCounts,
  addFriendCountForTerms,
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
import {
  additionProgressionProfiles,
  generateAdditionProgression,
  type AdditionLevel,
  type AdditionDecimalMode,
  type AdditionDecimalCount,
} from "@/lib/addition-progression";

const SETUP_COUNT = 12;
const LEVEL_5_SETUP_COUNT = 8;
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
}: {
  op: AddSubOp;
  initialExercise: "fractions" | undefined;
  clearInitialExercise: () => void;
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
  const [fractionChallenges, setFractionChallenges] = useState<FractionChallenge[]>(["same-under"]);
  const [fractionSubChallenges, setFractionSubChallenges] = useState<
    FractionSubtractionChallenge[]
  >(["sub-same"]);
  useEffect(() => setExercise(initialExercise ?? null), [initialExercise]);
  useEffect(() => {
    if (exercise === "fractions" && !fractionInitialized) {
      setFractionDrafts(
        op === "add"
          ? generateFractionAddition(fractionChallenges, fractionCount)
          : generateFractionSubtraction(fractionSubChallenges, fractionCount),
      );
      setFractionInitialized(true);
    }
  }, [exercise, fractionInitialized, op, fractionChallenges, fractionSubChallenges, fractionCount]);
  const [speedSheet, setSpeedSheet] = useState(false);
  const [quickRange, setQuickRange] = useState<readonly [number, number] | null>(null);
  const [tenSubFriends, setTenSubFriends] = useState(false);
  const [tenAddFriends, setTenAddFriends] = useState(false);
  const [addFriends, setAddFriends] = useState(false);
  const [friendSum, setFriendSum] = useState(10);
  const [friendTerms, setFriendTerms] = useState<2 | 3>(2);
  const [friendCount, setFriendCount] = useState(op === "add" ? DEFAULT_ADD_FRIEND_COUNT : 36);
  const [friendIncludeZero, setFriendIncludeZero] = useState(false);
  const [lo, setLo] = useState(3);
  const [hi, setHi] = useState(3);
  const [speedLo, setSpeedLo] = useState(1);
  const [speedHi, setSpeedHi] = useState(2);
  const [dec, setDec] = useState<number | "slumpa" | "slumpa-decimaler">(0);
  const [terms, setTerms] = useState(2);
  const [regroup, setRegroup] = useState(true);
  const [ownSetup, setOwnSetup] = useState(false);
  const [ownGrid, setOwnGrid] = useState(true);
  const [clean, setClean] = useState(false);
  const [additionProgression, setAdditionProgression] = useState(false);
  const [additionMoments, setAdditionMoments] = useState(false);
  const [additionLevel, setAdditionLevel] = useState<AdditionLevel>(1);
  const [additionTermCount, setAdditionTermCount] = useState<2 | 3>(2);
  const [additionDecimalMode, setAdditionDecimalMode] = useState<AdditionDecimalMode>("whole");
  const [additionDecimalCount, setAdditionDecimalCount] = useState<AdditionDecimalCount>("random");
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
  const setupCount =
    op === "add" &&
    additionProgression &&
    additionLevel >= 4 &&
    additionTermCount === 3
      ? LEVEL_5_SETUP_COUNT
      : SETUP_COUNT;
  const cleanPageCount = clean ? setupCount : 6;
  const [fileName, setFileName] = useState("");
  const previewUrl = useRef<string | null>(null);

  const createTasks = (speed = speedSheet) =>
    op === "add" && !speed && additionProgression
      ? generateAdditionProgression(
          additionLevel,
          op === "add" &&
          additionProgression &&
          additionLevel >= 4 &&
          additionTermCount === 3
            ? LEVEL_5_SETUP_COUNT
            : SETUP_COUNT,
          additionLevel >= 4 ? additionTermCount : undefined,
          additionDecimalMode,
          additionDecimalCount,
        )
      : speed && addFriends
      ? op === "add"
        ? genAddFriends(friendSum, friendTerms, friendCount, friendIncludeZero)
        : genSubFriends(friendSum, friendCount, friendIncludeZero)
      : speed && tenAddFriends
        ? genTenAddFriends(TEN_ADD_FRIEND_COUNT)
        : speed && tenSubFriends
          ? genTenSubFriends(TEN_SUB_FRIEND_COUNT)
          : speed && quickRange
            ? genAddSubInRange(...quickRange, 100, regroup, op)
            : genAddSub({
                op,
                digits: speed ? [speedLo, speedHi] : [lo, Math.max(hi, lo)],
                dec: speed ? 0 : dec,
                terms: speed ? 2 : terms,
                regroup,
                count: speed ? 100 : SETUP_COUNT,
              });

  useEffect(() => {
    const l = lo,
      h = Math.max(hi, l);
    if (l !== lo) setLo(l);
    if (h !== hi) setHi(h);
    setTasks(createTasks());
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    op,
    lo,
    hi,
    dec,
    terms,
    regroup,
    speedSheet,
    speedLo,
    speedHi,
    quickRange,
    tenSubFriends,
    tenAddFriends,
    addFriends,
    friendSum,
    friendTerms,
    friendCount,
    friendIncludeZero,
    additionProgression,
    additionLevel,
    additionTermCount,
    additionDecimalMode,
    additionDecimalCount,
  ]);
  useEffect(
    () => () => {
      if (previewUrl.current) URL.revokeObjectURL(previewUrl.current);
    },
    [],
  );

  const generate = () => setTasks(createTasks());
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
        `${op === "add" ? "addition" : "subtraktion"}-${op === "add" && additionProgression ? `progression-niva-${additionLevel}` : addFriends ? `talkamrater-${friendSum}${op === "add" ? `-${friendTerms}-termer` : ""}${friendIncludeZero ? "" : "-utan-noll"}` : speedSheet ? "100-tal-6-min" : `${ownSetup ? `egen-uppstallning${ownGrid ? "-med-rutnat" : ""}` : "uppstallning"}-${regroup ? "med" : "utan"}-vaxling${dec === "slumpa" || dec === "slumpa-decimaler" ? "-slumpade-decimaler" : dec ? `-${dec}-decimaler` : ""}`}${quickRange ? `-talomrade-${quickRange[0]}-${quickRange[1]}` : ""}${keySuffix(content)}-${new Date().toISOString().slice(0, 10)}`,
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
  const hundredTasks = tasks.map((task) => addSubHundredTask(task, op));

  if (exercise === null) {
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
            <h1 className="font-display text-2xl font-semibold">{title}</h1>
            <p className="text-sm text-muted-foreground">
              Välj en {op === "add" ? "additionsövning" : "subtraktionsövning"} för att komma igång.
            </p>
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
                  setFractionDrafts(
                    op === "add"
                      ? generateFractionAddition(fractionChallenges, fractionCount)
                      : generateFractionSubtraction(fractionSubChallenges, fractionCount),
                  );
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
        onSettings={() => { setAdditionMoments(false); setAdditionProgression(false); }}
        {...(op === "add" ? { onPreviousLevels: () => { setAdditionMoments(false); setAdditionProgression(true); } } : {})}
        onAllExercises={() => { setAdditionMoments(false); setExercise(null); }}
      />
    );
  }

  return (
    <div className="min-h-screen bg-background">
      <header className="no-print border-b border-border bg-card">
        <div className="mx-auto max-w-6xl px-6 py-4">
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
      </header>
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-6 py-6 lg:flex-row lg:items-start">
        <aside className="no-print w-full shrink-0 space-y-5 rounded-xl border border-border bg-card p-5 lg:sticky lg:top-6 lg:w-72">
          <h2 className="font-display text-lg font-semibold">Inställningar</h2>
          <button
            type="button"
            className="inline-flex items-center gap-1 text-sm text-muted-foreground hover:text-foreground"
            onClick={() => setExercise(null)}
          >
            <ArrowLeft className="h-4 w-4" /> Alla{" "}
            {op === "add" ? "additionsövningar" : "subtraktionsövningar"}
          </button>
          {speedSheet && !addFriends && (
            <fieldset disabled={op === "add" && additionProgression} className={op === "add" && additionProgression ? "opacity-50" : undefined}>
              <legend className="mb-2 text-sm font-medium">Talområde</legend>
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
                <button type="button" className={btn(true)}>Egna inställningar</button>
                <button type="button" className={btn(false)} onClick={() => setAdditionMoments(true)}>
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
                  className={btn(!friendIncludeZero)}
                  aria-pressed={!friendIncludeZero}
                  onClick={() => setFriendIncludeZero((include) => !include)}
                >
                  Utan 0
                </button>
              </div>
              {op === "add" && (
                <fieldset>
                  <legend className="mb-2 text-sm font-medium">Antal termer</legend>
                  <div className="flex gap-2">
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
                        : "100 uppgifter med summor inom valt område."}
                </p>
              </>
            ) : (
              <fieldset className="space-y-3">
                <legend className="mb-2 text-sm font-medium">Talområde (heltal)</legend>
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
                    <button
                      type="button"
                      className={btn(!additionProgression)}
                      onClick={() => setAdditionProgression(false)}
                    >
                      Egna inställningar
                    </button>
                    <button
                      type="button"
                      className={btn(false)}
                      onClick={() => setAdditionMoments(true)}
                    >
                      Nivåbaserat
                    </button>
                    <button
                      type="button"
                      className={btn(additionProgression)}
                      onClick={() => setAdditionProgression(true)}
                    >
                      Tidigare nivåer
                    </button>
                  </div>
                  {additionProgression && (
                    <div className="mt-3 space-y-2">
                      <label className="block text-sm font-medium">
                        Nivå
                        <select
                          className={sel}
                          value={additionLevel}
                          onChange={(event) => setAdditionLevel(Number(event.target.value) as AdditionLevel)}
                        >
                          {additionProgressionProfiles.map((profile) => (
                            <option key={profile.level} value={profile.level}>
                              {profile.label}
                            </option>
                          ))}
                        </select>
                      </label>
                      <p className="text-xs text-muted-foreground">
                        {additionProgressionProfiles.find((profile) => profile.level === additionLevel)?.description}
                      </p>
                      {additionLevel >= 4 && (
                        <fieldset>
                          <legend className="mt-2 text-sm font-medium">Antal termer</legend>
                          <div className="mt-1 flex gap-2">
                            {([2, 3] as const).map((termCount) => (
                              <button
                                key={termCount}
                                type="button"
                                className={btn(additionTermCount === termCount)}
                                onClick={() => setAdditionTermCount(termCount)}
                              >
                                {termCount} tal
                              </button>
                            ))}
                          </div>
                        </fieldset>
                      )}
                      {additionLevel === 3 && (
                        <fieldset>
                          <legend className="mt-2 text-sm font-medium">Decimaler</legend>
                          <div className="mt-1 flex gap-2">
                            {([
                              ["whole", "Heltal"],
                              ["decimal", "Decimaltal"],
                              ["random", "Slumpa"],
                            ] as const).map(([value, label]) => (
                              <button
                                key={value}
                                type="button"
                                className={btn(additionDecimalMode === value)}
                                onClick={() => setAdditionDecimalMode(value)}
                              >
                                {label}
                              </button>
                            ))}
                          </div>
                        </fieldset>
                      )}
                      {additionLevel >= 4 && (
                        <fieldset>
                          <legend className="mt-2 text-sm font-medium">Antal decimaler</legend>
                          <div className="mt-1 flex flex-wrap gap-2">
                            {([1, 2, 3, "random"] as const).map((count) => (
                              <button
                                key={count}
                                type="button"
                                className={btn(additionDecimalCount === count)}
                                onClick={() => setAdditionDecimalCount(count)}
                              >
                                {count === "random" ? "Slumpa" : `${count} decimal${count > 1 ? "er" : ""}`}
                              </button>
                            ))}
                          </div>
                        </fieldset>
                      )}
                    </div>
                  )}
                </fieldset>
              )}
              <fieldset disabled={op === "add" && additionProgression} className={op === "add" && additionProgression ? "opacity-50" : undefined}>
                <legend className="mb-2 text-sm font-medium">Växling</legend>
                <div className="flex gap-2">
                  <button type="button" className={btn(regroup)} onClick={() => setRegroup(true)}>
                    Med växling
                  </button>
                  <button type="button" className={btn(!regroup)} onClick={() => setRegroup(false)}>
                    Utan växling
                  </button>
                </div>
              </fieldset>
              {!quickRange && (
                <>
                  <fieldset disabled={op === "add" && additionProgression} className={op === "add" && additionProgression ? "opacity-50" : undefined}>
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
                      <button
                        type="button"
                        className={btn(dec === "slumpa")}
                        onClick={() => setDec("slumpa")}
                      >
                        Slumpa
                      </button>
                    </div>
                    {(typeof dec === "number" && dec > 0) || dec === "slumpa-decimaler" ? (
                      <label className="mt-2 block text-sm">
                        Antal decimaler
                        <select
                          className={sel}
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
                          <option value="slumpa-decimaler">Slumpa decimaler</option>
                        </select>
                      </label>
                    ) : null}
                    {dec === "slumpa-decimaler" && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        Varje term får ett slumpat antal decimaler (1–3).
                      </p>
                    )}
                    {dec === "slumpa" && (
                      <p className="mt-2 text-xs text-muted-foreground">
                        Varje term får ett slumpat antal decimaler utifrån sitt sifferantal.
                      </p>
                    )}
                  </fieldset>
                  <div
                    className={
                      op === "add" ? "flex flex-wrap items-start gap-x-3 gap-y-3" : undefined
                    }
                  >
                    <fieldset disabled={op === "add" && additionProgression} className={op === "add" ? `min-w-0 ${additionProgression ? "opacity-50" : ""}` : undefined}>
                      <legend className="mb-0.5 text-sm font-medium">Antal siffror per tal</legend>
                      {dec !== 0 && (
                        <p className="mb-2 text-xs text-muted-foreground">(inkl. decimaler)</p>
                      )}
                      <div className="flex items-end gap-2">
                        <label className="text-sm">
                          Från
                          <select
                            aria-label="Siffror från"
                            className={sel}
                            value={lo}
                            onChange={(e) => {
                              const v = Number(e.target.value);
                              setLo(v);
                              if (v > hi) setHi(v);
                            }}
                          >
                            {[2, 3, 4, 5].map((n) => (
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
                            value={hi}
                            onChange={(e) => {
                              const v = Number(e.target.value);
                              setHi(v);
                              if (v < lo) setLo(v);
                            }}
                          >
                            {[2, 3, 4, 5].map((n) => (
                              <option key={n} value={n}>
                                {n}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                    </fieldset>
                    {op === "add" && (
                      <fieldset disabled={additionProgression} className={additionProgression ? "opacity-50" : undefined}>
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
          <button
            onClick={generate}
            className="flex w-full items-center justify-center gap-2 rounded-lg border border-input bg-background px-4 py-2.5 text-sm font-medium hover:bg-accent"
          >
            <RefreshCw className="h-4 w-4" />
            Ny slumpad variant
          </button>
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
                : `${setupCount} uppgifter · ${setupCount === LEVEL_5_SETUP_COUNT ? "4 rader × 2 kolumner." : clean ? "2 kolumner × 3 rader." : "4 rader × 3 kolumner."}`}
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
                  <SheetAddSub tasks={tasks} answers ownSetup={ownSetup} ownGrid={ownGrid} />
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
