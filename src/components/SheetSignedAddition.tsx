import { Fragment } from "react";
import { signedSum, type SignedTerm } from "@/lib/addition-moments";
import { formatDecimal } from "@/lib/worksheets";
import { FractionValue } from "./SheetFractionCircles";
import { FractionSumWorking } from "./FractionSumWorking";
import { SheetHeader } from "./SheetHeader";

function SignedTermValue({ term, parentheses }: { term: SignedTerm; parentheses: boolean }) {
  const value = term.kind === "decimal" ? term.value : term.numerator;
  const negative = value < 0;
  return (
    <span className="fraction-add-term">
      {negative && parentheses && <span>(</span>}
      {negative && <span>−</span>}
      {term.kind === "decimal" ? (
        <span>{formatDecimal(Math.abs(value), term.decimals)}</span>
      ) : (
        <FractionValue numerator={Math.abs(value)} denominator={term.denominator} />
      )}
      {negative && parentheses && <span>)</span>}
    </span>
  );
}

function SignedAnswer({ terms, op }: { terms: readonly SignedTerm[]; op: "add" | "sub" }) {
  const result = signedSum(
    op === "add"
      ? terms
      : terms.map((term, index) => {
          if (index === 0) return term;
          return term.kind === "decimal"
            ? { ...term, value: -term.value }
            : { ...term, numerator: -term.numerator };
        }),
  );
  const decimals = Math.max(...terms.map((term) => (term.kind === "decimal" ? term.decimals : 0)));
  if (terms.every((term) => term.kind === "decimal")) {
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

function SignedExerciseContent({
  terms,
  op,
  answers,
  showFractionWorking,
}: {
  terms: readonly SignedTerm[];
  op: "add" | "sub";
  answers: boolean;
  showFractionWorking: boolean;
}) {
  return (
    <>
      <div className="fraction-add-expression">
        {terms.map((term, termIndex) => (
          <Fragment key={termIndex}>
            {termIndex > 0 && <span>{op === "add" ? "+" : "−"}</span>}
            <SignedTermValue term={term} parentheses={termIndex > 0} />
          </Fragment>
        ))}
        <span>=</span>
        {answers ? (
          <SignedAnswer terms={terms} op={op} />
        ) : (
          <span className="fraction-add-answer-line" aria-label="Skriv svar" />
        )}
      </div>
      {answers && showFractionWorking && terms.some((term) => term.kind === "fraction") && (
        <FractionSumWorking
          op={op}
          values={terms.map((term) =>
            term.kind === "fraction"
              ? { n: term.numerator, d: term.denominator }
              : { n: term.value, d: 10 ** term.decimals },
          )}
        />
      )}
    </>
  );
}

export function SheetSignedAddition({
  tasks,
  answers,
  op = "add",
  showFractionWorking = false,
  subtitleOverride,
}: {
  tasks: readonly (readonly SignedTerm[])[];
  answers: boolean;
  op?: "add" | "sub";
  showFractionWorking?: boolean;
  subtitleOverride?: string;
}) {
  const title = op === "add" ? "Addition" : "Subtraktion";
  return (
    <div className="a4-page fraction-add-page">
      <SheetHeader
        title={answers ? `${title} – Facit` : title}
        subtitle={subtitleOverride ?? (op === "sub" ? "Subtraktion" : "Negativa tal")}
        score={`av ${tasks.length}`}
      />
      <p className="fraction-add-instruction">
        {answers
          ? "Facit."
          : op === "add"
            ? "Beräkna summan och skriv svaret."
            : "Beräkna differensen och skriv svaret."}
      </p>
      <div className="fraction-add-grid">
        {tasks.map((terms, index) => (
          <section key={index} className="fraction-add-task" aria-label={`Uppgift ${index + 1}`}>
            <span className="fraction-add-number">{index + 1})</span>
            <SignedExerciseContent
              terms={terms}
              op={op}
              answers={answers}
              showFractionWorking={showFractionWorking}
            />
          </section>
        ))}
      </div>
    </div>
  );
}
