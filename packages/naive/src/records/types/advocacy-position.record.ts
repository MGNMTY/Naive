// Written by packages/naive/importers/record-type-modules.ts from the data model and advocacy-position.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { AdvocacyPosition as Record } from "./records.d.ts";

/** One position the business takes on a rule or a public question: what it asks for, why, which bodies it would be put to, and whether asking crosses a lobbying registration or reporting line. Most businesses hold none, and a record saying the business does not lobby is a real answer. */
export const AdvocacyPosition = recordType<Record>()({
  id: "advocacy-position",
  function: "external-relationships",
  data: "transactional",
  route: "relationships/advocacy",
  paths: ["instance/**/relationships/advocacy/*.json"],
  schema: "advocacy-position.schema.json",
});
export type AdvocacyPosition = Record;
