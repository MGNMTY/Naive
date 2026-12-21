// Written by packages/naive/importers/record-type-modules.ts from the data model and telemetry.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Telemetry as Record } from "./records.d.ts";

/** Opt-in usage events shared by the plugin and Mentura: which capability ran, when, how long, how it ended; no record contents, no _private paths, the venture id hashed with a per-venture salt (packages/naive/src/engine/telemetry.ts). Not routed: the router never routes .naive/, so events stay off MCP and the API. */
export const TelemetryEvent = recordType<Record>()({
  id: "telemetry-event",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/.naive/telemetry.jsonl"],
  schema: "telemetry.schema.json",
});
export type TelemetryEvent = Record;
