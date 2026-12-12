import { SheetHeader } from "@/components/SheetHeader";
import { fractionCirclePages } from "@/lib/fraction-circles";
import type { MatchValue } from "@/lib/para-ihop";

const COLORS = [
  "#f2a29a",
  "#f2bd79",
  "#efe080",
  "#b9d47e",
  "#88cb91",
  "#71c8b2",
  "#75bbd8",
  "#809fe0",
  "#9c8adb",
  "#c888cd",
  "#c4c4be",
  "#e3a9ba",
];
const CENTER = 50;
const RADIUS = 48;
const SYMBOLS = [
  "flower",
  "horse",
  "star",
  "pencil",
  "pear",
  "heart",
  "circle",
  "apple",
  "triangle",
  "sun",
];

function point(index: number, denominator: number) {
  const angle = (2 * Math.PI * index) / denominator - Math.PI / 2;
  // Trigonometrisk avrundning kan skilja sig mellan server och webbläsare.
  return {
    x: Number((CENTER + RADIUS * Math.cos(angle)).toFixed(6)),
    y: Number((CENTER + RADIUS * Math.sin(angle)).toFixed(6)),
  };
}

export function FractionCircle({
  value,
  colors,
  shaded,
}: {
  value: MatchValue;
  colors: boolean;
  shaded: boolean;
}) {
  const fill = colors ? COLORS[(value.d - 1) % COLORS.length] : "#aaa";
  return (
    <div className="fraction-circle-item">
      <svg
        className="fraction-circle-svg"
        viewBox="0 0 100 100"
        role="img"
        aria-label={`${value.d === 1 ? "En hel" : `${value.d} lika stora delar`}${shaded ? `, ${value.n} ${value.n === 1 ? "markerad" : "markerade"}` : ", utan markering"}`}
      >
        <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="white" />
        {shaded && value.n === value.d ? (
          <circle cx={CENTER} cy={CENTER} r={RADIUS} fill={fill} />
        ) : (
          shaded &&
          Array.from({ length: value.n }, (_, index) => {
            const start = point(index, value.d);
            const end = point(index + 1, value.d);
            return (
              <path
                key={index}
                d={`M ${CENTER} ${CENTER} L ${start.x} ${start.y} A ${RADIUS} ${RADIUS} 0 0 1 ${end.x} ${end.y} Z`}
                fill={fill}
              />
            );
          })
        )}
        {value.d > 1 &&
          Array.from({ length: value.d }, (_, index) => {
            const end = point(index, value.d);
            return (
              <line
                key={index}
                x1={CENTER}
                y1={CENTER}
                x2={end.x}
                y2={end.y}
                stroke="#222"
                strokeWidth="1"
              />
            );
          })}
        <circle cx={CENTER} cy={CENTER} r={RADIUS} fill="none" stroke="#222" strokeWidth="1" />
      </svg>
    </div>
  );
}

export function FractionRectangle({
  value,
  colors,
  shaded,
}: {
  value: MatchValue;
  colors: boolean;
  shaded: boolean;
}) {
  const fill = colors ? COLORS[(value.d - 1) % COLORS.length] : "#aaa";
  return (
    <div className="fraction-circle-item">
      <svg
        className="fraction-rectangle-svg"
        viewBox="0 0 100 60"
        role="img"
        aria-label={`Rektangel, ${value.d === 1 ? "en hel" : `${value.d} lika stora delar`}${shaded ? `, ${value.n} ${value.n === 1 ? "markerad" : "markerade"}` : ", utan markering"}`}
      >
        <rect x="2" y="2" width="96" height="56" fill="white" />
        {shaded && value.n > 0 && (
          <rect x="2" y="2" width={(96 * value.n) / value.d} height="56" fill={fill} />
        )}
        {Array.from({ length: value.d - 1 }, (_, index) => {
          const x = 2 + (96 * (index + 1)) / value.d;
          return <line key={index} x1={x} y1="2" x2={x} y2="58" stroke="#222" strokeWidth="1" />;
        })}
        <rect x="2" y="2" width="96" height="56" fill="none" stroke="#222" strokeWidth="1" />
      </svg>
    </div>
  );
}

function FractionSymbols({
  value,
  colors,
  shaded,
}: {
  value: MatchValue;
  colors: boolean;
  shaded: boolean;
}) {
  const factorRows = Array.from(
    { length: Math.max(0, Math.floor(Math.sqrt(value.d)) - 1) },
    (_, index) => Math.floor(Math.sqrt(value.d)) - index,
  ).find((rows) => value.d % rows === 0);
  const columns = factorRows
    ? value.d / factorRows
    : value.d <= 2
      ? value.d
      : Math.ceil(value.d / Math.max(2, Math.floor(Math.sqrt(value.d))));
  const rows = Math.ceil(value.d / columns);
  const size = 16;
  const step = 20;
  const startX = (100 - (columns - 1) * step - size) / 2;
  const startY = (100 - (rows - 1) * step - size) / 2;
  const symbol = SYMBOLS[(value.d - 1) % SYMBOLS.length];
  return (
    <div className="fraction-circle-item">
      <svg
        className="fraction-symbols-svg"
        viewBox="0 0 100 100"
        role="img"
        aria-label={`${value.d} ${value.d === 1 ? "symbol" : "symboler"}${shaded ? `, ${value.n} ${value.n === 1 ? "markerad" : "markerade"}` : ", utan markering"}`}
      >
        {Array.from({ length: value.d }, (_, index) => (
          <image
            key={index}
            x={startX + (index % columns) * step}
            y={startY + Math.floor(index / columns) * step}
            width={size}
            height={size}
            href={`/fraction-symbols/${symbol}-${shaded && index < value.n ? (colors ? "color" : "gray") : "outline"}.png`}
          />
        ))}
      </svg>
    </div>
  );
}

export function FractionValue({
  numerator,
  denominator,
}: {
  numerator: number;
  denominator: number;
}) {
  return (
    <span className="fraction-wall-value" role="img" aria-label={`${numerator}/${denominator}`}>
      <span aria-hidden="true">{numerator}</span>
      <span className="fraction-wall-bar" aria-hidden="true" />
      <span aria-hidden="true">{denominator}</span>
    </span>
  );
}

export function SheetFractionCircles({
  fractions,
  colors,
  shaded,
  showValues,
  showMixedForm = true,
  showPercent = false,
  shape = "circle",
}: {
  fractions: readonly MatchValue[];
  colors: boolean;
  shaded: boolean;
  showValues: boolean;
  showMixedForm?: boolean;
  showPercent?: boolean;
  shape?: "circle" | "rectangle" | "symbols";
}) {
  const Shape =
    shape === "symbols"
      ? FractionSymbols
      : shape === "rectangle"
        ? FractionRectangle
        : FractionCircle;
  const title =
    shape === "symbols"
      ? "Bråk med symboler"
      : shape === "rectangle"
        ? "Bråkrektanglar"
        : "Bråkcirklar";
  const subtitle =
    shape === "symbols"
      ? "Bråk med symboler"
      : shape === "rectangle"
        ? "Bråk i rektanglar"
        : "Bråk i cirklar";
  return (
    <>
      {fractionCirclePages(fractions).map((page, pageIndex) => (
        <div className="a4-page fraction-circles-page flex flex-col" key={pageIndex}>
          <SheetHeader title={title} subtitle={subtitle} score="" />
          <div className="fraction-circles-grid">
            {page.map(({ value, count, row, column, rows, columns }, index) => {
              const whole = Math.floor(value.n / value.d);
              const remainder = value.n % value.d;
              const percentHundredths = value.n * 10000;
              const exactPercent = percentHundredths % value.d === 0;
              const percent = String(Math.round(percentHundredths / value.d) / 100).replace(
                ".",
                ",",
              );
              return (
                <div
                  className="fraction-circle-group"
                  key={index}
                  style={{
                    gridColumn: `${column + 1} / span ${columns}`,
                    gridRow: `${row + 1} / span ${rows}`,
                    gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))`,
                    gridTemplateRows: `repeat(${rows}, minmax(0, 1fr))`,
                  }}
                >
                  {(showValues || showPercent) && (
                    <div className="fraction-circle-label">
                      {showValues && <FractionValue numerator={value.n} denominator={value.d} />}
                      {showValues && showMixedForm && value.n > value.d && (
                        <>
                          <span aria-hidden="true">=</span>
                          <span>{whole}</span>
                          {remainder > 0 && (
                            <FractionValue numerator={remainder} denominator={value.d} />
                          )}
                        </>
                      )}
                      {showPercent && (
                        <span>
                          {showValues ? (exactPercent ? "= " : "≈ ") : exactPercent ? "" : "≈ "}
                          {percent} %
                        </span>
                      )}
                    </div>
                  )}
                  {Array.from({ length: count }, (_, circle) => (
                    <Shape
                      key={circle}
                      value={{
                        n: Math.min(value.d, Math.max(0, value.n - circle * value.d)),
                        d: value.d,
                      }}
                      colors={colors}
                      shaded={shaded}
                    />
                  ))}
                </div>
              );
            })}
          </div>
        </div>
      ))}
    </>
  );
}
