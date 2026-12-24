import { Effect } from "effect";
import { readRecord, recordsUnder } from "../../engine/workflow-facts.ts";
import type { DataMaster, Ownership } from "../../records/types/records.d.ts";

/**
 * One line per holder of the venture who is not a founder: a cap table holder of another kind, a SAFE or note whose
 * holder is no founder, and every investor record. The pool is nobody, so it is left out.
 */
export const holdersBesidesFounders = Effect.fnUntraced(function* (dir: string) {
  const cap = yield* readRecord<Ownership>(dir, "governance/ownership.json");
  const holders = cap?.holders ?? [];
  const founders = new Set(holders.filter((h) => h.kind === "founder").map((h) => h.id));
  const out = holders.filter((h) => h.kind !== "founder" && h.kind !== "pool").map((h) => `${h.id} holds as ${h.kind}`);
  for (const i of cap?.instruments ?? []) if (!founders.has(i.holder)) out.push(`${i.holder} holds ${i.kind} ${i.id}`);
  for (const { record } of yield* recordsUnder<DataMaster>(dir, "investors")) out.push(`${record.id} is an investor record`);
  return out;
});
