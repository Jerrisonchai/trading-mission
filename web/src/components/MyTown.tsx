'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { fifoSummaries, Position } from '@/lib/fifo';

type PositionRecord = Position & { id: string };

function localToday(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function MyTown() {
  const [positions, setPositions] = useState<PositionRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [form, setForm] = useState({
    market: 'us',
    ticker: '',
    company: '',
    action: 'buy',
    date: '',
    quantity: '',
    price: '',
  });

  async function load() {
    const { data } = await supabase.from('positions').select('*').order('trade_date', { ascending: true });
    setPositions((data as PositionRecord[]) || []);
    setLoading(false);
  }

  useEffect(() => {
    setForm((f) => ({ ...f, date: localToday() }));
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const qty = parseFloat(form.quantity);
    const price = parseFloat(form.price);
    if (!form.ticker || isNaN(qty) || isNaN(price)) return;
    await supabase.from('positions').insert({
      market: form.market,
      ticker: form.ticker.toUpperCase(),
      company: form.company || null,
      action: form.action,
      trade_date: form.date || localToday(),
      quantity: qty,
      price,
    });
    setForm((f) => ({ ...f, ticker: '', company: '', quantity: '', price: '' }));
    load();
  }

  async function remove(id: string) {
    if (!window.confirm('Delete this entry?')) return;
    await supabase.from('positions').delete().eq('id', id);
    load();
  }

  const summaries = fifoSummaries(positions);
  const entries = [...positions].sort((a, b) => b.trade_date.localeCompare(a.trade_date));

  return (
    <section className="card">
      <h2 className="section-title">🏘️ MyTown</h2>

      {/* Entry form */}
      <form onSubmit={submit} className="space-y-2 mb-5">
        <div className="flex gap-2">
          <select value={form.market} onChange={(e) => setForm({ ...form, market: e.target.value })} className="input flex-1 min-w-0">
            <option value="us">US</option>
            <option value="my">MY</option>
          </select>
          <select value={form.action} onChange={(e) => setForm({ ...form, action: e.target.value })} className="input flex-1 min-w-0">
            <option value="buy">Buy</option>
            <option value="sell">Sell</option>
          </select>
        </div>
        <input value={form.ticker} onChange={(e) => setForm({ ...form, ticker: e.target.value })} placeholder="Stock code (e.g. AAPL)" className="input w-full" />
        <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company name (optional)" className="input w-full" />
        <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="input w-full" />
        <div className="flex gap-2">
          <input type="number" step="any" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="Qty" className="input flex-1 min-w-0" />
          <input type="number" step="any" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Price" className="input flex-1 min-w-0" />
        </div>
        <button type="submit" className="btn">+ Add Position</button>
      </form>

      {loading ? (
        <p className="text-zinc-400 text-sm">Loading…</p>
      ) : positions.length === 0 ? (
        <p className="text-zinc-400 text-sm">No positions yet — add your first holding above.</p>
      ) : (
        <>
          {/* Holdings summary (FIFO) */}
          <h3 className="text-sm font-semibold text-zinc-300 mb-2">Holdings (FIFO)</h3>
          <div className="space-y-2 mb-5">
            {summaries.map((s) => (
              <div key={s.ticker} className="p-3 rounded-lg bg-zinc-800/60">
                <div className="flex items-center justify-between">
                  <span className="font-semibold text-white">
                    {s.ticker}
                    <span className="text-[10px] text-zinc-500 ml-1.5 border border-zinc-600 rounded px-1">{s.market.toUpperCase()}</span>
                  </span>
                  <span className={`font-semibold tabular-nums ${s.realizedPnl >= 0 ? 'text-green-400' : 'text-red-400'}`}>
                    {s.realizedPnl >= 0 ? '+' : ''}{s.realizedPnl.toFixed(2)}
                  </span>
                </div>
                <div className="text-xs text-zinc-400 mt-0.5">
                  {s.company ? `${s.company} · ` : ''}holding {s.holding} · cost {s.costBasis.toFixed(2)}
                </div>
              </div>
            ))}
          </div>

          {/* Individual entries */}
          <h3 className="text-sm font-semibold text-zinc-300 mb-2">Entries</h3>
          <div className="space-y-1.5">
            {entries.map((p) => (
              <div key={p.id} className="flex items-center gap-2 p-2 rounded-lg bg-zinc-800/40 text-sm">
                <span className={`text-[10px] px-1.5 py-0.5 rounded font-semibold ${p.action === 'buy' ? 'bg-green-900 text-green-300' : 'bg-red-900 text-red-300'}`}>
                  {p.action.toUpperCase()}
                </span>
                <span className="font-semibold text-white">{p.ticker}</span>
                <span className="text-zinc-400 text-xs flex-1 min-w-0 truncate">
                  {p.trade_date} · {p.quantity} @ {p.price}
                </span>
                <button onClick={() => remove(p.id)} className="text-zinc-500 hover:text-red-400 text-xs px-1" title="Delete">
                  ✕
                </button>
              </div>
            ))}
          </div>
        </>
      )}
    </section>
  );
}
