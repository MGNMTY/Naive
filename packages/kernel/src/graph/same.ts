/**
 * The kernel's `same` kind: two nodes turned out to be one thing, and a person says so.
 *
 *   absent -> proposed -> joined -> parted
 *
 * Joining moves no line and copies nothing. Both nodes are folded as before, and a read goes through `standsFor`, so
 * parting them gives back exactly what each was. Anyone suggests it, a model included, and only a person joins, settles
 * or parts. The pair never changes: joining them again is another node. Model: same-thing.
 */
import { createHash } from "node:crypto";
import { Schema } from "effect";
import { none } from "../machine/kind-aspects.ts";
import { causeKey, parseNodeId, type Audience, type Cause, type EventSpec, type FieldPath, type Instant, type KindId, type NodeId, type NodeKind, type NodeState, type Parsed, type RegisteredKind } from "../machine/machine.ts";
import type { Edge } from "../machine/propagate.ts";
import { canonical } from "../ports/timeline.ts";

export const SAME = "same" as KindId;
export type SameState = "absent" | "proposed" | "joined" | "parted" | "rejected";
type OwnStates = ReadonlyMap<NodeId, NodeState<string, unknown>>;
type Kinds = ReadonlyMap<KindId, RegisteredKind>;

const Pair = Schema.Struct({ kept: Schema.String, other: Schema.String, why: Schema.NonEmptyString });
const Join = Schema.Struct({ saw: Schema.Struct({ kept: Schema.String, other: Schema.String }), differs: Schema.Array(Schema.String) });
const Settle = Schema.Struct({ settled: Schema.Array(Schema.String) });
const Part = Schema.Struct({ why: Schema.NonEmptyString, starts: Schema.Array(Schema.String), leaves: Schema.Array(Schema.String) });
const Why = Schema.Struct({ why: Schema.NonEmptyString });
/** `other` is read as `kept`. */
export interface Same { readonly kept: NodeId; readonly other: NodeId }
/** What a person read of two nodes before joining them: each as it stood, by its digest, and the name of everything that differs. */
export type Compared = typeof Join.Type;
export interface SameData {
  readonly same: Same | null;
  readonly why: string | null;
  readonly joined: Instant | null;
  readonly parted: Instant | null;
  /** What the other brought that a person said no longer counts: a cause by its key, or a node that only the other names. */
  readonly settled: readonly string[];
  /** The deadlines that passed while they were joined whose work the person who parted them said starts. */
  readonly starts: readonly string[];
}
export type SameEvents = {
  propose: typeof Pair.Type;
  join: Compared;
  reject: typeof Why.Type;
  settle: typeof Settle.Type;
  /** `starts` and `leaves` name every deadline of the other that passed while they were joined and has work to start. */
  part: typeof Part.Type;
};

const reads = <P,>(schema: Schema.Schema<P>, why: string, holds: (p: P) => boolean = () => true) => {
  const is = Schema.is(schema as Schema.Codec<P>);
  return (raw: unknown): Parsed<P> => (is(raw) && holds(raw) ? { ok: true, value: raw } : { ok: false, why });
};
const person = <P,>(why: string, parse: EventSpec<P>["parse"]): EventSpec<P> => ({ class: "act", by: { who: "person" }, agent: "hold", refuse_rule: null, why, parse });
const BOTH: Audience = { who: "readers", of: ["same.kept" as FieldPath, "same.other" as FieldPath] };

export const same: NodeKind<SameState, SameData, SameEvents> = {
  id: SAME, source: "events", effects: none("no-outside-world"),
  // It names both, so whoever may not read one of them does not read it.
  visibility: { node: BOTH, history: BOTH },
  states: { absent: { stage: "absent" }, proposed: { stage: "proposed" }, joined: { stage: "done" }, parted: { stage: "gone", absorbing: true }, rejected: { stage: "gone", absorbing: true } },
  initial: { s: "absent", data: { same: null, why: null, joined: null, parted: null, settled: [], starts: [] } },
  events: {
    propose: { class: "act", by: { who: "anyone" }, agent: "hold", refuse_rule: null, why: "anyone suggests that two nodes are one thing",
      parse: reads(Pair, "it names the node to keep, the other, and why they are one thing", (p) => parseNodeId(p.kept) !== null && parseNodeId(p.other) !== null && p.kept !== p.other) },
    join: person("only a person says that two nodes are one thing", reads(Join, "a join says what was read of both nodes and what differs")),
    reject: person("only a person says that two nodes are not one thing", reads(Why, "it says why")),
    settle: person("only a person says that what the other brought no longer counts", reads(Settle, "it names what is settled")),
    part: person("only a person parts two nodes", reads(Part, "a part says why, and which deadlines that passed start their work")),
  },
  moves: [
    { from: "absent", on: "propose", to: "proposed" }, { from: "proposed", on: "join", to: "joined" }, { from: "proposed", on: "reject", to: "rejected" },
    { from: "joined", on: "settle", to: "same" }, { from: "joined", on: "part", to: "parted" },
  ],
  reduce: (data, e, _to, { at }): SameData => {
    switch (e.kind) {
      case "propose": return { ...data, same: { kept: e.payload.kept as NodeId, other: e.payload.other as NodeId }, why: e.payload.why };
      case "join": return { ...data, joined: at };
      case "settle": return { ...data, settled: [...new Set([...data.settled, ...e.payload.settled])] };
      case "part": return { ...data, why: e.payload.why, parted: at, starts: e.payload.starts };
      default: return { ...data, why: e.payload.why };
    }
  },
};

/** Every pair that was ever joined, with the node that says so. */
export const joinsOf = (own: OwnStates): readonly (SameData & { readonly id: NodeId; readonly same: Same; readonly joined: Instant })[] =>
  [...own].flatMap(([id, { data }]) => {
    if (!id.startsWith(`${SAME}/`)) return [];
    const { same: pair, joined, ...rest } = data as SameData;
    return pair && joined !== null ? [{ ...rest, id, same: pair, joined }] : [];
  });
const joinedNow = (own: OwnStates) => joinsOf(own).filter((j) => j.parted === null);
/** The node to read for each node that is joined to another now. One step is always enough: the door lets no chain land. */
export const standsFor = (own: OwnStates): ReadonlyMap<NodeId, NodeId> => new Map(joinedNow(own).map(({ same: { kept, other } }) => [other, kept]));
/** The nodes to erase together with one: every node it is one thing with now. For whoever erases and no reader, because a list without what they may not read would leave it. */
export const erasedWith = (own: OwnStates, id: NodeId): readonly NodeId[] => {
  const to = standsFor(own), kept = to.get(id) ?? id;
  return [kept, ...[...to].flatMap(([other, as]) => (as === kept ? [other] : []))];
};

/** A cause of the other as the kept node carries it. It names the other, so a reader who may not read that one sees no more than that there is harm. */
const carried = (c: Cause, other: NodeId): Cause => { const about = `${c.about}:${other}`; return { ...c, about, key: causeKey(c.kind, about) }; };
/** Every node to read, with the kept one of each pair carrying what still harms the other. */
export const readAsOne = (own: OwnStates): OwnStates => {
  const joins = joinedNow(own);
  if (!joins.length) return own;
  const out = new Map(own);
  for (const { same: { kept, other }, settled } of joins) {
    const into = out.get(kept), from = own.get(other);
    if (into && from) out.set(kept, { ...into, causes: [...into.causes, ...from.causes.map((c) => carried(c, other)).filter((c) => !settled.includes(c.key))] });
    out.delete(other);
  }
  return out;
};
/** Every edge with both its ends read through the joins. An edge between the two is dropped, and so is what was settled. */
export const joinedEdges = (edges: readonly Edge[], own: OwnStates): readonly Edge[] => {
  const joins = joinedNow(own);
  if (!joins.length) return edges;
  const to = standsFor(own), settled = new Map(joins.map((j) => [j.same.other, j.settled]));
  return edges.flatMap((e) => {
    if (e.source.from === "state" && settled.get(e.dependent)?.includes(e.on)) return [];
    const dependent = to.get(e.dependent) ?? e.dependent, on = to.get(e.on) ?? e.on;
    return dependent === on && e.dependent !== e.on ? [] : [{ ...e, dependent, on }];
  });
};

const digest = ({ s, cfg, data, causes, waiting }: NodeState<string, unknown>): string =>
  createHash("sha256").update(canonical({ s, active: cfg?.active ?? [s], data, causes, waiting: waiting ?? [] })).digest("hex");
/** What a person says they read when they join two nodes, or null when something was written of only one. Names only, so nothing either says is in it. */
export const compare = (own: OwnStates, { kept, other }: Same): Compared | null => {
  const a = own.get(kept), b = own.get(other);
  if (!a || !b) return null;
  const parts = (n: NodeState<string, unknown>): ReadonlyMap<string, string> => new Map([
    ["state", canonical(n.cfg?.active ?? [n.s])],
    ...Object.entries((n.data ?? {}) as object).map(([name, value]) => [name, canonical(value ?? null)] as const),
    ...n.causes.map((c) => [`cause ${c.key}`, c.weight] as const),
    ...(n.waiting ?? []).map((w) => [`deadline ${w.timer}`, w.due] as const),
  ]);
  const x = parts(a), y = parts(b);
  return { saw: { kept: digest(a), other: digest(b) }, differs: [...new Set([...x.keys(), ...y.keys()])].filter((k) => x.get(k) !== y.get(k)).sort() };
};
/** What the other brings that a person may settle: each cause of its own, and each node its own state names. */
export const brings = (own: OwnStates, kinds: Kinds, { other }: Same): readonly string[] => {
  const n = own.get(other), kind = kinds.get(parseNodeId(other)!.kind);
  return n ? [...n.causes.map((c) => carried(c, other).key), ...(kind?.produces?.of({ id: other, s: n.s, data: n.data, ...(n.cfg ? { cfg: n.cfg } : {}) }) ?? []).flatMap((e) => (e.on ? [e.on] : []))] : [];
};
