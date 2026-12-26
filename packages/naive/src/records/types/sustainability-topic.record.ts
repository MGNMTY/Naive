// Written by packages/naive/importers/record-type-modules.ts from the data model and sustainability-topic.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SustainabilityTopic as Record } from "./records.d.ts";

/** One subject on which the business answers for what it does to people or the environment, such as energy, waste, noise or pay at its suppliers: whether it is material and why, and the duties, policies, practices and projects that fall under it. */
export const SustainabilityTopic = recordType<Record>()({
  id: "sustainability-topic",
  function: "capabilities",
  data: "master",
  route: "capabilities/sustainability-topics",
  paths: ["instance/**/capabilities/sustainability-topics/*.json"],
  schema: "sustainability-topic.schema.json",
  sourceRole: "of-record",
});
export type SustainabilityTopic = Record;
