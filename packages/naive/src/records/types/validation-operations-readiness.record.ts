// Written by packages/naive/importers/record-type-modules.ts from the data model and validation-operations-readiness.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ValidationOperationsReadiness as Record } from "./records.d.ts";

/** Validation sub-score: per MAD tier evidence; grades as the weakest tier (EE-026) */
export const ValidationOperationsReadiness = recordType<Record>()({
  id: "validation-operations-readiness",
  function: "strategy",
  data: "master",
  route: null,
  paths: ["instance/**/validation/operations-readiness.json","instance/**/purpose/validation/operations-readiness.json"],
  schema: "validation-operations-readiness.schema.json",
});
export type ValidationOperationsReadiness = Record;
