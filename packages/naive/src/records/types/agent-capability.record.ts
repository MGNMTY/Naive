// Written by packages/naive/importers/record-type-modules.ts from the data model and agent-capability.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { AgentCapability as Record } from "./records.d.ts";

/** What agents can, cannot, may not or are not known to do, with sources and dates (EE-029) */
export const AgentCapability = recordType<Record>()({
  id: "agent-capability",
  function: "human-capital",
  data: null,
  route: null,
  paths: [],
  schema: "agent-capability.schema.json",
});
export type AgentCapability = Record;
