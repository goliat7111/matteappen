import { seededRandom } from "./produktjakten";
import { reduce } from "./sannolikhet";

export const FRACTION_ADDITION_MOMENTS = [
  "Sammanföra delar med konkret bild",
  "Sammanföra stambråk med bildstöd",
  "Stambråk med lika nämnare",
  "En täljare större än ett",
  "Båda täljarna större än ett",
  "Summan blir exakt ett helt",
  "Svaret kan förkortas",
  "Summan överstiger ett helt",
  "Heltalsövergång och förkortning",
  "Större nämnare",
  "Tre termer utan heltalsövergång",
  "Tre termer med heltalsövergång",
  "Summan överstiger två hela",
  "Bekanta likvärdiga bråk med bildstöd",
  "Ena nämnaren är dubbelt så stor",
  "Ena nämnaren är en multipel av den andra",
  "En förlängning med större täljare",
  "Förlängning och heltalsövergång",
  "Förlängning och förkortning",
  "Två stambråk med relativt prima nämnare",
  "Båda bråken behöver förlängas",
  "Nämnarna har gemensam faktor",
  "Minsta gemensamma nämnare med flera möjliga faktorer",
  "Två förlängningar och heltalsövergång",
  "Två förlängningar och förkortning",
  "Stora nämnare och strategiskt val",
  "Tre nämnare där en är multipel av de andra",
  "Tre olika nämnare med gemensamma faktorer",
  "Tre parvis relativt prima nämnare",
  "Heltal plus bråk",
  "Blandad form plus bråk utan övergång",
  "Blandad form plus bråk med övergång",
  "Två blandade tal med lika nämnare",
  "Två blandade tal med heltalsövergång",
  "Blandad form och en förlängning",
  "Blandad form och två förlängningar",
  "Blandad form, förlängning och heltalsövergång",
  "Oegentliga bråk med olika nämnare",
  "Ett negativt bråk, lika nämnare",
  "Ett negativt bråk, negativ summa",
  "Två negativa bråk",
  "Olika tecken och olika nämnare",
  "Negativa tal i blandad form",
  "Bråk och decimalform",
  "Bråk, procent och decimalform",
  "Flera rationella tal med olika tecken",
  "Strategisk gruppering av flera bråk",
  "Sammansatta bråk som termer",
].map((name, index) => ({ id: index + 1, name }));

export const FRACTION_ADDITION_PRESETS = [
  [1, 4],
  [5, 7],
  [8, 10],
  [11, 13],
  [14, 17],
  [18, 21],
  [22, 25],
  [26, 29],
  [30, 32],
  [33, 35],
  [36, 38],
  [39, 42],
  [43, 45],
  [46, 48],
] as const;

export type AdditionTerm =
  | { kind: "fraction"; n: number; d: number }
  | { kind: "whole"; n: number; d: 1 }
  | { kind: "mixed"; n: number; d: number; whole: number; part: number; negative: boolean }
  | { kind: "decimal" | "percent"; n: number; d: number; text: string }
  | { kind: "power"; n: number; d: number; base: { n: number; d: number }; exponent: number }
  | {
      kind: "compound";
      n: number;
      d: number;
      top: { n: number; d: number };
      bottom: { n: number; d: number };
    };

export type FractionAdditionProgressTask = {
  moment: number;
  terms: AdditionTerm[];
  pictures: boolean;
  divisionStack?: {
    top: readonly { n: number; d: number }[];
    bottom: readonly { n: number; d: number }[];
  };
};

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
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
const int = (random: () => number, min: number, max: number) =>
  min + Math.floor(random() * (max - min + 1));
const pick = <T>(random: () => number, values: readonly T[]): T =>
  values[int(random, 0, values.length - 1)]!;

type Pair = [number, number, number, number];
type Triple = [number, number, number, number];
const cache = new Map<number, Pair[]>();
const tripleCache = new Map<number, Triple[]>();
const sameDenominators = Array.from({ length: 10 }, (_, index) => index + 3);
const multiplePairs: [number, number][] = [];
const doublePairs: [number, number][] = [];
const unrelatedPairs: [number, number][] = [];
const sharedPairs: [number, number][] = [];
for (let d = 2; d <= 12; d++) {
  for (let e = d + 1; e <= 12; e++) {
    if (e % d === 0) {
      multiplePairs.push([d, e]);
      if (e === 2 * d) doublePairs.push([d, e]);
    } else {
      unrelatedPairs.push([d, e]);
      if (gcd(d, e) > 1) sharedPairs.push([d, e]);
    }
  }
}

function pairPool(moment: number): Pair[] {
  const cached = cache.get(moment);
  if (cached) return cached;
  let denominators: [number, number][];
  if (moment <= 10 || moment === 31 || moment === 32 || moment === 33 || moment === 34) {
    const values =
      moment === 1
        ? [2, 3, 4]
        : moment === 2
          ? [2, 3, 4, 5, 6]
          : moment === 10
            ? [12, 16, 18, 24, 30]
            : sameDenominators;
    denominators = values.map((d) => [d, d]);
  } else if (moment === 14) {
    denominators = [
      [2, 4],
      [2, 6],
      [3, 6],
      [4, 8],
    ];
  } else if (moment === 15) {
    denominators = doublePairs;
  } else if ([16, 17, 18, 19, 35].includes(moment)) {
    denominators = multiplePairs;
  } else if ([22, 23, 25, 26].includes(moment)) {
    denominators =
      moment === 23
        ? [
            [12, 18],
            [12, 20],
            [18, 30],
          ]
        : moment === 25
          ? [
              [6, 8],
              [6, 10],
              [8, 12],
              [12, 20],
            ]
          : moment === 26
            ? [
                [24, 36],
                [24, 30],
                [28, 42],
              ]
            : sharedPairs;
  } else {
    denominators = unrelatedPairs;
  }
  const candidates: Pair[] = [];
  for (const [d, e] of denominators) {
    const common = lcm(d, e);
    for (let a = 1; a < d; a++)
      for (let b = 1; b < e; b++) {
        const sum = a * (common / d) + b * (common / e);
        const reducible = gcd(sum, common) > 1 && sum % common !== 0;
        let valid = true;
        switch (moment) {
          case 1:
          case 2:
          case 3:
            valid = a === 1 && b === 1;
            break;
          case 4:
            valid = a > 1 && b === 1 && sum < common;
            break;
          case 5:
            valid = a > 1 && b > 1 && sum < common;
            break;
          case 6:
            valid = sum === common;
            break;
          case 7:
            valid = reducible && sum < common;
            break;
          case 8:
            valid = sum > common;
            break;
          case 9:
            valid = sum > common && reducible;
            break;
          case 10:
            valid = sum < common;
            break;
          case 14:
            valid = a === 1 && b === 1;
            break;
          case 16:
          case 17:
            valid = e >= 3 * d && (moment !== 17 || a > 1);
            break;
          case 18:
          case 24:
          case 37:
            valid = sum > common;
            break;
          case 19:
          case 25:
            valid = reducible;
            break;
          case 20:
            valid = gcd(d, e) === 1 && a === 1 && b === 1;
            break;
          case 31:
          case 33:
            valid = sum < common;
            break;
          case 32:
          case 34:
            valid = sum > common;
            break;
        }
        if (valid) candidates.push([a, d, b, e]);
      }
  }
  if (candidates.length === 0) throw new Error(`Uppgiftsunderlag för A${moment} saknas.`);
  cache.set(moment, candidates);
  return candidates;
}

function triplePool(moment: number): Triple[] {
  const cached = tripleCache.get(moment);
  if (cached) return cached;
  const candidates: Triple[] = [];
  for (const d of sameDenominators)
    for (let a = 1; a < d; a++)
      for (let b = 1; b < d; b++)
        for (let c = 1; c < d; c++) {
          const sum = a + b + c;
          if (
            (moment === 11 && sum < d) ||
            (moment === 12 && sum > d && sum < 2 * d) ||
            (moment === 13 && sum > 2 * d)
          )
            candidates.push([a, b, c, d]);
        }
  if (candidates.length === 0) throw new Error(`Uppgiftsunderlag för A${moment} saknas.`);
  tripleCache.set(moment, candidates);
  return candidates;
}

function makeTask(moment: number, random: () => number): FractionAdditionProgressTask {
  let terms: AdditionTerm[];
  if (moment >= 1 && moment <= 26 && moment !== 11 && moment !== 12 && moment !== 13) {
    const [a, d, b, e] = pick(random, pairPool(moment));
    terms = [frac(a, d), frac(b, e)];
  } else if (moment >= 11 && moment <= 13) {
    const [a, b, c, d] = pick(random, triplePool(moment));
    terms = [frac(a, d), frac(b, d), frac(c, d)];
  } else if (moment >= 27 && moment <= 29) {
    const lists = {
      27: [
        [2, 3, 6],
        [2, 4, 8],
        [3, 4, 12],
      ],
      28: [
        [4, 6, 8],
        [6, 9, 12],
        [6, 8, 10],
      ],
      29: [
        [2, 3, 5],
        [3, 5, 7],
        [2, 5, 7],
      ],
    };
    const ds = pick(random, lists[moment as 27 | 28 | 29]);
    terms = ds.map((d) => frac(int(random, 1, d - 1), d));
  } else if (moment === 30) {
    const d = int(random, 3, 9);
    terms = [whole(int(random, 1, 5)), frac(int(random, 1, d - 1), d)];
  } else if (moment >= 31 && moment <= 37) {
    const [a, d, b, e] = pick(random, pairPool(moment));
    terms = [
      mixed(int(random, 1, 4), a, d),
      moment <= 32 ? frac(b, e) : mixed(int(random, 1, 4), b, e),
    ];
  } else if (moment === 38) {
    const [a, d, b, e] = pick(random, pairPool(21));
    terms = [frac(d + a, d), frac(e + b, e)];
  } else if (moment >= 39 && moment <= 41) {
    const d = int(random, 3, 10);
    const a = int(random, 2, d - 1);
    const b = int(random, 1, a - 1);
    terms =
      moment === 39
        ? [frac(a, d), frac(-b, d)]
        : moment === 40
          ? [frac(b, d), frac(-a, d)]
          : [frac(-a, d), frac(-b, d)];
  } else if (moment === 42 || moment === 46) {
    const [a, d, b, e] = pick(random, pairPool(21));
    terms = [frac(-a, d), frac(b, e)];
    if (moment === 46) terms.push(frac(-int(random, 1, 4), 12));
  } else if (moment === 43) {
    const [a, d, b, e] = pick(random, pairPool(21));
    terms = [mixed(int(random, 1, 4), a, d, true), mixed(int(random, 1, 4), b, e)];
  } else if (moment === 44 || moment === 45) {
    const d = int(random, 3, 9);
    const options = [decimal(1, 5, "0,2"), decimal(2, 5, "0,4"), decimal(3, 4, "0,75")];
    terms = [frac(int(random, 1, d - 1), d)];
    if (moment === 45) terms.push(percent(pick(random, [10, 25, 50, 75])));
    terms.push(pick(random, options));
  } else if (moment === 47) {
    const [d, e] = pick(random, [
      [3, 4],
      [5, 6],
      [7, 8],
      [5, 12],
    ]);
    const a = int(random, 1, d! - 1);
    const b = int(random, 1, e! - 1);
    terms = [frac(a, d!), frac(b, e!), frac(d! - a, d!), frac(e! - b, e!)];
  } else if (moment === 48) {
    const a = int(random, 1, 3);
    const b = a + int(random, 1, 3);
    const c = int(random, 1, 3);
    const d = c + int(random, 1, 3);
    const e = int(random, 1, 3);
    const f = e + int(random, 1, 3);
    const g = int(random, 1, 3);
    const h = g + int(random, 1, 3);
    terms = [compound(a, b, c, d), compound(e, f, g, h)];
  } else {
    throw new Error(`Okänt additionsmoment: ${moment}.`);
  }
  return { moment, terms, pictures: moment === 1 || moment === 2 || moment === 14 };
}

export function fractionAdditionProgressPageSize(tasks: readonly FractionAdditionProgressTask[]) {
  return tasks.every((task) => task.moment <= 10) ? 12 : 6;
}

export function fractionProgressResult(
  terms: readonly { n: number; d: number }[],
  operation: "add" | "sub",
) {
  const common = terms.reduce((result, term) => lcm(result, term.d), 1);
  const numerator = terms.reduce(
    (sum, term, index) =>
      sum + term.n * (common / term.d) * (operation === "sub" && index > 0 ? -1 : 1),
    0,
  );
  const [n, d] = reduce(Math.abs(numerator), common);
  return { n: Math.sign(numerator) * n, d };
}

export function fractionAdditionSum(terms: readonly AdditionTerm[]) {
  return fractionProgressResult(terms, "add");
}

export function makeFractionAdditionProgressTasks(
  moments: readonly number[],
  count: number,
  seed: number,
): FractionAdditionProgressTask[] {
  if (
    !moments.length ||
    new Set(moments).size !== moments.length ||
    moments.some((m) => !Number.isInteger(m) || m < 1 || m > FRACTION_ADDITION_MOMENTS.length)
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
