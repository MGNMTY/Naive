// Written by packages/naive/importers/record-type-modules.ts from the data model and quality-standard.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { QualityStandard as Record } from "./records.d.ts";

/** How good one product or material must be and how that is tested: each target with its figure, and for each the test, the sample, the line it passes at and who may do it. Inspections are judged against it, and a person approves it. */
export const QualityStandard = recordType<Record>()({
  id: "quality-standard",
  function: "supply-chain",
  data: "master",
  route: "supply-chain/quality-standards",
  paths: ["instance/**/supply-chain/quality-standards/*.json"],
  schema: "quality-standard.schema.json",
  sourceRole: "of-record",
});
export type QualityStandard = Record;
