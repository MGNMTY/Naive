// Written by packages/naive/importers/record-type-modules.ts from the data model and initiative-performance.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { InitiativePerformance as Record } from "./records.d.ts";

/** One reading of one initiative against its baseline, with the explanation a person gave: the initiative, the metric it was read on and the day. It is appended once and never edited, so a later reading is a later record. The gap itself is the target less the reading, worked out on read and never kept here. */
export const InitiativePerformance = recordType<Record>()({
  id: "initiative-performance",
  function: "strategy",
  data: "transactional",
  route: "strategy/initiative-performance",
  paths: ["instance/**/strategy/initiative-performance/*.json"],
  schema: "initiative-performance.schema.json",
  sourceRole: "of-record",
});
export type InitiativePerformance = Record;
