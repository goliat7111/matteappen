import { Fragment, type ReactNode } from "react";
import { addSubResult, maxDec } from "@/lib/addsub";
import {
  sumFractionTerms,
  type FractionAdditionTask,
  type FractionTerm,
} from "@/lib/fraction-addition";
import type { MatchValue } from "@/lib/para-ihop";
import type { AdditionMomentTask } from "@/lib/addition-moments";
import { formatDecimal } from "@/lib/worksheets";
import { FractionAdditionAnswer, FractionAdditionTerm } from "./FractionAdditionParts";
import { SheetHeader } from "./SheetHeader";

type MentalMathTerm = { label: string; display: ReactNode };
type MentalMathProblem = { terms: MentalMathTerm[]; resultLabel: string; result: ReactNode };

function fractionTermLabel(term: FractionTerm): string {
  if (term.kind === "whole") return String(term.whole);
  if (term.kind === "mixed") return `${term.whole} ${term.n}/${term.d}`;
  return `${term.n}/${term.d}`;
}

function fractionResultLabel(value: MatchValue): string {
  if (value.d === 1) return String(value.n);
  const whole = Math.floor(value.n / value.d);
  const remainder = value.n % value.d;
  return whole > 0 && remainder > 0 ? `${whole} ${remainder}/${value.d}` : `${value.n}/${value.d}`;
}

function fractionProblem(task: FractionAdditionTask): MentalMathProblem {
  if (task.kind !== "addition") {
    throw new Error("Huvudräkning stöder bara additionsuppgifter med bråk.");
  }
  const result = sumFractionTerms(task.terms);
  return {
    terms: task.terms.map((term) => ({
      label: fractionTermLabel(term),
      display: <FractionAdditionTerm term={term} />,
    })),
    resultLabel: fractionResultLabel(result),
    result: <FractionAdditionAnswer value={result} compact />,
  };
}

function problemFor(entry: AdditionMomentTask): MentalMathProblem {
  if (entry.kind === "setup") {
    if (entry.task.op !== "add") {
      throw new Error("Huvudräkningsbladet kräver additionsuppgifter.");
    }
    return {
      terms: entry.task.terms.map((value, index) => ({
        label: formatDecimal(value, entry.task.decs[index]!),
        display: <span>{formatDecimal(value, entry.task.decs[index]!)}</span>,
      })),
      resultLabel: formatDecimal(addSubResult(entry.task), maxDec(entry.task)),
      result: <span>{formatDecimal(addSubResult(entry.task), maxDec(entry.task))}</span>,
    };
  }
  if (entry.kind === "fraction") return fractionProblem(entry.task);
  throw new Error("Huvudräkningsbladet stöder inte tecknade uppgifter.");
}

export function SheetMentalMath({
  tasks,
  answers,
  subtitle,
}: {
  tasks: AdditionMomentTask[];
  answers: boolean;
  subtitle: string;
}) {
  if (tasks.length !== 30) {
    throw new Error("Huvudräkningsbladet kräver 30 additionsuppgifter.");
  }

  const problems = tasks.map(problemFor);
  return (
    <div className="a4-page mental-math-page" data-sheet={answers ? "key" : "student"}>
      <SheetHeader
        title={answers ? "Addition – Facit" : "Addition"}
        subtitle={subtitle}
        score="av 30"
      />
      <p className="mental-math-instruction">
        {answers
          ? "Facit till huvudräkningsuppgifterna."
          : "Räkna i huvudet. Skriv summan eller det saknade talet."}
      </p>
      <ol className="mental-math-grid">
        {problems.map((problem, index) => {
          const firstMissingIndex = problems.length - 6;
          const isMissingAddend = index >= firstMissingIndex;
          const missingIndex = isMissingAddend ? problem.terms.length - 1 : -1;
          const missingFirst = isMissingAddend && (index - firstMissingIndex) % 2 === 1;
          const termOrder = isMissingAddend
            ? missingFirst
              ? [
                  missingIndex,
                  ...[...problem.terms.keys()].filter((termIndex) => termIndex !== missingIndex),
                ]
              : [...problem.terms.keys()]
            : [...problem.terms.keys()];
          const termLabel = (termIndex: number) =>
            isMissingAddend && termIndex === missingIndex && !answers
              ? "saknat tal"
              : problem.terms[termIndex]!.label;
          const resultLabel = isMissingAddend || answers ? problem.resultLabel : "svar";
          const equationType = isMissingAddend
            ? missingFirst
              ? "missing-start"
              : "missing-end"
            : "sum";

          return (
            <li
              key={index}
              className="mental-math-task"
              data-equation-type={equationType}
              data-term-count={problem.terms.length}
              aria-label={`Uppgift ${index + 1}: ${termOrder.map(termLabel).join(" + ")} = ${resultLabel}`}
            >
              <span className="mental-math-number">{index + 1}.</span>
              <span className="mental-math-expression">
                {termOrder.map((termIndex, termPosition) => (
                  <Fragment key={termIndex}>
                    {termPosition > 0 && <span aria-hidden="true">+</span>}
                    {isMissingAddend && termIndex === missingIndex ? (
                      answers ? (
                        problem.terms[termIndex]!.display
                      ) : (
                        <span className="mental-math-blank" aria-hidden="true" />
                      )
                    ) : (
                      problem.terms[termIndex]!.display
                    )}
                  </Fragment>
                ))}
                <span aria-hidden="true">=</span>
                {isMissingAddend ? (
                  problem.result
                ) : answers ? (
                  problem.result
                ) : (
                  <span className="mental-math-blank" aria-hidden="true" />
                )}
              </span>
            </li>
          );
        })}
      </ol>
    </div>
  );
}
