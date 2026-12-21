// Written by packages/naive/importers/record-type-modules.ts from the data model and segment.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Segment as Record } from "./records.d.ts";

/** One group of buyers the business treats as one: how a buyer is placed in it, how many there are, what one is worth and whether it is being pursued. It narrows a customer profile and sits inside a market. */
export const Segment = recordType<Record>()({
  id: "segment",
  function: "marketing-and-sales",
  data: "master",
  route: "marketing/segments",
  paths: ["instance/**/marketing/segments/*.json"],
  schema: "segment.schema.json",
});
export type Segment = Record;
