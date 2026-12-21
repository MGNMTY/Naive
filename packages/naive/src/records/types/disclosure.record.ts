// Written by packages/naive/importers/record-type-modules.ts from the data model and disclosure.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Disclosure as Record } from "./records.d.ts";

/** One snapshot of a document sent to an outside party (EE-334): the party, its audience, the document kind, the sha256 of the exact bytes in the blob store, the channel, who approved it and when it was logged and delivered. Its status follows the disclosure kind its transitions block generates: only a person approves, logs, delivers or withdraws one. naive disclose writes it; naive disclose known and naive disclose changed read it. Route governance/disclosures/[id] */
export const Disclosure = recordType<Record>()({
  id: "disclosure",
  function: null,
  data: "transactional",
  route: "governance/disclosures",
  paths: ["instance/**/governance/disclosures/*.json"],
  schema: "disclosure.schema.json",
});
export type Disclosure = Record;
