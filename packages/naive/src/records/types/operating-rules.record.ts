// Written by packages/naive/importers/record-type-modules.ts from the data model and operating-rules.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { OperatingRules as Record } from "./records.d.ts";

/** The default operating-rules module. A venture's operating-rules.json merges over it. The membership gate reads rejection.retry. Parent-only edits, self-fix approval, gates before a design, the Jev layer, the design-diff verb set, question routing, impact tiers, standing rules, SPRT loss, signals, time to detect, suspension, notifications and the Lean requirement are declared for later pull requests. The Wilson z and tier thresholds, and the SPRT rates p0, p1, alpha and beta, are provisional, pending Lean proofs. The SPRT statistic is floored at 0 */
export const OperatingRules = recordType<Record>()({
  id: "operating-rules",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "operating-rules.schema.json",
});
export type OperatingRules = Record;
