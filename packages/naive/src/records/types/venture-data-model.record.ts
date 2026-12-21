// Written by packages/naive/importers/record-type-modules.ts from the data model and venture-data-model.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { VentureDataModel as Record } from "./records.d.ts";

/** The business's own model of what its product and its operations store: the entities, what each one means, the attributes that make them up and the rules that bind them. It is the model the 1B gate asks for, and it is not Naive's own data model. */
export const VentureDataModel = recordType<Record>()({
  id: "venture-data-model",
  function: "it",
  data: "reference",
  route: "it/data-models",
  paths: ["instance/**/it/data-models/*.json"],
  schema: "venture-data-model.schema.json",
});
export type VentureDataModel = Record;
