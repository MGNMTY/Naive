// Written by packages/naive/importers/record-type-modules.ts from the data model and judgment.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Judgment as Record } from "./records.d.ts";

/** The typed output of one model step (use model, EE-073): what it read, its answer and confidence, and whether code accepted, overruled or routed it to a person as uncertain. The agent's until a person confirms it (packages/naive/src/router/orchestration/model-steps.ts) */
export const Judgment = recordType<Record>()({
  id: "judgment",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/knowledge/judgments/*.json"],
  schema: "judgment.schema.json",
});
export type Judgment = Record;
