// Written by packages/naive/importers/record-type-modules.ts from the data model and service-request.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ServiceRequest as Record } from "./records.d.ts";

/** One request from someone inside the business for something another part of it provides: access to a system, a device, a piece of software, an answer or a small standard change from IT, or a hazard put right, training, leave or cover. A person approves it, and it is fulfilled or cancelled. */
export const ServiceRequest = recordType<Record>()({
  id: "service-request",
  function: "it",
  data: "transactional",
  route: "it/service-requests",
  paths: ["instance/**/it/service-requests/*.json"],
  schema: "service-request.schema.json",
});
export type ServiceRequest = Record;
