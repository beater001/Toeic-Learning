import test from "node:test";
import assert from "node:assert/strict";

import {
  addDays,
  buildReport,
  scaledScore,
  scheduleCard,
  validateState,
} from "./state.mjs";

const baseCard = {
  id: "v_test",
  word: "invoice",
  definition: "a bill for goods or services",
  due: "2026-12-15",
  ease: 2.5,
  interval: 0,
  reps: 0,
  lapses: 0,
};

test("scaledScore maps the anchors and stays in range", () => {
  assert.equal(scaledScore(0), 5);
  assert.equal(scaledScore(50), 280);
  assert.equal(scaledScore(70), 375);
  assert.equal(scaledScore(100), 495);
  assert.equal(scaledScore(null), null);
  assert.ok(scaledScore(30) < scaledScore(60));
});

test("good on a new card schedules tomorrow", () => {
  const next = scheduleCard(baseCard, "good", "2026-12-15");
  assert.equal(next.interval, 1);
  assert.equal(next.reps, 1);
  assert.equal(next.ease, 2.5);
  assert.equal(next.due, "2026-12-16");
  assert.equal(next.last_grade, "good");
});

test("again resets reps and lowers ease", () => {
  const next = scheduleCard(
    { ...baseCard, interval: 10, reps: 4, ease: 2.5 },
    "again",
    "2026-12-15",
  );
  assert.equal(next.interval, 1);
  assert.equal(next.reps, 0);
  assert.equal(next.lapses, 1);
  assert.equal(next.ease, 2.3);
  assert.equal(next.due, "2026-12-16");
});

test("easy increases the interval and ease", () => {
  const next = scheduleCard(
    { ...baseCard, interval: 10, reps: 3, ease: 2.5 },
    "easy",
    "2026-12-15",
  );
  assert.equal(next.interval, 34);
  assert.equal(next.ease, 2.65);
  assert.equal(next.due, addDays("2026-12-15", 34));
});

test("numeric grades are accepted", () => {
  const next = scheduleCard(baseCard, "2", "2026-12-15");
  assert.equal(next.last_grade, "good");
  assert.throws(() => scheduleCard(baseCard, "perfect"));
});

test("buildReport aggregates sessions, mocks, errors, and vocabulary", () => {
  const progress = {
    schema_version: 1,
    profile: {
      target_lr: 800,
      target_sw: 250,
      deadline: "2027-02-01",
      daily_minutes: 60,
    },
    skill_estimates: {},
    sessions: [
      {
        id: "s1",
        date: "2026-12-14",
        skill: "listening",
        minutes: 20,
        items: 5,
        correct: 5,
        tags: [],
        notes: "",
      },
      {
        id: "s2",
        date: "2026-12-15",
        skill: "reading",
        minutes: 30,
        items: 10,
        correct: 7,
        tags: ["inference"],
        notes: "",
      },
    ],
    mocks: [
      {
        id: "m1",
        date: "2026-12-15",
        type: "lr",
        total_lr: 800,
        total_sw: null,
        notes: "diagnostic",
      },
    ],
    errors: [
      {
        id: "e1",
        date: "2026-12-15",
        skill: "reading",
        tag: "inference",
        detail: "",
      },
    ],
    checkpoints: [],
  };
  const deck = {
    schema_version: 1,
    cards: [
      {
        ...baseCard,
        due: "2026-12-14",
      },
    ],
  };

  const report = buildReport(progress, deck, { days: 7, today: "2026-12-15" });
  assert.equal(report.study.minutes, 50);
  assert.equal(report.study.active_days, 2);
  assert.equal(report.study.sessions, 2);
  assert.equal(report.accuracy.correct, 12);
  assert.equal(report.accuracy.items, 15);
  assert.equal(report.accuracy.percent, 80);
  assert.equal(report.by_skill.listening.accuracy, 100);
  assert.equal(report.by_skill.reading.accuracy, 70);
  assert.equal(report.latest_mock.total_lr, 800);
  assert.equal(report.vocab.due, 1);
  assert.ok(report.top_errors.some(([tag, count]) => tag === "inference" && count === 1));
  assert.ok(report.risk_flags.some((flag) => flag.includes("Study volume")));
});

test("validateState accepts a clean state and reports fields", () => {
  const progress = {
    schema_version: 1,
    profile: {},
    sessions: [
      {
        id: "s1",
        date: "2026-12-15",
        skill: "reading",
        minutes: 30,
        items: 5,
        correct: 3,
      },
    ],
    mocks: [
      {
        id: "m1",
        date: "2026-12-15",
        type: "lr",
      },
    ],
    errors: [
      {
        id: "e1",
        date: "2026-12-15",
        tag: "vocab",
      },
    ],
    checkpoints: [],
  };
  const deck = {
    schema_version: 1,
    cards: [
      {
        ...baseCard,
        id: "v1",
        due: "2026-12-15",
      },
    ],
  };
  assert.deepEqual(validateState(progress, deck), []);

  const invalid = validateState(
    { ...progress, sessions: [{ ...progress.sessions[0], skill: "spelling" }] },
    { ...deck, cards: [deck.cards[0], { ...deck.cards[0] }] },
  );
  assert.ok(invalid.some((error) => error.includes("skill invalid")));
  assert.ok(invalid.some((error) => error.includes("id duplicated")));
});
