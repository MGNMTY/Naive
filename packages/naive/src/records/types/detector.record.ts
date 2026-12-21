// Written by packages/naive/importers/record-type-modules.ts from the data model and detector.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Detector as Record } from "./records.d.ts";

/** One yes or no call made on evidence, after signal detection theory: its question, impact tier, the sensor that scores it, the criterion, the costs of the four outcomes (from the tier unless a person set others), the base rate and who resolves it. A one_way_door detector draws no line and sends every call to a person. Governance owns it because it says how decisions are made. A person accepts any change to its criterion */
export const Detector = recordType<Record>()({
  id: "detector",
  function: null,
  data: "reference",
  route: null,
  paths: ["instance/**/governance/detectors/*.json"],
  schema: "detector.schema.json",
});
export type Detector = Record;
