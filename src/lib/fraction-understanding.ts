import { seededRandom } from "./produktjakten";
import {
  EXTRA_FRACTION_MOMENTS,
  makeExtraFractionTask,
  type ExtraFractionTask,
} from "./fraction-understanding-extra";

export const FRACTION_UNDERSTANDING_MOMENTS = [
  { id: "B01", name: "Dela en cirkel i halvor" },
  { id: "B02", name: "Dela en rektangel i fjärdedelar" },
  { id: "B03", name: "Dela i tredjedelar" },
  { id: "B04", name: "Känna igen halvor" },
  { id: "B05", name: "Hälften av ett antal" },
  { id: "B06", name: "En fjärdedel av ett antal" },
  ...EXTRA_FRACTION_MOMENTS,
] as const;

export type FractionUnderstandingMoment = (typeof FRACTION_UNDERSTANDING_MOMENTS)[number]["id"];

export type HalfFigure = {
  shape: "circle" | "rectangle";
  split: 0.3 | 0.5 | 0.7;
};

export type FractionUnderstandingTask =
  | { moment: "B01" | "B02" | "B03"; variant: number }
  | { moment: "B04"; figures: HalfFigure[] }
  | { moment: "B05" | "B06"; total: number; denominator: 2 | 4 }
  | ExtraFractionTask;

export const FRACTION_UNDERSTANDING_PRESETS: {
  label: string;
  moments: FractionUnderstandingMoment[];
}[] = [
  { label: "B01–B03: Dela helheter", moments: ["B01", "B02", "B03"] },
  { label: "B04–B06: Känna igen och dela antal", moments: ["B04", "B05", "B06"] },
  { label: "B07–B09: Skriva och förstå bråk", moments: ["B07", "B08", "B09"] },
  { label: "B10–B12: Jämföra bråk", moments: ["B10", "B11", "B12"] },
  { label: "B13–B15: Tallinje, helhet och likvärdighet", moments: ["B13", "B14", "B15"] },
  { label: "B16–B18: Förlänga och förkorta", moments: ["B16", "B17", "B18"] },
  { label: "B19–B21: Bråk större än ett", moments: ["B19", "B20", "B21"] },
  { label: "B22–B24: Tallinje och jämförelser", moments: ["B22", "B23", "B24"] },
  { label: "B25–B27: Nämnare och division", moments: ["B25", "B26", "B27"] },
  { label: "B28–B30: Talformer och negativa bråk", moments: ["B28", "B29", "B30"] },
  { label: "B31–B32: Bråk mellan bråk", moments: ["B31", "B32"] },
  { label: "B33–B35: Periodiska decimaltal och resonemang", moments: ["B33", "B34", "B35"] },
];

export const FRACTION_UNDERSTANDING_PAGE_SIZE = 12;
export const FRACTION_UNDERSTANDING_MAX_TASKS = 120;

function shuffle<T>(values: readonly T[], random: () => number): T[] {
  const result = [...values];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
}

function makeTask(
  moment: FractionUnderstandingMoment,
  random: () => number,
): FractionUnderstandingTask {
  if (moment === "B01" || moment === "B02" || moment === "B03") {
    return { moment, variant: Math.floor(random() * 3) };
  }
  if (moment === "B04") {
    const equalCount = random() < 0.5 ? 1 : 2;
    const splits: HalfFigure["split"][] = shuffle(
      Array.from({ length: 3 }, (_, index) =>
        index < equalCount ? 0.5 : random() < 0.5 ? 0.3 : 0.7,
      ),
      random,
    );
    return {
      moment,
      figures: splits.map((split) => ({
        shape: random() < 0.5 ? "circle" : "rectangle",
        split,
      })),
    };
  }
  if (moment === "B05" || moment === "B06") {
    const denominator = moment === "B05" ? 2 : 4;
    return { moment, denominator, total: denominator * (2 + Math.floor(random() * 4)) };
  }
  return makeExtraFractionTask(moment, random);
}

export function makeFractionUnderstandingTasks(
  moments: readonly FractionUnderstandingMoment[],
  count: number,
  seed: number,
): FractionUnderstandingTask[] {
  const validIds = new Set<string>(FRACTION_UNDERSTANDING_MOMENTS.map(({ id }) => id));
  if (
    moments.length === 0 ||
    new Set(moments).size !== moments.length ||
    moments.some((moment) => !validIds.has(moment))
  ) {
    throw new Error("Välj minst ett giltigt moment utan dubbletter.");
  }
  if (
    !Number.isInteger(count) ||
    count < moments.length ||
    count > FRACTION_UNDERSTANDING_MAX_TASKS
  ) {
    throw new Error(
      `Ange minst ett uppdrag per valt moment och högst ${FRACTION_UNDERSTANDING_MAX_TASKS} uppgifter.`,
    );
  }
  const random = seededRandom(seed);
  const order = shuffle(moments, random);
  return shuffle(
    Array.from({ length: count }, (_, index) => makeTask(order[index % order.length]!, random)),
    random,
  );
}

export function fractionUnderstandingPages(
  tasks: readonly FractionUnderstandingTask[],
): FractionUnderstandingTask[][] {
  const pages: FractionUnderstandingTask[][] = [];
  const size = fractionUnderstandingPageSize(tasks);
  for (let i = 0; i < tasks.length; i += size) {
    pages.push(tasks.slice(i, i + size));
  }
  return pages;
}

export function fractionUnderstandingPageSize(tasks: readonly FractionUnderstandingTask[]): number {
  return tasks.some((task) => "kind" in task) ? 6 : FRACTION_UNDERSTANDING_PAGE_SIZE;
}
