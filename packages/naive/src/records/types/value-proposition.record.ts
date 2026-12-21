// Written by packages/naive/importers/record-type-modules.ts from the data model and value-proposition.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ValueProposition as Record } from "./records.d.ts";

/** Why its customers choose the business over the alternatives (EE-283): the statement, the profiles it is for, the competitive advantage (the one home of core.competence and core.unfair_advantage) and proof points; a strategy statement, gated */
export const ValueProposition = recordType<Record>()({
  id: "value-proposition",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/value-proposition.json"],
  schema: "value-proposition.schema.json",
});
export type ValueProposition = Record;
