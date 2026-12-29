// Written by packages/naive/importers/record-type-modules.ts from the data model and inclusion-plan.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { InclusionPlan as Record } from "./records.d.ts";

/** One plan for people of every background to get in, get on and want to stay: which differences it looks at, what should be different by when, what keeps people out or back, and what is done about each thing, by whom and how that step stays open to all. It never holds a named person's trait, and how things stand in figures is read from metric readings. An aim is never a quota: nobody is chosen or refused for the group they are in. */
export const InclusionPlan = recordType<Record>()({
  id: "inclusion-plan",
  function: "human-capital",
  data: "transactional",
  route: "people/inclusion-plans",
  paths: ["instance/**/people/inclusion-plans/*.json"],
  schema: "inclusion-plan.schema.json",
  sourceRole: "of-record",
});
export type InclusionPlan = Record;
