// Written by packages/naive/importers/record-type-modules.ts from the data model and worker-memory.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { WorkerMemory as Record } from "./records.d.ts";

/** One digital worker's own memory (EE-277): dated entries, each citing its source, of what it learned that its team's work will need again, at operations/workers/<id>/memory.json beside its deployment record. Only the worker, while active, and a person write it; the router refuses every other agent, another worker included (rule worker-memory in packages/naive/src/engine/agents/reach.ts). Its brief carries its own memory and no other. Route operations/worker-memory/[id] */
export const WorkerMemory = recordType<Record>()({
  id: "worker-memory",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/operations/workers/*/memory.json"],
  schema: "worker-memory.schema.json",
});
export type WorkerMemory = Record;
