'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';
import { fifoSummaries, Position } from '@/lib/fifo';

function localToday(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function MyTown() {
  const [positions, setPositions] = useState<Position[]>([]);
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
    setPositions((data as Position[]) || []);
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

  const summaries = fifoSummaries(positions);

  return (
    <section className="card">
      <h2 className="section-title">🏘️ MyTown</h2>

      {/* Entry form */}
      <form onSubmit={submit} className="space-y-2 mb-5">
        <div className="flex gap-2">
          <select value={form.market} onChange={(e) => setForm({ ...form, market: e.target.value })} className="input flex-1">
            <option value="us">US</option>
            <option value="my">MY</option>
          </select>
          <select value={form.action} onChange={(e) => setForm({ ...form, action: e.target.value })} className="input flex-1">
            <option value="buy">Buy</option>
            <option value="sell">Sell</option>
          </select>
        </div>
        <input value={form.ticker} onChange={(e) => setForm({ ...form, ticker: e.target.value })} placeholder="Stock code (e.g. AAPL)" className="input w-full" />
        <input value={form.company} onChange={(e) => setForm({ ...form, company: e.target.value })} placeholder="Company name (optional)" className="input w-full" />
        <div className="flex gap-2">
          <input type="date" value={form.date} onChange={(e) => setForm({ ...form, date: e.target.value })} className="input flex-1" />
          <input type="number" step="any" value={form.quantity} onChange={(e) => setForm({ ...form, quantity: e.target.value })} placeholder="Qty" className="input flex-1" />
          <input type="number" step="any" value={form.price} onChange={(e) => setForm({ ...form, price: e.target.value })} placeholder="Price" className="input flex-1" />
        </div>
        <button type="submit" className="btn">+ Add Position</button>
      </form>

      {/* Holdings summary (FIFO) */}
      {loading ? (
        <p className="text-zinc-400 text-sm">Loading…</p>
      ) : summaries.length === 0 ? (
        <p className="text-zinc-400 text-sm">No positions yet — add your first holding above.</p>
      ) : (
        <div className="space-y-2">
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
      )}
    </section>
  );
}
