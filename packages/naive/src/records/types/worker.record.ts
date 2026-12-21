// Written by packages/naive/importers/record-type-modules.ts from the data model and worker.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Worker as Record } from "./records.d.ts";

/** One digital worker (EE-235): a role deployed as a running agent, with its mode (temporary or durable), level, sponsor, write reach, status and who deployed and activated it. The record is the reach, and the router narrows it to the role's reach and the deployer's on every write, only while the worker is active (reachRefusal in packages/naive/src/engine/agents/reach.ts). Its status follows the worker kind's table in packages/naive/src/engine/kinds/worker.ts, run by the one machine of the venture graph, and only a person activates one. Temporary specialists (EE-213) became temporary workers. Any function's role can be deployed, so the type names none (function null). Written by naive workers and naive agent spawn; through the router an agent only proposes, suspends or ends one (workerWriteRefusal in packages/naive/src/engine/agents/workers.ts). A worker may name its team (EE-277), on which it holds a seat of its role, and keeps its own memory beside its record (worker-memory). Route operations/workers/[id] */
export const Worker = recordType<Record>()({
  id: "worker",
  function: null,
  data: "transactional",
  route: null,
  paths: ["instance/**/operations/workers/*.json"],
  schema: "worker.schema.json",
});
export type Worker = Record;
