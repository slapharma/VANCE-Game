# Handoff: EPAVANCE Daily Calm — Gamified Loyalty

## Overview

**Daily Calm** is an interactive, product-relevant loyalty game for EPAVANCE — a Food for Special Medical Purposes (FSMP) for the dietary management of IBD. It's a Pac-Man remix where players guide a friendly gut-lining cell ("Villi") through a daily-regenerated maze, collecting EPA molecules and soft-gel capsules while avoiding three "inflammatory flare" ghosts. Completing runs earns points toward tiered rewards on the next EPAVANCE order.

The game is designed to:
- Engage both existing customers (logged in, earning loyalty points) and prospective customers (guest play → sign-up prompt to save points)
- Reinforce the EPAVANCE visual brand without making regulated health claims
- Create a daily-return habit loop (one scored run per day, deterministic seed, optional practice mode after)

## About the Design Files

The files bundled here are **design references created in HTML** — a working prototype demonstrating intended visual design, copy, interaction model, and game mechanics. They are **not production code to ship directly**.

Your task is to **recreate this design in EPAVANCE's production codebase** using its existing stack, component library, design tokens, analytics, auth, and rewards integration. If no target framework has been chosen yet, a React + TypeScript + Vite + Tailwind stack is appropriate for a marketing/ecommerce game surface, with the canvas game loop staying in plain TypeScript.

## Fidelity

**High-fidelity (hifi).** Colors, typography, spacing, game mechanics, copy, and interaction states are final and should be matched closely. The developer should recreate these pixel-for-pixel using the EPAVANCE design system tokens (which match the tokens documented below) and production-grade components.

The single exception: the **leaderboard is mocked** with deterministic fake names — it needs real backend integration.

---

## Screens / Views

The entire game lives in a single page with three persistent regions (topbar, page head, main two-column layout) plus five modal states rendered inside the game stage.

### 1. Topbar (sticky)

- **Layout**: Full-width sticky bar, 14px vertical padding, 1px hairline bottom border, `backdrop-filter: blur(12px)` on a 92%-white background.
- **Contents** (left to right): EPAVANCE logo (24px tall) · nav links (Shop, The Science, IBD & You, **Daily Calm** [active], For Clinicians) at 14px · spacer · Points display ("Your points 1,450" — teal display font, tabular nums) · Sign-in button OR user avatar chip (26px teal-tinted circle with initials).
- Active nav link: `--fg-brand-strong` color, weight 600.

### 2. Page Head

- **Layout**: Max-width 1200px, 40px top / 24px bottom padding; flex-wrap split with title block on the left and a "Today · date" pill on the right.
- **Title block**:
  - Eyebrow: "DAILY CALM · POINTS GAME" (uppercase, letter-spacing 0.14em, teal-700, 12px, weight 600)
  - H1: "Guide a gut cell through today's maze." (40px, line-height 1.05, -0.02em letter-spacing, weight 700)
  - Body: Max-width 560px, 15px, `--fg-3` color — "Collect EPA molecules, absorb inflammatory flares, and heal the gut wall. One maze per day — points stack toward rewards on your next EPAVANCE order."
- **Date pill**: White rounded-pill (radius-pill), 1px hairline border, shadow-xs. Contents: 8px green status dot with soft glow · "Today · **Monday, 21 April**" · optional "· Played" in `--success` when completed.

### 3. Main Layout — Game Stage + Side Panel

- **Grid**: 1fr (stage) 320px (aside), 24px gap, 1200px max-width. Collapses to single column at 1000px.

### 3a. Game Stage (left column)

White card, `--radius-xl` (22px) corners, `--border-hairline` border, `--shadow-sm`. Three stacked regions:

**Stage head (HUD bar)**
- 16px × 22px padding, bottom hairline border, flex space-between.
- Left: three stat groups (Score · EPA · Flares). Label is uppercase 11px letter-spacing 0.14em `--fg-3` weight 600. Value is Outfit 22px weight 700 tabular-nums, -0.01em tracking. Score value uses `--fg-brand-strong`.
- Right: lives row (3 × 18px capsule-gold circles with inset shadow highlight; spent lives become `--ink-100` flat) + **Start run** button (btn-primary sm, appears when not running; switches to "Practice run" btn-secondary sm if today's maze is already completed).

**Canvas holder**
- Background: `linear-gradient(180deg, #eaf7f7, #def4f4)`, 24px padding, min-height 560px, flex-center.
- Canvas is logically 494px × 546px (19 tiles wide × 21 tall × 26px tile size); styled `max-width:100%` with `aspect-ratio` preserved. Device-pixel-ratio-aware (up to 2×).
- Rounded-corner 14px, 1px inner ring `rgba(0,77,77,0.06)`, shadow-sm.
- Toast stack anchored top-center (dark pill, +amount in capsule-gold display font).
- Mobile D-pad: bottom-right, only shown on `@media (pointer: coarse)`, 3×3 grid of 48px white-blurred buttons.
- Modal overlays (see §4) render absolutely positioned inside this holder.

**Health strip**
- 14×22px padding, top hairline, three-column grid (label · bar · %).
- Label "GUT WALL" (uppercase 11px).
- Bar: 10px tall, `--ink-100` track, radius 999px, fill is `linear-gradient(90deg, --teal-300, --teal-500)` with 420ms ease-standard width transition.
- Value: Outfit 14px weight 600, `--fg-brand-strong`, tabular-nums.

### 3b. Side Panel (right column, 320px)

Four stacked cards, 16px gap.

**Points hero card** (`--radius-lg`)
- Body has gradient `135deg, --teal-700 → --teal-900`, white text, radial highlight `110% -20%` at 12% white.
- "YOUR POINTS" eyebrow in `--teal-200`.
- Big number: Outfit 44px weight 800 -0.02em tracking, tabular-nums.
- Sub: `--teal-200` "{X} to **{next tier name}**".
- Progress bar: 6px, 18% white track, `--capsule-gold` fill, 420ms transition.
- Footer row: "Day streak · **N**" / "Member since 2026", 12px.

**Redeem points card**
- "REDEEM POINTS" card-title eyebrow.
- Four tier rows, grid `60px 1fr auto`, 12px gap, 12px vertical padding, hairline bottom dividers (last row has none):
  - Col 1: tier pts in Outfit 15px weight 700 `--fg-brand-strong` tabular-nums
  - Col 2: title (13.5px weight 600 `--fg-1`) + desc (12px `--fg-3`)
  - Col 3: state chip — `locked` (ink-100 bg, fg-3) / `ready` (button btn-primary sm "Redeem") / `claimed` (teal-100 bg, teal-700). Chips are 11px uppercase letter-spacing 0.1em weight 600, 4×8px padding, 999px radius.

Tiers (final copy):
| pts | title | desc |
|---|---|---|
| 500 | IBD recipe guide | Low-trigger meal plan, PDF |
| 1,500 | £5 off your next order | Applied at checkout |
| 3,000 | Free single-bottle add-on | 30-capsule travel pack |
| 5,000 | Monthly prize draw entry | One entry per calendar month |

**Today's leaderboard card**
- Header: "TODAY'S LEADERBOARD" + small "Resets at 00:00 UTC" meta right-aligned.
- Rows: 28px rank · name · score (grid), 13.5px, dashed bottom divider. Rank is Outfit weight 700 tabular-nums `--fg-3`.
- User's row highlighted: `--teal-050` background, teal rank color, `--fg-1` name weight 600, 8px radius, -8px horizontal margin. Row reads "{Name} (you)".
- When the user hasn't played: small 12px `--fg-3` line — "Finish today's run to place on the board."
- **Replace mock data with backend integration** — see §5.

**Reset demo data** ghost button, right-aligned, btn-sm. Remove in production.

---

### 4. Modals (rendered inside the canvas holder, centered, backdrop-blur 6px)

All modals share: `--paper` card, 520px max-width, `--radius-xl`, `--shadow-lg`, fade-in 260ms, slide-up 320ms `--ease-emphasis`.

**A. How to play** (initial state, first visit)
- Eyebrow "DAILY CALM · HOW TO PLAY".
- H2 "You are a gut cell.<br/>Guide the gut wall back to calm." (28px, 1.15 line-height).
- Body: "Today's maze regenerates at midnight UTC. You have three attempts, one run only — play mindfully."
- 2×2 legend grid (Villi / EPA molecule / EPA soft-gel / Flare) with 24px swatch and b/description two-line text.
- Controls line with `<kbd>↑↓←→</kbd>` / `<kbd>WASD</kbd>` chips.
- Primary full-width: "Start today's run".

**B. Already played today**
- Eyebrow "ALREADY PLAYED TODAY".
- H2 "Your run is logged."
- Body: "You scored **{score}** on today's maze. A new maze unlocks at midnight UTC. Come back tomorrow to keep your streak alive."
- Buttons: "Practice run (no points)" (secondary), "View rewards" (primary).

**C. Run ended / Daily maze complete**
- Eyebrow: "DAILY MAZE COMPLETE" / "RUN ENDED" / "PRACTICE COMPLETE".
- H2: "The gut wall is calm." / "Flares got through."
- Breakdown block (ink-050 bg, hairline border, radius-md):
  - EPA molecules (N) · +N0
  - EPA soft-gels (N) · +N×50
  - Flares absorbed (N) · +N×200
  - (if win) Daily completion · +500
  - Points earned (total, bold 15px, `--fg-brand-strong` display font)
- **Guest-only** teal banner: "Save these points to your EPAVANCE account — Points expire in 24 hours for guests. Create a free account to keep them, track streaks, and redeem rewards against your next order."
- Buttons: guest+scored → "Maybe later" + "Save my {X} points"; otherwise → "Continue".

**D. Sign up**
- Eyebrow "CREATE ACCOUNT", H2 "Save your points.", Body lead with pending points count highlighted.
- Two stacked inputs: Name, Email. 11×14px padding, `--border-strong`, `--radius-md`, focus state `--teal-500` border + `--shadow-ring-brand`.
- Terms line: 11.5px `--fg-3`, 1.55 line-height — "By continuing you agree to our terms. EPAVANCE is a Food for Special Medical Purposes and should be used under medical supervision."
- Buttons: "Not now" (ghost), "Create account & save points" (primary).

**E. Reward claimed**
- Eyebrow "REWARD REDEEMED", H2 = tier title, body = tier desc + "We've emailed the code to your inbox — it will also apply automatically at checkout on your next EPAVANCE order."
- Primary full-width: "Back to game".

---

## Game Mechanics & Interactions

### Maze

- **Size**: 19 × 21 tiles. Tile size 26 CSS px.
- **Daily seed**: `epavance-YYYY-MM-DD` hashed via FNV-1a → mulberry32 PRNG. Same date = identical maze for all players.
- **Generation**: Randomized recursive-backtracker carve on the left half (10 cols), ~14 extra passages opened for loops (Pac-Man feel), then mirrored horizontally for symmetry. Central 5×3 ghost pen with a gate tile on top. Horizontal tunnel at row 10 (left-right wraparound). 4 power capsules placed near corners.
- **Walls** render as rounded 4px-radius inset blocks (glow + 2px stroke). Wall color interpolates with health: from inflamed `rgb(201,138,142)` at health=0 to healed `rgb(0,128,128)` at health=100. This is the core novel product twist — **as you collect EPA, the gut wall visually heals in real time**.

### Player ("Villi", a gut-lining cell)

- Teal gradient circle (radial `#4ca6a6 → #006666`), dark teal rim, white nucleus highlight top-left, `--teal-500` halo.
- Mouth animates via sine wave on mouthPhase (opens/closes 0–0.6 rad), oriented to current direction.
- Movement: 0.095 tiles/ms (grid-based, turns only allowed near tile centers). Perpendicular axis snaps to grid.
- Controls: Arrow keys, WASD, mobile D-pad. `nextDir` buffered; turn executes when possible.

### Flares (3 ghosts, not 4)

Each has a distinct behavior; names deliberately clinical, not scary:
| Name | Color | Targeting |
|---|---|---|
| Acute | `#b4443a` (danger brick) | Direct chase — targets player tile |
| Chronic | `#c08a2e` (warning amber) | Ambush — targets 4 tiles ahead of player |
| Fatigue | `#8b5a6d` (muted rose) | Flanker — targets player offset by dir vector |

States: `penned` → `chase` (after 800/1150/1500ms staggered release) → `scared` (7s after power pellet; cyan-teal body w/ teal eyes, random fleeing direction) → `eaten` (eyes only, return to pen, respawn). Flashing during last 2s of `scared`. Base speed 0.07 tiles/ms + scaling with pellets eaten; eaten speed 0.18; scared speed 0.045.

### Scoring

- EPA molecule: **+10**, +0.35% health
- EPA soft-gel power capsule: **+50**, +8% health, triggers 7s scare
- Flare absorbed (during scare): **+200**, +4% health
- Daily completion bonus (all pellets cleared): **+500**
- Collision with flare: -1 life, -15% health, reset positions. 3 lives total.

### Lifecycle

1. First load → How-to modal.
2. If `lastPlayed === today` → "Already played today" modal instead.
3. Click Start → teardown previous engine if any, generate today's maze, mount canvas, start 120ms snapshot poll → React HUD updates.
4. Game over (win or lives=0) → pause, save (if not practice), show End modal after 600ms.
5. If guest with earned points → End modal → Sign up modal → save user → confirmation toast.

### Daily / streak rules

- Scored run allowed only if `lastPlayed !== today`.
- Practice runs always available after the scored run; they never modify points, streak, or leaderboard.
- Streak: increments only if `lastPlayed === yesterday`, otherwise resets to 1.

---

## State Management

Local (per-session React state):
- `snap`: `{score, lives, health, pellets, powers, flares, remaining, elapsed, win, gameOver}` — polled from engine at 120ms.
- `modal`: one of `howto | alreadyPlayed | end | signup | claimed | null`.
- `toasts`, `earnedThisRun`, `isPractice`, `claimedTier`, `running`.

Persisted (localStorage key `epavance_game_v1` — replace with backend in production):
```ts
{
  totalPoints: number,
  user: { email, name, initials } | null,
  claimed: number[],           // array of claimed tier pts values
  lastPlayed: "YYYY-MM-DD" | null,
  lastScore: number,
  streak: number,
}
```

### Backend integration points

1. **Auth**: Replace the in-modal "Create account" handler with the real EPAVANCE auth flow (magic-link / password / SSO). Transfer pending guest points to the new account server-side.
2. **Points ledger**: Write scored-run totals to the customer's loyalty wallet. Server should validate: one scored run per calendar day per customer (guard against client-side tampering).
3. **Daily seed**: Server should return the canonical seed + any active event overrides, so the server can validate submitted scores against expected pellet counts.
4. **Leaderboard**: Replace mocked deterministic names with a real top-N query for today, plus the current user's row if not in top N. Privacy: display first name + last initial.
5. **Reward redemption**: The Redeem button currently unlocks tiers without deducting points (loyalty-style "earn to unlock"). Confirm with product whether this is intended or spend-style (`totalPoints -= tier.pts`); swap logic accordingly and issue real discount codes via email.

---

## Design Tokens

All tokens match the EPAVANCE `colors_and_type.css` shipped in `/styles/colors_and_type.css` (included in this handoff).

### Colors
```
--teal-900: #004d4d   --teal-700: #006666   --teal-500: #008080 (PRIMARY)
--teal-400: #4ca6a6   --teal-300: #78bfbf   --teal-200: #aedbdb
--teal-100: #def4f4   --teal-050: #f4ffff

--ink-900: #0f1f24    --ink-700: #2a3b41    --ink-500: #5b6c72
--ink-300: #97a6aa    --ink-200: #c7d1d3    --ink-100: #e6ecee
--ink-050: #f4f7f8    --paper: #ffffff

--success: #2e8a6b    --warning: #c08a2e    --danger: #b4443a
--capsule-gold: #d9a84a   (lifted from product photography — soft-gel color)
```

Flare palette (in-game only): `#b4443a` / `#c08a2e` / `#8b5a6d`.

### Typography

- **Family**: Outfit (variable 100–900), loaded from `/fonts/Outfit-VariableFont_wght.ttf`. Fallback `'Segoe UI', system-ui, -apple-system, sans-serif`.
- Display scale used: display-md 44px / h1 36px (page uses 40px override) / h2 28px / body 16px / body-sm 14px / caption 12px / eyebrow 12px uppercase letter-spacing 0.14em.
- Weights: 400/500/600/700/800.
- All score numerals use `font-variant-numeric: tabular-nums`.

### Spacing (4px base)
`4 · 8 · 12 · 16 · 24 · 32 · 48 · 64 · 96`

### Radius
`xs 2 · sm 4 · md 8 (buttons/inputs) · lg 14 (cards) · xl 22 (stage, modals) · pill 999`

### Elevation
```
--shadow-xs: 0 1px 2px rgba(0,77,77,0.06)
--shadow-sm: 0 2px 6px rgba(0,77,77,0.08)
--shadow-md: 0 6px 18px rgba(0,77,77,0.10)
--shadow-lg: 0 18px 40px rgba(0,77,77,0.14)
--shadow-ring-brand: 0 0 0 3px rgba(0,128,128,0.25)
```

### Motion
```
--ease-standard: cubic-bezier(0.2, 0.6, 0.2, 1)
--ease-emphasis: cubic-bezier(0.2, 0.8, 0.1, 1)
--dur-fast: 120ms · --dur-base: 220ms · --dur-slow: 420ms
```

---

## Regulatory / Copy Constraints

EPAVANCE is a **Food for Special Medical Purposes (FSMP)** for the dietary management of IBD. All in-game copy has been reviewed for reg-safe framing:

- No therapeutic claims ("cures", "treats", "reduces inflammation") — the game uses gameplay metaphor only (collect EPA, "heal the gut wall" is a visual mechanic, not a claim).
- The footer-style disclaimer appears in the sign-up modal: "EPAVANCE is a Food for Special Medical Purposes and should be used under medical supervision."
- "Flares" are framed as game entities, not as a representation of real IBD symptoms.
- Any copy changes should go through the Vance Medical regulatory reviewer.

---

## Assets

- `assets/logos/epavance-logo.png` — EPAVANCE brand mark (used in topbar)
- `styles/fonts/Outfit-VariableFont_wght.ttf` — brand typeface
- Packaging image was copied but is not used in the current design — safe to omit.

All other visuals (player, flares, pellets, capsules, maze walls) are drawn with Canvas 2D primitives — no sprite sheets to ship.

---

## Files in this handoff

- `Daily Calm.html` — app shell (loads React 18.3.1 + Babel standalone)
- `game/engine.js` — maze generator (seeded daily) + canvas game engine (player, ghosts, collision, scoring, rendering)
- `game/app.jsx` — React UI layer (topbar, HUD, modals, side panel, persistence)
- `styles/colors_and_type.css` — full design token system
- `styles/game.css` — game-specific layout (stage, modals, cards, HUD, D-pad, toasts)
- `assets/logos/epavance-logo.png`
- `styles/fonts/Outfit-VariableFont_wght.ttf`

### Recommended target structure (React + TS)

```
src/
  routes/daily-calm/
    index.tsx                 ← page
    HUD.tsx
    SidePanel.tsx
    modals/
      HowToModal.tsx
      AlreadyPlayedModal.tsx
      EndModal.tsx
      SignUpModal.tsx
      ClaimedModal.tsx
  game/
    engine.ts                 ← port from engine.js (keep the Canvas loop in TS, not React)
    maze.ts                   ← generateDailyMaze + seeded RNG
    types.ts
  api/
    loyalty.ts                ← points, streak, claims
    leaderboard.ts            ← today's top N
```

The engine should stay imperative (RAF loop, not React-reconciled). Poll `engine.snapshot()` from a React `useEffect` interval — that pattern works well and avoids per-frame rerenders.

---

## Open questions for product

1. Redeem UX — earn-to-unlock (current) vs. spend (deduct pts)?
2. Daily seed: UTC or customer's local timezone? (Current: UTC.)
3. Abandoning a run mid-play — does that burn today's attempt, or only scoring ends count?
4. Leaderboard scope — global, country, or clinician-community?
5. Is there a "streak freeze" / grace mechanic for missed days, or should streaks hard-reset after one skipped day?
