// Written by packages/naive/importers/record-type-modules.ts from the data model and service-run.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { ServiceRun as Record } from "./records.d.ts";

/** One delivery of a service that is delivered again and again, such as a visit, a session or a job: when it is due, for which customer, on which service system, who did it, what stopped it, and why it fell short when it did. Work delivered once, with its own deliverables, is a service engagement. */
export const ServiceRun = recordType<Record>()({
  id: "service-run",
  function: "service-delivery",
  data: "transactional",
  route: "service-delivery/service-runs",
  paths: ["instance/**/service-delivery/service-runs/*.json"],
  schema: "service-run.schema.json",
  sourceRole: "of-record",
});
export type ServiceRun = Record;
