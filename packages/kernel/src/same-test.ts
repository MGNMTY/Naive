// The rules of joining two nodes, each asked alone: what the door says, and which edges and causes a read gives.
import assert from "node:assert/strict";
import { test } from "node:test";
import { Effect } from "effect";
import { none as noneOf } from "./machine/kind-aspects.ts";
import { describe, kindProblems, producer, type Actor, type FieldPath, type Instant, type KindId, type NodeId, type NodeKind, type NodeState, type Parsed } from "./machine/machine.ts";
import { judge, type Verdict } from "./door/judge.ts";
import type { FromLines } from "./door/same-rules.ts";
import type { Envelope, Line } from "./ports/timeline.ts";
import { firedName, worldAt, worldFrom, type Change, type Fired } from "./reads/index.ts";
import { registryOf, type AnyKind } from "./registry/kind-registry.ts";
import { program } from "./runs/program.ts";
import { idOf } from "./runs/run-key.ts";
import { compare, edgesOf, readAsOne, unproduced, type SameData } from "./graph/index.ts";

type Fields = Readonly<Record<string, unknown>>;
const act = { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why: "anyone", parse: (raw: unknown): Parsed<Fields> => ({ ok: true, value: raw as Fields }) } as const;
const T = (d: number) => new Date(Date.UTC(2026, 0, 1 + d)).toISOString() as Instant;
const card: NodeKind<"none" | "kept" | "called", Fields, { keep: Fields; call: Fields; ring: Fields }> = {
  id: "card" as KindId, source: "events", visibility: noneOf("public-to-box"), joinable: true, keepers: "keepers[]" as FieldPath,
  states: { none: { stage: "absent" }, called: { stage: "done" }, kept: { stage: "open", timers: [{ timer: "five-days", fires: "ring", due: (at) => new Date(Date.parse(at) + 5 * 86_400_000).toISOString() as Instant }] } },
  initial: { s: "none", data: {} },
  events: { keep: act, call: act, ring: { class: "timer", by: { who: "system", id: "clock" }, agent: "refuse", refuse_rule: "wrong-party", why: "five days", parse: act.parse } },
  moves: [{ from: "none", on: "keep", to: "kept" }, { from: "kept", on: "call", to: "called" }, { from: "kept", on: "ring", to: "called" }],
  reduce: (data, e) => ({ ...data, ...e.payload }),
  produces: producer(["requires"], ({ data }) => (data["needs"] ? [{ kind: "requires", on: data["needs"] as NodeId, at: "needs" as FieldPath }] : [])),
  effects: [{ on: "ring", program: program("shop/Ring"), bound: { seconds: 1 }, undo: "compensated", approval: "none" }],
};
const right: Actor[] = [];
const holds = (_: string, actor: Actor, nodes: (kind: string) => readonly unknown[]) => { right.push(actor); return nodes("card").length > 0; };
const model = await Effect.runPromise(registryOf([{ product: "shop", words: [], kinds: [card] as unknown as readonly AnyKind[], holds }]));
const A = "card/a" as NodeId, B = "card/b" as NodeId, C = "card/c" as NodeId, S = "same/1" as NodeId;
type Own = NodeState<string, unknown>;
const said = (data: Fields = {}, more: Partial<Own> = {}): Own => ({ s: "called", data: { keepers: ["ada"], ...data }, causes: [], ...more });
const pair = (kept: NodeId, other: NodeId, s = "proposed", more: Partial<SameData> = {}): Own =>
  ({ s, causes: [], data: { same: { kept, other }, why: "one card", joined: s === "proposed" ? null : T(1), parted: null, settled: [], starts: [], ...more } satisfies SameData });
const none: FromLines = { source: "shop", lines: [], erased: new Set() };
const ask = (own: Readonly<Record<string, Own>>, event: string, set: Fields, { from = none, by = "ada", also = [], quiet = [] }: { from?: FromLines | undefined; by?: string; also?: readonly string[]; quiet?: readonly Fired[] } = {}): string => {
  const events = [{ node: S as string, kind: "same", event, seen: 0, override: null }, ...also.map((node) => ({ node, kind: "card", event: "keep", seen: 0, override: null }))];
  const v: Verdict = judge({ entryclass: "act", actor: by, events } as unknown as Envelope, events.map((_, i): Change | null => (i ? null : { set, removed: [] })), worldFrom(new Map(Object.entries(own)) as never, model, T(9), [], [], quiet), model, from);
  return v._tag === "Refuse" ? `${v.refusal.rule}: ${v.refusal.why}` : v.outcome._tag;
};
const own = (nodes: Readonly<Record<string, Own>>) => new Map(Object.entries(nodes) as [NodeId, Own][]);
const read = (nodes: Readonly<Record<string, Own>>) => ({ ...compare(own(nodes), { kept: A, other: B })! });

test("a join says every difference: a state, a field, a cause and a deadline", () => {
  const waits = { waiting: [{ timer: "five-days", due: T(12), state: "kept" }] } as unknown as Partial<Own>, harmed = { causes: [{ key: "anomaly:x", kind: "anomaly", about: "x", weight: "note", roots: [] }] } as unknown as Partial<Own>;
  for (const [other, differs] of [[said({}, { s: "kept" }), "state"], [said({ tel: 1 }), "tel"], [said({}, harmed), "cause anomaly:x"], [said({}, waits), "deadline five-days"]] as const) {
    const nodes = { [A]: said(), [B]: other, [S]: pair(A, B) }, saw = read(nodes);
    assert.deepEqual(saw.differs, [differs]);
    assert.equal(ask(nodes, "join", saw), "moved");
    assert.match(ask(nodes, "join", { ...saw, differs: [] }), new RegExp(`^guard: say what differs .*${differs}`));
  }
});
test("a join is refused by whoever does not keep both, beside another event, and when nobody can tell what is under way", () => {
  const nodes = { [A]: said(), [B]: said(), [S]: pair(A, B) }, saw = read(nodes);
  assert.equal(ask(nodes, "join", saw), "moved");
  for (const one of [A, B]) assert.match(ask({ ...nodes, [one]: said({ keepers: ["ben"] }) }, "join", saw), new RegExp(`^authority: only whoever keeps ${one}`));
  assert.match(ask(nodes, "join", saw, { also: [C] }), /^guard: a join is signed alone/);
  const events = [{ node: S, kind: "same", event: "join", seen: 0, override: null }], v = judge({ entryclass: "act", actor: "ada", events } as unknown as Envelope, [{ set: saw, removed: [] }], worldFrom(own(nodes), model, T(9)), model);
  assert.equal(v._tag === "Refuse" && v.refusal.why, "nobody can tell whether work is under way");
});
test("a node others are joined to is not joined away, and one that is joined is kept by nobody", () => {
  const nodes = { [A]: said(), [B]: said(), [C]: said(), [S]: pair(A, B) }, saw = read(nodes);
  assert.match(ask({ ...nodes, "same/2": pair(B, C, "joined") }, "join", saw), /^guard: card\/c is joined to card\/b, so keep card\/b, or part same\/2 first$/);
  assert.match(ask({ ...nodes, "same/2": pair(C, B, "joined") }, "join", saw), /^guard: card\/b is joined to card\/c already, so part same\/2 first$/);
  assert.match(ask({ ...nodes, "same/2": pair(C, A, "joined") }, "join", saw), /^guard: card\/a is joined to card\/c already, so part same\/2 first$/);
  assert.equal(ask({ ...nodes, "same/2": pair(C, B, "parted", { parted: T(2) }) }, "join", saw), "moved");
});
const started = (outcome: object, event: string): Line => ({ seq: 1, tableVersions: ["t"], nodeSeqs: {}, recordedAt: T(0), envelope: { id: "e1", events: [{ node: B, kind: "card", event }] }, outcome } as unknown as Line);
test("work nobody has started yet is under way too", () => {
  const nodes = { [A]: said(), [B]: said(), [S]: pair(A, B) }, line = started({ _tag: "moved", events: [{ starts: { call: ["shop/Ring"] } }] }, "call");
  const run = `run/${idOf({ source: "shop", node: B, program: "shop/Ring", cause: { _tag: "Line", envelope: "e1", index: 0 }, table: "t" })}`;
  assert.match(ask(nodes, "join", read(nodes), { from: { ...none, lines: [line] } }), new RegExp(`^guard: .*cancel or close ${run} first$`));
  for (const s of ["done", "cancelled"]) assert.equal(ask({ ...nodes, [run]: { s, data: { key: null }, causes: [] } }, "join", read(nodes), { from: { ...none, lines: [line] } }), "moved");
  assert.match(ask({ ...nodes, [run]: { s: "failed", data: { key: null }, causes: [] } }, "join", read(nodes), { from: { ...none, lines: [line] } }), /^guard/, "a failure waits for a person to try again or close it");
});
test("whoever parts them answers for each deadline that passed, once, and for no other", () => {
  const passed = { node: B, timer: "five-days", fires: "ring", due: T(5), state: "kept", before: 1, index: 0, after: started({}, "keep") } as Fired, name = firedName(passed);
  const nodes = { [A]: said(), [B]: said(), [S]: pair(A, B, "joined") }, part = (starts: readonly string[], leaves: readonly string[]) => ask(nodes, "part", { why: "two", starts, leaves }, { quiet: [passed, { ...passed, node: C }, { ...passed, due: T(0) }] });
  assert.match(part([], []), new RegExp(`^guard: while they were joined ${name} passed`));
  assert.match(part([name], [name]), /^guard: while they were joined/);
  assert.match(part([name, "x"], []), /^guard: x did not pass/);
  assert.deepEqual([part([name], []), part([], [name])], ["moved", "moved"]);
});
test("only a deadline between the join and the part is quiet, and saying that its work starts makes it loud", () => {
  const change = (set: Fields): readonly (Change | null)[] => [{ set, removed: [] }], opened = new Map<number, readonly (Change | null)[]>();
  const line = (seq: number, day: number, node: NodeId, kind: string, event: string, set: Fields): Line => {
    opened.set(seq, change(set));
    const due = kind === "card" ? [{ timer: "five-days", due: Date.parse(T(day + 5)) }] : [];
    return { seq, recordedAt: T(day), tableVersions: [model.kinds.get(kind as KindId)!.machine], nodeSeqs: {}, prev: null, hash: `h${seq}`, envelope: { id: `e${seq}`, entryclass: "act", actor: "ada", payload: "", events: [{ node, kind, event, seen: 0, override: null }] },
      outcome: { _tag: "moved", events: [{ guardsHeld: [], overridden: [], timers: due }] } } as unknown as Line;
  };
  const fires = (joined: number, parted: number | null, starts: readonly string[] = []) => {
    const lines = [line(1, 0, A, "card", "keep", {}), line(2, 0, B, "card", "keep", {}), line(3, joined, S, "same", "propose", { kept: A, other: B, why: "one" }), line(4, joined, S, "same", "join", { saw: { kept: "", other: "" }, differs: [] }),
      ...(parted === null ? [] : [line(5, parted, S, "same", "part", { why: "two", starts, leaves: [] })])];
    const w = worldAt(lines, (l) => opened.get(l.seq)!, model, T(20)), of = (xs: readonly Fired[]) => xs.filter((f) => f.node === B).length;
    assert.equal(w.fired.filter((f) => f.node === A).length, 1, "the kept one's own deadline is as it was");
    return [of(w.fired), of(w.quiet)];
  };
  assert.deepEqual([fires(6, null), fires(5, null), fires(1, null), fires(1, 3), fires(1, 5), fires(1, 7), fires(1, 7, [`five-days ${T(5)}`])], [[1, 0], [1, 0], [0, 1], [1, 0], [0, 1], [0, 1], [1, 0]]);
});
test("an edge between the two is no edge, one both have is there once, and settling takes away what the other says and no relation", () => {
  const related = { s: "active", causes: [], data: { related: { edge: "requires", dependent: B, on: C, valid: null }, observed: false } };
  const ends = (nodes: Readonly<Record<string, Own>>) => edgesOf(model.kinds)(own(nodes)).map((e) => `${e.dependent} ${e.kind} ${e.on}`);
  assert.deepEqual(ends({ [A]: said({ needs: B }), [B]: said({ needs: C }), [S]: pair(A, B, "joined") }), ["card/a requires card/c"]);
  assert.deepEqual(ends({ [A]: said({ needs: C }), [B]: said({ needs: C }), [S]: pair(A, B, "joined") }), ["card/a requires card/c"]);
  assert.deepEqual(ends({ [A]: said(), [B]: said({ needs: C }), [S]: pair(A, B, "joined", { settled: [C] }) }), []);
  assert.deepEqual(ends({ [A]: said(), [B]: said({ needs: C }), "relation/1": related, [S]: pair(A, B, "joined", { settled: [C] }) }), ["card/a requires card/c"]);
  assert.deepEqual(ends({ [A]: said(), [B]: said({ needs: C }), [S]: pair(A, B) }), ["card/b requires card/c"], "a suggestion changes no read");
  assert.deepEqual(unproduced(model.kinds)(own({ [A]: said(), [B]: said(), [S]: pair(A, B, "joined") })), []);
});
test("nodes joined to none are the very same states, so a model without a join pays nothing", () => {
  const nodes = own({ [A]: said(), [B]: said(), [S]: pair(A, B) });
  assert.equal(readAsOne(nodes), nodes);
});
test("a kind that lets somebody read or decide is not joined", () => {
  const seen = describe({ ...card, id: "shelf" as KindId, visibility: { node: { who: "any", of: [{ who: "granted", by: "card" as KindId, to: "to" as FieldPath, over: "over" as FieldPath }] }, history: { who: "person" } } } as unknown as NodeKind<string, unknown, Record<string, unknown>>);
  assert.deepEqual(kindProblems(new Map([[seen.id, seen], ["card" as KindId, model.kinds.get("card" as KindId)!]]), model.vocabulary.words).filter((x) => x.includes("never joined")), ["shelf: a card lets somebody read it, so two of them are never joined"]);
  const w = worldFrom(own({ [A]: said() }), model, T(9));
  assert.equal(model.holds("shop:decides", { kind: "agent", id: "scout", session: null }, (k) => w.nodes(k) ?? []), false);
});
