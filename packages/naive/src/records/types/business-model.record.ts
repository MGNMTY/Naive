// Written by packages/naive/importers/record-type-modules.ts from the data model and business-model.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { BusinessModel as Record } from "./records.d.ts";

/** How the business creates, delivers and captures value (EE-283, APQC 1.4): the Business Model Canvas's blocks less segments and value proposition, which other records hold, and cost structure by reference to a budget; a strategy statement, gated */
export const BusinessModel = recordType<Record>()({
  id: "business-model",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/strategy/business-model.json"],
  schema: "business-model.schema.json",
});
export type BusinessModel = Record;
