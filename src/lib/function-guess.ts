import { applyRule, type Rule } from "./funktionsmaskinen";

// Compare coefficients, not a few trial inputs: equivalent expressions are accepted.
type Polynomial = [number, number, number];
type CheckResult = "correct" | "incorrect" | "invalid";

function parsePolynomial(text: string): Polynomial {
  const source = text
    .toLowerCase()
    .replace(/\s/g, "")
    .replace(/[−–]/g, "-")
    .replace(/[·×]/g, "*")
    .replace(/,/g, ".")
    .replace(/²/g, "^2")
    .replace(/^(?:y|f\(x\))=/, "");
  if (!source || source.length > 200) throw new Error("Invalid expression");
  const tokens = source.match(/(?:\d+(?:\.\d*)?|\.\d+)|[x+\-*/()^]/g) ?? [];
  if (tokens.join("") !== source) throw new Error("Invalid token");
  let position = 0;
  const peek = () => tokens[position];
  const take = () => tokens[position++];
  function multiply(a: Polynomial, b: Polynomial): Polynomial {
    const coefficients = [0, 0, 0, 0, 0];
    for (let i = 0; i < 3; i++)
      for (let j = 0; j < 3; j++) {
        coefficients[i + j] = (coefficients[i + j] ?? 0) + (a[i] ?? 0) * (b[j] ?? 0);
      }
    if (coefficients[3] !== 0 || coefficients[4] !== 0) throw new Error("Degree above two");
    return [coefficients[0] ?? 0, coefficients[1] ?? 0, coefficients[2] ?? 0];
  }
  function atom(): Polynomial {
    const token = take();
    let value: Polynomial;
    if (token === "x") value = [0, 1, 0];
    else if (token === "(") {
      value = sum();
      if (take() !== ")") throw new Error("Missing parenthesis");
    } else if (token !== undefined && /^(?:\d+(?:\.\d*)?|\.\d+)$/.test(token)) {
      value = [Number(token), 0, 0];
    } else throw new Error("Missing operand");
    if (peek() === "^") {
      take();
      if (take() !== "2") throw new Error("Only square supported");
      value = multiply(value, value);
    }
    return value;
  }
  function unary(): Polynomial {
    if (peek() === "+") {
      take();
      return unary();
    }
    if (peek() === "-") {
      take();
      const value = unary();
      return [-value[0], -value[1], -value[2]];
    }
    return atom();
  }
  function product(): Polynomial {
    let value = unary();
    while (peek() === "*" || peek() === "/" || peek() === "x" || peek() === "(") {
      const operator = peek() === "*" || peek() === "/" ? take() : "*";
      const right = unary();
      if (operator === "/") {
        if (right[1] !== 0 || right[2] !== 0 || right[0] === 0) throw new Error("Invalid divisor");
        value = [value[0] / right[0], value[1] / right[0], value[2] / right[0]];
      } else value = multiply(value, right);
    }
    return value;
  }
  function sum(): Polynomial {
    let value = product();
    while (peek() === "+" || peek() === "-") {
      const sign = take() === "+" ? 1 : -1;
      const right = product();
      value = [value[0] + sign * right[0], value[1] + sign * right[1], value[2] + sign * right[2]];
    }
    return value;
  }
  const result = sum();
  if (position !== tokens.length || !result.every(Number.isFinite))
    throw new Error("Invalid expression");
  return result;
}

/** Supports the machine's linear and quadratic rules without executing user code. */
export function checkFunctionGuess(text: string, rule: Rule): CheckResult {
  try {
    const proposal = parsePolynomial(text);
    const constant = applyRule(rule, 0);
    const positive = applyRule(rule, 1);
    const negative = applyRule(rule, -1);
    const expected: Polynomial = [
      constant,
      (positive - negative) / 2,
      (positive + negative) / 2 - constant,
    ];
    return proposal.every((value, index) => {
      const target = expected[index] ?? 0;
      return Math.abs(value - target) <= 1e-10 * Math.max(1, Math.abs(target));
    })
      ? "correct"
      : "incorrect";
  } catch {
    return "invalid";
  }
}
