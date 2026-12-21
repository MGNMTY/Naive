// Written by packages/naive/importers/record-type-modules.ts from the data model and visibility-rubric.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { VisibilityRubric as Record } from "./records.d.ts";

/** The rubric for judging how far a tool gives the system visibility of an activity and how far the venture owns the record (EE-222): criteria with a question, why, a 0 to 4 scale and a default weight that is an unvalidated prior, a gate on consent and retention, a blind spot where nothing is recorded, the channels an activity is performed on and the tool kinds that capture each, named as kinds and never as vendors. packages/naive/src/engine/visibility-rubric.ts ranks candidates and packages/naive/src/engine/tool-recommendations.ts reads a goal; a person decides */
export const VisibilityRubric = recordType<Record>()({
  id: "visibility-rubric",
  function: "it",
  data: null,
  route: null,
  paths: [],
  schema: "visibility-rubric.schema.json",
});
export type VisibilityRubric = Record;
