import { seededRandom } from "./produktjakten";
import { reduce } from "./sannolikhet";
import type { AdditionTerm, FractionAdditionProgressTask } from "./fraction-addition-progress";

export const FRACTION_DIVISION_MOMENTS = [
  "Dela en helhet lika mellan två",
  "Dela en helhet lika mellan fyra",
  "Dela en helhet i flera lika delar",
  "Dela flera helheter mellan fler personer",
  "Division uttryckt som bråk",
  "Kvoten kan förkortas",
  "Kvoten överstiger ett helt",
  "Kvoten uttrycks i blandad form",
  "Kvoten kräver förkortning och omvandling",
  "Exakt bråksvar i stället för avrundning",
  "Halvera ett stambråk med bildstöd",
  "Stambråk dividerat med heltal",
  "Täljaren är delbar med divisorn",
  "Täljaren är inte delbar med divisorn",
  "Kvoten behöver förkortas",
  "Oegentligt bråk dividerat med heltal",
  "Blandad form dividerad med heltal",
  "Större tal och strategisk förkortning",
  "Antalet halvor i en hel",
  "Antalet fjärdedelar i flera hela",
  "Heltal dividerat med stambråk",
  "Heltal dividerat med bråk, heltalskvot",
  "Heltal dividerat med bråk, bråkkvot",
  "Division med bråk större än ett",
  "Division med blandad form",
  "Större tal och strategisk förkortning",
  "Kvoten blir mindre än ett",
  "Lika stora bråk",
  "Lika nämnare och heltalskvot",
  "Lika nämnare och bråkkvot",
  "Två stambråk där kvoten är ett heltal",
  "Två stambråk där kvoten är mindre än ett",
  "Bråk dividerat med stambråk",
  "Stambråk dividerat med annat bråk",
  "Olika nämnare med enkel relation",
  "Olika nämnare utan direkt relation",
  "Kvoten mindre än ett",
  "Kvoten större än ett",
  "Kvoten blir ett heltal efter förkortning",
  "En korsvis förkortning efter invertering",
  "Flera förkortningar efter invertering",
  "Båda talen är oegentliga bråk",
  "Bråken kan förkortas före division",
  "Flera divisioner från vänster till höger",
  "Blandad form dividerad med stambråk",
  "Blandad form dividerad med egentligt bråk",
  "Bråk dividerat med blandad form",
  "Två tal i blandad form",
  "Blandad form med flera förkortningar",
  "Negativ dividend",
  "Negativ divisor",
  "Två negativa bråk",
  "Negativa tal i blandad form",
  "Bråk dividerat med decimaltal",
  "Decimaltal dividerat med bråk",
  "Bråk och procentform",
  "Negativa tal och olika representationer",
  "Sammansatt bråk med bråk i täljare och nämnare",
  "Sammansatt bråk med flera deloperationer",
  "Undersöka när division är definierad",
].map((name, index) => ({ id: index + 1, name }));

export const FRACTION_DIVISION_PRESETS = [
  [1, 4],
  [5, 7],
  [8, 10],
  [11, 14],
  [15, 18],
  [19, 21],
  [22, 24],
  [25, 27],
  [28, 30],
  [31, 34],
  [35, 38],
  [39, 41],
  [42, 44],
  [45, 48],
  [49, 51],
  [52, 54],
  [55, 57],
  [58, 60],
] as const;

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const int = (random: () => number, min: number, max: number) =>
  min + Math.floor(random() * (max - min + 1));
const pick = <T>(random: () => number, values: readonly T[]): T =>
  values[int(random, 0, values.length - 1)]!;
const frac = (n: number, d: number): AdditionTerm => ({ kind: "fraction", n, d });
const whole = (n: number): AdditionTerm => ({ kind: "whole", n, d: 1 });
const mixed = (w: number, n: number, d: number, negative = false): AdditionTerm => ({
  kind: "mixed",
  n: (w * d + n) * (negative ? -1 : 1),
  d,
  whole: w,
  part: n,
  negative,
});
const decimal = (n: number, d: number, text: string): AdditionTerm => ({
  kind: "decimal",
  n,
  d,
  text,
});
const percent = (n: number): AdditionTerm => ({ kind: "percent", n, d: 100, text: `${n} %` });

type Pair = [number, number, number, number];
const pools = new Map<number, Pair[]>();
function pairPool(moment: number): Pair[] {
  const cached = pools.get(moment);
  if (cached) return cached;
  const candidates: Pair[] = [];
  for (let d = 3; d <= 12; d++)
    for (let e = 3; e <= 12; e++)
      for (let a = 1; a < d; a++)
        for (let b = 1; b < e; b++) {
          const leftReduced = gcd(a, d) === 1,
            rightReduced = gcd(b, e) === 1;
          const cross1 = gcd(a, b),
            cross2 = gcd(e, d);
          let valid = false;
          if (moment === 36) valid = d % e !== 0 && e % d !== 0 && leftReduced && rightReduced;
          if (moment === 37) valid = a * e < b * d && leftReduced && rightReduced;
          if (moment === 38) valid = a * e > b * d && leftReduced && rightReduced;
          if (moment === 40) valid = leftReduced && rightReduced && cross1 > 1 !== cross2 > 1;
          if (moment === 41) valid = leftReduced && rightReduced && cross1 > 1 && cross2 > 1;
          if (moment === 43) valid = !leftReduced && !rightReduced;
          if (valid) candidates.push([a, d, b, e]);
        }
  if (!candidates.length) throw new Error(`Uppgiftsunderlag för D${moment} saknas.`);
  pools.set(moment, candidates);
  return candidates;
}

type WholeFraction = [number, number, number];
const wholePools = new Map<number, WholeFraction[]>();
function wholePool(moment: number): WholeFraction[] {
  const cached = wholePools.get(moment);
  if (cached) return cached;
  const candidates: WholeFraction[] = [];
  const wholes = moment === 26 ? [20, 24, 30, 36] : [2, 3, 4, 5, 6, 7, 8, 9];
  for (const w of wholes)
    for (let d = 3; d <= 12; d++)
      for (let n = 2; n < d; n++) {
        let valid = false;
        if (moment === 22) valid = (w * d) % n === 0 && gcd(n, d) === 1;
        if (moment === 23) valid = (w * d) % n !== 0 && gcd(n, d) === 1;
        if (moment === 26) valid = gcd(w, n) > 1 && gcd(n, d) === 1;
        if (valid) candidates.push([w, n, d]);
      }
  if (!candidates.length) throw new Error(`Uppgiftsunderlag för D${moment} saknas.`);
  wholePools.set(moment, candidates);
  return candidates;
}

type DividedFraction = [number, number, number];
const dividedPools = new Map<number, DividedFraction[]>();
function dividedPool(moment: number): DividedFraction[] {
  const cached = dividedPools.get(moment);
  if (cached) return cached;
  const candidates: DividedFraction[] = [];
  for (const d of moment === 18 ? [20, 25, 28, 30] : [5, 6, 7, 8, 9, 10, 11, 12])
    for (let n = moment === 18 ? 10 : 2; n < d; n++)
      for (let divisor = moment === 18 ? 8 : 2; divisor <= (moment === 18 ? 15 : 8); divisor++)
        if (gcd(n, d) === 1 && gcd(n, divisor) > 1 && n % divisor !== 0)
          candidates.push([n, d, divisor]);
  if (!candidates.length) throw new Error(`Uppgiftsunderlag för D${moment} saknas.`);
  dividedPools.set(moment, candidates);
  return candidates;
}

function makeTask(moment: number, random: () => number): FractionAdditionProgressTask {
  let terms: AdditionTerm[];
  let divisionStack: FractionAdditionProgressTask["divisionStack"];
  if (moment <= 3) {
    terms = [whole(1), whole(moment === 1 ? 2 : moment === 2 ? 4 : int(random, 3, 9))];
  } else if (moment === 4 || moment === 5) {
    const d = int(random, 4, 10);
    terms = [whole(int(random, 2, d - 1)), whole(d)];
  } else if (moment === 6 || moment === 9) {
    const divisor = int(random, 2, 4),
      d = divisor * int(random, 2, 4);
    const numerator = moment === 6 ? divisor : d + divisor;
    terms = [whole(numerator), whole(d)];
  } else if (moment === 7 || moment === 8) {
    const d = int(random, 3, 9);
    terms = [whole((moment === 8 ? int(random, 2, 4) : 1) * d + int(random, 1, d - 1)), whole(d)];
  } else if (moment === 10) {
    const d = pick(random, [3, 6, 7, 9, 11]);
    terms = [whole(int(random, 1, 3) * d + 1), whole(d)];
  } else if (moment === 11 || moment === 12) {
    terms = [
      frac(1, moment === 11 ? 2 : int(random, 2, 9)),
      whole(moment === 11 ? 2 : int(random, 2, 6)),
    ];
  } else if (moment === 13) {
    const divisor = int(random, 2, 4),
      n = divisor * int(random, 1, 3);
    terms = [frac(n, n + int(random, 1, 5)), whole(divisor)];
  } else if (moment === 14) {
    const n = int(random, 2, 8);
    terms = [frac(n, n + int(random, 1, 5)), whole(int(random, n + 1, n + 3))];
  } else if (moment === 15 || moment === 18) {
    const [n, d, divisor] = pick(random, dividedPool(moment));
    terms = [frac(n, d), whole(divisor)];
  } else if (moment === 16) {
    const d = int(random, 3, 9);
    terms = [frac(d + int(random, 1, d - 1), d), whole(int(random, 2, 5))];
  } else if (moment === 17) {
    const d = int(random, 3, 8);
    terms = [mixed(int(random, 1, 3), int(random, 1, d - 1), d), whole(int(random, 2, 5))];
  } else if (moment === 19 || moment === 20 || moment === 21) {
    terms = [
      whole(moment === 19 ? 1 : int(random, 2, 6)),
      frac(1, moment === 19 ? 2 : moment === 20 ? 4 : int(random, 3, 9)),
    ];
  } else if (moment === 22 || moment === 23 || moment === 26) {
    const [w, n, d] = pick(random, wholePool(moment));
    terms = [whole(w), frac(n, d)];
  } else if (moment === 24 || moment === 27) {
    const d = int(random, 3, 8),
      w = moment === 27 ? 2 : int(random, 2, 6);
    terms = [whole(w), frac((moment === 27 ? 2 * d : d) + int(random, 1, d - 1), d)];
  } else if (moment === 25) {
    const d = int(random, 3, 8);
    terms = [whole(int(random, 3, 8)), mixed(1, int(random, 1, d - 1), d)];
  } else if (moment === 28) {
    const d = int(random, 3, 10),
      n = int(random, 1, d - 1);
    terms = [frac(n, d), frac(n, d)];
  } else if (moment === 29 || moment === 30) {
    const b = int(random, 2, 5),
      a = moment === 29 ? b * int(random, 2, 3) : b + 1;
    const d = a + int(random, 1, 4);
    terms = [frac(a, d), frac(b, d)];
  } else if (moment === 31 || moment === 32) {
    const d = int(random, 2, 5),
      e = d * int(random, 2, 4);
    terms = moment === 31 ? [frac(1, d), frac(1, e)] : [frac(1, e), frac(1, d)];
  } else if (moment === 33 || moment === 34) {
    const d = int(random, 3, 9),
      e = int(random, 3, 9);
    terms =
      moment === 33
        ? [frac(int(random, 1, d - 1), d), frac(1, e)]
        : [frac(1, d), frac(int(random, 2, e - 1), e)];
  } else if (moment === 35 || moment === 39) {
    const d = int(random, 2, 7),
      n = int(random, 1, d - 1);
    terms = [frac(n, d), frac(n, 2 * d)];
  } else if ([36, 37, 38, 40, 41, 43].includes(moment)) {
    const [a, d, b, e] = pick(random, pairPool(moment));
    terms = [frac(a, d), frac(b, e)];
  } else if (moment === 42) {
    const d = int(random, 3, 8),
      e = int(random, 3, 8);
    terms = [frac(d + int(random, 1, d - 1), d), frac(e + int(random, 1, e - 1), e)];
  } else if (moment === 44) {
    const d = int(random, 3, 7),
      e = int(random, 3, 7),
      f = int(random, 3, 7);
    terms = [
      frac(int(random, 1, d - 1), d),
      frac(int(random, 1, e - 1), e),
      frac(int(random, 1, f - 1), f),
    ];
  } else if (moment >= 45 && moment <= 48) {
    const d = int(random, 3, 8),
      e = int(random, 3, 8);
    const first = mixed(int(random, 1, 3), int(random, 1, d - 1), d);
    const second = mixed(int(random, 1, 3), int(random, 1, e - 1), e);
    terms =
      moment === 45
        ? [first, frac(1, e)]
        : moment === 46
          ? [first, frac(int(random, 2, e - 1), e)]
          : moment === 47
            ? [frac(int(random, 1, d - 1), d), second]
            : [first, second];
  } else if (moment === 49) {
    const d = int(random, 3, 8),
      b = int(random, Math.floor(d / 2) + 1, d - 1);
    terms = [mixed(3, 2 * b - d, d), mixed(1, b, d)];
  } else if (moment >= 50 && moment <= 53) {
    const d = int(random, 3, 8),
      e = int(random, 3, 8);
    const a = int(random, 1, d - 1),
      b = int(random, 1, e - 1);
    terms = [
      moment === 53 ? mixed(int(random, 1, 3), a, d, true) : frac(moment === 51 ? a : -a, d),
      moment === 53
        ? mixed(int(random, 1, 3), b, e)
        : frac(moment === 51 || moment === 52 ? -b : b, e),
    ];
  } else if (moment >= 54 && moment <= 57) {
    const d = int(random, 3, 9),
      n = int(random, 1, d - 1);
    const dec = pick(random, [decimal(1, 5, "0,2"), decimal(3, 4, "0,75"), decimal(2, 5, "0,4")]);
    terms =
      moment === 54
        ? [frac(n, d), dec]
        : moment === 55
          ? [dec, frac(n, d)]
          : moment === 56
            ? [frac(n, d), percent(pick(random, [10, 25, 50, 75]))]
            : [decimal(-3, 4, "0,75"), frac(-n, d)];
  } else if (moment === 58) {
    const d = int(random, 3, 8),
      e = int(random, 3, 8);
    const top = { n: int(random, 1, d - 1), d },
      bottom = { n: int(random, 1, e - 1), d: e };
    divisionStack = { top: [top], bottom: [bottom] };
    terms = [frac(top.n, top.d), frac(bottom.n, bottom.d)];
  } else if (moment === 59) {
    const d = int(random, 2, 5),
      e = d + int(random, 1, 3),
      f = int(random, 3, 7);
    divisionStack = {
      top: [
        { n: 1, d },
        { n: 1, d: e },
      ],
      bottom: [
        { n: 3, d: 4 },
        { n: 1, d: f },
      ],
    };
    terms = [frac(d + e, d * e), frac(3 * f - 4, 4 * f)];
  } else if (moment === 60) {
    const d = int(random, 2, 8),
      e = int(random, 2, 8);
    divisionStack = {
      top: [{ n: 1, d }],
      bottom: [
        { n: 1, d: e },
        { n: 2, d: 2 * e },
      ],
    };
    terms = [frac(1, d), frac(0, 1)];
  } else {
    throw new Error(`Okänt divisionsmoment: ${moment}.`);
  }
  return { moment, terms, pictures: moment === 11, ...(divisionStack ? { divisionStack } : {}) };
}

export type FractionDivisionResult =
  | { defined: true; n: number; d: number; rawN: number; rawD: number }
  | { defined: false; reason: "division-by-zero" };

export function fractionDivisionResult(
  terms: readonly { n: number; d: number }[],
): FractionDivisionResult {
  if (
    terms.length < 2 ||
    terms.some((term) => !Number.isInteger(term.n) || !Number.isInteger(term.d) || term.d <= 0)
  )
    throw new Error("Division kräver minst två giltiga rationella tal.");
  let n = terms[0]!.n,
    d = terms[0]!.d;
  for (const term of terms.slice(1)) {
    if (term.n === 0) return { defined: false, reason: "division-by-zero" };
    n *= term.d * Math.sign(term.n);
    d *= Math.abs(term.n);
  }
  const [reducedN, reducedD] = reduce(Math.abs(n), d);
  return { defined: true, n: Math.sign(n) * reducedN, d: reducedD, rawN: n, rawD: d };
}

export function fractionDivisionProgressPageSize(
  tasks: readonly FractionAdditionProgressTask[],
): 6 | 12 {
  return tasks.every((task) => task.moment <= 10) ? 12 : 6;
}

export function makeFractionDivisionProgressTasks(
  moments: readonly number[],
  count: number,
  seed: number,
): FractionAdditionProgressTask[] {
  if (
    !moments.length ||
    new Set(moments).size !== moments.length ||
    moments.some((m) => !Number.isInteger(m) || m < 1 || m > FRACTION_DIVISION_MOMENTS.length)
  )
    throw new Error("Välj minst ett giltigt moment utan dubbletter.");
  if (!Number.isInteger(count) || count < moments.length || count > 120)
    throw new Error("Ange minst en uppgift per valt moment och högst 120 uppgifter.");
  const random = seededRandom(seed);
  const order = [...moments];
  for (let i = order.length - 1; i > 0; i--) {
    const j = int(random, 0, i);
    [order[i], order[j]] = [order[j]!, order[i]!];
  }
  const tasks = Array.from({ length: count }, (_, index) =>
    makeTask(order[index % order.length]!, random),
  );
  for (let i = tasks.length - 1; i > 0; i--) {
    const j = int(random, 0, i);
    [tasks[i], tasks[j]] = [tasks[j]!, tasks[i]!];
  }
  return tasks;
}
