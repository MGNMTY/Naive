// Written by packages/naive/importers/record-type-modules.ts from the data model and anatomy-framework.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { AnatomyFramework as Record } from "./records.d.ts";

/** Product Anatomy's Succession Matrix weights per phase, whose columns are a product target's slots (packages/naive/src/engine/target.ts); the phases and gates themselves are the phase modules */
export const AnatomyFramework = recordType<Record>()({
  id: "anatomy-framework",
  function: "products",
  data: "reference",
  route: null,
  paths: [],
  schema: "anatomy-framework.schema.json",
});
export type AnatomyFramework = Record;
