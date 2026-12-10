'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

type TaskDef = { key: string; label: string; emoji: string; type: 'auto' | 'manual'; points: number };

function localToday(): string {
  const d = new Date();
  const mm = String(d.getMonth() + 1).padStart(2, '0');
  const dd = String(d.getDate()).padStart(2, '0');
  return `${d.getFullYear()}-${mm}-${dd}`;
}

export function Checklist() {
  const [defs, setDefs] = useState<TaskDef[]>([]);
  const [doneMap, setDoneMap] = useState<Record<string, boolean>>({});
  const [loading, setLoading] = useState(true);

  async function load() {
    const today = localToday();
    setLoading(true);
    // ensure today's mission exists
    await supabase.from('missions').upsert({ date: today, status: 'in_progress' }, { onConflict: 'date' });
    const { data: defsData } = await supabase.from('task_definitions').select('*');
    const { data: tasksData } = await supabase.from('tasks').select('key,done').eq('mission_date', today);
    const done: Record<string, boolean> = {};
    (tasksData || []).forEach((t: { key: string; done: boolean }) => (done[t.key] = t.done));
    setDefs((defsData as TaskDef[]) || []);
    setDoneMap(done);
    setLoading(false);
  }

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  async function toggle(def: TaskDef, done: boolean) {
    if (def.type === 'auto') return;
    const today = localToday();
    setDoneMap((m) => ({ ...m, [def.key]: done }));
    await supabase.from('tasks').upsert(
      {
        mission_date: today,
        key: def.key,
        type: def.type,
        done,
        done_at: done ? new Date().toISOString() : null,
        points: def.points,
      },
      { onConflict: 'mission_date,key' }
    );
  }

  const doneCount = defs.filter((d) => doneMap[d.key]).length;

  return (
    <section className="card">
      <div className="flex items-center justify-between mb-3">
        <h2 className="section-title !mb-0">📋 Daily Checklist</h2>
        <span className="text-xs text-zinc-400 font-semibold">
          {doneCount}/{defs.length}
        </span>
      </div>
      {loading ? (
        <p className="text-zinc-400 text-sm">Loading…</p>
      ) : (
        <ul className="space-y-2">
          {defs.map((d) => {
            const done = !!doneMap[d.key];
            return (
              <li key={d.key} className="flex items-center gap-3 p-2.5 rounded-lg bg-zinc-800/60">
                <input
                  type="checkbox"
                  checked={done}
                  disabled={d.type === 'auto'}
                  onChange={(e) => toggle(d, e.target.checked)}
                  className="w-4 h-4 accent-red-600"
                />
                <span className="text-lg">{d.emoji}</span>
                <span className={`flex-1 text-sm ${done ? 'line-through text-zinc-500' : 'text-zinc-200'}`}>
                  {d.label}
                </span>
                {d.type === 'auto' && (
                  <span className="text-[10px] text-zinc-500 border border-zinc-600 rounded px-1.5 py-0.5">AUTO</span>
                )}
                <span className="text-xs text-yellow-400 font-semibold">+{d.points}</span>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
