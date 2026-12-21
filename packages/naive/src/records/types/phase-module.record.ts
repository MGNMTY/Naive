// Written by packages/naive/importers/record-type-modules.ts from the data model and phase-module.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PhaseModule as Record } from "./records.d.ts";

/** A lifecycle phase as a module (EE-126): its question, its subphases with their entry and exit checkpoints, its stage gate and exit evidence, the function workflows active in it and the weights that rank decisions across functions. A checkpoint's requires names record routes and function workflows in the shape the EE-217 prerequisites lock reads. No agent and no records owned; need-now priors are derived from need-now.json and departments.json */
export const PhaseModule = recordType<Record>()({
  id: "phase-module",
  function: "strategy",
  data: null,
  route: null,
  paths: [],
  schema: "phase-module.schema.json",
});
export type PhaseModule = Record;
