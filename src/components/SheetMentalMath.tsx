import { Fragment, type ReactNode } from "react";
import { addSubResult, maxDec } from "@/lib/addsub";
import {
  sumFractionTerms,
  type FractionAdditionTask,
  type FractionTerm,
} from "@/lib/fraction-addition";
import { subtractFractionTerms } from "@/lib/fraction-subtraction";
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

function fractionProblem(task: FractionAdditionTask, op: "add" | "sub"): MentalMathProblem {
  if (task.kind !== (op === "add" ? "addition" : "subtraction")) {
    throw new Error("Bråkuppgiften har fel räknesätt för huvudräkningsbladet.");
  }
  const result = op === "add" ? sumFractionTerms(task.terms) : subtractFractionTerms(task.terms);
  return {
    terms: task.terms.map((term) => ({
      label: fractionTermLabel(term),
      display: <FractionAdditionTerm term={term} />,
    })),
    resultLabel: fractionResultLabel(result),
    result: <FractionAdditionAnswer value={result} compact />,
  };
}

function problemFor(entry: AdditionMomentTask, op: "add" | "sub"): MentalMathProblem {
  if (entry.kind === "setup") {
    if (entry.task.op !== op) {
      throw new Error("Uppgiften har fel räknesätt för huvudräkningsbladet.");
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
  if (entry.kind === "fraction") return fractionProblem(entry.task, op);
  throw new Error("Huvudräkningsbladet stöder inte tecknade uppgifter.");
}

export function SheetMentalMath({
  tasks,
  answers,
  subtitle,
  op = "add",
}: {
  tasks: AdditionMomentTask[];
  answers: boolean;
  subtitle: string;
  op?: "add" | "sub";
}) {
  if (tasks.length !== 30) {
    throw new Error("Huvudräkningsbladet kräver 30 uppgifter.");
  }

  const problems = tasks.map((task) => problemFor(task, op));
  const operator = op === "add" ? "+" : "−";
  const title = op === "add" ? "Addition" : "Subtraktion";
  return (
    <div className="a4-page mental-math-page" data-sheet={answers ? "key" : "student"}>
      <SheetHeader title={answers ? `${title} – Facit` : title} subtitle={subtitle} score="av 30" />
      <p className="mental-math-instruction">
        {answers
          ? "Facit till huvudräkningsuppgifterna."
          : `Räkna i huvudet. Skriv ${op === "add" ? "summan" : "differensen"} eller det saknade talet.`}
      </p>
      <ol className="mental-math-grid">
        {problems.map((problem, index) => {
          const firstMissingIndex = problems.length - 6;
          const isMissingAddend = index >= firstMissingIndex;
          const missingFirst = isMissingAddend && (index - firstMissingIndex) % 2 === 1;
          const missingIndex = isMissingAddend
            ? op === "sub" && missingFirst
              ? 0
              : problem.terms.length - 1
            : -1;
          const termOrder =
            isMissingAddend && op === "add"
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
              aria-label={`Uppgift ${index + 1}: ${termOrder.map(termLabel).join(` ${operator} `)} = ${resultLabel}`}
            >
              <span className="mental-math-number">{index + 1}.</span>
              <span className="mental-math-expression">
                {termOrder.map((termIndex, termPosition) => (
                  <Fragment key={termIndex}>
                    {termPosition > 0 && <span aria-hidden="true">{operator}</span>}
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
