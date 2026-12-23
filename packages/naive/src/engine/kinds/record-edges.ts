// What each reference between two records means on the graph (EE-501). A record type names its references in the data
// model, and each reference between two kinds carries the edge word it means. The generator
// (packages/naive/importers/record-kinds.ts) writes the words onto the resolved blocks, and `kindFrom` builds each
// kind's producer from them, so nobody writes a record's edges twice. Pure.

import { nodeId, producer, type EdgeKind, type FieldPath, type KindId, type Produced, type Producer } from "../../../../kernel/src/machine/machine.ts";
import { valuesAt } from "../../core/field-path.ts";
import type { ResolvedBlock } from "./record-kind.ts";

/** One reference of a record type, as the data model holds it. */
export interface ModelRef { readonly field: string; readonly to: string; readonly edge?: string; readonly dependent?: "other" }
/** One reference as an edge: the field that holds the other record's id, the kind of its node, and the word. */
export interface EdgeRef {
  readonly field: string;
  readonly kind: string;
  readonly edge: EdgeKind;
  /** The other record is the one that depends: it is the whole of this part, or what this incident harms. */
  readonly dependent?: "other";
}

/** The record types whose kind is written by hand and whose node is keyed by the record's id. */
export const BY_HAND: Readonly<Record<string, string>> = {
  connection: "connection", "decision-record": "decision", permission: "permission", role: "role", "signing-key": "signing-key", worker: "worker",
};
/** The record types with a hand-written kind that no reference can name as a node, each with why. */
export const NOT_ONE_NODE: Readonly<Record<string, string>> = {
  artifact: "a document is one node per rung, and a reference names the document and no rung",
  "target-architecture": "each of its parts is a node, and a reference names the plan and no part",
  venture: "the phase it holds is keyed by the whole business",
};

/** The kind of the node a record of each type is: one block on the record's own status, or a hand-written kind. */
export const kindOfRecord = (blocks: readonly ResolvedBlock[]): ReadonlyMap<string, string> =>
  new Map([...Object.entries(BY_HAND), ...blocks.filter((b) => b.list === null).map((b) => [b.record, b.kind] as const)]);

/** One block with its record type's references as edges, and what is wrong with them as sentences. */
export function withRefs(b: ResolvedBlock, refs: readonly ModelRef[], kinds: ReadonlyMap<string, string>): { readonly block: ResolvedBlock; readonly problems: readonly string[] } {
  if (b.list !== null) return { block: b, problems: [] };
  const problems: string[] = [], out: EdgeRef[] = [];
  for (const r of refs) {
    const kind = kinds.get(r.to), at = `${b.record}.${r.field}`;
    if (kind === undefined) { if (r.edge) problems.push(`${at}: ${r.to} has no node a reference can name, so ${r.edge} joins nothing: take the edge out`); continue; }
    if (!r.edge) { problems.push(`${at}: it names a ${kind}, which is a node, and says no edge: give it the word it means in the data model`); continue; }
    out.push({ field: r.field, kind, edge: r.edge as EdgeKind, ...(r.dependent ? { dependent: r.dependent } : {}) });
  }
  return { block: out.length ? { ...b, refs: out } : b, problems };
}

/** The producer of a record's kind: one edge for each id its references hold. A field may hold one id or a list. */
export const producerOf = (refs: readonly EdgeRef[]): Producer<string, unknown> =>
  producer([...new Set(refs.map((r) => r.edge))], ({ data }) => refs.flatMap((r) =>
    [...new Set(valuesAt(data, r.field).flat())].filter((v): v is string => typeof v === "string" && v !== "").map((v): Produced => {
      const other = nodeId(r.kind as KindId, v), at = r.field as FieldPath;
      return r.dependent ? { kind: r.edge, dependent: other, at } : { kind: r.edge, on: other, at };
    })));
