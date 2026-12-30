// Written by packages/naive/importers/record-type-modules.ts from the data model and material-topic.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { MaterialTopic as Record } from "./records.d.ts";

/** One environmental, social or governance topic the business judged material: which of the three it is, where in the value chain it sits and how large the business's impact on it is. The money the topic stands to gain or lose is a risk record, not a field here. */
export const MaterialTopic = recordType<Record>()({
  id: "material-topic",
  function: "strategy",
  data: "master",
  route: "strategy/material-topics",
  paths: ["instance/**/strategy/material-topics/*.json"],
  schema: "material-topic.schema.json",
  sourceRole: "of-record",
});
export type MaterialTopic = Record;
