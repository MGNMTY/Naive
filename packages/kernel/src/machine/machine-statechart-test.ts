/**
 * A kind with nested states on the one machine (EE-499): `describe`, `step`, `replay` and `kindProblems` over the
 * example of the machine view, a piece of work with a review region beside an approval region, that can be paused.
 * The three bug paths of models/statechart are the tests named noexit, nohistory and earlydone.
 */
import assert from "node:assert/strict";
import test from "node:test";
import { guard, none } from "./kind-aspects.ts";
import { describe, kindProblems, type Actor, type EventSpec, type Instant, type KindId, type NodeId, type NodeKind, type NodeState, type Occurrence, type StepCtx } from "./machine.ts";
import { causeKey, step, replay } from "./machine.ts";
import { KERNEL_WORDS } from "../vocabulary/kernel-words.ts";

type S = "open" | "work" | "drafting" | "review" | "accepted" | "approval" | "waiting" | "signed" | "paused" | "done" | "gone";
interface D { readonly notes: number; readonly log: readonly string[] }
type M = { submit: object; accept: object; sign: object; pause: object; resume: object; restart: object; note: object; cancel: object };

const person: Actor = { kind: "person", id: "p", verified: true }, agent: Actor = { kind: "agent", id: "a", session: null };
const anyone: EventSpec<object> = { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why: "anyone may", parse: (raw) => ({ ok: true, value: raw as object }) };
const logs = (what: string) => ({ reduce: (d: D) => ({ ...d, log: [...d.log, what] }) });
const HELD = { kind: "blocked", about: "a pause", weight: "impaired" } as const;

const work: NodeKind<S, D, M> = {
  id: "work" as KindId, source: "events",
  effects: none("no-outside-world"), visibility: none("public-to-box"),
  states: {
    open: { type: "parallel", stage: "open", entry: logs("in open"), exit: logs("out open") },
    work: { type: "compound", stage: "open", parent: "open", initial: "drafting", history: "deep" },
    drafting: { stage: "open", parent: "work", exit: logs("out drafting") },
    review: { stage: "open", parent: "work", entry: logs("in review") },
    accepted: { type: "final", stage: "done", parent: "work" },
    approval: { type: "compound", stage: "open", parent: "open", initial: "waiting", history: "deep" },
    waiting: { stage: "open", parent: "approval" },
    signed: { type: "final", stage: "done", parent: "approval" },
    paused: { stage: "open", entry: { raises: () => [HELD] }, exit: { clears: () => [causeKey("blocked", "a pause")] } },
    done: { stage: "done" },
    gone: { stage: "gone", absorbing: true },
  },
  initial: { s: "open", data: { notes: 0, log: [] } },
  events: { submit: anyone, accept: { ...anyone, overridable: true }, sign: { ...anyone, by: { who: "person" } }, pause: anyone, resume: anyone, restart: anyone, note: anyone, cancel: anyone },
  moves: [
    { from: "drafting", on: "submit", to: "review" },
    { from: "review", on: "accept", to: "accepted", when: ["noted"] },
    { from: "waiting", on: "sign", to: "signed" },
    { from: "open", on: "pause", to: "paused" },
    { from: "paused", on: "resume", to: "open", history: true },
    { from: "paused", on: "restart", to: "open" },
    { from: "open", on: "note", to: "same" },
    { from: ["open", "paused"], on: "cancel", to: "gone" },
  ],
  done: [{ from: "open", on: "done.open", to: "done" }],
  guards: { noted: guard({}, (ctx) => (ctx.state.data.notes > 0 ? null : "a review needs a note")) },
  reduce: (d, e) => (e.kind === "note" ? { ...d, notes: d.notes + 1 } : d),
};

const AT = "2026-01-01T00:00:00Z" as Instant;
const by = (actor: Actor, override: string | null = null): StepCtx => ({ actor, at: AT, depends: () => [], override, party: () => false, admitted: false });
const start = describe(work).initial as NodeState<S, D>;
const run = (events: readonly (keyof M)[], from = start) => events.reduce((s, kind) => {
  const out = step(work, s, { kind, payload: {} }, by(person));
  assert.ok(out.moved, `${kind} moves ${s.s}: ${out.refused?.why ?? "held"}`);
  return out.to;
}, from);
const active = (s: NodeState<S, D>) => s.cfg?.active;

test("a node starts in its top-level state with every region at its start", () => {
  assert.equal(start.s, "open");
  assert.deepEqual(active(start), ["open", "work", "drafting", "approval", "waiting"]);
});

test("a pause leaves every nested state, and what each region remembers is kept (models/statechart, noexit)", () => {
  const paused = run(["submit", "pause"]);
  assert.equal(paused.s, "paused");
  assert.deepEqual(active(paused), ["paused"]);
  assert.deepEqual(paused.cfg?.history, { work: ["review"], approval: ["waiting"] });
});

test("a resume through history brings the review back, and a plain start does not (models/statechart, nohistory)", () => {
  assert.deepEqual(active(run(["submit", "pause", "resume"])), ["open", "work", "review", "approval", "waiting"]);
  assert.deepEqual(active(run(["submit", "pause", "restart"])), ["open", "work", "drafting", "approval", "waiting"]);
});

test("the node is done only when both regions are, and in the same step as the last one (models/statechart, earlydone)", () => {
  const signed = run(["sign", "submit", "note"]);
  assert.equal(signed.s, "open");
  const done = run(["accept"], signed);
  assert.equal(done.s, "done");
  assert.deepEqual(active(done), ["done"]);
});

test("exit actions run before entry actions, and a move that stays runs neither", () => {
  assert.deepEqual(run(["submit"]).data.log, ["out drafting", "in review"]);
  const noted = run(["note"]);
  assert.equal(noted.data.notes, 1);
  assert.deepEqual(noted.data.log, []);
  assert.deepEqual(active(noted), active(start));
});

test("a state's entry and exit raise and clear a cause", () => {
  const paused = run(["pause"]);
  assert.deepEqual(paused.causes.map((c) => c.key), ["blocked:a pause"]);
  assert.deepEqual(run(["resume"], paused).causes, []);
});

test("a guard, an override and authority read as they do on a flat kind", () => {
  const review = run(["submit"]);
  assert.deepEqual(step(work, review, { kind: "accept", payload: {} }, by(person)).refused, { rule: "guard", why: "a review needs a note", refuse_rule: null });
  assert.ok(step(work, review, { kind: "accept", payload: {} }, by(person, "seen by hand")).moved);
  assert.ok(step(work, start, { kind: "sign", payload: {} }, by(agent)).held);
  const none = step(work, start, { kind: "accept", payload: {} }, by(person));
  assert.deepEqual([none.moved, none.refused?.rule, none.to], [false, "no-row", start]);
});

test("replay folds the lines to the same node, also from a checkpoint read back as JSON", () => {
  const names = ["submit", "note", "pause", "resume", "sign", "accept"] as const;
  const lines = names.map((kind, i): Occurrence => ({ node: "work/1" as NodeId, kind, payload: {}, actor: person, at: `2026-01-0${i + 1}T00:00:00Z` as Instant, override: null }));
  const on = "2026-02-01T00:00:00Z" as Instant, whole = replay(work, lines, on);
  assert.deepEqual(whole.anomalies, []);
  assert.equal(whole.state.s, "done");
  for (let cut = 0; cut <= lines.length; cut++) {
    const saved = JSON.parse(JSON.stringify(replay(work, lines.slice(0, cut), on).state)) as NodeState<S, D>;
    assert.deepEqual(replay(work, lines.slice(cut), on, saved).state, whole.state, `cut at ${cut}`);
  }
});

test("done events that never settle refuse the event, and the node is unchanged", () => {
  type L = "s" | "a" | "af" | "b" | "bf";
  const loop: NodeKind<L, null, { go: object }> = {
    id: "loop" as KindId, source: "events", effects: none("no-outside-world"), visibility: none("public-to-box"), initial: { s: "s", data: null }, events: { go: anyone },
    states: {
      s: { stage: "open" }, a: { type: "compound", stage: "open", initial: "af" }, af: { type: "final", stage: "done", parent: "a" },
      b: { type: "compound", stage: "open", initial: "bf" }, bf: { type: "final", stage: "done", parent: "b" },
    },
    moves: [{ from: "s", on: "go", to: "a" }],
    done: [{ from: "a", on: "done.a", to: "b" }, { from: "b", on: "done.b", to: "a" }],
  };
  const at = describe(loop).initial as NodeState<L, null>, out = step(loop, at, { kind: "go", payload: {} }, by(person));
  assert.deepEqual([out.moved, out.refused?.rule, out.to], [false, "no-end", at]);
});

test("the tree is held to its rules", () => {
  const problems = (states: object, moves: readonly object[] = []) => {
    const k = describe({ ...work, states: { ...work.states, ...states }, moves: [...work.moves, ...moves] } as typeof work);
    return kindProblems(new Map([[k.id, k]]), KERNEL_WORDS);
  };
  assert.deepEqual(problems({}), []);
  const says = (found: readonly string[], what: RegExp) => assert.ok(found.some((x) => what.test(x)), `${what} in ${JSON.stringify(found)}`);
  says(problems({ review: { stage: "open", parent: "nowhere" } }), /the state review sits in nowhere, which the kind lacks/);
  says(problems({ review: { stage: "open", parent: "drafting" } }), /the state review sits in drafting, which is atomic and holds no states/);
  says(problems({ work: { type: "compound", stage: "open", parent: "open", initial: "waiting" } }), /the state work starts in waiting, which is not one of its own/);
  says(problems({ open: { type: "parallel", stage: "open", parent: "work" } }), /the state open sits inside itself/);
  says(problems({ drafting: { stage: "open", parent: "work", absorbing: true } }), /the state drafting is nested and absorbing/);
  says(problems({}, [{ from: "signed", on: "note", to: "waiting" }]), /leaves signed, which is final/);
  says(problems({}, [{ from: "open", on: "done.review", to: "done" }]), /waits for done.review, which is never raised/);
  says(problems({}, [{ from: "paused", on: "note", to: "review", history: true }]), /goes to the history of review, which keeps none/);
  says(problems({ "a#b": { stage: "open" } }), /the state a#b holds a #/);
});
