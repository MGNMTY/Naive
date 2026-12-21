// Written by packages/naive/importers/record-type-modules.ts from the data model and incident.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Incident as Record } from "./records.d.ts";

/** One unplanned interruption or loss of quality: a system down, a security or privacy event, a service the business failed to deliver. It is opened when it is noticed, worked, resolved, and closed by a person once the cause and the fix are written down. */
export const Incident = recordType<Record>()({
  id: "incident",
  function: "it",
  data: "transactional",
  route: "it/incidents",
  paths: ["instance/**/it/incidents/*.json"],
  schema: "incident.schema.json",
});
export type Incident = Record;
