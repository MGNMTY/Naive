// Written by packages/naive/importers/record-type-modules.ts from the data model and reception.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Reception as Record } from "./records.d.ts";

/** Every signal a recipe heard for one record, <record>.reception.json beside it: salient or noise, the reasons a noise reception failed, the signal's valid, transaction and withdrawal times, the engine's bitemporal factors and later a hindsight label (helpful, inert or harmful, with the recipe's sha). Only the projector writes it */
export const Reception = recordType<Record>()({
  id: "reception",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/**/*.reception.json"],
  schema: "reception.schema.json",
});
export type Reception = Record;
