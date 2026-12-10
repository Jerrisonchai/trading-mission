'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

type WatchItem = {
  id: string;
  ticker: string;
  pct_return: number | null;
  pct_win: number | null;
  entry_price: number | null;
  target_exit: number | null;
  risk: number | null;
  min_exit: number | null;
  reward: number | null;
};

export function TheEmpire() {
  const [items, setItems] = useState<WatchItem[]>([]);
  const [loading, setLoading] = useState(true);

  async function load() {
    const { data } = await supabase.from('watchlist').select('*').order('ticker');
    setItems((data as WatchItem[]) || []);
    setLoading(false);
  }

  useEffect(() => {
    load();
  }, []);

  function fmt(v: number | null): string {
    return v == null ? '—' : v.toFixed(2);
  }

  return (
    <section className="card">
      <h2 className="section-title">🏰 TheEmpire</h2>
      {loading ? (
        <p className="text-zinc-400 text-sm">Loading…</p>
      ) : items.length === 0 ? (
        <p className="text-zinc-400 text-sm">Watchlist is empty — scan results will populate this (Phase 7).</p>
      ) : (
        <div className="space-y-3">
          {items.map((w) => {
            const ret = w.pct_return ?? 0;
            const up = ret >= 0;
            return (
              <div key={w.id} className="p-3 rounded-lg bg-zinc-800/60 border border-zinc-700/50">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-white text-lg">{w.ticker}</span>
                  <span className={`font-semibold tabular-nums ${up ? 'text-green-400' : 'text-red-400'}`}>
                    {up ? '+' : ''}{fmt(w.pct_return)}%
                  </span>
                </div>
                <div className="grid grid-cols-3 gap-2 text-xs">
                  <div>
                    <div className="text-zinc-500">% Win</div>
                    <div className="text-zinc-200">{fmt(w.pct_win)}%</div>
                  </div>
                  <div>
                    <div className="text-zinc-500">Entry</div>
                    <div className="text-zinc-200">{fmt(w.entry_price)}</div>
                  </div>
                  <div>
                    <div className="text-zinc-500">Target</div>
                    <div className="text-zinc-200">{fmt(w.target_exit)}</div>
                  </div>
                  <div>
                    <div className="text-zinc-500">Risk</div>
                    <div className="text-zinc-200">{fmt(w.risk)}</div>
                  </div>
                  <div>
                    <div className="text-zinc-500">Min Exit</div>
                    <div className="text-zinc-200">{fmt(w.min_exit)}</div>
                  </div>
                  <div>
                    <div className="text-zinc-500">Reward</div>
                    <div className="text-zinc-200">{fmt(w.reward)}</div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </section>
  );
}
