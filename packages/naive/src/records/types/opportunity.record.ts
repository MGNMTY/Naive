// Written by packages/naive/importers/record-type-modules.ts from the data model and opportunity.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Opportunity as Record } from "./records.d.ts";

/** One potential sale in the pipeline, from lead to won or lost (APQC PCF 3.5.1), with MEDDIC qualification and a win-loss reason once closed. Owned by the sales package and the marketing and sales function; only the marketing and sales agent (marketing-and-sales-agent) or a person writes it (writer function). Leads and win-loss reasons are the function's first research patterns */
export const Opportunity = recordType<Record>()({
  id: "opportunity",
  function: "marketing-and-sales",
  data: "transactional",
  route: null,
  paths: ["instance/**/sales/opportunities/*.json"],
  schema: "opportunity.schema.json",
});
export type Opportunity = Record;
