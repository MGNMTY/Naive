// Written by packages/naive/importers/record-type-modules.ts from the data model and interest-declaration.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { InterestDeclaration as Record } from "./records.d.ts";

/** One interest that someone who decides or acts for the business said they have in a matter: who they are, the matter, what they or someone close to them stands to gain, the day they said so, and what was done about it. A person closes it, which is the agreement to what was done. */
export const InterestDeclaration = recordType<Record>()({
  id: "interest-declaration",
  function: "external-relationships",
  data: "transactional",
  route: "relationships/interests",
  paths: ["instance/**/relationships/interests/*.json"],
  schema: "interest-declaration.schema.json",
  sourceRole: "of-record",
});
export type InterestDeclaration = Record;
