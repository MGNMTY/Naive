// Written by packages/naive/importers/record-type-modules.ts from the data model and recall-holder.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { RecallHolder as Record } from "./records.d.ts";

/** One holder of units under a recall, such as a buyer, a shop or a wholesaler: how many they have, each time they were told, what they answered, what was done with their units and how that was checked. */
export const RecallHolder = recordType<Record>()({
  id: "recall-holder",
  function: "customer-service",
  data: "transactional",
  route: "support/recall-holders",
  paths: ["instance/**/support/recall-holders/*.json"],
  schema: "recall-holder.schema.json",
  sourceRole: "of-record",
});
export type RecallHolder = Record;
