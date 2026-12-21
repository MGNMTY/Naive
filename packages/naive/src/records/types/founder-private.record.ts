// Written by packages/naive/importers/record-type-modules.ts from the data model and founder-private.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { FounderPrivate as Record } from "./records.d.ts";

/** The founder's real name, contact, puzzle and secrets, private: true, so they never reach a model or a release */
export const FounderPrivate = recordType<Record>()({
  id: "founder-private",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/founders/*/_private/**/*.json"],
  schema: "founder-private.schema.json",
});
export type FounderPrivate = Record;
