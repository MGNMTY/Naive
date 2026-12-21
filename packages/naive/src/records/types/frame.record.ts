// Written by packages/naive/importers/record-type-modules.ts from the data model and frame.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { Frame as Record } from "./records.d.ts";

/** The decision library: one recurring venture problem as a shape (goal, hidden decisions, premises and the attacks on them, a freshness spec, reasoning), never an answer. packages/naive/src/engine/frames.ts matches it to the founder's words, judges its premises against the venture and proposes its decisions, open */
export const Frame = recordType<Record>()({
  id: "frame",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "frame.schema.json",
});
export type Frame = Record;
