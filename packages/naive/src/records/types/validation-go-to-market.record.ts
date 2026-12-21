// Written by packages/naive/importers/record-type-modules.ts from the data model and validation-go-to-market.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ValidationGoToMarket as Record } from "./records.d.ts";

/** Validation sub-score: path, motion, channels and evidence a channel works; the path sets the weights (EE-026) */
export const ValidationGoToMarket = recordType<Record>()({
  id: "validation-go-to-market",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/validation/go-to-market.json","instance/**/purpose/validation/go-to-market.json"],
  schema: "validation-go-to-market.schema.json",
});
export type ValidationGoToMarket = Record;
