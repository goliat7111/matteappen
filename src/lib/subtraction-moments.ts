import { hasRegroup, subBorrows, type AddSubTask } from "./addsub";
import { generateFractionSubtraction } from "./fraction-subtraction";
import { parseFractionAddition, type FractionAdditionTask } from "./fraction-addition";
import type { SignedTerm } from "./addition-moments";

export const SUBTRACTION_GROUPS = [
  { level: 1, label: "Tal upp till 20", first: 1, last: 5 },
  { level: 2, label: "Tal upp till 200", first: 6, last: 12 },
  { level: 3, label: "Hundratal och nollor", first: 13, last: 20 },
  { level: 4, label: "Större heltal", first: 21, last: 27 },
  { level: 5, label: "Flera termer", first: 28, last: 28 },
  { level: 6, label: "Decimaltal", first: 29, last: 34 },
  { level: 7, label: "Bråk och blandad form", first: 35, last: 41 },
  { level: 8, label: "Negativa tal", first: 42, last: 47 },
] as const;

export const SUBTRACTION_MOMENTS = [
  "0–5 utan övergång",
  "0–10 utan övergång",
  "Subtraktion från 10",
  "0–20 utan övergång",
  "0–20 med tiotalsövergång",
  "Hela tiotal",
  "Tvåsiffrigt minus ensiffrigt utan växling",
  "Tvåsiffrigt minus ensiffrigt med växling",
  "Tvåsiffriga tal utan växling",
  "Växling från tiotal",
  "Växling från helt tiotal",
  "Passera hundratalsgräns",
  "Hela hundratal",
  "Tresiffriga tal utan växling",
  "En växling till ental",
  "En växling till tiotal",
  "Två sammanhängande växlingar",
  "Nolla på entalspositionen",
  "Växling genom en nolla",
  "Från helt hundratal",
  "Fyrsiffriga tal utan växling",
  "Flera separata växlingar",
  "Flera sammanhängande växlingar",
  "Växling genom två nollor",
  "Från helt tusental",
  "Flera nollor på olika positioner",
  "Många positioner och växlingar",
  "Upprepad subtraktion",
  "Tiondelar utan växling",
  "Tiondelar med växling",
  "Hundradelar med växling",
  "Olika antal decimaler",
  "Heltal minus decimaltal",
  "Växling genom flera nollor",
  "Bråk med samma nämnare",
  "Subtraktion från ett helt",
  "Enkel förlängning",
  "Bestäm gemensam nämnare",
  "Blandad form utan växling",
  "Blandad form med växling",
  "Blandad form med växling och olika nämnare",
  "Passera noll",
  "Negativt tal minus positivt tal",
  "Subtraktion av negativt tal",
  "Två negativa tal",
  "Negativa decimaltal",
  "Negativa bråk",
] as const;

export const SUBTRACTION_GRADES = [
  "1",
  "1",
  "1",
  "1–2",
  "1–2",
  "1–2",
  "2",
  "2",
  "2",
  "2–3",
  "2–3",
  "3",
  "2–3",
  "3",
  "3",
  "3",
  "3–4",
  "3–4",
  "3–4",
  "3–4",
  "4",
  "4",
  "4",
  "4–5",
  "4–5",
  "4–5",
  "5",
  "4–5",
  "4",
  "4–5",
  "5",
  "5",
  "5–6",
  "6",
  "4–5",
  "5",
  "5–6",
  "6–7",
  "6",
  "6–7",
  "7",
  "6–7",
  "7",
  "7",
  "7–8",
  "7–8",
  "8",
] as const;

export type SubtractionMomentTask =
  | { kind: "setup"; task: AddSubTask }
  | { kind: "fraction"; task: FractionAdditionTask }
  | { kind: "signed"; terms: SignedTerm[] };

function numericTask(moment: number, random: () => number): AddSubTask {
  const r = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
  const task = (a: number, b: number, decs = [0, 0]): AddSubTask => ({
    op: "sub",
    terms: [a, b],
    decs,
  });
  const find = (factory: () => AddSubTask, valid: (t: AddSubTask) => boolean) => {
    for (let i = 0; i < 10000; i++) {
      const t = factory();
      if (valid(t)) return t;
    }
    throw new Error(`Kunde inte skapa en uppgift för moment ${moment}.`);
  };
  const two = (a: number, b: number, c: number, d: number) => () => task(r(a, b), r(c, d));
  const positive = (t: AddSubTask) => t.terms[0]! >= t.terms[1]!;
  const noBorrow = (t: AddSubTask) => positive(t) && !hasRegroup(t);
  const borrows = (t: AddSubTask) => subBorrows(t.terms[0]!, t.terms[1]!).map((x) => x.received);
  const pattern = (t: AddSubTask, ...p: boolean[]) =>
    positive(t) && p.every((v, i) => !!borrows(t)[i] === v);
  switch (moment) {
    case 1:
      return find(two(0, 5, 0, 5), positive);
    case 2:
      return find(two(0, 10, 0, 10), noBorrow);
    case 3:
      return task(10, r(1, 9));
    case 4:
      return find(two(10, 19, 1, 9), noBorrow);
    case 5: {
      const a = r(11, 19);
      return task(a, a - 10);
    }
    case 6:
      return find(two(11, 19, 1, 9), (t) => positive(t) && hasRegroup(t));
    case 7: {
      const a = r(1, 10);
      return task(a * 10, r(1, a) * 10);
    }
    case 8:
      return find(two(10, 99, 1, 9), noBorrow);
    case 9:
      return find(two(10, 99, 1, 9), (t) => positive(t) && hasRegroup(t));
    case 10:
      return find(two(10, 99, 10, 99), noBorrow);
    case 11:
      return find(two(10, 99, 10, 99), (t) => pattern(t, true, false));
    case 12:
      return find(
        () => task(r(2, 9) * 10, r(11, 89)),
        (t) => positive(t) && hasRegroup(t),
      );
    case 13:
      return find(two(101, 199, 10, 99), (t) => positive(t) && t.terms[0]! - t.terms[1]! < 100);
    case 14: {
      const a = r(2, 9);
      return task(a * 100, r(1, a - 1) * 100);
    }
    case 15:
      return find(two(100, 999, 100, 999), noBorrow);
    case 16:
      return find(two(100, 999, 100, 999), (t) => pattern(t, true, false, false));
    case 17:
      return find(two(100, 999, 100, 999), (t) => pattern(t, false, true, false));
    case 18:
      return find(two(100, 999, 100, 999), (t) => pattern(t, true, true, false));
    case 19:
      return find(
        () => task(r(10, 99) * 10, r(100, 999)),
        (t) => positive(t) && hasRegroup(t),
      );
    case 20:
      return find(
        () => {
          if (r(0, 1) === 0) {
            // Tresiffrigt tal: nollan står på tiotalsplatsen.
            return task(r(2, 9) * 100 + r(1, 9), r(100, 999));
          }
          // Fyrsiffrigt tal: nollan står på hundratalsplatsen.
          return task(
            r(2, 9) * 1000 + r(1, 9) * 10 + r(1, 9),
            r(100, 9999),
          );
        },
        (t) => {
          if (t.terms[0]! < 1000) {
            return (
              positive(t) &&
              Math.floor(t.terms[0]! / 10) % 10 === 0 &&
              pattern(t, true, true, false)
            );
          }
          return (
            positive(t) &&
            Math.floor(t.terms[0]! / 100) % 10 === 0 &&
            pattern(t, true, true, true, false)
          );
        },
      );
    case 21:
      return find(
        () => task(r(2, 9) * 100, r(100, 899)),
        (t) => positive(t) && t.terms[1]! % 100 !== 0,
      );
    case 22:
      return find(two(1000, 9999, 1000, 9999), noBorrow);
    case 23:
      return find(two(1000, 9999, 1000, 9999), (t) => pattern(t, true, false, true, false));
    case 24:
      return find(two(1000, 9999, 1000, 9999), (t) => pattern(t, true, true, true, false));
    case 25:
      return find(
        () => task(r(3, 9) * 1000 + r(1, 9), r(1000, 8999)),
        (t) => pattern(t, true, true, true, false),
      );
    case 26:
      return find(
        () => task(r(2, 9) * 1000, r(1000, 8999)),
        (t) => positive(t) && t.terms[1]! % 1000 !== 0,
      );
    case 27:
      return find(
        () => task(r(2, 9) * 10000 + r(1, 9) * 100 + r(1, 9), r(10000, 89999)),
        (t) => positive(t) && borrows(t).filter(Boolean).length >= 2,
      );
    case 28:
      return find(
        () => task(r(3, 9) * 100000 + r(1, 9), r(100000, 899999)),
        (t) => positive(t) && borrows(t).filter(Boolean).length >= 3,
      );
    case 30:
      return find(() => task(r(10, 99), r(10, 99), [1, 1]), noBorrow);
    case 31:
      return find(
        () => task(r(10, 99), r(10, 99), [1, 1]),
        (t) => positive(t) && hasRegroup(t),
      );
    case 32:
      return find(
        () => task(r(100, 999), r(100, 999), [2, 2]),
        (t) => positive(t) && borrows(t)[0] === true,
      );
    case 33:
      return find(
        () => task(r(10, 199), r(101, 999), [1, 2]),
        (t) => t.terms[0]! * 10 > t.terms[1]!,
      );
    case 34:
      return find(
        () => task(r(2, 99), r(101, 999), [0, 2]),
        (t) => t.terms[0]! * 100 > t.terms[1]!,
      );
    case 35:
      return find(
        () => {
          const a = r(10, 90);
          return task(a * 1000 + r(1, 9), r(1001, a * 1000 - 1), [3, 3]);
        },
        (t) => borrows(t).slice(0, 3).every(Boolean),
      );
    default:
      throw new Error(`Okänt numeriskt subtraktionsmoment: ${moment}.`);
  }
}

export function generateSubtractionMoment(
  moment: number,
  count: number,
  random = Math.random,
): SubtractionMomentTask[] {
  if (!Number.isInteger(moment) || moment < 1 || moment > 47)
    throw new RangeError("Okänt subtraktionsmoment.");
  if (!Number.isInteger(count) || count < 1 || count > 24)
    throw new RangeError("Antalet uppgifter måste vara mellan 1 och 24.");
  const r = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
  const decimal = (value: number, decimals = 0): SignedTerm => ({
    kind: "decimal",
    value,
    decimals,
  });
  const challenges = [
    "sub-same",
    "sub-one",
    "sub-extend-one",
    "sub-lcm",
    "sub-mixed-same",
    "sub-borrow-same",
    "sub-borrow-extend",
  ] as const;
  return Array.from({ length: count }, (_, index) => {
    if (moment <= 2) {
      const allowZeroDifference = index % 12 === 11;
      for (let attempt = 0; attempt < 1000; attempt++) {
        const task = numericTask(moment, random);
        const difference = task.terms[0]! - task.terms[1]!;
        if (allowZeroDifference === (difference === 0)) {
          return { kind: "setup", task };
        }
      }
    }
    if (moment <= 27)
      return {
        kind: "setup",
        task: numericTask(moment <= 4 ? moment : moment + 1, random),
      };
    if (moment === 28) {
      const a = r(300, 999),
        b = r(100, Math.floor(a / 2)),
        c = r(1, a - b);
      return { kind: "signed", terms: [decimal(a), decimal(b), decimal(c)] };
    }
    if (moment >= 29 && moment <= 34)
      return { kind: "setup", task: numericTask(moment + 1, random) };
    if (moment <= 41) {
      const oldMoment = moment + 1;
      const draft = generateFractionSubtraction([challenges[oldMoment - 36]!], 1, random)[0]!;
      const task = parseFractionAddition(draft);
      if (!task) throw new Error(`Kunde inte skapa en bråkuppgift för moment ${moment}.`);
      return { kind: "fraction", task };
    }
    if (moment === 42) {
      const minuend = r(1, 19);
      const subtrahend = r(minuend + 1, 99);
      return {
        kind: "signed",
        terms: [
          { kind: "decimal", value: minuend, decimals: 0 },
          { kind: "decimal", value: subtrahend, decimals: 0 },
        ],
      };
    }
    const oldMoment = moment + 1;
    if (oldMoment === 43) {
      const a = r(1, 19);
      return { kind: "signed", terms: [decimal(a), decimal(r(a + 1, 20))] };
    }
    if (oldMoment === 44) return { kind: "signed", terms: [decimal(-r(1, 20)), decimal(r(1, 20))] };
    if (oldMoment === 45) return { kind: "signed", terms: [decimal(r(1, 20)), decimal(-r(1, 20))] };
    if (oldMoment === 46) return { kind: "signed", terms: [decimal(-r(1, 20)), decimal(-r(1, 20))] };
    if (oldMoment === 47)
      return { kind: "signed", terms: [decimal(-r(101, 999), 2), decimal(-r(11, 99), 1)] };
    return {
      kind: "signed",
      terms: [
        { kind: "fraction", numerator: -r(1, 3), denominator: 4 },
        { kind: "fraction", numerator: -r(1, 4), denominator: 5 },
      ],
    };
  });
}
