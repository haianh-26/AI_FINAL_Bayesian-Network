/** Format a probability in [0, 1] as a percentage string. */
export function formatPercent(p: number, digits = 1): string {
  if (!Number.isFinite(p)) return "–";
  const pct = p * 100;
  if (pct > 0 && pct < 0.1) return "<0.1%";
  if (pct > 99.9 && pct < 100) return ">99.9%";
  return `${pct.toFixed(digits)}%`;
}

export function formatNumber(x: number | null | undefined, digits = 3): string {
  return x === null || x === undefined || !Number.isFinite(x) ? "–" : x.toFixed(digits);
}
