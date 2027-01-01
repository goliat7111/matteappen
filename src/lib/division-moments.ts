import { divisionSteps, type DivisionTask } from "./division";
import { reduce } from "./sannolikhet";
import type { MultiplicationFactor } from "./multiplication-moments";

export const DIVISION_GROUPS = [
  { label: "Grundläggande division", first: 1, last: 12 },
  { label: "Rest och större tal", first: 13, last: 20 },
  { label: "Tresiffrig täljare", first: 21, last: 28 },
  { label: "Fler siffror och tvåsiffrig nämnare", first: 29, last: 37 },
  { label: "Decimaltal", first: 38, last: 47 },
  { label: "Bråk och blandad form", first: 48, last: 51 },
  { label: "Negativa och rationella tal", first: 52, last: 54 },
] as const;

export const DIVISION_MOMENTS = [
  "Delningsdivision",
  "Innehållsdivision",
  "Division med 1",
  "Lika tal",
  "Noll som täljare",
  "Division med 2",
  "Division med 10",
  "Division med 5",
  "Division med 3 och 4",
  "Division med 6 och 9",
  "Division med 7 och 8",
  "Blandade tabeller",
  "Division med slutrest",
  "Hela tiotal",
  "Hela hundratal",
  "Hela tiotal med tvåsiffrig nämnare",
  "Tvåsiffrig täljare utan mellanrest",
  "Första siffran mindre än nämnaren",
  "Tvåsiffrig täljare med mellanrest",
  "Mellanrest och slutrest",
  "Tresiffrig täljare utan mellanrest",
  "Mellanrest efter första positionen",
  "Mellanrest efter andra positionen",
  "Två mellanrester",
  "Första siffran mindre än nämnaren",
  "Nolla i början av en delberäkning",
  "Nolla mitt i kvoten",
  "Avslutande nolla i kvoten",
  "Fyrsiffrig täljare utan mellanrest",
  "Flera mellanrester",
  "Nolla i kvoten och mellanrest",
  "Flera nollor i kvoten",
  "Mellanrester och slutrest",
  "Enkel exakt division med tvåsiffrig nämnare",
  "Uppskattning av kvotsiffra",
  "Tvåsiffrig nämnare och flera steg",
  "Flera steg och slutrest",
  "Division med 10, 100 och 1 000",
  "Decimaltal delat med heltal",
  "Mellanrest över decimaltecknet",
  "Heltalsdivision ger decimalsvar",
  "Komplettering med flera nollor",
  "Periodisk decimalutveckling",
  "Avrundning",
  "Nämnare mellan 0 och 1",
  "Båda talen i decimalform",
  "Olika antal decimaler",
  "Bråk dividerat med heltal – täljaren kan inte delas direkt",
  "Heltal dividerat med bråk",
  "Olika nämnare – utmaning",
  "Blandad form",
  "Ett negativt tal",
  "Två negativa tal",
  "Negativa decimaltal och bråk",
] as const;

export const DIVISION_GRADES = [
  "1–2",
  "1–2",
  "2",
  "2",
  "2–3",
  "2",
  "2–3",
  "2–3",
  "3",
  "3",
  "3–4",
  "3–4",
  "3–4",
  "3",
  "3–4",
  "4",
  "3–4",
  "3–4",
  "4",
  "4",
  "4",
  "4",
  "4",
  "4–5",
  "4–5",
  "4–5",
  "5",
  "5",
  "4–5",
  "5",
  "5",
  "5–6",
  "5–6",
  "5–6",
  "6–7",
  "6–7",
  "6–7",
  "4–5",
  "5",
  "5–6",
  "5–6",
  "6",
  "6–7",
  "6–7",
  "6–7",
  "7",
  "7–8",
  "6–7",
  "6–7",
  "7",
  "7–8",
  "7",
  "7",
  "8",
] as const;

export const DIVISION_MOMENT_34A = "34a";
export const DIVISION_MOMENT_34A_LABEL = "Enkel exakt division med ensiffrig nämnare";
export const DIVISION_MOMENT_48A = "48a";
export const DIVISION_MOMENT_48A_LABEL = "Bråk dividerat med heltal – täljaren kan delas direkt";
export const DIVISION_MOMENT_50A = "50a";
export const DIVISION_MOMENT_50A_LABEL = "Samma nämnare – heltalskvot";
export const DIVISION_MOMENT_50B = "50b";
export const DIVISION_MOMENT_50C = "50c";
export const DIVISION_SPLIT_MOMENTS = [
  { number: 34, id: DIVISION_MOMENT_34A, label: DIVISION_MOMENT_34A_LABEL },
  { number: 48, id: DIVISION_MOMENT_48A, label: DIVISION_MOMENT_48A_LABEL },
  { number: 50, id: DIVISION_MOMENT_50A, label: DIVISION_MOMENT_50A_LABEL },
  { number: 50, id: DIVISION_MOMENT_50B, label: "Samma nämnare – bråkkvot" },
  { number: 50, id: DIVISION_MOMENT_50C, label: "Olika nämnare – enkel heltalskvot" },
] as const;
export type DivisionMomentId = number | (typeof DIVISION_SPLIT_MOMENTS)[number]["id"];

export function divisionMomentNumber(moment: DivisionMomentId): number {
  if (typeof moment === "number") return moment;
  const split = DIVISION_SPLIT_MOMENTS.find((item) => item.id === moment);
  if (!split) throw new Error("Okänt divisionsmoment.");
  return split.number;
}

/** Lösningsmetoden som facit visar för en bråkdivision. */
export function divisionFractionWorking(moment: DivisionMomentId) {
  if (moment === DIVISION_MOMENT_48A) return "direct-numerator";
  if (moment === DIVISION_MOMENT_50A || moment === DIVISION_MOMENT_50B) return "common-denominator";
  return "invert";
}

export type DivisionMomentTask = {
  dividend: MultiplicationFactor;
  divisor: MultiplicationFactor;
  remainder?: number;
  precision?: number;
  periodic?: boolean;
  setup?: DivisionTask;
};

const integer = (value: number): MultiplicationFactor => ({ kind: "decimal", value, decimals: 0 });
const decimal = (value: number, decimals: number): MultiplicationFactor => ({
  kind: "decimal",
  value,
  decimals,
});
const fraction = (
  numerator: number,
  denominator: number,
  whole?: number,
): MultiplicationFactor => ({
  kind: "fraction",
  numerator,
  denominator,
  ...(whole === undefined ? {} : { whole }),
});

export function rationalValue(value: MultiplicationFactor) {
  return value.kind === "decimal"
    ? { n: value.value, d: 10 ** value.decimals }
    : { n: (value.whole ?? 0) * value.denominator + value.numerator, d: value.denominator };
}

export function divisionMomentResult(task: DivisionMomentTask) {
  const a = rationalValue(task.dividend);
  const b = rationalValue(task.divisor);
  if (b.n === 0) throw new Error("Nämnaren får inte vara noll.");
  const sign = b.n < 0 ? -1 : 1;
  const [n, d] = reduce(sign * a.n * b.d, Math.abs(b.n) * a.d);
  return { n, d };
}

const pools = new Map<number, DivisionTask[]>();
type FractionDivisionPair = { a: number; d: number; b: number; e: number };
const fractionDivisionPools = new Map<boolean, FractionDivisionPair[]>();

function isSimpleFractionDivision({ a, d, b, e }: FractionDivisionPair) {
  const numerator = a * e;
  const denominator = d * b;
  return (
    d !== e &&
    a <= 4 &&
    b <= 4 &&
    (a % b === 0 || b % a === 0) &&
    (d % e === 0 || e % d === 0) &&
    numerator % denominator === 0 &&
    numerator / denominator <= 5
  );
}

function fractionDivisionPool(simple: boolean): FractionDivisionPair[] {
  const cached = fractionDivisionPools.get(simple);
  if (cached) return cached;
  const pairs: FractionDivisionPair[] = [];
  for (let d = 2; d <= 9; d++) {
    for (let e = 2; e <= (simple ? 10 : 9); e++) {
      if (d === e) continue;
      for (let a = 1; a < d; a++) {
        for (let b = 1; b < e; b++) {
          const pair = { a, d, b, e };
          if (isSimpleFractionDivision(pair) === simple) pairs.push(pair);
        }
      }
    }
  }
  if (!pairs.length) throw new Error("Hittade inga passande bråkdivisioner.");
  fractionDivisionPools.set(simple, pairs);
  return pairs;
}

function integerPool(moment: number): DivisionTask[] {
  const cached = pools.get(moment);
  if (cached) return cached;
  const digits = moment <= 20 ? 2 : moment <= 28 ? 3 : 4;
  const tasks: DivisionTask[] = [];
  for (let dividend = 10 ** (digits - 1); dividend < 10 ** digits; dividend++) {
    for (let divisor = 2; divisor <= 9; divisor++) {
      const task = {
        dividend,
        divisor,
        quotient: Math.floor(dividend / divisor),
        remainder: dividend % divisor,
      };
      const steps = divisionSteps(task);
      const first = Number(String(dividend)[0]);
      const transfers = steps
        .slice(0, -1)
        .map((s, i) => (i > 0 || first >= divisor) && s.remainder > 0);
      const zeros = String(task.quotient).match(/0/g)?.length ?? 0;
      const exact = task.remainder === 0;
      const grouped = first < divisor;
      const matches: Record<number, boolean> = {
        17: exact && !grouped && !transfers[0],
        18: exact && grouped,
        19: exact && !grouped && !!transfers[0],
        20: !exact && !grouped && !!transfers[0],
        21: exact && !grouped && transfers.every((v) => !v),
        22: exact && !grouped && !!transfers[0] && !transfers[1],
        23: exact && !grouped && !transfers[0] && !!transfers[1],
        24: exact && !grouped && transfers.every(Boolean),
        25: exact && grouped,
        26: exact && !grouped && steps[1]?.digit === "0" && steps[1]?.incoming === 0,
        27:
          exact && !grouped && !String(dividend).includes("0") && String(task.quotient)[1] === "0",
        28: exact && !grouped && task.quotient % 10 === 0,
        29: exact && !grouped && transfers.every((v) => !v),
        30: exact && transfers.filter(Boolean).length >= 2,
        31: exact && zeros > 0 && transfers.some(Boolean),
        32: exact && zeros >= 2,
        33: !exact && transfers.some(Boolean),
      };
      if (matches[moment]) tasks.push(task);
    }
  }
  if (!tasks.length) throw new Error(`Inga uppgifter hittades för moment ${moment}.`);
  pools.set(moment, tasks);
  return tasks;
}

export function generateDivisionMoment(
  moment: DivisionMomentId,
  count: number,
  random = Math.random,
): DivisionMomentTask[] {
  if (
    (typeof moment === "number"
      ? !Number.isInteger(moment) || moment < 1 || moment > DIVISION_MOMENTS.length
      : !DIVISION_SPLIT_MOMENTS.some((split) => split.id === moment)) ||
    !Number.isInteger(count) ||
    count < 1
  )
    throw new Error("Ogiltigt divisionsmoment eller antal uppgifter.");
  const pick = <T>(items: readonly T[]): T => {
    const r = random();
    if (!(r >= 0 && r < 1)) throw new Error("Slumptalet måste vara mellan 0 och 1.");
    return items[Math.floor(r * items.length)]!;
  };
  const range = (min: number, max: number) =>
    Array.from({ length: max - min + 1 }, (_, i) => min + i);
  const rand = (min: number, max: number) => pick(range(min, max));
  const whole = (a: number, b: number, remainder?: number): DivisionMomentTask => {
    const q = Math.floor(a / b);
    return {
      dividend: integer(a),
      divisor: integer(b),
      ...(remainder === undefined ? {} : { remainder }),
      setup: { dividend: a, divisor: b, quotient: q, remainder: remainder ?? 0 },
    };
  };
  const decimalSetup = (
    a: number,
    decimals: number,
    b: number,
    resultDecimals: number,
    decimalShiftPlaces?: 1 | 2 | 3,
  ): DivisionMomentTask => {
    const quotient = (a * 10 ** (resultDecimals - decimals)) / b;
    if (!Number.isInteger(quotient)) throw new Error("Decimaluppgiften saknar ett exakt resultat.");
    return {
      dividend: decimal(a, decimals),
      divisor: integer(b),
      setup: {
        dividend: a,
        divisor: b,
        quotient,
        remainder: 0,
        dividendDecimals: decimals,
        quotientDecimals: resultDecimals,
        ...(decimalShiftPlaces === undefined ? {} : { decimalShiftPlaces }),
      },
    };
  };
  let moment38Row = -1;
  let moment38Denominators = [10, 100, 1000];
  return Array.from({ length: count }, (_, index) => {
    if (moment === DIVISION_MOMENT_34A) {
      const b = rand(2, 9);
      return whole(b * rand(Math.ceil(100 / b), 99), b);
    }
    if (moment === DIVISION_MOMENT_48A) {
      const b = rand(2, 6);
      const d = rand(b + 1, 9);
      return { dividend: fraction(b * rand(1, Math.floor((d - 1) / b)), d), divisor: integer(b) };
    }
    if (moment === DIVISION_MOMENT_50A) {
      const d = rand(3, 9);
      const b = rand(1, Math.floor((d - 1) / 2));
      const a = b * rand(2, Math.floor((d - 1) / b));
      return { dividend: fraction(a, d), divisor: fraction(b, d) };
    }
    if (moment === DIVISION_MOMENT_50B) {
      const d = rand(3, 9);
      const b = rand(2, d - 1);
      const a = pick(range(1, d - 1).filter((value) => value % b !== 0));
      return { dividend: fraction(a, d), divisor: fraction(b, d) };
    }
    if (moment === DIVISION_MOMENT_50C) {
      const { a, d, b, e } = pick(fractionDivisionPool(true));
      return { dividend: fraction(a, d), divisor: fraction(b, e) };
    }
    if (moment >= 17 && moment <= 33) {
      const setup = pick(integerPool(moment));
      return {
        dividend: integer(setup.dividend),
        divisor: integer(setup.divisor),
        ...(setup.remainder ? { remainder: setup.remainder } : {}),
        setup,
      };
    }
    if (moment <= 12) {
      const b =
        moment <= 2
          ? rand(2, 4)
          : moment === 3
            ? 1
            : moment === 4
              ? rand(2, 10)
              : moment === 5
                ? rand(2, 10)
                : moment === 6
                  ? 2
                  : moment === 7
                    ? 10
                    : moment === 8
                      ? 5
                      : moment === 9
                        ? pick([3, 4])
                        : moment === 10
                          ? pick([6, 9])
                          : moment === 11
                            ? pick([7, 8])
                            : rand(2, 10);
      const q = moment === 4 ? 1 : moment === 5 ? 0 : rand(1, moment <= 2 ? 5 : 10);
      return whole(b * q, b);
    }
    if (moment === 13) {
      const b = rand(2, 9);
      const r = rand(1, b - 1);
      return whole(b * rand(2, 9) + r, b, r);
    }
    if (moment === 14 || moment === 15) {
      const unit = moment === 14 ? 10 : 100;
      const b = rand(2, 9);
      const multipliers = range(1, 9).filter((n) => (unit * n) % b === 0);
      return whole(unit * pick(multipliers), b);
    }
    if (moment === 16) {
      const b = rand(2, 9) * 10;
      return whole(b * rand(1, Math.floor(90 / b)), b);
    }
    if (moment >= 34 && moment <= 37) {
      const b = rand(11, 29);
      const q =
        moment === 34
          ? rand(Math.ceil(100 / b), 12)
          : moment === 35
            ? rand(10, 30)
            : rand(100, 300);
      const r = moment === 37 ? rand(1, b - 1) : 0;
      return whole(b * q + r, b, r || undefined);
    }
    if (moment === 38) {
      const row = Math.floor(index / 3);
      if (row !== moment38Row) {
        moment38Denominators = [...moment38Denominators];
        for (let i = moment38Denominators.length - 1; i > 0; i--) {
          const swapIndex = Math.floor(random() * (i + 1));
          [moment38Denominators[i], moment38Denominators[swapIndex]] = [
            moment38Denominators[swapIndex]!,
            moment38Denominators[i]!,
          ];
        }
        moment38Row = row;
      }
      const b = moment38Denominators[index % 3]!;
      const places = b === 10 ? 1 : b === 100 ? 2 : 3;
      const digitCount = 2 + Math.floor((index * 4) / count);
      const a = rand(10 ** (digitCount - 1), 10 ** digitCount - 1);
      return decimalSetup(a, 0, b, places, places);
    }
    if (moment === 39 || moment === 40) {
      const candidates = range(11, 99).flatMap((a) =>
        range(2, 9)
          .filter(
            (b) => a % b === 0 && a % 10 !== 0 && (moment !== 40 || Math.floor(a / 10) % b !== 0),
          )
          .map((b) => ({ a, b })),
      );
      const { a, b } = pick(candidates);
      return decimalSetup(a, 1, b, 1);
    }
    if (moment === 41) return decimalSetup(rand(1, 9) * 2 - 1, 0, 2, 1);
    if (moment === 42) return decimalSetup(rand(1, 9) * 2 - 1, 0, 8, 3);
    if (moment === 43 || moment === 44) {
      const b = pick([3, 6, 7, 9]);
      const a = pick(range(1, 25).filter((n) => n % b !== 0 && (b !== 6 || n % 3 !== 0)));
      return {
        dividend: integer(a),
        divisor: integer(b),
        precision: moment === 43 ? 2 : (index % 3) + 1,
        periodic: moment === 43,
      };
    }
    if (moment === 45) {
      const b = pick([2, 4, 5, 8]);
      const q = pick(range(2, 40).filter((n) => (b * n) % 10 === 0));
      return { dividend: integer((b * q) / 10), divisor: decimal(b, 1) };
    }
    if (moment === 46) {
      const b = rand(2, 9);
      return { dividend: decimal(b * rand(2, 12), 1), divisor: decimal(b, 1) };
    }
    if (moment === 47) {
      const b = pick([5, 15, 25, 35, 45, 55, 75]);
      const q = rand(1, 8) * 10;
      return { dividend: decimal((b * q) / 10, 2), divisor: decimal(b, 3) };
    }
    if (moment === 48) {
      const d = rand(2, 9);
      const b = rand(2, 6);
      const n = pick(range(1, d - 1).filter((value) => value % b !== 0));
      return { dividend: fraction(n, d), divisor: integer(b) };
    }
    if (moment === 49) {
      const d = rand(2, 9);
      return { dividend: integer(rand(2, 9)), divisor: fraction(rand(1, d - 1), d) };
    }
    if (moment === 50) {
      const { a, d, b, e } = pick(fractionDivisionPool(false));
      return { dividend: fraction(a, d), divisor: fraction(b, e) };
    }
    if (moment === 51) {
      const d = rand(2, 6);
      const e = rand(2, 6);
      return {
        dividend: fraction(rand(1, d - 1), d, rand(1, 3)),
        divisor: fraction(rand(1, e - 1), e, rand(1, 3)),
      };
    }
    if (moment === 52 || moment === 53) {
      const b = rand(2, 9);
      const q = rand(2, 10);
      return { dividend: integer(-b * q), divisor: integer(moment === 53 ? -b : b) };
    }
    const d = rand(2, 8);
    return {
      dividend: decimal(-pick([25, 50, 75, 125, 150]), 2),
      divisor: fraction(-rand(1, d - 1), d),
    };
  });
}
