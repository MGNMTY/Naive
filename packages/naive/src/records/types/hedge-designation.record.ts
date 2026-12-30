// Written by packages/naive/importers/record-type-modules.ts from the data model and hedge-designation.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { HedgeDesignation as Record } from "./records.d.ts";

/** One hedge as the books name it: the trade, the item and the risk it covers, the day it was marked and how it is judged, with each later test. It is marked on the day the hedge is made, because a hedge named afterwards does not count as one. */
export const HedgeDesignation = recordType<Record>()({
  id: "hedge-designation",
  function: "finance",
  data: "transactional",
  route: "finance/hedge-designations",
  paths: ["instance/**/finance/hedge-designations/*.json"],
  schema: "hedge-designation.schema.json",
  sourceRole: "of-record",
});
export type HedgeDesignation = Record;
