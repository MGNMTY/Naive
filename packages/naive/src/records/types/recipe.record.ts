// Written by packages/naive/importers/record-type-modules.ts from the data model and recipe.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Recipe as Record } from "./records.d.ts";

/** The code that makes every record at one projected route pattern: one pure TypeScript module, <pattern>.recipe.ts beside the records it makes, run only in the sandbox (packages/naive/src/engine/recipes/sandbox.ts). The source is TypeScript, so its form is typescript and its schema governs only what it exports (hears and knobs), as the sandbox reads them; packages/naive/src/records/validate.ts never reads the file. A path segment [id] is literal: competitors/[id]/signals.recipe.ts makes every competitors/<id>/signals.json */
export const Recipe = recordType<Record>()({
  id: "recipe",
  function: null,
  data: "reference",
  route: null,
  paths: ["instance/**/**/*.recipe.ts"],
  schema: "recipe.schema.json",
});
export type Recipe = Record;
