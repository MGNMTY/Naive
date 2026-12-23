// external-relationships 12.4.6 "Protect intellectual property". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_4_6 } from "../../pcf/p12-4-6.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E12_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e12_4_6, {
  title: "Protect intellectual property",
  activities: {
    "12.4.6.1": activity({
      title: "Manage copyrights, patents, and trademarks",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.4.6.2": activity({
      title: "Maintain intellectual property rights and restrictions",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.4.6.3": activity({
      title: "Administer licensing terms",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.4.6.4": activity({
      title: "Administer options",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E12_1_1] },
  writes: [DecisionRecord, Handoff],
});
