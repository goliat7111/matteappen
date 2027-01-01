import { Fragment } from "react";
import {
  multiplicationResult,
  type MultiplicationFactor,
  type MultiplicationMomentTask,
} from "@/lib/multiplication-moments";
import { reduce } from "@/lib/sannolikhet";
import { formatDecimal } from "@/lib/worksheets";
import { compactMomentGridRow } from "./compact-moment-layout";
import { FractionValue } from "./SheetFractionCircles";
import { SheetHeader } from "./SheetHeader";

type ExpressionTask = Extract<MultiplicationMomentTask, { kind: "expression" }>;

function Factor({ factor, parentheses }: { factor: MultiplicationFactor; parentheses: boolean }) {
  const value = factor.kind === "decimal" ? factor.value : factor.numerator;
  const negative = value < 0;
  return (
    <span className="fraction-add-term">
      {negative && parentheses && <span>(</span>}
      {negative && <span>−</span>}
      {factor.kind === "decimal" ? (
        <span>{formatDecimal(Math.abs(value), factor.decimals)}</span>
      ) : (
        <>
          {factor.whole !== undefined && <span>{factor.whole}</span>}
          <FractionValue numerator={Math.abs(value)} denominator={factor.denominator} />
        </>
      )}
      {negative && parentheses && <span>)</span>}
    </span>
  );
}

function Answer({ factors }: { factors: readonly MultiplicationFactor[] }) {
  const result = multiplicationResult(factors);
  if (factors.every((factor) => factor.kind === "decimal")) {
    const decimals = factors.reduce(
      (sum, factor) => sum + (factor.kind === "decimal" ? factor.decimals : 0),
      0,
    );
    const scaled = result.n * (10 ** decimals / result.d);
    return (
      <span>
        {scaled < 0 ? "−" : ""}
        {formatDecimal(Math.abs(scaled), decimals)}
      </span>
    );
  }
  if (result.d === 1)
    return (
      <span>
        {result.n < 0 ? "−" : ""}
        {Math.abs(result.n)}
      </span>
    );
  return (
    <span className="fraction-add-term">
      {result.n < 0 && <span>−</span>}
      <FractionValue numerator={Math.abs(result.n)} denominator={result.d} />
    </span>
  );
}

function WorkingFraction({
  numerator,
  denominator,
  parentheses = false,
}: {
  numerator: number;
  denominator: number;
  parentheses?: boolean;
}) {
  const negative = numerator < 0;
  return (
    <span className="fraction-add-term">
      {negative && parentheses && <span>(</span>}
      {negative && <span>−</span>}
      <FractionValue numerator={Math.abs(numerator)} denominator={denominator} />
      {negative && parentheses && <span>)</span>}
    </span>
  );
}

function ConversionAnswers({ factors }: { factors: readonly MultiplicationFactor[] }) {
  const [first, second] = factors;
  if (factors.length !== 2 || !first || !second)
    throw new Error("Bråkmultiplikation kräver två faktorer.");
  const rational = (factor: MultiplicationFactor) =>
    factor.kind === "decimal"
      ? { n: factor.value, d: 10 ** factor.decimals }
      : { n: (factor.whole ?? 0) * factor.denominator + factor.numerator, d: factor.denominator };
  const firstValue = rational(first);
  const secondValue = rational(second);
  const a = Math.abs(firstValue.n);
  const b = Math.abs(secondValue.n);
  const [aCross, secondCrossDenominator] = reduce(a, secondValue.d);
  const [bCross, firstCrossDenominator] = reduce(b, firstValue.d);
  const [aReduced, firstReducedDenominator] = reduce(aCross, firstCrossDenominator);
  const [bReduced, secondReducedDenominator] = reduce(bCross, secondCrossDenominator);
  const cancellations: string[] = [];
  const crossA = secondValue.d / secondCrossDenominator;
  const crossB = firstValue.d / firstCrossDenominator;
  const withinA = firstCrossDenominator / firstReducedDenominator;
  const withinB = secondCrossDenominator / secondReducedDenominator;
  if (crossA > 1) cancellations.push(`${a} och ${secondValue.d} med ${crossA}`);
  if (crossB > 1) cancellations.push(`${b} och ${firstValue.d} med ${crossB}`);
  if (withinA > 1) cancellations.push(`${aCross} och ${firstCrossDenominator} med ${withinA}`);
  if (withinB > 1) cancellations.push(`${bCross} och ${secondCrossDenominator} med ${withinB}`);
  const canReduce = cancellations.length > 0;
  const result = multiplicationResult(factors);
  const signA = firstValue.n < 0 ? -1 : 1;
  const signB = secondValue.n < 0 ? -1 : 1;
  return (
    <>
      <div className="multiplication-conversion">
        <WorkingFraction numerator={firstValue.n} denominator={firstValue.d} />
        <span>×</span>
        <WorkingFraction numerator={secondValue.n} denominator={secondValue.d} parentheses />
        {!canReduce && (
          <>
            <span>=</span>
            <WorkingFraction numerator={result.n} denominator={result.d} />
          </>
        )}
      </div>
      {canReduce && (
        <>
          <p className="multiplication-conversion-explanation">
            Förkorta {cancellations.join("; ")}.
          </p>
          <div className="multiplication-conversion multiplication-conversion--reduced">
            <span>=</span>
            <WorkingFraction numerator={signA * aReduced} denominator={firstReducedDenominator} />
            <span>×</span>
            <WorkingFraction
              numerator={signB * bReduced}
              denominator={secondReducedDenominator}
              parentheses
            />
            <span>=</span>
            <WorkingFraction numerator={result.n} denominator={result.d} />
          </div>
        </>
      )}
    </>
  );
}

export function SheetMultiplicationMoments({
  tasks,
  answers,
  showPictures = true,
  compact = false,
  showConversion = false,
  showFractionWorking = showConversion,
  moment,
}: {
  tasks: readonly ExpressionTask[];
  answers: boolean;
  showPictures?: boolean;
  compact?: boolean;
  showConversion?: boolean;
  showFractionWorking?: boolean;
  moment?: number;
}) {
  const showGroups = tasks.some((task) => task.groups);
  return (
    <div
      className={`a4-page fraction-add-page${moment !== undefined && moment >= 1 && moment <= 12 ? " moment-large-task-font" : ""}`}
    >
      <SheetHeader
        title={answers ? "Multiplikation – Facit" : "Multiplikation"}
        subtitle={showGroups ? "Lika stora grupper" : "Multiplikation"}
        score={`av ${tasks.length}`}
      />
      <p className="fraction-add-instruction">
        {answers
          ? "Facit."
          : showGroups && showPictures
            ? "Räkna grupperna och skriv produkten."
            : showConversion
              ? "Omvandla de blandade talen till bråkform och beräkna produkten."
              : "Beräkna produkten och skriv svaret."}
      </p>
      <div className={`fraction-add-grid${compact ? " multiplication-moments-grid--compact" : ""}`}>
        {tasks.map((task, index) => (
          <section
            key={index}
            className="fraction-add-task"
            aria-label={`Uppgift ${index + 1}`}
            style={compact ? { gridRow: compactMomentGridRow(index) } : undefined}
          >
            <span className="fraction-add-number">{index + 1})</span>
            <div className="fraction-add-expression">
              {task.factors.map((factor, i) => (
                <Fragment key={i}>
                  {i > 0 && <span>×</span>}
                  <Factor factor={factor} parentheses={i > 0} />
                </Fragment>
              ))}
              <span>=</span>
              {answers ? (
                <Answer factors={task.factors} />
              ) : (
                <span className="fraction-add-answer-line" aria-label="Skriv svar" />
              )}
            </div>
            {showFractionWorking && answers && <ConversionAnswers factors={task.factors} />}
            {showConversion && !answers && (
              <div className="multiplication-conversion">
                <span
                  className="multiplication-conversion-fraction"
                  role="img"
                  aria-label="Skriv första talet i bråkform"
                />
                <span aria-hidden="true">×</span>
                <span
                  className="multiplication-conversion-fraction"
                  role="img"
                  aria-label="Skriv andra talet i bråkform"
                />
                <span aria-hidden="true">=</span>
                <span
                  className="multiplication-conversion-fraction"
                  role="img"
                  aria-label="Skriv produkten i bråkform"
                />
              </div>
            )}
            {showPictures &&
              task.groups &&
              task.factors[0]?.kind === "decimal" &&
              task.factors[1]?.kind === "decimal" && (
                <div
                  aria-label={`${task.factors[0].value} ${task.factors[0].value === 1 ? "grupp" : "grupper"} med ${task.factors[1].value} i varje`}
                  style={{
                    display: "flex",
                    flexWrap: "wrap",
                    justifyContent: "center",
                    gap: "1mm",
                    marginTop: "2mm",
                  }}
                >
                  {Array.from({ length: task.factors[0].value }, (_, group) => (
                    <span
                      key={group}
                      style={{
                        border: "1px solid black",
                        borderRadius: "2mm",
                        padding: "1mm",
                        display: "flex",
                        gap: "0.5mm",
                      }}
                    >
                      {Array.from(
                        {
                          length: task.factors[1]!.kind === "decimal" ? task.factors[1]!.value : 0,
                        },
                        (_, dot) => (
                          <span
                            key={dot}
                            style={{
                              width: "1.5mm",
                              height: "1.5mm",
                              background: "black",
                              borderRadius: "50%",
                            }}
                          />
                        ),
                      )}
                    </span>
                  ))}
                </div>
              )}
          </section>
        ))}
      </div>
    </div>
  );
}
