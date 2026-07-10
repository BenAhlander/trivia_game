/**
 * §5.3 — build-time question bank validation (runs in prebuild/CI).
 * Checks: unique ids, exactly 4 options, correctIndex in range, length
 * limits (§3.4), ≥120 questions per category, sane difficulty values.
 *
 * Authoring convention: the correct answer is always options[0]
 * (correctIndex 0). This leaks nothing — options are shuffled with the
 * run's seeded RNG at serve time (see src/engine/questionQueue.ts).
 */
import { readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const QUESTIONS_DIR = join(
  dirname(fileURLToPath(import.meta.url)),
  '..',
  'src',
  'data',
  'questions'
);

const CATEGORIES = [
  'pop-culture',
  'science',
  'geography',
  'sports',
  'art-literature',
  'history',
];

const MIN_PER_CATEGORY = 120;
const MAX_TEXT_LENGTH = 120;
const MAX_OPTION_LENGTH = 40;

interface RawQuestion {
  id: string;
  difficulty: number;
  text: string;
  options: string[];
  correctIndex: number;
}

const errors: string[] = [];
const globalIds = new Set<string>();
let total = 0;
const difficultyCounts: Record<number, number> = { 1: 0, 2: 0, 3: 0 };

for (const category of CATEGORIES) {
  const path = join(QUESTIONS_DIR, `${category}.json`);
  let data: { category: string; questions: RawQuestion[] };
  try {
    data = JSON.parse(readFileSync(path, 'utf8'));
  } catch (e) {
    errors.push(`${category}.json: cannot read/parse — ${(e as Error).message}`);
    continue;
  }

  if (data.category !== category) {
    errors.push(`${category}.json: category field is "${data.category}"`);
  }
  if (!Array.isArray(data.questions) || data.questions.length < MIN_PER_CATEGORY) {
    errors.push(
      `${category}.json: has ${data.questions?.length ?? 0} questions, needs ≥${MIN_PER_CATEGORY}`
    );
  }

  const textsSeen = new Set<string>();
  for (const q of data.questions ?? []) {
    const where = `${category}/${q.id ?? '<no id>'}`;
    if (!q.id || typeof q.id !== 'string') errors.push(`${where}: missing id`);
    else if (globalIds.has(q.id)) errors.push(`${where}: duplicate id`);
    else globalIds.add(q.id);

    if (![1, 2, 3].includes(q.difficulty)) {
      errors.push(`${where}: difficulty ${q.difficulty} not in 1–3`);
    } else {
      difficultyCounts[q.difficulty]++;
    }

    if (!q.text || typeof q.text !== 'string') errors.push(`${where}: missing text`);
    else {
      if (q.text.length > MAX_TEXT_LENGTH) {
        errors.push(`${where}: text is ${q.text.length} chars (max ${MAX_TEXT_LENGTH})`);
      }
      const key = q.text.toLowerCase().trim();
      if (textsSeen.has(key)) errors.push(`${where}: duplicate question text in category`);
      textsSeen.add(key);
    }

    if (!Array.isArray(q.options) || q.options.length !== 4) {
      errors.push(`${where}: needs exactly 4 options`);
      continue;
    }
    for (const opt of q.options) {
      if (!opt || typeof opt !== 'string') errors.push(`${where}: empty option`);
      else if (opt.length > MAX_OPTION_LENGTH) {
        errors.push(`${where}: option "${opt}" is ${opt.length} chars (max ${MAX_OPTION_LENGTH})`);
      }
    }
    const distinct = new Set(q.options.map((o) => String(o).toLowerCase().trim()));
    if (distinct.size !== 4) errors.push(`${where}: options are not all distinct`);

    if (!Number.isInteger(q.correctIndex) || q.correctIndex < 0 || q.correctIndex > 3) {
      errors.push(`${where}: correctIndex ${q.correctIndex} out of range`);
    }

    total++;
  }
}

if (errors.length > 0) {
  console.error(`❌ Question validation failed with ${errors.length} error(s):\n`);
  for (const e of errors) console.error(`  • ${e}`);
  process.exit(1);
}

const pct = (n: number) => `${((n / total) * 100).toFixed(1)}%`;
console.log(
  `✅ ${total} questions across ${CATEGORIES.length} categories — ` +
    `easy ${difficultyCounts[1]} (${pct(difficultyCounts[1])}), ` +
    `medium ${difficultyCounts[2]} (${pct(difficultyCounts[2])}), ` +
    `hard ${difficultyCounts[3]} (${pct(difficultyCounts[3])})`
);
