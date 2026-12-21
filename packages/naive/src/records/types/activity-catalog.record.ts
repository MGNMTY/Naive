// Written by packages/naive/importers/record-type-modules.ts from the data model and activity-catalog.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ActivityCatalog as Record } from "./records.d.ts";

/** The activities a business performs (EE-164): units of work in O*NET task statement form, each under an APQC level 2 process group from the tool catalog, cross-industry or for one NAICS industry, optionally scored on published scales with who rated it. Scores are one rater's judgment and decide nothing */
export const ActivityCatalog = recordType<Record>()({
  id: "activity-catalog",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "activity-catalog.schema.json",
});
export type ActivityCatalog = Record;
