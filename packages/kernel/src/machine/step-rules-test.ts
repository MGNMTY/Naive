// The small rules of one step and of a replay, a case for each that could be left out with every other test passing.
import assert from "node:assert/strict";
import test from "node:test";
import { causeKey, mayFire, nodeId, parseNodeId, raiseCauses, replay, step, type Actor, type FieldPath, type Instant, type KindId, type NodeId, type NodeKind, type Occurrence, type Parsed, type StepCtx, type Weight } from "./machine.ts";

type Data = Readonly<Record<string, unknown>>;
type Any = NodeKind<string, unknown, Record<string, unknown>>;
const day = (n: number) => new Date(Date.UTC(2026, 0, n)).toISOString() as Instant, after = (n: number) => (at: Instant) => new Date(Date.parse(at) + n * 86_400_000).toISOString() as Instant;
const row = { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why: "a rule", parse: (raw: unknown): Parsed<Data> => ({ ok: true, value: raw as Data }) } as const;
const clocked = { ...row, class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party" } as const;
/** A job that is started and ended, with a chase after two days and an end after five. */
const job = (more: object = {}): Any => ({
  id: "job" as KindId, source: "events",
  states: { none: { stage: "absent" }, on: { stage: "open", timers: [{ timer: "chase", fires: "chase", due: after(2) }, { timer: "end", fires: "end", due: after(5) }] }, over: { stage: "done", absorbing: true } },
  initial: { s: "none", data: {} }, events: { start: row, tell: row, chase: clocked, end: clocked },
  moves: [{ from: "none", on: "start", to: "on" }, { from: "on", on: "tell", to: "same" }, { from: "on", on: "chase", to: "same" }, { from: "on", on: "end", to: "over" }],
  reduce: (data: Data, e: { kind: string; payload: Data }) => ({ ...data, ...e.payload, last: e.kind }), ...more,
}) as unknown as Any;
const ada: Actor = { kind: "person", id: "ada", verified: true }, bot: Actor = { kind: "agent", id: "bot", session: null }, clock: Actor = { kind: "system", id: "clock" };
const ctx = (more: Partial<StepCtx> = {}): StepCtx => ({ actor: ada, at: day(1), depends: () => [], override: null, party: () => false, admitted: false, ...more });
const at = (s: string, data: unknown = {}, more: object = {}) => ({ s, data, causes: [], ...more });
const said = (kind: Any, from: ReturnType<typeof at>, event: string, payload: unknown = {}, more: Partial<StepCtx> = {}) => step(kind, from, { kind: event, payload } as never, ctx(more));
const why = (...of: Parameters<typeof said>): string => { const o = said(...of); return o.refused ? `${o.refused.rule}: ${o.refused.why}` : o.held ? "held" : "moved"; };
const line = (kind: string, n: number, payload: Data = {}): Occurrence => ({ node: "job/1" as NodeId, kind, payload, actor: ada, at: day(n), override: null });

test("a node's id is made of parts that read back, and no other text is one", () => {
  assert.equal(nodeId("a" as KindId, "b", "c"), "a/b#c");
  for (const [kind, key, part] of [["", "b"], ["a/b", "c"], ["a#b", "c"], ["a", ""], ["a", "b#c"], ["a", "b", ""], ["a", "b", "c#d"]] as const) assert.throws(() => nodeId(kind as KindId, key, part), `${kind} ${key} ${part}`);
  assert.deepEqual([parseNodeId("a/b#"), parseNodeId("a/b"), parseNodeId("a/b#c")], [null, { kind: "a", key: "b", part: null }, { kind: "a", key: "b", part: "c" }]);
});

test("a cause raised again takes its own place among the others", () => {
  const seeds = (["c", "a", "b"] as const).map((about) => ({ kind: "own" as never, about, weight: "note" as Weight }));
  const again = raiseCauses(raiseCauses([], seeds), [{ kind: "own" as never, about: "b", weight: "down" }]);
  assert.deepEqual(again.map((c) => [c.key, c.weight]), [[causeKey("own" as never, "a"), "note"], [causeKey("own" as never, "b"), "down"], [causeKey("own" as never, "c"), "note"]]);
});

test("a system's event is a system's own, and not one of an agent that has its name", () => {
  assert.deepEqual([clock, { ...bot, id: "clock" }, { ...clock, id: "sync" } as Actor].map((actor) => mayFire({ who: "system", id: "clock" }, { actor, party: () => true })), [true, false, false]);
});

test("a record from before its events is read by a kind that says how, unless it takes a baseline of its own", () => {
  const stored = { record: "jobs", read: (raw: unknown) => (raw === null ? null : { s: "on", data: raw }) };
  const read = said(job({ stored }), at("none"), "baseline", { a: 1 });
  assert.deepEqual([read.to.s, read.to.data, read.to.waiting?.map((w) => w.due)], ["on", { a: 1 }, [day(3), day(6)]]);
  assert.match(why(job(), at("none"), "baseline"), /^no-event: job has no event baseline/);
  assert.equal(said(job({ stored }), at("none"), "start").to.s, "on");
  assert.match(why(job({ stored }), at("none"), "nonsense"), /^no-event: job has no event nonsense/);
  const own = job({ stored, events: { start: row, baseline: row }, moves: [{ from: "none", on: "baseline", to: "over" }] });
  assert.equal(said(own, at("none"), "baseline", { a: 1 }).to.s, "over");
});

test("a kind with a content event of its own, either one, says itself what may change", () => {
  assert.equal(why(job(), at("on"), "amend", { set: { a: 1 }, removed: [] }), "moved");
  for (const event of ["amend", "revise"]) {
    const own = job({ events: { start: row, [event]: row }, moves: [{ from: "on", on: event, to: "over" }] });
    assert.equal(said(own, at("on"), event).to.s, "over");
    assert.match(why(own, at("on"), event === "amend" ? "revise" : "amend", { set: {}, removed: [] }), /^no-event/);
  }
});

test("a change of what a node says needs fields to change, on a node that has some", () => {
  const change = { set: { a: 1 }, removed: [] };
  for (const [data, payload] of [[{}, { set: 1 }], [null, change], [[1], change], ["text", change]] as const) assert.match(why(job(), at("on", data), "amend", payload), /^no-event: job cannot read what the amend changes/, JSON.stringify(data));
});

test("a guard the kind does not have holds nothing, and a person passes only a guard that may be passed", () => {
  const guarded = (spec: object, guards: object = { ready: () => "not ready" }) => job({ events: { start: { ...row, ...spec } }, guards, moves: [{ from: "none", on: "start", to: "on", when: ["ready"] }] });
  assert.equal(why(guarded({}, {}), at("none"), "start"), "guard: job has no guard ready");
  assert.equal(why(guarded({}), at("none"), "start", {}, { override: "ready" }), "guard: not ready");
  assert.equal(why(guarded({ overridable: true }), at("none"), "start", {}, { override: "ready" }), "moved");
  assert.equal(why(guarded({ overridable: true }), at("none"), "start", {}, { override: "ready", actor: bot }), "guard: not ready");
  // Who may not fire it may not, also where they name a guard that holds.
  const fine = guarded({ overridable: true, by: { who: "party", field: "x" as FieldPath }, agent: "refuse", refuse_rule: "wrong-party" }, { ready: () => null });
  assert.match(why(fine, at("none"), "start", {}, { override: "ready" }), /^authority/);
});

/** A review of one part that ends it, and whose end closes the whole when `checked` holds. */
const nested = (more: object = {}): Any => ({
  id: "job" as KindId, source: "events",
  states: { none: { stage: "absent" }, work: { type: "compound", stage: "open", initial: "part" }, part: { stage: "open", parent: "work" }, end: { stage: "open", parent: "work", type: "final" }, closed: { stage: "done" } },
  initial: { s: "none", data: {} }, events: { start: { ...row, overridable: true }, finish: { ...row, overridable: true } },
  moves: [{ from: "none", on: "start", to: "work" }, { from: "part", on: "finish", to: "end", when: ["ready"] }], done: [{ from: "work", on: "done.work", to: "closed", when: ["checked"] }],
  guards: { ready: () => null, checked: () => null }, reduce: (d: Data, e: { kind: string }) => ({ ...d, count: Number(d["count"] ?? 0) + 1, last: e.kind }), ...more,
}) as unknown as Any;
const working = at("work", {}, { cfg: { active: ["work", "part"], history: {} } });

test("an end of a part closes the whole, its data is worked out once, and each state is told which event brought it", () => {
  const told: unknown[] = [], states = (nested() as unknown as { states: Record<string, object> }).states, tells = (of: string) => ({ raises: (on: unknown) => { told.push([of, on]); return []; } });
  const kind = nested({ states: { ...states, end: { ...states["end"], entry: tells("end") }, closed: { ...states["closed"], entry: tells("closed") } } });
  const out = said(kind, working, "finish", { a: 1 });
  assert.deepEqual([out.to.s, out.to.data], ["closed", { count: 1, last: "finish" }]);
  assert.deepEqual(told, [["end", { kind: "finish", payload: { a: 1 } }], ["closed", { kind: "done.work", payload: null }]]);
});

test("a person who passes the guard of an event passes none of what its end leads to", () => {
  const out = said(nested({ guards: { ready: () => "not ready", checked: () => "not checked" } }), working, "finish", {}, { override: "ready" });
  assert.deepEqual([out.to.s, out.to.cfg?.active], ["work", ["work", "end"]]);
});

test("a kind is nested by any one state with a parent, or by a state that is made of others", () => {
  const cfgOf = (states: object) => said(job({ states: { none: { stage: "absent" }, ...states }, events: { start: row }, moves: [{ from: "none", on: "start", to: "on" }] }), at("none"), "start").to.cfg?.active ?? null;
  assert.equal(cfgOf({ on: { stage: "open" } }), null);
  assert.deepEqual(cfgOf({ on: { stage: "open", type: "compound", initial: "in" }, in: { stage: "open", parent: "on" } }), ["on", "in"]);
});

test("timers fire in the order of their dates and then of their names, each once, and what is left still waits", () => {
  const all = replay(job(), [line("start", 1)], day(9));
  assert.deepEqual([all.state.s, all.fired.map((f) => [f.timer, f.due, f.before]), all.state.waiting, all.owed, all.anomalies], ["over", [["chase", day(3), 1], ["end", day(6), 1]], undefined, null, []]);
  const some = replay(job(), [line("start", 1), line("tell", 4)], day(4));
  assert.deepEqual([some.fired.map((f) => f.timer), some.state.waiting?.map((w) => w.timer), some.next_timer, some.owed, (some.state.data as Data)["last"]], [["chase"], ["end"], day(6), day(6), "tell"]);
  const states = (more: object) => ({ none: { stage: "absent" }, over: { stage: "done", absorbing: true }, on: { stage: "open", ...more } });
  const tie = job({ states: states({ timers: [{ timer: "z", fires: "chase", due: after(2) }, { timer: "a", fires: "chase", due: after(2) }, { timer: "m", fires: "chase", due: after(1) }] }) });
  assert.deepEqual(replay(tie, [line("start", 1)], day(9)).fired.map((f) => f.timer), ["m", "a", "z"]);
  // What it owes next is the first of the dates after the clock, whichever is written first.
  for (const [x, y] of [[4, 3], [3, 4]] as const) assert.equal(replay(job({ states: states({ timers: [{ timer: "x", fires: "chase", due: after(x) }, { timer: "y", fires: "end", due: after(y) }] }) }), [line("start", 1)], day(2)).owed, day(4));
});

test("a timer hands on what its rule says, and one that may not fire is told of and does not stop the rest", () => {
  const stopped = job({ guards: { free: () => "not free" }, moves: [{ from: "none", on: "start", to: "on" }, { from: "on", on: "chase", to: "same", when: ["free"] }, { from: "on", on: "end", to: "over" }] });
  const got = replay(stopped, [line("start", 1)], day(9));
  assert.deepEqual([got.state.s, got.fired.map((f) => f.timer), got.anomalies.map((a) => [a.at, a.kind, a.refusal.why])], ["over", ["end"], [[day(3), "chase", "not free"]]]);
  const paid = job({ states: { none: { stage: "absent" }, on: { stage: "open", timers: [{ timer: "chase", fires: "chase", payload: { fee: 5 }, due: after(2) }] }, over: { stage: "done" } } });
  assert.deepEqual(replay(paid, [line("start", 1)], day(9)).state.data, { fee: 5, last: "chase" });
});

test("a node that waits on a timer its kind no longer has is told of, and the rest goes on", () => {
  const from = at("on", {}, { waiting: [{ state: "on", timer: "old", due: day(2) }, { state: "on", timer: "end", due: day(6) }] });
  const got = replay(job(), [], day(9), from as never);
  assert.deepEqual([got.state.s, got.anomalies.map((a) => [a.at, a.kind, a.refusal.rule])], ["over", [[day(2), "old", "no-event"]]]);
});

test("a line that does not move the node is told of, and one after the clock fires no timer beyond it", () => {
  const got = replay(job(), [line("start", 1), line("start", 2), line("tell", 8)], day(2));
  assert.deepEqual([got.state.s, got.fired, got.anomalies.map((a) => [a.at, a.kind, a.refusal.rule])], ["on", [], [[day(2), "start", "no-row"]]]);
});

test("of two rows for one event the one whose guard holds is taken", () => {
  const two = job({ events: { start: row }, guards: { big: () => "not big" }, moves: [{ from: "none", on: "start", to: "over", when: ["big"] }, { from: "none", on: "start", to: "on" }] });
  assert.equal(said(two, at("none"), "start").to.s, "on");
  // Naming a guard to pass passes nothing where the event has a row that holds.
  const may = { ...two, events: { start: { ...row, overridable: true } } } as unknown as Any;
  assert.equal(said(may, at("none"), "start", {}, { override: "big" }).to.s, "on");
});

test("a guard that asks for what nobody can tell it holds nothing, whatever it answers", () => {
  const asks = (guard: (c: { node: unknown; nodes: (of: string) => unknown }) => unknown) => job({ events: { start: row }, guards: { ready: (c: never) => { guard(c); return null; } }, moves: [{ from: "none", on: "start", to: "on", when: ["ready"] }] });
  assert.match(why(asks((c) => c.node), at("none"), "start"), /^guard: ready reads its own node's id, and nothing here can say it/);
  assert.match(why(asks((c) => c.nodes("job")), at("none"), "start"), /^guard: ready reads every job, and nothing here can say which there are/);
  assert.equal(why(asks((c) => [c.node, c.nodes("job")]), at("none"), "start", {}, { node: "job/1" as NodeId, nodes: () => [] }), "moved");
});

test("a deadline is worked out from what the node says after the move, also while another runs", () => {
  const states = { none: { stage: "absent" }, on: { stage: "open", timers: [{ timer: "a", fires: "chase", due: after(1) }] }, over: { stage: "open", timers: [{ timer: "b", fires: "chase", due: (_: Instant, data: Data) => data["by"] }] } };
  const kind = job({ states, moves: [{ from: "none", on: "start", to: "on" }, { from: "on", on: "tell", to: "over" }, { from: ["on", "over"], on: "chase", to: "same" }] });
  assert.deepEqual(replay(kind, [line("start", 1), line("tell", 1, { by: day(7) })], day(1)).state.waiting, [{ state: "over", timer: "b", due: day(7) }]);
});
