export type Position = {
  market: string;
  ticker: string;
  company: string | null;
  action: 'buy' | 'sell';
  trade_date: string;
  quantity: number;
  price: number;
};

export type TickerSummary = {
  ticker: string;
  company: string | null;
  market: string;
  holding: number;
  realizedPnl: number;
  costBasis: number;
};

// FIFO: sells are matched against the oldest buy lots, per ticker.
export function fifoSummaries(positions: Position[]): TickerSummary[] {
  const sorted = [...positions].sort((a, b) => a.trade_date.localeCompare(b.trade_date));
  const lots = new Map<string, { qty: number; cost: number }[]>();
  const realized = new Map<string, number>();
  const meta = new Map<string, { company: string | null; market: string }>();

  for (const p of sorted) {
    meta.set(p.ticker, { company: p.company, market: p.market });
    if (!lots.has(p.ticker)) lots.set(p.ticker, []);
    const q = lots.get(p.ticker)!;
    if (p.action === 'buy') {
      q.push({ qty: p.quantity, cost: p.price });
    } else {
      let remaining = p.quantity;
      let pnl = 0;
      while (remaining > 0 && q.length > 0) {
        const lot = q[0];
        const take = Math.min(lot.qty, remaining);
        pnl += (p.price - lot.cost) * take;
        lot.qty -= take;
        remaining -= take;
        if (lot.qty <= 0) q.shift();
      }
      realized.set(p.ticker, (realized.get(p.ticker) || 0) + pnl);
    }
  }

  const result: TickerSummary[] = [];
  for (const [ticker, q] of lots) {
    let holding = 0;
    let costBasis = 0;
    for (const lot of q) {
      holding += lot.qty;
      costBasis += lot.qty * lot.cost;
    }
    const m = meta.get(ticker)!;
    result.push({
      ticker,
      company: m.company,
      market: m.market,
      holding,
      costBasis,
      realizedPnl: realized.get(ticker) || 0,
    });
  }
  result.sort((a, b) => a.ticker.localeCompare(b.ticker));
  return result;
}
