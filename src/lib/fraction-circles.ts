import type { MatchValue } from "./para-ihop";

export const CIRCLES_PER_PAGE = 12;
export const MAX_CIRCLE_DENOMINATOR = 12;

type PositionedFraction = {
  value: MatchValue;
  count: number;
  row: number;
  column: number;
  rows: number;
  columns: number;
};

export function fractionCirclePages(fractions: readonly MatchValue[]): PositionedFraction[][] {
  const pages: PositionedFraction[][] = [[]];
  let row = 0;
  let column = 0;
  for (const value of fractions) {
    const count = Math.max(1, Math.ceil(value.n / value.d));
    const columns = Math.min(3, count);
    const rows = Math.ceil(count / 3);
    if (column > 0 && (rows > 1 || column + columns > 3)) {
      row++;
      column = 0;
    }
    if (row + rows > 4) {
      pages.push([]);
      row = 0;
      column = 0;
    }
    pages[pages.length - 1]!.push({ value, count, row, column, rows, columns });
    if (rows > 1) {
      row += rows;
      column = 0;
    } else {
      column += columns;
      if (column === 3) {
        row++;
        column = 0;
      }
    }
  }
  return pages;
}
