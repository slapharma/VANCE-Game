import { useEffect, useRef, useState } from 'react';
import { fmt } from '../../state/dates.js';
import { TIERS } from '../../state/tiers.js';

/**
 * Points hero card.
 *
 * Props:
 *   totalPoints  - persisted lifetime points (source of truth between runs)
 *   streak       - persisted day-streak counter
 *   runBonus     - live projection during an active scoring run; equals
 *                  the current in-run score while playing, 0 otherwise.
 *                  The displayed big-number is `totalPoints + runBonus`
 *                  so every pellet visibly grows the player's balance.
 *
 * Convergence pulse: when runBonus falls from >0 back to 0 (the moment
 * a run's score has just been saved into totalPoints by App.jsx's
 * handleGameOver), the displayed number stays at the same visual value
 * — persisted total has already absorbed the in-run score — but we
 * flash a gold glow on the big number to mark "this is now permanently
 * yours."
 */
export function PointsCard({ totalPoints, streak, runBonus = 0 }) {
  const displayed = totalPoints + runBonus;

  const [streakPulse, setStreakPulse] = useState(false);
  useEffect(() => {
    if (streak > 0) {
      setStreakPulse(true);
      const id = setTimeout(() => setStreakPulse(false), 700);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [streak]);

  // Convergence pulse: fires on the runBonus → 0 transition.
  const [convergePulse, setConvergePulse] = useState(false);
  const prevBonusRef = useRef(runBonus);
  useEffect(() => {
    const prev = prevBonusRef.current;
    prevBonusRef.current = runBonus;
    if (prev > 0 && runBonus === 0) {
      setConvergePulse(true);
      const id = setTimeout(() => setConvergePulse(false), 700);
      return () => clearTimeout(id);
    }
    return undefined;
  }, [runBonus]);

  const nextTier = TIERS.find((t) => t.pts > displayed);
  const progress = nextTier ? Math.min(100, (displayed / nextTier.pts) * 100) : 100;
  const projecting = runBonus > 0;

  return (
    <div className="card">
      <div className="points-hero">
        <div className="label">Your points {projecting && <span className="projecting-tag">LIVE</span>}</div>
        <div className={`big${convergePulse ? ' converge' : ''}${projecting ? ' projecting' : ''}`}>
          {fmt(displayed)}
        </div>
        <div className="sub">
          {nextTier ? <>{fmt(nextTier.pts - displayed)} to <b style={{ color: '#fff' }}>{nextTier.title}</b></> : <>All rewards unlocked</>}
        </div>
        <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.18)', marginTop: 14, overflow: 'hidden' }}>
          <div style={{ width: `${progress}%`, height: '100%', background: 'var(--capsule-gold)', borderRadius: 999, transition: 'width 420ms var(--ease-standard)' }} />
        </div>
        <div style={{ marginTop: 14, fontSize: 12, color: 'var(--teal-200)', display: 'flex', justifyContent: 'space-between' }}>
          <span>Day streak · <b className={streakPulse ? 'pulse' : ''} style={{ color: '#fff', display: 'inline-block' }}>{streak}</b></span>
          <span>Member since 2026</span>
        </div>
      </div>
    </div>
  );
}
