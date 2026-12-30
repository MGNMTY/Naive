// Written by packages/naive/importers/record-type-modules.ts from the data model and project-step.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ProjectStep as Record } from "./records.d.ts";

/** One piece of work of one project: what is done, who does it, when it is due, which steps come first and what it needs. The project holds the purpose, the money and the few dates that say where it stands. The plan of a project is drawn from its steps. */
export const ProjectStep = recordType<Record>()({
  id: "project-step",
  function: "capabilities",
  data: "transactional",
  route: "capabilities/project-steps",
  paths: ["instance/**/capabilities/project-steps/*.json"],
  schema: "project-step.schema.json",
  sourceRole: "of-record",
});
export type ProjectStep = Record;
