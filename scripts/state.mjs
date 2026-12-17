#!/usr/bin/env node
/**
 * TOEIC state engine.
 *
 * Owns toeic/progress.json and toeic/vocab/deck.json.
 * No dependencies; Node 18+.
 */

import {
  existsSync,
  mkdirSync,
  readFileSync,
  renameSync,
  writeFileSync,
} from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const TOEIC_DIR = join(ROOT, "toeic");
const PROGRESS_PATH = join(TOEIC_DIR, "progress.json");
const DECK_PATH = join(TOEIC_DIR, "vocab", "deck.json");

const SKILLS = new Set(["listening", "reading", "speaking", "writing", "vocab"]);
const MOCK_TYPES = new Set([
  "diagnostic",
  "listening",
  "reading",
  "lr",
  "sw",
  "full",
]);
const GRADES = new Set(["again", "hard", "good", "easy"]);

/* ------------------------------------------------------------------ */
/* Date helpers                                                        */
/* ------------------------------------------------------------------ */

export function todayISO(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

export function addDays(iso, days) {
  const [y, m, d] = iso.split("-").map(Number);
  const dt = new Date(y, m - 1, d, 12, 0, 0);
  dt.setDate(dt.getDate() + days);
  return todayISO(dt);
}

export function daysBetween(fromISO, toISO) {
  const [y1, m1, d1] = fromISO.split("-").map(Number);
  const [y2, m2, d2] = toISO.split("-").map(Number);
  const a = Date.UTC(y1, m1 - 1, d1);
  const b = Date.UTC(y2, m2 - 1, d2);
  return Math.round((b - a) / 86_400_000);
}

/* ------------------------------------------------------------------ */
/* Scoring                                                             */
/* ------------------------------------------------------------------ */

// Approximate anchors for a 100-question LR section. Practice only.
// Not an official ETS conversion table.
const SCALE_ANCHORS = [
  [0, 5],
  [10, 65],
  [20, 120],
  [30, 175],
  [40, 230],
  [50, 280],
  [60, 330],
  [70, 375],
  [80, 420],
  [90, 460],
  [100, 495],
];

export function scaledScore(raw) {
  if (raw === null || raw === undefined || raw === "") return null;
  const value = Math.max(0, Math.min(100, Number(raw)));
  if (!Number.isFinite(value)) return null;
  if (value <= 0) return 5;
  if (value >= 100) return 495;
  for (let i = 1; i < SCALE_ANCHORS.length; i += 1) {
    const [x1, y1] = SCALE_ANCHORS[i - 1];
    const [x2, y2] = SCALE_ANCHORS[i];
    if (value <= x2) {
      const ratio = (value - x1) / (x2 - x1);
      return Math.round((y1 + ratio * (y2 - y1)) / 5) * 5;
    }
  }
  return 495;
}

/* ------------------------------------------------------------------ */
/* SRS                                                                 */
/* ------------------------------------------------------------------ */

export function scheduleCard(card, grade, date = todayISO()) {
  const normalized = String(grade).toLowerCase();
  const mapped =
    normalized === "0"
      ? "again"
      : normalized === "1"
        ? "hard"
        : normalized === "2"
          ? "good"
          : normalized === "3"
            ? "easy"
            : normalized;
  if (!GRADES.has(mapped)) {
    throw new Error(`Unknown grade: ${grade}. Use again, hard, good, or easy.`);
  }

  const next = { ...card };
  let ease = Number(next.ease ?? 2.5);
  let interval = Number(next.interval ?? 0);
  let reps = Number(next.reps ?? 0);
  let lapses = Number(next.lapses ?? 0);

  if (mapped === "again") {
    ease = Math.max(1.3, ease - 0.2);
    interval = 1;
    reps = 0;
    lapses += 1;
  } else if (mapped === "hard") {
    ease = Math.max(1.3, ease - 0.15);
    interval = Math.max(1, Math.round(interval * 1.2 || 1));
    reps += 1;
  } else if (mapped === "good") {
    interval = interval <= 0 ? 1 : interval === 1 ? 3 : Math.round(interval * ease);
    reps += 1;
  } else {
    ease += 0.15;
    interval =
      interval <= 0 ? 2 : interval === 1 ? 4 : Math.round(interval * ease * 1.3);
    reps += 1;
  }

  next.ease = Math.round(ease * 100) / 100;
  next.interval = Math.max(1, interval);
  next.reps = reps;
  next.lapses = lapses;
  next.last_review = date;
  next.last_grade = mapped;
  next.due = addDays(date, next.interval);
  return next;
}

/* ------------------------------------------------------------------ */
/* Report                                                              */
/* ------------------------------------------------------------------ */

export function buildReport(progress, deck, options = {}) {
  const days = Math.max(1, Number(options.days ?? 14));
  const today = options.today ?? todayISO();
  const cutoff = addDays(today, -(days - 1));
  const sessions = progress.sessions.filter((s) => s.date >= cutoff);
  const activeDays = new Set(sessions.map((s) => s.date));
  const minutes = sessions.reduce((sum, s) => sum + Number(s.minutes ?? 0), 0);
  const objectiveSessions = sessions.filter(
    (s) => s.skill !== "speaking" && s.skill !== "writing",
  );
  const items = objectiveSessions.reduce((sum, s) => sum + Number(s.items ?? 0), 0);
  const correct = objectiveSessions.reduce(
    (sum, s) => sum + Number(s.correct ?? 0),
    0,
  );
  const accuracy = items > 0 ? Math.round((correct / items) * 1000) / 10 : null;

  const bySkill = {};
  for (const session of sessions) {
    const skill = session.skill ?? "unknown";
    if (!bySkill[skill]) {
      bySkill[skill] = { minutes: 0, items: 0, correct: 0, sessions: 0 };
    }
    bySkill[skill].minutes += Number(session.minutes ?? 0);
    bySkill[skill].items += Number(session.items ?? 0);
    bySkill[skill].correct += Number(session.correct ?? 0);
    bySkill[skill].sessions += 1;
  }
  for (const [skill, row] of Object.entries(bySkill)) {
    row.accuracy =
      skill !== "speaking" && skill !== "writing" && row.items > 0
        ? Math.round((row.correct / row.items) * 1000) / 10
        : null;
  }

  const recentErrors = progress.errors.filter((e) => e.date >= cutoff);
  const errorTags = {};
  for (const error of recentErrors) {
    const tag = error.tag ?? "untagged";
    errorTags[tag] = (errorTags[tag] ?? 0) + 1;
  }
  const topErrors = Object.entries(errorTags)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 8);

  const cards = deck.cards ?? [];
  const dueCards = cards.filter((c) => (c.due ?? today) <= today);
  const newCards = cards.filter((c) => (c.reps ?? 0) === 0 && (c.lapses ?? 0) === 0);
  const learningCards = cards.filter(
    (c) => (c.reps ?? 0) > 0 && Number(c.interval ?? 0) < 21,
  );
  const matureCards = cards.filter((c) => Number(c.interval ?? 0) >= 21);

  const mocks = [...(progress.mocks ?? [])].sort((a, b) =>
    `${a.date}-${a.id}`.localeCompare(`${b.date}-${b.id}`),
  );
  const latestMock = mocks.at(-1) ?? null;

  const profile = progress.profile ?? {};
  const targetLR = Number(profile.target_lr ?? 800);
  const targetSW = Number(profile.target_sw ?? 250);
  const dailyMinutes = Number(profile.daily_minutes ?? 60);
  const deadline = profile.deadline ?? "2027-02-01";
  const daysLeft = Math.max(0, daysBetween(today, deadline));
  const plannedMinutes = dailyMinutes * days;
  const adherence =
    plannedMinutes > 0 ? Math.round((minutes / plannedMinutes) * 1000) / 10 : null;

  const riskFlags = [];
  if (sessions.length === 0) {
    riskFlags.push("No sessions logged in this window.");
  }
  if (days >= 7 && adherence !== null && adherence < 60) {
    riskFlags.push(
      `Study volume is ${adherence}% of the ${plannedMinutes}-minute plan in this window.`,
    );
  }
  if (!latestMock) {
    riskFlags.push("No mock test recorded yet; baseline is still unknown.");
  } else {
    if (
      latestMock.total_lr != null &&
      daysLeft <= 21 &&
      latestMock.total_lr < targetLR - 80
    ) {
      riskFlags.push(
        `Latest LR estimate (${latestMock.total_lr}) is more than 80 points below target ${targetLR} with ${daysLeft} days left.`,
      );
    }
    if (
      latestMock.total_sw != null &&
      daysLeft <= 21 &&
      latestMock.total_sw < targetSW - 30
    ) {
      riskFlags.push(
        `Latest SW estimate (${latestMock.total_sw}) is more than 30 points below target ${targetSW} with ${daysLeft} days left.`,
      );
    }
  }

  return {
    generated: today,
    window_days: days,
    cutoff,
    target: { lr: targetLR, sw: targetSW, deadline, days_left: daysLeft },
    study: {
      minutes,
      planned_minutes: plannedMinutes,
      adherence_percent: adherence,
      active_days: activeDays.size,
      sessions: sessions.length,
    },
    accuracy: { items, correct, percent: accuracy },
    by_skill: bySkill,
    latest_mock: latestMock,
    top_errors: topErrors,
    vocab: {
      total: cards.length,
      due: dueCards.length,
      new: newCards.length,
      learning: learningCards.length,
      mature: matureCards.length,
    },
    risk_flags: riskFlags,
  };
}

export function formatReport(report) {
  const lines = [];
  lines.push(`# TOEIC Progress Report — ${report.generated}`);
  lines.push("");
  lines.push(
    `Window: last ${report.window_days} days (since ${report.cutoff})`,
  );
  lines.push(
    `Target: LR ${report.target.lr} / SW ${report.target.sw} by ${report.target.deadline} (${report.target.days_left} days left)`,
  );
  lines.push("");
  lines.push("## Study time");
  lines.push(
    `- ${report.study.minutes} / ${report.study.planned_minutes} planned minutes (${report.study.adherence_percent ?? 0}%) across ${report.study.active_days} active days`,
  );
  lines.push(`- ${report.study.sessions} sessions logged`);
  lines.push("");
  lines.push("## Accuracy");
  if (report.accuracy.percent === null) {
    lines.push("- No objective items logged in this window.");
  } else {
    lines.push(
      `- ${report.accuracy.correct}/${report.accuracy.items} correct (${report.accuracy.percent}%)`,
    );
  }
  lines.push("");
  lines.push("## By skill");
  const skills = Object.entries(report.by_skill);
  if (skills.length === 0) {
    lines.push("- No sessions yet.");
  } else {
    lines.push("| Skill | Sessions | Minutes | Accuracy |");
    lines.push("|---|---:|---:|---:|");
    for (const [skill, row] of skills) {
      lines.push(
        `| ${skill} | ${row.sessions} | ${row.minutes} | ${row.accuracy === null ? "—" : `${row.accuracy}%`} |`,
      );
    }
  }
  lines.push("");
  lines.push("## Latest mock");
  if (!report.latest_mock) {
    lines.push("- No mock recorded.");
  } else {
    const m = report.latest_mock;
    const parts = [
      `L ${m.listening_scaled ?? "—"}`,
      `R ${m.reading_scaled ?? "—"}`,
      `LR ${m.total_lr ?? "—"}`,
      `S ${m.speaking_score ?? "—"}`,
      `W ${m.writing_score ?? "—"}`,
      `SW ${m.total_sw ?? "—"}`,
    ];
    lines.push(
      `- ${m.date} · ${m.type} · ${parts.join(" · ")}${m.notes ? ` · ${m.notes}` : ""}`,
    );
  }
  lines.push("");
  lines.push("## Top error tags");
  if (report.top_errors.length === 0) {
    lines.push("- None logged in this window.");
  } else {
    for (const [tag, count] of report.top_errors) {
      lines.push(`- ${tag}: ${count}`);
    }
  }
  lines.push("");
  lines.push("## Vocabulary");
  lines.push(
    `- ${report.vocab.total} cards · ${report.vocab.due} due · ${report.vocab.new} new · ${report.vocab.learning} learning · ${report.vocab.mature} mature`,
  );
  lines.push("");
  lines.push("## Risk flags");
  if (report.risk_flags.length === 0) {
    lines.push("- None detected.");
  } else {
    for (const flag of report.risk_flags) lines.push(`- ${flag}`);
  }
  lines.push("");
  lines.push(
    "Scores are practice estimates, not official ETS scores. Use them for decisions, not for certification.",
  );
  return `${lines.join("\n")}\n`;
}

/* ------------------------------------------------------------------ */
/* Validation                                                          */
/* ------------------------------------------------------------------ */

export function validateState(progress, deck) {
  const errors = [];
  const isObject = (v) => v !== null && typeof v === "object" && !Array.isArray(v);

  if (!isObject(progress)) {
    errors.push("progress must be an object");
  } else {
    if (progress.schema_version !== 1) errors.push("progress.schema_version must be 1");
    if (!isObject(progress.profile)) errors.push("progress.profile must be an object");
    if (!Array.isArray(progress.sessions)) errors.push("progress.sessions must be an array");
    if (!Array.isArray(progress.mocks)) errors.push("progress.mocks must be an array");
    if (!Array.isArray(progress.errors)) errors.push("progress.errors must be an array");
    if (!Array.isArray(progress.checkpoints)) {
      errors.push("progress.checkpoints must be an array");
    }
    if (Array.isArray(progress.sessions)) {
      progress.sessions.forEach((session, index) => {
        if (!session.id) errors.push(`sessions[${index}].id missing`);
        if (!session.date || !/^\d{4}-\d{2}-\d{2}$/.test(session.date)) {
          errors.push(`sessions[${index}].date invalid`);
        }
        if (!SKILLS.has(session.skill)) {
          errors.push(`sessions[${index}].skill invalid`);
        }
        if (!Number.isFinite(Number(session.minutes))) {
          errors.push(`sessions[${index}].minutes invalid`);
        }
        if (Number(session.correct ?? 0) > Number(session.items ?? 0)) {
          errors.push(`sessions[${index}].correct greater than items`);
        }
      });
    }
    if (Array.isArray(progress.mocks)) {
      progress.mocks.forEach((mock, index) => {
        if (!mock.id) errors.push(`mocks[${index}].id missing`);
        if (!mock.date || !/^\d{4}-\d{2}-\d{2}$/.test(mock.date)) {
          errors.push(`mocks[${index}].date invalid`);
        }
        if (!MOCK_TYPES.has(mock.type)) {
          errors.push(`mocks[${index}].type invalid`);
        }
      });
    }
    if (Array.isArray(progress.errors)) {
      progress.errors.forEach((error, index) => {
        if (!error.id) errors.push(`errors[${index}].id missing`);
        if (!error.date || !/^\d{4}-\d{2}-\d{2}$/.test(error.date)) {
          errors.push(`errors[${index}].date invalid`);
        }
        if (!error.tag) errors.push(`errors[${index}].tag missing`);
      });
    }
  }

  if (!isObject(deck)) {
    errors.push("deck must be an object");
  } else {
    if (deck.schema_version !== 1) errors.push("deck.schema_version must be 1");
    if (!Array.isArray(deck.cards)) errors.push("deck.cards must be an array");
    const ids = new Set();
    if (Array.isArray(deck.cards)) {
      deck.cards.forEach((card, index) => {
        if (!card.id) errors.push(`cards[${index}].id missing`);
        if (card.id && ids.has(card.id)) errors.push(`cards[${index}].id duplicated`);
        if (card.id) ids.add(card.id);
        if (!card.word) errors.push(`cards[${index}].word missing`);
        if (!card.definition) errors.push(`cards[${index}].definition missing`);
        if (!card.due || !/^\d{4}-\d{2}-\d{2}$/.test(card.due)) {
          errors.push(`cards[${index}].due invalid`);
        }
      });
    }
  }

  return errors;
}

/* ------------------------------------------------------------------ */
/* File helpers                                                        */
/* ------------------------------------------------------------------ */

function defaultProgress() {
  return {
    schema_version: 1,
    created_at: todayISO(),
    profile: {
      target_lr: 800,
      target_sw: 250,
      deadline: "2027-02-01",
      daily_minutes: 60,
      test_date: null,
      baseline_lr: null,
      baseline_sw: null,
    },
    skill_estimates: {
      listening: null,
      reading: null,
      speaking: null,
      writing: null,
    },
    sessions: [],
    mocks: [],
    errors: [],
    checkpoints: [],
  };
}

function defaultDeck() {
  return { schema_version: 1, cards: [] };
}

function loadJson(path, fallback) {
  if (!existsSync(path)) return fallback;
  const text = readFileSync(path, "utf8");
  try {
    return JSON.parse(text);
  } catch (error) {
    throw new Error(`Cannot parse ${path}: ${error.message}`);
  }
}

function saveJson(path, data) {
  mkdirSync(dirname(path), { recursive: true });
  const temp = `${path}.tmp-${process.pid}`;
  writeFileSync(temp, `${JSON.stringify(data, null, 2)}\n`, "utf8");
  renameSync(temp, path);
}

function makeId(prefix) {
  const random = Math.random().toString(36).slice(2, 7);
  return `${prefix}_${Date.now().toString(36)}_${random}`;
}

function parseArgs(argv) {
  const out = { _: [] };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    if (!token.startsWith("--")) {
      out._.push(token);
      continue;
    }
    const withoutPrefix = token.slice(2);
    const equals = withoutPrefix.indexOf("=");
    if (equals !== -1) {
      out[withoutPrefix.slice(0, equals)] = withoutPrefix.slice(equals + 1);
    } else if (i + 1 < argv.length && !argv[i + 1].startsWith("--")) {
      out[withoutPrefix] = argv[i + 1];
      i += 1;
    } else {
      out[withoutPrefix] = true;
    }
  }
  return out;
}

function requireNumber(value, name, { min = 0, max = Infinity } = {}) {
  const number = Number(value);
  if (!Number.isFinite(number) || number < min || number > max) {
    throw new Error(`${name} must be a number between ${min} and ${max}.`);
  }
  return number;
}

function saveProgress(progress) {
  saveJson(PROGRESS_PATH, progress);
}

function saveDeck(deck) {
  saveJson(DECK_PATH, deck);
}

function splitTags(value) {
  if (!value || value === true) return [];
  return String(value)
    .split(",")
    .map((tag) => tag.trim())
    .filter(Boolean);
}

/* ------------------------------------------------------------------ */
/* Commands                                                            */
/* ------------------------------------------------------------------ */

function cmdInit() {
  const progress = loadJson(PROGRESS_PATH, defaultProgress());
  const deck = loadJson(DECK_PATH, defaultDeck());
  saveProgress(progress);
  saveDeck(deck);
  console.log(`Initialized:\n- ${PROGRESS_PATH}\n- ${DECK_PATH}`);
}

function cmdValidate() {
  const progress = loadJson(PROGRESS_PATH, defaultProgress());
  const deck = loadJson(DECK_PATH, defaultDeck());
  const errors = validateState(progress, deck);
  if (errors.length > 0) {
    console.error("State validation failed:");
    for (const error of errors) console.error(`- ${error}`);
    process.exitCode = 1;
    return;
  }
  console.log("State validation: OK");
}

function cmdProfile(args) {
  const sub = args._[0] ?? "show";
  const progress = loadJson(PROGRESS_PATH, defaultProgress());
  if (sub === "show") {
    console.log(JSON.stringify(progress.profile, null, 2));
    return;
  }
  if (sub !== "set") throw new Error("Usage: profile show | profile set --target-lr 800 ...");
  const mapping = {
    "target-lr": "target_lr",
    "target-sw": "target_sw",
    deadline: "deadline",
    "daily-minutes": "daily_minutes",
    "test-date": "test_date",
    "baseline-lr": "baseline_lr",
    "baseline-sw": "baseline_sw",
  };
  let changed = 0;
  for (const [flag, key] of Object.entries(mapping)) {
    if (args[flag] === undefined) continue;
    let value = args[flag];
    if (key === "target_lr") {
      value = requireNumber(value, flag, { min: 0, max: 990 });
    } else if (key === "target_sw") {
      value = requireNumber(value, flag, { min: 0, max: 400 });
    } else if (key === "baseline_lr") {
      value = requireNumber(value, flag, { min: 0, max: 990 });
    } else if (key === "baseline_sw") {
      value = requireNumber(value, flag, { min: 0, max: 400 });
    } else if (key === "daily_minutes") {
      value = requireNumber(value, flag, { min: 5, max: 600 });
    }
    progress.profile[key] = value;
    changed += 1;
  }
  if (changed === 0) throw new Error("No profile fields provided.");
  saveProgress(progress);
  console.log(JSON.stringify(progress.profile, null, 2));
}

function cmdSession(args) {
  const progress = loadJson(PROGRESS_PATH, defaultProgress());
  const skill = args.skill;
  if (!SKILLS.has(skill)) {
    throw new Error("--skill must be listening, reading, speaking, writing, or vocab.");
  }
  const minutes = requireNumber(args.minutes ?? 0, "--minutes", {
    min: 0,
    max: 600,
  });
  const items = requireNumber(args.items ?? 0, "--items", { min: 0, max: 1000 });
  const correct = requireNumber(args.correct ?? 0, "--correct", {
    min: 0,
    max: items,
  });
  const date = args.date ?? todayISO();
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) throw new Error("--date must be YYYY-MM-DD.");
  const productive = skill === "speaking" || skill === "writing";
  const session = {
    id: makeId("s"),
    date,
    skill,
    part: args.part ?? null,
    mode: args.mode ?? "drill",
    minutes: Math.round(minutes),
    items: Math.round(items),
    correct: Math.round(correct),
    accuracy:
      !productive && items > 0
        ? Math.round((correct / items) * 1000) / 10
        : null,
    tags: splitTags(args.tags),
    notes: args.notes && args.notes !== true ? String(args.notes) : "",
  };
  progress.sessions.push(session);
  saveProgress(progress);
  console.log(JSON.stringify(session, null, 2));
}

function cmdMock(args) {
  const progress = loadJson(PROGRESS_PATH, defaultProgress());
  const type = args.type ?? "lr";
  if (!MOCK_TYPES.has(type)) {
    throw new Error(`--type must be one of: ${[...MOCK_TYPES].join(", ")}`);
  }
  const listeningCorrect =
    args["listening-correct"] !== undefined
      ? requireNumber(args["listening-correct"], "--listening-correct", {
          min: 0,
          max: 100,
        })
      : null;
  const readingCorrect =
    args["reading-correct"] !== undefined
      ? requireNumber(args["reading-correct"], "--reading-correct", {
          min: 0,
          max: 100,
        })
      : null;
  const speaking =
    args.speaking !== undefined
      ? requireNumber(args.speaking, "--speaking", { min: 0, max: 200 })
      : null;
  const writing =
    args.writing !== undefined
      ? requireNumber(args.writing, "--writing", { min: 0, max: 200 })
      : null;

  if (listeningCorrect === null && readingCorrect === null && speaking === null && writing === null) {
    throw new Error("Provide raw LR correct counts and/or SW scores.");
  }

  const listeningScaled = scaledScore(listeningCorrect);
  const readingScaled = scaledScore(readingCorrect);
  const totalLR =
    listeningScaled !== null && readingScaled !== null
      ? listeningScaled + readingScaled
      : null;
  const totalSW =
    speaking !== null && writing !== null ? speaking + writing : null;

  const mock = {
    id: makeId("m"),
    date: args.date ?? todayISO(),
    type,
    listening_correct: listeningCorrect,
    reading_correct: readingCorrect,
    listening_scaled: listeningScaled,
    reading_scaled: readingScaled,
    total_lr: totalLR,
    speaking_score: speaking,
    writing_score: writing,
    total_sw: totalSW,
    notes: args.notes && args.notes !== true ? String(args.notes) : "",
  };

  progress.mocks.push(mock);
  if (listeningScaled !== null) progress.skill_estimates.listening = listeningScaled;
  if (readingScaled !== null) progress.skill_estimates.reading = readingScaled;
  if (speaking !== null) progress.skill_estimates.speaking = speaking;
  if (writing !== null) progress.skill_estimates.writing = writing;
  saveProgress(progress);
  console.log(JSON.stringify(mock, null, 2));
  console.log("Scores are practice estimates, not official ETS scores.");
}

function cmdError(args) {
  const progress = loadJson(PROGRESS_PATH, defaultProgress());
  if (!SKILLS.has(args.skill)) {
    throw new Error("--skill must be listening, reading, speaking, writing, or vocab.");
  }
  if (!args.tag || args.tag === true) throw new Error("--tag is required.");
  const error = {
    id: makeId("e"),
    date: args.date ?? todayISO(),
    skill: args.skill,
    part: args.part ?? null,
    tag: String(args.tag),
    detail: args.detail && args.detail !== true ? String(args.detail) : "",
  };
  progress.errors.push(error);
  saveProgress(progress);
  console.log(JSON.stringify(error, null, 2));
}

function cmdVocab(args) {
  const sub = args._[0];
  const deck = loadJson(DECK_PATH, defaultDeck());
  if (sub === "add") {
    if (!args.word || args.word === true) throw new Error("--word is required.");
    const definition = args.definition ?? args.meaning;
    if (!definition || definition === true) throw new Error("--definition is required.");
    const word = String(args.word).trim();
    const existing = deck.cards.find(
      (card) => String(card.word).toLowerCase() === word.toLowerCase(),
    );
    if (existing) {
      console.log(JSON.stringify({ status: "exists", card: existing }, null, 2));
      return;
    }
    const today = args.date ?? todayISO();
    const card = {
      id: makeId("v"),
      word,
      pos: args.pos ?? null,
      ipa: args.ipa ?? null,
      definition: String(definition),
      example: args.example && args.example !== true ? String(args.example) : "",
      source: args.source && args.source !== true ? String(args.source) : "",
      tags: splitTags(args.tags),
      ease: 2.5,
      interval: 0,
      reps: 0,
      lapses: 0,
      due: today,
      created: today,
      last_review: null,
      last_grade: null,
    };
    deck.cards.push(card);
    saveDeck(deck);
    console.log(JSON.stringify(card, null, 2));
    return;
  }
  if (sub === "due") {
    const today = args.date ?? todayISO();
    const limit = requireNumber(args.limit ?? 20, "--limit", {
      min: 1,
      max: 100,
    });
    const due = deck.cards
      .filter((card) => (card.due ?? today) <= today)
      .sort((a, b) => `${a.due}-${a.id}`.localeCompare(`${b.due}-${b.id}`))
      .slice(0, Math.round(limit));
    console.log(JSON.stringify(due, null, 2));
    return;
  }
  if (sub === "review") {
    if (!args.id || args.id === true) throw new Error("--id is required.");
    if (!args.grade || args.grade === true) throw new Error("--grade is required.");
    const index = deck.cards.findIndex((card) => card.id === args.id);
    if (index === -1) throw new Error(`Card not found: ${args.id}`);
    const updated = scheduleCard(deck.cards[index], args.grade, args.date ?? todayISO());
    deck.cards[index] = updated;
    saveDeck(deck);
    console.log(JSON.stringify(updated, null, 2));
    return;
  }
  if (sub === "stats") {
    const today = args.date ?? todayISO();
    const cards = deck.cards;
    const due = cards.filter((card) => (card.due ?? today) <= today);
    const fresh = cards.filter(
      (card) => (card.reps ?? 0) === 0 && (card.lapses ?? 0) === 0,
    );
    const learning = cards.filter(
      (card) => (card.reps ?? 0) > 0 && Number(card.interval ?? 0) < 21,
    );
    const mature = cards.filter((card) => Number(card.interval ?? 0) >= 21);
    const averageEase =
      cards.length > 0
        ? Math.round(
            (cards.reduce((sum, card) => sum + Number(card.ease ?? 2.5), 0) /
              cards.length) *
              100,
          ) / 100
        : null;
    console.log(
      JSON.stringify(
        {
          total: cards.length,
          due: due.length,
          new: fresh.length,
          learning: learning.length,
          mature: mature.length,
          average_ease: averageEase,
        },
        null,
        2,
      ),
    );
    return;
  }
  if (sub === "list") {
    console.log(JSON.stringify(deck.cards, null, 2));
    return;
  }
  throw new Error("Usage: vocab add|due|review|stats|list");
}

function cmdCheckpoint(args) {
  const progress = loadJson(PROGRESS_PATH, defaultProgress());
  const lr =
    args.lr !== undefined ? requireNumber(args.lr, "--lr", { min: 0, max: 990 }) : null;
  const sw =
    args.sw !== undefined ? requireNumber(args.sw, "--sw", { min: 0, max: 400 }) : null;
  if (lr === null && sw === null && !args.note) {
    throw new Error("Provide --lr, --sw, or --note.");
  }
  const checkpoint = {
    id: makeId("c"),
    date: args.date ?? todayISO(),
    lr,
    sw,
    note: args.note && args.note !== true ? String(args.note) : "",
  };
  progress.checkpoints.push(checkpoint);
  saveProgress(progress);
  console.log(JSON.stringify(checkpoint, null, 2));
}

function cmdReport(args) {
  const progress = loadJson(PROGRESS_PATH, defaultProgress());
  const deck = loadJson(DECK_PATH, defaultDeck());
  const days = requireNumber(args.days ?? 14, "--days", { min: 1, max: 365 });
  const report = buildReport(progress, deck, { days });
  if (args.json) {
    console.log(JSON.stringify(report, null, 2));
  } else {
    process.stdout.write(formatReport(report));
  }
}

/* ------------------------------------------------------------------ */
/* Main                                                                */
/* ------------------------------------------------------------------ */

function main() {
  const args = parseArgs(process.argv.slice(2));
  const command = args._.shift();
  switch (command) {
    case "init":
      cmdInit();
      break;
    case "validate":
      cmdValidate();
      break;
    case "profile":
      cmdProfile(args);
      break;
    case "session":
      cmdSession(args);
      break;
    case "mock":
      cmdMock(args);
      break;
    case "error":
      cmdError(args);
      break;
    case "vocab":
      cmdVocab(args);
      break;
    case "checkpoint":
      cmdCheckpoint(args);
      break;
    case "report":
      cmdReport(args);
      break;
    default:
      console.error(
        [
          "Usage:",
          "  node scripts/state.mjs init",
          "  node scripts/state.mjs validate",
          "  node scripts/state.mjs profile show|set ...",
          "  node scripts/state.mjs session add --skill ... --minutes ...",
          "  node scripts/state.mjs mock add --type lr --listening-correct N --reading-correct N",
          "  node scripts/state.mjs error add --skill ... --tag ...",
          "  node scripts/state.mjs vocab add|due|review|stats|list",
          "  node scripts/state.mjs checkpoint add --lr N --sw N",
          "  node scripts/state.mjs report [--days 14] [--json]",
        ].join("\n"),
      );
      process.exitCode = 1;
  }
}

const isMain =
  process.argv[1] &&
  pathToFileURL(resolve(process.argv[1])).href === import.meta.url;

if (isMain) {
  try {
    main();
  } catch (error) {
    console.error(`Error: ${error.message}`);
    process.exitCode = 1;
  }
}
