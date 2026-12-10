'use client';

import { useEffect, useState } from 'react';
import { supabase } from '@/lib/supabase';

type PlayerState = {
  lives: number;
  points: number;
  total_invested: number;
  gains: number;
  streak_days: number;
};

export function Hud() {
  const [state, setState] = useState<PlayerState | null>(null);

  useEffect(() => {
    async function load() {
      try {
        const { data } = await supabase
          .from('player_state')
          .select('lives,points,total_invested,gains,streak_days')
          .limit(1)
          .single();
        if (data) setState(data as PlayerState);
      } catch {}
    }
    load();
  }, []);

  const lives = state?.lives ?? 5;
  const points = state?.points ?? 0;
  const invested = Number(state?.total_invested ?? 0);
  const gains = Number(state?.gains ?? 0);
  const net = invested + gains;

  return (
    <div className="hud">
      <div className="hud-item" title="Lives (refresh Sunday)">
        <span className="hud-hearts">
          {Array.from({ length: 5 }).map((_, i) => (
            <span key={i} className={i < lives ? 'heart' : 'heart heart--empty'}>
              {i < lives ? '❤️' : '🖤'}
            </span>
          ))}
        </span>
        <span className="hud-num">{lives}/5</span>
      </div>
      <div className="hud-item" title="Points (reset monthly)">
        <span>🪙</span>
        <span className="hud-num">{points}</span>
      </div>
      <div className="hud-item" title="Total invested + gains">
        <span>💰</span>
        <span className="hud-num">${net.toFixed(2)}</span>
      </div>
    </div>
  );
}
