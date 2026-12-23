// Timers of a statechart: a timer lives while its state is active, a date a timer started is compared by a release, and
// each due date is its own work (models/chained-timer, models/timer).
import assert from "node:assert/strict";
import test from "node:test";
import { compareReplays } from "./compare-append.ts";
import { initialConfig, macrostep, type Chart } from "./macrostep.ts";
import { fireDue, sameRest, timerCause, timersAfter, type Resting, type StateTimer } from "./timers.ts";

type S = "n" | "open" | "draft" | "review" | "paused" | "late" | "expired";
type E = "submit" | "pause" | "resume" | "overdue" | "expire" | "nag";
const chart: Chart<S, E> = {
  root: "n",
  states: {
    n: { type: "compound", parent: null, initial: "open" },
    open: { type: "compound", parent: "n", initial: "draft", history: "deep" },
    draft: { type: "atomic", parent: "open" },
    review: { type: "atomic", parent: "open" },
    paused: { type: "atomic", parent: "n" },
    late: { type: "atomic", parent: "n" },
    expired: { type: "final", parent: "n" },
  },
  transitions: [
    { from: "draft", on: "submit", to: "review" },
    { from: "open", on: "pause", to: "paused" },
    { from: "paused", on: "resume", to: "open", history: true },
    { from: "review", on: "overdue", to: "late" },
    { from: "late", on: "expire", to: "expired" },
    { from: "late", on: "nag", to: "late" },
  ],
};
const rules = (grace: number): readonly StateTimer<S, E>[] => [
  { state: "review", timer: "limit", fires: "overdue", due: (at) => at + 10 },
  { state: "late", timer: "grace", fires: "expire", due: (at) => at + grace },
];
const start: Resting<S> = { cfg: initialConfig(chart), waiting: [] };
const act = (n: Resting<S>, e: E, at: number, r = rules(5)): Resting<S> => {
  const out = macrostep(chart, n.cfg, e);
  assert.ok(out._tag === "Moved");
  return { cfg: out.cfg, waiting: timersAfter(r, n.waiting, out.trace, at) };
};

test("leaving a state drops its timer, and history brings the state back with a fresh one", () => {
  const review = act(start, "submit", 1);
  assert.deepEqual(review.waiting, [{ state: "review", timer: "limit", due: 11 }]);
  const paused = act(review, "pause", 4);
  assert.deepEqual(paused.waiting, []);
  const quiet = fireDue(chart, rules(5), paused, 100);
  assert.ok(quiet._tag === "Rested" && quiet.fired.length === 0 && quiet.node.cfg.active.has("paused"));
  const back = act(paused, "resume", 50);
  assert.ok(back.cfg.active.has("review"));
  assert.deepEqual(back.waiting, [{ state: "review", timer: "limit", due: 60 }]);
});

test("a timer's move starts the next timer from its own due date, not from when the host woke", () => {
  const out = fireDue(chart, rules(5), act(start, "submit", 1), 100);
  assert.ok(out._tag === "Rested");
  assert.deepEqual(out.fired.map((f) => [f.timer, f.due]), [["limit", 11], ["grace", 16]]);
  assert.ok(out.node.cfg.active.has("expired"));
});

test("a release that moves a grace period already running is a difference, though the state is the same (models/chained-timer, stateonly)", () => {
  const at12 = (grace: number) => (): Resting<S> => {
    const out = fireDue(chart, rules(grace), act(start, "submit", 1), 12);
    assert.ok(out._tag === "Rested");
    return out.node;
  };
  const stateOnly = (a: Resting<S>, b: Resting<S>) => [...a.cfg.active].join() === [...b.cfg.active].join();
  const histories = new Map([["n/1", 1]]);
  assert.equal(compareReplays(histories, at12(5), at12(3), stateOnly)._tag, "Same");
  assert.equal(compareReplays(histories, at12(5), at12(3), sameRest)._tag, "Differs");
  assert.equal(compareReplays(histories, at12(5), at12(5), sameRest)._tag, "Same");
});

test("a timer that starts itself again has one key per due date, and a retry finds it (models/timer, nodue)", () => {
  const weekly: readonly StateTimer<S, E>[] = [{ state: "review", timer: "limit", fires: "overdue", due: (at) => at + 1 }, { state: "late", timer: "week", fires: "nag", due: (at) => at + 7 }];
  const out = fireDue(chart, weekly, act(start, "submit", 0, weekly), 22);
  assert.ok(out._tag === "Rested");
  const keys = out.fired.filter((f) => f.timer === "week").map((f) => JSON.stringify(timerCause(1, f)));
  assert.equal(keys.length, 3);
  assert.equal(new Set(keys).size, 3);
  const again = fireDue(chart, weekly, act(start, "submit", 0, weekly), 22);
  assert.ok(again._tag === "Rested");
  assert.deepEqual(again.fired, out.fired);
});

test("a timer that never lets time pass is stopped at the bound", () => {
  const stuck: readonly StateTimer<S, E>[] = [{ state: "late", timer: "nag", fires: "nag", due: (at) => at }];
  const late = act(act(start, "submit", 0, stuck), "overdue", 0, stuck);
  assert.equal(fireDue(chart, stuck, late, 1, 50)._tag, "NoEnd");
});
