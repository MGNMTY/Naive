// Written by packages/naive/importers/record-type-modules.ts from the data model and advice-given.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { AdviceGiven as Record } from "./records.d.ts";

/** One piece of advice the business asked for: the question, who was asked and what they know of it, what they were told, what they stand to gain, what they said, and what was done with it. It is open when the question is put, resolved when the advice is in writing and closed when a person has said what came of it. */
export const AdviceGiven = recordType<Record>()({
  id: "advice-given",
  function: null,
  data: "transactional",
  route: "business/advice-given",
  paths: ["instance/**/business/advice-given/*.json"],
  schema: "advice-given.schema.json",
  sourceRole: "of-record",
});
export type AdviceGiven = Record;
