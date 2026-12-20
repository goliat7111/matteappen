import { Fragment } from "react";
import { SheetHeader } from "@/components/SheetHeader";
import { FractionValue } from "@/components/SheetFractionCircles";
import { FractionSumWorking } from "@/components/FractionSumWorking";
import { fractionMultiplicationProduct } from "@/lib/fraction-multiplication-progress";
import {
  fractionProgressResult,
  type AdditionTerm,
  type FractionAdditionProgressTask,
} from "@/lib/fraction-addition-progress";

function DisplayTerm({ term, parentheses }: { term: AdditionTerm; parentheses: boolean }) {
  if (term.kind === "power") {
    return (
      <span className="fraction-progress-term fraction-progress-power">
        (
        <span>
          {term.base.n < 0 && "−"}
          <FractionValue numerator={Math.abs(term.base.n)} denominator={term.base.d} />
        </span>
        )<sup>{term.exponent < 0 ? `−${Math.abs(term.exponent)}` : term.exponent}</sup>
      </span>
    );
  }
  const negative = term.n < 0;
  return (
    <span className="fraction-progress-term">
      {negative && parentheses && "("}
      {negative && "−"}
      {term.kind === "whole" ? (
        Math.abs(term.n)
      ) : term.kind === "mixed" ? (
        <>
          {term.whole}
          <FractionValue numerator={term.part} denominator={term.d} />
        </>
      ) : term.kind === "decimal" || term.kind === "percent" ? (
        term.text
      ) : term.kind === "compound" ? (
        <span className="fraction-progress-compound">
          <span>
            <FractionValue numerator={term.top.n} denominator={term.top.d} />
          </span>
          <span>
            <FractionValue numerator={term.bottom.n} denominator={term.bottom.d} />
          </span>
        </span>
      ) : (
        <FractionValue numerator={Math.abs(term.n)} denominator={term.d} />
      )}
      {negative && parentheses && ")"}
    </span>
  );
}

function FractionBar({ term }: { term: AdditionTerm }) {
  const width = 90 / term.d;
  return (
    <svg
      viewBox="0 0 100 22"
      role="img"
      aria-label={`${term.n} av ${term.d} lika delar är markerade`}
    >
      <rect x="5" y="2" width={(90 * term.n) / term.d} height="18" fill="#bbb" />
      <rect x="5" y="2" width="90" height="18" fill="none" stroke="black" strokeWidth="1.5" />
      {Array.from({ length: term.d - 1 }, (_, index) => (
        <line
          key={index}
          x1={5 + width * (index + 1)}
          y1="2"
          x2={5 + width * (index + 1)}
          y2="20"
          stroke="black"
          strokeWidth="1"
        />
      ))}
    </svg>
  );
}

function SubtractionBar({ terms }: { terms: AdditionTerm[] }) {
  const [first, second] = terms;
  if (!first || !second) throw new Error("Bildstöd kräver två termer.");
  let common = first.d;
  while (common % second.d !== 0) common += first.d;
  const initial = first.n * (common / first.d);
  const removed = second.n * (common / second.d);
  const width = 90 / common;
  return (
    <svg
      viewBox="0 0 100 22"
      role="img"
      aria-label={`${initial} av ${common} delar markerade, ${removed} delar strukna`}
    >
      <rect x="5" y="2" width={initial * width} height="18" fill="#bbb" />
      <rect x="5" y="2" width="90" height="18" fill="none" stroke="black" strokeWidth="1.5" />
      {Array.from({ length: common - 1 }, (_, index) => (
        <line
          key={index}
          x1={5 + width * (index + 1)}
          y1="2"
          x2={5 + width * (index + 1)}
          y2="20"
          stroke="black"
          strokeWidth="1"
        />
      ))}
      {Array.from({ length: removed }, (_, index) => {
        const x = 5 + width * (initial - removed + index);
        return (
          <line key={index} x1={x} y1="20" x2={x + width} y2="2" stroke="black" strokeWidth="1.5" />
        );
      })}
    </svg>
  );
}

function MultiplicationPicture({
  task,
  answers,
}: {
  task: FractionAdditionProgressTask;
  answers: boolean;
}) {
  if (task.moment === 16) {
    const [first, second] = task.terms;
    if (!first || !second) throw new Error("Bildstöd för andel av en andel kräver två faktorer.");
    const width = (90 * first.n) / first.d;
    const height = (36 * second.n) / second.d;
    return (
      <svg
        viewBox="0 0 100 40"
        role="img"
        aria-label="En halv rektangel är grå; hälften av den är mörk"
      >
        <rect x="5" y="2" width={width} height="36" fill="#ddd" />
        <rect x="5" y="2" width={width} height={height} fill="#777" />
        <rect x="5" y="2" width="90" height="36" fill="none" stroke="black" strokeWidth="1.5" />
        <line x1={5 + width} y1="2" x2={5 + width} y2="38" stroke="black" />
        <line x1="5" y1={2 + height} x2="95" y2={2 + height} stroke="black" />
      </svg>
    );
  }
  const [part, total] = task.terms;
  if (!part || !total || total.kind !== "whole")
    throw new Error("Bildstöd för antal saknar heltal.");
  const marked = (part.n * total.n) / part.d;
  if (!Number.isInteger(marked))
    throw new Error("Bildstöd för antal kräver helt antal markerade prickar.");
  return (
    <svg
      viewBox="0 0 100 34"
      role="img"
      aria-label={answers ? `${total.n} prickar, ${marked} markerade` : `${total.n} prickar`}
    >
      {Array.from({ length: total.n }, (_, index) => (
        <circle
          key={index}
          cx={12 + (index % 6) * 15}
          cy={5 + Math.floor(index / 6) * 8}
          r="2.5"
          fill={answers && index < marked ? "#777" : "white"}
          stroke="black"
          strokeWidth="1"
        />
      ))}
    </svg>
  );
}

function ProductWorking({ task }: { task: FractionAdditionProgressTask }) {
  const n = task.terms.reduce((value, term) => value * term.n, 1);
  const d = task.terms.reduce((value, term) => value * term.d, 1);
  const first = task.terms[0];
  const power = first?.kind === "power" ? first : null;
  return (
    <>
      <div className="fraction-working-expression">
        <span>=</span>
        {n < 0 && <span>−</span>}
        <FractionValue numerator={Math.abs(n)} denominator={d} />
      </div>
      <p className="fraction-working-explanation">
        {power
          ? power.exponent < 0
            ? "Negativ exponent: vänd basen och beräkna potensen."
            : "Beräkna potensen."
          : "Multiplicera täljarna och nämnarna."}
      </p>
    </>
  );
}

function Answer({
  task,
  operation,
}: {
  task: FractionAdditionProgressTask;
  operation: "add" | "sub" | "mul";
}) {
  const answer =
    operation === "mul"
      ? fractionMultiplicationProduct(task.terms)
      : fractionProgressResult(task.terms, operation);
  const absolute = Math.abs(answer.n);
  const wholePart = Math.floor(absolute / answer.d);
  const remainder = absolute % answer.d;
  return (
    <div className="fraction-progress-answer">
      {operation === "mul" ? (
        <ProductWorking task={task} />
      ) : (
        <FractionSumWorking values={task.terms} op={operation} />
      )}
      <div className="fraction-progress-final">
        <span>=</span>
        {answer.n < 0 && "−"}
        {answer.d === 1 ? absolute : <FractionValue numerator={absolute} denominator={answer.d} />}
        {wholePart > 0 && remainder > 0 && (
          <>
            <span>=</span>
            {answer.n < 0 && "−"}
            {wholePart}
            <FractionValue numerator={remainder} denominator={answer.d} />
          </>
        )}
      </div>
    </div>
  );
}

export function SheetFractionAdditionProgress({
  tasks,
  page,
  pageCount,
  answers,
  pageSize,
  operation = "add",
}: {
  tasks: FractionAdditionProgressTask[];
  page: number;
  pageCount: number;
  answers: boolean;
  pageSize: 6 | 12;
  operation?: "add" | "sub" | "mul";
}) {
  const subtraction = operation === "sub";
  const multiplication = operation === "mul";
  const prefix = multiplication ? "M" : subtraction ? "S" : "A";
  const title = multiplication
    ? "Bråkmultiplikation"
    : subtraction
      ? "Bråksubtraktion"
      : "Bråkaddition";
  return (
    <div className="a4-page fraction-understanding-page" data-sheet={answers ? "key" : "student"}>
      <SheetHeader
        title={answers ? `${title} – facit` : title}
        subtitle={`${prefix}01–${prefix}${subtraction || multiplication ? "50" : "48"} · Sida ${page + 1} av ${pageCount}`}
        score={answers ? "" : `/\u00a0${tasks.length}`}
      />
      <p className="fraction-understanding-note">
        {answers
          ? multiplication
            ? "Facit visar produkter och förkortade svar."
            : "Facit visar gemensam nämnare och förkortade svar."
          : `Beräkna ${multiplication ? "produkten" : subtraction ? "differensen" : "summan"} och förkorta svaret när det går.`}
      </p>
      <div
        className={`fraction-understanding-grid ${pageSize === 6 ? "fraction-understanding-grid--expanded" : "fraction-progress-grid--compact"}`}
      >
        {tasks.map((task, index) => (
          <section
            className="fraction-understanding-task fraction-progress-task"
            key={index}
            data-moment={`${prefix}${String(task.moment).padStart(2, "0")}`}
          >
            <div className="fraction-understanding-task-heading">
              <strong>{page * pageSize + index + 1}.</strong>
              <span>
                {prefix}
                {String(task.moment).padStart(2, "0")}
              </span>
            </div>
            <div className="fraction-progress-expression">
              {task.terms.map((term, termIndex) => (
                <Fragment key={termIndex}>
                  {termIndex > 0 && (
                    <span>
                      {multiplication
                        ? task.moment <= 5 || task.moment === 15
                          ? "av"
                          : "×"
                        : subtraction
                          ? "−"
                          : "+"}
                    </span>
                  )}
                  <DisplayTerm term={term} parentheses={termIndex > 0} />
                </Fragment>
              ))}
              {!answers && (
                <>
                  <span>=</span>
                  <span className="fraction-add-answer-line" />
                </>
              )}
            </div>
            {task.pictures && (
              <div
                className={`fraction-progress-pictures ${multiplication ? "fraction-progress-pictures--multiplication" : ""}`}
              >
                {multiplication ? (
                  <MultiplicationPicture task={task} answers={answers} />
                ) : subtraction ? (
                  <SubtractionBar terms={task.terms} />
                ) : (
                  task.terms.map((term, termIndex) => <FractionBar key={termIndex} term={term} />)
                )}
              </div>
            )}
            {answers && <Answer task={task} operation={operation} />}
          </section>
        ))}
      </div>
    </div>
  );
}
