// Written by packages/naive/importers/record-type-modules.ts from the data model and venture-industry.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { VentureIndustry as Record } from "./records.d.ts";

/** What the business produces, in venture.json industry: the NAICS system, the code and the label. A view of the venture record beside venture-core: a write touches only those three fields, so id, name, parent, phase, owner and status stay out of reach. Only a person writes it */
export const VentureIndustry = recordType<Record>()({
  id: "venture-industry",
  function: "strategy",
  data: "master",
  route: null,
  paths: [],
  schema: "venture-industry.schema.json",
});
export type VentureIndustry = Record;
