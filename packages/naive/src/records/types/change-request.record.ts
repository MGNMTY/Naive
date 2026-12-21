// Written by packages/naive/importers/record-type-modules.ts from the data model and change-request.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ChangeRequest as Record } from "./records.d.ts";

/** One proposed change to something that is already running: what changes, why, what it touches, when it is done, how it is backed out and how it went. A person approves it before anything moves. */
export const ChangeRequest = recordType<Record>()({
  id: "change-request",
  function: "it",
  data: "transactional",
  route: "it/changes",
  paths: ["instance/**/it/changes/*.json"],
  schema: "change-request.schema.json",
});
export type ChangeRequest = Record;
