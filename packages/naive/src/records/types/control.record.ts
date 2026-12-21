// Written by packages/naive/importers/record-type-modules.ts from the data model and control.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Control as Record } from "./records.d.ts";

/** One thing the business actually does to keep a risk down or a duty met: what it is for, who performs it, how often, and which catalogue entry it comes from. The register of them is what an audit and a control test read. */
export const Control = recordType<Record>()({
  id: "control",
  function: "risk-and-compliance",
  data: "master",
  route: "legal/controls",
  paths: ["instance/**/legal/controls/*.json"],
  schema: "control.schema.json",
});
export type Control = Record;
