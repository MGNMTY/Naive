// The check of a kind when it is registered: a kind with one fault is refused with one sentence, and a kind without is not. And what a line under a kind's earlier table reads as.
import assert from "node:assert/strict";
import test from "node:test";
import { KERNEL_WORDS } from "../vocabulary/kernel-words.ts";
import { describe, kindProblems, personOrHeld, producer, type Actor, type Instant, type KindId, type NodeId, type NodeKind, type Occurrence, type Parsed, type RegisteredKind } from "./machine.ts";

type Data = Readonly<Record<string, unknown>>;
const day = (n: number) => new Date(Date.UTC(2026, 0, n)).toISOString() as Instant, after = (n: number) => (at: Instant) => new Date(Date.parse(at) + n * 86_400_000).toISOString() as Instant;
const row = { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why: "", parse: (raw: unknown): Parsed<Data> => ({ ok: true, value: raw as Data }) } as const;
const person = { ...row, by: { who: "person" } } as const, clocked = { ...row, class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party" } as const;
const kind = (more: object = {}) => ({
  id: "job", source: "events", states: { none: { stage: "absent" }, on: { stage: "open" }, over: { stage: "done", absorbing: true } }, initial: { s: "none", data: {} },
  events: { start: row, end: row }, moves: [{ from: "none", on: "start", to: "on" }, { from: "on", on: "end", to: "over" }], reduce: (d: Data, e: { payload: Data }) => ({ ...d, ...e.payload }), ...more,
}) as unknown as NodeKind<string, unknown, Record<string, unknown>>;
const derived = (id: string, afterOf: readonly string[], reads: readonly string[] = []) => ({ id, source: "edges", states: { on: { stage: "open" } }, reads, after: afterOf, derive: () => ({ s: "on", data: {} }) }) as never;
const problems = (...kinds: object[]) => kindProblems(new Map(kinds.map((k) => { const d = describe(k as never) as RegisteredKind; return [d.id, d]; })), KERNEL_WORDS);
const START = { from: "none", on: "start", to: "on" }, END = { from: "on", on: "end", to: "over" };
/** Two parts at once, one of which can be gone back to. */
const TREE = { none: { stage: "absent" }, work: { stage: "open", type: "parallel" }, a: { stage: "open", type: "compound", parent: "work", initial: "a1", history: "deep" }, a1: { stage: "open", parent: "a" }, a2: { stage: "open", parent: "a", type: "final" }, b: { stage: "open", parent: "work" }, over: { stage: "done", absorbing: true } };
const tree = (states: object = {}, moves: readonly object[] = []) => kind({ states: { ...TREE, ...states }, moves: [{ from: "none", on: "start", to: "work" }, { from: "a1", on: "end", to: "a2" }, ...moves] });
const timer = (state: object, more: object = {}, extra: object = {}) => kind({ states: { none: { stage: "absent" }, on: { stage: "open" }, over: { stage: "done", absorbing: true }, ...state }, events: { start: row, end: clocked }, ...more, ...extra });
const DUE = { timer: "t", fires: "end", due: after(1) };

test("a kind without a fault is not refused, flat, nested, timed, stored or worked out", () => {
  const fine = [
    kind(), tree({}, [{ from: "over", on: "x", to: "a" }].slice(1)), timer({ on: { stage: "open", timers: [DUE] } }), derived("sum", []), kind({ stored: { record: "jobs", read: () => null } }),
    kind({ events: { start: { ...person, right: "starting" }, end: row } }), kind({ events: { start: { ...person, overridable: true }, end: row }, guards: { ready: () => null }, moves: [{ ...START, when: ["ready"] }, END] }),
    tree({}, [{ from: "b", on: "start", to: "a", history: true }]), tree({}, [{ from: "b", on: "start", to: "work", history: true }]), tree({}, [{ from: "a", on: "done.a", to: "over" }]),
    // A timer on a state inside another, taken by the one around it, and on one around, taken by the one inside.
    kind({ states: { ...TREE, b: { stage: "open", parent: "work", timers: [DUE] } }, events: { start: row, end: clocked }, moves: [{ from: "none", on: "start", to: "work" }, { from: "work", on: "end", to: "over" }] }),
    kind({ states: { ...TREE, work: { ...TREE.work, timers: [DUE] } }, events: { start: row, end: clocked }, moves: [{ from: "none", on: "start", to: "work" }, { from: "a1", on: "end", to: "a2" }] }),
    // Two events that a write cannot tell apart, on a kind whose writes name theirs, and two that differ in where they go.
    kind({ stored: { record: "jobs", read: () => null, intents: {} }, events: { start: row, begin: row, end: row }, moves: [START, { ...START, on: "begin" }, END] }),
    kind({ stored: { record: "jobs", read: () => null }, events: { start: row, end: row, lapse: clocked }, moves: [START, { ...START, when: [] }, END, { ...END, on: "lapse" }] }),
  ];
  for (const [i, k] of fine.entries()) assert.deepEqual(problems(k), [], String(i));
});

test("each fault of a kind is told in one sentence that names it", () => {
  const faults: readonly (readonly [RegExp, object])[] = [
    [/the event end uses the system nobody, which is not a word/, kind({ events: { start: row, end: { ...clocked, by: { who: "system", id: "nobody" } } } })],
    [/the event end uses the refusal-reason because, which/, kind({ events: { start: row, end: { ...clocked, refuse_rule: "because" } } })],
    [/what it produces uses the edge likes, which/, kind({ produces: producer(["likes"] as never, () => []) })],
    [/end is overridable and reaches the absorbing state over/, kind({ events: { start: row, end: { ...person, overridable: true } } })],
    [/end refuses and names no refuse rule/, kind({ events: { start: row, end: { ...clocked, refuse_rule: null } } })],
    [/start names the right r, and only an act/, kind({ events: { start: { ...row, right: "r" }, end: row } })],
    [/end names the right r, and only an act/, kind({ events: { start: row, end: { ...person, right: "r", agent: "refuse", refuse_rule: "wrong-party" } } })],
    [/start names the right r, and only an act/, kind({ events: { start: { ...person, right: "r", class: "observation" }, end: row } })],
    [/start and begin both carry none -> on/, kind({ stored: { record: "jobs", read: () => null }, events: { start: row, begin: row, end: row }, moves: [START, { ...START, on: "begin" }, END] })],
    [/it runs after nothing, which is not registered/, derived("sum", ["nothing"])],
    [/a node starts in a1, which is nested/, kind({ states: { ...TREE, none: { stage: "absent" } }, initial: { s: "a1", data: {} }, moves: [{ from: "none", on: "start", to: "work" }, { from: "a1", on: "end", to: "a2" }] })],
    [/the state idle is parallel and has no region/, tree({ idle: { stage: "open", type: "parallel" } })],
    [/goes to the history of c, which keeps none/, tree({ c: { stage: "open", type: "compound", initial: "c1" }, c1: { stage: "open", parent: "c" } }, [{ from: "b", on: "start", to: "c", history: true }])],
    [/goes to the history of a1, which keeps none/, tree({}, [{ from: "b", on: "start", to: "a1", history: true }])],
    [/sits on over, which nothing leaves/, timer({ over: { stage: "done", timers: [DUE], absorbing: true }, on: { stage: "open" } }, { moves: [START, END, { from: "over", on: "end", to: "same" }] })],
    [/sits on a2, which nothing leaves/, kind({ states: { ...TREE, a2: { ...TREE.a2, timers: [DUE] } }, events: { start: row, end: clocked }, moves: [{ from: "none", on: "start", to: "work" }, { from: "work", on: "end", to: "over" }] })],
    [/sits on none, where a node starts/, timer({ none: { stage: "absent", timers: [DUE] } }, { moves: [START, END, { from: "none", on: "end", to: "same" }] })],
    [/no row takes it while a node is in b/, kind({ states: { ...TREE, b: { stage: "open", parent: "work", timers: [DUE] } }, events: { start: row, end: clocked }, moves: [{ from: "none", on: "start", to: "work" }, { from: "a1", on: "end", to: "a2" }] })],
  ];
  for (const [said, k] of faults) { const got = problems(k); assert.ok(got.some((x) => said.test(x)), `${said}: ${JSON.stringify(got)}`); }
  // Where a fault is the kind's only one it is told once.
  for (const i of [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 11, 12, 13, 17]) assert.equal(problems(faults[i]![1]).length, 1, String(faults[i]![0]));
});

test("a state inside itself is told of and does not hold up the check", () => {
  const got = problems(kind({ states: { ...TREE, x: { stage: "open", type: "compound", parent: "y", initial: "y" }, y: { stage: "open", type: "compound", parent: "x", initial: "x", timers: [{ ...DUE, fires: "end" }] } }, events: { start: row, end: clocked }, moves: [{ from: "none", on: "start", to: "work" }, { from: "a1", on: "end", to: "a2" }] }));
  assert.deepEqual(got.filter((x) => /sits inside itself/.test(x)).length, 2);
});

test("a kind whose nodes let somebody read is never one that may be joined, wherever the reading is said", () => {
  const grant = kind({ id: "grant", joinable: true }), by = { who: "granted", by: "grant", over: "x", to: "y" }, ANYONE = { who: "anyone" };
  for (const visibility of [{ node: by, history: ANYONE }, { node: ANYONE, history: ANYONE, fields: { pay: { who: "any", of: [{ who: "person" }, by] } } }]) assert.deepEqual(problems(grant, kind({ visibility })), ["job: a grant lets somebody read it, so two of them are never joined"]);
  assert.deepEqual(problems(grant, kind({ visibility: { node: { who: "person" }, history: { who: "any", of: [ANYONE] } } })), []);
  assert.deepEqual(problems(kind({ id: "grant" }), kind({ visibility: { node: by, history: ANYONE } })), []);
});

test("kinds worked out in a circle are named, each once, and those in a line are not", () => {
  const circle = (...ks: object[]) => problems(...ks).filter((x) => /run in a cycle/.test(x)).map((x) => x.split(":")[0]);
  assert.deepEqual(circle(derived("a", ["b"]), derived("b", ["a"]), derived("c", ["a", "b"])), ["a"]);
  assert.deepEqual(problems(derived("a", ["b"]), derived("b", [])), []);
  assert.deepEqual(circle(derived("a", ["b", "c"]), derived("b", ["c"]), derived("c", [])), []);
});

test("a person's own act passes and an agent's waits", () => { assert.deepEqual([personOrHeld({ kind: "person" }), personOrHeld({ kind: "agent" })], ["pass", "hold"]); });

// ---------------------------------------------------------------- a kind as data

test("a registered kind says what its kind says, and nothing it leaves out", () => {
  const says = () => 1, produces = producer(["requires"], () => []), visibility = { node: { who: "anyone" }, history: { who: "anyone" } }, fields = { a: {} }, effects = [{ on: "start" }];
  const all = describe(kind({ says, produces, visibility, fields, effects, keepers: "owner", joinable: true, version: "2", guards: { z: () => null, a: () => null }, moves: [{ ...START, when: ["z"], internal: true }, { ...END, when: ["a"] }], events: { start: { ...person, right: "r", sets: ["x"] }, end: row }, stored: { record: "jobs", parts: "p", read: () => null } }));
  assert.deepEqual([all.says, all.produces, all.visibility, all.fields, all.effects, all.keepers, all.joinable, all.stored], [says, produces, visibility, fields, effects, "owner", true, { record: "jobs", parts: "p", names_events: false }]);
  assert.deepEqual([all.table.guards, all.table.version, all.table.moves[0], all.table.events.map((e) => [e.right, e.sets])], [["a", "z"], "2", { from: "none", on: "start", to: "on", when: ["z"], internal: true }, [["r", ["x"]], [undefined, undefined]]]);
  for (const none of [describe(kind()), describe(derived("sum", []))]) {
    assert.deepEqual([none.says, none.produces, none.visibility, none.fields, none.effects, none.keepers, none.joinable, none.stored, none.earlier], [null, null, null, {}, [], null, false, null, null]);
    assert.ok(!("version" in none.table) && none.table.events.every((e) => !("right" in e) && !("sets" in e)) && none.table.states.every((s) => !("nested" in s)) && none.table.moves.every((m) => !("history" in m) && !("internal" in m)));
  }
  assert.deepEqual([describe(derived("sum", [])).replayRaw, describe(kind()).derive, describe(derived("sum", [])).unread("start", {})], [null, null, null]);
  assert.ok(!("nested" in describe(kind({ states: { ...TREE, b: { stage: "open", type: "atomic" }, over: { stage: "done", type: "atomic" } } })).table.states.at(-1)!));
  assert.throws(() => all.stageOf("nowhere"), /job has no state "nowhere"/);
});

test("the control alone answers for every guard, also of an end, and for one only a row names", () => {
  const k = describe({ ...tree(), done: [{ from: "a", on: "done.a", to: "over", when: ["closed"] }] } as never) as RegisteredKind, at = { s: "work", data: {}, causes: [], cfg: { active: ["work", "a", "a1", "b"], history: {} } };
  const ctx = { actor: { kind: "person", id: "ada", verified: true } as Actor, at: day(1), depends: () => [], override: null, party: () => false, admitted: true };
  assert.deepEqual(k.table.moves.at(-1), { from: "a", on: "done.a", to: "over", when: ["closed"] });
  assert.deepEqual([k.stepByGuards(["closed"])(at, "end", {}, ctx).to.s, k.stepByGuards([])(at, "end", {}, ctx).to.s], ["over", "work"]);
});

test("a kind's table has one name whatever order its words are written in, and another once a guard moves", () => {
  const machine = (more: object) => describe(kind({ guards: { a: () => null, b: () => null }, ...more })).machine;
  const PART = { stage: "open", type: "compound", parent: "none", initial: "x" }, flip = (o: object) => Object.fromEntries(Object.entries(o).reverse()), moves = (x: string, y: string) => ({ moves: [{ ...START, when: [x] }, { ...END, when: [y] }] });
  assert.equal(machine({ states: { none: { stage: "absent" }, on: PART } }), machine({ states: { none: { stage: "absent" }, on: flip(PART) } }));
  assert.notEqual(machine(moves("a", "b")), machine(moves("b", "a")));
});

// ---------------------------------------------------------------- a kind's earlier table

const old = kind({ states: { none: { stage: "absent" }, on: { stage: "open", timers: [{ timer: "chase", fires: "chase", due: after(2) }, { timer: "end", fires: "end", due: after(9) }, { timer: "lost", fires: "end", due: after(20) }] }, over: { stage: "done", absorbing: true } }, events: { start: row, tell: row, chase: clocked, end: clocked }, moves: [START, { from: "on", on: "tell", to: "same" }, { from: "on", on: "chase", to: "same" }, END] });
const next = (more: object = {}) => kind({
  states: { none: { stage: "absent" }, open: { stage: "open", timers: [{ timer: "end", fires: "end", due: after(9) }, { timer: "new", fires: "chase", due: after(1) }] }, over: { stage: "done", absorbing: true } }, events: { start: row, tell: row, chase: clocked, end: clocked },
  moves: [{ ...START, to: "open" }, { from: "open", on: "tell", to: "same" }, { from: "open", on: "chase", to: "same" }, { ...END, from: "open" }], earlier: { kind: old, carry: (was: { s: string; data: unknown; cfg?: unknown }) => ({ ...was, s: was.s === "on" ? "open" : was.s }) }, ...more,
});
const lines = (k: RegisteredKind) => (kindOf: string, n: number, table: "old" | "new" | null = "old", payload: Data = {}): Occurrence =>
  ({ node: "job/1" as NodeId, kind: kindOf, payload, actor: { kind: "person", id: "ada", verified: true }, at: day(n), override: null, ...(table === null ? {} : { table: table === "old" ? k.earlier!.machine : k.machine }) }) as Occurrence;

test("a line is stepped under the table it was judged under, and its state carried to the one there is now", () => {
  const k = describe(next()), line = lines(k), read = k.replayRaw!([line("start", 1, "old", { a: 1 })], day(4));
  // The timer the kind still has keeps its date, one it lost is gone, and a new one was never started.
  assert.deepEqual([read.state.s, read.state.data, read.state.waiting, read.fired.map((f) => f.timer), read.owed], ["open", { a: 1 }, [{ state: "open", timer: "end", due: day(10) }], ["chase"], day(10)]);
  const more = k.replayRaw!([line("start", 1), line("start", 2), line("tell", 5, "new", { b: 2 }), line("nothing", 6, "new")], day(12));
  assert.deepEqual([more.state.s, more.fired.map((f) => [f.timer, f.before]), more.owed, more.anomalies.map((a) => [a.at, a.refusal.rule])], ["over", [["chase", 2], ["end", 4]], null, [[day(2), "no-row"], [day(6), "no-event"]]]);
  // A kind with no earlier table reads every line under the one it has.
  assert.equal(describe(kind()).replayRaw!([{ ...line("start", 1), table: "another" } as Occurrence], day(1)).state.s, "on");
  assert.deepEqual(k.replayRaw!([line("start", 1, null)], day(1)).state.waiting?.map((w) => w.timer), ["end", "new"], "a line that names no table is of the one there is now");
});

test("a read before the first line under the table there is now fires only what was due by then", () => {
  const k = describe(next()), line = lines(k), read = k.replayRaw!([line("start", 1), line("tell", 8, "new")], day(2));
  assert.deepEqual([read.fired, read.owed], [[], day(3)]);
});

test("what a read owes next is the first of the dates under either table", () => {
  const k = describe(next({ moves: [{ ...START, to: "open" }, { from: "open", on: "tell", to: "open" }, { from: "open", on: "chase", to: "same" }, { ...END, from: "open" }] })), line = lines(k);
  assert.equal(k.replayRaw!([line("start", 1), line("tell", 1, "new")], day(1)).owed, day(2));
});

test("a line under the earlier table after one under this is told of", () => {
  const k = describe(next()), line = lines(k), read = k.replayRaw!([line("start", 1), line("tell", 2, "new"), line("tell", 3)], day(3));
  assert.deepEqual(read.anomalies.map((a) => [a.at, a.refusal.why]), [[day(3), "a line under an earlier table of job follows one under this table"]]);
  assert.deepEqual(k.replayRaw!([line("tell", 4)], day(4), read.state).state.s, "open", "from a state already carried nothing is carried again");
});

test("a carried node is in every state the carry says it is", () => {
  const cfg = { active: ["work", "a", "a2", "b"], history: {} }, states = { ...TREE, b: { stage: "open", parent: "work", timers: [{ timer: "end", fires: "end", due: after(9) }] } };
  const k = describe(next({ states, moves: [{ from: "none", on: "start", to: "work" }, { from: "a1", on: "tell", to: "a2" }, { from: "work", on: "end", to: "over" }, { from: "work", on: "chase", to: "same" }], earlier: { kind: old, carry: (was: { data: unknown }) => ({ s: "work", data: was.data, cfg }) } }));
  const { state } = k.replayRaw!([lines(k)("start", 1)], day(2));
  assert.deepEqual([state.cfg, state.waiting], [cfg, [{ state: "b", timer: "end", due: day(10) }]]);
});
