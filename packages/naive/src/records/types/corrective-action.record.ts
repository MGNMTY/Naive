// Written by packages/naive/importers/record-type-modules.ts from the data model and corrective-action.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { CorrectiveAction as Record } from "./records.d.ts";

/** The plan after something has gone wrong: what stops the harm now, what the cause was, what puts it right, and the dated steps with owners. Stopping the harm is kept apart from putting it right, because merging them is how the urgent part slips. */
export const CorrectiveAction = recordType<Record>()({
  id: "corrective-action",
  function: "risk-and-compliance",
  data: "transactional",
  route: "legal/corrective-actions",
  paths: ["instance/**/legal/corrective-actions/*.json"],
  schema: "corrective-action.schema.json",
});
export type CorrectiveAction = Record;
