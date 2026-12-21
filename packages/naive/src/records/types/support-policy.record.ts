// Written by packages/naive/importers/record-type-modules.ts from the data model and support-policy.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SupportPolicy as Record } from "./records.d.ts";

/** The venture's support policy: channels and hours, response targets per channel and segment, the refund rule and limit, what sends a case to a person, and the contact reason list (APQC PCF 6.1.3 to 6.1.5, ISO 10002). Owned by the support package and the customer service function; only the customer service agent or a person writes it, and an agent's write is held for a person under public-commitment */
export const SupportPolicy = recordType<Record>()({
  id: "support-policy",
  function: "customer-service",
  data: "master",
  route: null,
  paths: ["instance/**/support/policy.json"],
  schema: "support-policy.schema.json",
});
export type SupportPolicy = Record;
