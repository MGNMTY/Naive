// Written by packages/naive/importers/record-type-modules.ts from the data model and venture-core.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { VentureCore as Record } from "./records.d.ts";

/** The founder's words in venture.json: mission (core.promise), competence (core.competence), tagline (brand.tagline) and the chosen lifecycle_playbook. A view of the venture record: a write touches only these fields, so id, name, parent, phase, owner and status stay out of reach. Only a person writes it, and each write confirms only the statements it names */
export const VentureCore = recordType<Record>()({
  id: "venture-core",
  function: "strategy",
  data: "master",
  route: null,
  paths: [],
  schema: "venture-core.schema.json",
});
export type VentureCore = Record;
