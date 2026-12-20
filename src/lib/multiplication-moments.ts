import { addCarries } from "./addsub";
import { rowCarries, type SetupTask } from "./worksheets";
import { reduce } from "./sannolikhet";

export const MULTIPLICATION_GROUPS = [
  { level: 1, label: "Grupper och tabeller", first: 1, last: 8 },
  { level: 2, label: "Fler tabeller", first: 9, last: 15 },
  { level: 3, label: "Tiotal och hundratal", first: 16, last: 18 },
  { level: 4, label: "Multiplikation med ensiffrigt tal", first: 19, last: 27 },
  { level: 5, label: "Flersiffriga faktorer", first: 28, last: 34 },
  { level: 6, label: "Decimaltal", first: 35, last: 41 },
  { level: 7, label: "Bråk och blandad form", first: 42, last: 45 },
  { level: 8, label: "Negativa och rationella tal", first: 46, last: 49 },
] as const;

export const MULTIPLICATION_MOMENTS = [
  "Lika stora grupper",
  "1:ans tabell",
  "0:ans tabell",
  "2:ans tabell",
  "10:ans tabell",
  "5:ans tabell",
  "4:ans tabell",
  "3:ans tabell",
  "Kvadrattal",
  "9:ans tabell",
  "6:ans tabell",
  "8:ans tabell",
  "7:ans tabell",
  "Blandade tabeller 0–10",
  "Utökade tabeller 11–12",
  "Ensiffrigt × tiotal",
  "Ensiffrigt × hundratal",
  "Tiotal × tiotal",
  "Tvåsiffrigt utan växling",
  "Tvåsiffrigt med växling från ental",
  "Övergång till hundratal",
  "Tvåsiffrigt med flera växlingar",
  "Tresiffrigt utan växling",
  "Tresiffrigt med en växling",
  "Tresiffrigt med flera växlingar",
  "Nolla mellan siffror",
  "Fyrsiffrigt med många växlingar",
  "Tvåsiffrigt × tiotal",
  "Enkla delprodukter utan växling",
  "Växling i delprodukter",
  "Flera växlingar och addition",
  "Tresiffrigt × tvåsiffrigt",
  "Tresiffrigt × tresiffrigt",
  "Nollor i båda faktorerna",
  "Decimaltal × 10, 100 och 1 000",
  "Tiondelar × heltal",
  "Hundradelar × heltal",
  "Två decimaltal större än 1",
  "En faktor mindre än 1",
  "Båda faktorerna mindre än 1",
  "Flera inledande decimalnollor",
  "Heltal × bråk",
  "Bråk × bråk",
  "Förkortning före multiplikation",
  "Blandad form",
  "En negativ faktor",
  "Två negativa faktorer",
  "Flera faktorer och tecken",
  "Negativa bråk och decimaltal",
] as const;

export const MULTIPLICATION_GRADES = [
  "1–2",
  "2",
  "2",
  "2",
  "2",
  "2–3",
  "2–3",
  "2–3",
  "3",
  "3",
  "3",
  "3–4",
  "3–4",
  "3–4",
  "4",
  "3",
  "3–4",
  "4",
  "3–4",
  "4",
  "4",
  "4",
  "4",
  "4",
  "4–5",
  "4–5",
  "5",
  "4–5",
  "5",
  "5",
  "5–6",
  "5–6",
  "6–7",
  "6–7",
  "4–5",
  "5",
  "5–6",
  "6",
  "6–7",
  "6–7",
  "7",
  "5–6",
  "6–7",
  "7",
  "7–8",
  "7",
  "7",
  "7–8",
  "8",
] as const;

export type MultiplicationFactor =
  | { kind: "decimal"; value: number; decimals: number }
  | { kind: "fraction"; numerator: number; denominator: number; whole?: number };
export type MultiplicationMomentTask =
  | { kind: "setup"; task: SetupTask }
  | { kind: "expression"; factors: MultiplicationFactor[]; groups: boolean };

function gcd(a: number, b: number): number {
  return b === 0 ? Math.abs(a) : gcd(b, a % b);
}

export function multiplicationResult(factors: readonly MultiplicationFactor[]): {
  n: number;
  d: number;
} {
  let n = 1,
    d = 1;
  for (const factor of factors) {
    if (factor.kind === "decimal") {
      n *= factor.value;
      d *= 10 ** factor.decimals;
    } else {
      n *= factor.numerator + (factor.whole ?? 0) * factor.denominator;
      d *= factor.denominator;
    }
  }
  const [numerator, denominator] = reduce(Math.abs(n), d);
  return { n: n < 0 ? -numerator : numerator, d: denominator };
}

export function generateMultiplicationMoment(
  moment: number,
  count: number,
  random = Math.random,
  groupTableLimit: 10 | 12 = 10,
): MultiplicationMomentTask[] {
  if (!Number.isInteger(moment) || moment < 1 || moment > 49)
    throw new RangeError("Okänt multiplikationsmoment.");
  const maxCount = moment <= MULTIPLICATION_GROUPS[1].last ? 45 : 24;
  if (!Number.isInteger(count) || count < 1 || count > maxCount)
    throw new RangeError(`Antalet uppgifter måste vara mellan 1 och ${maxCount}.`);
  const r = (min: number, max: number) => min + Math.floor(random() * (max - min + 1));
  const decimal = (value: number, decimals = 0): MultiplicationFactor => ({
    kind: "decimal",
    value,
    decimals,
  });
  const fraction = (numerator: number, denominator: number, whole = 0): MultiplicationFactor =>
    whole
      ? { kind: "fraction", numerator, denominator, whole }
      : { kind: "fraction", numerator, denominator };
  const expr = (factors: MultiplicationFactor[], groups = false): MultiplicationMomentTask => ({
    kind: "expression",
    factors,
    groups,
  });
  const digits = (n: number, decimals = 0) =>
    String(n)
      .padStart(decimals + 1, "0")
      .split("")
      .map(Number);
  const setup = (a: number, b: number, dt = 0, db = 0): SetupTask => ({
    digits: digits(a, dt),
    m: digits(b, db),
    dt,
    db,
  });
  const wrap = (task: SetupTask): MultiplicationMomentTask => ({ kind: "setup", task });
  const find = (
    make: () => SetupTask,
    valid: (task: SetupTask) => boolean,
  ): MultiplicationMomentTask => {
    for (let i = 0; i < 10000; i++) {
      const task = make();
      if (valid(task)) return wrap(task);
    }
    throw new Error(`Kunde inte skapa en uppgift för moment ${moment}.`);
  };
  const two = (lo1: number, hi1: number, lo2: number, hi2: number) => () =>
    setup(r(lo1, hi1), r(lo2, hi2));
  const carryCount = (t: SetupTask) =>
    t.m.reduce((s, d) => s + rowCarries(t.digits, d).filter(Boolean).length, 0);
  const product = (t: SetupTask) => Number(t.digits.join("")) * Number(t.m.join(""));
  const additionCarry = (t: SetupTask) => {
    const a = Number(t.digits.join(""));
    return addCarries(t.m.map((d, i) => a * d * 10 ** (t.m.length - i - 1))).some(Boolean);
  };
  const fixedTables: Record<number, number> = {
    2: 1,
    3: 0,
    4: 2,
    5: 10,
    6: 5,
    7: 4,
    8: 3,
    10: 9,
    11: 6,
    12: 8,
    13: 7,
  };
  if (moment === 1) {
    const tables: number[] = [];
    while (tables.length < count) {
      const round = Array.from({ length: groupTableLimit }, (_, index) => index + 1);
      for (let i = round.length - 1; i > 0; i--) {
        const j = r(0, i);
        [round[i], round[j]] = [round[j]!, round[i]!];
      }
      tables.push(...round);
    }
    return tables
      .slice(0, count)
      .map((table) => expr([decimal(table), decimal(r(1, groupTableLimit))], true));
  }
  if (moment === 44) {
    const bothCount = Math.round(count / 6);
    const firstDirection = r(0, 1) === 0;
    const directions = Array.from({ length: count }, (_, index) => {
      if (index < bothCount) return "both";
      return ((index - bothCount) % 2 === 0) === firstDirection ? "first" : "second";
    });
    for (let i = directions.length - 1; i > 0; i--) {
      const j = r(0, i);
      const direction = directions[i]!;
      directions[i] = directions[j]!;
      directions[j] = direction;
    }
    return directions.map((direction) => {
      for (let i = 0; i < 10000; i++) {
        const b = r(2, 20),
          d = r(2, 20);
        const a = r(1, b - 1),
          c = r(1, d - 1);
        if (
          gcd(a, b) === 1 &&
          gcd(c, d) === 1 &&
          gcd(a, d) > 1 === (direction !== "second") &&
          gcd(c, b) > 1 === (direction !== "first")
        )
          return expr([fraction(a, b), fraction(c, d)]);
      }
      throw new Error("Kunde inte skapa en uppgift för moment 44.");
    });
  }
  const create = (): MultiplicationMomentTask => {
    if (fixedTables[moment] !== undefined)
      return expr([decimal(fixedTables[moment]!), decimal(r(0, 10))]);
    if (moment === 9) {
      const n = r(1, 10);
      return expr([decimal(n), decimal(n)]);
    }
    if (moment === 14) return expr([decimal(r(0, 10)), decimal(r(0, 10))]);
    if (moment === 15) return expr([decimal(r(11, 12)), decimal(r(1, 12))]);
    if (moment === 16) return expr([decimal(r(2, 9)), decimal(r(1, 9) * 10)]);
    if (moment === 17) return expr([decimal(r(2, 9)), decimal(r(1, 9) * 100)]);
    if (moment === 18) return expr([decimal(r(1, 9) * 10), decimal(r(1, 9) * 10)]);
    if (moment === 19) return find(two(10, 99, 2, 9), (t) => carryCount(t) === 0);
    if (moment === 20)
      return find(
        two(10, 99, 2, 9),
        (t) => rowCarries(t.digits, t.m[0]!)[0]! > 0 && product(t) < 100,
      );
    if (moment === 21) return find(two(10, 99, 2, 9), (t) => product(t) >= 100);
    if (moment === 22) return find(two(10, 99, 2, 9), (t) => carryCount(t) >= 2);
    if (moment === 23) return find(two(100, 999, 2, 9), (t) => carryCount(t) === 0);
    if (moment === 24) return find(two(100, 999, 2, 9), (t) => carryCount(t) === 1);
    if (moment === 25) return find(two(100, 999, 2, 9), (t) => carryCount(t) >= 2);
    if (moment === 26) return wrap(setup(r(1, 9) * 100 + r(1, 9), r(2, 9)));
    if (moment === 27) return find(two(1000, 9999, 2, 9), (t) => carryCount(t) >= 3);
    if (moment === 28) return wrap(setup(r(10, 99), r(1, 9) * 10));
    if (moment === 29)
      return find(two(10, 99, 11, 99), (t) => carryCount(t) === 0 && !additionCarry(t));
    if (moment === 30) return find(two(10, 99, 11, 99), (t) => carryCount(t) > 0);
    if (moment === 31)
      return find(two(10, 99, 11, 99), (t) => carryCount(t) >= 2 && additionCarry(t));
    if (moment === 32) return wrap(setup(r(100, 999), r(10, 99)));
    if (moment === 33) return wrap(setup(r(100, 999), r(100, 999)));
    if (moment === 34) return wrap(setup(r(1, 9) * 100 + r(1, 9), r(1, 9) * 100 + r(1, 9)));
    if (moment === 35) return expr([decimal(r(101, 999), 2), decimal(10 ** r(1, 3))]);
    if (moment === 36) return wrap(setup(r(11, 99), r(2, 9), 1));
    if (moment === 37) return wrap(setup(r(101, 999), r(2, 9), 2));
    if (moment === 38) return wrap(setup(r(11, 99), r(11, 99), 1, 1));
    if (moment === 39) return wrap(setup(r(11, 99), r(1, 9), 1, 1));
    if (moment === 40) return wrap(setup(r(1, 9), r(1, 9), 1, 1));
    if (moment === 41) return wrap(setup(r(1, 9), r(1, 9), 2, 3));
    if (moment === 42) {
      const d = r(2, 9);
      return expr([decimal(r(2, 9)), fraction(r(1, d - 1), d)]);
    }
    if (moment === 43) {
      const d = r(2, 9),
        e = r(2, 9);
      return expr([fraction(r(1, d - 1), d), fraction(r(1, e - 1), e)]);
    }
    if (moment === 45) {
      for (let i = 0; i < 10000; i++) {
        const d = r(2, 8),
          e = r(2, 8);
        const a = r(1, d - 1),
          wholeA = r(1, 4);
        const b = r(1, e - 1),
          wholeB = r(1, 4);
        if ((wholeA * d + a) * (wholeB * e + b) <= 999 && d * e <= 100)
          return expr([fraction(a, d, wholeA), fraction(b, e, wholeB)]);
      }
      throw new Error("Kunde inte skapa en uppgift för moment 45.");
    }
    if (moment === 46) return expr([decimal(-r(1, 12)), decimal(r(1, 12))]);
    if (moment === 47) return expr([decimal(-r(1, 12)), decimal(-r(1, 12))]);
    if (moment === 48) return expr([decimal(-r(1, 9)), decimal(r(1, 9)), decimal(-r(1, 9))]);
    const denominator = r(2, 12);
    return expr([decimal(-r(11, 99), 2), fraction(-r(1, denominator - 1), denominator)]);
  };
  return Array.from({ length: count }, create);
}
