// Written by packages/naive/importers/record-type-modules.ts from the data model and decision-roadmap.schema.json. Never edited by hand.
import { recordType } from "../record-type.ts";
import type { DecisionRoadmap as Record } from "./records.d.ts";

/** A decision roadmap: an ordered set of frames, each step with its phase, dependencies, door and decider. packages/naive/src/engine/roadmaps.ts installs it by proposing each step's decisions open; packages/naive/src/engine/check-roadmap.ts rejects cycles, unknown frames, steps with no decider and one-way doors delegated away from the founder */
export const DecisionRoadmap = recordType<Record>()({
  id: "decision-roadmap",
  function: null,
  data: null,
  route: null,
  paths: [],
  schema: "decision-roadmap.schema.json",
});
export type DecisionRoadmap = Record;
