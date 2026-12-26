// Written by packages/naive/importers/record-type-modules.ts from the data model and ip-use.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { IpUse as Record } from "./records.d.ts";

/** One use by someone outside of a thing the business owns, such as a brand, a text, a design or an invention, as it was found: which right, who uses it, where and since when, who found it, whether a licence allows it and whether its terms are kept, and what was done about it. A person closes it. */
export const IpUse = recordType<Record>()({
  id: "ip-use",
  function: "external-relationships",
  data: "transactional",
  route: "relationships/ip-uses",
  paths: ["instance/**/relationships/ip-uses/*.json"],
  schema: "ip-use.schema.json",
  sourceRole: "of-record",
});
export type IpUse = Record;
