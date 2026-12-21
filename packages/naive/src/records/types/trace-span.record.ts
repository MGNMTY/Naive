// Written by packages/naive/importers/record-type-modules.ts from the data model and trace-span.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { TraceSpan as Record } from "./records.d.ts";

/** One step of an agent run (an agent or subagent, a model call, a tool call, a router call, a judgment or a trigger), one line per span in traces/<session>.jsonl, after the OpenTelemetry GenAI semantic conventions; hash-chained like provenance. A provenance line made inside a span names it, so what changed points to the step that changed it. Holds names, routes, sizes, times and tokens; inputs and outputs only when the venture turns on traces.content */
export const TraceSpan = recordType<Record>()({
  id: "trace-span",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/traces/*.jsonl"],
  schema: "trace-span.schema.json",
});
export type TraceSpan = Record;
