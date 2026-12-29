// Written by packages/naive/importers/record-type-modules.ts from the data model and idea-graph.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { IdeaGraph as Record } from "./records.d.ts";

/** The idea map as a Merkle DAG: each idea with the ideas it builds on, a hash over its text and theirs, its signal, and its lane (in order or on its own); laid out left to right by dependency and top down by signal (EE-060). Worked out from the idea map when it is read and kept nowhere (EE-639) */
export const IdeaGraph = recordType<Record>()({
  id: "idea-graph",
  function: "strategy",
  data: "derived",
  route: null,
  paths: ["instance/**/ideas/graph.json","instance/**/purpose/ideas/graph.json"],
  schema: "idea-graph.schema.json",
});
export type IdeaGraph = Record;
