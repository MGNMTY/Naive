// Written by packages/naive/importers/record-type-modules.ts from the data model and glossary.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Glossary as Record } from "./records.d.ts";

/** A package's own terms, at glossary/<package>.json (Y-2): local to the package unless exported, so an agent in another package sees only exported terms; glossary/terms shows what one package sees */
export const Glossary = recordType<Record>()({
  id: "glossary",
  function: null,
  data: "reference",
  route: null,
  paths: ["instance/**/glossary/*.json"],
  schema: "glossary.schema.json",
});
export type Glossary = Record;
