// Written by packages/naive/importers/record-type-modules.ts from the data model and counsel-work.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { CounselWork as Record } from "./records.d.ts";

/** One piece of work asked of an outside lawyer or expert on one legal matter, such as advice, a filing or a report on how the case stands: what was asked for and by when, what it says of the case, what the business must choose, and what the check of it found. It is resolved when the work is handed over and closed when a person confirms that it answers what was asked. */
export const CounselWork = recordType<Record>()({
  id: "counsel-work",
  function: "external-relationships",
  data: "transactional",
  route: "relationships/counsel-work",
  paths: ["instance/**/relationships/counsel-work/*.json"],
  schema: "counsel-work.schema.json",
  sourceRole: "of-record",
});
export type CounselWork = Record;
