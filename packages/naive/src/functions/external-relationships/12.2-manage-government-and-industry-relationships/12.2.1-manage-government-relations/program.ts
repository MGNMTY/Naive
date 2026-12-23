// external-relationships 12.2.1 "Manage government relations". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_2_1 } from "../../pcf/p12-2-1.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E12_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e12_2_1, {
  title: "Manage government relations",
  activities: {
    "12.2.1.1": activity({
      title: "Assess relationships",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.2.1.2": activity({
      title: "Appoint responsible executives",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.2.1.3": activity({
      title: "Monitor relationships",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.2.1.4": activity({
      title: "Receive input from internal advisors",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.2.1.5": activity({
      title: "Receive input from external advisors",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.2.1.6": activity({
      title: "Liaise with authorities",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E12_1_1] },
  writes: [DecisionRecord, Handoff],
});
