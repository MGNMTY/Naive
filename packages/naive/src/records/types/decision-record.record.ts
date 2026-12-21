// Written by packages/naive/importers/record-type-modules.ts from the data model and decision-record.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { DecisionRecord as Record } from "./records.d.ts";

/** One live decision, in a decisions/ folder beside the record it decides, with its parent, boundary (fail closed or open) and the phase it is needed in (EE-054, EE-057); node packages/naive/src/engine/decisions.ts renders the matrix. The decision log keeps the history */
export const DecisionRecord = recordType<Record>()({
  id: "decision-record",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/decisions/*.decision.json"],
  schema: "decision-record.schema.json",
  sourceRole: "of-record",
});
export type DecisionRecord = Record;
