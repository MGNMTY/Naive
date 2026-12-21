// Written by packages/naive/importers/record-type-modules.ts from the data model and ontology-metamodel.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { OntologyMetamodel as Record } from "./records.d.ts";

/** Canonical nouns; follows the metamodel packages/naive/src/records/ontology-metamodel.schema.json, checked by packages/naive/src/checks/check-nouns.ts, rendered to packages/naive/src/terms/ontology.md. Each noun names its function (or null) and whether it can type a handoff package */
export const Ontology = recordType<Record>()({
  id: "ontology",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "ontology-metamodel.schema.json",
});
export type Ontology = Record;
