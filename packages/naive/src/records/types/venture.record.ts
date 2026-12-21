// Written by packages/naive/importers/record-type-modules.ts from the data model and venture.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Venture as Record } from "./records.d.ts";

/** The root record of a venture. It names the profile but does not contain it */
export const Venture = recordType<Record>()({
  id: "venture",
  function: null,
  data: "master",
  route: null,
  paths: ["instance/**/venture.json"],
  schema: "venture.schema.json",
});
export type Venture = Record;
