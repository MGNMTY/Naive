// Written by packages/naive/importers/record-type-modules.ts from the data model and org-unit.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { OrgUnit as Record } from "./records.d.ts";

/** One unit of the business and the seats in it: what it is for, which unit it sits under, who heads it and which role each seat carries, held by a person or by a digital worker. The chart is the set of units, read on each call from the units that are active. */
export const OrgUnit = recordType<Record>()({
  id: "org-unit",
  function: "human-capital",
  data: "master",
  route: "people/org-units",
  paths: ["instance/**/people/org-units/*.json"],
  schema: "org-unit.schema.json",
});
export type OrgUnit = Record;
