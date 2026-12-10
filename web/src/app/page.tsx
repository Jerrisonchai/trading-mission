'use client';

import { useState } from 'react';
import { Hud } from '@/components/Hud';

type Tab = 'checklist' | 'mytown' | 'empire';

const TABS: { key: Tab; label: string; icon: string }[] = [
  { key: 'checklist', label: 'Checklist', icon: '📋' },
  { key: 'mytown', label: 'MyTown', icon: '🏘️' },
  { key: 'empire', label: 'TheEmpire', icon: '🏰' },
];

export default function Home() {
  const [tab, setTab] = useState<Tab>('checklist');

  return (
    <div className="min-h-screen">
      {/* Header */}
      <header className="pt-6 px-4 text-center">
        <h1 className="text-3xl md:text-4xl font-black tracking-tight text-white">
          🍄 Trading Mission
        </h1>
        <p className="text-zinc-400 text-sm mt-1">Weekday routine, gamified.</p>
      </header>

      {/* HUD */}
      <div className="px-3 pt-4">
        <Hud />
      </div>

      {/* Nav tabs */}
      <nav className="flex justify-center gap-2 px-4 mt-5">
        {TABS.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`px-4 py-2 rounded-full text-sm font-semibold transition-colors ${
              tab === t.key
                ? 'bg-mario-red text-white'
                : 'bg-zinc-800 text-zinc-300 hover:bg-zinc-700'
            }`}
          >
            {t.icon} {t.label}
          </button>
        ))}
      </nav>

      {/* Content */}
      <main className="max-w-2xl mx-auto px-4 py-6">
        {tab === 'checklist' && <Checklist />}
        {tab === 'mytown' && <MyTown />}
        {tab === 'empire' && <TheEmpire />}
      </main>
    </div>
  );
}

function Checklist() {
  return (
    <section className="card">
      <h2 className="section-title">📋 Daily Checklist</h2>
      <p className="text-zinc-400 text-sm">Today's mission tasks will appear here (Phase 4).</p>
    </section>
  );
}

function MyTown() {
  return (
    <section className="card">
      <h2 className="section-title">🏘️ MyTown</h2>
      <p className="text-zinc-400 text-sm">Your holdings will appear here (Phase 5).</p>
    </section>
  );
}

function TheEmpire() {
  return (
    <section className="card">
      <h2 className="section-title">🏰 TheEmpire</h2>
      <p className="text-zinc-400 text-sm">Your watchlist & scan results will appear here (Phase 6).</p>
    </section>
  );
}
