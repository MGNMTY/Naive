// Written by packages/naive/importers/record-type-modules.ts from the data model and decision-queue-order.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { DecisionQueueOrder as Record } from "./records.d.ts";

/** A person's own order of the decision queue and their notes on its items (EE-127): the decision ids whose themes come first, in that order, and a note per decision. The queue (packages/naive/src/engine/decision-queue.ts) reads it after scoring, so no score changes, and reports an id that names no open decision as stale. The queue spans functions, so the type names none (function null). Only a person writes it (writer person). Route operations/decision-queue */
export const DecisionQueueOrder = recordType<Record>()({
  id: "decision-queue-order",
  function: null,
  data: "reference",
  route: null,
  paths: ["instance/**/operations/decision-queue.json"],
  schema: "decision-queue-order.schema.json",
});
export type DecisionQueueOrder = Record;
