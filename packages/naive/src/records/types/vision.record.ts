// Written by packages/naive/importers/record-type-modules.ts from the data model and vision.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Vision as Record } from "./records.d.ts";

/** Where the business means to be and by when (EE-283, APQC 1.1): the statement, end state and horizon the telos held; a strategy statement, gated */
export const Vision = recordType<Record>()({
  id: "vision",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/vision.json"],
  schema: "vision.schema.json",
});
export type Vision = Record;
