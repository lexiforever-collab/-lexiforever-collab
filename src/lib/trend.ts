/** End-of-day total balance for the last `days` days, rebuilt backwards from today's balance. */
export function trendPoints(total: number, txs: { createdAt: string; kind: string; amountCents: number }[], days = 30): number[] {
  const now = new Date();
  const items = txs.map((t) => ({ at: new Date(t.createdAt.replace(" ", "T") + "Z").getTime(), net: t.kind === "CREDIT" ? t.amountCents : -t.amountCents }));
  const out: number[] = [];
  for (let i = days - 1; i >= 0; i--) {
    const cutoff = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() - i + 1); // start of the day after day i
    out.push(items.reduce((bal, t) => (t.at >= cutoff ? bal - t.net : bal), total));
  }
  return out;
}

export function sparkPoints(vals: number[], w = 340, h = 100) {
  const min = Math.min(...vals), max = Math.max(...vals), span = max - min || 1;
  const pts = vals.map((v, i) => [(i / Math.max(1, vals.length - 1)) * w, max === min ? h / 2 : h - 12 - ((v - min) / span) * (h - 24)] as const);
  return { line: pts.map(([x, y]) => `${x.toFixed(1)},${y.toFixed(1)}`).join(" "), last: pts[pts.length - 1] };
}
