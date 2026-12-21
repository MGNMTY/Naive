// Written by packages/naive/importers/record-type-modules.ts from the data model and anatomy-parts.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { AnatomyParts as Record } from "./records.d.ts";

/** The parts every APQC element has, in groups, each a cell per element graded absent, declared, built, verified or not applicable (EE-302, element anatomy). Each part names where the framework and a business hold it and the element graph's node kinds and edges its cell is read along. frameworkCells reads the framework cells along those edges. business.ts reads the business cells from a venture's assignments, workers, runs, connections and provenance */
export const AnatomyParts = recordType<Record>()({
  id: "anatomy-parts",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "anatomy-parts.schema.json",
});
export type AnatomyParts = Record;
