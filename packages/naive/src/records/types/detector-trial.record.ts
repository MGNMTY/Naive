// Written by packages/naive/importers/record-type-modules.ts from the data model and detector-trial.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { DetectorTrial as Record } from "./records.d.ts";

/** The detection ledger beside each detector: one append-only line per call (score, criterion in force, call) and one per resolution (hit, miss, false alarm or correct rejection), hash-chained like provenance. Rates, sensitivity and ROC area are computed from it */
export const DetectorTrial = recordType<Record>()({
  id: "detector-trial",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/governance/detectors/*.trials.jsonl"],
  schema: "detector-trial.schema.json",
});
export type DetectorTrial = Record;
