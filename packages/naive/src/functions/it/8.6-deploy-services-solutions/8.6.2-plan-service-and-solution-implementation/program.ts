// it 8.6.2 "Plan service and solution implementation". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e8_6_2 } from "../../pcf/p8-6-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E8_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e8_6_2, {
  title: "Plan service and solution implementation",
  activities: {
    "8.6.2.1": activity({
      title: "Assess IT deployment risk",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.2.2": activity({
      title: "Define implementation schedule and roll-out sequence",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.2.3": activity({
      title: "Determine implementation requirements",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.2.4": activity({
      title: "Plan and align user testing and resources",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.2.5": activity({
      title: "Develop IT training",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.2.6": activity({
      title: "Create implementation communications",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "8.6.2.7": activity({
      title: "Manage IT roll-back procedures",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E8_1_1] },
  writes: [DecisionRecord, Handoff],
});
