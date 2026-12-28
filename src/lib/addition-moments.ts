import { addCarries, addSubResult, hasRegroup, type AddSubTask } from "./addsub";
import type { FractionAdditionTask, FractionTerm } from "./fraction-addition";
import { reduce } from "./sannolikhet";

export const ADDITION_GROUPS = [
  { level: 1, label: "Tal upp till 20", first: 1, last: 6 },
  { level: 2, label: "Tal upp till 200", first: 7, last: 13 },
  { level: 3, label: "Hundratal och tusentalsövergång", first: 14, last: 19 },
  { level: 4, label: "Större heltal", first: 20, last: 24 },
  { level: 5, label: "Tre eller fler termer", first: 25, last: 27 },
  { level: 6, label: "Decimaltal", first: 28, last: 33 },
  { level: 7, label: "Bråk och blandad form", first: 34, last: 39 },
  { level: 8, label: "Negativa tal", first: 40, last: 44 },
] as const;

export const ADDITION_MOMENTS = [
  "0–5 utan övergång",
  "0–10 utan övergång",
  "Tiokamrater",
  "Tiotalsövergång med termer upp till 10",
  "0–20 utan övergång",
  "Komplettera till 20",
  "Hela tiotal",
  "Tvåsiffrigt och ensiffrigt utan övergång",
  "Tvåsiffrigt och ensiffrigt med övergång",
  "Två tvåsiffriga tal utan växling",
  "En växling från ental",
  "Hundratalsövergång utan entalsväxling",
  "Två sammanhängande växlingar",
  "Hela hundratal",
  "Tresiffriga tal utan växling",
  "Tresiffriga tal med en växling från ental",
  "Tresiffriga tal med en växling från tiotal",
  "Tresiffriga tal med två sammanhängande växlingar",
  "Övergång till tusental",
  "Fyrsiffriga tal utan växling",
  "Flera separata växlingar",
  "Växlingar genom nior",
  "Olika antal siffror",
  "Många positioner och växlingar",
  "Tre termer utan växling",
  "Tre termer med flera växlingar",
  "Fyra termer, minnessiffra >1",
  "Tiondelar utan växling",
  "Tiondelar med växling",
  "Hundradelar",
  "Olika antal decimaler",
  "Heltal och decimaltal",
  "Tre termer med olika precision",
  "Bråk med samma nämnare",
  "Bråksumman passerar ett helt",
  "Ena nämnaren är en multipel av den andra",
  "Nämnare med gemensam faktor",
  "Relativt prima nämnare",
  "Blandad form med heltalsövergång",
  "Olika tecken, positiv summa",
  "Olika tecken, negativ summa",
  "Två negativa termer",
  "Negativa decimaltal",
  "Negativa bråk med olika nämnare",
] as const;

export const ADDITION_MENTAL_MATH_MOMENTS = [1, 2, 4, 5, 6, 7, 8, 10, 14, 34, 35] as const;

export function supportsAdditionMentalMath(moment: number): boolean {
  return ADDITION_MENTAL_MATH_MOMENTS.some((eligibleMoment) => eligibleMoment === moment);
}

export const ADDITION_GRADES = [
  "1",
  "1",
  "1",
  "1–2",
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
  "4",
  "4",
  "4–5",
  "4–5",
  "3–4",
  "4–5",
  "4–5",
  "4",
  "4–5",
  "4–5",
  "5",
  "5–6",
  "5–6",
  "4–5",
  "5–6",
  "5–6",
  "6–7",
  "6–7",
  "6–7",
  "6–7",
  "7",
  "7",
  "7–8",
  "7–8",
] as const;

export type SignedTerm =
  | { kind: "decimal"; value: number; decimals: number }
  | { kind: "fraction"; numerator: number; denominator: number };

export type AdditionMomentTask =
  | { kind: "setup"; task: AddSubTask }
  | { kind: "fraction"; task: FractionAdditionTask }
  | { kind: "signed"; terms: SignedTerm[] };

const int = (random: () => number, min: number, max: number) =>
  min + Math.floor(random() * (max - min + 1));

function choose<T>(random: () => number, values: readonly T[]): T {
  return values[int(random, 0, values.length - 1)]!;
}

function setup(terms: number[], decs = terms.map(() => 0)): AddSubTask {
  return { op: "add", terms, decs };
}

function sampleSetup(
  random: () => number,
  moment: number,
  factory: () => AddSubTask,
  valid: (task: AddSubTask) => boolean,
): AddSubTask {
  for (let attempt = 0; attempt < 10000; attempt++) {
    const task = factory();
    if (valid(task)) return task;
  }
  throw new Error(`Kunde inte skapa en uppgift för moment ${moment}.`);
}

function numericTask(
  moment: number,
  random: () => number,
  allowZero = true,
  termDigits = 2,
): AddSubTask {
  const r = (min: number, max: number) => int(random, min, max);
  const two =
    (lo1: number, hi1: number, lo2 = lo1, hi2 = hi1) =>
    () =>
      setup([r(lo1, hi1), r(lo2, hi2)]);
  const carries = (t: AddSubTask) => addCarries(t.terms);
  const at = (t: AddSubTask, column: number) => carries(t)[column] ?? 0;
  const max = (t: AddSubTask, limit: number) => addSubResult(t) <= limit;
  const find = (factory: () => AddSubTask, valid: (t: AddSubTask) => boolean) =>
    sampleSetup(random, moment, factory, valid);
  const noCarry = (limit: number) => (t: AddSubTask) => max(t, limit) && !hasRegroup(t);
  switch (moment) {
    case 1:
      return find(two(allowZero ? 0 : 1, 5), noCarry(5));
    case 2:
      return find(two(allowZero ? 0 : 1, 10), noCarry(10));
    case 3: {
      const a = r(1, 9);
      return setup([a, 10 - a]);
    }
    case 4:
      return find(two(0, 10), (t) => addSubResult(t) > 10 && hasRegroup(t));
    case 5:
      return find(two(10, 19, allowZero ? 0 : 1, 9), noCarry(20));
    case 6: {
      const a = r(11, 19);
      return setup([a, 20 - a]);
    }
    case 7: {
      const a = r(0, 10);
      return setup([a * 10, r(0, 10 - a) * 10]);
    }
    case 8:
      return find(two(10, 99, 0, 9), noCarry(100));
    case 9:
      return find(two(10, 99, 1, 9), (t) => max(t, 100) && at(t, 1) > 0);
    case 10:
      return find(two(10, 99), noCarry(100));
    case 11:
      return find(two(10, 99), (t) => max(t, 100) && at(t, 1) > 0 && at(t, 2) === 0);
    case 12:
      return find(two(10, 99), (t) => addSubResult(t) >= 100 && at(t, 1) === 0 && at(t, 2) > 0);
    case 13:
      return find(two(10, 99), (t) => at(t, 1) > 0 && at(t, 2) > 0);
    case 14: {
      const a = r(1, 9);
      return setup([a * 100, r(1, 10 - a) * 100]);
    }
    case 15:
      return find(two(100, 999), noCarry(1000));
    case 16:
      return find(
        two(100, 999),
        (t) => max(t, 1000) && at(t, 1) > 0 && at(t, 2) === 0 && at(t, 3) === 0,
      );
    case 17:
      return find(
        two(100, 999),
        (t) => max(t, 1000) && at(t, 1) === 0 && at(t, 2) > 0 && at(t, 3) === 0,
      );
    case 18:
      return find(
        two(100, 999),
        (t) => max(t, 1000) && at(t, 1) > 0 && at(t, 2) > 0 && at(t, 3) === 0,
      );
    case 19:
      return find(two(100, 999), (t) => addSubResult(t) >= 1000 && at(t, 3) > 0);
    case 20:
      return find(two(1000, 9999), noCarry(10000));
    case 21:
      return find(
        two(1000, 9999),
        (t) => max(t, 10000) && at(t, 1) > 0 && at(t, 2) === 0 && at(t, 3) > 0 && at(t, 4) === 0,
      );
    case 22:
      return setup([r(1, 8) * 1000 + r(0, 9) * 100 + 99, r(1, 9)]);
    case 23:
      return find(two(10000, 99999, 100, 999), (t) => max(t, 100000));
    case 24:
      return find(
        two(100000, 999999),
        (t) => max(t, 1000000) && carries(t).filter((c) => c > 0).length >= 2,
      );
    case 25:
      return find(() => setup([r(100, 999), r(100, 999), r(100, 999)]), noCarry(1000));
    case 26:
      return find(
        () => setup([r(100, 999), r(100, 999), r(100, 999)]),
        (t) => carries(t).filter((c) => c > 0).length >= 2,
      );
    case 27: {
      const min = 10 ** (termDigits - 1);
      const max = 10 ** termDigits - 1;
      return find(
        () => setup(Array.from({ length: 4 }, () => r(min, max))),
        (t) => carries(t).some((c) => c > 1),
      );
    }
    case 28:
      return find(
        () => setup([r(10, 89), r(10, 89)], [1, 1]),
        (t) => !hasRegroup(t),
      );
    case 29:
      return find(
        () => setup([r(10, 89), r(10, 89)], [1, 1]),
        (t) => at(t, 1) > 0,
      );
    case 30:
      return setup([r(101, 999), r(101, 999)], [2, 2]);
    case 31:
      return setup([r(11, 999), r(101, 9999)], [1, 2]);
    case 32:
      return setup([r(1, 99), r(1001, 9999)], [0, 3]);
    case 33:
      return setup([r(11, 99), r(101, 999), r(100, 999)], [1, 2, 3]);
    default:
      throw new Error(`Okänt numeriskt additionsmoment: ${moment}.`);
  }
}

function fractionTerm(n: number, d: number, whole = 0): FractionTerm {
  return { kind: whole ? "mixed" : "fraction", whole, n, d };
}

function fractionTask(moment: number, random: () => number): FractionAdditionTask {
  const r = (min: number, max: number) => int(random, min, max);
  const pairs: readonly (readonly [number, number])[] =
    moment === 36
      ? [
          [2, 4],
          [2, 6],
          [3, 6],
          [3, 9],
          [4, 8],
        ]
      : moment === 37
        ? [
            [4, 6],
            [6, 8],
            [6, 9],
            [8, 12],
          ]
        : [
            [2, 3],
            [3, 4],
            [3, 5],
            [4, 5],
            [5, 7],
          ];
  let terms: FractionTerm[];
  if (moment === 34 || moment === 35) {
    const d = r(3, 12);
    const a = moment === 35 ? r(2, d - 1) : r(1, d - 1);
    const b = moment === 35 ? r(d - a + 1, d - 1) : r(1, d - 1);
    terms = [fractionTerm(a, d), fractionTerm(b, d)];
  } else {
    const [d1, d2] = choose(random, pairs);
    if (moment === 39) {
      terms = [fractionTerm(d1 - 1, d1, r(1, 4)), fractionTerm(d2 - 1, d2, r(1, 4))];
    } else {
      terms = [fractionTerm(r(1, d1 - 1), d1), fractionTerm(r(1, d2 - 1), d2)];
    }
  }
  return { terms, kind: "addition", graphic: "rectangle", level: null };
}

function signedTerms(moment: number, random: () => number): SignedTerm[] {
  const r = (min: number, max: number) => int(random, min, max);
  const decimal = (value: number, decimals = 0): SignedTerm => ({
    kind: "decimal",
    value,
    decimals,
  });
  if (moment === 40) {
    const a = r(2, 20);
    return [decimal(a), decimal(-r(1, a - 1))];
  }
  if (moment === 41) {
    const a = r(1, 19);
    return [decimal(a), decimal(-r(a + 1, 20))];
  }
  if (moment === 42) return [decimal(-r(1, 20)), decimal(-r(1, 20))];
  if (moment === 43) return [decimal(-r(101, 999), 2), decimal(r(101, 999), 2)];
  const [d1, d2] = choose(random, [
    [3, 4],
    [3, 5],
    [4, 5],
    [5, 6],
  ] as const);
  return [
    { kind: "fraction", numerator: -r(1, d1 - 1), denominator: d1 },
    { kind: "fraction", numerator: r(1, d2 - 1), denominator: d2 },
  ];
}

export function signedSum(terms: readonly SignedTerm[]): { n: number; d: number } {
  let numerator = 0;
  let denominator = 1;
  for (const term of terms) {
    const n = term.kind === "decimal" ? term.value : term.numerator;
    const d = term.kind === "decimal" ? 10 ** term.decimals : term.denominator;
    numerator = numerator * d + n * denominator;
    denominator *= d;
  }
  const [n, d] = reduce(Math.abs(numerator), denominator);
  return { n: numerator < 0 ? -n : n, d };
}

export function generateAdditionMoment(
  moment: number,
  count: number,
  random = Math.random,
): AdditionMomentTask[] {
  if (!Number.isInteger(moment) || moment < 1 || moment > ADDITION_MOMENTS.length)
    throw new RangeError("Okänt additionsmoment.");
  const maxCount = moment === 3 || supportsAdditionMentalMath(moment) ? 30 : 24;
  if (!Number.isInteger(count) || count < 1 || count > maxCount)
    throw new RangeError(`Antalet uppgifter måste vara mellan 1 och ${maxCount}.`);
  let zeroTasks = 0;
  const maxZeroTasks = Math.floor(count / 10);
  const startSmallFirst = moment === 23 && random() < 0.5;
  return Array.from({ length: count }, (_, index) => {
    if (moment <= 33) {
      const termDigits = moment === 27 ? (index < count / 2 ? 3 : 4) : 2;
      const task = numericTask(moment, random, moment > 6 || zeroTasks < maxZeroTasks, termDigits);
      if (task.terms.includes(0)) zeroTasks++;
      if (task.terms.length >= 3) task.progressionLevel = moment <= 27 ? 5 : 6;
      const reverseTerms = moment === 23 && (startSmallFirst ? index % 2 === 0 : index % 2 !== 0);
      if (reverseTerms) task.terms.reverse();
      return { kind: "setup", task };
    }
    if (moment <= 39) return { kind: "fraction", task: fractionTask(moment, random) };
    return { kind: "signed", terms: signedTerms(moment, random) };
  });
}
