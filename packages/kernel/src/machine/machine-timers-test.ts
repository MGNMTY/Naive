/**
 * A state's own timers on the one machine (EE-525, EE-499): what starts one, what drops it, where its date comes from,
 * and what `kindProblems` refuses. The bug path of models/chained-timer is the test named stateonly.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { none } from "./kind-aspects.ts";
import { describe, kindProblems, replay, type Actor, type EventSpec, type Instant, type KindId, type NodeId, type NodeKind, type NodeState, type Occurrence } from "./machine.ts";
import { compareReplays } from "./compare-append.ts";
import { KERNEL_WORDS } from "../vocabulary/kernel-words.ts";

type S = "new" | "open" | "draft" | "review" | "legal" | "asked" | "cleared" | "paused" | "late" | "expired";
interface D { readonly seen: number }
type M = { begin: object; submit: object; note: object; pause: object; resume: object; clear: object; overdue: object; chase: object; expire: object };

const DAY = 86_400_000;
const day = (n: number): Instant => new Date(Date.UTC(2026, 0, n)).toISOString() as Instant;
const after = (days: number) => (entered: Instant): Instant => new Date(Date.parse(entered) + days * DAY).toISOString() as Instant;
const act: EventSpec<object> = { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why: "anyone may", parse: (raw) => ({ ok: true, value: raw as object }) };
const timed: EventSpec<object> = { ...act, class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party", why: "the clock does" };

/** A review with a limit of ten days beside a legal check chased weekly, and a grace period once the review is late. */
const review = (grace = 5, limit = 10): NodeKind<S, D, M> => ({
  id: "review" as KindId, source: "events",
  effects: none("no-outside-world"), visibility: none("public-to-box"),
  states: {
    new: { stage: "absent" },
    open: { type: "parallel", stage: "open" },
    draft: { type: "compound", stage: "open", parent: "open", initial: "review", history: "deep" },
    review: { stage: "open", parent: "draft", timers: [{ timer: "limit", fires: "overdue", due: after(limit) }] },
    legal: { type: "compound", stage: "open", parent: "open", initial: "asked", history: "deep" },
    asked: { stage: "open", parent: "legal", timers: [{ timer: "week", fires: "chase", due: after(7) }] },
    cleared: { stage: "open", parent: "legal" },
    paused: { stage: "open" },
    late: { stage: "open", timers: [{ timer: "grace", fires: "expire", due: after(grace) }] },
    expired: { stage: "gone", absorbing: true },
  },
  initial: { s: "new", data: { seen: 0 } },
  events: { begin: act, submit: act, note: act, pause: act, resume: act, clear: act, overdue: timed, chase: timed, expire: timed },
  moves: [
    { from: "new", on: "begin", to: "open" },
    { from: "review", on: "submit", to: "review" },
    { from: "open", on: "note", to: "same" },
    { from: "open", on: "pause", to: "paused" },
    { from: "paused", on: "resume", to: "open", history: true },
    { from: "asked", on: "clear", to: "cleared" },
    { from: "asked", on: "chase", to: "asked" },
    { from: "open", on: "overdue", to: "late" },
    { from: "late", on: "expire", to: "expired" },
  ],
  reduce: (d, e) => (e.kind === "chase" ? { seen: d.seen + 1 } : d),
});

const person: Actor = { kind: "person", id: "p", verified: true };
const line = (kind: keyof M, n: number, timers?: Occurrence["timers"]): Occurrence =>
  ({ node: "review/1" as NodeId, kind, payload: {}, actor: person, at: day(n), override: null, ...(timers ? { timers } : {}) });
const waits = (state: NodeState<S, D>) => Object.fromEntries((state.waiting ?? []).map((w) => [w.timer, w.due]));

test("entering a state starts its timer in every region, and a move that stays starts none", () => {
  const began = replay(review(), [line("begin", 1)], day(2));
  assert.deepEqual(waits(began.state), { limit: day(11), week: day(8) });
  assert.equal(began.next_timer, day(8));
  assert.deepEqual(waits(replay(review(), [line("begin", 1), line("note", 2)], day(2)).state), { limit: day(11), week: day(8) });
  assert.deepEqual(waits(replay(review(), [line("begin", 1), line("submit", 3)], day(3)).state), { limit: day(13), week: day(8) });
});

test("leaving a state drops its timer, and history brings the state back with a fresh one", () => {
  const paused = replay(review(), [line("begin", 1), line("pause", 4)], day(200));
  assert.equal(paused.state.s, "paused");
  assert.equal(paused.state.waiting, undefined);
  assert.equal(paused.next_timer, null);
  const back = replay(review(), [line("begin", 1), line("pause", 4), line("resume", 50)], day(51));
  assert.deepEqual(waits(back.state), { limit: day(60), week: day(57) });
});

test("each region's timer fires on its own date, and one region's timer leaves the other's running", () => {
  const out = replay(review(), [line("begin", 1)], day(9));
  assert.equal(out.state.data.seen, 1);
  assert.deepEqual(waits(out.state), { limit: day(11), week: day(15) });
  assert.deepEqual(out.anomalies, []);
});

test("a timer's move starts the next timer from its own due date, not from when the clock was read", () => {
  const late = replay(review(), [line("begin", 1)], day(12));
  assert.equal(late.state.s, "late");
  assert.deepEqual(waits(late.state), { grace: day(16) });
  assert.equal(replay(review(), [line("begin", 1)], day(16)).state.s, "expired");
});

test("a date the line recorded is read, and the rule never moves it", () => {
  const recorded = [{ timer: "limit", due: day(11) }, { timer: "week", due: day(8) }];
  const changed = replay(review(5, 3), [line("begin", 1, recorded)], day(5));
  assert.equal(changed.state.s, "open");
  assert.equal(waits(changed.state).limit, day(11));
  assert.equal(replay(review(5, 3), [line("begin", 1)], day(5)).state.s, "late");
});

test("stateonly: a release that moves a grace period already running differs, though the state is the same", () => {
  const at12 = (grace: number) => () => replay(review(grace), [line("begin", 1)], day(12)).state;
  const histories = new Map([["review/1", 1]]);
  assert.equal(compareReplays(histories, at12(5), at12(3), (a, b) => a.s === b.s)._tag, "Same");
  const same = (a: NodeState<S, D>, b: NodeState<S, D>) => JSON.stringify(a) === JSON.stringify(b);
  assert.equal(compareReplays(histories, at12(5), at12(3), same)._tag, "Differs");
  assert.equal(compareReplays(histories, at12(5), at12(5), same)._tag, "Same");
});

test("replay goes on from a checkpoint read back as JSON, before every date the checkpoint waits on", () => {
  const all = [line("begin", 1), line("note", 2), line("clear", 9), line("note", 10)], on = day(40);
  const whole = replay(review(), all, on);
  assert.equal(whole.state.s, "expired");
  for (let cut = 0; cut < all.length; cut++) {
    const at = cut === 0 ? day(1) : all[cut - 1]!.at;
    const saved = JSON.parse(JSON.stringify(replay(review(), all.slice(0, cut), at).state)) as NodeState<S, D>;
    assert.deepEqual(replay(review(), all.slice(cut), on, saved).state, whole.state, `cut at ${cut}`);
  }
});

test("a timer is in the table, and its rule is not", () => {
  const k = describe(review());
  assert.deepEqual(k.table.states.find((s) => s.s === "late")?.timers, [{ timer: "grace", fires: "expire" }]);
  assert.equal(k.machine, describe(review(9)).machine);
  assert.equal(k.table.states.some((s) => s.s === "paused" && "timers" in s), false);
});

test("kindProblems refuses a timer that could never begin, never fire or never be told apart", () => {
  const problems = (states: object) => {
    const base = review(), k = describe({ ...base, states: { ...base.states, ...states } } as typeof base);
    return kindProblems(new Map([[k.id, k]]), KERNEL_WORDS);
  };
  const timer = (over: object) => [{ timer: "t", fires: "expire", due: after(1), ...over }];
  assert.deepEqual(problems({}), []);
  const says = (states: object, what: RegExp) => { const found = problems(states); assert.ok(found.some((x) => what.test(x)), `${what} in ${JSON.stringify(found)}`); };
  says({ new: { stage: "absent", timers: timer({ fires: "overdue" }) } }, /the timer t sits on new, where a node starts/);
  says({ expired: { stage: "gone", absorbing: true, timers: timer({}) } }, /the timer t sits on expired, which nothing leaves/);
  says({ paused: { stage: "open", timers: timer({}) } }, /the timer t fires expire, and no row takes it while a node is in paused/);
  says({ late: { stage: "open", timers: timer({ fires: "nothing" }) } }, /the timer t fires nothing, an event the kind lacks/);
  says({ paused: { stage: "open", timers: timer({ fires: "resume" }) } }, /the timer t fires resume, which is of class act and not timer/);
  says({ late: { stage: "open", timers: timer({ timer: "limit" }) } }, /two timers are named limit/);
});
