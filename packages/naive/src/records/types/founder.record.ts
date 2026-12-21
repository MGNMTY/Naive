// Written by packages/naive/importers/record-type-modules.ts from the data model and founder.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Founder as Record } from "./records.d.ts";

/** One file per founder, linked to the founder agreement (EE-082) */
export const Founder = recordType<Record>()({
  id: "founder",
  function: "human-capital",
  data: "master",
  route: null,
  paths: ["instance/**/people/founders/*.json"],
  schema: "founder.schema.json",
});
export type Founder = Record;
