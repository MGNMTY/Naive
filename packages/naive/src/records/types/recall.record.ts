// Written by packages/naive/importers/record-type-modules.ts from the data model and recall.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Recall as Record } from "./records.d.ts";

/** One recall or corrective action on a product already in customers' hands: the hazard, the affected units, the remedy, who is notified and how many were reached. Starting and closing one is a person's decision. */
export const Recall = recordType<Record>()({
  id: "recall",
  function: "customer-service",
  data: "transactional",
  route: "support/recalls",
  paths: ["instance/**/support/recalls/*.json"],
  schema: "recall.schema.json",
});
export type Recall = Record;
