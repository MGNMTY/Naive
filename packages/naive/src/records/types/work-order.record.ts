// Written by packages/naive/importers/record-type-modules.ts from the data model and work-order.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { WorkOrder as Record } from "./records.d.ts";

/** One piece of work on an asset or a site: what is to be done, who does it, when it is due and what it cost. It carries the job as it was done, so the history of an item is read from its work orders instead of from a note. Approving one commits money, so a person approves it. */
export const WorkOrder = recordType<Record>()({
  id: "work-order",
  function: "assets",
  data: "transactional",
  route: "assets/work-orders",
  paths: ["instance/**/assets/work-orders/*.json"],
  schema: "work-order.schema.json",
});
export type WorkOrder = Record;
