// Written by packages/naive/importers/record-type-modules.ts from the data model and legal-matter.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { LegalMatter as Record } from "./records.d.ts";

/** One matter the business opens with outside counsel or carries itself: a dispute, a piece of litigation, a counselling question or a registration. It opens when the business writes the problem down, before a lawyer sees it: the facts, the question and the dates that must not be missed. It then holds who is acting, what is at stake, what it is budgeted at and how it ended. Fees are spend register lines that name this matter. */
export const LegalMatter = recordType<Record>()({
  id: "legal-matter",
  function: null,
  data: "transactional",
  route: "relationships/matters",
  paths: ["instance/**/relationships/matters/*.json"],
  schema: "legal-matter.schema.json",
  sourceRole: "of-record",
});
export type LegalMatter = Record;
