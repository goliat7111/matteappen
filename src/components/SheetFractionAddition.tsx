import { Fragment } from "react";
import {
  sumFractionTerms,
  termValue,
  picturesFit,
  compareFractions,
  type FractionAdditionTask,
  type FractionTerm,
} from "@/lib/fraction-addition";
import type { MatchValue } from "@/lib/para-ihop";
import { FractionCircle, FractionRectangle, FractionValue } from "./SheetFractionCircles";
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

function Term({ term }: { term: FractionTerm }) {
  return (
    <span className="fraction-add-term">
      {term.kind !== "fraction" && <span>{term.whole}</span>}
      {term.kind !== "whole" && <FractionValue numerator={term.n} denominator={term.d} />}
    </span>
  );
}

function Answer({ value }: { value: MatchValue }) {
  const whole = Math.floor(value.n / value.d);
  const remainder = value.n % value.d;
  if (value.d === 1) return <span>{value.n}</span>;
  return (
    <>
      <FractionValue numerator={value.n} denominator={value.d} />
      {whole > 0 && remainder > 0 && (
        <>
          <span>=</span>
          <span className="fraction-add-term">
            <span>{whole}</span>
            <FractionValue numerator={remainder} denominator={value.d} />
          </span>
        </>
      )}
    </>
  );
}

export function SheetFractionAddition({
  tasks,
  answers,
  colors,
  showPictures,
  offset = 0,
}: {
  tasks: readonly FractionAdditionTask[];
  answers: boolean;
  colors: boolean;
  showPictures: boolean;
  offset?: number;
}) {
  const hasComparisons = tasks.some((task) => task.kind === "comparison");
  const hasAdditions = tasks.some((task) => task.kind === "addition");
  const hasOrdering = tasks.some((task) => task.kind === "ordering");
  const title = hasOrdering
    ? hasAdditions || hasComparisons
      ? "Bråkuppgifter"
      : "Sortera bråk"
    : hasComparisons
      ? hasAdditions
        ? "Addera och jämför bråk"
        : "Jämför bråk"
      : "Addera bråk";
  return (
    <div className="a4-page fraction-add-page">
      <SheetHeader
        title={answers ? `${title} – Facit` : title}
        subtitle={
          hasOrdering
            ? "Bråk"
            : hasComparisons
              ? hasAdditions
                ? "Bråk"
                : "Jämförelse av bråk"
              : "Addition av bråk"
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
              ? "Addera, jämför eller sortera bråken enligt uppgiften."
              : "Sortera bråken från minst till störst."
            : hasComparisons
              ? hasAdditions
                ? "Addera bråken eller skriv <, > eller = mellan dem."
                : "Skriv <, > eller = mellan bråken."
              : "Addera bråken och skriv svaret."}
      </p>
      <div className="fraction-add-grid">
        {tasks.map((task, index) => {
          const graphic = task.graphic === "none" ? "rectangle" : task.graphic;
          const values = task.terms.map(termValue);
          const count = Math.max(1, ...values.map((value) => Math.ceil(value.n / value.d)));
          const columns = Math.min(3, count);
          const rows = Math.ceil(count / columns);
          const groupWidth = (54 - (task.terms.length - 1) * 4) / task.terms.length;
          const size = Math.min(
            18,
            (groupWidth - (columns - 1) * 0.5) / columns,
            (23 - (rows - 1) * 0.5) / rows,
          );
          const number = offset + index + 1;
          return (
            <section key={number} className="fraction-add-task" aria-label={`Uppgift ${number}`}>
              <span className="fraction-add-number">{number})</span>
              {task.kind === "ordering" && (
                <div className="fraction-add-ordering-label">Sortera från minst till störst</div>
              )}
              <div
                className={`fraction-add-expression${task.terms.length === 3 ? " fraction-add-expression--three" : ""}`}
              >
                {task.terms.map((term, termIndex) => (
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
                        <span>+</span>
                      ))}
                    <Term term={term} />
                  </Fragment>
                ))}
                {!answers && task.kind === "addition" && (
                  <>
                    <span>=</span>
                    <span className="fraction-add-answer-line" aria-label="Skriv svar" />
                  </>
                )}
              </div>
              {answers && task.kind === "addition" && (
                <div className="fraction-add-expression fraction-add-expression--answer">
                  <span>=</span>
                  <Answer value={sumFractionTerms(task.terms)} />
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
                            <Term term={term} />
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
              {showPictures && task.level !== 5 && picturesFit(task) && (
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
                        <span aria-hidden="true">{task.kind === "addition" ? "+" : ""}</span>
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
            </section>
          );
        })}
      </div>
    </div>
  );
}
