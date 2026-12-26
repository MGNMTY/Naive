// Written by packages/naive/importers/record-type-modules.ts from the data model and organizational-change.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { OrganizationalChange as Record } from "./records.d.ts";

/** One change to how people work: how the work goes today and how it will go, what the change alters and leaves alone, which roles move, who speaks for it, and what helps it or holds it back. The project it points at holds its purpose, people in charge, dates and money, each group's stakeholder entry holds what the change does to that group, and the project's steps hold the work. It is completed when people work the new way, which can be long after the project ends. */
export const OrganizationalChange = recordType<Record>()({
  id: "organizational-change",
  function: "capabilities",
  data: "master",
  route: "capabilities/changes",
  paths: ["instance/**/capabilities/changes/*.json"],
  schema: "organizational-change.schema.json",
  sourceRole: "of-record",
});
export type OrganizationalChange = Record;
