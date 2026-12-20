import { Fragment } from "react";
import {
  multiplicationResult,
  type MultiplicationFactor,
  type MultiplicationMomentTask,
} from "@/lib/multiplication-moments";
import { formatDecimal } from "@/lib/worksheets";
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

export function SheetMultiplicationMoments({
  tasks,
  answers,
}: {
  tasks: readonly ExpressionTask[];
  answers: boolean;
}) {
  const showGroups = tasks.some((task) => task.groups);
  return (
    <div className="a4-page fraction-add-page">
      <SheetHeader
        title={answers ? "Multiplikation – Facit" : "Multiplikation"}
        subtitle={showGroups ? "Lika stora grupper" : "Multiplikation"}
        score={`av ${tasks.length}`}
      />
      <p className="fraction-add-instruction">
        {answers
          ? "Facit."
          : showGroups
            ? "Räkna grupperna och skriv produkten."
            : "Beräkna produkten och skriv svaret."}
      </p>
      <div className="fraction-add-grid">
        {tasks.map((task, index) => (
          <section key={index} className="fraction-add-task" aria-label={`Uppgift ${index + 1}`}>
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
            {task.groups &&
              task.factors[0]?.kind === "decimal" &&
              task.factors[1]?.kind === "decimal" && (
                <div
                  aria-label={`${task.factors[0].value} grupper med ${task.factors[1].value} i varje`}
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
