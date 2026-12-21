// Written by packages/naive/importers/record-type-modules.ts from the data model and element-retirement.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ElementRetirement as Record } from "./records.d.ts";

/** A person's choice to stop performing one APQC element in this business: which element, why, and the date it stops. Once a person approves it and that date has come, the element is derived retired, which is absorbing, and every element it feeds is degraded by it. */
export const ElementRetirement = recordType<Record>()({
  id: "element-retirement",
  function: "capabilities",
  data: "transactional",
  route: "capabilities/element-retirements",
  paths: ["instance/**/capabilities/element-retirements/*.json"],
  schema: "element-retirement.schema.json",
});
export type ElementRetirement = Record;
