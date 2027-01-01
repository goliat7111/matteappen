import { Fragment } from "react";
import {
  sumFractionTerms,
  termValue,
  picturesFit,
  compareFractions,
  type FractionAdditionTask,
} from "@/lib/fraction-addition";
import type { MatchValue } from "@/lib/para-ihop";
import { subtractFractionTerms } from "@/lib/fraction-subtraction";
import { FractionCircle, FractionRectangle } from "./SheetFractionCircles";
import { FractionAdditionAnswer, FractionAdditionTerm } from "./FractionAdditionParts";
import { FractionSumWorking } from "./FractionSumWorking";
import { SheetHeader } from "./SheetHeader";

function FractionPictures({
  value,
  graphic,
  colors,
  size,
}: {
  value: MatchValue;
  graphic: "circle" | "rectangle";
  colors: boolean;
  size: number;
}) {
  const count = Math.max(1, Math.ceil(value.n / value.d));
  const Shape = graphic === "circle" ? FractionCircle : FractionRectangle;
  return (
    <div
      className="fraction-add-pictures"
      style={{ gridTemplateColumns: `repeat(${Math.min(3, count)}, ${size}mm)` }}
    >
      {Array.from({ length: count }, (_, index) => (
        <Shape
          key={index}
          value={{ n: Math.min(value.d, Math.max(0, value.n - index * value.d)), d: value.d }}
          colors={colors}
          shaded
        />
      ))}
    </div>
  );
}

export function SheetFractionAddition({
  tasks,
  answers,
  colors,
  showPictures,
  op = "add",
  offset = 0,
  showWorking = false,
  subtitleOverride,
}: {
  tasks: readonly FractionAdditionTask[];
  answers: boolean;
  colors: boolean;
  showPictures: boolean;
  op?: "add" | "sub";
  offset?: number;
  showWorking?: boolean;
  subtitleOverride?: string;
}) {
  const hasComparisons = tasks.some((task) => task.kind === "comparison");
  const hasAdditions = tasks.some(
    (task) => task.kind === "addition" || task.kind === "subtraction",
  );
  const hasOrdering = tasks.some((task) => task.kind === "ordering");
  const verb = op === "sub" ? "Subtrahera" : "Addera";
  const title = hasOrdering
    ? hasAdditions || hasComparisons
      ? "Bråkuppgifter"
      : "Sortera bråk"
    : hasComparisons
      ? hasAdditions
        ? `${verb} och jämför bråk`
        : "Jämför bråk"
      : `${verb} bråk`;
  return (
    <div className="a4-page fraction-add-page">
      <SheetHeader
        title={answers ? `${title} – Facit` : title}
        subtitle={
          subtitleOverride ??
          (hasOrdering
            ? "Bråk"
            : hasComparisons
              ? hasAdditions
                ? "Bråk"
                : "Jämförelse av bråk"
              : op === "sub"
                ? "Subtraktion av bråk"
                : "Addition av bråk")
        }
        score={`av ${tasks.length}`}
      />
      <p className="fraction-add-instruction">
        {answers
          ? (hasComparisons || hasOrdering) && !hasAdditions
            ? "Facit."
            : "Facit med förkortade svar."
          : hasOrdering
            ? hasComparisons || hasAdditions
              ? `${verb}, jämför eller sortera bråken enligt uppgiften.`
              : "Sortera bråken från minst till störst."
            : hasComparisons
              ? hasAdditions
                ? `${verb} bråken eller skriv <, > eller = mellan dem.`
                : "Skriv <, > eller = mellan bråken."
              : op === "sub"
                ? "Subtrahera bråken och skriv svaret."
                : "Addera bråken och svara i blandad form."}
      </p>
      <div className="fraction-add-grid">
        {tasks.map((task, index) => {
          const graphic = task.graphic === "none" ? "rectangle" : task.graphic;
          const values = task.terms.map(termValue);
          const answerValue =
            task.kind === "subtraction"
              ? subtractFractionTerms(task.terms)
              : task.kind === "addition"
                ? sumFractionTerms(task.terms)
                : null;
          const count = Math.max(1, ...values.map((value) => Math.ceil(value.n / value.d)));
          const columns = Math.min(3, count);
          const rows = Math.ceil(count / columns);
          const groupWidth = (54 - (task.terms.length - 1) * 4) / task.terms.length;
          const size = Math.min(
            18,
            (groupWidth - (columns - 1) * 0.5) / columns,
            ((answers && showWorking ? 15 : 23) - (rows - 1) * 0.5) / rows,
          );
          const number = offset + index + 1;
          const terms = task.terms.map((term, termIndex) => (
            <Fragment key={termIndex}>
              {termIndex > 0 &&
                (task.kind === "comparison" ? (
                  <span
                    className={`fraction-add-comparison${answers ? "" : " fraction-add-comparison--blank"}`}
                    aria-label={answers ? "Jämförelsens svar" : "Skriv jämförelsetecken"}
                  >
                    {answers ? compareFractions(values[0]!, values[1]!) : null}
                  </span>
                ) : task.kind === "ordering" ? (
                  <span>,</span>
                ) : (
                  <span>{task.kind === "subtraction" ? "−" : "+"}</span>
                ))}
              <FractionAdditionTerm term={term} />
            </Fragment>
          ));
          return (
            <section
              key={number}
              className={`fraction-add-task${answers && showWorking ? " fraction-add-task--working" : ""}`}
              aria-label={`Uppgift ${number}`}
            >
              <span className="fraction-add-number">{number})</span>
              {task.kind === "ordering" && (
                <div className="fraction-add-ordering-label">Sortera från minst till störst</div>
              )}
              <div
                className={`fraction-add-expression${task.terms.length === 3 ? " fraction-add-expression--three" : ""}`}
              >
                {task.kind === "addition" ? (
                  <span
                    className="fraction-add-operands"
                    style={{
                      gridTemplateColumns: `${"minmax(0, 1fr) auto ".repeat(task.terms.length - 1)}minmax(0, 1fr)`,
                    }}
                  >
                    {terms}
                  </span>
                ) : (
                  terms
                )}
                {!answers && (task.kind === "addition" || task.kind === "subtraction") && (
                  <>
                    <span>=</span>
                    <span className="fraction-add-mixed-answer" aria-label="Skriv svar">
                      <span className="fraction-add-answer-line" />
                    </span>
                  </>
                )}
              </div>
              {answers &&
                showWorking &&
                (task.kind === "addition" || task.kind === "subtraction") && (
                  <FractionSumWorking
                    values={values}
                    op={task.kind === "subtraction" ? "sub" : "add"}
                  />
                )}
              {answers && (task.kind === "addition" || task.kind === "subtraction") && (
                <div className="fraction-add-expression fraction-add-expression--answer">
                  <span>=</span>
                  <FractionAdditionAnswer
                    value={
                      task.kind === "subtraction"
                        ? subtractFractionTerms(task.terms)
                        : sumFractionTerms(task.terms)
                    }
                  />
                </div>
              )}
              {task.kind === "ordering" && (
                <div className="fraction-add-expression fraction-add-expression--three fraction-add-expression--answer">
                  {answers
                    ? [...task.terms]
                        .sort((a, b) => {
                          const left = termValue(a);
                          const right = termValue(b);
                          return left.n * right.d - right.n * left.d;
                        })
                        .map((term, termIndex, sorted) => (
                          <Fragment key={termIndex}>
                            {termIndex > 0 && (
                              <span>
                                {compareFractions(
                                  termValue(sorted[termIndex - 1]!),
                                  termValue(term),
                                )}
                              </span>
                            )}
                            <FractionAdditionTerm term={term} />
                          </Fragment>
                        ))
                    : Array.from({ length: 3 }, (_, termIndex) => (
                        <Fragment key={termIndex}>
                          {termIndex > 0 && <span>,</span>}
                          <span
                            className="fraction-add-answer-line"
                            aria-label={`Skriv bråk ${termIndex + 1}`}
                          />
                        </Fragment>
                      ))}
                </div>
              )}
              {showPictures &&
                task.level !== 5 &&
                picturesFit(task) &&
                (!answers ||
                  !answerValue ||
                  Math.ceil(Math.abs(answerValue.n) / answerValue.d) <= 48) && (
                  <div
                    className="fraction-add-graphics"
                    style={
                      {
                        "--fraction-picture-size": `${size}mm`,
                        gridTemplateColumns: `${"minmax(0, 1fr) auto ".repeat(task.terms.length - 1)}minmax(0, 1fr)`,
                      } as React.CSSProperties
                    }
                  >
                    {values.map((value, termIndex) => (
                      <Fragment key={termIndex}>
                        {termIndex > 0 && (
                          <span aria-hidden="true">
                            {task.kind === "addition"
                              ? "+"
                              : task.kind === "subtraction"
                                ? "−"
                                : ""}
                          </span>
                        )}
                        <FractionPictures
                          value={value}
                          graphic={graphic}
                          colors={colors}
                          size={size}
                        />
                      </Fragment>
                    ))}
                  </div>
                )}
              {answers &&
                showPictures &&
                task.level !== 5 &&
                picturesFit(task) &&
                answerValue &&
                Math.ceil(Math.abs(answerValue.n) / answerValue.d) <= 48 && (
                  <div className="fraction-add-result-picture">
                    <span aria-hidden="true">=</span>
                    {answerValue.n < 0 && <span aria-label="Negativt resultat">−</span>}
                    <FractionPictures
                      value={{ n: Math.abs(answerValue.n), d: answerValue.d }}
                      graphic={graphic}
                      colors={colors}
                      size={size}
                    />
                  </div>
                )}
            </section>
          );
        })}
      </div>
    </div>
  );
}
