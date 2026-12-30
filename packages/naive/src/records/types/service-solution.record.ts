// Written by packages/naive/importers/record-type-modules.ts from the data model and service-solution.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ServiceSolution as Record } from "./records.d.ts";

/** One version of the solution worked out for one customer, or for the business's own staff when the customer is inside: what it must work within, what it does and does not do, its parts and how far each has come, the steps, cost, people and time it takes, and what fell short and is to be changed. A new version replaces the old one. */
export const ServiceSolution = recordType<Record>()({
  id: "service-solution",
  function: null,
  data: "transactional",
  route: "business/service-solutions",
  paths: ["instance/**/business/service-solutions/*.json"],
  schema: "service-solution.schema.json",
  sourceRole: "of-record",
});
export type ServiceSolution = Record;
