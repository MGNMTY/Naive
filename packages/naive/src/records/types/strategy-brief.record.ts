// Written by packages/naive/importers/record-type-modules.ts from the data model and strategy-brief.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { StrategyBrief as Record } from "./records.d.ts";

/** The map of strategy brief by the Five Ws and How plus whether (EE-051) */
export const StrategyBrief = recordType<Record>()({
  id: "strategy-brief",
  function: "strategy",
  data: null,
  route: null,
  paths: [],
  schema: "strategy-brief.schema.json",
});
export type StrategyBrief = Record;
