// A kind whose table changed in a release: every line is stepped under the table it was judged under, and the state is
// carried across once. Held to docs/master/kernel/models/earlier-table.
import assert from "node:assert/strict";
import { test } from "node:test";
import { KERNEL_WORDS } from "../vocabulary/kernel-words.ts";
import { none } from "./kind-aspects.ts";
import { describe, kindProblems, type Actor, type Instant, type KindId, type NodeId, type NodeKind, type Occurrence, type Parsed, type RegisteredKind } from "./machine.ts";

type Data = { readonly amount: number };
type Any = Readonly<Record<string, unknown>>;
const DAY = 86_400_000, T0 = Date.parse("2026-01-01T00:00:00.000Z");
const T = (d: number) => new Date(T0 + d * DAY).toISOString() as Instant;
const parse = (raw: unknown): Parsed<Any> => ({ ok: true, value: raw as Any });
const act = { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why: "", parse } as const;
const timed = { ...act, class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party" } as const;
const id = "bill" as KindId;

/** Version 1: a draft lapses after ten days, and `amount` is counted in dollars. */
type E1 = { write: Any; approve: Any; pay: Any; lapse: Any };
const v1: NodeKind<"absent" | "draft" | "approved" | "paid" | "lapsed", Data, E1> = {
  id, source: "events",
  effects: none("no-outside-world"), visibility: none("public-to-box"),
  states: {
    absent: { stage: "absent" }, approved: { stage: "open" }, paid: { stage: "done", absorbing: true }, lapsed: { stage: "gone", absorbing: true },
    draft: { stage: "proposed", timers: [{ timer: "stale", fires: "lapse", due: (at) => new Date(Date.parse(at) + 10 * DAY).toISOString() as Instant }] },
  },
  initial: { s: "absent", data: { amount: 0 } },
  events: { write: act, approve: act, pay: act, lapse: timed },
  moves: [{ from: "absent", on: "write", to: "draft" }, { from: "draft", on: "approve", to: "approved" }, { from: "approved", on: "pay", to: "paid" }, { from: "draft", on: "lapse", to: "lapsed" }],
  reduce: (d, e) => (e.kind === "write" ? { amount: Number(e.payload["amount"]) } : d),
};
/** Version 2: a draft is an `open` bill that never lapses, `sign` takes the place of `approve`, and `amount` is in cents. */
type E2 = { write: Any; sign: Any; pay: Any };
const v2: NodeKind<"absent" | "open" | "signed" | "paid" | "lapsed", Data, E2> = {
  id, source: "events",
  effects: none("no-outside-world"), visibility: none("public-to-box"),
  states: { absent: { stage: "absent" }, open: { stage: "proposed" }, signed: { stage: "open" }, paid: { stage: "done", absorbing: true }, lapsed: { stage: "gone", absorbing: true } },
  initial: { s: "absent", data: { amount: 0 } },
  events: { write: act, sign: act, pay: act },
  moves: [{ from: "absent", on: "write", to: "open" }, { from: "open", on: "sign", to: "signed" }, { from: "signed", on: "pay", to: "paid" }],
  reduce: (d, e) => (e.kind === "write" ? { amount: Number(e.payload["cents"]) } : d),
  earlier: {
    kind: v1 as never,
    carry: ({ s, data }) => ({ s: s === "draft" ? "open" : s === "approved" ? "signed" : (s as "absent" | "paid" | "lapsed"), data: { amount: (data as Data).amount * 100 } }),
  },
};
const one = describe(v1), two = describe(v2);
const ADA: Actor = { kind: "person", id: "ada", verified: true };
const on = (kind: RegisteredKind, day: number, event: string, payload: Any = {}, timers?: Occurrence["timers"]): Occurrence =>
  ({ node: "bill/1" as NodeId, kind: event, payload, actor: ADA, at: T(day), override: null, table: kind.machine, ...(timers ? { timers } : {}) });
const read = (kind: RegisteredKind, lines: readonly Occurrence[], day: number) => {
  const out = kind.replayRaw!(lines, T(day));
  assert.deepEqual(out.anomalies, []);
  return out;
};
const written = on(one, 0, "write", { amount: 5 });

test("a release that gives a step another name leaves what a person approved approved (models/kind, nostamp)", () => {
  const lines = [written, on(one, 1, "approve")];
  assert.deepEqual([read(one, lines, 2).state.s, read(two, lines, 2).state.s], ["approved", "signed"]);
  assert.deepEqual(read(two, [...lines, on(two, 3, "pay")], 4).state, { s: "paid", data: { amount: 500 }, causes: [] });
});

test("a deadline that passed before the release stays passed, though the new table has none (models/earlier-table, early)", () => {
  assert.equal(read(one, [written], 10).state.s, "lapsed");
  assert.equal(read(two, [written], 10).state.s, "lapsed");
  assert.deepEqual(read(two, [written], 10).fired.map((f) => [f.timer, f.due, f.before]), [["stale", T(10), 1]]);
});

test("the first line under the new table is stepped from a state that table has (models/earlier-table, nocarry)", () => {
  const out = read(two, [written, on(two, 4, "sign"), on(two, 20, "pay")], 30);
  assert.deepEqual([out.state.s, out.fired, out.next_timer], ["paid", [], null]);
});

test("whatever the lines and the moment, a read under the new table says ended exactly when the old one did", () => {
  const acts = ["approve", "pay"];
  for (let a = 0; a <= 12; a++) for (let b = a; b <= 14; b++) for (const n of [0, 1, 2]) {
    const lines = [written, on(one, a, acts[0]!), on(one, b, acts[1]!)].slice(0, n + 1);
    for (let t = lines.at(-1)!.at === T(0) ? 0 : a; t <= 16; t++) {
      const was = one.replayRaw!(lines, T(t)), now = two.replayRaw!(lines, T(t));
      assert.equal(["paid", "lapsed"].includes(now.state.s), ["paid", "lapsed"].includes(was.state.s));
      assert.deepEqual([now.fired, now.next_timer, now.anomalies], [was.fired, was.next_timer, was.anomalies]);
    }
  }
});

/** Version 3 lets an open bill lapse again, after twenty days. */
const v3: NodeKind<"absent" | "open" | "signed" | "paid" | "lapsed", Data, E2 & { lapse: Any }> = {
  id, source: "events", effects: none("no-outside-world"), visibility: none("public-to-box"), initial: v2.initial,
  states: { ...v2.states, open: { stage: "proposed", timers: [{ timer: "stale", fires: "lapse", due: (at) => new Date(Date.parse(at) + 20 * DAY).toISOString() as Instant }] } },
  events: { ...v2.events, lapse: timed }, moves: [...v2.moves, { from: "open", on: "lapse", to: "lapsed" }, { from: "open", on: "write", to: "same" }],
  reduce: (d, e) => (e.kind === "write" ? { amount: Number(e.payload["cents"]) } : d),
  earlier: { kind: v1 as never, carry: v2.earlier!.carry },
};

test("a deadline that is running keeps the date it was given, under the state's new name", () => {
  const three = describe(v3), lines = [written, on(three, 4, "write", { cents: 900 })];
  const at5 = read(three, lines, 5);
  assert.deepEqual(at5.state, { s: "open", data: { amount: 900 }, causes: [], waiting: [{ state: "open", timer: "stale", due: T(10) }] });
  assert.deepEqual([at5.next_timer, at5.owed], [T(10), T(10)]);
  const at11 = read(three, lines, 11);
  assert.equal(at11.state.s, "lapsed");
  assert.deepEqual(at11.fired.map((f) => [f.timer, f.state, f.before]), [["stale", "open", 2]]);
});

test("a kind reads its lines through every version it lists", () => {
  const three = describe({ ...v3, earlier: { kind: v2 as never, carry: ({ s, data }) => ({ s: s as "open", data: data as Data }) } });
  assert.deepEqual([...three.versions.values()].map((v) => v.machine), [one.machine, two.machine, three.machine]);
  const lines = [written, on(two, 1, "sign"), on(three, 2, "pay")];
  assert.deepEqual([read(three, lines.slice(0, 1), 3).state.s, read(three, lines.slice(0, 2), 3).state.s, read(three, lines, 3).state], ["open", "signed", { s: "paid", data: { amount: 500 }, causes: [] }]);
});

test("a release that changes only how a kind folds gives it a version, and the lines before keep their amounts (models/replay-fix, nogate)", () => {
  const doubled = { ...v1, reduce: (d: Data, e: { kind: string; payload: Any }) => (e.kind === "write" ? { amount: Number(e.payload["amount"]) * 2 } : d) };
  assert.equal(describe(doubled as never).machine, one.machine);
  const next = describe({ ...doubled, version: 2, earlier: { kind: v1 as never, carry: ({ s, data }: { s: string; data: unknown }) => ({ s, data }) } } as never);
  assert.notEqual(next.machine, one.machine);
  assert.deepEqual([read(next, [written], 1).state.data, read(next, [on(next, 0, "write", { amount: 5 })], 1).state.data], [{ amount: 5 }, { amount: 10 }]);
});

test("an earlier table after a newer one is reported, because a carried state never goes back", () => {
  const out = two.replayRaw!([written, on(two, 1, "sign"), on(one, 2, "pay")], T(3));
  assert.deepEqual(out.anomalies.map((a) => [a.kind, a.refusal.rule]), [["pay", "no-row"]]);
});

test("a kind with no earlier version, or a line that names no table, replays as it did", () => {
  const { table: _, ...bare } = written;
  assert.deepEqual(two.replayRaw!([{ ...bare, payload: { cents: 7 } }], T(1)).state, { s: "open", data: { amount: 7 }, causes: [] });
  assert.deepEqual([[...one.versions.keys()], one.earlier], [[one.machine], null]);
});

test("kindProblems refuses an earlier version of another kind, and one whose table is the same", () => {
  const wrong = (kind: Parameters<typeof describe>[0]) => kindProblems(new Map([[id, describe(kind)]]), KERNEL_WORDS);
  assert.deepEqual(wrong(v2 as never), []);
  assert.match(wrong({ ...v2, earlier: { ...v2.earlier!, kind: { ...v1, id: "note" as KindId } } } as never).join(), /its earlier version \w{8} is of another kind, note/);
  assert.match(wrong({ ...v2, earlier: { ...v2.earlier!, kind: { ...v2, earlier: undefined } } } as never).join(), /two of its versions have one table/);
});
