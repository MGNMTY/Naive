// Written by packages/naive/importers/record-type-modules.ts from the data model and capability-registry.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { CapabilityRegistry as Record } from "./records.d.ts";

/** What each capability a subphase unlocks covers: the routes and the function workflows, and what it requires beyond its checkpoint. Which checkpoint unlocks one stays in the phase module's `unlocks`, and check-capabilities.ts holds the two sets to each other both ways. packages/naive/src/engine/capabilities.ts refuses an action on a covered route while the capability is locked, through the router's route lock */
export const CapabilityRegistry = recordType<Record>()({
  id: "capability-registry",
  function: "strategy",
  data: null,
  route: null,
  paths: [],
  schema: "capability-registry.schema.json",
});
export type CapabilityRegistry = Record;
