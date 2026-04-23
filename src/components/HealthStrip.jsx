import { getHealthLabel } from '../state/healthLabel.js';

export function HealthStrip({ health }) {
  const state = getHealthLabel(health);
  return (
    <div className="health-strip" data-state={state.toLowerCase()}>
      <span className="label">{state}</span>
      <div className="health-bar">
        <div className="health-fill" style={{ width: `${health}%` }} />
      </div>
      <span className="health-val">{health}%</span>
    </div>
  );
}
