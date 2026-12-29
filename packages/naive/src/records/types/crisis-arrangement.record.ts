// Written by packages/naive/importers/record-type-modules.ts from the data model and crisis-arrangement.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { CrisisArrangement as Record } from "./records.d.ts";

/** When these signs show, these people may declare a crisis, this person leads it, and these people are told by this hour. */
export const CrisisArrangement = recordType<Record>()({
  id: "crisis-arrangement",
  function: "it",
  data: "master",
  route: "it/crisis-arrangements",
  paths: ["instance/**/it/crisis-arrangements/*.json"],
  schema: "crisis-arrangement.schema.json",
  sourceRole: "of-record",
});
export type CrisisArrangement = Record;
