// Written by packages/naive/importers/record-type-modules.ts from the data model and decision-rights.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { DecisionRights as Record } from "./records.d.ts";

export const DecisionRights = recordType<Record>()({
  id: "decision-rights",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/governance/decision-rights.json"],
  schema: "decision-rights.schema.json",
});
export type DecisionRights = Record;
