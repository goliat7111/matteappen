export function distributeFractionMomentCounts(
  moments: readonly number[],
  total: number,
): Record<number, number> {
  const counts: Record<number, number> = {};
  if (!moments.length || !Number.isSafeInteger(total) || total < moments.length) return counts;
  moments.forEach((moment, index) => {
    counts[moment] = Math.floor(total / moments.length) + (index < total % moments.length ? 1 : 0);
  });
  return counts;
}
