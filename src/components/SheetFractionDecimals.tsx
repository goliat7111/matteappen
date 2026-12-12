import { SheetHeader } from "@/components/SheetHeader";

export const FRACTION_DECIMAL_ROW_COUNT = 11;

const FRACTION_DECIMALS = [
  { denominator: 1, name: "En hel", decimal: "1", exact: true },
  { denominator: 2, name: "En halv eller hälften", decimal: "0,5", exact: true },
  { denominator: 3, name: "En tredjedel", decimal: "0,33", exact: false },
  { denominator: 4, name: "En fjärdedel", decimal: "0,25", exact: true },
  { denominator: 5, name: "En femtedel", decimal: "0,2", exact: true },
  { denominator: 6, name: "En sjättedel", decimal: "0,167", exact: false },
  { denominator: 7, name: "En sjundedel", decimal: "0,14", exact: false },
  { denominator: 8, name: "En åttondel", decimal: "0,125", exact: true },
  { denominator: 9, name: "En niondel", decimal: "0,11", exact: false },
  { denominator: 10, name: "En tiondel", decimal: "0,1", exact: true },
  { denominator: 11, name: "En elftedel", decimal: "0,09", exact: false },
];

export function SheetFractionDecimals({ visibleColumns }: { visibleColumns?: readonly number[] }) {
  return (
    <div className="a4-page fraction-decimal-page flex flex-col">
      <SheetHeader title="Talformer" subtitle="Bråkform, namn och decimalform" score="" />
      <div
        className="fraction-decimal-table"
        role="table"
        aria-label="Bråktal och deras namn och decimalvärden"
      >
        <div className="fraction-decimal-row fraction-decimal-row--header" role="row">
          <div className="fraction-decimal-cell" role="columnheader">
            Bråkform
          </div>
          <div className="fraction-decimal-cell" role="columnheader">
            Namn
          </div>
          <div className="fraction-decimal-cell" role="columnheader">
            Decimalform
          </div>
        </div>
        <div className="fraction-decimal-rows" role="rowgroup">
          {FRACTION_DECIMALS.map(({ denominator, name, decimal, exact }, rowIndex) => {
            const isVisible = (columnIndex: number) =>
              visibleColumns === undefined || visibleColumns[rowIndex] === columnIndex;

            return (
              <div className="fraction-decimal-row" role="row" key={denominator}>
                <div
                  className="fraction-decimal-cell fraction-decimal-fraction"
                  role="cell"
                  aria-label={isVisible(0) ? undefined : "Tom svarsruta"}
                >
                  {isVisible(0) && (
                    <span
                      className="fraction-wall-value"
                      role="img"
                      aria-label={`1/${denominator}`}
                    >
                      <span aria-hidden="true">1</span>
                      <span className="fraction-wall-bar" aria-hidden="true" />
                      <span aria-hidden="true">{denominator}</span>
                    </span>
                  )}
                </div>
                <div
                  className="fraction-decimal-cell fraction-decimal-name"
                  role="cell"
                  aria-label={isVisible(1) ? undefined : "Tom svarsruta"}
                >
                  {isVisible(1) ? name : null}
                </div>
                <div
                  className="fraction-decimal-cell fraction-decimal-value"
                  role="cell"
                  aria-label={isVisible(2) ? undefined : "Tom svarsruta"}
                >
                  {isVisible(2) ? `${exact ? "=" : "≈"} ${decimal}` : null}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
