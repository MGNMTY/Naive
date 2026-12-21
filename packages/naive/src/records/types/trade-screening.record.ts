// Written by packages/naive/importers/record-type-modules.ts from the data model and trade-screening.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { TradeScreening as Record } from "./records.d.ts";

/** One dated check of a party or a shipment against the restricted party lists, with the export control determination that goes with it: the lists checked, their version, what came back and whether a licence is needed. It is appended once and never edited, because the point of it is what was known on the day. */
export const TradeScreening = recordType<Record>()({
  id: "trade-screening",
  function: "finance",
  data: "transactional",
  route: "finance/trade-screenings",
  paths: ["instance/**/finance/trade-screenings/*.json"],
  schema: "trade-screening.schema.json",
});
export type TradeScreening = Record;
