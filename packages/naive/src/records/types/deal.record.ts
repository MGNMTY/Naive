// Written by packages/naive/importers/record-type-modules.ts from the data model and deal.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Deal as Record } from "./records.d.ts";

/** A company in a fund's pipeline (EE-082) */
export const Deal = recordType<Record>()({
  id: "deal",
  function: "marketing-and-sales",
  data: "transactional",
  route: null,
  paths: ["instance/**/deals/*.json"],
  schema: "deal.schema.json",
});
export type Deal = Record;
