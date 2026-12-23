// Naive's side of the kernel's door for its records: one write of a record as the events of its nodes, and the record
// read back off those nodes (EE-497, EE-525). The kernel knows events and nodes, and Naive knows records. Pure.
//
//   eventsOf(record, before, after)   the events one write is, each with what it changes, or why it is none
//   recordFrom(record, id, own)       the record as its nodes say it now: a projection, never an authority
//
// A record is one node, and each item of a list whose items move on their own is a node too. The record's node keeps
// that list as the items' ids, so what an item says is said once.

import { isDeepStrictEqual } from "node:util";
import { changeOf } from "../../../../kernel/src/door/content-change.ts";
import { nodeId, type KindId, type NodeId, type NodeState } from "../../../../kernel/src/machine/machine.ts";
import type { Change } from "../../../../kernel/src/reads/index.ts";
import { BLOCKS, KEPT, KEPT_RECORDS } from "./blocks.ts";
import { KINDS, REGISTERED } from "./index.ts";
import { BY_HAND } from "./record-edges.ts";
import { ABSENT, keptBlock, pathBetween, statusIn, type KeptRecord, type ResolvedBlock } from "./record-kind.ts";

type Fields = Readonly<Record<string, unknown>>;
/** One event of one node, as an envelope names it, with what it changes. Null when it changes only the state. */
export interface WriteEvent { readonly node: NodeId; readonly kind: string; readonly event: string; readonly change: Change | null }
export type Written = { readonly events: readonly WriteEvent[] } | { readonly refuse: string };

const isObj = (x: unknown): x is Fields => x !== null && typeof x === "object" && !Array.isArray(x);
const without = (o: Fields, key: string): Fields => Object.fromEntries(Object.entries(o).filter(([k, v]) => k !== key && v !== undefined));

/**
 * One node's lifecycle, as a write of its record meets it. A generated kind's comes from its block, and a hand-written
 * kind's from its own table. `stands` is the state a body says it is in, or null when it says a word the kind lacks.
 */
interface Life {
  readonly kind: string; readonly at: string; readonly part_id: string | null;
  /** Its record says nothing of its state, which is on the timeline alone. */
  readonly silent: boolean;
  readonly states: Readonly<Record<string, { readonly absorbing?: boolean }>>; readonly moves: ResolvedBlock["moves"];
  readonly stands: (body: unknown) => string | null;
  /** What the node keeps that its record has no field for. */
  readonly beside: readonly string[];
}
const lifeOf = (b: ResolvedBlock): Life => ({ kind: b.kind, at: b.at, part_id: b.part_id, silent: b.silent === true, states: b.states, moves: b.moves, stands: (body) => statusIn(b, body), beside: [] });
/** Why the calls to a connection last failed is what a system saw, and no field of its record. */
const BESIDE: Readonly<Record<string, readonly string[]>> = { connection: ["failed_why"] };
/**
 * The record types whose kind is written by hand, one node to a record. Two are left out: a guard of theirs still
 * takes a fact from the payload, which whoever sends the event writes, such as whether the role's ceiling allows it.
 */
const TOLD: ReadonlySet<string> = new Set(["permission", "signing-key"]);
const byHand = KINDS.flatMap((k): readonly (readonly [string, Life])[] => {
  const record = k.source === "events" ? k.stored?.record : undefined;
  if (k.source !== "events" || !k.stored || !record || BY_HAND[record] !== k.id || TOLD.has(k.id)) return [];
  const { [ABSENT]: _none, ...states } = k.states as Readonly<Record<string, { readonly absorbing?: true }>>, read = k.stored.read;
  return [[record, { kind: k.id, at: "status", part_id: null, silent: false, states, moves: k.moves as unknown as ResolvedBlock["moves"], stands: (body) => read(body)?.s ?? null, beside: BESIDE[k.id] ?? [] }]];
});

/** The lifecycles of one record type: its own, and one for each list whose items are nodes. `key` names its node. */
interface Shape { readonly own: Life; readonly key: KeptRecord["key"]; readonly parts: readonly Part[] }
type Part = Life & { readonly list: string };
const SHAPES: ReadonlyMap<string, Shape> = new Map([
  ...BLOCKS.filter((b) => b.list === null).map((own): [string, Shape] =>
    [own.record, { own: lifeOf(own), key: "id", parts: BLOCKS.flatMap((b): readonly Part[] => (b.record === own.record && b.list !== null ? [{ ...lifeOf(b), list: b.list }] : [])) }]),
  ...KEPT_RECORDS.map((k): [string, Shape] => [k.record, { own: lifeOf(keptBlock(KEPT, k)), key: k.key, parts: [] }]),
  ...byHand.map(([record, own]): [string, Shape] => [record, { own, key: "id", parts: [] }]),
]);
/** The record types whose writes become events here. */
export const WRITTEN_AS_EVENTS: ReadonlySet<string> = new Set(SHAPES.keys());

const itemsOf = (b: Part, body: Fields | null): readonly Fields[] => {
  const list = body?.[b.list];
  return Array.isArray(list) ? list.filter(isObj) : [];
};
const keyOf = (b: Life, item: Fields): string | null => {
  const id = item[b.part_id ?? "id"];
  return typeof id === "string" && id !== "" ? id : null;
};

/** One node's own events between two of its bodies. `says` is what the body says, without its status. */
function nodeEvents(b: Life, node: NodeId, name: string, before: Fields | null, after: Fields, says: (body: Fields) => Fields, named: readonly string[]): Written {
  const to = b.stands(after), from = before === null ? ABSENT : b.stands(before);
  if (from === null) return { refuse: `${name} holds a ${b.at} the ${b.kind} kind does not know, so the write is refused: fix the file first` };
  if (to === null) return { refuse: `the ${b.at} of ${name} is one of ${Object.keys(b.states).join(", ")}` };
  const event = (e: string, change: Change | null): WriteEvent => ({ node, kind: b.kind, event: e, change });
  if (before === null) {
    // A business writes down what is already so, so a first write may be several moves. The first carries what it says.
    const hops = pathBetween(b, ABSENT, to);
    return hops ? { events: hops.map((h, i) => event(h, i === 0 ? { set: says(after), removed: [] } : null)) } : { refuse: `a ${b.kind} is never first written as ${to}` };
  }
  const was = says(before), now = says(after), events: WriteEvent[] = [];
  const set = Object.fromEntries(Object.entries(now).filter(([k, v]) => !isDeepStrictEqual(v, was[k]))), removed = Object.keys(was).filter((k) => !(k in now));
  if (Object.keys(set).length || removed.length) {
    const kind = REGISTERED.get(b.kind as KindId)!, may = changeOf(kind.table, ABSENT, [from], { kind: "person" });
    if (may.then === "refuse") return { refuse: `${name} is ${from}, which is over, so what it says stands` };
    events.push(event(may.event, { set, removed }));
  }
  if (from !== to) {
    const acts = [...new Set(b.moves.filter((m) => [m.from].flat().includes(from) && m.to === to).map((m) => m.on))], said = acts.filter((a) => named.includes(a));
    if (!acts.length) return { refuse: `${name} is ${from}: a ${b.kind} does not go from ${from} to ${to}` };
    if (acts.length > 1 && said.length !== 1) return { refuse: `${name} goes from ${from} to ${to} by ${acts.join(" or ")}: say which` };
    events.push(event(said[0] ?? acts[0]!, null));
  }
  return { events };
}

/** What names a record's node: its id, or its type when a business has one, or its place when nothing in it does. */
export const recordKey = (record: string, body: unknown, place?: string): string | null => {
  const shape = SHAPES.get(record);
  return !shape ? null : shape.key === "one" ? record : shape.key === "given" ? place ?? null : isObj(body) ? keyOf(shape.own, body) : null;
};

/**
 * The events one write of a record is, in order, or why it is none. `named` is what the command said it does, and
 * `place` says which one a record is that holds no id when a business has several. No `after` takes a record with no
 * status out of use.
 */
export function eventsOf(record: string, before: unknown, after: unknown, named: readonly string[] = [], place?: string): Written {
  const shape = SHAPES.get(record);
  if (!shape) return { refuse: record in BY_HAND ? `a ${record} moves on a fact its write only claims, so its own door judges the write` : `a ${record} has no lifecycle, so its write is no event` };
  const was = isObj(before) ? before : null, over = after === null && shape.own.silent && was !== null;
  if (!isObj(after) && !over) return { refuse: `a ${record} is an object` };
  const id = recordKey(record, isObj(after) ? after : was, place);
  if (over && id !== null) return { events: [{ node: nodeId(shape.own.kind as KindId, id), kind: shape.own.kind, event: "retire", change: null }] };
  if (id === null || !isObj(after)) return { refuse: shape.key === "given" ? `a ${record} holds no id, so say which one it is` : `a ${record} with no id is no node` };
  const says = (body: Fields): Fields => {
    const lists = Object.fromEntries(shape.parts.filter((p) => Array.isArray(body[p.list])).map((p) => [p.list, itemsOf(p, body).map((i) => keyOf(p, i))]));
    return { ...without(body, shape.own.at), ...lists };
  };
  const out: WriteEvent[] = [];
  const own = nodeEvents(shape.own, nodeId(shape.own.kind as KindId, id), id, was, after, says, named);
  if ("refuse" in own) return own;
  out.push(...own.events);
  for (const p of shape.parts) {
    const stood = new Map(itemsOf(p, was).map((i) => [keyOf(p, i), i]));
    for (const item of itemsOf(p, after)) {
      const key = keyOf(p, item);
      if (key === null) return { refuse: `an item of ${p.list} names no ${p.part_id ?? "id"}, so its ${p.at} cannot be judged` };
      const one = nodeEvents(p, nodeId(p.kind as KindId, id, key), `${id} item ${key}`, stood.get(key) ?? null, item, (b) => without(b, p.at), named);
      if ("refuse" in one) return one;
      out.push(...one.events);
    }
  }
  return { events: out };
}

/** The record its nodes say, or null when it was never written. */
export function recordFrom(record: string, id: string, own: ReadonlyMap<NodeId, NodeState<string, unknown>>): Fields | null {
  const shape = SHAPES.get(record), at = shape && own.get(nodeId(shape.own.kind as KindId, id));
  // What says nothing of its state is gone once it is out of use. Any other record says so itself.
  if (!shape || !at || at.s === ABSENT || (shape.own.silent && shape.own.states[at.s]?.absorbing)) return null;
  const body: Record<string, unknown> = { ...Object.fromEntries(Object.entries(at.data as Fields).filter(([k]) => !shape.own.beside.includes(k))), ...(shape.own.silent ? {} : { [shape.own.at]: at.s }) };
  for (const p of shape.parts) if (Array.isArray(body[p.list])) {
    body[p.list] = (body[p.list] as readonly string[]).map((key) => {
      const item = own.get(nodeId(p.kind as KindId, id, key))!;
      return { ...(item.data as Fields), [p.at]: item.s };
    });
  }
  return body;
}
