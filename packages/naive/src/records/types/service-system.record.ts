// Written by packages/naive/importers/record-type-modules.ts from the data model and service-system.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ServiceSystem as Record } from "./records.d.ts";

/** What one service offer is delivered on: the tools, assets, places, suppliers and people it needs, who owns each part, whether each part is in place, and how much it can carry. A person puts it live after it was tried, and a run is only made on a live one. A new plan for an offer that is already served is a second record beside the live one, so customers are served while it is made ready. */
export const ServiceSystem = recordType<Record>()({
  id: "service-system",
  function: "service-delivery",
  data: "master",
  route: "service-delivery/service-systems",
  paths: ["instance/**/service-delivery/service-systems/*.json"],
  schema: "service-system.schema.json",
  sourceRole: "of-record",
});
export type ServiceSystem = Record;
