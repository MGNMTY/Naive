// Written by packages/naive/importers/record-type-modules.ts from the data model and department.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Department as Record } from "./records.d.ts";

/** The tag in each department folder, in the governance or operations layer; an optional primary/ or support/ grouping folder is for looking at only (EE-047) */
export const Department = recordType<Record>()({
  id: "department",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/departments/*/department.json","instance/**/departments/*/*/department.json"],
  schema: "department.schema.json",
});
export type Department = Record;
