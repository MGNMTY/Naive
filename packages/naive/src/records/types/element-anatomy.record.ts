// Written by packages/naive/importers/record-type-modules.ts from the data model and element-anatomy.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ElementAnatomy as Record } from "./records.d.ts";

/** One APQC element's home for the seven anatomy parts no other record holds (EE-302): purpose, outcome, practices, service offered, external links, and the skill and control facts no SKILL.md or control record holds. One file per element under the function that owns it. An agent drafts it and the provenance cites EE-302. Strategy's category and process groups are the first. The other functions are not built. This is not the Venture Anatomy Matrix cell */
export const ElementAnatomy = recordType<Record>()({
  id: "element-anatomy",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "element-anatomy.schema.json",
});
export type ElementAnatomy = Record;
