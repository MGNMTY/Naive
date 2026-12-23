// external-relationships 12.4.5 "Manage outside counsel". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_4_5 } from "../../pcf/p12-4-5.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E12_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e12_4_5, {
  title: "Manage outside counsel",
  activities: {
    "12.4.5.1": activity({
      title: "Assess problem and determine work requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.4.5.2": activity({
      title: "Engage/Retain outside counsel if necessary",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.4.5.3": activity({
      title: "Receive strategy/budget",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.4.5.4": activity({
      title: "Receive work product and manage/monitor case and work performed",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.4.5.5": activity({
      title: "Process payment for legal services",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.4.5.6": activity({
      title: "Track legal activity/performance",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E12_1_1] },
  writes: [DecisionRecord, Handoff],
});
