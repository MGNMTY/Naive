// Written by packages/naive/importers/record-type-modules.ts from the data model and phase-gate-policies.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PhaseGatePolicies as Record } from "./records.d.ts";

/** How strict each phase gate is (EE-156): per item, what proves it and its evidence ladder (very low to high), and the lenient, standard and strict presets giving each item's minimum level and whether it fails closed or open. Thresholds are unvalidated priors */
export const PhaseGatePolicies = recordType<Record>()({
  id: "phase-gate-policies",
  function: "strategy",
  data: null,
  route: null,
  paths: [],
  schema: "phase-gate-policies.schema.json",
});
export type PhaseGatePolicies = Record;
