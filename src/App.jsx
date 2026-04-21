import { useState, useEffect, useRef, useCallback } from 'react';
import { TopBar } from './components/TopBar.jsx';
import { PageHead } from './components/PageHead.jsx';
import { HUD } from './components/HUD.jsx';
import { HealthStrip } from './components/HealthStrip.jsx';
import { DPad } from './components/DPad.jsx';
import { Toasts } from './components/Toasts.jsx';
import { PointsCard } from './components/side/PointsCard.jsx';
import { RewardsCard } from './components/side/RewardsCard.jsx';
import { LeaderboardCard } from './components/side/LeaderboardCard.jsx';
import { HowToModal } from './modals/HowToModal.jsx';
import { AlreadyPlayedModal } from './modals/AlreadyPlayedModal.jsx';
import { EndModal } from './modals/EndModal.jsx';
import { SignUpModal } from './modals/SignUpModal.jsx';
import { ClaimedModal } from './modals/ClaimedModal.jsx';
import { MazeEngine } from './game/engine.js';
import { generateDailyMaze } from './game/maze.js';
import { TIERS } from './state/tiers.js';
import { todayStr, yesterdayStr } from './state/dates.js';
import { GAME_STORAGE_KEY } from './state/brandConfig.js';
import { usePersistence } from './hooks/usePersistence.js';

export function App() {
  const canvasRef = useRef(null);
  const engineRef = useRef(null);
  const [snap, setSnap] = useState({
    score: 0, lives: 3, health: 20, pellets: 0, powers: 0, flares: 0,
    remaining: 0, elapsed: 0, win: false, gameOver: false,
  });
  const [modal, setModal] = useState('howto'); // howto | alreadyPlayed | end | signup | claimed | null
  const [toasts, setToasts] = useState([]);
  const [persisted, setPersisted] = usePersistence();
  const [earnedThisRun, setEarnedThisRun] = useState(0);
  const [isPractice, setIsPractice] = useState(false);
  const [claimedTier, setClaimedTier] = useState(null);
  const [running, setRunning] = useState(false);

  const completedToday = persisted.lastPlayed === todayStr();
  const isGuest = !persisted.user;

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
    const maze = generateDailyMaze('epavance-' + todayStr());
    const engine = new MazeEngine(canvasRef.current, maze, {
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
  }, [pushToast, setPersisted]);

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
  }, [pushToast, setPersisted]);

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
  }, [setPersisted]);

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
                localStorage.removeItem(GAME_STORAGE_KEY);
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
