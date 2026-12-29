// Written by packages/naive/importers/record-type-modules.ts from the data model and workplace-layout.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { WorkplaceLayout as Record } from "./records.d.ts";

/** One version of how one place of work is laid out: which area is for what, how people, materials and customers move through it, what is fitted in it, the ways out, how people with disabilities use it and how it can grow. What it costs is on a cost estimate. Each design drawn up for a place is a version of its own. */
export const WorkplaceLayout = recordType<Record>()({
  id: "workplace-layout",
  function: "assets",
  data: "master",
  route: "assets/workplace-layouts",
  paths: ["instance/**/assets/workplace-layouts/*.json"],
  schema: "workplace-layout.schema.json",
  sourceRole: "of-record",
});
export type WorkplaceLayout = Record;
