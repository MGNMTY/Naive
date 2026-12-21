// Written by packages/naive/importers/record-type-modules.ts from the data model and forecast.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Forecast as Record } from "./records.d.ts";

/** One forward look under one scenario: cash, sales, demand or production, by week, month or quarter, with the assumptions it rests on. The budget is the scenario a person committed to, so a sales budget is a forecast whose lines feed a budget record, and a master production schedule is a forecast of kind production. */
export const Forecast = recordType<Record>()({
  id: "forecast",
  function: "finance",
  data: "transactional",
  route: "finance/forecasts",
  paths: ["instance/**/finance/forecasts/*.json"],
  schema: "forecast.schema.json",
});
export type Forecast = Record;
