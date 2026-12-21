// Written by packages/naive/importers/record-type-modules.ts from the data model and service-offer.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ServiceOffer as Record } from "./records.d.ts";

/** One service catalogue entry (ITIL 4 service catalogue management; APQC PCF 5.1.2): outcome, inclusions and exclusions, price model and price, duration and prerequisites. Owned by the service-delivery function; only the service-delivery agent (service-delivery-agent) or a person writes it (writer function) */
export const ServiceOffer = recordType<Record>()({
  id: "service-offer",
  function: "service-delivery",
  data: "master",
  route: null,
  paths: ["instance/**/service-delivery/offers/*.json"],
  schema: "service-offer.schema.json",
});
export type ServiceOffer = Record;
