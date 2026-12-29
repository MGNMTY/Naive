// Written by packages/naive/importers/record-type-modules.ts from the data model and plant-event.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { PlantEvent as Record } from "./records.d.ts";

/** One thing that happened on the production floor while it ran: a fault, an alarm going off or a stop, with the machine, when it began and ended, why, the units lost, who was told and what was done about it. It stays open until it is dealt with. */
export const PlantEvent = recordType<Record>()({
  id: "plant-event",
  function: "supply-chain",
  data: "transactional",
  route: "supply-chain/plant-events",
  paths: ["instance/**/supply-chain/plant-events/*.json"],
  schema: "plant-event.schema.json",
  sourceRole: "of-record",
});
export type PlantEvent = Record;
