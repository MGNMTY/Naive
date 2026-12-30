// Written by packages/naive/importers/record-type-modules.ts from the data model and damage-study.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { DamageStudy as Record } from "./records.d.ts";

/** This harm was done here, and the evidence shows these causes. It is one inquiry that opens and closes. */
export const DamageStudy = recordType<Record>()({
  id: "damage-study",
  function: "risk-and-compliance",
  data: "transactional",
  route: "legal/damage-studies",
  paths: ["instance/**/legal/damage-studies/*.json"],
  schema: "damage-study.schema.json",
  sourceRole: "of-record",
});
export type DamageStudy = Record;
