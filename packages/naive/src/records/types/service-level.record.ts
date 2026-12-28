// Written by packages/naive/importers/record-type-modules.ts from the data model and service-level.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ServiceLevel as Record } from "./records.d.ts";

/** One promise about how well a service is delivered: the targets it is measured against, the hours they hold in, what is left out and what the customer gets when a target is missed. One record is the standard promise for an offer, or the promise made to one customer. */
export const ServiceLevel = recordType<Record>()({
  id: "service-level",
  function: "service-delivery",
  data: "transactional",
  route: "service-delivery/service-levels",
  paths: ["instance/**/service-delivery/service-levels/*.json"],
  schema: "service-level.schema.json",
});
export type ServiceLevel = Record;
