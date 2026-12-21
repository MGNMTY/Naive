// Written by packages/naive/importers/record-type-modules.ts from the data model and inspection.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Inspection as Record } from "./records.d.ts";

/** One check performed against a named acceptance standard: what was inspected, the procedure followed, the sample taken, the verdict and the certificate behind it. It covers an incoming or final quality check, a commissioning check and an equipment calibration. It is appended once and never edited. */
export const Inspection = recordType<Record>()({
  id: "inspection",
  function: "supply-chain",
  data: "transactional",
  route: "supply-chain/inspections",
  paths: ["instance/**/supply-chain/inspections/*.json"],
  schema: "inspection.schema.json",
});
export type Inspection = Record;
