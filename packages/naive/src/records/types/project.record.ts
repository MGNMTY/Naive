// Written by packages/naive/importers/record-type-modules.ts from the data model and project.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Project as Record } from "./records.d.ts";

/** One piece of work with a start, an end and a budget that is not part of the running of the business: a build, a fit-out, a system change, a move or a process change. Its portfolio field says which portfolio or program it sits in, its milestones say where it stands, and its benefits name the metrics it is meant to move. Activating one is a person's decision, because it commits money and people. */
export const Project = recordType<Record>()({
  id: "project",
  function: "capabilities",
  data: "master",
  route: "capabilities/projects",
  paths: ["instance/**/capabilities/projects/*.json"],
  schema: "project.schema.json",
});
export type Project = Record;
