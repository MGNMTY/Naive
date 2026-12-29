// Written by packages/naive/importers/record-type-modules.ts from the data model and assessment-tool.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { AssessmentTool as Record } from "./records.d.ts";

/** One way of judging what a person can do, such as an interview, a skills test, a drug test or a work sample: the questions or tasks everyone gets, what it shows and how that is known, what it must not ask, who may run it, whether one group passes less often and what was done about it, how a person with a disability takes it, and what it costs. A person puts it in force before it is used; changed questions are a new tool that replaces the old one, so everyone judged with one tool was judged alike. */
export const AssessmentTool = recordType<Record>()({
  id: "assessment-tool",
  function: "human-capital",
  data: "master",
  route: "people/assessment-tools",
  paths: ["instance/**/people/assessment-tools/*.json"],
  schema: "assessment-tool.schema.json",
  sourceRole: "of-record",
});
export type AssessmentTool = Record;
