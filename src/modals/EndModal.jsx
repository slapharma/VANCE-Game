import { fmt } from '../state/dates.js';

export function EndModal({ snap, earned, isGuest, isPractice, onSignUp, onClose }) {
  const win = snap.win;
  return (
    <div className="overlay">
      <div className="modal">
        <div className="modal-head">
          <span className="eyebrow">{isPractice ? 'Practice complete' : win ? 'Daily maze complete' : 'Run ended'}</span>
          <h2>{win ? 'The gut wall is calm.' : 'Flares got through.'}</h2>
          <p>
            {isPractice
              ? 'Practice runs don\'t count toward your points or leaderboard — they\'re here to help you learn the maze.'
              : win
                ? 'You cleared every EPA molecule and earned the daily completion bonus. Points have been added to your account.'
                : 'Every EPA molecule you collected still earns points. Try again tomorrow for a fresh maze.'
            }
          </p>
        </div>
        <div className="modal-body">
          <div className="breakdown">
            <span className="lbl">EPA molecules ({snap.pellets})</span>
            <span className="val">+{fmt(snap.pellets * 10)}</span>
            <span className="lbl">EPA soft-gels ({snap.powers})</span>
            <span className="val">+{fmt(snap.powers * 50)}</span>
            <span className="lbl">Flares absorbed ({snap.flares})</span>
            <span className="val">+{fmt(snap.flares * 200)}</span>
            {win && <><span className="lbl">Daily completion</span><span className="val">+500</span></>}
            <span className="total-lbl">{isPractice ? 'Practice score' : 'Points earned'}</span>
            <span className="total-val">{isPractice ? fmt(snap.score) : fmt(earned)}</span>
          </div>
          {isGuest && !isPractice && (
            <div style={{ marginTop: 18, padding: 14, background: 'var(--teal-050)', border: '1px solid var(--teal-200)', borderRadius: 'var(--radius-md)' }}>
              <div style={{ fontSize: 13, fontWeight: 600, color: 'var(--fg-1)', marginBottom: 4 }}>
                Save these points to your EPAVANCE account
              </div>
              <div style={{ fontSize: 12.5, color: 'var(--fg-3)', lineHeight: 1.55 }}>
                Points expire in 24 hours for guests. Create a free account to keep them, track streaks, and redeem rewards against your next order.
              </div>
            </div>
          )}
        </div>
        <div className="modal-foot">
          {isGuest && !isPractice ? (
            <>
              <button className="btn btn-secondary" onClick={onClose}>Maybe later</button>
              <button className="btn btn-primary" onClick={onSignUp}>Save my {fmt(earned)} points</button>
            </>
          ) : (
            <button className="btn btn-primary btn-block" onClick={onClose}>Continue</button>
          )}
        </div>
      </div>
    </div>
  );
}
