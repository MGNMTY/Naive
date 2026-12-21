// Written by packages/naive/importers/record-type-modules.ts from the data model and validation-problem.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ValidationProblem as Record } from "./records.d.ts";

/** The problem sub-score of validation: the claim and its cited evidence, each item graded (EE-026). Shares packages/naive/src/records/validation-evidence.schema.json with every sub-score Gated like the telos (EE-050): the problem statement is a founder-critical record, so an agent's write is a draft the founder accepts. Its forms are the customer problem tree (EE-219): a narrower case by parent, a cause by cause_of, one target at a time. */
export const ValidationProblem = recordType<Record>()({
  id: "validation-problem",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/problem.json","instance/**/purpose/validation/problem.json"],
  schema: "validation-problem.schema.json",
});
export type ValidationProblem = Record;
