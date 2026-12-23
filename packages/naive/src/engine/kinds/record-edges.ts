// What each reference between two records means on the graph (EE-501). A record type names its references in the data
// model, and each reference between two kinds carries the edge word it means. The generator
// (packages/naive/importers/record-kinds.ts) writes the words onto the resolved blocks, and `kindFrom` builds each
// kind's producer from them, so nobody writes a record's edges twice. Pure.

import { nodeId, producer, type EdgeKind, type FieldPath, type KindId, type Produced, type Producer } from "../../../../kernel/src/machine/machine.ts";
import { valuesAt } from "../../core/field-path.ts";
import type { KeptRecord, ResolvedBlock } from "./record-kind.ts";

/** One reference of a record type, as the data model holds it. */
export interface ModelRef { readonly field: string; readonly to: string; readonly edge?: string; readonly dependent?: "other" }
/** One reference as an edge: the field that holds the other record's id, the kind of its node, and the word. */
export interface EdgeRef {
  readonly field: string;
  readonly kind: string;
  readonly edge: EdgeKind;
  /** The other record is the one that depends: it is the whole of this part, or what this incident harms. */
  readonly dependent?: "other";
  /** A business has one record of that type, so whichever part of it the field names, the edge is to the record. */
  readonly one?: true;
}
/** The node a record of one type is: its kind, and whether a business has only one. */
export interface NodeOf { readonly kind: string; readonly one: boolean }

/** The record types whose kind is written by hand and whose node is keyed by the record's id. */
export const BY_HAND: Readonly<Record<string, string>> = {
  bet: "bet", connection: "connection", "decision-record": "decision", permission: "permission", "pre-registration": "pre-registration", role: "role", "signing-key": "signing-key", worker: "worker",
};
/** The record types whose lists hold nodes of a hand-written kind: the lists, and the kind of what they hold. */
export const PARTS_BY_HAND: Readonly<Record<string, { readonly kind: string; readonly lists: readonly string[] }>> = {
  "target-architecture": { kind: "target-part", lists: ["parts", "concept_of_operations"] },
};
/** The record types with a hand-written kind that no reference can name as a node, each with why. */
export const NOT_ONE_NODE: Readonly<Record<string, string>> = {
  artifact: "a document is one node per rung, and a reference names the document and no rung",
  venture: "the phase it holds is keyed by the whole business",
};

/** The node a record of each type is: one block on the record's own status, the shared `kept`, or a hand-written kind. */
export const kindOfRecord = (blocks: readonly ResolvedBlock[], kept: readonly KeptRecord[]): ReadonlyMap<string, NodeOf> => new Map([
  ...Object.entries(BY_HAND).map(([r, kind]) => [r, { kind, one: false }] as const),
  ...blocks.filter((b) => b.list === null).map((b) => [b.record, { kind: b.kind, one: false }] as const),
  ...kept.filter((k) => k.key !== "given").map((k) => [k.record, { kind: k.record, one: k.key === "one" }] as const),
]);

/** One kind's source, a block or a kept record type, with its references as edges, and what is wrong with them as sentences. */
export function withRefs<B extends { readonly record: string; readonly list?: string | null }>(b: B, refs: readonly ModelRef[], kinds: ReadonlyMap<string, NodeOf>): { readonly block: B & { readonly refs?: readonly EdgeRef[] }; readonly problems: readonly string[] } {
  if (b.list) return { block: b, problems: [] };
  const problems: string[] = [], out: EdgeRef[] = [];
  for (const r of refs) {
    const node = kinds.get(r.to), at = `${b.record}.${r.field}`;
    if (node?.one && r.to === b.record) { if (r.edge) problems.push(`${at}: it names a part of its own record, so ${r.edge} joins it to itself: take the edge out`); continue; }
    if (node === undefined) { if (r.edge) problems.push(`${at}: ${r.to} has no node a reference can name, so ${r.edge} joins nothing: take the edge out`); continue; }
    if (!r.edge) { problems.push(`${at}: it names a ${node.kind}, which is a node, and says no edge: give it the word it means in the data model`); continue; }
    out.push({ field: r.field, kind: node.kind, edge: r.edge as EdgeKind, ...(r.dependent ? { dependent: r.dependent } : {}), ...(node.one ? { one: true } : {}) });
  }
  return { block: out.length ? { ...b, refs: out } : b, problems };
}

/**
 * The keys of the nodes one reference names in a record: the ids its field holds, or the one record when it holds any.
 * An id with a slash names a part of a record, such as a goal's measure, and the node is the record.
 */
const named = (r: EdgeRef, data: unknown): readonly string[] => {
  const held = valuesAt(data, r.field).flat().filter((v) => v !== null && v !== "");
  return r.one ? (held.length ? [r.kind] : []) : [...new Set(held.flatMap((v) => (typeof v === "string" ? [v.split("/")[0]!] : [])))];
};
/** The producer of a record's kind: one edge for each node its references name. A field may hold one id or a list. */
export const producerOf = (refs: readonly EdgeRef[]): Producer<string, unknown> =>
  producer([...new Set(refs.map((r) => r.edge))], ({ data }) => refs.flatMap((r) => named(r, data).map((key): Produced => {
    const other = nodeId(r.kind as KindId, key), at = r.field as FieldPath;
    return r.dependent ? { kind: r.edge, dependent: other, at } : { kind: r.edge, on: other, at };
  })));
