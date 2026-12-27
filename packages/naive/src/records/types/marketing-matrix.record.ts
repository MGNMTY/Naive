// Written by packages/naive/importers/record-type-modules.ts from the data model and marketing-matrix.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { MarketingMatrix as Record } from "./records.d.ts";

/** The marketing matrix: the audiences a public site speaks to, what each needs to learn and from which record, where it belongs, and how prominent it must be by need; weighted by whether the venture is raising, hiring or inviting contributors, and by its ICPs (EE-062). Version 0.x, unevaluated */
export const MarketingMatrix = recordType<Record>()({
  id: "marketing-matrix",
  function: "marketing-and-sales",
  data: "reference",
  route: null,
  paths: [],
  schema: "marketing-matrix.schema.json",
});
export type MarketingMatrix = Record;
