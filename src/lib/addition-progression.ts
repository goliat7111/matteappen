import { addSubResult, genAddSub, maxDec, type AddSubTask } from "./addsub";
import { rand } from "./worksheets";

export type AdditionLevel = 1 | 2 | 3 | 4 | 5;
export type AdditionDecimalMode = "whole" | "decimal" | "random";
export type AdditionDecimalCount = 1 | 2 | 3 | "random";

export type AdditionProgressionProfile = {
  level: AdditionLevel;
  label: string;
  description: string;
  digits: [number, number];
  dec: number | "slumpa-decimaler";
  terms: 2 | 3;
  regroup: boolean;
};

export const additionProgressionProfiles: readonly AdditionProgressionProfile[] = [
  {
    level: 1,
    label: "Nivå 1 – Grundläggande",
    description: "Tal 0–20: tiokamrater, enkelt huvudräkning och addition utan växling.",
    digits: [1, 2],
    dec: 0,
    terms: 2,
    regroup: false,
  },
  {
    level: 2,
    label: "Nivå 2 – Tiotalsövergång",
    description: "Tal upp till 100: heltal med och utan tiotalsövergång.",
    digits: [2, 2],
    dec: 0,
    terms: 2,
    regroup: true,
  },
  {
    level: 3,
    label: "Nivå 3 – Hundratal",
    description: "Tresiffriga tal, enkla decimaltal, flera växlingar och uppställning.",
    digits: [2, 3],
    dec: 1,
    terms: 2,
    regroup: true,
  },
  {
    level: 4,
    label: "Nivå 4 – Stora tal och decimaler",
    description: "Tre termer, stora heltal och decimaltal upp till hundradelar.",
    digits: [3, 4],
    dec: 2,
    terms: 3,
    regroup: true,
  },
  {
    level: 5,
    label: "Nivå 5 – Avancerad",
    description: "Många positioner, flera termer och olika decimala precisionsnivåer.",
    digits: [4, 5],
    dec: "slumpa-decimaler",
    terms: 3,
    regroup: true,
  },
];

export function generateAdditionProgression(
  level: AdditionLevel,
  count = 12,
  termCount?: 2 | 3,
  decimalMode: AdditionDecimalMode = "decimal",
  decimalCount: AdditionDecimalCount = "random",
): AddSubTask[] {
  const profile = additionProgressionProfiles.find((item) => item.level === level);
  if (!profile) throw new Error("Ogiltig additionsnivå.");
  if (!Number.isInteger(count) || count < 1) throw new Error("Antalet uppgifter måste vara minst ett.");
  const maxSum = level === 1 ? 20 : level === 2 ? 100 : level === 3 ? 1000 : 10000;
  const tasks: AddSubTask[] = [];

  if (level >= 4) {
    while (tasks.length < count) {
      const nTerms = termCount ?? profile.terms;
      const decs = Array.from({ length: nTerms }, () => {
        if (decimalCount === "random") return rand(1, 3);
        return decimalCount;
      });
      const terms = decs.map((decimals) => {
        const whole = rand(100, 999);
        const fraction = rand(0, 10 ** decimals - 1);
        return whole * 10 ** decimals + fraction;
      });
      const task: AddSubTask = { op: "add", terms, decs, progressionLevel: level };
      const sum = addSubResult(task) / 10 ** maxDec(task);
      if (sum > 0 && sum <= 10000) {
        tasks.push(task);
      }
    }
    return tasks;
  }

  for (let attempt = 0; tasks.length < count && attempt < 100; attempt++) {
    const dec =
      level === 3
        ? decimalMode === "whole"
          ? 0
          : decimalMode === "random"
            ? "slumpa-decimaler"
            : 1
        : level >= 4
          ? decimalCount === "random"
            ? "slumpa-decimaler"
            : decimalCount
          : profile.dec;
    const batch = genAddSub({
      op: "add",
      digits: profile.digits,
      dec,
      terms: level >= 4 ? (termCount ?? profile.terms) : profile.terms,
      regroup: profile.regroup,
      count: count * 4,
    });
    for (const task of batch) {
      const sum = addSubResult(task) / 10 ** maxDec(task);
      if (sum < 0 || sum > maxSum) continue;

      tasks.push(task);
      if (tasks.length === count) break;
    }
  }
  if (tasks.length < count) {
    throw new Error("Hittade inte tillräckligt många uppgifter inom vald nivå.");
  }

  return tasks;
}
