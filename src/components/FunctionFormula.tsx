import { formatNumber, type Rule } from "@/lib/funktionsmaskinen";

export function FunctionFormula({ rule, className = "" }: { rule: Rule; className?: string }) {
  const gap = "mx-[0.35em]";
  const minus = "\u2212";

  const variableTerm = (() => {
    switch (rule.kind) {
      case "add":
        return (
          <>
            <span>x</span>
            <span className={gap}>+</span>
            <span>{rule.a}</span>
          </>
        );
      case "sub":
        return (
          <>
            <span>x</span>
            <span className={gap}>{minus}</span>
            <span>{rule.a}</span>
          </>
        );
      case "reverseSub":
        return (
          <>
            <span>{rule.a}</span>
            <span className={gap}>{minus}</span>
            <span>x</span>
          </>
        );
      case "mul":
        return (
          <span>
            {rule.a === 1 ? "x" : rule.a === -1 ? `${minus}x` : `${formatNumber(rule.a)}x`}
          </span>
        );
      case "div":
        return (
          <span className="inline-flex flex-col items-center leading-none">
            <span className="w-[1.4em] px-1">x</span>
            <span className="w-[1.4em] px-1" style={{ borderTop: "4pt solid currentColor" }}>
              {rule.a}
            </span>
          </span>
        );
      case "mulAdd":
        return (
          <>
            <span>
              {rule.a === 1 ? "x" : rule.a === -1 ? `${minus}x` : `${formatNumber(rule.a)}x`}
            </span>
            <span className={gap}>+</span>
            <span>{rule.b}</span>
          </>
        );
      case "mulSub":
        return (
          <>
            <span>
              {rule.a === 1 ? "x" : rule.a === -1 ? `${minus}x` : `${formatNumber(rule.a)}x`}
            </span>
            <span className={gap}>{minus}</span>
            <span>{rule.b}</span>
          </>
        );
      case "paren":
        return (
          <>
            <span>{rule.a}(x</span>
            <span className={gap}>{rule.b < 0 ? minus : "+"}</span>
            <span>{Math.abs(rule.b)})</span>
          </>
        );
      case "divAdd":
        return (
          <>
            <span className="inline-flex flex-col items-center leading-none">
              <span className="w-[1.4em] px-1">x</span>
              <span className="w-[1.4em] px-1" style={{ borderTop: "4pt solid currentColor" }}>
                {rule.a}
              </span>
            </span>
            <span className={gap}>{rule.b < 0 ? minus : "+"}</span>
            <span>{Math.abs(rule.b)}</span>
          </>
        );
      case "square":
        return rule.b === 0 ? (
          <span>x²</span>
        ) : (
          <>
            <span>x²</span>
            <span className={gap}>{rule.b < 0 ? minus : "+"}</span>
            <span>{Math.abs(rule.b)}</span>
          </>
        );
    }
  })();

  return (
    <span className={`inline-flex items-baseline justify-center ${className}`}>
      <span>y</span>
      <span className={gap}>=</span>
      {variableTerm}
    </span>
  );
}
