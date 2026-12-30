// Written by packages/naive/importers/record-type-modules.ts from the data model and system-test.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SystemTest as Record } from "./records.d.ts";

/** One change, release, system or service was to be tried on these tasks, each with a pass mark set beforehand, and this is what was seen and who stands behind the answer. */
export const SystemTest = recordType<Record>()({
  id: "system-test",
  function: "it",
  data: "transactional",
  route: "it/system-tests",
  paths: ["instance/**/it/system-tests/*.json"],
  schema: "system-test.schema.json",
  sourceRole: "of-record",
});
export type SystemTest = Record;
