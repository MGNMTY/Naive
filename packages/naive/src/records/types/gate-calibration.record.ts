// Written by packages/naive/importers/record-type-modules.ts from the data model and gate-calibration.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { GateCalibration as Record } from "./records.d.ts";

/** How a venture's phase gate thresholds are derived from its market and industry anatomy cells (EE-157): count levels relative to reachable buyers, rules that raise items or make them fail closed, staleness, the override policy and what confirms a problem. Every rule is an unvalidated prior */
export const GateCalibration = recordType<Record>()({
  id: "gate-calibration",
  function: "strategy",
  data: null,
  route: null,
  paths: [],
  schema: "gate-calibration.schema.json",
});
export type GateCalibration = Record;
