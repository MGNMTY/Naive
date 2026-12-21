// Written by packages/naive/importers/record-type-modules.ts from the data model and requirement.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Requirement as Record } from "./records.d.ts";

/** A canonical requirement derived from goals or measures, by a phase, constraining functions, verified by a check, evidence or a person (the decision index's Requirements) */
export const Requirement = recordType<Record>()({
  id: "requirement",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/requirements/*.json"],
  schema: "requirement.schema.json",
});
export type Requirement = Record;
