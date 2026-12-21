// Written by packages/naive/importers/record-type-modules.ts from the data model and department-catalog.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { DepartmentCatalog as Record } from "./records.d.ts";

/** The departments a venture can import: APQC categories tagged with Porter's value chain, with need-now priors (EE-047) */
export const DepartmentCatalog = recordType<Record>()({
  id: "department-catalog",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "department-catalog.schema.json",
});
export type DepartmentCatalog = Record;
