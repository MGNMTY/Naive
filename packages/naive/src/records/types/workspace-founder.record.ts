// Written by packages/naive/importers/record-type-modules.ts from the data model and workspace-founder.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { WorkspaceFounder as Record } from "./records.d.ts";

/** A founder as a person of the workspace, before any venture: opaque id, handle, ventures by role, profile only the founder confirms. packages/naive/src/engine/founders.ts (Torian, 2026-10-31) */
export const WorkspaceFounder = recordType<Record>()({
  id: "workspace-founder",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/founders/*/founder.json"],
  schema: "workspace-founder.schema.json",
});
export type WorkspaceFounder = Record;
