// Written by packages/naive/importers/record-type-modules.ts from the data model and capability-cluster.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { CapabilityCluster as Record } from "./records.d.ts";

/** The capability clusters of the whole-venture monorepo thesis: one outside tool per cluster, not one per function. Each names the functions that depend on it and the gap kinds that justify an outside tool (regulated authority, a network or money rail, a runtime, a UI preference). It names no vendor (lead agents design, build plan item 7) */
export const CapabilityCluster = recordType<Record>()({
  id: "capability-cluster",
  function: "it",
  data: null,
  route: null,
  paths: [],
  schema: "capability-cluster.schema.json",
});
export type CapabilityCluster = Record;
