// Written by packages/naive/importers/record-type-modules.ts from the data model and support-case.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { SupportCase as Record } from "./records.d.ts";

/** One customer contact and its handling: a question, problem, request or complaint, tagged with a contact reason, from first reply to resolution (APQC PCF 6.2.2 and 6.2.3, ISO 10002 for complaints). No transcript and no contact details: the customer is a customer record id and the conversation stays in the helpdesk. Owned by the support package and the customer service function; only the customer service agent or a person writes it (writer function) */
export const SupportCase = recordType<Record>()({
  id: "support-case",
  function: "customer-service",
  data: "transactional",
  route: null,
  paths: ["instance/**/support/cases/*.json"],
  schema: "support-case.schema.json",
  needs: {"lookups":[{"by":["external_id"],"personal":false}]},
});
export type SupportCase = Record;
