import {
  ADDITION_GROUPS,
  ADDITION_MOMENTS,
  generateAdditionMoment,
  type AdditionMomentTask,
} from "./addition-moments";

export type AdditionWorksheetLayout =
  | "setup"
  | "three-terms"
  | "ten-friends"
  | "fraction"
  | "signed";

export function additionWorksheetPageSize(
  layout: AdditionWorksheetLayout,
  moments: readonly number[] = [],
) {
  if (layout === "ten-friends") return 36;
  if (layout === "three-terms" && moments.includes(27)) return 12;
  return layout === "three-terms" ? 8 : 12;
}

export function additionWorksheetLayout(moment: number): AdditionWorksheetLayout {
  if (!Number.isInteger(moment) || moment < 1 || moment > ADDITION_MOMENTS.length)
    throw new RangeError("Okänt additionsmoment.");
  if (moment === 3) return "ten-friends";
  if ((moment >= 25 && moment <= 27) || moment === 32) return "three-terms";
  if (moment <= 32) return "setup";
  if (moment <= 38) return "fraction";
  return "signed";
}

export function additionWorksheetLayoutsAreCompatible(
  first: AdditionWorksheetLayout,
  second: AdditionWorksheetLayout,
): boolean {
  if (first === "setup" && second === "three-terms") return true;
  if (first === "three-terms" && second === "setup") return true;
  return first === second;
}

export type AdditionWorksheetGroup = {
  level: number;
  label: string;
  layout: AdditionWorksheetLayout;
  moments: number[];
};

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
  tasks: AdditionMomentTask[];
};

export function createAdditionWorksheets(
  selections: readonly { moment: number; count: number }[],
  random = Math.random,
): AdditionWorksheet[] {
  if (!selections.length) throw new Error("Välj minst ett moment.");
  const layout = additionWorksheetLayout(selections[0]!.moment);
  if (
    new Set(selections.map(({ moment }) => moment)).size !== selections.length ||
    selections.some(({ count }) => !Number.isSafeInteger(count) || count < 1)
  )
    throw new Error("Ange ett positivt heltal för varje valt moment.");
  const total = selections.reduce((sum, item) => sum + item.count, 0);
  if (total > 1200) throw new Error("Välj högst 1 200 uppgifter åt gången.");

  const allSameLayout = selections.every(
    ({ moment }) => additionWorksheetLayout(moment) === layout,
  );
  const perPage = additionWorksheetPageSize(
    allSameLayout ? layout : "setup",
    selections.map(({ moment }) => moment),
  );
  const entries = selections.flatMap(({ moment, count }) => {
    const tasks: AdditionMomentTask[] = [];
    while (tasks.length < count) {
      const batch = moment === 3 ? count - tasks.length : Math.min(24, count - tasks.length);
      tasks.push(...generateAdditionMoment(moment, batch, random));
    }
    return tasks.map((task) => ({ moment, task }));
  });
  const pages: AdditionWorksheet[] = [];
  for (let start = 0; start < entries.length; start += perPage) {
    const page = entries.slice(start, start + perPage);
    pages.push({
      layout,
      moments: [...new Set(page.map(({ moment }) => moment))],
      tasks: page.map(({ task }) => task),
    });
  }
  return pages;
}
