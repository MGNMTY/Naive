// Written by packages/naive/importers/record-type-modules.ts from the data model and engagement-program.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { EngagementProgram as Record } from "./records.d.ts";

/** The plan for one relationship: what the business wants from it, what will show that it works, which contacts are made and in what order, and how long to wait between them. The engagement itself is a workflow run that reads this plan, and each contact held is a meeting, so nothing here says how far it has come. */
export const EngagementProgram = recordType<Record>()({
  id: "engagement-program",
  function: "external-relationships",
  data: "transactional",
  route: "relationships/engagement-programs",
  paths: ["instance/**/relationships/engagement-programs/*.json"],
  schema: "engagement-program.schema.json",
  sourceRole: "of-record",
});
export type EngagementProgram = Record;
