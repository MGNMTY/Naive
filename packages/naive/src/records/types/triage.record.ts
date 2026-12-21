// Written by packages/naive/importers/record-type-modules.ts from the data model and triage.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Triage as Record } from "./records.d.ts";

/** One triage run over one raw entry: every Jev question, its probability, the model, the line and what was filed or held. Written once per run; a correction resolves a trial of the triage-accept detector */
export const Triage = recordType<Record>()({
  id: "triage",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/raw/triage/*.json"],
  schema: "triage.schema.json",
});
export type Triage = Record;
