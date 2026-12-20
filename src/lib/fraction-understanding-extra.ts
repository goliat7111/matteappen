export const EXTRA_FRACTION_MOMENTS = [
  { id: "B07", name: "Läsa och skriva enkla bråk" },
  { id: "B08", name: "Förstå täljaren" },
  { id: "B09", name: "Förstå nämnaren" },
  { id: "B10", name: "Jämföra stambråk" },
  { id: "B11", name: "Jämföra bråk med lika nämnare" },
  { id: "B12", name: "Jämföra bråk med lika täljare" },
  { id: "B13", name: "Placera bråk på tallinjen 0–1" },
  { id: "B14", name: "Identifiera ett helt" },
  { id: "B15", name: "Identifiera likvärdiga bråk" },
  { id: "B16", name: "Förlänga bråk" },
  { id: "B17", name: "Förkorta bråk" },
  { id: "B18", name: "Förkorta till enklaste form" },
  { id: "B19", name: "Bråk större än ett" },
  { id: "B20", name: "Omvandla till blandad form" },
  { id: "B21", name: "Omvandla från blandad form" },
  { id: "B22", name: "Placera bråk över 1 på tallinjen" },
  { id: "B23", name: "Jämföra med 0, en halv och 1" },
  { id: "B24", name: "Jämföra bråk med olika nämnare" },
  { id: "B25", name: "Bestämma en gemensam nämnare" },
  { id: "B26", name: "Bestämma minsta gemensamma nämnaren" },
  { id: "B27", name: "Samband mellan bråk och division" },
  { id: "B28", name: "Bråk och decimalform" },
  { id: "B29", name: "Bråk och procent" },
  { id: "B30", name: "Negativa bråk på tallinjen" },
  { id: "B31", name: "Ett bråk mellan två bråk" },
  { id: "B32", name: "Flera bråk mellan två bråk" },
  { id: "B33", name: "Periodiska decimalutvecklingar" },
  { id: "B34", name: "Omvandla periodiska decimaltal" },
  { id: "B35", name: "Generalisera rationella tal" },
] as const;

export type ExtraFractionMoment = (typeof EXTRA_FRACTION_MOMENTS)[number]["id"];

type ExtraBase = { moment: ExtraFractionMoment; question: string; answer: string };
export type ExtraFractionTask =
  | (ExtraBase & { kind: "written" })
  | (ExtraBase & { kind: "bar"; numerator: number; denominator: number })
  | (ExtraBase & {
      kind: "numberline";
      start: number;
      end: number;
      numerator: number;
      denominator: number;
    });

const gcd = (a: number, b: number): number => (b === 0 ? Math.abs(a) : gcd(b, a % b));
const lcm = (a: number, b: number) => (a * b) / gcd(a, b);
const fraction = (n: number, d: number) => `${n}/${d}`;
const reduced = (n: number, d: number) => {
  const factor = gcd(n, d);
  return d / factor === 1 ? `${n / factor}` : fraction(n / factor, d / factor);
};
const randomInt = (random: () => number, min: number, max: number) =>
  min + Math.floor(random() * (max - min + 1));
const written = (
  moment: ExtraFractionMoment,
  question: string,
  answer: string,
): ExtraFractionTask => ({ kind: "written", moment, question, answer });
const line = (
  moment: ExtraFractionMoment,
  numerator: number,
  denominator: number,
  start: number,
  end: number,
): ExtraFractionTask => ({
  kind: "numberline",
  moment,
  question: `Markera ${fraction(numerator, denominator)} på tallinjen.`,
  answer: fraction(numerator, denominator),
  numerator,
  denominator,
  start,
  end,
});

export function makeExtraFractionTask(
  moment: ExtraFractionMoment,
  random: () => number,
): ExtraFractionTask {
  const d = randomInt(random, 3, 8);
  const n = randomInt(random, 1, d - 1);
  const factor = randomInt(random, 2, 4);
  const whole = randomInt(random, 1, 3);
  const pairs = [
    { f: "1/2", decimal: "0,5", percent: "50" },
    { f: "1/4", decimal: "0,25", percent: "25" },
    { f: "3/4", decimal: "0,75", percent: "75" },
    { f: "1/5", decimal: "0,2", percent: "20" },
    { f: "2/5", decimal: "0,4", percent: "40" },
    { f: "3/5", decimal: "0,6", percent: "60" },
  ] as const;
  const pair = pairs[randomInt(random, 0, pairs.length - 1)]!;

  switch (moment) {
    case "B07": {
      const options = [
        ["en halv", "1/2"],
        ["en tredjedel", "1/3"],
        ["en fjärdedel", "1/4"],
      ] as const;
      const [name, value] = options[randomInt(random, 0, options.length - 1)]!;
      return written(moment, `Skriv ${name} med siffror i bråkform.`, value);
    }
    case "B08":
      return {
        kind: "bar",
        moment,
        question: `Färglägg ${fraction(n, d)} av rektangeln.`,
        answer: `${n} av ${d} lika stora delar.`,
        numerator: n,
        denominator: d,
      };
    case "B09":
      return written(
        moment,
        `Vad berättar nämnaren ${d} i ${fraction(n, d)}?`,
        `Helheten är delad i ${d} lika stora delar.`,
      );
    case "B10": {
      const other = d + randomInt(random, 1, 3);
      const reverse = random() < 0.5;
      return written(
        moment,
        `Sätt <, > eller =: 1/${reverse ? other : d} ___ 1/${reverse ? d : other}`,
        reverse ? "<" : ">",
      );
    }
    case "B11": {
      const other = n === d - 1 ? n - 1 : n + 1;
      const reverse = random() < 0.5;
      const left = reverse ? other : n;
      const right = reverse ? n : other;
      return written(
        moment,
        `Sätt <, > eller =: ${left}/${d} ___ ${right}/${d}`,
        left < right ? "<" : ">",
      );
    }
    case "B12": {
      const other = d + randomInt(random, 1, 3);
      const reverse = random() < 0.5;
      return written(
        moment,
        `Sätt <, > eller =: ${n}/${reverse ? other : d} ___ ${n}/${reverse ? d : other}`,
        reverse ? "<" : ">",
      );
    }
    case "B13":
      return line(moment, n, d, 0, 1);
    case "B14":
      return written(moment, `Skriv talet: ${d}/${d} = ___`, "1");
    case "B15": {
      const options = [`${2 * n - 1}/${2 * d}`, `${2 * n}/${2 * d}`, `${2 * n + 1}/${2 * d}`];
      const offset = randomInt(random, 0, 2);
      const ordered = [...options.slice(offset), ...options.slice(0, offset)];
      return written(
        moment,
        `Vilket är lika mycket som ${n}/${d}: ${ordered[0]}, ${ordered[1]} eller ${ordered[2]}?`,
        `${2 * n}/${2 * d}`,
      );
    }
    case "B16":
      return written(moment, `Förläng: ${n}/${d} = ___/${d * factor}`, `${n * factor}`);
    case "B17":
      return written(moment, `Förkorta: ${n * factor}/${d * factor} = ___/${d}`, `${n}`);
    case "B18":
      return written(
        moment,
        `Förkorta ${n * factor}/${d * factor} så långt det går.`,
        reduced(n, d),
      );
    case "B19": {
      const numerator = randomInt(random, 1, 2 * d);
      const answer =
        numerator < d
          ? "Mindre än ett helt."
          : numerator > d
            ? "Större än ett helt."
            : "Lika med ett helt.";
      return written(
        moment,
        `Är ${numerator}/${d} mindre än, lika med eller större än ett helt?`,
        answer,
      );
    }
    case "B20":
      return written(
        moment,
        `Skriv ${whole * d + n}/${d} i blandad form.`,
        `${whole} ${reduced(n, d)}`,
      );
    case "B21":
      return written(moment, `Skriv ${whole} ${n}/${d} i bråkform.`, `${whole * d + n}/${d}`);
    case "B22":
      return line(moment, d + n, d, 0, 2);
    case "B23": {
      const references = [
        { n: 0, d: 1, label: "0" },
        { n: 1, d: 2, label: "1/2" },
        { n: 1, d: 1, label: "1" },
      ];
      const reference = references[randomInt(random, 0, references.length - 1)]!;
      const numerator = randomInt(random, 0, 2 * d);
      const comparison =
        numerator * reference.d < reference.n * d
          ? "<"
          : numerator * reference.d > reference.n * d
            ? ">"
            : "=";
      return written(
        moment,
        `Sätt <, > eller =: ${numerator}/${d} ___ ${reference.label}`,
        comparison,
      );
    }
    case "B24": {
      const otherD = d + 1;
      const otherN = randomInt(random, 1, otherD - 1);
      const comparison = n * otherD < otherN * d ? "<" : n * otherD > otherN * d ? ">" : "=";
      return written(moment, `Sätt <, > eller =: ${n}/${d} ___ ${otherN}/${otherD}`, comparison);
    }
    case "B25":
    case "B26": {
      const other = d + randomInt(random, 1, 3);
      return written(
        moment,
        `Ange ${moment === "B26" ? "den minsta gemensamma nämnaren" : "en gemensam nämnare"} för 1/${d} och 1/${other}.`,
        `${moment === "B25" ? "Exempel: " : ""}${lcm(d, other)}`,
      );
    }
    case "B27":
      return written(moment, `Skriv ${n}/${d} som en division.`, `${n} ÷ ${d}`);
    case "B28":
      return written(moment, `Skriv ${pair.f} i decimalform.`, pair.decimal);
    case "B29":
      return written(moment, `Skriv ${pair.f} i procentform.`, `${pair.percent} %`);
    case "B30":
      return line(moment, -n, d, -1, 1);
    case "B31": {
      const low = d + 1;
      return written(
        moment,
        `Ange ett bråk mellan 1/${low} och 1/${d}.`,
        `Exempel: ${fraction(2 * d + 1, 2 * d * low)}`,
      );
    }
    case "B32": {
      const denominator = 6 * d * (d + 1);
      const answers = Array.from({ length: 5 }, (_, i) => fraction(6 * d + i + 1, denominator));
      return written(
        moment,
        `Ange fem bråk mellan 1/${d + 1} och 1/${d}.`,
        `Exempel: ${answers.join(", ")}`,
      );
    }
    case "B33": {
      const numerator = randomInt(random, 1, 2);
      return written(
        moment,
        `Skriv ${numerator}/3 som ett periodiskt decimaltal.`,
        numerator === 1 ? "0,333…" : "0,666…",
      );
    }
    case "B34": {
      const numerator = randomInt(random, 1, 10);
      const period = String(numerator * 9).padStart(2, "0");
      return written(moment, `Skriv 0,${period}${period}${period}… i bråkform.`, `${numerator}/11`);
    }
    case "B35": {
      const prompts = [
        [
          "Förklara varför det finns ett rationellt tal mellan två olika rationella tal.",
          "Exempel: Medelvärdet (a + b)/2 är rationellt och ligger mellan a och b.",
        ],
        [
          "Visa att medelvärdet av två rationella tal a < b ligger mellan dem.",
          "Exempel: a < (a + b)/2 < b. Medelvärdet är rationellt.",
        ],
        [
          "Förklara varför det finns oändligt många rationella tal mellan två olika rationella tal.",
          "Exempel: Bilda medelvärdet och upprepa mellan det nya talet och den ena gränsen.",
        ],
      ] as const;
      const [question, answer] = prompts[randomInt(random, 0, prompts.length - 1)]!;
      return written(moment, question, answer);
    }
  }
}
