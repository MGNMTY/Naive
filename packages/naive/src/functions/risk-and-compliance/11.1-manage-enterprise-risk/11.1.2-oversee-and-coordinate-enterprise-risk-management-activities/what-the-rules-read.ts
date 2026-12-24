import { Effect } from "effect";
import { recordsUnder } from "../../../../engine/workflow-facts.ts";
import type { DecisionRecord, Risk } from "../../../../records/types/records.d.ts";

/** The register's risks, and the open decisions that settle a risk rather than a record of the register. */
export const register = Effect.fnUntraced(function* (dir: string) {
  const risks = (yield* recordsUnder<Risk>(dir, "legal/risks")).map((r) => r.record);
  const held = (yield* recordsUnder<DecisionRecord>(dir, "decisions", ".decision.json"))
    .map((d) => d.record)
    .filter((d) => d.status === "open" && d.decides?.record === "risk");
  return { risks, held };
});
