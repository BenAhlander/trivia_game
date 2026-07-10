# ⚡ BLITZ TRIVIA — Product & Technical Specification

**Version:** 1.0 (MVP)
**Date:** 2026-07-10
**Status:** Ready to build
**Platform:** Web app (React), hosted on Vercel
**Constraint:** No database in MVP — all state is client-side (bundled JSON + `localStorage`)

---

## 1. Product Vision

Blitz Trivia is a fast, bright, unreasonably fun timed trivia game. You pick a category (or "All Mixed"), the clock starts, and you answer **as many questions as you can before time runs out**. Every correct answer feels like a slot-machine win: color, sound, streak fire, combo multipliers, and a score counter that ticks up like a fruit machine.

The design goal is simple: **the player should always be 3 seconds away from another dopamine hit, and always one run away from beating their best.**

### Design pillars

1. **Instant gratification** — zero loading, zero friction, feedback within 100ms of every tap.
2. **"One more run" loop** — every game ends by showing the player how close they were to a new record, a new rank, or a streak milestone.
3. **Juice everything** — nothing on screen just *happens*; it pops, bounces, shakes, glows, or explodes.
4. **Fair but escalating** — anyone can play, but streak/combo mechanics reward mastery and speed.

---

## 2. The Psychology Playbook (Dopamine Mechanics)

These are the specific, named techniques the game is built around. Every feature in section 3 maps back to one or more of these.

| # | Technique | How Blitz Trivia uses it |
|---|-----------|--------------------------|
| P1 | **Variable reward** | Random bonus events mid-run: "Golden Question" (3× points), "Frenzy Mode" (10s of double points), surprise "+5s time" drops. Player never knows when the jackpot question is coming. |
| P2 | **Streaks & loss aversion** | Answer streak with escalating fire visuals (🔥 → 🔥🔥 → ⚡INFERNO). Breaking a streak *hurts* (screen desaturates for a beat) — players replay to avoid losing it. Daily play streak persisted in localStorage. |
| P3 | **Near-miss framing** | End screen always frames the result against the closest goal: "12 points from your best!" / "2 more correct = Gold rank." Near-misses drive replays harder than wins. |
| P4 | **Combo/multiplier escalation** | Consecutive correct answers ramp a multiplier (×1 → ×2 → ×3 → ×5). Visible multiplier meter fills with every answer — a progress bar the player is always feeding. |
| P5 | **Time pressure + time rewards** | The countdown creates urgency (arousal ↑ engagement); correct answers can *add* time (+2s), so skilled play literally extends the fun. Clock turns red and pulses under 10s. |
| P6 | **Immediate multi-sensory feedback** | Every answer: instant color flash (green/red), sound (rising pitch per streak level), haptic-style screen micro-shake, score counter roll-up animation. Reward is felt in <100ms. |
| P7 | **Progress & collection** | Per-category mastery bars ("Science: Level 3 — 68% to Level 4"), unlockable badges (all local). Humans hate unfinished progress bars. |
| P8 | **Ranks & self-competition** | Each run earns a rank (Bronze → Silver → Gold → Diamond → LEGEND) based on score thresholds. Personal bests per category+duration shown everywhere. No server needed — you vs. you is the MVP leaderboard. |
| P9 | **Goal gradient effect** | The closer the player is to a milestone, the more the UI signals it ("1 away from a 10-streak badge!"). Effort accelerates near goals. |
| P10 | **Session chunking** | Runs are short (60/90/120s). Short sessions lower the cost of "just one more" — the core mobile-game retention trick. |
| P11 | **Celebration ceilings** | New personal best triggers an over-the-top full-screen confetti + trophy moment. Rare, big celebrations create memorable peaks (peak-end rule: end every run on a high). |
| P12 | **Fresh start effect** | "Daily Mix" — a date-seeded shuffled question set that changes every day, giving a reason to return without any backend. |

**Ethical note:** we use these mechanics to make a wholesome trivia game delightful — no dark patterns, no pay-to-win, no artificial waiting/energy systems, no manipulative notifications. The reward loop is 100% skill-and-play based.

---

## 3. Game Design

### 3.1 Core loop

```
Pick category & duration → RUN (answer as many as possible) → Results ceremony →
"Play Again" (1 tap, same settings) → RUN → ...
```

Target time from app load to first question: **< 5 seconds**. Play Again to next question: **< 1 second**.

### 3.2 Game modes (MVP)

| Mode | Description |
|------|-------------|
| **Blitz** (core) | Timed run: 60s / 90s / 120s (player choice, default 60s). Answer as many questions as possible. |
| **Daily Mix** | Same Blitz rules, but a fixed 60s, all-category question sequence seeded by today's date (`YYYY-MM-DD` → seeded PRNG). Everyone playing that day gets the same questions in the same order. One "official" attempt per day recorded (replays allowed but flagged "practice"). |

### 3.3 Categories (MVP: 6)

| Category | Emoji | Theme color |
|----------|-------|-------------|
| Pop Culture | 🎬 | Hot pink `#FF2E93` |
| Science | 🧪 | Electric cyan `#00E5FF` |
| Geography | 🌍 | Lime green `#7CFF4A` |
| Sports | 🏆 | Sunny orange `#FF9F1C` |
| Art & Literature | 🎨 | Violet `#B14CFF` |
| History | 🏛️ | Gold `#FFD60A` |
| **All Mixed** | 🌀 | Rainbow gradient | 

Each category needs **minimum 120 questions** at launch (720 total) so a 60s run (~15–25 questions) rarely repeats within a session. Questions are split ~50% easy / 35% medium / 15% hard.

### 3.4 Question format

- **Multiple choice, 4 options, exactly 1 correct.** Fast to render, fast to answer, thumb-friendly.
- Question text ≤ 120 chars; options ≤ 40 chars (keeps everything on screen, no scrolling).
- Each question tagged: `category`, `difficulty` (1–3), `id`.

### 3.5 Per-question flow

1. Question card **springs in** (slide up + overshoot bounce, ~200ms).
2. Player taps an answer (no per-question timer — the global clock is the pressure).
3. **Instant feedback (<100ms):**
   - Correct → button flashes green, ding sound (pitch rises with streak), score flies up (`+150` particle floats from the button to the score), combo meter ticks.
   - Wrong → button flashes red + shakes, correct answer pulses green for 600ms, muted "thud" sound, streak breaks (brief desaturation flash).
4. Next question auto-advances after **400ms (correct) / 900ms (wrong** — enough to see the right answer).
5. No skip button in MVP (skipping kills pace and enables cheesing); a wrong answer *is* the skip.

### 3.6 Scoring

```
base points        = 100 (easy) / 150 (medium) / 200 (hard)
speed bonus        = +50 if answered < 3s after question shown, +25 if < 5s
combo multiplier   = ×1 (streak 0–2) → ×2 (streak 3–5) → ×3 (streak 6–9) → ×5 (streak 10+)
question score     = (base + speed bonus) × multiplier
wrong answer       = 0 points, streak → 0, multiplier → ×1
```

### 3.7 Variable reward events (P1)

Rolled per-question with a seeded RNG (so Daily Mix is fair):

| Event | Chance | Effect |
|-------|--------|--------|
| ⭐ **Golden Question** | ~8% | Card turns gold with shimmer; worth 3× (stacks with combo — the jackpot). |
| ⏰ **Time Bonus** | ~10% | Correct answer grants **+3s**, big clock flash + "+3s" floater. |
| ⚡ **Frenzy** | Once per run, triggers at streak 8 | 10 seconds of double points; background shifts to animated gradient, music layer intensifies. |

Also: every correct answer at streak ≥ 3 grants a flat **+1s** (P5 — skill extends the run).

### 3.8 Streaks (P2)

- **Answer streak (in-run):** counter with visual stages — 3: 🔥 flame appears; 6: double flame + screen edge glow; 10: "INFERNO" banner + persistent particle embers. Breaking a streak ≥ 6 shows "Streak lost! Best this run: 8".
- **Daily play streak (across days):** "🔥 Day 4" chip on the home screen; localStorage `lastPlayedDate` + `dailyStreak`. Missing a day resets it (no guilt-trip notifications — the chip is the whole mechanic).

### 3.9 Ranks & personal bests (P8, P3)

Per run, score maps to a rank: **Bronze / Silver / Gold / Diamond / LEGEND** (thresholds tuned per duration, e.g. 60s: 1000 / 2500 / 4500 / 7000 / 10000).

Results screen (the "ceremony", in order, each element animating in sequentially — total ~3s of celebration):
1. Score roll-up (odometer animation, ~1s).
2. Rank medal stamps in (scale-punch + shake).
3. Stats grid: questions answered, accuracy %, best streak, fastest answer.
4. **Near-miss / milestone line (P3/P9)** — always exactly one of:
   - "🎉 NEW PERSONAL BEST!" (confetti cannon, trophy) — if achieved
   - "Only *N* points from your best!" — if within 20%
   - "*N* points to Gold rank!" — nearest rank threshold otherwise
5. Category mastery bar fills with XP earned (`+340 XP → Science Lv 3`).
6. Buttons: **[ PLAY AGAIN ]** (huge, pulsing) · [ Change Category ] · [ Home ].

### 3.10 Badges (P7 — MVP set, all localStorage)

`first-run`, `streak-10`, `streak-20`, `speed-demon` (10 answers <2s in one run), `perfect-10` (10/10 start), `category-lv5` (×6, one per category), `daily-7` (7-day play streak), `legend` (LEGEND rank). Badge unlock = mid-run toast (small) + featured on results screen (big).

### 3.11 Category mastery (P7)

XP per run = score ÷ 10, credited to the run's category (All Mixed splits evenly). Levels: 1–10, each level needs `500 × level` XP. Shown as a ring around each category tile on the home screen.

---

## 4. UX / Visual Design

### 4.1 Art direction

- **Vibe:** candy-bright arcade. Think *Ballz*-era hypercasual polish meets Kahoot energy.
- **Background:** deep indigo-to-purple gradient (`#1A0B3D → #3B1578`) so neon foreground colors pop. Subtle floating blurred blobs (CSS, slow drift) for life.
- **Typography:** a chunky rounded display face (e.g. **Fredoka** or **Baloo 2** via `@fontsource`, self-hosted — no external CDN calls at runtime) for numbers/headers; system-ui for body.
- **Color:** category theme colors (3.3) drive the run — question card accents, combo meter, and background tint all take the active category's hue.
- **Shape language:** big rounded corners (radius 20–24px), fat borders, soft colored drop-shadows ("sticker" look). Buttons have a 3D pressed state (translate-y + shadow shrink).

### 4.2 Screens

```
[Home] ── pick category ──▶ [Duration sheet] ──▶ [Countdown 3-2-1] ──▶ [Game] ──▶ [Results]
   │                                                                        │
   ├──▶ [Daily Mix] ────────────────────────────▶ (same flow) ─────────────┘
   ├──▶ [Badges / Stats]
   └──▶ [Settings] (sound, music, reduced motion, reset data)
```

**Home:** logo with idle wobble; Daily Mix hero card ("Today's Mix — 🔥 Day 4 — Best today: 4,320") ; 2×3 grid of category tiles (emoji, name, mastery ring, personal best); tiles tilt on hover, squash on press.

**Countdown:** full-screen 3 → 2 → 1 → GO! with scale-punch numbers and rising ticks. Builds anticipation (P5) and preloads the first questions.

**Game screen (single-hand phone layout, works great on desktop):**
```
┌──────────────────────────────┐
│  ⏱ 0:42 ▓▓▓▓▓▓░░  🔥6  ×3   │  ← timer bar, streak, multiplier
│           12,450             │  ← score (odometer)
│ ┌──────────────────────────┐ │
│ │  Which planet has the    │ │  ← question card
│ │  most moons?             │ │
│ └──────────────────────────┘ │
│  [ Jupiter ]   [ Saturn  ]   │  ← 2×2 answer grid,
│  [ Mars    ]   [ Neptune ]   │     min touch target 64px
└──────────────────────────────┘
```
Timer bar drains left-to-right, green → yellow → red; under 10s it pulses with a heartbeat tick sound.

**Results:** the ceremony from 3.9. PLAY AGAIN is the largest element and pulses gently after 2s idle.

### 4.3 Motion & juice inventory

| Trigger | Effect |
|---------|--------|
| Correct answer | Green flash, `+N` score particle arcs to the score, combo meter tick, 2° screen micro-tilt |
| Wrong answer | Red flash, card horizontal shake (±8px, 3 cycles), desaturate 200ms |
| Streak milestone | Flame burst from streak chip, edge glow ramps |
| Golden question | Gold shimmer sweep across card, sparkle particles |
| Frenzy | Animated rainbow gradient background, speed lines |
| New best | Full-screen confetti (canvas-confetti), trophy drop-bounce |
| Score changes | Odometer roll (never a plain text swap) |
| Every button | Press: scale 0.95 + shadow squash; release: overshoot bounce |

Libraries: **Framer Motion** (springs/layout), **canvas-confetti** (celebrations), CSS keyframes for ambient loops. All effects respect `prefers-reduced-motion` **and** the in-app "Reduce motion" toggle (swap to opacity fades, no shakes).

### 4.4 Sound design (Web Audio API, synthesized or tiny bundled samples < 200KB total)

- Correct: bright "ding" — **pitch rises a semitone per streak level** (up to +12) — the single most addictive audio trick in casual games.
- Wrong: soft low thud (never harsh/punishing).
- Streak milestones: ascending arpeggio. Frenzy: filter sweep riser. Countdown: tick-tick-tick-GO.
- Final 10s: heartbeat tick. Results: tada + coin-count clicks during roll-up.
- Sound ON by default with a persistent one-tap mute; **audio unlocked on first user gesture** (autoplay policy); all playback via a single `AudioContext`.

### 4.5 Accessibility

- All feedback triple-encoded: color + icon (✓/✗) + sound — never color alone.
- Touch targets ≥ 44px (answers 64px). Full keyboard play: `1–4` answer keys, `Enter`/`Space` for primary buttons; visible focus rings.
- `aria-live="polite"` for score/streak announcements; timer readable by screen readers every 10s.
- Contrast ≥ 4.5:1 for all text on the dark background.

---

## 5. Technical Specification

### 5.1 Stack

| Layer | Choice | Why |
|-------|--------|-----|
| Framework | **React 18 + Vite + TypeScript** | Pure client-side game; SPA is simpler and faster than Next.js when there's no server/DB. Deploys to Vercel as a static site. |
| Styling | **Tailwind CSS** + CSS custom properties for category theming | Fast iteration; theme via `--cat-color` variable |
| Animation | **Framer Motion**, **canvas-confetti** | Springs, layout animation, celebration |
| State | **Zustand** (game store + persisted profile store) | Tiny, no boilerplate, built-in `persist` middleware for localStorage |
| Audio | Web Audio API (thin custom `SoundEngine` wrapper) | Zero-latency, pitch control for streak dings |
| Routing | **react-router v6** (`/`, `/play`, `/results`, `/daily`, `/badges`, `/settings`) | Shareable URLs, browser back works |
| Questions | Static JSON chunks in `src/data/`, lazy-imported per category | No DB (MVP constraint); code-split so initial bundle stays small |
| Testing | **Vitest** + React Testing Library | Unit-test scoring/streak/RNG logic (the parts with real rules) |
| Deploy | **Vercel** (static build, SPA rewrite all routes → `index.html`) | Requirement |

### 5.2 Project structure

```
src/
├── main.tsx / App.tsx / routes.tsx
├── data/
│   ├── categories.ts            # category metadata (id, name, emoji, color)
│   └── questions/
│       ├── pop-culture.json     # lazy-loaded chunks, ~120 questions each
│       ├── science.json
│       └── ... (one per category)
├── engine/                      # pure TypeScript, zero React — fully unit-tested
│   ├── scoring.ts               # score/speed-bonus/multiplier math (§3.6)
│   ├── streak.ts                # streak state machine + milestone detection
│   ├── events.ts                # golden/time-bonus/frenzy rolls (seeded RNG)
│   ├── rng.ts                   # mulberry32 seeded PRNG + date-seed for Daily Mix
│   ├── questionQueue.ts         # shuffle, difficulty pacing, no-repeat window
│   └── ranks.ts                 # rank thresholds, near-miss message picker (§3.9.4)
├── stores/
│   ├── gameStore.ts             # ephemeral run state (timer, score, streak, queue)
│   └── profileStore.ts          # persisted: bests, XP, badges, streaks, settings
├── audio/soundEngine.ts
├── components/
│   ├── game/  (QuestionCard, AnswerButton, TimerBar, ScoreOdometer,
│   │           ComboMeter, StreakChip, EventBanner, Countdown)
│   ├── results/ (ResultsCeremony, RankMedal, StatsGrid, NearMissLine, MasteryBar)
│   ├── home/  (CategoryTile, DailyMixCard)
│   └── ui/    (JuicyButton, Toast, ParticleLayer, ConfettiTrigger)
├── screens/ (HomeScreen, GameScreen, ResultsScreen, BadgesScreen, SettingsScreen)
└── hooks/ (useCountdown, useKeyboardAnswers, useReducedMotion)
```

**Rule:** all game rules live in `engine/` as pure functions (state in, state out). Components only render and dispatch. This makes the dopamine math (scoring, streaks, event rolls) trivially testable and tunable.

### 5.3 Question data schema

```jsonc
// src/data/questions/science.json
{
  "category": "science",
  "questions": [
    {
      "id": "sci-001",
      "difficulty": 2,                          // 1 easy · 2 medium · 3 hard
      "text": "Which planet has the most confirmed moons?",
      "options": ["Jupiter", "Saturn", "Mars", "Neptune"],
      "correctIndex": 1
    }
  ]
}
```

- Options are shuffled at render time (seeded in Daily Mix) so `correctIndex` position never leaks a pattern.
- A build-time validation script (`scripts/validate-questions.ts`, run in CI/prebuild) checks: unique ids, exactly 4 options, `correctIndex` in range, length limits, ≥120 questions per category.

### 5.4 Game loop implementation notes

- **Timer:** `requestAnimationFrame` against `performance.now()` deadline — never `setInterval` drift. Store holds `endsAt`; display derives remaining time. Time bonuses just push `endsAt` forward.
- **Question pacing:** queue serves difficulty waves — first 3 questions always easy (hook the player fast, P6), then weighted random with a "no same question within 50" repeat window per session.
- **Tab visibility:** on `visibilitychange` → hidden, pause the run (freeze `endsAt` delta); resume with a quick 3-2-1. Prevents both cheating and unfair time loss.
- **Anti-frustration:** input locked during the 400/900ms feedback window to prevent accidental double-taps answering the next question.

### 5.5 localStorage schema (`profileStore`, versioned)

```jsonc
{
  "version": 1,
  "settings": { "sound": true, "music": true, "reducedMotion": false },
  "bests": { "science:60": 4320, "all:60": 5100, "daily:2026-07-10": 4320 },
  "mastery": { "science": { "level": 3, "xp": 1240 }, "...": {} },
  "badges": ["first-run", "streak-10"],
  "daily": { "lastPlayed": "2026-07-10", "streak": 4 },
  "lifetime": { "runs": 23, "answered": 412, "correct": 318, "bestStreak": 14 }
}
```

`version` field + migration function so v2 (real DB) can import cleanly.

### 5.6 Performance budgets

- Initial JS bundle ≤ 200KB gzipped (question JSON lazy-loaded per category).
- First question tap-ready < 5s on mid-range mobile / Fast 3G.
- All animations transform/opacity only (compositor-friendly); steady 60fps during gameplay.
- Lighthouse: Performance ≥ 90, Accessibility ≥ 95.

### 5.7 Vercel deployment

- Static Vite build (`npm run build` → `dist/`).
- `vercel.json`: SPA rewrite `{ "source": "/(.*)", "destination": "/index.html" }`; long-cache immutable headers for hashed assets.
- No env vars, no serverless functions, no external API calls in MVP.

---

## 6. Build Plan (suggested milestones)

| # | Milestone | Contents |
|---|-----------|----------|
| 1 | **Playable core** | Vite scaffold, engine (scoring/streak/queue/rng) + unit tests, bare Game screen: timer, questions, answers, score. Ugly but fun. |
| 2 | **Juice pass** | Framer Motion feedback, sound engine, combo meter, streak visuals, countdown, timer urgency. |
| 3 | **Meta loop** | Results ceremony, ranks, near-miss logic, personal bests, Play Again flow, home screen with category tiles. |
| 4 | **Retention layer** | Daily Mix (seeded), daily streak, badges, mastery XP, settings. |
| 5 | **Content & polish** | Full 720-question bank, validation script, a11y pass, perf pass, Vercel deploy. |

**Definition of done (MVP):** a new player on a phone can load the site, play a 60s Science run, feel at least 5 distinct "juice" moments, see a near-miss message, tap Play Again within 1 second, and return tomorrow to a fresh Daily Mix — with zero network calls after initial load.

---

## 7. Out of Scope (V2+)

- **Database & accounts** (explicit MVP constraint) → v2: Vercel Postgres/Supabase, auth, cross-device sync.
- Global & friends leaderboards (needs DB); Daily Mix becomes a true shared competition.
- Multiplayer / head-to-head live rooms.
- Question API / LLM-generated fresh questions; user-submitted questions.
- Power-ups economy (50:50, freeze, skip), cosmetic themes, avatar collection.
- Push notifications / PWA install prompts (PWA shell *may* land late in MVP if free).
- Ads / monetization — none planned.

---

## 8. Open Questions (defaults chosen; flag to change)

1. **Question sourcing:** MVP ships a hand-curated bundled bank (720 questions, generated + human-reviewed). Open Trivia DB import was considered but rejected for MVP (external fetch + quality variance). *Default: bundled.*
2. **Music:** ambient loop adds a lot but costs bundle size. *Default: SFX only in MVP, music toggle stubbed.*
3. **Duration options:** 60/90/120s. *Default 60s; can cut to 60-only if tuning time is short.*
