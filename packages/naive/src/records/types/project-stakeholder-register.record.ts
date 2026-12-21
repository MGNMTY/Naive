// Written by packages/naive/importers/record-type-modules.ts from the data model and project-stakeholder-register.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ProjectStakeholderRegister as Record } from "./records.d.ts";

/** One person or organisation a project or a change affects or depends on: what they stand to gain or lose, how much they can influence it, where they stand today, and who in the business holds the relationship. It carries no contact details; those sit on the party or people record it points at. */
export const ProjectStakeholderRegister = recordType<Record>()({
  id: "project-stakeholder-register",
  function: "capabilities",
  data: "master",
  route: "capabilities/stakeholders",
  paths: ["instance/**/capabilities/stakeholders/*.json"],
  schema: "project-stakeholder-register.schema.json",
});
export type ProjectStakeholderRegister = Record;
