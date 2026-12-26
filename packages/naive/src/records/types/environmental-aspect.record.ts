// Written by packages/naive/importers/record-type-modules.ts from the data model and environmental-aspect.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { EnvironmentalAspect as Record } from "./records.d.ts";

/** One activity, product, place or supplier of the business that touches the environment: what it does to air, water, land and the rest, how it scores against each criterion, whether that makes it significant, and who answers for it. */
export const EnvironmentalAspect = recordType<Record>()({
  id: "environmental-aspect",
  function: "capabilities",
  data: "master",
  route: "capabilities/environmental-aspects",
  paths: ["instance/**/capabilities/environmental-aspects/*.json"],
  schema: "environmental-aspect.schema.json",
  sourceRole: "of-record",
});
export type EnvironmentalAspect = Record;
