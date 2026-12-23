// finance 9.8.2 "Operate controls and monitor compliance with internal controls policies and procedures". Written by packages/naive/importers/generate-programs.ts from the element tree (B15, EE-340).
// Once written this file is source: fill its holes by pull request, as Strategy 1.1.1 does.

import { e9_8_2 } from "../../pcf/p9-8-2.ts";
import { activity, process, task, unchecked, unwritten } from "../../../../engine/program/program.ts";
import { E9_1_1 } from "../../pcf/handles.ts";
import { DecisionRecord } from "../../../../records/types/decision-record.record.ts";

export const program = process(e9_8_2, {
  title: "Operate controls and monitor compliance with internal controls policies and procedures",
  activities: {
    "9.8.2.1": activity({
      title: "Monitor control effectiveness",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
    "9.8.2.2": activity({
      title: "Remediate control deficiencies",
      entry: unwritten,
      exit: unchecked,
      tasks: {},
    }),
  },
  triggers: [{ kind: "request" }],
  requires: { meetings: [E9_1_1] },
  writes: [DecisionRecord],
});
