import { seededRandom } from "./produktjakten";
import type { AdditionTerm, FractionAdditionProgressTask } from "./fraction-addition-progress";

export const FRACTION_SUBTRACTION_MOMENTS = [
  "Ta bort en del från en helhet med konkret bild",
  "Ta bort en del med bildstöd",
  "Subtrahera ett stambråk",
  "Båda täljarna större än ett",
  "Differensen blir noll",
  "Subtraktion från ett helt",
  "Differensen kan förkortas",
  "Större nämnare",
  "Oegentligt bråk som första term",
  "Två oegentliga bråk",
  "Tre termer med lika nämnare",
  "Upprepad subtraktion över heltalsgräns",
  "Bekanta nämnare med bildstöd",
  "Ena nämnaren är dubbelt så stor",
  "Första bråket behöver förlängas",
  "Andra bråket behöver förlängas",
  "Förlängning och förkortning",
  "Två stambråk med olika nämnare",
  "Båda bråken behöver förlängas",
  "Nämnarna har gemensam faktor",
  "Minsta gemensamma nämnare behöver beräknas",
  "Förlängning och förkortning av svaret",
  "Bråk med liten differens",
  "Stora nämnare",
  "Tre olika nämnare",
  "Tre parvis relativt prima nämnare",
  "Blandad form minus heltal",
  "Blandad form minus bråk utan växling",
  "Blandad form minus blandad form utan växling",
  "Heltal minus stambråk",
  "Heltal minus bråk med större täljare",
  "Heltal minus blandad form",
  "Växling med lika nämnare",
  "Växling och förkortning",
  "Olika nämnare utan växling",
  "En förlängning och växling",
  "Två förlängningar och växling",
  "Växling, förlängning och förkortning",
  "Oegentliga bråk och blandad form",
  "Flera termer med upprepade växlingar",
  "Negativ differens med lika nämnare",
  "Negativ differens med olika nämnare",
  "Negativt bråk minus positivt bråk",
  "Subtraktion av negativt bråk",
  "Två negativa bråk",
  "Två negativa bråk med olika nämnare",
  "Negativ blandad form",
  "Blandade representationer",
  "Negativa tal och blandade representationer",
  "Sammansatta bråk som termer",
].map((name, index) => ({ id: index + 1, name }));

export const FRACTION_SUBTRACTION_PRESETS = [
  [1, 4],
  [5, 8],
  [9, 12],
  [13, 16],
  [17, 19],
  [20, 23],
  [24, 26],
  [27, 30],
  [31, 34],
  [35, 37],
  [38, 40],
  [41, 43],
  [44, 46],
  [47, 50],
] as const;

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const int = (random: () => number, min: number, max: number) =>
  min + Math.floor(random() * (max - min + 1));
const pick = <T>(random: () => number, values: readonly T[]): T =>
  values[int(random, 0, values.length - 1)]!;
const fraction = (n: number, d: number): AdditionTerm => ({ kind: "fraction", n, d });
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
const compound = (a: number, b: number, c: number, d: number): AdditionTerm => ({
  kind: "compound",
  n: a * d,
  d: b * c,
  top: { n: a, d: b },
  bottom: { n: c, d },
});

type Pair = [number, number, number, number];
const pairCache = new Map<number, Pair[]>();
const same = [3, 4, 5, 6, 7, 8, 9, 10, 12];
const multiple: [number, number][] = [
  [2, 4],
  [2, 6],
  [3, 6],
  [3, 9],
  [4, 8],
  [4, 12],
  [5, 10],
  [6, 12],
];
const nonMultiple: [number, number][] = [
  [3, 4],
  [3, 5],
  [4, 5],
  [4, 6],
  [4, 9],
  [5, 6],
  [5, 7],
  [6, 8],
  [6, 9],
  [8, 12],
];
const shared: [number, number][] = [
  [4, 6],
  [6, 8],
  [6, 9],
  [8, 12],
  [9, 12],
];
const largeShared: [number, number][] = [
  [12, 18],
  [12, 20],
  [18, 30],
];

function pairPool(moment: number): Pair[] {
  const cached = pairCache.get(moment);
  if (cached) return cached;
  let denominators: readonly (readonly [number, number])[];
  switch (moment) {
    case 7:
    case 33:
    case 34:
      denominators = same.map((d) => [d, d]);
      break;
    case 13:
      denominators = [
        [2, 4],
        [3, 6],
        [2, 6],
      ];
      break;
    case 14:
      denominators = multiple.filter(([d, e]) => e === 2 * d);
      break;
    case 15:
      denominators = multiple.filter(([d, e]) => e >= 3 * d);
      break;
    case 16:
    case 17:
      denominators = multiple.map(([d, e]) => [e, d]);
      break;
    case 18:
      denominators = [
        [2, 3],
        [2, 5],
        [3, 4],
        [3, 5],
        [4, 5],
        [5, 7],
      ];
      break;
    case 20:
      denominators = shared;
      break;
    case 21:
    case 22:
    case 38:
      denominators = largeShared;
      break;
    case 23:
      denominators = [
        [6, 5],
        [7, 6],
        [8, 7],
        [9, 8],
      ];
      break;
    case 24:
      denominators = [
        [36, 24],
        [24, 30],
        [36, 30],
      ];
      break;
    case 35:
      denominators = [...multiple, ...nonMultiple];
      break;
    case 36:
      denominators = multiple;
      break;
    default:
      denominators = nonMultiple;
  }
  const candidates: Pair[] = [];
  for (const [d, e] of denominators) {
    const common = lcm(d, e);
    for (let a = 1; a < d; a++)
      for (let b = 1; b < e; b++) {
        const difference = a * (common / d) - b * (common / e);
        const needsBorrow = difference < 0;
        const reducedDifference = needsBorrow ? common + difference : difference;
        const canReduce = gcd(reducedDifference, common) > 1 && reducedDifference % common !== 0;
        let valid = difference > 0;
        if (moment === 13 || moment === 18) valid = valid && a === 1 && b === 1;
        if ([7, 17, 22].includes(moment)) valid = valid && canReduce;
        if (moment === 23) valid = valid && difference * 12 <= common;
        if (moment === 33 || moment === 36 || moment === 37) valid = needsBorrow;
        if (moment === 34 || moment === 38) valid = needsBorrow && canReduce;
        if ([19, 20, 21, 22, 23, 24, 35, 36, 37, 38].includes(moment))
          valid = valid && gcd(a, d) === 1 && gcd(b, e) === 1;
        if (valid) candidates.push([a, d, b, e]);
      }
  }
  if (!candidates.length) throw new Error(`Uppgiftsunderlag för S${moment} saknas.`);
  pairCache.set(moment, candidates);
  return candidates;
}

type Triple = [number, number, number, number, number, number];
const tripleCache = new Map<number, Triple[]>();
function triplePool(moment: number): Triple[] {
  const cached = tripleCache.get(moment);
  if (cached) return cached;
  const denominators =
    moment === 25
      ? [
          [6, 4, 3],
          [8, 4, 6],
          [6, 3, 4],
        ]
      : moment === 26
        ? [
            [7, 3, 5],
            [5, 2, 3],
            [7, 2, 5],
          ]
        : [
            [4, 4, 3],
            [3, 4, 6],
            [4, 6, 3],
          ];
  const candidates: Triple[] = [];
  for (const [d, e, f] of denominators) {
    if (!d || !e || !f) throw new Error("Nämnare saknas.");
    const common = lcm(lcm(d, e), f);
    for (let a = 1; a < d; a++)
      for (let b = 1; b < e; b++)
        for (let c = 1; c < f; c++) {
          const first = (a * common) / d,
            second = (b * common) / e,
            third = (c * common) / f;
          if (
            moment === 40
              ? first < second && common + first - second < third
              : first > second + third
          )
            candidates.push([a, d, b, e, c, f]);
        }
  }
  if (!candidates.length) throw new Error(`Uppgiftsunderlag för S${moment} saknas.`);
  tripleCache.set(moment, candidates);
  return candidates;
}

function makeTask(moment: number, random: () => number): FractionAdditionProgressTask {
  let terms: AdditionTerm[];
  if (moment === 1) {
    terms = [whole(1), fraction(1, 2)];
  } else if (moment === 2 || moment === 3 || moment === 4 || moment === 5 || moment === 8) {
    const d = moment === 8 ? pick(random, [16, 18, 24, 30]) : int(random, moment === 4 ? 5 : 3, 10);
    const a = int(random, moment === 4 ? 3 : 2, d - 1);
    const b =
      moment === 5
        ? a
        : moment === 2 || moment === 3
          ? 1
          : int(random, moment === 4 ? 2 : 1, a - 1);
    terms = [fraction(a, d), fraction(b, d)];
  } else if (moment === 6) {
    const d = int(random, 3, 10);
    terms = [whole(1), fraction(int(random, 1, d - 1), d)];
  } else if (moment === 9 || moment === 10) {
    const d = int(random, 4, 10),
      a = int(random, 2, moment === 9 ? d - 2 : d - 1),
      b = int(random, 1, a - 1);
    terms = [fraction(d + a, d), fraction(moment === 10 ? d + b : int(random, a + 1, d - 1), d)];
  } else if (moment === 11 || moment === 12) {
    const d = int(random, 5, 12);
    const a = int(random, 3, d - 1);
    const b = int(random, 1, moment === 11 ? a - 2 : a - 1);
    const c = moment === 11 ? int(random, 1, a - b - 1) : int(random, a - b + 1, d - 1);
    terms = [fraction(moment === 12 ? d + a : a, d), fraction(b, d), fraction(c, d)];
  } else if ([7, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24].includes(moment)) {
    const [a, d, b, e] = pick(random, pairPool(moment));
    terms = [fraction(a, d), fraction(b, e)];
  } else if (moment === 25 || moment === 26) {
    const [a, d, b, e, c, f] = pick(random, triplePool(moment));
    terms = [fraction(a, d), fraction(b, e), fraction(c, f)];
  } else if (moment >= 27 && moment <= 29) {
    const d = int(random, 3, 10),
      a = int(random, 2, d - 1),
      b = int(random, 1, a - 1);
    const w = int(random, 3, 6),
      v = int(random, 1, w - 1);
    terms = [
      mixed(w, a, d),
      moment === 27 ? whole(v) : moment === 28 ? fraction(b, d) : mixed(v, b, d),
    ];
  } else if (moment >= 30 && moment <= 32) {
    const d = int(random, 3, 10),
      w = int(random, 3, 7);
    const n = moment === 30 ? 1 : int(random, 2, d - 1);
    terms = [whole(w), moment === 32 ? mixed(int(random, 1, w - 1), n, d) : fraction(n, d)];
  } else if (moment >= 33 && moment <= 38) {
    const [a, d, b, e] = pick(random, pairPool(moment));
    terms = [mixed(int(random, 4, 7), a, d), mixed(int(random, 1, 2), b, e)];
  } else if (moment === 39) {
    const [a, d, b, e] = pick(random, pairPool(19));
    terms = [fraction(2 * d + a, d), mixed(1, b, e)];
  } else if (moment === 40) {
    const [a, d, b, e, c, f] = pick(random, triplePool(moment));
    terms = [mixed(int(random, 5, 7), a, d), mixed(1, b, e), mixed(2, c, f)];
  } else if (moment >= 41 && moment <= 46) {
    if (moment === 41 || moment === 43 || moment === 44 || moment === 45) {
      const d = int(random, 3, 10),
        a = int(random, 1, d - 2),
        b = int(random, a + 1, d - 1);
      terms =
        moment === 41
          ? [fraction(a, d), fraction(b, d)]
          : moment === 43
            ? [fraction(-a, d), fraction(b, d)]
            : moment === 44
              ? [fraction(a, d), fraction(-b, d)]
              : [fraction(-a, d), fraction(-b, d)];
    } else {
      const [a, d, b, e] = pick(random, pairPool(19));
      terms = moment === 42 ? [fraction(b, e), fraction(a, d)] : [fraction(-a, d), fraction(-b, e)];
    }
  } else if (moment === 47) {
    const [a, d, b, e] = pick(random, pairPool(19));
    terms = [mixed(int(random, 1, 3), a, d, true), mixed(int(random, 1, 3), b, e)];
  } else if (moment === 48 || moment === 49) {
    const d = int(random, 3, 9),
      n = int(random, 1, d - 1);
    terms =
      moment === 48
        ? [
            pick(random, [decimal(3, 4, "0,75"), decimal(2, 5, "0,4"), decimal(1, 2, "0,5")]),
            fraction(n, d),
          ]
        : [
            pick(random, [decimal(-5, 4, "1,25"), decimal(-3, 5, "0,6"), decimal(-3, 4, "0,75")]),
            fraction(-n, d),
          ];
  } else if (moment === 50) {
    const make = () => {
      const a = int(random, 1, 3),
        c = int(random, 1, 3);
      return compound(a, a + int(random, 1, 3), c, c + int(random, 1, 3));
    };
    terms = [make(), make()];
  } else {
    throw new Error(`Okänt subtraktionsmoment: ${moment}.`);
  }
  return { moment, terms, pictures: [1, 2, 13].includes(moment) };
}

export function fractionSubtractionProgressPageSize(
  tasks: readonly FractionAdditionProgressTask[],
): 6 | 12 {
  return tasks.every((task) => task.moment <= 8) ? 12 : 6;
}

export function makeFractionSubtractionProgressTasks(
  moments: readonly number[],
  count: number,
  seed: number,
): FractionAdditionProgressTask[] {
  if (
    !moments.length ||
    new Set(moments).size !== moments.length ||
    moments.some((m) => !Number.isInteger(m) || m < 1 || m > FRACTION_SUBTRACTION_MOMENTS.length)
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
