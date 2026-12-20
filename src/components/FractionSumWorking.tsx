import { reduce } from "@/lib/sannolikhet";
import { FractionValue } from "./SheetFractionCircles";

type Rational = { n: number; d: number };

export function FractionSumWorking({
  values,
  op,
}: {
  values: readonly Rational[];
  op: "add" | "sub";
}) {
  const common = values.reduce((denominator, value) => {
    const [reduced] = reduce(denominator, value.d);
    return reduced * value.d;
  }, 1);
  const expanded = values.map((value) => value.n * (common / value.d));
  const numerator = expanded.reduce(
    (total, value, index) => total + (op === "sub" && index > 0 ? -value : value),
    0,
  );
  const [, reducedDenominator] = reduce(Math.abs(numerator), common);
  const divisor = common / reducedDenominator;

  return (
    <>
      <div className="fraction-working-expression">
        <span>=</span>
        {expanded.map((value, index) => (
          <span key={index} className="fraction-add-term">
            {index > 0 && <span>{op === "sub" ? "−" : "+"}</span>}
            {index > 0 && value < 0 && <span>(</span>}
            {value < 0 && <span>−</span>}
            <FractionValue numerator={Math.abs(value)} denominator={common} />
            {index > 0 && value < 0 && <span>)</span>}
          </span>
        ))}
        <span>=</span>
        {numerator < 0 && <span>−</span>}
        <FractionValue numerator={Math.abs(numerator)} denominator={common} />
      </div>
      <p className="fraction-working-explanation">
        Gemensam nämnare: {common}.
        {divisor > 1 && ` Förkorta ${Math.abs(numerator)} och ${common} med ${divisor}.`}
      </p>
    </>
  );
}
