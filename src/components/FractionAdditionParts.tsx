import { FractionValue } from "./SheetFractionCircles";
import type { FractionTerm } from "@/lib/fraction-addition";
import type { MatchValue } from "@/lib/para-ihop";

export function FractionAdditionTerm({ term }: { term: FractionTerm }) {
  return (
    <span className="fraction-add-term">
      {term.kind !== "fraction" && <span>{term.whole}</span>}
      {term.kind !== "whole" && <FractionValue numerator={term.n} denominator={term.d} />}
    </span>
  );
}

export function FractionAdditionAnswer({
  value,
  compact = false,
}: {
  value: MatchValue;
  compact?: boolean;
}) {
  const negative = value.n < 0;
  const numerator = Math.abs(value.n);
  const whole = Math.floor(numerator / value.d);
  const remainder = numerator % value.d;

  if (value.d === 1)
    return (
      <span>
        {negative ? "−" : ""}
        {numerator}
      </span>
    );

  if (compact && whole > 0 && remainder > 0)
    return (
      <span className="fraction-add-term">
        {negative && <span>−</span>}
        <span>{whole}</span>
        <FractionValue numerator={remainder} denominator={value.d} />
      </span>
    );

  return (
    <>
      {negative && <span>−</span>}
      <FractionValue numerator={numerator} denominator={value.d} />
      {whole > 0 && remainder > 0 && (
        <>
          <span>=</span>
          <span className="fraction-add-term">
            {negative && <span>−</span>}
            <span>{whole}</span>
            <FractionValue numerator={remainder} denominator={value.d} />
          </span>
        </>
      )}
    </>
  );
}
