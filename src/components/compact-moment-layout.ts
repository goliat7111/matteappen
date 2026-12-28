export function compactMomentGridRow(index: number): number {
  return Math.floor(index / 3) + 1 + Math.floor(index / 15);
}
