import { seededRandom } from "./produktjakten";
import { reduce } from "./sannolikhet";
import type { AdditionTerm, FractionAdditionProgressTask } from "./fraction-addition-progress";

export const FRACTION_MULTIPLICATION_MOMENTS = [
  "Hälften av ett konkret antal",
  "En fjärdedel av ett konkret antal",
  "En tredjedel av ett konkret antal",
  "Stambråk av ett antal",
  "Flera lika stora bråkdelar",
  "Upprepad addition av stambråk",
  "Produkten blir ett helt",
  "Produkten överstiger ett helt",
  "Heltal gånger bråk",
  "Produkten kan förkortas",
  "Förkortning före beräkning",
  "Produkten blir ett heltal",
  "Produkten blir ett tal i blandad form",
  "Större heltal och strategisk förkortning",
  "Bråk av ett antal som ger bråksvar",
  "Hälften av hälften med bildstöd",
  "Hälften av ett stambråk",
  "Två olika stambråk",
  "Stambråk gånger ett annat bråk",
  "Två egentliga bråk utan förkortning",
  "Två bråk med lika nämnare",
  "Produkten behöver förkortas",
  "En möjlig korsvis förkortning",
  "Två möjliga korsvisa förkortningar",
  "Flera möjliga förkortningsstrategier",
  "Bråken kan förkortas före operationen",
  "En faktor större än ett",
  "Båda faktorerna större än ett",
  "Inversa tal",
  "Produkten blir ett heltal genom förkortning",
  "Tre stambråk",
  "Tre bråk med förkortningsmöjligheter",
  "Flera faktorer och strategisk gruppering",
  "Blandad form gånger heltal",
  "Blandad form gånger stambråk",
  "Blandad form gånger egentligt bråk",
  "Två tal i blandad form",
  "Blandad form med strategisk förkortning",
  "Tre faktorer där blandad form ingår",
  "En negativ faktor",
  "Två negativa faktorer",
  "Flera negativa faktorer",
  "Negativ blandad form",
  "Bråk och decimalform",
  "Bråk och procentform",
  "Negativa tal och olika representationer",
  "Bråk upphöjt till positivt heltal",
  "Negativt bråk upphöjt till heltal",
  "Bråk med negativ exponent",
  "Sammansatta bråk som faktorer",
].map((name, index) => ({ id: index + 1, name }));

export const FRACTION_MULTIPLICATION_PRESETS = [
  [1, 4],
  [5, 8],
  [9, 12],
  [13, 15],
  [16, 19],
  [20, 23],
  [24, 26],
  [27, 30],
  [31, 33],
  [34, 36],
  [37, 39],
  [40, 43],
  [44, 46],
  [47, 50],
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
const compound = (a: number, b: number, c: number, d: number): AdditionTerm => ({
  kind: "compound",
  n: a * d,
  d: b * c,
  top: { n: a, d: b },
  bottom: { n: c, d },
});
const power = (n: number, d: number, exponent: number): AdditionTerm => ({
  kind: "power",
  n: exponent < 0 ? d ** -exponent : n ** exponent,
  d: exponent < 0 ? n ** -exponent : d ** exponent,
  base: { n, d },
  exponent,
});

type Pair = [number, number, number, number];
const pools = new Map<number, Pair[]>();
function pairPool(moment: number): Pair[] {
  const cached = pools.get(moment);
  if (cached) return cached;
  const candidates: Pair[] = [];
  for (let d = 2; d <= 12; d++)
    for (let e = 2; e <= 12; e++) {
      for (let a = 1; a < (moment === 30 ? 2 * d : d); a++)
        for (let b = 1; b < (moment === 30 ? 2 * e : e); b++) {
          const cross1 = gcd(a, e),
            cross2 = gcd(b, d);
          const leftReduced = gcd(a, d) === 1,
            rightReduced = gcd(b, e) === 1;
          const canReduce = gcd(a * b, d * e) > 1;
          let valid = false;
          if (moment === 20) valid = leftReduced && rightReduced && !canReduce;
          if (moment === 22) valid = leftReduced && rightReduced && canReduce;
          if (moment === 23) valid = leftReduced && rightReduced && cross1 > 1 !== cross2 > 1;
          if (moment === 24) valid = leftReduced && rightReduced && cross1 > 1 && cross2 > 1;
          if (moment === 25)
            valid =
              leftReduced &&
              rightReduced &&
              cross1 > 1 &&
              cross2 > 1 &&
              [4, 6, 8, 9, 10, 12].some((v) => cross1 === v || cross2 === v);
          if (moment === 26) valid = !leftReduced && !rightReduced;
          if (moment === 30)
            valid = a > d && b > e && leftReduced && rightReduced && (a * b) % (d * e) === 0;
          if (valid) candidates.push([a, d, b, e]);
        }
    }
  if (!candidates.length) throw new Error(`Uppgiftsunderlag för M${moment} saknas.`);
  pools.set(moment, candidates);
  return candidates;
}

type WholeFraction = [number, number, number];
const wholePools = new Map<number, WholeFraction[]>();
function wholePool(moment: number): WholeFraction[] {
  const cached = wholePools.get(moment);
  if (cached) return cached;
  const candidates: WholeFraction[] = [];
  const factors = moment === 14 ? [24, 30, 36, 48] : Array.from({ length: 17 }, (_, i) => i + 2);
  for (const w of factors)
    for (let d = moment === 14 ? 8 : 3; d <= 12; d++)
      for (let n = moment === 12 || moment === 15 ? 2 : 1; n < d; n++) {
        const product = w * n;
        const canReduce = gcd(product, d) > 1;
        let valid = false;
        if (moment === 10) valid = canReduce && product % d !== 0;
        if (moment === 11) valid = w >= 6 && gcd(w, d) > 1 && gcd(n, d) === 1;
        if (moment === 12) valid = product % d === 0 && gcd(n, d) === 1;
        if (moment === 13) valid = product > d && product % d !== 0;
        if (moment === 14) valid = gcd(w, d) > 1 && gcd(n, d) === 1;
        if (moment === 15) valid = product % d !== 0;
        if (valid) candidates.push([w, n, d]);
      }
  if (!candidates.length) throw new Error(`Uppgiftsunderlag för M${moment} saknas.`);
  wholePools.set(moment, candidates);
  return candidates;
}

type MixedPair = [number, number, number, number, number, number];
let mixedPool: MixedPair[] | undefined;
function mixedCancellationPool(): MixedPair[] {
  if (mixedPool) return mixedPool;
  const candidates: MixedPair[] = [];
  for (let d = 2; d <= 8; d++)
    for (let e = 2; e <= 8; e++)
      for (let a = 1; a < d; a++)
        for (let b = 1; b < e; b++)
          for (let w = 1; w <= 3; w++)
            for (let v = 1; v <= 3; v++) {
              const x = w * d + a,
                y = v * e + b;
              if (gcd(x, d) === 1 && gcd(y, e) === 1 && (gcd(x, e) > 1 || gcd(y, d) > 1))
                candidates.push([w, a, d, v, b, e]);
            }
  if (!candidates.length) throw new Error("Uppgiftsunderlag för M38 saknas.");
  mixedPool = candidates;
  return candidates;
}

function makeTask(moment: number, random: () => number): FractionAdditionProgressTask {
  let terms: AdditionTerm[];
  if (moment <= 5) {
    const d =
      moment === 1
        ? 2
        : moment === 2
          ? 4
          : moment === 3
            ? 3
            : pick(random, moment === 4 ? [5, 6, 8] : [3, 4, 5, 6]);
    const n = moment === 5 ? int(random, 2, d - 1) : 1;
    terms = [frac(n, d), whole(d * int(random, 2, Math.floor(24 / d)))];
  } else if (moment <= 9) {
    const d = int(random, 4, 9);
    const w = moment === 7 ? d : moment === 8 ? int(random, d + 1, 2 * d) : int(random, 2, d - 1);
    terms = [whole(w), frac(moment === 9 ? int(random, 2, d - 1) : 1, d)];
  } else if (moment <= 15) {
    const [w, n, d] = pick(random, wholePool(moment));
    terms = moment === 15 ? [frac(n, d), whole(w)] : [whole(w), frac(n, d)];
  } else if (moment === 16 || moment === 17) {
    terms = [frac(1, 2), frac(1, moment === 16 ? 2 : int(random, 3, 9))];
  } else if (moment === 18 || moment === 19) {
    const d = int(random, 3, 8),
      e = d + int(random, 1, 3);
    terms = [frac(1, d), frac(moment === 18 ? 1 : int(random, 2, e - 1), e)];
  } else if ([20, 22, 23, 24, 25, 26, 30].includes(moment)) {
    const [a, d, b, e] = pick(random, pairPool(moment));
    terms = [frac(a, d), frac(b, e)];
  } else if (moment === 21) {
    const d = int(random, 3, 10);
    terms = [frac(int(random, 1, d - 1), d), frac(int(random, 1, d - 1), d)];
  } else if (moment === 27 || moment === 28) {
    const d = int(random, 3, 9),
      e = int(random, 3, 9);
    terms = [
      frac(d + int(random, 1, d - 1), d),
      frac((moment === 28 ? e : 0) + int(random, 1, e - 1), e),
    ];
  } else if (moment === 29) {
    const d = int(random, 3, 9),
      n = int(random, 1, d - 1);
    terms = [frac(n, d), frac(d, n)];
  } else if (moment === 31) {
    const d = int(random, 2, 5);
    terms = [frac(1, d), frac(1, d + 1), frac(1, d + 2)];
  } else if (moment === 32 || moment === 33) {
    const a = int(random, 2, 5),
      b = a + 1,
      c = b + int(random, 1, 2);
    terms = [
      frac(a, b),
      frac(b, c),
      frac(moment === 32 ? c : int(random, 1, a - 1), moment === 32 ? c + 2 : a),
    ];
  } else if (moment >= 34 && moment <= 39) {
    if (moment === 38) {
      const [w, a, d, v, b, e] = pick(random, mixedCancellationPool());
      terms = [mixed(w, a, d), mixed(v, b, e)];
    } else {
      const d = int(random, 3, 8),
        e = int(random, 3, 8);
      terms = [
        mixed(int(random, 1, 3), int(random, 1, d - 1), d),
        moment === 34
          ? whole(int(random, 2, 5))
          : moment === 35
            ? frac(1, e)
            : moment === 36
              ? frac(int(random, 2, e - 1), e)
              : mixed(int(random, 1, 3), int(random, 1, e - 1), e),
      ];
      if (moment === 39) terms.push(frac(int(random, 1, 3), 5));
    }
  } else if (moment >= 40 && moment <= 43) {
    const d = int(random, 3, 8),
      e = int(random, 3, 8);
    const a = int(random, 1, d - 1),
      b = int(random, 1, e - 1);
    terms = [
      moment === 43 ? mixed(int(random, 1, 3), a, d, true) : frac(-a, d),
      frac(moment === 41 ? -b : b, e),
    ];
    if (moment === 42) terms.push(frac(-int(random, 1, 3), 5));
  } else if (moment >= 44 && moment <= 46) {
    const d = int(random, 3, 9),
      n = int(random, 1, d - 1);
    terms =
      moment === 44
        ? [
            frac(n, d),
            pick(random, [decimal(4, 5, "0,8"), decimal(3, 4, "0,75"), decimal(1, 2, "0,5")]),
          ]
        : moment === 45
          ? [frac(n, d), percent(pick(random, [10, 25, 50, 75]))]
          : [
              pick(random, [decimal(-3, 4, "0,75"), decimal(-2, 5, "0,4"), decimal(-5, 4, "1,25")]),
              frac(-n, d),
            ];
  } else if (moment >= 47 && moment <= 49) {
    const d = int(random, 3, 7),
      n = int(random, 1, d - 1);
    const exponent = moment === 49 ? -int(random, 2, 3) : int(random, 2, moment === 48 ? 4 : 3);
    terms = [power(moment === 48 ? -n : n, d, exponent)];
  } else if (moment === 50) {
    const make = () => {
      const a = int(random, 1, 3),
        c = int(random, 1, 3);
      return compound(a, a + int(random, 1, 3), c, c + int(random, 1, 3));
    };
    terms = [make(), make()];
  } else {
    throw new Error(`Okänt multiplikationsmoment: ${moment}.`);
  }
  return { moment, terms, pictures: moment <= 5 || moment === 16 };
}

export function fractionMultiplicationProduct(terms: readonly { n: number; d: number }[]) {
  const numerator = terms.reduce((value, term) => value * term.n, 1);
  const denominator = terms.reduce((value, term) => value * term.d, 1);
  const [n, d] = reduce(Math.abs(numerator), denominator);
  return { n: Math.sign(numerator) * n, d };
}

export function fractionMultiplicationProgressPageSize(
  tasks: readonly FractionAdditionProgressTask[],
): 6 | 12 {
  return tasks.every((task) => task.moment <= 15) ? 12 : 6;
}

export function makeFractionMultiplicationProgressTasks(
  moments: readonly number[],
  count: number,
  seed: number,
): FractionAdditionProgressTask[] {
  if (
    !moments.length ||
    new Set(moments).size !== moments.length ||
    moments.some((m) => !Number.isInteger(m) || m < 1 || m > FRACTION_MULTIPLICATION_MOMENTS.length)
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
