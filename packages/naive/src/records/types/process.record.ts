// Written by packages/naive/importers/record-type-modules.ts from the data model and process.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Process as Record } from "./records.d.ts";

/** One recurring business process in the process catalog (APQC PCF 13.1, SIPOC): purpose, one owner, trigger, suppliers, inputs, outputs and customers, the working procedure with its control points, and cycle time, rework rate and first-pass yield. Only the capabilities agent or a person writes it (writer function) */
export const Process = recordType<Record>()({
  id: "process",
  function: "capabilities",
  data: "master",
  route: null,
  paths: ["instance/**/capabilities/processes/*.json"],
  schema: "process.schema.json",
});
export type Process = Record;
