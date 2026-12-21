// Written by packages/naive/importers/record-type-modules.ts from the data model and policy.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Policy as Record } from "./records.d.ts";

/** One written rule set the business binds itself to, on one topic: what it is for, who it binds, the rules themselves and the figures they fix, such as the risk tolerance. A person approves it, and every later duty, control and exception points back at the rule it serves. */
export const Policy = recordType<Record>()({
  id: "policy",
  function: "risk-and-compliance",
  data: "master",
  route: "legal/policies",
  paths: ["instance/**/legal/policies/*.json"],
  schema: "policy.schema.json",
});
export type Policy = Record;
