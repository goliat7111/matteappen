import {
  ADDITION_GROUPS,
  ADDITION_MOMENTS,
  generateAdditionMoment,
  type AdditionMomentTask,
} from "./addition-moments";

export type AdditionWorksheetLayout =
  "setup" | "three-terms" | "ten-friends" | "missing-addend" | "fraction" | "signed";

export function additionWorksheetPageSize(layout: AdditionWorksheetLayout) {
  if (layout === "ten-friends" || layout === "missing-addend") return 30;
  return layout === "three-terms" ? 8 : 12;
}

export function additionWorksheetLayout(moment: number): AdditionWorksheetLayout {
  if (!Number.isInteger(moment) || moment < 1 || moment > ADDITION_MOMENTS.length)
    throw new RangeError("Okänt additionsmoment.");
  if (moment === 3) return "ten-friends";
  if (moment === 6) return "missing-addend";
  if ((moment >= 25 && moment <= 27) || moment === 33) return "three-terms";
  if (moment <= 33) return "setup";
  if (moment <= 39) return "fraction";
  return "signed";
}

export type AdditionWorksheetGroup = {
  level: number;
  label: string;
  layout: AdditionWorksheetLayout;
  moments: number[];
};

export type MissingAddendWorksheetTask = {
  kind: "missing-addend";
  known: number;
  answer: number;
  unknownFirst: boolean;
};

type AdditionWorksheetTask = AdditionMomentTask | MissingAddendWorksheetTask;

function shuffle<T>(values: readonly T[], random: () => number): T[] {
  const result = [...values];
  for (let index = result.length - 1; index > 0; index--) {
    const swapIndex = Math.floor(random() * (index + 1));
    [result[index], result[swapIndex]] = [result[swapIndex]!, result[index]!];
  }
  return result;
}

function generateMissingAddendTasks(
  count: number,
  random: () => number,
): MissingAddendWorksheetTask[] {
  const tasks: MissingAddendWorksheetTask[] = [];
  while (tasks.length < count) {
    const knownNumbers = shuffle(
      Array.from({ length: 19 }, (_, index) => index + 1),
      random,
    );
    const firstUnknownFirst = random() < 0.5;
    const firstPass = knownNumbers.map((known, index) => ({
      kind: "missing-addend" as const,
      known,
      answer: 20 - known,
      unknownFirst: index % 2 === 0 ? firstUnknownFirst : !firstUnknownFirst,
    }));
    const variations = [
      ...firstPass,
      ...firstPass.map((task) => ({ ...task, unknownFirst: !task.unknownFirst })),
    ];
    tasks.push(...variations.slice(0, Math.min(30, count - tasks.length)));
  }
  return tasks;
}

export const ADDITION_WORKSHEET_GROUPS: AdditionWorksheetGroup[] = ADDITION_GROUPS.flatMap(
  (group) => {
    const result: AdditionWorksheetGroup[] = [];
    let run: number[] = [];
    const addRun = () => {
      if (run.length < 3) {
        if (group.level === 1 && run.length) {
          result.push({
            level: group.level,
            label: group.label,
            layout: additionWorksheetLayout(run[0]!),
            moments: [...run],
          });
        }
        return;
      }
      for (let start = 0; start < run.length - 2;) {
        const remaining = run.length - start;
        const size = remaining <= 4 ? remaining : remaining <= 6 ? 3 : 4;
        const moments = run.slice(start, start + size);
        result.push({
          level: group.level,
          label: group.label,
          layout: additionWorksheetLayout(moments[0]!),
          moments,
        });
        if (start + size === run.length) break;
        start += size - 1;
      }
    };
    for (let moment = group.first; moment <= group.last; moment++) {
      if (run.length && additionWorksheetLayout(moment) !== additionWorksheetLayout(run[0]!)) {
        addRun();
        run = [];
      }
      run.push(moment);
    }
    addRun();
    return result;
  },
);

export function additionWorksheetSeries(start: number): AdditionWorksheetGroup[] {
  const first = ADDITION_WORKSHEET_GROUPS[start];
  if (!first) throw new RangeError("Okänd momentgrupp.");
  const groups = ADDITION_WORKSHEET_GROUPS.slice(start).filter(
    (group) => group.level === first.level && group.layout === first.layout,
  );
  if (first.layout !== "three-terms") return groups;
  const moments = [...new Set(groups.flatMap((group) => group.moments))];
  return moments.slice(0, -1).map((moment, index) => ({
    level: first.level,
    label: first.label,
    layout: first.layout,
    moments: [moment, moments[index + 1]!],
  }));
}

export function distributeAdditionMoments(moments: readonly number[], perPage: number) {
  if (!moments.length) throw new Error("Välj minst ett moment.");
  if (!Number.isInteger(perPage) || perPage < 1) throw new Error("Ogiltigt antal uppgifter.");
  const total = Math.ceil(moments.length / perPage) * perPage;
  return moments.map((moment, index) => ({
    moment,
    count: Math.floor(total / moments.length) + (index < total % moments.length ? 1 : 0),
  }));
}

export type AdditionWorksheet = {
  layout: AdditionWorksheetLayout;
  moments: number[];
  tasks: AdditionWorksheetTask[];
};

export function createAdditionWorksheets(
  selections: readonly { moment: number; count: number }[],
  random = Math.random,
  pageCount?: number,
): AdditionWorksheet[] {
  if (!selections.length) throw new Error("Välj minst ett moment.");
  const layout = additionWorksheetLayout(selections[0]!.moment);
  if (selections.some(({ moment }) => additionWorksheetLayout(moment) !== layout))
    throw new Error("Valda moment använder olika bladlayouter.");
  if (
    new Set(selections.map(({ moment }) => moment)).size !== selections.length ||
    selections.some(({ count }) => !Number.isSafeInteger(count) || count < 1)
  )
    throw new Error("Ange ett positivt heltal för varje valt moment.");
  const total = selections.reduce((sum, item) => sum + item.count, 0);
  if (total > 1200) throw new Error("Välj högst 1 200 uppgifter åt gången.");

  const perPage = additionWorksheetPageSize(layout);
  if (
    pageCount !== undefined &&
    (!Number.isSafeInteger(pageCount) ||
      pageCount < 1 ||
      total < pageCount ||
      total > pageCount * perPage)
  )
    throw new Error("Antalet uppgifter måste rymmas på de valda sidorna.");
  const entries = selections.flatMap(({ moment, count }) => {
    const tasks: AdditionWorksheetTask[] =
      moment === 6 ? generateMissingAddendTasks(count, random) : [];
    if (moment !== 6) {
      while (tasks.length < count) {
        const batch = Math.min(24, count - tasks.length);
        tasks.push(...generateAdditionMoment(moment, batch, random));
      }
    }
    return tasks.map((task) => ({ moment, task }));
  });
  const pages: AdditionWorksheet[] = [];
  const numberOfPages = pageCount ?? Math.ceil(total / perPage);
  let start = 0;
  for (let index = 0; index < numberOfPages; index++) {
    const size =
      pageCount === undefined
        ? perPage
        : Math.floor(total / numberOfPages) + (index < total % numberOfPages ? 1 : 0);
    const page = entries.slice(start, start + size);
    start += size;
    pages.push({
      layout,
      moments: [...new Set(page.map(({ moment }) => moment))],
      tasks: page.map(({ task }) => task),
    });
  }
  return pages;
}
