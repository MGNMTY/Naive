// Written by packages/naive/importers/record-type-modules.ts from the data model and pattern-catalog.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PatternCatalog as Record } from "./records.d.ts";

/** One catalog of the pattern library (EE-268): reusable building blocks, TOGAF's architecture building blocks, each naming the Venture Anatomy Matrix slot it fills, a summary in Naive's own words, the blocks it requires and conflicts with, companies that use it as evidence and a pointer to the source's entry. The first is the St. Gallen Business Model Navigator's 55. A maker adopts a block into a target as a part whose origin is adopted, and naive target recommend recommends blocks for an empty slot of the business target, as candidates only a person adopts */
export const PatternCatalog = recordType<Record>()({
  id: "pattern-catalog",
  function: "strategy",
  data: "reference",
  route: null,
  paths: [],
  schema: "pattern-catalog.schema.json",
});
export type PatternCatalog = Record;
