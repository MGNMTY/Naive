// Written by packages/naive/importers/record-type-modules.ts from the data model and golden-ruling.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { GoldenRuling as Record } from "./records.d.ts";

/** Torian's ruling on one field (status, importance, relation or scope) of one idea record, citing exactly one source, Torian's GitHub comment URL or the decision card he tapped (ontology program S3-PR2). Only Torian's rulings enter docs/reviews/ontology-golden/; scripts/golden-ruling-test.ts checks each is named <idea>.<field>.json and names an idea that exists */
export const GoldenRuling = recordType<Record>()({
  id: "golden-ruling",
  function: null,
  data: null,
  route: null,
  paths: ["docs/reviews/ontology-golden/*.json"],
  schema: "golden-ruling.schema.json",
});
export type GoldenRuling = Record;
