// Written by packages/naive/importers/record-type-modules.ts from the data model and benefit-claim.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { BenefitClaim as Record } from "./records.d.ts";

/** One claim a person made on a benefit, as the benefits provider holds it: which benefit, who decides, the day an answer is due, the answer with the plan's rule behind a no, and how and by when it can be appealed. The provider is the system of record, so only its connection's report changes this record. Help the business gives with a claim, or raising it to management, is a request of its own. This record never says what the claim was for: every health fact and paper stays outside the box. */
export const BenefitClaim = recordType<Record>()({
  id: "benefit-claim",
  function: "human-capital",
  data: "transactional",
  route: "people/benefit-claims",
  paths: ["instance/**/people/benefit-claims/*.json"],
  schema: "benefit-claim.schema.json",
  sourceRole: "mirrored",
});
export type BenefitClaim = Record;
