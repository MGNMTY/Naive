import { owed } from "../../../records/record-type.ts";

/** What 1.1 hands down to its processes: the things several of them name that have no module of their own yet, each owed once, here. */
export const fromParent = {
  StakeholderProfile: owed("stakeholder-profile", "record-type", "the Strategy view names it; no record type exists"),
  VenturePhase: owed("venture-phase", "control", "the phase is a field of the venture record, not a record type of its own"),
  StrategyAgent: owed("strategy-agent", "role", "the role library sits above the functions, so no role module can be imported here yet"),
  IntakeFinished: owed("intake-finished", "trigger", "an event with no module yet", "the intake of a new business is finished"),
  VisionDecision: owed("vision", "decision", "a decision kind with no module yet"),
} as const;
