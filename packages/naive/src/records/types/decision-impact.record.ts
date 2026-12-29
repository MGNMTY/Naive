// Written by packages/naive/importers/record-type-modules.ts from the data model and decision-impact.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { DecisionImpact as Record } from "./records.d.ts";

/** The impact map of a merged decision version: per function, the records that depend on what changed, which were marked stale, and the follow-up decisions proposed (packages/naive/src/engine/impact.ts). Worked out when it is read and kept nowhere (EE-639) */
export const DecisionImpact = recordType<Record>()({
  id: "decision-impact",
  function: null,
  data: "derived",
  route: null,
  paths: ["instance/**/decisions/*.impact.json"],
  schema: "decision-impact.schema.json",
});
export type DecisionImpact = Record;
