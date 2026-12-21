// Written by packages/naive/importers/record-type-modules.ts from the data model and press-release.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PressRelease as Record } from "./records.d.ts";

/** One announcement the business issues outside: the headline, the words, the quote, the records behind each claim, where it went and when. The text a person approves is the text that goes out, so issuing it is a commitment and not a draft. */
export const PressRelease = recordType<Record>()({
  id: "press-release",
  function: "external-relationships",
  data: "transactional",
  route: "relationships/press-releases",
  paths: ["instance/**/relationships/press-releases/*.json"],
  schema: "press-release.schema.json",
});
export type PressRelease = Record;
