import {
  divisionFractionWorking,
  divisionMomentNumber,
  divisionMomentResult,
  rationalValue,
  type DivisionMomentId,
  type DivisionMomentTask,
} from "@/lib/division-moments";
import type { MultiplicationFactor } from "@/lib/multiplication-moments";
import { reduce } from "@/lib/sannolikhet";
import { formatDecimal } from "@/lib/worksheets";
import { compactMomentGridRow } from "./compact-moment-layout";
import { FractionValue } from "./SheetFractionCircles";
import { SheetHeader } from "./SheetHeader";

function Factor({
  factor,
  parentheses = false,
}: {
  factor: MultiplicationFactor;
  parentheses?: boolean;
}) {
  const negative = factor.kind === "decimal" ? factor.value < 0 : factor.numerator < 0;
  return (
    <span className="fraction-add-term">
      {negative && parentheses && "("}
      {negative && "−"}
      {factor.kind === "decimal" ? (
        formatDecimal(Math.abs(factor.value), factor.decimals)
      ) : (
        <>
          {factor.whole !== undefined && factor.whole}
          <FractionValue numerator={Math.abs(factor.numerator)} denominator={factor.denominator} />
        </>
      )}
      {negative && parentheses && ")"}
    </span>
  );
}

function Rational({ n, d, parentheses = false }: { n: number; d: number; parentheses?: boolean }) {
  return (
    <span className="fraction-add-term">
      {n < 0 && parentheses && "("}
      {n < 0 && "−"}
      {d === 1 ? Math.abs(n) : <FractionValue numerator={Math.abs(n)} denominator={d} />}
      {n < 0 && parentheses && ")"}
    </span>
  );
}

function exactDecimal(n: number, d: number) {
  let rest = d;
  let twos = 0;
  let fives = 0;
  while (rest % 2 === 0) {
    rest /= 2;
    twos++;
  }
  while (rest % 5 === 0) {
    rest /= 5;
    fives++;
  }
  if (rest !== 1) throw new Error("Resultatet har ingen ändlig decimalutveckling.");
  const places = Math.max(twos, fives);
  return `${n < 0 ? "−" : ""}${formatDecimal((Math.abs(n) * 10 ** places) / d, places)}`;
}

function rounded(n: number, d: number, places: number) {
  const scaled = Math.floor((Math.abs(n) * 10 ** places * 2 + d) / (2 * d));
  return `${n < 0 ? "−" : ""}${formatDecimal(scaled, places)}`;
}

function decimalSteps(n: number, d: number, places: number) {
  let rest = Math.abs(n) % d;
  let result = `${n < 0 ? "−" : ""}${Math.floor(Math.abs(n) / d)},`;
  for (let i = 0; i < places; i++) {
    rest *= 10;
    result += Math.floor(rest / d);
    rest %= d;
  }
  return result + (rest ? "…" : "");
}

function decimalConversion(task: DivisionMomentTask) {
  const a = rationalValue(task.dividend);
  const b = rationalValue(task.divisor);
  const result = divisionMomentResult(task);
  return `${(a.n * b.d) / a.d} ÷ ${b.n} = ${exactDecimal(result.n, result.d)}`;
}

function FractionWorking({ task }: { task: DivisionMomentTask }) {
  const a = rationalValue(task.dividend);
  const b = rationalValue(task.divisor);
  const sign = b.n < 0 ? -1 : 1;
  const [an, bd] = reduce(Math.abs(a.n), Math.abs(b.n));
  const [bn, ad] = reduce(b.d, a.d);
  const [reducedAn, reducedAd] = reduce(an, ad);
  const [reducedBn, reducedBd] = reduce(bn, bd);
  const cancellations: string[] = [];
  if (Math.abs(b.n) / bd > 1)
    cancellations.push(`${Math.abs(a.n)} och ${Math.abs(b.n)} med ${Math.abs(b.n) / bd}`);
  if (a.d / ad > 1) cancellations.push(`${b.d} och ${a.d} med ${a.d / ad}`);
  if (ad / reducedAd > 1) cancellations.push(`${an} och ${ad} med ${ad / reducedAd}`);
  if (bd / reducedBd > 1) cancellations.push(`${bn} och ${bd} med ${bd / reducedBd}`);
  const result = divisionMomentResult(task);
  return (
    <>
      <p className="fraction-working-explanation">Vänd andra talet och multiplicera.</p>
      <div className="multiplication-conversion">
        <Rational n={a.n} d={a.d} />
        <span>×</span>
        <Rational n={sign * b.d} d={Math.abs(b.n)} parentheses />
        {!cancellations.length && (
          <>
            <span>=</span>
            <Rational {...result} />
          </>
        )}
      </div>
      {cancellations.length > 0 && (
        <>
          <p className="fraction-working-explanation">Förkorta {cancellations.join("; ")}.</p>
          <div className="multiplication-conversion multiplication-conversion--reduced">
            <span>=</span>
            <Rational n={Math.sign(a.n) * reducedAn} d={reducedAd} />
            <span>×</span>
            <Rational n={sign * reducedBn} d={reducedBd} parentheses />
            <span>=</span>
            <Rational {...result} />
          </div>
        </>
      )}
    </>
  );
}

function SameDenominatorWorking({ task }: { task: DivisionMomentTask }) {
  const a = rationalValue(task.dividend);
  const b = rationalValue(task.divisor);
  if (a.d !== b.d || b.n <= 0) throw new Error("Bråken måste ha samma nämnare.");
  const result = divisionMomentResult(task);
  const reduced = result.n !== a.n || result.d !== b.n;
  return (
    <>
      <p className="fraction-working-explanation">Samma nämnare: dividera täljarna.</p>
      <div className="multiplication-conversion">
        <span>=</span>
        <Rational n={a.n} d={b.n} />
        {reduced && (
          <>
            <span>=</span>
            <Rational {...result} />
          </>
        )}
      </div>
    </>
  );
}

function DirectNumeratorWorking({ task }: { task: DivisionMomentTask }) {
  const a = rationalValue(task.dividend);
  const b = rationalValue(task.divisor);
  if (b.d !== 1 || b.n <= 0 || a.n % b.n !== 0)
    throw new Error("Täljaren måste kunna delas med heltalet.");
  const numerator = a.n / b.n;
  const result = divisionMomentResult(task);
  const reduced = result.n !== numerator || result.d !== a.d;
  return (
    <>
      <p className="fraction-working-explanation">
        Dela täljaren: {a.n} ÷ {b.n} = {numerator}.
      </p>
      <div className="multiplication-conversion">
        <span>=</span>
        <Rational n={numerator} d={a.d} />
        {reduced && (
          <>
            <span>=</span>
            <Rational {...result} />
          </>
        )}
      </div>
    </>
  );
}

function Groups({
  task,
  moment,
  answers,
}: {
  task: DivisionMomentTask;
  moment: number;
  answers: boolean;
}) {
  const a = rationalValue(task.dividend).n;
  const b = rationalValue(task.divisor).n;
  const count = a / b;
  const groups = moment === 1 ? b : count;
  const perGroup = moment === 1 ? count : b;
  return (
    <div className="division-moment-picture">
      {!answers && (
        <p>
          {moment === 1
            ? `Fördela ${a} föremål i ${b} grupper.`
            : `Dela ${a} föremål i grupper om ${b}.`}
        </p>
      )}
      {!answers && (
        <div className="division-moment-dots" aria-label={`${a} föremål`}>
          {Array.from({ length: a }, (_, i) => (
            <span className="division-moment-dot" key={i} />
          ))}
        </div>
      )}
      {(moment === 1 || answers) && (
        <div
          className="division-moment-groups"
          aria-label={
            answers
              ? `${groups} ${groups === 1 ? "grupp" : "grupper"} med ${perGroup} i varje`
              : `${groups} tomma grupper`
          }
        >
          {Array.from({ length: groups }, (_, i) => (
            <span className="division-moment-group" key={i}>
              {answers &&
                Array.from({ length: perGroup }, (_, j) => (
                  <span className="division-moment-dot" key={j} />
                ))}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

function divisionInstructions(moment: number) {
  if (moment === 1)
    return "Fördela det första talet lika i så många grupper som det andra talet anger. Hur många får varje grupp?";
  if (moment === 2)
    return "Dela det första talet i grupper med så många i varje som det andra talet anger. Hur många grupper blir det?";
  if (moment === 43) return "Beräkna minst tre decimaler. Avrunda svaret till två decimaler.";
  if (moment === 44) return "Avrunda varje svar till det antal decimaler som anges.";
  return isFractionMoment(moment)
    ? "Beräkna kvoten. Visa hur du tänker."
    : "Beräkna kvoten och skriv svaret.";
}

const isFractionMoment = (moment: number) => (moment >= 48 && moment <= 51) || moment === 54;

export function SheetDivisionMoments({
  tasks,
  moment,
  taskMoments,
  label,
  subtitleOverride,
  fractionWorking = "invert",
  answers,
  showPictures,
  compact = tasks.length === 45,
}: {
  tasks: readonly DivisionMomentTask[];
  moment: number;
  /** Uppgifternas egna moment när bladet blandar flera. */
  taskMoments?: readonly DivisionMomentId[];
  label: string;
  subtitleOverride?: string;
  fractionWorking?: "direct-numerator" | "common-denominator" | "invert";
  answers: boolean;
  showPictures: boolean;
  compact?: boolean;
}) {
  const momentIds = tasks.map((_, index) => taskMoments?.[index] ?? moment);
  const numbers = momentIds.map(divisionMomentNumber);
  const uniqueInstructions = [
    ...new Set((numbers.length ? numbers : [moment]).map(divisionInstructions)),
  ];
  const mixed = uniqueInstructions.length > 1;
  const instructions = !mixed
    ? uniqueInstructions[0]!
    : numbers.every((number) => number <= 2)
      ? "Läs texten vid varje uppgift. Ska föremålen fördelas i ett visst antal grupper eller delas i grupper med lika många i varje?"
      : `Beräkna kvoten. Visa hur du tänker.${tasks.some((task) => task.precision !== undefined) ? " Avrunda svaret där det står." : ""}`;
  return (
    <div
      className={`a4-page fraction-add-page${moment >= 1 && moment <= 12 ? " moment-large-task-font" : ""}`}
    >
      <SheetHeader
        title={answers ? "Division – Facit" : "Division"}
        subtitle={subtitleOverride ?? `${moment}. ${label}`}
        score={`av ${tasks.length}`}
      />
      <p className="fraction-add-instruction">
        {answers ? `Facit. ${instructions}` : instructions}
      </p>
      <div className={`fraction-add-grid${compact ? " multiplication-moments-grid--compact" : ""}`}>
        {tasks.map((task, index) => {
          const result = divisionMomentResult(task);
          const number = numbers[index]!;
          const working = taskMoments
            ? divisionFractionWorking(momentIds[index]!)
            : fractionWorking;
          const fractional = isFractionMoment(number);
          return (
            <section
              key={index}
              className="fraction-add-task"
              aria-label={`Uppgift ${index + 1}`}
              style={compact ? { gridRow: compactMomentGridRow(index) } : undefined}
            >
              <span className="fraction-add-number">{index + 1})</span>
              <div className="fraction-add-expression">
                <Factor factor={task.dividend} />
                <span>÷</span>
                <Factor factor={task.divisor} parentheses />
                <span>{task.precision === undefined ? "=" : "≈"}</span>
                {answers ? (
                  task.precision !== undefined ? (
                    rounded(result.n, result.d, task.precision)
                  ) : fractional ? (
                    <Rational {...result} />
                  ) : (
                    exactDecimal(result.n, result.d)
                  )
                ) : (
                  <span
                    className={`fraction-add-answer-line${number >= 1 && number <= 12 ? " division-quotient-answer-line" : ""}`}
                    aria-label="Skriv svar"
                  />
                )}
              </div>
              {(number === 44 || (mixed && number === 43)) && (
                <p className="fraction-working-explanation">
                  Avrunda till {task.precision} {task.precision === 1 ? "decimal" : "decimaler"}.
                </p>
              )}
              {answers && task.precision !== undefined && (
                <p className="fraction-working-explanation">
                  {decimalSteps(result.n, result.d, Math.max(3, task.precision + 1))} ≈{" "}
                  {rounded(result.n, result.d, task.precision)}
                </p>
              )}
              {answers && number >= 45 && number <= 47 && (
                <>
                  <p className="fraction-working-explanation">
                    Förläng båda talen så att nämnaren blir ett heltal.
                  </p>
                  <div className="multiplication-conversion">{decimalConversion(task)}</div>
                </>
              )}
              {answers && (number === 52 || number === 53) && (
                <p className="fraction-working-explanation">
                  {number === 52
                    ? "Olika tecken ger en negativ kvot."
                    : "Samma tecken ger en positiv kvot."}
                </p>
              )}
              {answers &&
                fractional &&
                (working === "common-denominator" ? (
                  <SameDenominatorWorking task={task} />
                ) : working === "direct-numerator" ? (
                  <DirectNumeratorWorking task={task} />
                ) : (
                  <FractionWorking task={task} />
                ))}
              {number <= 2 && showPictures && (
                <Groups task={task} moment={number} answers={answers} />
              )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
