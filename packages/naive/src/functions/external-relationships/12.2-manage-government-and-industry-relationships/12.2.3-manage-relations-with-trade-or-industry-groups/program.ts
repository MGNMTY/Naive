// external-relationships 12.2.3 "Manage relations with trade or industry groups". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e12_2_3 } from "../../pcf/p12-2-3.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E12_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";
import { Handoff } from "../../../../records/types/handoff.record.ts";

export const program = process(e12_2_3, {
  title: "Manage relations with trade or industry groups",
  activities: {
    "12.2.3.1": activity({
      title: "Evaluate the requirements for strategic relationships",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.2.3.2": activity({
      title: "Monitor the success of the partnerships",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "12.2.3.3": activity({
      title: "Extend or change the relationships",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E12_1_1] },
  writes: [DecisionRecord, Handoff],
});
