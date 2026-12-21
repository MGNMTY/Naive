// Written by packages/naive/importers/record-type-modules.ts from the data model and workspace.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Workspace as Record } from "./records.d.ts";

export const Workspace = recordType<Record>()({
  id: "workspace",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/workspace.json"],
  schema: "workspace.schema.json",
});
export type Workspace = Record;
