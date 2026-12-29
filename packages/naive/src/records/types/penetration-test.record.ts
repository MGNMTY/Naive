// Written by packages/naive/importers/record-type-modules.ts from the data model and penetration-test.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PenetrationTest as Record } from "./records.d.ts";

/** Between these days this tester attacked these systems with the written leave of the owner of each, and cleared everything away on this day. */
export const PenetrationTest = recordType<Record>()({
  id: "penetration-test",
  function: "it",
  data: "transactional",
  route: "it/penetration-tests",
  paths: ["instance/**/it/penetration-tests/*.json"],
  schema: "penetration-test.schema.json",
  sourceRole: "of-record",
});
export type PenetrationTest = Record;
