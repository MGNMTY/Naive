// Written by packages/naive/importers/record-type-modules.ts from the data model and service-engagement.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ServiceEngagement as Record } from "./records.d.ts";

/** One client engagement (APQC PCF 5.3): client, offer, deliverables with acceptance criteria, change requests, budget, status and close review. Its work runs as handoffs it lists by id. Owned by the service-delivery function; only the service-delivery agent or a person writes it (writer function) */
export const ServiceEngagement = recordType<Record>()({
  id: "service-engagement",
  function: "service-delivery",
  data: "transactional",
  route: null,
  paths: ["instance/**/service-delivery/engagements/*.json"],
  schema: "service-engagement.schema.json",
});
export type ServiceEngagement = Record;
