// Written by packages/naive/importers/record-type-modules.ts from the data model and ontology-catalog.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { OntologyCatalog as Record } from "./records.d.ts";

/** The catalog of ontologies (N-050): every name@function scope with its version, owner, status and imports, one per function. Acyclic imports and defined-or-imported terms are checked by packages/naive/src/terms/catalog-test.ts */
export const OntologyCatalog = recordType<Record>()({
  id: "ontology-catalog",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "ontology-catalog.schema.json",
});
export type OntologyCatalog = Record;
