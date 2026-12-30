// Written by packages/naive/importers/record-type-modules.ts from the data model and customer-requirement.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { CustomerRequirement as Record } from "./records.d.ts";

/** One thing a customer asks the business to meet, in clear words the customer agreed to: what is to be delivered and what is not, by when, what it must be like, whether it is a must or a wish, how it will be judged, the terms on it and what is still open. Approving it says the business has checked that it can meet it. */
export const CustomerRequirement = recordType<Record>()({
  id: "customer-requirement",
  function: null,
  data: "transactional",
  route: "business/customer-requirements",
  paths: ["instance/**/business/customer-requirements/*.json"],
  schema: "customer-requirement.schema.json",
  sourceRole: "of-record",
});
export type CustomerRequirement = Record;
