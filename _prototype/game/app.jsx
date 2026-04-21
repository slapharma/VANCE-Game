// EPAVANCE Daily Calm — React UI layer
// Depends on engine.js (window.MazeEngine, generateDailyMaze)

const { useState, useEffect, useRef, useMemo, useCallback } = React;

// ---------- Helpers ----------
function todayStr() {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
function formatDate(d) {
  return d.toLocaleDateString('en-GB', { weekday: 'long', day: 'numeric', month: 'long' });
}
function fmt(n) { return n.toLocaleString('en-GB'); }

// ---------- Persistent state ----------
const LS_KEY = 'epavance_game_v1';
function loadState() {
  try {
    const raw = localStorage.getItem(LS_KEY);
    if (!raw) return null;
    return JSON.parse(raw);
  } catch { return null; }
}
function saveState(s) {
  try { localStorage.setItem(LS_KEY, JSON.stringify(s)); } catch {}
}

// ---------- Reward tiers ----------
const TIERS = [
  { pts: 500, title: 'IBD recipe guide', desc: 'Low-trigger meal plan, PDF' },
  { pts: 1500, title: '£5 off your next order', desc: 'Applied at checkout' },
  { pts: 3000, title: 'Free single-bottle add-on', desc: '30-capsule travel pack' },
  { pts: 5000, title: 'Monthly prize draw entry', desc: 'One entry per calendar month' },
];

// ---------- Subcomponents ----------
function Logo() {
  return (
    <img src="assets/logos/epavance-logo.png" alt="EPAVANCE" style={{ height: 24, display: 'block' }} />
  );
}

function TopBar({ totalPoints, user, onSignIn }) {
  return (
    <header className="topbar">
      <div className="topbar-inner">
        <Logo />
        <nav className="topbar-nav">
          <a href="#">Shop</a>
          <a href="#">The Science</a>
          <a href="#">IBD &amp; You</a>
          <a href="#" className="active">Daily Calm</a>
          <a href="#">For Clinicians</a>
        </nav>
        <div className="topbar-right">
          <div className="status">
            <span>Your points</span>
            <b style={{ color: 'var(--fg-brand-strong)', fontFamily: 'var(--font-display)', fontWeight: 700, fontVariantNumeric: 'tabular-nums' }}>{fmt(totalPoints)}</b>
          </div>
          {user ? (
            <div className="status">
              <div className="av">{user.initials}</div>
              <span>{user.name.split(' ')[0]}</span>
            </div>
          ) : (
            <button className="btn btn-secondary btn-sm" onClick={onSignIn}>Sign in</button>
          )}
        </div>
      </div>
    </header>
  );
}

function PageHead({ seed, completedToday }) {
  return (
    <div className="page-head">
      <div>
        <span className="eyebrow">Daily Calm · points game</span>
        <h1>Guide a gut cell through today's maze.</h1>
        <p>Collect EPA molecules, absorb inflammatory flares, and heal the gut wall. One maze per day — points stack toward rewards on your next EPAVANCE order.</p>
      </div>
      <div className="daily-badge">
        <span className="dot" />
        <span>Today · <b>{formatDate(new Date())}</b></span>
        {completedToday && <span style={{ color: 'var(--success)', fontWeight: 600, marginLeft: 4 }}>· Played</span>}
      </div>
    </div>
  );
}

function HUD({ snap, onStart, canStart, completedToday, onPractice }) {
  return (
    <div className="stage-head">
      <div className="hud-score">
        <div><span className="label">Score</span><span className="val brand">{fmt(snap.score)}</span></div>
        <div><span className="label">EPA</span><span className="val">{snap.pellets}</span></div>
        <div><span className="label">Flares</span><span className="val">{snap.flares}</span></div>
      </div>
      <div style={{ display: 'flex', alignItems: 'center', gap: 14 }}>
        <div className="lives" aria-label={`${snap.lives} lives remaining`}>
          {[0, 1, 2].map(i => (
            <span key={i} className={`life-pip${i < snap.lives ? '' : ' spent'}`} />
          ))}
        </div>
        {canStart && (
          completedToday
            ? <button className="btn btn-secondary btn-sm" onClick={onPractice}>Practice run</button>
            : <button className="btn btn-primary btn-sm" onClick={onStart}>Start run</button>
        )}
      </div>
    </div>
  );
}

function HealthStrip({ health }) {
  return (
    <div className="health-strip">
      <span className="label">Gut wall</span>
      <div className="health-bar">
        <div className="health-fill" style={{ width: `${health}%` }} />
      </div>
      <span className="health-val">{health}%</span>
    </div>
  );
}

function Toasts({ items }) {
  return (
    <div className="toast-stack">
      {items.map(t => (
        <div className="toast" key={t.id}>
          {t.text} {t.amt != null && <span className="amt">+{t.amt}</span>}
        </div>
      ))}
    </div>
  );
}

function DPad({ onDir }) {
  return (
    <div className="dpad">
      <button className="up" onClick={() => onDir(0, -1)} aria-label="Up">↑</button>
      <button className="left" onClick={() => onDir(-1, 0)} aria-label="Left">←</button>
      <button className="right" onClick={() => onDir(1, 0)} aria-label="Right">→</button>
      <button className="down" onClick={() => onDir(0, 1)} aria-label="Down">↓</button>
    </div>
  );
}

function PointsCard({ totalPoints, streak }) {
  const nextTier = TIERS.find(t => t.pts > totalPoints);
  const progress = nextTier ? Math.min(100, (totalPoints / nextTier.pts) * 100) : 100;
  return (
    <div className="card">
      <div className="points-hero">
        <div className="label">Your points</div>
        <div className="big">{fmt(totalPoints)}</div>
        <div className="sub">
          {nextTier ? <>{fmt(nextTier.pts - totalPoints)} to <b style={{ color: '#fff' }}>{nextTier.title}</b></> : <>All rewards unlocked</>}
        </div>
        <div style={{ height: 6, borderRadius: 999, background: 'rgba(255,255,255,0.18)', marginTop: 14, overflow: 'hidden' }}>
          <div style={{ width: `${progress}%`, height: '100%', background: 'var(--capsule-gold)', borderRadius: 999, transition: 'width 420ms var(--ease-standard)' }} />
        </div>
        <div style={{ marginTop: 14, fontSize: 12, color: 'var(--teal-200)', display: 'flex', justifyContent: 'space-between' }}>
          <span>Day streak · <b style={{ color: '#fff' }}>{streak}</b></span>
          <span>Member since 2026</span>
        </div>
      </div>
    </div>
  );
}

function RewardsCard({ totalPoints, claimed, onClaim }) {
  return (
    <div className="card">
      <div className="card-head"><span className="card-title">Redeem points</span></div>
      <div className="card-body" style={{ paddingTop: 0 }}>
        {TIERS.map(t => {
          const isClaimed = claimed.includes(t.pts);
          const ready = totalPoints >= t.pts && !isClaimed;
          return (
            <div className="tier" key={t.pts}>
              <div className="pts">{fmt(t.pts)}</div>
              <div>
                <div className="title">{t.title}</div>
                <div className="desc">{t.desc}</div>
              </div>
              {isClaimed ? (
                <span className="state claimed">Claimed</span>
              ) : ready ? (
                <button className="btn btn-primary btn-sm" onClick={() => onClaim(t.pts)}>Redeem</button>
              ) : (
                <span className="state locked">Locked</span>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function LeaderboardCard({ todayScore, name, hasScore }) {
  // Deterministic mock leaders for today, always above/below the user
  const mocks = useMemo(() => {
    const rng = window.rngFromString('leaderboard-' + todayStr());
    const names = ['Amelia P.', 'Jonas K.', 'Priya S.', 'Oliver M.', 'Sana R.', 'Rhea D.', 'Leo F.', 'Mina T.'];
    return names.map((n) => ({
      name: n,
      score: Math.round(2200 + rng() * 2800),
    })).sort((a, b) => b.score - a.score);
  }, []);

  const withYou = useMemo(() => {
    if (!hasScore) return mocks.slice(0, 6);
    const list = [...mocks, { name: name + ' (you)', score: todayScore, you: true }];
    list.sort((a, b) => b.score - a.score);
    // trim to 7, but always include you
    const youIdx = list.findIndex(r => r.you);
    if (youIdx < 7) return list.slice(0, 7);
    return [...list.slice(0, 5), list[youIdx - 1], list[youIdx]];
  }, [mocks, todayScore, hasScore, name]);

  return (
    <div className="card">
      <div className="card-head">
        <span className="card-title">Today's leaderboard</span>
        <span style={{ fontSize: 11, color: 'var(--fg-3)' }}>Resets at 00:00 UTC</span>
      </div>
      <div className="card-body">
        {withYou.map((r, i) => (
          <div key={i} className={`board-row${r.you ? ' you' : ''}`}>
            <span className="rk">{i + 1}</span>
            <span className="nm">{r.name}</span>
            <span className="sc">{fmt(r.score)}</span>
          </div>
        ))}
        {!hasScore && (
          <div style={{ fontSize: 12, color: 'var(--fg-3)', marginTop: 10, textAlign: 'center' }}>Finish today's run to place on the board.</div>
        )}
      </div>
    </div>
  );
}

// ---------- Modals ----------
function HowToModal({ onStart }) {
  return (
    <div className="overlay">
      <div className="modal">
        <div className="modal-head">
          <span className="eyebrow">Daily Calm · how to play</span>
          <h2>You are a gut cell.<br/>Guide the gut wall back to calm.</h2>
          <p>Today's maze regenerates at midnight UTC. You have three attempts, one run only — play mindfully.</p>
        </div>
        <div className="modal-body">
          <div className="legend">
            <div className="legend-item">
              <span className="sw villi" />
              <span className="txt"><b>Villi — you</b>A healthy gut-lining cell.</span>
            </div>
            <div className="legend-item">
              <span className="sw"><span className="dot-s" /></span>
              <span className="txt"><b>EPA molecule</b>+10 points · heals wall</span>
            </div>
            <div className="legend-item">
              <span className="sw gold" />
              <span className="txt"><b>EPA soft-gel</b>+50 · calms flares 7s</span>
            </div>
            <div className="legend-item">
              <span className="sw flare" />
              <span className="txt"><b>Flare</b>Avoid — or absorb while calmed for +200</span>
            </div>
          </div>
          <div style={{ marginTop: 18, fontSize: 13, color: 'var(--fg-3)' }}>
            Move with <span className="kbd">↑</span><span className="kbd">↓</span><span className="kbd">←</span><span className="kbd">→</span> or <span className="kbd">W</span><span className="kbd">A</span><span className="kbd">S</span><span className="kbd">D</span>. Clear every molecule to earn the daily completion bonus.
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn btn-primary btn-block" onClick={onStart}>Start today's run</button>
        </div>
      </div>
    </div>
  );
}

function AlreadyPlayedModal({ todayScore, onReplay, onClose }) {
  return (
    <div className="overlay">
      <div className="modal">
        <div className="modal-head">
          <span className="eyebrow">Already played today</span>
          <h2>Your run is logged.</h2>
          <p>You scored <b style={{ color: 'var(--fg-brand-strong)', fontFamily: 'var(--font-display)' }}>{fmt(todayScore)}</b> on today's maze. A new maze unlocks at midnight UTC. Come back tomorrow to keep your streak alive.</p>
        </div>
        <div className="modal-foot">
          <button className="btn btn-secondary" onClick={onReplay}>Practice run (no points)</button>
          <button className="btn btn-primary" onClick={onClose}>View rewards</button>
        </div>
      </div>
    </div>
  );
}

function EndModal({ snap, earned, isGuest, isPractice, onSignUp, onClose }) {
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

function SignUpModal({ pendingPoints, onComplete, onClose }) {
  const [email, setEmail] = useState('');
  const [name, setName] = useState('');
  const [err, setErr] = useState('');
  const submit = () => {
    if (!/^\S+@\S+\.\S+$/.test(email)) { setErr('Please enter a valid email.'); return; }
    if (!name.trim()) { setErr('What should we call you?'); return; }
    onComplete({ email, name: name.trim() });
  };
  return (
    <div className="overlay">
      <div className="modal">
        <div className="modal-head">
          <span className="eyebrow">Create account</span>
          <h2>Save your points.</h2>
          <p>We'll add <b style={{ color: 'var(--fg-brand-strong)' }}>{fmt(pendingPoints)}</b> to your new EPAVANCE account and unlock the rewards dashboard.</p>
        </div>
        <div className="modal-body">
          <div className="form-row">
            <input placeholder="Your name" value={name} onChange={e => { setName(e.target.value); setErr(''); }} />
          </div>
          <div className="form-row">
            <input type="email" placeholder="you@example.com" value={email} onChange={e => { setEmail(e.target.value); setErr(''); }} />
          </div>
          {err && <div style={{ color: 'var(--danger)', fontSize: 12.5, marginTop: 8 }}>{err}</div>}
          <div style={{ fontSize: 11.5, color: 'var(--fg-3)', marginTop: 14, lineHeight: 1.55 }}>
            By continuing you agree to our terms. EPAVANCE is a Food for Special Medical Purposes and should be used under medical supervision.
          </div>
        </div>
        <div className="modal-foot">
          <button className="btn btn-ghost" onClick={onClose}>Not now</button>
          <button className="btn btn-primary" onClick={submit}>Create account &amp; save points</button>
        </div>
      </div>
    </div>
  );
}

function ClaimedModal({ tier, onClose }) {
  return (
    <div className="overlay">
      <div className="modal">
        <div className="modal-head">
          <span className="eyebrow">Reward redeemed</span>
          <h2>{tier.title}</h2>
          <p>{tier.desc}. We've emailed the code to your inbox — it will also apply automatically at checkout on your next EPAVANCE order.</p>
        </div>
        <div className="modal-foot">
          <button className="btn btn-primary btn-block" onClick={onClose}>Back to game</button>
        </div>
      </div>
    </div>
  );
}

// ---------- Main App ----------
function App() {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const [snap, setSnap] = useState({ score: 0, lives: 3, health: 20, pellets: 0, powers: 0, flares: 0, remaining: 0, elapsed: 0, win: false, gameOver: false });
  const [modal, setModal] = useState('howto'); // howto | alreadyPlayed | end | signup | claimed | null
  const [toasts, setToasts] = useState([]);
  const [persisted, setPersisted] = useState(() => {
    return loadState() || {
      totalPoints: 0,
      user: null,
      claimed: [],
      lastPlayed: null,
      lastScore: 0,
      streak: 0,
    };
  });
  const [earnedThisRun, setEarnedThisRun] = useState(0);
  const [isPractice, setIsPractice] = useState(false);
  const [claimedTier, setClaimedTier] = useState(null);
  const [running, setRunning] = useState(false);

  const completedToday = persisted.lastPlayed === todayStr();
  const isGuest = !persisted.user;

  // Persist on change
  useEffect(() => { saveState(persisted); }, [persisted]);

  const pushToast = useCallback((text, amt) => {
    const id = Math.random().toString(36).slice(2);
    setToasts(ts => [...ts, { id, text, amt }]);
    setTimeout(() => setToasts(ts => ts.filter(t => t.id !== id)), 1800);
  }, []);

  const startGame = useCallback((practice = false) => {
    setIsPractice(practice);
    setEarnedThisRun(0);
    // tear down previous
    if (engineRef.current) engineRef.current.stop();
    const maze = window.generateDailyMaze('epavance-' + todayStr());
    const engine = new window.MazeEngine(canvasRef.current, maze, {
      onEvent: (e) => {
        if (e.type === 'dot') { /* too frequent, skip toast */ }
        else if (e.type === 'power') pushToast('Soft-gel collected', e.score);
        else if (e.type === 'flare') pushToast(`${e.name} flare absorbed`, e.score);
        else if (e.type === 'hit') pushToast('Inflammation contact — life lost');
        else if (e.type === 'win') pushToast('Daily maze complete', 500);
      },
    });
    engineRef.current = engine;
    engine.start();
    setRunning(true);
    setModal(null);
    // start a polling snapshot so React HUD updates
    const t = setInterval(() => {
      if (!engineRef.current) { clearInterval(t); return; }
      const s = engineRef.current.snapshot();
      setSnap(s);
      if (s.gameOver) {
        clearInterval(t);
        engineRef.current.pause(true);
        setRunning(false);
        const earned = practice ? 0 : s.score;
        setEarnedThisRun(earned);
        if (!practice) {
          setPersisted(p => {
            const wasYesterday = p.lastPlayed === yesterdayStr();
            return {
              ...p,
              totalPoints: (p.totalPoints || 0) + earned,
              lastPlayed: todayStr(),
              lastScore: s.score,
              streak: wasYesterday ? (p.streak || 0) + 1 : 1,
            };
          });
        }
        setTimeout(() => setModal('end'), 600);
      }
    }, 120);
  }, [pushToast]);

  const yesterdayStr = () => {
    const d = new Date(); d.setDate(d.getDate() - 1);
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
  };

  useEffect(() => {
    // If already played today, prompt practice / rewards
    if (completedToday) setModal('alreadyPlayed');
  }, []);

  useEffect(() => {
    return () => { if (engineRef.current) engineRef.current.stop(); };
  }, []);

  const setDir = useCallback((dx, dy) => {
    if (engineRef.current) engineRef.current.setDir(dx, dy);
  }, []);

  const onSignUp = useCallback(() => setModal('signup'), []);
  const onSignUpComplete = useCallback(({ email, name }) => {
    const initials = name.split(/\s+/).map(s => s[0]).slice(0, 2).join('').toUpperCase();
    setPersisted(p => ({ ...p, user: { email, name, initials } }));
    setModal(null);
    pushToast(`Welcome, ${name.split(' ')[0]}`, null);
  }, [pushToast]);

  const onClaim = useCallback((ptsCost) => {
    const tier = TIERS.find(t => t.pts === ptsCost);
    if (!tier) return;
    setPersisted(p => ({
      ...p,
      claimed: [...p.claimed, ptsCost],
      // Note: we're not deducting points — this is loyalty-style "unlock at tier", consistent with many rewards programs.
      // If you want spend-style, change to: totalPoints: p.totalPoints - ptsCost
    }));
    setClaimedTier(tier);
    setModal('claimed');
  }, []);

  const endModal = modal === 'end' ? (
    <EndModal
      snap={snap}
      earned={earnedThisRun}
      isGuest={isGuest}
      isPractice={isPractice}
      onSignUp={onSignUp}
      onClose={() => setModal(null)}
    />
  ) : null;

  return (
    <div className="app">
      <TopBar totalPoints={persisted.totalPoints} user={persisted.user} onSignIn={onSignUp} />
      <PageHead completedToday={completedToday} />
      <div className="game-wrap">
        <section className="stage" data-screen-label="Game Stage">
          <HUD snap={snap} onStart={() => startGame(false)} canStart={!running} completedToday={completedToday} onPractice={() => startGame(true)} />
          <div className="canvas-holder">
            <Toasts items={toasts} />
            <canvas ref={canvasRef} />
            <DPad onDir={setDir} />
            {modal === 'howto' && <HowToModal onStart={() => startGame(false)} />}
            {modal === 'alreadyPlayed' && (
              <AlreadyPlayedModal
                todayScore={persisted.lastScore}
                onReplay={() => startGame(true)}
                onClose={() => setModal(null)}
              />
            )}
            {endModal}
            {modal === 'signup' && (
              <SignUpModal pendingPoints={earnedThisRun} onComplete={onSignUpComplete} onClose={() => setModal(null)} />
            )}
            {modal === 'claimed' && claimedTier && (
              <ClaimedModal tier={claimedTier} onClose={() => { setModal(null); setClaimedTier(null); }} />
            )}
          </div>
          <HealthStrip health={snap.health} />
        </section>
        <aside className="side">
          <PointsCard totalPoints={persisted.totalPoints} streak={persisted.streak || 0} />
          <RewardsCard totalPoints={persisted.totalPoints} claimed={persisted.claimed} onClaim={onClaim} />
          <LeaderboardCard
            todayScore={persisted.lastScore}
            name={persisted.user ? persisted.user.name.split(' ')[0] : 'You'}
            hasScore={completedToday}
          />
          <button
            className="btn btn-ghost btn-sm"
            onClick={() => {
              if (confirm('Reset all local points and progress? (this clears the demo only — real accounts are unaffected)')) {
                localStorage.removeItem(LS_KEY);
                location.reload();
              }
            }}
            style={{ alignSelf: 'flex-end' }}
          >
            Reset demo data
          </button>
        </aside>
      </div>
    </div>
  );
}

ReactDOM.createRoot(document.getElementById('root')).render(<App />);
