// Written by packages/naive/importers/record-type-modules.ts from the data model and quality-characteristic.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { QualityCharacteristic as Record } from "./records.d.ts";

/** One trait of one product or process that must stay within limits: the need it answers, the lowest and highest value that is still good, the metric that shows it, the sample that is checked and the controls that keep it there. The figure aimed at is the target of that metric. */
export const QualityCharacteristic = recordType<Record>()({
  id: "quality-characteristic",
  function: "capabilities",
  data: "master",
  route: "capabilities/quality-characteristics",
  paths: ["instance/**/capabilities/quality-characteristics/*.json"],
  schema: "quality-characteristic.schema.json",
  sourceRole: "of-record",
});
export type QualityCharacteristic = Record;
