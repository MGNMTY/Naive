// Written by packages/naive/importers/record-type-modules.ts from the data model and rule-watch.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { RuleWatch as Record } from "./records.d.ts";

/** The business reads these sources for new rules on this subject, this often, and last did so on this day. It is one standing arrangement for each subject, kept current. Each reading is a change to it on the timeline. */
export const RuleWatch = recordType<Record>()({
  id: "rule-watch",
  function: "risk-and-compliance",
  data: "master",
  route: "legal/rule-watches",
  paths: ["instance/**/legal/rule-watches/*.json"],
  schema: "rule-watch.schema.json",
  sourceRole: "of-record",
});
export type RuleWatch = Record;
