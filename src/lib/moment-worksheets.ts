import { generateSubtractionMoment, type SubtractionMomentTask } from "./subtraction-moments";
import {
  generateMultiplicationMoment,
  type MultiplicationMomentTask,
} from "./multiplication-moments";
import {
  DIVISION_MOMENT_34A,
  DIVISION_MOMENT_48A,
  DIVISION_MOMENT_50A,
  DIVISION_MOMENT_50B,
  DIVISION_MOMENT_50C,
  DIVISION_MOMENTS,
  DIVISION_SPLIT_MOMENTS,
  generateDivisionMoment,
  type DivisionMomentId,
  type DivisionMomentTask,
} from "./division-moments";

export type WorksheetOperation = "sub" | "mul" | "div";
export type WorksheetMoment = number | DivisionMomentId;
export type MomentSelection = { moment: WorksheetMoment; count: number };
export type MomentWorksheetTask =
  | { operation: "sub"; moment: number; task: SubtractionMomentTask }
  | { operation: "mul"; moment: number; task: MultiplicationMomentTask }
  | { operation: "div"; moment: DivisionMomentId; task: DivisionMomentTask };
export type MomentWorksheet = { layout: string; tasks: MomentWorksheetTask[] };

export function momentWorksheetLayout(operation: WorksheetOperation, moment: WorksheetMoment) {
  if (operation === "sub") {
    if (typeof moment !== "number" || !Number.isInteger(moment) || moment < 1 || moment > 48)
      throw new RangeError("Okänt subtraktionsmoment.");
    if (moment === 29 || moment >= 43) return "sub-signed";
    return moment >= 36 ? "sub-fraction" : "sub-setup";
  }
  if (operation === "mul") {
    if (typeof moment !== "number" || !Number.isInteger(moment) || moment < 1 || moment > 49)
      throw new RangeError("Okänt multiplikationsmoment.");
    if (moment === 1) return "mul-groups";
    if (moment <= 15) return "mul-compact";
    if ((moment >= 19 && moment <= 34) || (moment >= 36 && moment <= 41)) return "mul-setup";
    if (moment === 45) return "mul-mixed";
    if ((moment >= 42 && moment <= 44) || moment === 49) return "mul-fraction";
    return "mul-expression";
  }
  if (typeof moment === "string") {
    if (!DIVISION_SPLIT_MOMENTS.some((item) => item.id === moment))
      throw new RangeError("Okänt divisionsmoment.");
    if (moment === DIVISION_MOMENT_34A) return "div-setup";
    if (moment === DIVISION_MOMENT_48A) return "div-direct";
    if (moment === DIVISION_MOMENT_50A || moment === DIVISION_MOMENT_50B) return "div-common";
    if (moment === DIVISION_MOMENT_50C) return "div-fraction";
    throw new RangeError("Okänt divisionsmoment.");
  }
  if (!Number.isInteger(moment) || moment < 1 || moment > DIVISION_MOMENTS.length)
    throw new RangeError("Okänt divisionsmoment.");
  if (moment <= 2) return `div-groups-${moment}`;
  if (moment <= 12) return "div-compact";
  if ([13, 20, 33, 37].includes(moment)) return "div-rest-setup";
  if ([38, 41, 42].includes(moment)) return "div-extra-setup";
  if (moment <= 42) return "div-setup";
  if (moment === 43 || moment === 44) return `div-${moment}`;
  if (moment <= 47) return "div-decimal";
  if (moment <= 51 || moment === 54) return "div-fraction";
  return `div-${moment}`;
}

export function momentWorksheetPageSize(layout: string) {
  return layout === "mul-compact" || layout === "div-compact" ? 45 : 12;
}

export function distributeMomentSelections(moments: readonly WorksheetMoment[], total: number) {
  if (!moments.length || !Number.isSafeInteger(total) || total < moments.length)
    throw new Error("Välj minst en uppgift per moment.");
  return moments.map((moment, index) => ({
    moment,
    count: Math.floor(total / moments.length) + (index < total % moments.length ? 1 : 0),
  }));
}

export function createMomentWorksheets(
  operation: WorksheetOperation,
  selections: readonly MomentSelection[],
  pageCount: number,
  random = Math.random,
): MomentWorksheet[] {
  if (!selections.length) throw new Error("Välj minst ett moment.");
  const layout = momentWorksheetLayout(operation, selections[0]!.moment);
  if (selections.some(({ moment }) => momentWorksheetLayout(operation, moment) !== layout))
    throw new Error("Valda moment använder olika bladlayouter eller instruktioner.");
  if (
    new Set(selections.map(({ moment }) => moment)).size !== selections.length ||
    selections.some(({ count }) => !Number.isSafeInteger(count) || count < 1)
  )
    throw new Error("Ange ett positivt heltal för varje valt moment.");
  const total = selections.reduce((sum, item) => sum + item.count, 0);
  if (total > 1200) throw new Error("Välj högst 1 200 uppgifter åt gången.");
  const perPage = momentWorksheetPageSize(layout);
  if (
    !Number.isSafeInteger(pageCount) ||
    pageCount < 1 ||
    total < pageCount ||
    total > pageCount * perPage
  )
    throw new Error("Antalet uppgifter måste rymmas på de valda sidorna.");

  const tasks: MomentWorksheetTask[] = [];
  for (const { moment, count } of selections) {
    for (let remaining = count; remaining > 0; remaining -= 24) {
      const batch = Math.min(24, remaining);
      if (operation === "sub") {
        if (typeof moment !== "number") throw new Error("Okänt subtraktionsmoment.");
        tasks.push(
          ...generateSubtractionMoment(moment, batch, random).map((task) => ({
            operation,
            moment,
            task,
          })),
        );
      } else if (operation === "mul") {
        if (typeof moment !== "number") throw new Error("Okänt multiplikationsmoment.");
        tasks.push(
          ...generateMultiplicationMoment(moment, batch, random).map((task) => ({
            operation,
            moment,
            task,
          })),
        );
      } else {
        tasks.push(
          ...generateDivisionMoment(moment, batch, random).map((task) => ({
            operation,
            moment,
            task,
          })),
        );
      }
    }
  }
  const pages: MomentWorksheet[] = [];
  let start = 0;
  for (let index = 0; index < pageCount; index++) {
    const size = Math.floor(total / pageCount) + (index < total % pageCount ? 1 : 0);
    pages.push({ layout, tasks: tasks.slice(start, start + size) });
    start += size;
  }
  return pages;
}
