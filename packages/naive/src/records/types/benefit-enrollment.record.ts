// Written by packages/naive/importers/record-type-modules.ts from the data model and benefit-enrollment.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { BenefitEnrollment as Record } from "./records.d.ts";

/** One person's choice on one benefit, as the benefits provider holds it: whether they joined or turned it down, whom it covers, from which day to which, what is taken from their pay and what the provider lists as given. The provider is the system of record, so only its connection's report changes this record. The names of family members and every health fact stay with the provider. */
export const BenefitEnrollment = recordType<Record>()({
  id: "benefit-enrollment",
  function: "human-capital",
  data: "transactional",
  route: "people/benefit-enrollments",
  paths: ["instance/**/people/benefit-enrollments/*.json"],
  schema: "benefit-enrollment.schema.json",
  sourceRole: "mirrored",
});
export type BenefitEnrollment = Record;
