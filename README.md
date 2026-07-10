# ⚡ Blitz Trivia

A fast, bright, unreasonably fun timed trivia game. Pick a category, the clock
starts, and you answer as many questions as you can before time runs out —
with streaks, combo multipliers, golden questions, frenzy mode, ranks, badges
and a Daily Mix. See [SPEC.md](./SPEC.md) for the full product spec.

**No backend.** All 720 questions ship as code-split JSON; personal bests,
mastery XP, badges and streaks live in `localStorage`.

## Stack

React 18 · Vite · TypeScript · Tailwind CSS · Zustand · Framer Motion ·
canvas-confetti · Web Audio API (synthesized SFX) · Vitest

## Develop

```bash
npm install
npm run dev        # local dev server
npm test           # engine unit tests (scoring, streaks, RNG, queue, ranks…)
npm run validate   # question bank validation (runs automatically on build)
npm run build      # typecheck + production build → dist/
npm run preview    # serve the production build
```

## Architecture

- `src/engine/` — **all game rules as pure functions** (zero React): scoring,
  streak state machine, seeded RNG (mulberry32), variable-reward event rolls,
  question queue pacing, rank thresholds, mastery XP, badges. Fully unit-tested.
- `src/stores/` — `gameStore` (ephemeral run state, rAF-deadline timer),
  `profileStore` (persisted profile, versioned localStorage schema).
- `src/data/questions/*.json` — 120 questions per category (50% easy / 35%
  medium / 15% hard). **Authoring convention:** the correct answer is always
  `options[0]`; options are shuffled at serve time with the run's seeded RNG,
  so the stored position never reaches the screen. `scripts/validate-questions.ts`
  enforces ids, lengths, counts and distinctness at build time.
- `src/audio/soundEngine.ts` — one `AudioContext`, synthesized dings (pitch
  rises a semitone per streak level), unlocked on first user gesture.

## Daily Mix

Seeded by the local date (`YYYY-MM-DD` → xmur3 → mulberry32), so everyone gets
the same questions in the same order each day with zero server involvement.
First finished run of the day is the official attempt; replays are practice.

## Deploy (Vercel)

Static build with an SPA rewrite — `vercel.json` is already configured
(`/(.*) → /index.html`, immutable cache for hashed assets). Just import the
repo in Vercel; no env vars, no functions.
